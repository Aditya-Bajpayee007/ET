
from fastapi import APIRouter, Request, Form, BackgroundTasks
from fastapi.responses import JSONResponse, Response
from twilio.rest import Client as TwilioClient
from twilio.twiml.voice_response import VoiceResponse, Gather
import os

router = APIRouter()

# Twilio credentials (set these as env vars in production)
TWILIO_ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID", "your_account_sid")
TWILIO_AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN", "your_auth_token")
TWILIO_PHONE_NUMBER = os.getenv("TWILIO_PHONE_NUMBER", "+1234567890")

# Import ChatService to reuse backend logic
from app.services.chat_service import ChatService
chat_service = ChatService()

def send_sms(to_number: str, message: str):
    client = TwilioClient(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
    client.messages.create(
        body=message,
        from_=+18574128507,
        to=to_number
    )

# Twilio webhook for incoming calls
@router.post("/twilio/voice")
async def twilio_voice(
    request: Request,
    background_tasks: BackgroundTasks,
    From: str = Form(...),
    To: str = Form(...),
    CallSid: str = Form(...),
    SpeechResult: str = Form(None),
    RecordingUrl: str = Form(None)
):
    """
    Handles incoming call from Twilio, records query, ends call, and sends SMS with answer.
    """
    # If SpeechResult is present, process the query
    if SpeechResult:
        user_query = SpeechResult
        user_id = From
        session_id = CallSid
        from app.schemas.chat import UserProfile
        user_profile_obj = UserProfile(name="Unknown", location="Unknown", preferences={})
        # Call backend to get answer (simulate ChatRequest)
        class DummyReq:
            def __init__(self, message, user_id, session_id, user_profile):
                self.message = message
                self.user_id = user_id
                self.session_id = session_id
                self.user_profile = user_profile
        req = DummyReq(user_query, user_id, session_id, user_profile_obj)
        result = await chat_service.handle_chat(req)
        answer = result["response"]
        print(f"Answer: {answer}")
        # Summarize for Twilio trial SMS (limit: 160 chars including prefix)
        TWILIO_TRIAL_PREFIX = "Sent from your Twilio trial account - "
        MAX_SMS_LEN = 130  # 130 + 30 (prefix) = 160
        sms_text = answer
        if len(answer) > MAX_SMS_LEN:
            try:
                from core.nlp_processor import get_structured_output_from_gemini
                summary_result = get_structured_output_from_gemini(
                    f"Summarize this for SMS in simple Hindi, max {MAX_SMS_LEN} characters: {answer}", []
                )
                if isinstance(summary_result, dict) and 'output' in summary_result:
                    sms_text = summary_result['output']
                elif isinstance(summary_result, str):
                    sms_text = summary_result
                else:
                    sms_text = answer[:MAX_SMS_LEN]
            except Exception as e:
                print(f"[SMS Summarize Error] {e}")
                sms_text = answer[:MAX_SMS_LEN]
        # Always trim to max length for safety
        sms_text = sms_text[:MAX_SMS_LEN]
        background_tasks.add_task(send_sms, user_id, sms_text)
        # End call after recording
        vr = VoiceResponse()
        vr.say("Dhanyavaad. Aapko uttar SMS ke roop mein bheja jaayega.", language="hi-IN")
        vr.hangup()
        return Response(content=str(vr), media_type="application/xml")
    else:
        # Prompt user to speak their query
        vr = VoiceResponse()
        gather = Gather(input="speech", action="/twilio/voice", method="POST", language="hi-IN", timeout=5)
        gather.say("Kripya apna prashn boliye. Aapka uttar SMS ke roop mein bheja jaayega.", language="hi-IN")
        vr.append(gather)
        vr.say("Aapne koi prashn nahi poocha. Call samapt ki ja rahi hai.", language="hi-IN")
        vr.hangup()
        return Response(content=str(vr), media_type="application/xml")
