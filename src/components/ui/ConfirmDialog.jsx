import { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from './Button';

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  isProcessing = false,
  onConfirm,
  onCancel,
}) {
  const cancelBtnRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement;
      cancelBtnRef.current?.focus();

      const onKeyDown = (e) => {
        if (e.key === 'Escape' && !isProcessing) {
          onCancel();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => {
        window.removeEventListener('keydown', onKeyDown);
        if (previousFocusRef.current instanceof HTMLElement) {
          previousFocusRef.current.focus();
        }
      };
    }
    return undefined;
  }, [open, isProcessing, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18 }}
            className="w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-5 shadow-xl dark:border-[#1E293B] dark:bg-[#111827]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#DC2626] dark:bg-[#DC2626]/20">
                  <AlertTriangle size={18} aria-hidden="true" />
                </div>
                <h3
                  id="confirm-dialog-title"
                  className="text-base font-semibold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {title}
                </h3>
              </div>
              <button
                type="button"
                onClick={onCancel}
                disabled={isProcessing}
                className="rounded-lg p-1 text-[#64748B] hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
                aria-label="Close dialog"
              >
                <X size={16} />
              </button>
            </div>

            <p className="mt-3 text-sm text-[#64748B] dark:text-[#94A3B8]">
              {description}
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                ref={cancelBtnRef}
                variant="secondary"
                onClick={onCancel}
                disabled={isProcessing}
              >
                {cancelLabel}
              </Button>
              <Button
                variant={variant}
                onClick={onConfirm}
                disabled={isProcessing}
              >
                {isProcessing ? 'Working...' : confirmLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
