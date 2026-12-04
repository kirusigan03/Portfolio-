import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  FolderGit2,
  Loader2,
  Minus,
  RotateCcw,
  Send,
  User,
  X,
} from "lucide-react";
import { portiqService } from "../../services/portiqService";
import type { ChatMessage, PortiqReferenceLink } from "../../types/portiq";
import { PortiqLogo } from "./PortiqLogo";

const WELCOME_TEXT =
  "Hi! I'm PortIQ, Kirusigan's AI assistant. I can help you explore his professional background, projects, technical skills, education, certifications and career interests. What would you like to know?";

interface StarterCard {
  label: string;
  question: string;
  icon: typeof User;
}

const STARTER_CARDS: StarterCard[] = [
  {
    label: "About Kirusigan",
    question: "Tell me about yourself",
    icon: User,
  },
  {
    label: "Explore projects",
    question: "What projects have you completed?",
    icon: FolderGit2,
  },
  {
    label: "Technical skills",
    question: "What are your technical skills?",
    icon: Code2,
  },
  {
    label: "Career interests",
    question: "What position are you looking for?",
    icon: Briefcase,
  },
];

function getReferenceIcon(ref: PortiqReferenceLink) {
  const lower = `${ref.label} ${ref.url}`.toLowerCase();
  if (lower.includes("cv") || lower.includes(".pdf")) return FileText;
  if (lower.includes("certif") || lower.includes("coursera") || lower.includes("open.uom")) return Award;
  if (lower.includes("github") || lower.includes("/projects")) return FolderGit2;
  return ref.is_external ? ExternalLink : ArrowUpRight;
}

