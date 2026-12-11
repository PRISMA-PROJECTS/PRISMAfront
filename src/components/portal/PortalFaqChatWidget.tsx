import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { SIP_TIERS, type SipTier } from '../../lib/sip-catalog.ts';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

interface PortalFaqChatWidgetProps {
  memberFirstName: string;
  sipTier: SipTier;
  activeProjectsCount: number;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const FAQ_QUICK_QUESTIONS = [
  '¿Cómo van mis proyectos e hitos activos?',
  '¿Cuál es mi tiempo de respuesta SLA en este plan?',
  '¿Cómo funcionan las etapas hasta la entrega?',
  '¿Cómo solicito ajustes o un nuevo proyecto SIP?',
];

export function PortalFaqChatWidget({
  memberFirstName,
  sipTier,
  activeProjectsCount,
  authFetch,
}: PortalFaqChatWidgetProps) {
  const shouldReduceMotion = useReducedMotion();
  const tierMeta = SIP_TIERS[sipTier] ?? SIP_TIERS.plus;

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages, sending]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const sendQuestion = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || sending) return;

    setErrorMsg(null);
    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput('');
    setSending(true);

    try {
      const res = await authFetch('/api/portal/assistant', {
        method: 'POST',
        body: JSON.stringify({
          question,
          history: messages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof payload?.message === 'string'
            ? payload.message
            : 'No fue posible obtener respuesta del asistente.'
        );
      }

      const answer =
        typeof payload?.answer === 'string'
          ? payload.answer
          : 'No recibimos una respuesta válida.';

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: answer,
        },
      ]);
    } catch (error) {
      setErrorMsg(
        error instanceof Error
          ? error.message
          : 'No pudimos conectar con el asistente.'
      );
    } finally {
      setSending(false);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  };

  const handleFormSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void sendQuestion(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Asistente de dudas frecuentes sobre proyectos SIP"
            initial={
              shouldReduceMotion
                ? { opacity: 1 }
                : { opacity: 0, y: 16, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.97 }
            }
            transition={{
              duration: shouldReduceMotion ? 0 : 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="w-[calc(100vw-2.5rem)] sm:w-[396px] max-h-[min(560px,calc(100vh-7rem))] rounded-[24px] bg-white border border-[#E8E8ED] shadow-[0_24px_64px_-16px_rgba(11,11,13,0.28)] flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#121216] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-[14px] font-bold">
                  <Sparkles className="w-4 h-4 text-[#FF2FA8] shrink-0" />
                  <span className="truncate">Asistente de Proyectos SIP</span>
                </div>
                <p className="text-[12px] text-white/65 truncate mt-0.5 tabular-nums">
                  {activeProjectsCount}{' '}
                  {activeProjectsCount === 1
                    ? 'proyecto activo'
                    : 'proyectos activos'}{' '}
                  · {tierMeta.name}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    aria-label="Reiniciar conversación"
                    title="Reiniciar conversación"
                    onClick={() => {
                      setMessages([]);
                      setErrorMsg(null);
                    }}
                    className="w-9 h-9 rounded-full text-white/70 hover:text-white hover:bg-white/10 inline-flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Cerrar asistente"
                  onClick={() => setIsOpen(false)}
                  className="w-9 h-9 rounded-full text-white/75 hover:text-white hover:bg-white/10 inline-flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages & Quick FAQ Area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-white">
              {messages.length === 0 ? (
                <div className="flex flex-col gap-3">
                  <div className="rounded-2xl bg-[#F5F5F7] border border-[#E8E8ED] p-4">
                    <p className="text-[13px] font-semibold text-[#0B0B0D] mb-1">
                      Hola, {memberFirstName}.
                    </p>
                    <p className="text-[13px] leading-relaxed text-[#424245]">
                      Resuelvo tus dudas sobre el avance, hitos, etapas y
                      tiempos de respuesta de tus proyectos en el portal SIP.
                    </p>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-[#6E6E73] block mb-2">
                      Preguntas frecuentes
                    </span>
                    <div className="flex flex-col gap-2">
                      {FAQ_QUICK_QUESTIONS.map((faq) => (
                        <button
                          key={faq}
                          type="button"
                          disabled={sending}
                          onClick={() => void sendQuestion(faq)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E8E8ED] hover:border-[#0B0B0D] text-left text-[13px] font-medium text-[#0B0B0D] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {faq}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.role === 'user' ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div
                        className={`max-w-[85%] px-4 py-2.5 text-[13px] leading-relaxed whitespace-pre-line ${
                          msg.role === 'user'
                            ? 'bg-[#0B0B0D] text-white rounded-2xl rounded-br-sm'
                            : 'bg-[#F5F5F7] text-[#0B0B0D] border border-[#E8E8ED] rounded-2xl rounded-bl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  ))}

                  {sending && (
                    <div className="flex justify-start">
                      <div className="px-4 py-2.5 rounded-2xl rounded-bl-sm bg-[#F5F5F7] border border-[#E8E8ED] text-[13px] text-[#6E6E73]">
                        Revisando tus proyectos SIP...
                      </div>
                    </div>
                  )}

                  {errorMsg && (
                    <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-[12px] font-medium text-[#991B1B]">
                      {errorMsg}
                    </div>
                  )}
                </>
              )}
              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleFormSubmit}
              className="p-3 border-t border-[#E8E8ED] bg-[#F5F5F7] flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                disabled={sending}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Pregunta sobre tus proyectos o hitos..."
                className="flex-1 h-10 px-3.5 rounded-full bg-white border border-[#D4D4DB] text-[13px] text-[#0B0B0D] placeholder:text-[#6E6E73] focus:border-[#0B0B0D] focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                aria-label="Enviar consulta"
                disabled={sending || !input.trim()}
                className="w-10 h-10 rounded-full bg-[#0B0B0D] hover:bg-[#1E1E24] text-white inline-flex items-center justify-center cursor-pointer disabled:opacity-40 transition-colors shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Launcher Button */}
      <button
        type="button"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Ocultar ayuda de proyectos' : 'Abrir chat de dudas sobre proyectos'}
        onClick={() => setIsOpen((prev) => !prev)}
        className="h-12 px-5 rounded-full bg-[#0B0B0D] hover:bg-[#1E1E24] text-white border border-white/15 shadow-[0_14px_34px_-10px_rgba(11,11,13,0.45)] text-[13px] font-semibold inline-flex items-center gap-2.5 cursor-pointer transition-colors whitespace-nowrap shrink-0"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4 text-[#FF2FA8]" />
            <span>Cerrar ayuda</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4 text-[#FF2FA8]" />
            <span>Dudas de proyectos</span>
          </>
        )}
      </button>
    </div>
  );
}
