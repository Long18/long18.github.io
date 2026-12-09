import { X } from 'runeicons-react';

import { Toast, ToastAction, ToastClose, ToastDescription, ToastProvider, ToastViewport } from '../../components/ui/toast';
import { kitText } from './kit-text';
import { dismissToast, useToastStore } from './toast-store';

/** The admin's notices: 10 s each, paused while hovered or focused; F8 jumps to them. */
export function AdminToaster() {
  const toasts = useToastStore((s) => s.toasts);
  return (
    <ToastProvider duration={10_000} label={kitText.toastRegion}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          className="adm-toast"
          data-tone={toast.tone}
          type={toast.tone === 'bad' ? 'foreground' : 'background'}
          onOpenChange={(open) => !open && dismissToast(toast.id)}
        >
          <ToastDescription className="adm-toast__text">{toast.message}</ToastDescription>
          {toast.action ? (
            <ToastAction className="btn btn--sm" altText={toast.action.label} onClick={toast.action.run}>
              {toast.action.label}
            </ToastAction>
          ) : null}
          <ToastClose className="icon-btn" aria-label={kitText.dismiss}>
            <X size={14} />
          </ToastClose>
        </Toast>
      ))}
      <ToastViewport className="adm-toasts" />
    </ToastProvider>
  );
}
