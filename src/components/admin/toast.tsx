"use client";

/**
 * Shared toast + dialog system for the admin CMS, replacing native
 * window.alert() / window.confirm() / window.prompt() everywhere with
 * on-brand UI. Mounted once via <ToastProvider> in
 * src/app/admin/(cms)/layout.tsx, so any admin page/component can call
 * useToast() without its own local toast state.
 *
 * - success() / error()  -> small auto-dismissing corner toast (replaces alert())
 * - confirm()            -> centered on-brand dialog, resolves a boolean (replaces confirm())
 * - prompt()              -> centered on-brand dialog with a text field, resolves string|null (replaces prompt())
 *
 * confirm/prompt are deliberately centered + backdrop-blocking rather than
 * corner toasts — for a destructive action (e.g. deleting location pages)
 * a small transient toast is too easy to miss or misclick. They're still
 * fully custom-styled, not the native browser dialog.
 */

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { CheckIcon, AlertIcon } from "@/components/admin/icons";

type ToastItem = { id: number; message: string; type: "success" | "error" };

type ConfirmOptions = {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Red/destructive styling for the confirm button. */
  danger?: boolean;
};

type PromptOptions = {
  title?: string;
  message?: string;
  defaultValue?: string;
  placeholder?: string;
  confirmLabel?: string;
  cancelLabel?: string;
};

type ConfirmState = ConfirmOptions & { id: number; resolve: (ok: boolean) => void };
type PromptState = PromptOptions & { id: number; resolve: (value: string | null) => void };

interface ToastContextValue {
  success: (message: string) => void;
  error: (message: string) => void;
  confirm: (options: ConfirmOptions | string) => Promise<boolean>;
  prompt: (options: PromptOptions | string) => Promise<string | null>;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast() must be used within a <ToastProvider>");
  return ctx;
}

let nextId = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);
  const [promptState, setPromptState] = useState<PromptState | null>(null);
  const [promptValue, setPromptValue] = useState("");
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const push = useCallback(
    (message: string, type: "success" | "error") => {
      const id = nextId++;
      setToasts((t) => [...t, { id, message, type }]);
      timers.current.set(id, setTimeout(() => dismiss(id), 4000));
    },
    [dismiss]
  );

  const success = useCallback((message: string) => push(message, "success"), [push]);
  const error = useCallback((message: string) => push(message, "error"), [push]);

  const confirm = useCallback((options: ConfirmOptions | string) => {
    const opts = typeof options === "string" ? { message: options } : options;
    return new Promise<boolean>((resolve) => {
      setConfirmState({ id: nextId++, resolve, ...opts });
    });
  }, []);

  const prompt = useCallback((options: PromptOptions | string) => {
    const opts = typeof options === "string" ? { message: options } : options;
    setPromptValue(opts.defaultValue ?? "");
    return new Promise<string | null>((resolve) => {
      setPromptState({ id: nextId++, resolve, ...opts });
    });
  }, []);

  function resolveConfirm(ok: boolean) {
    confirmState?.resolve(ok);
    setConfirmState(null);
  }

  function resolvePrompt(value: string | null) {
    promptState?.resolve(value);
    setPromptState(null);
  }

  // Memoized so components that list `toast` in a dependency array (e.g. a
  // useCallback that calls toast.success on save) don't re-run on every
  // toast add/dismiss — only if success/error/confirm/prompt themselves
  // change identity, which they don't (each is its own stable useCallback).
  const value = useMemo(
    () => ({ success, error, confirm, prompt }),
    [success, error, confirm, prompt]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Toast stack (success / error) */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`flex items-center gap-3 rounded-xl px-5 py-3.5 text-sm font-medium text-white shadow-lg transition-all ${
              t.type === "success" ? "bg-green-600" : "bg-red-600"
            }`}
          >
            {t.type === "success" ? <CheckIcon size={16} /> : <AlertIcon size={16} />}
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="ml-1 text-white/70 transition hover:text-white"
              aria-label="Dismiss"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Confirm dialog */}
      {confirmState && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4"
          onClick={() => resolveConfirm(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
            role="alertdialog"
            aria-modal="true"
          >
            <div className="flex items-start gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  confirmState.danger ? "bg-red-100 text-red-600" : "bg-zinc-100 text-zinc-600"
                }`}
              >
                <AlertIcon size={18} />
              </span>
              <div className="min-w-0">
                {confirmState.title && (
                  <p className="font-semibold text-zinc-900">{confirmState.title}</p>
                )}
                <p className="mt-1 text-sm text-zinc-600">{confirmState.message}</p>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => resolveConfirm(false)}
                className="rounded-md border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
              >
                {confirmState.cancelLabel ?? "Cancel"}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => resolveConfirm(true)}
                className={`rounded-md px-3.5 py-2 text-sm font-semibold text-white transition ${
                  confirmState.danger
                    ? "bg-red-600 hover:bg-red-700"
                    : "bg-zinc-900 hover:bg-zinc-800"
                }`}
              >
                {confirmState.confirmLabel ?? "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Prompt dialog */}
      {promptState && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/40 px-4"
          onClick={() => resolvePrompt(null)}
        >
          <form
            className="w-full max-w-sm rounded-xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              resolvePrompt(promptValue.trim() || null);
            }}
          >
            {promptState.title && <p className="font-semibold text-zinc-900">{promptState.title}</p>}
            {promptState.message && (
              <p className="mt-1 text-sm text-zinc-600">{promptState.message}</p>
            )}
            <input
              autoFocus
              type="text"
              value={promptValue}
              onChange={(e) => setPromptValue(e.target.value)}
              placeholder={promptState.placeholder}
              className="mt-3 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm text-zinc-900 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-400/20"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => resolvePrompt(null)}
                className="rounded-md border border-zinc-200 px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
              >
                {promptState.cancelLabel ?? "Cancel"}
              </button>
              <button
                type="submit"
                className="rounded-md bg-red-600 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                {promptState.confirmLabel ?? "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </ToastContext.Provider>
  );
}
