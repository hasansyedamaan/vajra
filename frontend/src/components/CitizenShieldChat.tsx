"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Category = "digital_arrest" | "counterfeit" | "general";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "notice";
  text: string;
  timestamp: number;
}

const QUICK_PROMPTS: { label: string; category: Category; message: string }[] = [
  {
    label: "Digital Arrest",
    category: "digital_arrest",
    message: "Help, I am under a Skype virtual arrest. Someone from CBI called saying a parcel is seized and I will be arrested if I don't pay Rs 48,000.",
  },
  {
    label: "Check Currency",
    category: "counterfeit",
    message: "How do I check if a ₹500 note is real? What are the security features I should look for?",
  },
  {
    label: "Customs Call",
    category: "digital_arrest",
    message: "I got a call from Customs about a parcel containing illegal items in my name. They are asking for money to clear my name.",
  },
  {
    label: "Report Scam",
    category: "general",
    message: "I lost money to an online scam. What steps should I take to report it and recover my funds?",
  },
];

const CATEGORY_STYLES: Record<Category, { active: string; badge: string; label: string }> = {
  digital_arrest: {
    active: "bg-rose-100 text-rose-900 border-rose-200",
    badge: "bg-rose-100 text-rose-900 border-rose-200",
    label: "digital arrest",
  },
  counterfeit: {
    active: "bg-rose-100 text-rose-900 border-rose-200",
    badge: "bg-rose-100 text-rose-900 border-rose-200",
    label: "counterfeit",
  },
  general: {
    active: "bg-indigo-100 text-indigo-900 border-indigo-200",
    badge: "bg-indigo-100 text-indigo-900 border-indigo-200",
    label: "general",
  },
};

function formatMarkdown(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let remaining = text;

  while (remaining.length > 0) {
    const boldStart = remaining.indexOf("**");
    if (boldStart === -1) {
      parts.push(remaining);
      break;
    }
    if (boldStart > 0) {
      parts.push(remaining.slice(0, boldStart));
    }
    const boldEnd = remaining.indexOf("**", boldStart + 2);
    if (boldEnd === -1) {
      parts.push(remaining.slice(boldStart));
      break;
    }
    parts.push(
      <strong key={parts.length} className="font-semibold">{remaining.slice(boldStart + 2, boldEnd)}</strong>
    );
    remaining = remaining.slice(boldEnd + 2);
  }

  const result: React.ReactNode[] = [];
  for (const part of parts) {
    if (typeof part === "string") {
      const lines = part.split("\n");
      lines.forEach((line, i) => {
        if (i > 0) result.push(<br key={`br-${result.length}`} />);
        result.push(line);
      });
    } else {
      result.push(part);
    }
  }
  return result;
}

