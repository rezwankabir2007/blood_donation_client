"use client";

import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, RotateCcw, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, apiBaseURL, getApiErrorMessage } from "@/lib/api";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
  sources?: ChatSource[];
  isError?: boolean;
  retryText?: string;
}

interface ChatSource {
  label: string;
  url: string;
}

interface ChatTurn {
  role: "assistant" | "user";
  text: string;
}

interface ServerSentEvent {
  name: string;
  data: string;
}

const initialAssistantMessage: ChatMessage = {
  id: "welcome",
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

function parseServerSentEvent(frame: string): ServerSentEvent {
  let name = "message";
  const data: string[] = [];
  for (const line of frame.split("\n")) {
    if (line.startsWith("event:")) name = line.slice(6).trim();
    if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
  }
  return { name, data: data.join("\n") };
}

// crypto.randomUUID needs a secure context; fall back so the widget also
// works on plain-HTTP non-localhost deployments.
function createMessageId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// The server reports which live provider answered: "openai" or "gemini".
function isLiveProviderMode(mode: unknown): boolean {
  return mode === "openai" || mode === "gemini";
}

function toHistory(messages: ChatMessage[]): ChatTurn[] {
  return messages
    .filter((item) => !item.isError && item.text.trim())
    .slice(-12)
    .map(({ role, text }) => ({ role, text }));
}

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [providerConfigured, setProviderConfigured] = useState(false);
  const [ageVerified, setAgeVerified] = useState(false);
  const [liveAIConnected, setLiveAIConnected] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [processingConsent, setProcessingConsent] = useState(false);
  const [ageError, setAgeError] = useState("");
  const [statusError, setStatusError] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    initialAssistantMessage,
  ]);
  const [conversationId, setConversationId] = useState("");
  const requestInFlight = useRef(false);

  useEffect(() => {
    let active = true;
    api.get<{
      providerConfigured?: unknown;
      ageVerified?: unknown;
    }>("/chatbot/status")
      .then(({ data }) => {
        if (
          !active ||
          typeof data.providerConfigured !== "boolean" ||
          typeof data.ageVerified !== "boolean"
        ) {
          return;
        }
        setProviderConfigured(data.providerConfigured);
        setAgeVerified(data.ageVerified);
      })
      .catch(() => {
        if (active) {
          setStatusError("Live AI status could not be checked. The curated FAQ remains available.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function verifyAdultAccess(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAgeError("");
    try {
      await api.post("/chatbot/age-verification", {
        dateOfBirth,
        processingConsent,
      });
      setAgeVerified(true);
      setDateOfBirth("");
      setProcessingConsent(false);
    } catch (error) {
      setAgeError(getApiErrorMessage(error, "Age verification"));
    }
  }

  async function sendMessageText(
    text: string,
    history: ChatTurn[],
    appendUserMessage: boolean,
  ) {
    if (!text || requestInFlight.current) return;
    const activeConversationId = conversationId || createMessageId();
    if (!conversationId) setConversationId(activeConversationId);
    requestInFlight.current = true;
    if (appendUserMessage) {
      setMessages((current) => [...current, {
        id: createMessageId(),
        role: "user",
        text,
      }]);
    }
    setLoading(true);
    const assistantId = createMessageId();
    let streamingMessageAdded = false;
    try {
      const response = await fetch(`${apiBaseURL}/chatbot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          message: text,
          conversationId: activeConversationId,
          history,
        }),
      });

      if (!response.ok) {
        const errorBody: unknown = await response.json().catch(() => null);
        const serverMessage =
          errorBody !== null &&
          typeof errorBody === "object" &&
          "message" in errorBody &&
          typeof errorBody.message === "string"
            ? errorBody.message
            : null;
        throw new Error(serverMessage ?? `The chatbot request failed (${response.status}).`);
      }

      if (response.headers.get("content-type")?.includes("text/event-stream")) {
        if (!response.body) {
          throw new Error("The live AI stream was empty. No answer was generated.");
        }
        setMessages((current) => [
          ...current,
          { id: assistantId, role: "assistant", text: "" },
        ]);
        streamingMessageAdded = true;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let responseCompleted = false;
        let responseText = "";
        const handleFrame = (frame: string) => {
          if (!frame.trim()) return;
          const event = parseServerSentEvent(frame);
          if (event.name === "delta") {
            const payload: unknown = JSON.parse(event.data);
            if (
              payload !== null &&
              typeof payload === "object" &&
              "text" in payload &&
              typeof payload.text === "string"
            ) {
              responseText += payload.text;
              setMessages((current) => current.map((item) =>
                item.id === assistantId ? { ...item, text: responseText } : item,
              ));
            }
          } else if (event.name === "done") {
            const payload: unknown = JSON.parse(event.data);
            if (
              payload === null ||
              typeof payload !== "object" ||
              !("mode" in payload) ||
              !isLiveProviderMode(payload.mode)
            ) {
              throw new Error("The chatbot service returned an unexpected completion.");
            }
            responseCompleted = true;
          } else if (event.name === "error") {
            const payload: unknown = JSON.parse(event.data);
            const serverMessage =
              payload !== null &&
              typeof payload === "object" &&
              "message" in payload &&
              typeof payload.message === "string"
                ? payload.message
                : "The live AI service could not complete this request.";
            throw new Error(serverMessage);
          }
        };

        try {
          while (true) {
            const { done, value } = await reader.read();
            buffer += decoder.decode(value, { stream: !done }).replace(/\r\n/g, "\n");
            let boundary = buffer.indexOf("\n\n");
            while (boundary !== -1) {
              handleFrame(buffer.slice(0, boundary));
              buffer = buffer.slice(boundary + 2);
              boundary = buffer.indexOf("\n\n");
            }
            if (done) break;
          }
          if (buffer.trim()) handleFrame(buffer);
        } finally {
          reader.releaseLock();
        }
        if (!responseCompleted || !responseText.trim()) {
          throw new Error("The live AI stream ended without a complete answer.");
        }
        setLiveAIConnected(true);
        return;
      }

      const data: unknown = await response.json();
      const reply =
        data !== null &&
        typeof data === "object" &&
        "reply" in data
          ? data.reply
          : null;
      if (
        data === null ||
        typeof data !== "object" ||
        typeof reply !== "string" ||
        !reply.trim() ||
        !("mode" in data) ||
        data.mode !== "curated-faq"
      ) {
        throw new Error("The chatbot service returned an unexpected response.");
      }
      const sources = "sources" in data && Array.isArray(data.sources)
        ? data.sources.filter(isChatSource)
        : [];
      setMessages((current) => [
        ...current,
        { id: assistantId, role: "assistant", text: reply, sources },
      ]);
    } catch (error) {
      const errorText = error instanceof TypeError
        ? "The chatbot service could not be reached. Check the API connection and try again."
        : error instanceof Error
          ? error.message
          : "The chatbot request failed. Please try again.";
      setMessages((current) => {
        const failedMessage: ChatMessage = {
          id: assistantId,
          role: "assistant",
          text: errorText,
          isError: true,
          retryText: text,
        };
        return streamingMessageAdded
          ? current.map((item) => item.id === assistantId ? failedMessage : item)
          : [...current, failedMessage];
      });
    } finally {
      requestInFlight.current = false;
      setLoading(false);
    }
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = message.trim();
    if (!text || requestInFlight.current) return;
    const history = toHistory(messages);
    setMessage("");
    await sendMessageText(text, history, true);
  }

  async function retryMessage(index: number, text: string) {
    const history = toHistory(messages.slice(0, Math.max(0, index - 1)));
    await sendMessageText(text, history, false);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
      {open && (
        <section id="lifeline-guide" className="mb-3 flex h-[min(560px,calc(100vh-7rem))] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl" aria-label="Lifeline Guide">
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <div>
              <p className="font-semibold">Lifeline Guide</p>
              <p className="text-xs text-muted-foreground">Donation information assistant</p>
              <p className="mt-1 text-[0.68rem] font-medium text-primary" aria-live="polite">
                {liveAIConnected ? "Live AI · may make mistakes" : "Curated FAQ · not live AI"}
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
                  setConversationId(createMessageId());
                  setLiveAIConnected(false);
                }}
              >
                <RotateCcw className="size-4" />
              </Button>
              <Button type="button" variant="ghost" size="icon" aria-label="Close chat" onClick={() => setOpen(false)}>
                <X className="size-4" />
              </Button>
            </div>
          </header>
          {providerConfigured && !ageVerified && (
            <form onSubmit={verifyAdultAccess} className="space-y-2 border-b border-border bg-muted/50 px-4 py-3">
              <label htmlFor="chatbot-date-of-birth" className="block text-xs font-medium">
                Verify you are 18 or older to enable live AI
              </label>
              <div className="flex gap-2">
                <input
                  id="chatbot-date-of-birth"
                  name="dateOfBirth"
                  type="date"
                  required
                  value={dateOfBirth}
                  onChange={(event) => setDateOfBirth(event.target.value)}
                  aria-describedby="chatbot-age-disclosure"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-input bg-background px-2 text-xs outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
                />
                <Button type="submit" size="sm" disabled={loading || !dateOfBirth || !processingConsent}>
                  Verify
                </Button>
              </div>
              <label className="flex items-start gap-2 text-[0.68rem] leading-4 text-muted-foreground">
                <input
                  type="checkbox"
                  checked={processingConsent}
                  onChange={(event) => setProcessingConsent(event.target.checked)}
                  className="mt-0.5 accent-primary"
                />
                <span>I agree that my chat messages may be processed by the configured AI provider to generate responses.</span>
              </label>
              <p id="chatbot-age-disclosure" className="text-[0.68rem] leading-4 text-muted-foreground">
                This self-declared age check is not identity verification; your birth date is not stored. The AI provider may retain API messages for abuse monitoring. Don&apos;t share personal or medical details.
              </p>
              {ageError && <p role="alert" className="text-xs text-destructive">{ageError}</p>}
            </form>
          )}
          {statusError && <p role="status" className="px-4 pt-2 text-xs text-destructive">{statusError}</p>}
          <div
            className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
            id="lifeline-guide-history"
            role="log"
            aria-live="polite"
            aria-relevant="additions text"
            aria-label="Conversation history"
          >
            {messages.map((item, index) => (
              <div key={item.id} className={`max-w-[90%] rounded-xl px-3 py-2.5 text-sm leading-6 ${item.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>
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
                {item.isError && typeof item.retryText === "string" && (
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="mt-1 h-auto p-0 text-current"
                    disabled={loading}
                    onClick={() => void retryMessage(index, item.retryText ?? "")}
                  >
                    Try again
                  </Button>
                )}
              </div>
            ))}
            {loading && (
              <p role="status" className="text-xs text-muted-foreground">
                Lifeline Guide is preparing a response...
              </p>
            )}
          </div>
          <form onSubmit={sendMessage} className="border-t border-border p-3">
            <label htmlFor="chatbot-message" className="sr-only">Message Lifeline Guide</label>
            <p id="chatbot-disclaimer" className="mb-2 text-[0.68rem] leading-4 text-muted-foreground">
              {providerConfigured
                ? "General information only. Verified live AI messages go to the configured AI provider, which may retain them for abuse monitoring. Lifeline doesn't save chats; don't share personal or medical details."
                : "This curated FAQ is served by Lifeline and chats aren't saved. Don't share personal or medical details."}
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
