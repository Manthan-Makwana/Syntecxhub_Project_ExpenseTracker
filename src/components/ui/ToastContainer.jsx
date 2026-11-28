import { CheckCircle2, Info, AlertTriangle, Undo2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useFinance } from '../../hooks/useFinance';

const ICON_MAP = {
  success: <CheckCircle2 size={16} className="text-[#059669]" />,
  warning: <AlertTriangle size={16} className="text-[#D97706]" />,
  info: <Info size={16} className="text-[#059669]" />,
  danger: <AlertTriangle size={16} className="text-[#DC2626]" />,
};

export function ToastContainer() {
  const { toasts, dismissToast } = useFinance();

  return (
    <div
      className="fixed bottom-20 right-4 z-50 flex w-full max-w-sm flex-col gap-2 sm:bottom-5"
      aria-live="polite"
      aria-label="Notifications"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="flex items-center justify-between gap-3 rounded-lg border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#0F172A] shadow-lg dark:border-[#1E293B] dark:bg-[#111827] dark:text-[#F8FAFC]"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              {ICON_MAP[toast.type] || ICON_MAP.info}
              <span className="truncate">{toast.message}</span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {toast.actionLabel && typeof toast.onAction === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction();
                    dismissToast(toast.id);
                  }}
                  className="inline-flex items-center gap-1 rounded-md bg-[#D1FAE5] px-2.5 py-1 text-xs font-semibold text-[#059669] hover:bg-[#A7F3D0] dark:bg-[#059669]/25 dark:text-[#34D399]"
                >
                  <Undo2 size={12} aria-hidden="true" />
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded p-1 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                aria-label="Dismiss notification"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
