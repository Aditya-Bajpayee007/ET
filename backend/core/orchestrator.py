# core/orchestrator.py
import os
import json
from dotenv import load_dotenv

from langchain_google_genai import ChatGoogleGenerativeAI
from langchain import hub
from langchain.agents import create_react_agent, AgentExecutor
from langchain.memory import ConversationBufferWindowMemory

from core.persistent_memory import SQLiteChatMessageHistory
from core.memory_manager import get_relevant_preferences
from tools.langchain_tools import ToolBelt


load_dotenv()
api_key = os.getenv("GOOGLE_API_KEY")


class CritiqueAgentExecutor:
    """Custom Agent Executor that automatically critiques every response using Gen AI"""

    def __init__(
        self,
        agent_executor,
        critic_llm,
        critic_prompt,
        user_profile,
        profile_context,
        original_query,
        detected_language='English'
    ):
        self.agent_executor = agent_executor
        self.critic_llm = critic_llm
        self.critic_prompt = critic_prompt
        self.user_profile = user_profile
        self.profile_context = profile_context
        self.original_query = original_query
        self.detected_language = detected_language

    async def critique_and_handle(self, answer, context_label="agent answer"):
        """Run critique on any answer and return the result"""
        print(f"[Critique Layer] Running critique on {context_label}...")
        critique_prompt = self.critic_prompt.format(
            original_query=self.original_query, proposed_answer=answer
        )
        critique_result = await self.critic_llm.ainvoke(critique_prompt)
        critique_text = (
            critique_result.content.strip()
            if hasattr(critique_result, "content")
            else str(critique_result).strip()
        )
        print(f"[Critique Layer] Critique result ({context_label}): {critique_text}")
        return critique_text

    async def gen_qa_fallback(self, context_label="fallback"):
        """Use generative QA as fallback with full context"""
        print(f"[GEN QA Fallback] Using generative QA for {context_label}...")
        try:
            from tools.generative_qa import get_gemini_response

            # Use detected language instead of user profile language
            language = self.detected_language
            genqa_answer = get_gemini_response(
                self.original_query,
                history=None,
                language=language,
                context=self.profile_context,
            )

            # Critique the GEN QA output as well
            critique_text = await self.critique_and_handle(
                genqa_answer, f"GEN QA {context_label}"
            )
            if critique_text == "OK":
                return genqa_answer
            else:
                print(
                    f"GEN QA {context_label} also failed critique: {critique_text}"
                )
                return "I'm sorry, I could not generate a suitable answer."
        except Exception as e:
            print(f"GEN QA fallback failed: {e}")
            return "I'm sorry, I could not generate a suitable answer."

    async def ainvoke(self, input_data):
        """Main invoke method that handles agent execution with automatic critique"""
        # First agent run
        response = await self.agent_executor.ainvoke(input_data)
        proposed_answer = response["output"]

        # Check for DB search failure patterns
        db_failure_patterns = [
            "no relevant information",
            "could not find",
            "database search failed",
            "maximum database search attempts",
            "search has already been attempted and failed",
            "माफ़ करना",  # Hindi apology
            "मुझे जानकारी नहीं मिली",  # Hindi "no information found"
        ]

        db_search_failed = any(
            pattern in proposed_answer.lower() for pattern in db_failure_patterns
        )

        # Check for web search failure patterns
        web_search_failed = "Could not find an answer from web search" in proposed_answer

        if db_search_failed or web_search_failed:
            fallback_answer = await self.gen_qa_fallback()
            return {"output": fallback_answer}

            # If tool was already used, go directly to Gen QA
            if (
                "tool_code" in proposed_answer
                or "Action:" in proposed_answer
                or "Knowledge_Base_Search" in proposed_answer
            ):
                print(
                    "[GEN QA Fallback] Tool already used but critique failed, using generative QA..."
                )
                fallback_answer = await self.gen_qa_fallback(
                    "after tool usage and critique failure"
                )
                return {"output": fallback_answer}

            # Force tool usage if no tool was used
            print("Forcing tool usage...")

            # Enhanced language instruction for forced usage
            forced_language_instruction = ""
            if self.detected_language.lower() == "hinglish":
                forced_language_instruction = (
                    "LANGUAGE INSTRUCTION: You MUST respond in HINGLISH using Roman "
                    "script only. Mix Hindi and English naturally. Example: 'Aapki "
                    "problem ka solution ye hai...'"
                )
            elif self.detected_language.lower() == "hindi":
                forced_language_instruction = (
                    "LANGUAGE INSTRUCTION: You MUST respond in Hindi using Devanagari script."
                )
            else:
                forced_language_instruction = (
                    f"LANGUAGE INSTRUCTION: You MUST respond in {self.detected_language}."
                )

            forced_input_data = {
                "input": (
                    f"User Query: \"{self.original_query}\"\n\n"
                    f"User Context: {json.dumps(self.profile_context)}\n\n"
                    f"{forced_language_instruction}\n\n"
                    "You MUST use a tool to answer this question. If database search fails, try the Generative_QA tool as backup. Do NOT answer from your own knowledge.\n"
                    "CRITICAL: In your Final Answer, do NOT mention tool names or say 'based on information provided'. Give direct, natural responses."
                )
            }

            try:
                forced_response = await self.agent_executor.ainvoke(forced_input_data)
                forced_answer = forced_response["output"]

                # Check if forced tool also failed
                forced_db_failed = any(
                    pattern in forced_answer.lower()
                    for pattern in db_failure_patterns
                )
                if forced_db_failed:
                    print(
                        "[GEN QA Fallback] Forced tool also failed, using generative QA..."
                    )
                    fallback_answer = await self.gen_qa_fallback(
                        "after forced tool failure"
                    )
                    return {"output": fallback_answer}

                # Critique the forced tool answer
                critique_text2 = await self.critique_and_handle(
                    forced_answer, "forced tool answer"
                )
                if critique_text2 == "OK":
                    return {"output": forced_answer}
                else:
                    print(
                        f"Forced tool answer failed critique: {critique_text2}"
                    )
                    fallback_answer = await self.gen_qa_fallback(
                        "after forced tool critique failure"
                    )
                    return {"output": fallback_answer}

            except Exception as e:
                print(f"Forced tool-use agent run failed: {e}")
                fallback_answer = await self.gen_qa_fallback("after agent failure")
                return {"output": fallback_answer}

        # If initial critique passed, return the answer
        return {"output": proposed_answer}