export default function CitizenShieldChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "**Vajra Public Safety AI** — I can help you identify and respond to digital arrest scams, counterfeit currency, or general cyber fraud. Choose a scenario below or type your query.",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const [category, setCategory] = useState<Category>("general");
  const [streaming, setStreaming] = useState(false);
  const [streamBuffer, setStreamBuffer] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamBuffer]);

  const addMessage = useCallback(
    (role: "user" | "assistant" | "notice", text: string) => {
      setMessages((prev) => [
        ...prev,
        { id: `msg-${Date.now()}-${Math.random()}`, role, text, timestamp: Date.now() },
      ]);
    },
    []
  );

  const handleStream = useCallback(
    async (message: string, cat: Category) => {
      if (streaming) return;
      setStreaming(true);
      setStreamBuffer("");

      const controller = new AbortController();
      abortRef.current = controller;

      addMessage("user", message);

      try {
        const res = await fetch("/api/v1/llm/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, category: cat }),
          signal: controller.signal,
        });

        if (!res.ok) {
          addMessage(
            "notice",
            `⚠️ Server returned error ${res.status}. Please try again.`
          );
          setStreaming(false);
          return;
        }

        const reader = res.body?.getReader();
        if (!reader) {
          addMessage("notice", "⚠️ Unable to read response stream.");
          setStreaming(false);
          return;
        }

        const decoder = new TextDecoder();
        let buffer = "";
        let assistantText = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split("\n\n");
          buffer = events.pop() || "";

          for (const event of events) {
            const trimmed = event.trim();
            if (!trimmed || !trimmed.startsWith("data: ")) continue;

            const raw = trimmed.slice(6);
            if (raw === "[DONE]") {
              if (assistantText) {
                setMessages((prev) => [
                  ...prev,
                  {
                    id: `msg-${Date.now()}`,
                    role: "assistant",
                    text: assistantText,
                    timestamp: Date.now(),
                  },
                ]);
              }
              setStreamBuffer("");
              setStreaming(false);
              return;
            }

            try {
              const parsed = JSON.parse(raw);
              if (parsed.notice) {
                setStreamBuffer((prev) => prev + `\n\n${parsed.notice}`);
                continue;
              }
              if (parsed.token) {
                assistantText += parsed.token;
                setStreamBuffer(assistantText);
              }
            } catch {
              // skip malformed JSON
            }
          }
        }

        if (assistantText) {
          setMessages((prev) => [
            ...prev,
            {
              id: `msg-${Date.now()}`,
              role: "assistant",
              text: assistantText,
              timestamp: Date.now(),
            },
          ]);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") {
          // user cancelled
        } else {
          addMessage(
            "notice",
            "⚠️ Network error — showing pre-cached safety advisory instead."
          );
        }
      } finally {
        setStreamBuffer("");
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [streaming, addMessage]
  );

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed || streaming) return;
    setInput("");
    handleStream(trimmed, category);
  };

  const handleQuickPrompt = (item: (typeof QUICK_PROMPTS)[number]) => {
    if (streaming) return;
    setCategory(item.category);
    handleStream(item.message, item.category);
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    if (streamBuffer) {
      setMessages((prev) => [
        ...prev,
        { id: `msg-${Date.now()}`, role: "assistant", text: streamBuffer, timestamp: Date.now() },
      ]);
    }
    setStreamBuffer("");
    setStreaming(false);
  };

  return (
    <div className="flex flex-col h-full bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-3">
          <img
            src="/logo.png"
            alt="Vajra"
            className="w-9 h-9 rounded-xl shadow-md shadow-indigo-100/40 object-cover"
          />
          <div>
            <p className="text-sm font-semibold text-slate-800">Vajra Public Safety AI</p>
            <p className="text-[10px] text-slate-500">LLM-powered threat analysis</p>
          </div>
        </div>
        <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full ${CATEGORY_STYLES[category].badge}`}>
          {CATEGORY_STYLES[category].label}
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 bg-slate-50">
        <AnimatePresence mode="popLayout">
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-indigo-200 text-indigo-950 rounded-2xl rounded-br-md"
                    : msg.role === "notice"
                    ? "bg-amber-50 text-amber-900 border border-amber-200 rounded-2xl rounded-bl-md"
                    : "bg-indigo-50 text-indigo-950 border border-indigo-200 rounded-2xl rounded-bl-md"
                }`}
              >
                {formatMarkdown(msg.text)}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Streaming buffer */}
        {streamBuffer && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-bl-md text-sm leading-relaxed bg-indigo-50 text-indigo-950 border border-indigo-200">
              {formatMarkdown(streamBuffer)}
              <span className="inline-block w-1 h-4 bg-indigo-500 rounded-full ml-0.5 animate-pulse" />
            </div>
          </motion.div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-5 py-2.5 border-t border-slate-200 bg-white">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((item, i) => (
            <motion.button
              key={i}
              onClick={() => handleQuickPrompt(item)}
              disabled={streaming}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="text-xs px-3 py-1.5 rounded-full border border-slate-200 text-slate-700 bg-white hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-900 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {item.label}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="px-5 py-3.5 border-t border-slate-200/30 bg-white">
        <div className="flex items-center gap-2 mb-2.5">
          <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Category</span>
          {(["digital_arrest", "counterfeit", "general"] as Category[]).map((c) => (
            <motion.button
              key={c}
              onClick={() => setCategory(c)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className={`text-[10px] font-medium px-2.5 py-1 rounded-full border transition-all duration-200 ${
                category === c
                  ? CATEGORY_STYLES[c].active
                  : "bg-white text-slate-500 border-slate-200 hover:bg-slate-100"
              }`}
            >
              {CATEGORY_STYLES[c].label}
            </motion.button>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Describe the situation you're facing..."
            disabled={streaming}
            className="flex-1 px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-sm placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-50 focus:border-indigo-300 disabled:opacity-50 transition-all duration-200"
          />
          {streaming ? (
            <motion.button
              onClick={handleCancel}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-4 py-2.5 bg-rose-100 text-rose-900 border border-rose-200 rounded-xl text-sm font-medium hover:bg-rose-200 transition-all duration-200"
            >
              Stop
            </motion.button>
          ) : (
            <motion.button
              onClick={handleSend}
              disabled={!input.trim()}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-4 py-2.5 bg-indigo-200 text-indigo-950 rounded-xl text-sm font-medium hover:bg-indigo-300 transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-sm"
            >
              Send
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 19.5 15-7.5-15-7.5v6l10 1.5-10 1.5v6Z" />
              </svg>
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
