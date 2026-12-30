import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Lanjutkan',
  cancelLabel = 'Batal',
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-dialog-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={loading ? undefined : onCancel}
            className="absolute inset-0 bg-[#0C2419]/55 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white border border-[#D8E0D7] rounded-xl p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    danger ? 'bg-red-50 text-red-700' : 'bg-[#D6F0DF] text-[#0B6637]'
                  }`}
                >
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <h2
                  id="confirm-dialog-title"
                  className="text-lg font-semibold text-[#0D2B1B] leading-snug"
                >
                  {title}
                </h2>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                aria-label="Tutup dialog"
                className="p-1.5 text-[#426B55] hover:text-[#0D2B1B] rounded-md transition-colors cursor-pointer disabled:opacity-40"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#2B523E] leading-relaxed mb-6">{description}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="px-4 py-2 text-sm font-medium text-[#0D2B1B] bg-[#E8F5EC] hover:bg-[#D5EDE0] rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className={`px-4 py-2 text-sm font-semibold text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 ${
                  danger
                    ? 'bg-red-700 hover:bg-red-800'
                    : 'bg-[#0B6637] hover:bg-[#084F2A]'
                }`}
              >
                {loading ? 'Memproses...' : confirmLabel}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