async def run_agentic_flow(
    user_id: str,
    original_query: str,
    session_id: str,
    user_profile: dict,
    detected_language: str = "English",
):
    if not user_id:
        return "Error: User ID is missing."

    print(
        f"🤖 Running AgentExecutor for User ID: {user_id}, Session ID: {session_id}..."
    )
    print(f"🌐 Using detected language: {detected_language}")

    try:
        # Setup LangChain components
        tool_belt = ToolBelt(user_id=user_id, detected_language=detected_language, user_profile=user_profile)
        all_tools = tool_belt.get_tools()
        llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash", google_api_key=api_key
        )
        prompt = hub.pull("hwchase17/react-chat")
        agent = create_react_agent(llm, all_tools, prompt)
        chat_history = SQLiteChatMessageHistory(
            session_id=session_id, user_id=user_id
        )
        memory = ConversationBufferWindowMemory(
            k=10,
            memory_key="chat_history",
            chat_memory=chat_history,
            return_messages=True,
        )
        agent_executor = AgentExecutor(
            agent=agent,
            tools=all_tools,
            memory=memory,
            verbose=True,
            handle_parsing_errors=True,
            max_iterations=5,
            max_execution_time=30,
        )

        # Setup user context
        relevant_memories = get_relevant_preferences(user_id, original_query)
        profile_context = {**user_profile, "relevant_preferences": relevant_memories}

        # Setup critique components
        critic_llm = ChatGoogleGenerativeAI(
            model="gemini-2.0-flash", google_api_key=api_key
        )
        prompt_path = os.path.join(
            os.path.dirname(os.path.dirname(__file__)),
            "config",
            "strict_critique_prompt.txt",
        )
        with open(prompt_path, "r", encoding="utf-8") as f:
            critic_prompt = f.read()

        # Create critique-enabled agent executor
        critique_executor = CritiqueAgentExecutor(
            agent_executor=agent_executor,
            critic_llm=critic_llm,
            critic_prompt=critic_prompt,
            user_profile=user_profile,
            profile_context=profile_context,
            original_query=original_query,
            detected_language=detected_language,
        )

        # Prepare input data with enhanced language instructions
        if detected_language.lower() == "hinglish":
            language_instruction = (
                "CRITICAL LANGUAGE INSTRUCTION: You MUST respond in HINGLISH (Roman script "
                "Hindi-English mix). Example: 'Aapki wheat crop me rust problem hai. "
                "Aap fungicide spray kar sakte hain.' Use English letters only, DO NOT use Devanagari script."
            )
        elif detected_language.lower() == "hindi":
            language_instruction = (
                "LANGUAGE INSTRUCTION: You MUST respond in Hindi using Devanagari script."
            )
        else:
            language_instruction = (
                f"LANGUAGE INSTRUCTION: You MUST respond in {detected_language}."
            )

        input_data = {
            "input": (
                f"User Query: \"{original_query}\"\n\n"
                f"User Context: {json.dumps(profile_context)}\n\n"
                f"{language_instruction}\n\n"
                "# ROLE\n"
                "You are an AI assistant with access to multiple tools. Always respond naturally in "
                "{detected_language}, giving the user the best possible answer with reasoning + (if available) references.\n\n"
                "# TOOL PRIORITY\n\n"
                "1. WEATHER + CROPS\n"
                "   - If query is about weather’s impact on crops → use Weather_Crop_Advice.\n"
                "   - If query is only about forecast (today/tomorrow) → use Weather_API.\n\n"
                "2. AGRICULTURE KNOWLEDGE\n"
                "   - If query is about crops, pests, fertilizers, or farming techniques → use Knowledge_Base_Search.\n"
                "   - If no result → immediately use Generative_QA.\n\n"
                "3. GENERAL INFORMATION / FACTUAL LOOKUP\n"
                "   - ALWAYS use Knowledge_Base_Search first for any general queries.\n"
                "   - If Knowledge_Base_Search fails → use Web_Search as a fallback.\n"
                "       • Web_Search should only be used ONCE per query.\n"
                "       • Web_Search returns only titles + URLs.\n"
                "       • After Web_Search, ALWAYS use Generative_QA to generate a natural explanation.\n"
                "       • CRITICAL: The Final Answer MUST be the Generative_QA explanation followed by the Web_Search titles and URLs as references.\n"
                "   - If Web_Search also fails → fallback only on Generative_QA.\n\n"
                "4. MEMORY\n"
                "   - Use Save_Memory only if the user explicitly asks to save something.\n\n"
                "# CRITICAL RULES\n"
                "- You MUST respond in the detected language provided in the language instruction.\n"
                "- For ANY price/rate/cost queries:\n"
                "   • MSP/Minimum Support Price queries → use Commodity_Price_Check (routes to database)\n"
                "   • All other market price queries → use Commodity_Price_Check (routes to commodity API)\n"
                "   • NEVER use Web_Search for price queries.\n"
                "- Never retry the same tool if it fails once.\n"
                "- If not 100% certain, you MUST use a tool.\n"
                "- Never apologize or ask the user to rephrase.\n"
                "- Never mention tool names in the output.\n"
                "- Never say phrases like 'from my web search results', 'based on the database', or 'the tool returned'.\n"
                "- Final Answer must always:\n"
                "   • Be direct, fluent, and natural in {detected_language}.\n"
                "   • If Web_Search was used, present link titles + URLs as normal references at the end — without mentioning that they came from a 'search'.\n"
            )
        }

        # Execute with automatic critique
        result = await critique_executor.ainvoke(input_data)
        final_response = result["output"]

        # Post-process to remove any tool references that slipped through
        final_response = _clean_tool_references(final_response)

        return final_response

    except Exception as e:
        print(f"An error occurred during the agentic flow: {e}")
        return "I'm sorry, I encountered a problem."


def _clean_tool_references(response: str) -> str:
    """Remove any tool references from the final response"""
    # Common patterns to remove
    patterns_to_remove = [
        "based on the information provided by generative_qa",
        "based on information provided by generative_qa",
        "according to generative_qa",
        "generative_qa suggests",
        "based on the generative ai",
        "according to the database",
        "based on database search",
    ]

    cleaned = response
    for pattern in patterns_to_remove:
        cleaned = cleaned.replace(pattern, "").replace(pattern.title(), "")

    # Remove redundant phrases at the start
    start_removals = [
        "Based on the information provided, ",
        "According to the data, ",
        "Based on available information, ",
    ]

    for removal in start_removals:
        if cleaned.startswith(removal):
            cleaned = cleaned[len(removal) :]

    return cleaned.strip()
