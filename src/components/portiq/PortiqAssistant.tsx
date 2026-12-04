import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bot,
  ChevronDown,
  ChevronUp,
  Cpu,
  ExternalLink,
  MessageSquare,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  loadPortiqPreferences,
  portiqService,
  savePortiqPreferences,
} from "../../services/portiqService";
import type { ChatMessage } from "../../types/portiq";

const STARTER_PROMPTS = [
  "Tell me about yourself",
  "What was your contribution to SwiftDrop?",
  "How does QuizBattle handle multiple clients?",
  "Which projects use React?",
  "What certifications have you completed?",
  "Can I download your CV?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Hi, I'm PortIQ — Kirusigan's Rust & WebAssembly portfolio assistant. Ask me about his projects, individual contributions, technical skills, education, certifications, or how to get in touch.",
  timestamp: 0,
};

export default function PortiqAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [busy, setBusy] = useState(false);
  const [readyDocs, setReadyDocs] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showMeta, setShowMeta] = useState(() => loadPortiqPreferences().showRetrievalMeta);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const msgSeqRef = useRef(1);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();

    let cancelled = false;
    portiqService
      .init()
      .then((count) => {
        if (!cancelled) {
          setReadyDocs(count);
          setErrorMsg(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : "Failed to initialize PortIQ engine.");
        }
      });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    if (typeof listRef.current.scrollTo === "function") {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, busy, open]);

  const toggleMeta = () => {
    const next = !showMeta;
    setShowMeta(next);
    savePortiqPreferences({ showRetrievalMeta: next });
  };

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    if (!trimmed || busy) return;

    const seq = msgSeqRef.current++;
    const userMsg: ChatMessage = {
      id: `u-${seq}`,
      role: "user",
      text: trimmed,
      timestamp: seq,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setErrorMsg(null);
    setBusy(true);

    try {
      const response = await portiqService.ask(trimmed);
      const replySeq = msgSeqRef.current++;
      const botMsg: ChatMessage = {
        id: `a-${replySeq}`,
        role: "assistant",
        text: response.answer,
        response,
        timestamp: replySeq,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not process question.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askQuestion(input);
  };

  const handleReset = async () => {
    await portiqService.resetContext();
    setMessages([INITIAL_MESSAGE]);
    setExpandedIds({});
    setErrorMsg(null);
  };

  const handleInternalLink = (url: string) => {
    if (window.innerWidth < 768) {
      setOpen(false);
    }
    navigate(url);
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open PortIQ Intelligent Portfolio Assistant"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-navy-900 dark:bg-brand-600 hover:bg-navy-800 dark:hover:bg-brand-500 text-white px-4 py-3 text-xs sm:text-sm font-semibold shadow-lg border border-slate-700/60 dark:border-brand-500 transition-colors min-h-[46px]"
        >
          <Bot size={18} className="text-teal-400 dark:text-white" aria-hidden="true" />
          <span>Ask PortIQ</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="PortIQ Intelligent Portfolio Assistant"
          className="fixed bottom-3 right-3 left-3 sm:left-auto sm:bottom-5 sm:right-5 sm:w-[420px] z-50 flex flex-col max-h-[calc(100dvh-1.5rem)] sm:max-h-[82dvh] rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-navy-900 dark:bg-navy-950 text-white border-b border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Sparkles size={16} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold leading-none">PortIQ</h2>
                  <span className="rounded bg-teal-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-teal-300">
                    Rust + WASM
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-300 truncate">
                  Beyond the Résumé.{readyDocs ? ` · ${readyDocs} indexed docs` : ""}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={toggleMeta}
                aria-pressed={showMeta}
                title="Toggle retrieval diagnostics"
                aria-label="Toggle retrieval diagnostics"
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                  showMeta
                    ? "bg-brand-600 text-white"
                    : "text-slate-300 hover:bg-navy-800 hover:text-white"
                }`}
              >
                <SlidersHorizontal size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => void handleReset()}
                title="Reset conversation context"
                aria-label="Reset conversation context"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-navy-800 hover:text-white transition-colors"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close PortIQ assistant"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-navy-800 hover:text-white transition-colors"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={listRef}
            aria-live="polite"
            className="flex-1 overflow-y-auto overscroll-contain p-3.5 space-y-3 bg-slate-50/70 dark:bg-navy-950/60"
          >
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const resp = msg.response;
              const isExpanded = Boolean(expandedIds[msg.id]);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[92%] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      isUser
                        ? "bg-brand-600 text-white"
                        : "bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100"
                    }`}
                  >
                    {msg.text}

                    {resp?.details && (
                      <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedIds((prev) => ({ ...prev, [msg.id]: !isExpanded }))
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-teal-400 hover:underline"
                        >
                          <span>{isExpanded ? "Hide technical details" : "Show technical details"}</span>
                          {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                        {isExpanded && (
                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 whitespace-pre-line">
                            {resp.details}
                          </p>
                        )}
                      </div>
                    )}

                    {resp && resp.references.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-1.5">
                        {resp.references.map((ref) =>
                          ref.is_external ? (
                            <a
                              key={`${msg.id}-${ref.url}`}
                              href={ref.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-md bg-slate-100 dark:bg-navy-800 px-2 py-1 text-[11px] font-semibold text-brand-700 dark:text-teal-300 hover:underline"
                            >
                              <span>{ref.label}</span>
                              <ExternalLink size={11} aria-hidden="true" />
                            </a>
                          ) : (
                            <button
                              key={`${msg.id}-${ref.url}`}
                              type="button"
                              onClick={() => handleInternalLink(ref.url)}
                              className="inline-flex items-center gap-1 rounded-md bg-brand-50 dark:bg-navy-800 px-2 py-1 text-[11px] font-semibold text-brand-700 dark:text-teal-300 hover:underline text-left"
                            >
                              <span>{ref.label}</span>
                            </button>
                          )
                        )}
                      </div>
                    )}

                    {showMeta && resp && (
                      <div className="mt-2 pt-2 border-t border-dashed border-slate-200 dark:border-slate-700 flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Cpu size={11} aria-hidden="true" />
                          {resp.processing_ms}ms
                        </span>
                        <span>intent:{resp.primary_intent}</span>
                        <span>
                          conf:{Math.round(resp.confidence * 100)}% ({resp.confidence_label})
                        </span>
                        {resp.used_context && <span>ctx:resolved</span>}
                      </div>
                    )}
                  </div>

                  {resp && resp.follow_up_suggestions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                      {resp.follow_up_suggestions.map((sug) => (
                        <button
                          key={sug}
                          type="button"
                          onClick={() => void askQuestion(sug)}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 hover:border-brand-500 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 text-left transition-colors"
                        >
                          {sug}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            {messages.length === 1 && (
              <div className="pt-1 space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <MessageSquare size={12} aria-hidden="true" />
                  <span>Try asking</span>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void askQuestion(prompt)}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 hover:border-brand-500 px-2.5 py-1.5 text-xs font-medium text-navy-900 dark:text-slate-200 text-left transition-colors"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {busy && (
              <div className="text-xs text-slate-500 dark:text-slate-400 px-1">
                Analyzing query in Rust/WASM…
              </div>
            )}

            {errorMsg && (
              <div role="alert" className="rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
                {errorMsg}
              </div>
            )}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 flex items-center gap-2"
          >
            <label htmlFor="portiq-input" className="sr-only">
              Ask PortIQ a question
            </label>
            <input
              ref={inputRef}
              id="portiq-input"
              type="text"
              maxLength={500}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about projects, skills, CV..."
              disabled={busy}
              className="flex-1 min-w-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-navy-900 dark:text-white placeholder:text-slate-400 focus:border-brand-600 dark:focus:border-teal-400 focus:outline-none min-h-[42px]"
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label="Send question to PortIQ"
              className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white transition-colors"
            >
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
