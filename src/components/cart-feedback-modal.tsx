"use client";

import { useEffect } from "react";

type Props = {
  open: boolean;
  message: string;
  onClose: () => void;
  autoCloseMs?: number;
};

export function CartFeedbackModal({
  open,
  message,
  onClose,
  autoCloseMs = 1800,
}: Props) {
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(onClose, autoCloseMs);
    return () => window.clearTimeout(timer);
  }, [open, onClose, autoCloseMs]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 text-center shadow-xl">
        <h3 className="text-lg font-semibold text-fuchsia-950">Cart Update</h3>
        <p className="mt-2 text-sm text-slate-700">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 rounded-md bg-fuchsia-800 px-4 py-2 text-sm font-medium text-white"
        >
          OK
        </button>
      </div>
    </div>
  );
}
