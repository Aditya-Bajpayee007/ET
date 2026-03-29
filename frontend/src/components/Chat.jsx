import { useState, useEffect, useRef } from "react";
import { useOutletContext } from "react-router-dom";
import WebSearchResults from "./WebSearchResults";
import ClickableMessage from "./ClickableMessage";
import VoiceChatInterface from "./VoiceChatInterface";
import { useVoiceChat } from "../hooks/useVoiceChat";
import "./WebSearchResultsContainer.css";

// Mock API object - replace with your actual API implementation
const api = {
  fetch: (url, options = {}) => {
    return fetch(url, options);
  },
};

function Chat() {
  const [message, setMessage] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [sessionId, setSessionId] = useState(null);
  const [recentChats, setRecentChats] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(true);

  // Get auth state from PrivateRoutes context
  const { authState } = useOutletContext();
  const { user, isLoading: isAuthLoading, error: authError } = authState;

  // Voice Chat Hook
  const {
    voiceState,
    isVoiceMode,
    error: voiceError,
    transcript: voiceTranscript,
    selectedLanguage,
    startVoiceMode,
    stopVoiceMode,
    startListening: startVoiceListening,
    stopListening: stopVoiceListening,
    speakResponse,
    stopSpeaking,
    clearError: clearVoiceError,
    changeLanguage,
    isListening: isVoiceListening,
    isSpeaking,
  } = useVoiceChat();

  // Speech-to-text states (keeping the old Web Speech API as fallback)
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef(null);

  // Initialize speech recognition
  useEffect(() => {
    if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
      setSpeechSupported(true);
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();

      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onstart = () => {
        setIsListening(true);
      };

      recognitionRef.current.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setMessage((prev) => prev + transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsListening(false);

        let errorMessage = "Speech recognition failed. ";
        switch (event.error) {
          case "no-speech":
            errorMessage += "No speech was detected.";
            break;
          case "audio-capture":
            errorMessage += "No microphone was found.";
            break;
          case "not-allowed":
            errorMessage += "Microphone access was denied.";
            break;
          default:
            errorMessage += "Please try again.";
        }

        console.warn(errorMessage);
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Handle voice transcript
  useEffect(() => {
    if (voiceTranscript && isVoiceMode) {
      setMessage(voiceTranscript);
      // Auto-send the voice message after a brief delay to let user see the transcript
      setTimeout(() => {
        sendVoiceMessage(voiceTranscript);
      }, 1000); // Increased delay to 1 second so user can see what they said
    }
  }, [voiceTranscript, isVoiceMode]);

  // Check if user is near bottom to determine if we should auto-scroll
  const checkScrollPosition = () => {
    if (chatContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } =
        chatContainerRef.current;
      const threshold = 100;
      setShouldAutoScroll(scrollHeight - scrollTop - clientHeight < threshold);
    }
  };

  // Smooth scroll to bottom only when needed
  useEffect(() => {
    if (shouldAutoScroll && chatEndRef.current) {
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "end",
        });
      }, 100);
    }
  }, [chatHistory, shouldAutoScroll]);

  const startListening = () => {
    if (recognitionRef.current && !isListening) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error("Failed to start speech recognition:", error);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  };

  // Fetch recent chats and initial messages when user is available (only once)
  useEffect(() => {
    if (user && user.username) {
      console.log("Chat: Fetching recent chats for user:", user.username);
      fetchRecentChats();

      // Fetch initial chat messages
      const fetchInitialChat = async () => {
        try {
          const response = await api.fetch(
            `http://localhost:8000/chats/${user.username}`,
            {
              credentials: "include",
            }
          );

          if (!response.ok) {
            throw new Error(`Failed to fetch initial chat: ${response.status}`);
          }

          const data = await response.json();
          if (data.history && Array.isArray(data.history)) {
            setChatHistory(data.history);
            if (data.session_id) {
              setSessionId(data.session_id);
            }
          }
        } catch (error) {
          console.error("Chat: Error fetching initial chat:", error);
        }
      };

      fetchInitialChat();
    }
  }, [user?.username]); // Only depend on username to prevent duplicate calls

  // Refresh chat list when a new session is created (after sending first message)
  useEffect(() => {
    if (sessionId && user?.username) {
      console.log("Chat: New session created, refreshing chat list");
      // Add delay to ensure backend has saved the chat
      const timeoutId = setTimeout(() => {
        fetchRecentChats();
      }, 1000);

      return () => clearTimeout(timeoutId);
    }
  }, [sessionId]);

  const fetchRecentChats = async () => {
    if (!user || !user.username) {
      console.warn("Chat: Cannot fetch recent chats: user not available");
      return;
    }

    // Prevent concurrent calls
    if (fetchRecentChats._isRunning) {
      console.log("Chat: fetchRecentChats already running, skipping");
      return;
    }

    fetchRecentChats._isRunning = true;

    try {
      console.log("Chat: Fetching recent chats...");
      const response = await api.fetch(
        `http://localhost:8000/chats/${user.username}`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch recent chats: ${response.status}`);
      }

      const data = await response.json();
      console.log("Chat: Recent chats fetched:", data.chats?.length || 0);
      setRecentChats(data.chats || []);
    } catch (error) {
      console.error("Chat: Error fetching recent chats:", error);
    } finally {
      fetchRecentChats._isRunning = false;
    }
  };

  const loadChatHistory = async (sid) => {
    if (!user || !user.username) {
      console.error("Chat: Cannot load chat history: user not available");
      return;
    }

    try {
      console.log("Chat: Loading chat history for session:", sid);
      const response = await api.fetch(
        `http://localhost:8000/history/${user.username}/${sid}`,
        {
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch chat history: ${response.status}`);
      }

      const data = await response.json();
      console.log("Chat: Chat history loaded:", data);
      setSessionId(sid);
      setChatHistory(data.history || []);
      setShouldAutoScroll(true);
    } catch (error) {
      console.error("Chat: Error loading chat history:", error);
      const errorMessage = {
        role: "assistant",
        content:
          "Sorry, I couldn't load the chat history. Please try starting a new chat.",
      };
      setChatHistory([errorMessage]);
    }
  };

  // Send message specifically for voice input (receives transcript directly)
  const sendVoiceMessage = async (transcript) => {
    if (!user || !user.username) {
      console.error("Chat: Cannot send voice message: user not available");
      return;
    }

    if (!transcript || !transcript.trim()) {
      console.error("Chat: Voice transcript is empty");
      return;
    }

    if (isLoading) {
      console.error("Chat: Already processing a message");
      return;
    }

    console.log("Chat: Sending voice message:", transcript);
    
    setShouldAutoScroll(true);
    const userMessage = { role: "user", content: transcript.trim() };
    setChatHistory((prev) => [...prev, userMessage]);
    setMessage(""); // Clear the input after sending voice message
    setIsLoading(true);

    try {
      const chatPayload = {
        message: transcript.trim(),
        session_id: sessionId,
        user_id: user.username,
        user_profile: {
          name: user.name || user.username,
          location:
            user.city && user.state ? `${user.city}, ${user.state}` : "Unknown",
          preferences: {
            language: "en",
            units: "metric",
          },
        },
      };

      console.log("Chat: --- SENDING VOICE CHAT PAYLOAD ---", chatPayload);

      const response = await api.fetch(`http://localhost:8000/chat/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(chatPayload),
      });

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.detail || errorMessage;
        } catch {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (!data.response) {
        throw new Error("Invalid response format from server");
      }

      // Only set sessionId if it's a new session
      if (!sessionId && data.session_id) {
        console.log("Chat: Setting new session ID:", data.session_id);
        setSessionId(data.session_id);
      }

      const botMessage = { role: "assistant", content: data.response };
      setChatHistory((prev) => [...prev, botMessage]);

      // Speak the response in voice mode
      if (isVoiceMode && data.response) {
        try {
          const cleanText = data.response
            .replace(/\*\*(.*?)\*\*/g, '$1') // Remove markdown bold
            .replace(/\*(.*?)\*/g, '$1') // Remove markdown italic
            .replace(/`(.*?)`/g, '$1') // Remove code backticks
            .replace(/\[.*?\]\(.*?\)/g, '') // Remove markdown links
            .replace(/#{1,6}\s/g, '') // Remove markdown headers
            .replace(/\n+/g, ' ') // Replace newlines with spaces
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim();

          if (cleanText) {
            await speakResponse(cleanText);
          }
        } catch (voiceError) {
          console.error('Voice response failed:', voiceError);
        }
      }
    } catch (error) {
      console.error("Chat: Failed to send voice message:", error);

      let errorText =
        "Sorry, I'm having trouble connecting. Please try again later.";

      if (error.message.includes("401") || error.message.includes("403")) {
        errorText = "Your session has expired. Please log in again.";
        window.location.href = "/login";
      } else if (error.message.includes("400")) {
        errorText = "There was an issue with your request. Please try again.";
      } else if (error.message.includes("500")) {
        errorText =
          "The server is experiencing issues. Please try again later.";
      }

      const errorMessage = {
        role: "assistant",
        content: errorText,
      };
      setChatHistory((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    console.log("Chat: Send message attempt:", {
      user: user,
      messageLength: message?.trim().length,
      isLoading,
      isAuthLoading,
    });

    if (!user) {
      console.error("Chat: User not authenticated");
      return;
    }

    if (!user.username) {
      console.error("Chat: User object missing username:", user);
      return;
    }

    if (!message || !message.trim()) {
      console.error("Chat: Message is empty");
      return;
    }

    if (isLoading) {
      console.error("Chat: Already processing a message");
      return;
    }

    setShouldAutoScroll(true);

    const userMessage = { role: "user", content: message.trim() };
    setChatHistory((prev) => [...prev, userMessage]);
    const currentMessage = message.trim();
    setMessage("");
    setIsLoading(true);

    try {
      const chatPayload = {
        message: currentMessage,
        session_id: sessionId,
        user_id: user.username,
        user_profile: {
          name: user.name || user.username,
          location:
            user.city && user.state ? `${user.city}, ${user.state}` : "Unknown",
          preferences: {
            language: "en",
            units: "metric",
          },
        },
      };

      console.log("Chat: --- SENDING CHAT PAYLOAD ---", chatPayload);

      const response = await api.fetch(`http://localhost:8000/chat/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(chatPayload),
      });

      if (!response.ok) {
        let errorMessage = `HTTP error! status: ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.detail || errorMessage;
        } catch {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();

      if (!data.response) {
        throw new Error("Invalid response format from server");
      }

      // Only set sessionId if it's a new session
      if (!sessionId && data.session_id) {
        console.log("Chat: Setting new session ID:", data.session_id);
        setSessionId(data.session_id);
      }

      const botMessage = { role: "assistant", content: data.response };
      setChatHistory((prev) => [...prev, botMessage]);

      // If in voice mode, speak the response
      if (isVoiceMode && data.response) {
        try {
          // Clean the response text for better TTS
          const cleanText = data.response
            .replace(/\*\*(.*?)\*\*/g, '$1') // Remove markdown bold
            .replace(/\*(.*?)\*/g, '$1') // Remove markdown italic
            .replace(/`(.*?)`/g, '$1') // Remove code backticks
            .replace(/\[.*?\]\(.*?\)/g, '') // Remove markdown links
            .replace(/#{1,6}\s/g, '') // Remove markdown headers
            .replace(/\n+/g, ' ') // Replace newlines with spaces
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim();

          if (cleanText) {
            await speakResponse(cleanText);
          }
        } catch (voiceError) {
          console.error('Voice response failed:', voiceError);
          // Don't show error to user, just log it
        }
      }
    } catch (error) {
      console.error("Chat: Failed to send message:", error);

      let errorText =
        "Sorry, I'm having trouble connecting. Please try again later.";

      if (error.message.includes("401") || error.message.includes("403")) {
        errorText = "Your session has expired. Please log in again.";
        window.location.href = "/login";
      } else if (error.message.includes("400")) {
        errorText = "There was an issue with your request. Please try again.";
      } else if (error.message.includes("500")) {
        errorText =
          "The server is experiencing issues. Please try again later.";
      }

      const errorMessage = {
        role: "assistant",
        content: errorText,
      };
      setChatHistory((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    console.log("Chat: Starting new chat");
    setSessionId(null);
    setChatHistory([]);
    setMessage("");
    setIsSidebarOpen(false);
    setShouldAutoScroll(true);
  };

  // Show error if auth failed
  if (authError && !user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-red-600">{authError}</div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <div
        className={`${
          isSidebarOpen ? "w-80" : "w-0"
        } transition-all duration-300 overflow-hidden bg-gray-50 border-r border-gray-200 flex flex-col`}
      >
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Chat History</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          <div className="space-y-2">
            {recentChats.length === 0 ? (
              <p className="text-sm text-gray-500">No chat history yet</p>
            ) : (
              recentChats.map((chat, index) => (
                <div
                  key={chat.session_id}
                  onClick={() => loadChatHistory(chat.session_id)}
                  className={`p-3 rounded-lg cursor-pointer transition-colors ${
                    sessionId === chat.session_id
                      ? "bg-green-100 border border-green-200"
                      : "bg-white hover:bg-gray-100 border border-gray-200"
                  }`}
                >
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {chat.title || `Chat-${index + 1}`}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {(() => {
                      const chatDate = new Date(chat.created_at || chat.timestamp);
                      return !isNaN(chatDate.getTime()) 
                        ? chatDate.toLocaleDateString() 
                        : new Date().toLocaleDateString();
                    })()}
                  </div>
                  {chat.preview && (
                    <div className="text-xs text-gray-600 mt-1 truncate">
                      {chat.preview}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={startNewChat}
            className="w-full px-3 py-2 text-sm bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
          >
            New Chat
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              ☰
            </button>
            <h1 className="text-lg font-semibold text-gray-900">
              KisanMitra Assistant
            </h1>
            {user && (
              <span className="text-sm text-gray-500 items-center justify-center">
                Welcome, {user.name || user.username}
              </span>
            )}
          </div>
          <button
            onClick={startNewChat}
            className="px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
          >
            New Chat
          </button>
        </div>

        {/* Chat Messages */}
        <div
          ref={chatContainerRef}
          onScroll={checkScrollPosition}
          className="h-2/3 overflow-y-auto px-4 py-6"
        >
          <div className="max-w-4xl mx-auto space-y-6">
            {chatHistory.map((msg, index) => {
              let displayContent = msg.content;
              if (msg.role === "user") {
                const match = msg.content.match(/User Query:\s*"?(.*?)"?\n/);
                if (match && match[1]) {
                  displayContent = match[1];
                }
              }

              const parseSearchResults = (content) => {
                try {
                  const validJsonString = content.replace(/'/g, '"');
                  const parsed = JSON.parse(validJsonString);
                  if (parsed && parsed.results) {
                    return parsed.results;
                  }
                } catch {
                  return null;
                }
                return null;
              };

              const searchResults = parseSearchResults(displayContent);
              const isWebSearchResults = searchResults !== null;

              return (
                <div
                  key={index}
                  className={`flex gap-4 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      🤖
                    </div>
                  )}
                  <div
                    className={`max-w-2xl ${
                      msg.role === "user" ? "order-1" : ""
                    }`}
                  >
                    <div
                      className={`px-4 py-3 rounded-2xl ${
                        msg.role === "user"
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 text-gray-900"
                      }`}
                    >
                      {isWebSearchResults ? (
                        <div className="web-search-results-container">
                          <WebSearchResults results={searchResults} />
                        </div>
                      ) : (
                        <ClickableMessage content={displayContent} />
                      )}
                    </div>
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                      👤
                    </div>
                  )}
                </div>
              );
            })}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Voice Chat Interface */}
        {isVoiceMode ? (
          <VoiceChatInterface
            voiceState={voiceState}
            isVoiceMode={isVoiceMode}
            error={voiceError}
            transcript={voiceTranscript}
            selectedLanguage={selectedLanguage}
            onStartVoiceMode={startVoiceMode}
            onStopVoiceMode={stopVoiceMode}
            onStartListening={startVoiceListening}
            onStopListening={stopVoiceListening}
            onStopSpeaking={stopSpeaking}
            onClearError={clearVoiceError}
            onSpeakTest={speakResponse}
            onLanguageChange={changeLanguage}
          />
        ) : (
          /* Text Input Area */
          <div className="border-t border-gray-200 bg-white p-4">
            <div className="max-w-4xl mx-auto flex gap-3">
              <div className="flex-1 relative">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={
                    user
                      ? isListening
                        ? "Listening... Speak now"
                        : "Ask or search anything..."
                      : "Please log in to continue..."
                  }
                  className={`w-full border border-gray-300 rounded-2xl p-3 pr-12 resize-none ${
                    isListening ? "border-red-400 bg-red-50" : ""
                  }`}
                  rows={1}
                  disabled={isLoading || !user}
                />

                {speechSupported && (
                  <button
                    onClick={isListening ? stopListening : startListening}
                    disabled={isLoading || !user}
                    className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-full transition-all duration-200 ${
                      isListening
                        ? "bg-red-500 text-white hover:bg-red-600 animate-pulse"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                    title={isListening ? "Stop recording" : "Start voice input"}
                  >
                    {isListening ? (
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M6 6h12v12H6z" />
                      </svg>
                    ) : (
                      <svg
                        className="w-4 h-4"
                        fill="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
                        <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
                        <path d="M12 18v4" />
                        <path d="M8 22h8" />
                      </svg>
                    )}
                  </button>
                )}
              </div>

              {/* Voice Chat Button */}
              <button
                onClick={startVoiceMode}
                disabled={!user}
                className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 transition-all duration-300 shadow-md hover:shadow-lg"
                title="Start Voice Chat with Shivi"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z" />
                  <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
                  <path d="M12 18v4" />
                  <path d="M8 22h8" />
                </svg>
              </button>

              <button
                onClick={sendMessage}
                disabled={!message.trim() || isLoading || !user}
                className="p-3 bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                    />
                  </svg>
                )}
              </button>
            </div>

            {isListening && (
              <div className="max-w-4xl mx-auto mt-2">
                <div className="text-sm text-red-600 flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  Recording... Click the microphone or press Enter when done
                </div>
              </div>
            )}

            {!speechSupported && (
              <div className="max-w-4xl mx-auto mt-2">
                <div className="text-xs text-gray-500">
                  Voice input not supported in this browser
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Chat;
