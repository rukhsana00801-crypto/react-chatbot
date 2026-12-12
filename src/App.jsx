import { useEffect, useRef, useState } from "react";
import axios from "axios";
import "./App.css";

// Change your name here once; it updates the header, avatar and bot persona.
const OWNER_NAME = "RUKHSANA KAUSAR";

function App() {
  const [userQuery, setUserQuery] = useState("");
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // Scroll to the latest message whenever the conversation updates
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [conversation, loading]);

  async function handleSubmit(e) {
    e.preventDefault();

    const userMsg = userQuery.trim();

    if (!userMsg || loading) return;

    setConversation((prev) => [
      ...prev,
      { role: "user", message: userMsg },
    ]);

    setUserQuery("");
    setLoading(true);

    try {
      const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

      if (!API_KEY) {
        throw new Error("API key not found. Please add VITE_GEMINI_API_KEY to your .env file.");
      }

      const apiRes = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent",
        {
          contents: [
            {
              parts: [
                {
                  text: `You are ${OWNER_NAME}, a Full Stack Web Developer and AI Automation specialist. Answer the user's query in a concise and clear manner, in a maximum of 1 to 2 lines. If the user asks about something outside your domain, politely decline to answer.`,
                },
                {
                  text: userMsg,
                },
              ],
            },
          ],
        },
        {
          headers: {
            "x-goog-api-key": API_KEY,
            "Content-Type": "application/json",
          },
        }
      );

      const reply =
        apiRes.data?.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || "")
          .join("") || "No text response was received. Please try again.";

      setConversation((prev) => [
        ...prev,
        { role: "assistant", message: reply },
      ]);
    } catch (error) {
      console.error("API Error:", error.response?.data || error.message);

      setConversation((prev) => [
        ...prev,
        {
          role: "assistant",
          message:
            error.response?.data?.error?.message ||
            error.message ||
            "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">{OWNER_NAME.charAt(0).toUpperCase()}</span>
          <span>{OWNER_NAME}</span>
        </div>

        <div className="assistant-status">
          <span className="status-dot" />
          <span>Online</span>
        </div>
      </header>

      <main className="chat-panel">
        <div className="conversation">
          {conversation.length === 0 && !loading ? (
            <section className="welcome">
              <div className="welcome-mark">✦</div>
              <p className="eyebrow">AI ASSISTANT</p>
              <h1>How can I help you today?</h1>
              <p className="welcome-copy">
                Type your question below and press Send.
              </p>
            </section>
          ) : (
            <div className="message-list">
              {conversation.map((msg, index) => (
                <div
                  key={index}
                  className={`message-row ${msg.role === "user" ? "user" : "assistant"}`}
                >
                  {msg.role === "assistant" && (
                    <span className="message-avatar">{OWNER_NAME.charAt(0).toUpperCase()}</span>
                  )}
                  <div className="message-bubble">{msg.message}</div>
                </div>
              ))}

              {loading && (
                <div className="message-row assistant">
                  <span className="message-avatar">{OWNER_NAME.charAt(0).toUpperCase()}</span>
                  <div className="message-bubble typing">
                    <span />
                    <span />
                    <span />
                    <span className="sr-only">Assistant is typing...</span>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="composer-area">
          <form className="composer" onSubmit={handleSubmit}>
            <input
              type="text"
              name="userQuery"
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder="Ask me anything..."
              disabled={loading}
              autoComplete="off"
            />

            <button
              type="submit"
              disabled={loading || !userQuery.trim()}
              aria-label="Send message"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 2 11 13" />
                <path d="M22 2 15 22l-4-9-9-4 20-7Z" />
              </svg>
            </button>
          </form>
          <p className="composer-note">
            AI can make mistakes. Please verify important information.
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;
