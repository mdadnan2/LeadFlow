import { useEffect, useState } from "react";

export type ToastType = "success" | "error";

export interface ToastData {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastItemProps {
  toast: ToastData;
  onRemove: (id: number) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger enter animation
    const show = setTimeout(() => setVisible(true), 10);
    // Start exit after 3.5s
    const hide = setTimeout(() => setVisible(false), 3500);
    // Remove after exit animation
    const remove = setTimeout(() => onRemove(toast.id), 4000);
    return () => { clearTimeout(show); clearTimeout(hide); clearTimeout(remove); };
  }, []);

  const base = "flex items-start gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium max-w-sm w-full transition-all duration-300";
  const styles = toast.type === "success"
    ? "bg-green-600 text-white"
    : "bg-red-600 text-white";
  const icon = toast.type === "success" ? "✓" : "✕";

  return (
    <div className={`${base} ${styles} ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"}`}>
      <span className="mt-0.5 shrink-0 font-bold">{icon}</span>
      <span className="flex-1">{toast.message}</span>
      <button onClick={() => onRemove(toast.id)} className="shrink-0 opacity-70 hover:opacity-100">✕</button>
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastData[];
  onRemove: (id: number) => void;
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 items-end">
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}

let _nextId = 1;

export function useToast() {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const push = (message: string, type: ToastType = "success") =>
    setToasts((prev) => [...prev, { id: _nextId++, message, type }]);

  const remove = (id: number) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  return { toasts, toast: push, removeToast: remove };
}
