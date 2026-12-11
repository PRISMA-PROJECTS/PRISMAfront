import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

export type ToastVariant = 'success' | 'error';

interface ToastItem {
  id: number;
  variant: ToastVariant;
  message: string;
}

interface ToastContextValue {
  showToast: (variant: ToastVariant, message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextIdRef = useRef(1);
  const timersRef = useRef<Map<number, number>>(new Map());
  const shouldReduceMotion = useReducedMotion();

  const dismissToast = useCallback((id: number) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (variant: ToastVariant, message: string) => {
      const trimmed = message.trim();
      if (!trimmed) return;

      const id = nextIdRef.current++;
      setToasts((prev) => [...prev.slice(-2), { id, variant, message: trimmed }]);

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 4800);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed top-20 right-4 sm:right-6 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] sm:w-[380px] pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const isSuccess = toast.variant === 'success';
            return (
              <motion.div
                key={toast.id}
                role="status"
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: -12, scale: 0.97 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -8, scale: 0.97 }
                }
                transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                className={`pointer-events-auto rounded-2xl px-4 py-3.5 border shadow-[0_18px_40px_-14px_rgba(11,11,13,0.22)] flex items-start gap-3 ${
                  isSuccess
                    ? 'bg-[#0B0B0D] text-white border-[#24242C]'
                    : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                }`}
              >
                {isSuccess ? (
                  <CheckCircle2 className="w-4 h-4 text-[#FF2FA8] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                )}
                <p className="text-[13px] leading-snug font-medium flex-1">
                  {toast.message}
                </p>
                <button
                  type="button"
                  aria-label="Cerrar notificación"
                  onClick={() => dismissToast(toast.id)}
                  className={`p-1 rounded-lg cursor-pointer shrink-0 transition-colors ${
                    isSuccess
                      ? 'text-white/60 hover:text-white hover:bg-white/10'
                      : 'text-[#991B1B]/70 hover:text-[#991B1B] hover:bg-black/5'
                  }`}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return ctx;
}
