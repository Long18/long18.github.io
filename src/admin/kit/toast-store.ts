import { create } from 'zustand';

export type AdminToast = {
  id: number;
  message: string;
  tone?: 'bad';
  /** One action, such as Undo; the toast closes after it runs. */
  action?: { label: string; run: () => void };
};

export const useToastStore = create<{ toasts: AdminToast[] }>(() => ({ toasts: [] }));

let nextId = 0;

export function showToast(toast: Omit<AdminToast, 'id'>): void {
  const id = ++nextId;
  useToastStore.setState((s) => ({ toasts: [...s.toasts, { ...toast, id }] }));
}

export function dismissToast(id: number): void {
  useToastStore.setState((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
}
