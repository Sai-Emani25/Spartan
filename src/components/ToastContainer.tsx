import React from 'react';
import { Award, CheckCircle2, Flame, ShieldAlert, X } from 'lucide-react';

export interface ToastItem {
  id: number;
  kind: 'success' | 'error' | 'rankup' | 'mode';
  title: string;
  detail: string;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: number) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed bottom-18 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 md:bottom-6 md:right-6"
    >
      {toasts.map((toast) => {
        const isError = toast.kind === 'error';
        const isRankUp = toast.kind === 'rankup';
        const isMode = toast.kind === 'mode';

        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className={`pointer-events-auto flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg transition-all duration-200 ${
              isError
                ? 'border-[#E5B8B8] bg-[#FDF2F2] text-[#7E1F20]'
                : isRankUp
                  ? 'border-[#D49A45] bg-[#191714] text-white'
                  : isMode
                    ? 'border-[#D49A45] bg-[#FFFBF2] text-[#191714]'
                    : 'border-[#C4DBC4] bg-[#F1F7F1] text-[#191714]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isRankUp ? (
                <Award className="mt-0.5 h-4 w-4 shrink-0 text-[#D49A45]" aria-hidden="true" />
              ) : isMode ? (
                <Flame className="mt-0.5 h-4 w-4 shrink-0 text-[#9E2A2B]" aria-hidden="true" />
              ) : isError ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#9E2A2B]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1F6E43]" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <p className="text-xs font-bold leading-snug">{toast.title}</p>
                <p
                  className={`mt-0.5 text-xs leading-snug ${
                    isRankUp ? 'text-[#D6CFC5]' : 'text-[#4F4A42]'
                  }`}
                >
                  {toast.detail}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