export default function PortiqAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const msgSeqRef = useRef(1);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 50);

    let cancelled = false;
    portiqService
      .init()
      .then(() => {
        if (!cancelled) setErrorMsg(null);
      })
      .catch((err) => {
        if (!cancelled) {
          setErrorMsg(err instanceof Error ? err.message : "Failed to initialize PortIQ assistant.");
        }
      });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelled = true;
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    if (typeof listRef.current.scrollTo === "function") {
      listRef.current.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [messages, busy, open]);

  const askQuestion = async (questionText: string) => {
    const trimmed = questionText.trim().slice(0, 500);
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
      setErrorMsg(err instanceof Error ? err.message : "Could not process your question.");
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askQuestion(input);
  };

  const handleComposerKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void askQuestion(input);
    }
  };

  const handleReset = async () => {
    await portiqService.resetContext();
    setMessages([]);
    setExpandedIds({});
    setErrorMsg(null);
    setCopiedId(null);
    inputRef.current?.focus();
  };

  const handleInternalLink = (url: string) => {
    if (window.innerWidth < 768) {
      setOpen(false);
    }
    navigate(url);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  const lastAssistantId = [...messages].reverse().find((m) => m.role === "assistant")?.id;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          title="PortIQ — Kirusigan's AI Assistant"
          aria-label="Open PortIQ — Kirusigan's AI Assistant"
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-navy-900 dark:bg-navy-800 hover:bg-navy-800 dark:hover:bg-navy-700 text-white pl-2.5 pr-4 py-2 text-xs sm:text-sm font-semibold shadow-lg shadow-navy-950/20 border border-slate-700/70 dark:border-slate-600/80 transition-all duration-150 active:scale-[0.98] motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 min-h-[44px]"
        >
          <PortiqLogo size={26} />
          <span>Ask PortIQ</span>
        </button>
      )}

      {open && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="PortIQ — Kirusigan's AI Assistant"
          className="fixed inset-2 sm:inset-auto sm:bottom-5 sm:right-5 sm:w-[430px] z-50 flex flex-col h-[calc(100dvh-1rem)] max-h-[calc(100dvh-1rem)] sm:h-[min(640px,calc(100dvh-2.5rem))] sm:max-h-[min(640px,calc(100dvh-2.5rem))] rounded-2xl bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-700/90 shadow-2xl overflow-hidden pb-[env(safe-area-inset-bottom)]"
        >
          {/* Header */}
          <header className="px-4 py-3 bg-navy-900 dark:bg-navy-950 text-white border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <PortiqLogo size={32} className="shrink-0" />
              <div className="min-w-0">
                <h2 className="text-sm font-bold leading-tight tracking-tight text-white">PortIQ</h2>
                <p className="text-[11px] text-slate-300 truncate">Kirusigan&apos;s AI Assistant</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => void handleReset()}
                title="New conversation"
                aria-label="Start a new conversation"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-navy-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <RotateCcw size={15} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Minimize assistant"
                aria-label="Minimize PortIQ assistant"
                className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-navy-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <Minus size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close assistant"
                aria-label="Close PortIQ assistant"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-navy-800 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Messages / Welcome Area */}
          <div
            ref={listRef}
            aria-live="polite"
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-4 space-y-4 bg-slate-50/70 dark:bg-navy-950/60"
          >
            {messages.length === 0 ? (
              <div className="flex flex-col items-center text-center pt-2 pb-1 space-y-4">
                <div className="flex flex-col items-center space-y-2">
                  <PortiqLogo size={46} className="shadow-sm" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-600 dark:text-teal-400">
                      Beyond the Résumé.
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-200 bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 text-left shadow-xs">
                  {WELCOME_TEXT}
                </p>

                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                  {STARTER_CARDS.map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.label}
                        type="button"
                        onClick={() => void askQuestion(card.question)}
                        className="group flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 hover:border-brand-500 dark:hover:border-teal-400 px-3 py-2.5 text-left transition-colors min-h-[44px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      >
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 dark:bg-navy-800 text-brand-600 dark:text-teal-400">
                          <Icon size={15} aria-hidden="true" />
                        </span>
                        <span className="text-xs font-semibold text-navy-900 dark:text-slate-100 group-hover:text-brand-600 dark:group-hover:text-teal-300">
                          {card.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user";
                const resp = msg.response;
                const isExpanded = Boolean(expandedIds[msg.id]);
                const isLatestAssistant = msg.id === lastAssistantId;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                  >
                    <div className={`flex items-start gap-2 max-w-[94%] ${isUser ? "flex-row-reverse" : ""}`}>
                      {!isUser && <PortiqLogo size={24} className="mt-0.5 shrink-0" />}

                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                          isUser
                            ? "bg-brand-600 text-white rounded-br-sm"
                            : "bg-white dark:bg-navy-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-100 rounded-tl-sm shadow-2xs"
                        }`}
                      >
                        {msg.text}

                        {resp?.details && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedIds((prev) => ({ ...prev, [msg.id]: !isExpanded }))
                              }
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 dark:text-teal-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
                            >
                              <span>{isExpanded ? "Hide technical details" : "Expand technical details"}</span>
                              {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                            </button>
                            {isExpanded && (
                              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 whitespace-pre-line">
                                {resp.details}
                              </p>
                            )}
                          </div>
                        )}

                        {resp && resp.references.length > 0 && (
                          <div className="mt-2.5 pt-2 border-t border-slate-200/80 dark:border-slate-800 flex flex-wrap gap-1.5">
                            {resp.references.map((ref) => {
                              const RefIcon = getReferenceIcon(ref);
                              return ref.is_external ? (
                                <a
                                  key={`${msg.id}-${ref.url}`}
                                  href={ref.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-800/80 hover:border-brand-500 px-2.5 py-1 text-[11px] font-semibold text-navy-900 dark:text-teal-300 transition-colors"
                                >
                                  <RefIcon size={12} className="shrink-0 text-brand-600 dark:text-teal-400" aria-hidden="true" />
                                  <span>{ref.label}</span>
                                </a>
                              ) : (
                                <button
                                  key={`${msg.id}-${ref.url}`}
                                  type="button"
                                  onClick={() => handleInternalLink(ref.url)}
                                  className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200/80 dark:border-slate-700 bg-brand-50/70 dark:bg-navy-800/80 hover:border-brand-500 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:text-teal-300 text-left transition-colors"
                                >
                                  <RefIcon size={12} className="shrink-0" aria-hidden="true" />
                                  <span>{ref.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}

                        {!isUser && (
                          <div className="mt-2 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => void handleCopy(msg.id, msg.text)}
                              aria-label="Copy response"
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check size={12} className="text-teal-500" aria-hidden="true" />
                                  <span className="text-teal-600 dark:text-teal-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={12} aria-hidden="true" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {isLatestAssistant && resp && resp.follow_up_suggestions.length > 0 && (
                      <div className="mt-2 pl-8 flex flex-wrap gap-1.5 max-w-[95%]">
                        {resp.follow_up_suggestions.slice(0, 3).map((sug) => (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => void askQuestion(sug)}
                            className="rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 hover:border-brand-500 dark:hover:border-teal-400 px-3 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 text-left transition-colors min-h-[32px]"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {busy && (
              <div className="flex items-center gap-2 pl-1 text-xs text-slate-500 dark:text-slate-400">
                <Loader2 size={14} className="animate-spin motion-reduce:animate-none text-brand-600 dark:text-teal-400" aria-hidden="true" />
                <span>Thinking…</span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3 py-2 text-xs text-rose-700 dark:text-rose-300"
              >
                {errorMsg}
              </div>
            )}
          </div>

          {/* Input Composer + Footer */}
          <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-3 pt-2.5 pb-2 shrink-0">
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <label htmlFor="portiq-input" className="sr-only">
                Ask me anything about Kirusigan
              </label>
              <textarea
                ref={inputRef}
                id="portiq-input"
                rows={1}
                maxLength={500}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleComposerKeyDown}
                placeholder="Ask me anything about Kirusigan..."
                disabled={busy}
                className="flex-1 min-w-0 resize-none rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2.5 text-sm text-navy-900 dark:text-white placeholder:text-slate-400 focus:border-brand-600 dark:focus:border-teal-400 focus:outline-none min-h-[42px] max-h-24"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label="Send question to PortIQ"
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-45 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                <Send size={16} aria-hidden="true" />
              </button>
            </form>
            <p className="mt-1.5 text-center text-[10px] text-slate-400 dark:text-slate-500">
              Beyond the Résumé · Private by design
            </p>
          </div>
        </section>
      )}
    </>
  );
}
