"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { ApiRequestError, apiFetch } from "@/lib/api";
import { authClient } from "@/lib/auth";

type ChatRole = "user" | "assistant";

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

interface ChatResponse {
  success: boolean;
  reply: string;
}

const WELCOME_ID = "assistant-welcome";
const WELCOME_MESSAGE: ChatMessage = {
  id: WELCOME_ID,
  role: "assistant",
  content:
    "Hi! I'm the CaterPro Assistant. Ask me about our published catering packages, menus, per-person prices, or minimum guest counts.",
};
const MAX_MESSAGE_LENGTH = 4000;
const MAX_HISTORY_MESSAGES = 40;

let messageSequence = 0;

function nextMessageId(): string {
  messageSequence += 1;
  return `assistant-message-${Date.now()}-${messageSequence}`;
}

function friendlyError(error: unknown): string {
  if (error instanceof ApiRequestError) {
    if (error.status === 401) {
      return "Your session has expired. Please sign in again to chat.";
    }
    if (error.status === 403) {
      return "The assistant is available to customer accounts only.";
    }
    if (error.status === 503) {
      return "The assistant is temporarily unavailable. Please try again shortly.";
    }
    if (error.status === 400) {
      return error.message || "Please check your message and try again.";
    }
    return error.message || "The assistant could not answer right now. Please try again.";
  }
  return "Could not reach the assistant. Check your connection and try again.";
}

async function requestAssistantReply(conversation: ChatMessage[]): Promise<string> {
  const messages = conversation
    .filter((message) => message.id !== WELCOME_ID)
    .slice(-MAX_HISTORY_MESSAGES)
    .map(({ role, content }) => ({ role, content }));

  const data = await apiFetch<ChatResponse>("/api/ai/chat", {
    method: "POST",
    body: JSON.stringify({ messages }),
  });

  const reply = typeof data.reply === "string" ? data.reply.trim() : "";
  if (!reply) {
    throw new Error("The assistant returned an empty response.");
  }
  return reply;
}

/**
 * CaterPro Assistant widget (§8): a floating chat button and panel shown to
 * signed-in customers. Every reply comes from `POST /api/ai/chat`, which is
 * grounded in live published-package data on the backend.
 */
export function ChatWidget() {
  const { data } = authClient.useSession();
  const user = data?.user;

  // The chat endpoint is customer-only (§11) — hide the widget for other roles.
  if (!user || user.role !== "CUSTOMER") return null;

  // Keyed by user id so a different customer never sees a previous history.
  return <ChatPanel key={user.id} />;
}

function ChatPanel() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inFlightRef = useRef(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const container = messagesRef.current;
    if (container) container.scrollTop = container.scrollHeight;
  }, [messages, loading, error, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function sendConversation(conversation: ChatMessage[]) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const reply = await requestAssistantReply(conversation);
      setMessages([
        ...conversation,
        { id: nextMessageId(), role: "assistant", content: reply },
      ]);
    } catch (err: unknown) {
      setMessages(conversation);
      setError(friendlyError(err));
    } finally {
      inFlightRef.current = false;
      setLoading(false);
    }
  }

  function submitMessage() {
    if (inFlightRef.current) return;
    const text = input.trim();
    if (!text) return;

    const userMessage: ChatMessage = {
      id: nextMessageId(),
      role: "user",
      content: text,
    };
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    setInput("");
    setError(null);
    void sendConversation(conversation);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitMessage();
  }

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submitMessage();
    }
  }

  function retry() {
    if (inFlightRef.current) return;
    void sendConversation(messages);
  }

  return (
    <>
      {open && (
        <section
          id="caterpro-assistant-panel"
          role="dialog"
          aria-label="CaterPro Assistant"
          className="fixed bottom-20 right-4 z-40 flex h-[min(32rem,calc(100dvh-6.5rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-primary/10 bg-white shadow-2xl shadow-primary/20 sm:bottom-24 sm:right-6"
        >
          {/* Header */}
          <header className="flex items-center gap-3 border-b-2 border-gold/70 bg-primary px-4 py-3 text-cream">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-primary"
            >
              <SparkleIcon />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold tracking-tight">CaterPro Assistant</p>
              <p className="flex items-center gap-1.5 text-[11px] text-cream/70">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"
                />
                Grounded in published packages
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-lg p-2 text-cream/80 transition-colors hover:bg-cream/10 hover:text-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              <CloseIcon />
            </button>
          </header>

          {/* Messages */}
          <div
            ref={messagesRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            className="flex-1 space-y-3 overflow-y-auto bg-cream/60 px-4 py-4"
          >
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={
                    message.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3.5 py-2.5 text-cream shadow-sm"
                      : "max-w-[85%] rounded-2xl rounded-bl-md border border-primary/10 bg-white px-3.5 py-2.5 text-primary shadow-sm"
                  }
                >
                  <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                    {message.content}
                  </p>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div
                  role="status"
                  aria-label="CaterPro Assistant is typing"
                  className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-primary/10 bg-white px-3.5 py-2.5 text-primary shadow-sm"
                >
                  <span className="flex items-center gap-1" aria-hidden="true">
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-gold"
                        style={{ animationDelay: `${dot * 150}ms` }}
                      />
                    ))}
                  </span>
                  <span className="sr-only">Assistant is typing…</span>
                </div>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-700"
              >
                <p className="leading-snug">{error}</p>
                <button
                  type="button"
                  onClick={retry}
                  disabled={loading}
                  className="mt-2 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Try again
                </button>
              </div>
            )}
          </div>

          {/* Composer */}
          <form onSubmit={onSubmit} className="border-t border-primary/10 bg-white p-3">
            <div className="flex items-end gap-2">
              <label htmlFor="caterpro-assistant-input" className="sr-only">
                Message the CaterPro Assistant
              </label>
              <textarea
                id="caterpro-assistant-input"
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onInputKeyDown}
                maxLength={MAX_MESSAGE_LENGTH}
                disabled={loading}
                placeholder="Ask about packages, menus, or prices..."
                className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-primary/15 bg-cream/40 px-3.5 py-2.5 text-sm text-primary outline-none transition-colors placeholder:text-primary/40 focus:border-gold focus:bg-white focus:ring-2 focus:ring-gold/20 disabled:cursor-not-allowed disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={loading || input.trim() === ""}
                aria-label={loading ? "Sending message" : "Send message"}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold text-primary transition-colors hover:bg-[#c78b35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary"
                  />
                ) : (
                  <SendIcon />
                )}
              </button>
            </div>
            <p className="mt-2 px-1 text-[11px] leading-snug text-primary/50">
              Answers use live CaterPro package data. Prices are fixed per person.
            </p>
          </form>
        </section>
      )}

      {/* Floating toggle button */}
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close CaterPro Assistant" : "Open CaterPro Assistant"}
        aria-expanded={open}
        aria-controls={open ? "caterpro-assistant-panel" : undefined}
        className="fixed bottom-4 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-gold shadow-xl shadow-primary/30 ring-2 ring-gold/80 transition-all hover:scale-105 hover:bg-[#1c2e26] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold/60 sm:bottom-6 sm:right-6"
      >
        {open ? <CloseIcon /> : <ChatIcon />}
      </button>
    </>
  );
}

function ChatIcon() {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function SparkleIcon() {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
      <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 2L11 13" />
      <path d="M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}
