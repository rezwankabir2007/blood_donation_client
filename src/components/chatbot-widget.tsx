"use client";

import type { FormEvent } from "react";
import { useRef, useState } from "react";
import { MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, getApiErrorMessage } from "@/lib/api";

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
  sources?: ChatSource[];
}

interface ChatSource {
  label: string;
  url: string;
}

const initialAssistantMessage: ChatMessage = {
  role: "assistant",
  text: "Hi! I share general information from a curated FAQ, not live AI. I can't assess personal eligibility or provide medical advice.",
};

function isChatSource(value: unknown): value is ChatSource {
  return (
    value !== null &&
    typeof value === "object" &&
    "label" in value &&
    typeof value.label === "string" &&
    "url" in value &&
    typeof value.url === "string" &&
    value.url.startsWith("https://")
  );
}

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const requestInFlight = useRef(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    initialAssistantMessage,
  ]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || requestInFlight.current) return;
    requestInFlight.current = true;
    setMessage("");
    setMessages((current) => [...current, { role: "user", text }]);
    setLoading(true);
    try {
      const { data } = await api.post<{
        reply?: unknown;
        mode?: unknown;
        sources?: unknown;
      }>("/chatbot", { message: text });
      const reply = data.reply;
      if (typeof reply !== "string" || !reply.trim() || data.mode !== "curated-faq") {
        throw new Error("The chatbot service returned an unexpected response.");
      }
      const sources = Array.isArray(data.sources)
        ? data.sources.filter(isChatSource)
        : [];
      setMessages((current) => [
        ...current,
        { role: "assistant", text: reply, sources },
      ]);
    } catch (error) {
      const responseMessage =
        error instanceof Error && error.message.includes("unexpected")
          ? error.message
          : getApiErrorMessage(error, "Chatbot");
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          text: responseMessage,
        },
      ]);
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {open && (
        <section id="lifeline-guide" className="mb-3 flex h-[min(520px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl" aria-label="Lifeline Guide">
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="font-semibold">Lifeline Guide</p>
              <p className="text-xs text-muted-foreground">Donation information assistant</p>
              <p className="mt-1 text-[0.68rem] font-medium text-primary">
                Curated FAQ · not live AI
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Start new conversation"
                title="Start new conversation"
                disabled={loading}
                onClick={() => {
                  setMessage("");
                  setMessages([initialAssistantMessage]);
                }}
              >
                <RotateCcw className="size-4" />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Close chat" onClick={() => setOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
          </header>
          <div
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            id="lifeline-guide-history"
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Conversation history"
          >
            {messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`max-w-[90%] rounded-xl px-3 py-2.5 text-sm leading-6 ${item.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                <p className="whitespace-pre-wrap">{item.text}</p>
                {item.sources && item.sources.length > 0 && (
                  <ul className="mt-2 space-y-1 border-t border-border/70 pt-2 text-xs">
                    {item.sources.map((source) => (
                      <li key={source.url}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noreferrer"
                          className="underline underline-offset-2"
                        >
                          {source.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
            {loading && <p className="text-xs text-muted-foreground">Preparing a response...</p>}
          </div>
          <form onSubmit={sendMessage} className="border-t border-border p-3">
            <label htmlFor="chatbot-message" className="sr-only">Message Lifeline Guide</label>
            <p id="chatbot-disclaimer" className="mb-2 text-[0.68rem] leading-4 text-muted-foreground">
              General information only. Don&apos;t share personal or medical details.
            </p>
            <div className="flex gap-2">
              <input
                id="chatbot-message"
                name="message"
                type="text"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                maxLength={1000}
                autoComplete="off"
                aria-describedby="chatbot-disclaimer"
                placeholder="Ask about blood donation..."
                className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
              />
              <Button type="submit" size="icon" aria-label="Send message" disabled={loading || !message.trim()}>
                <Send className="size-4" />
              </Button>
            </div>
          </form>
        </section>
      )}
      <Button
        type="button"
        size="icon"
        className="size-12 rounded-full shadow-lg"
        aria-label={open ? "Close donation guide" : "Open donation guide"}
        aria-expanded={open}
        aria-controls={open ? "lifeline-guide" : undefined}
        onClick={() => setOpen((current) => !current)}
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
      </Button>
    </div>
  );
}
