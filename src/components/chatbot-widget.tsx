"use client";

import type { FormEvent } from "react";
import { useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, getApiErrorMessage } from "@/lib/api";

interface ChatMessage {
  role: "assistant" | "user";
  text: string;
}

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "I can explain donation eligibility, preparation, the process, and aftercare. This is general information, not a substitute for professional medical advice.",
    },
  ]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || loading) return;
    setMessage("");
    setMessages((current) => [...current, { role: "user", text }]);
    setLoading(true);
    try {
      const { data } = await api.post<{ reply?: unknown }>("/chatbot", { message: text });
      const reply = data.reply;
      if (typeof reply !== "string") {
        throw new Error("The chatbot service returned an unexpected response.");
      }
      setMessages((current) => [...current, { role: "assistant", text: reply }]);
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
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {open && (
        <section className="mb-3 flex h-[min(520px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl" aria-label="Donation information chat">
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="font-semibold">Lifeline guide</p>
              <p className="text-xs text-muted-foreground">Donation information assistant</p>
            </div>
            <Button type="button" variant="ghost" size="icon" aria-label="Close chat" onClick={() => setOpen(false)}>
              <X className="size-4" />
            </Button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`max-w-[85%] rounded-xl px-3 py-2.5 text-sm leading-6 ${item.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
                {item.text}
              </div>
            ))}
            {loading && <p className="text-xs text-muted-foreground">Preparing a response...</p>}
          </div>
          <form onSubmit={sendMessage} className="flex gap-2 border-t border-border p-3">
            <label htmlFor="chatbot-message" className="sr-only">Message Lifeline guide</label>
            <input
              id="chatbot-message"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about blood donation..."
              className="h-10 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
            <Button type="submit" size="icon" aria-label="Send message" disabled={loading || !message.trim()}>
              <Send className="size-4" />
            </Button>
          </form>
        </section>
      )}
      <Button type="button" size="icon" className="size-12 rounded-full shadow-lg" aria-label={open ? "Close donation guide" : "Open donation guide"} onClick={() => setOpen((current) => !current)}>
        {open ? <X className="size-5" /> : <MessageCircle className="size-5" />}
      </Button>
    </div>
  );
}
