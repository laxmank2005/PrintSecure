import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Info, AlertTriangle, Loader2 } from 'lucide-react';

// Track active toasts
let activeToasts = [];
const MAX_TOASTS = 2;

/**
 * Custom toast wrapper that limits to 2 visible toasts
 * Auto-dismisses oldest when new ones arrive
 */
function showToast(message, options = {}) {
  // If we have max toasts, dismiss the oldest one
  if (activeToasts.length >= MAX_TOASTS) {
    const oldestToast = activeToasts.shift();
    toast.dismiss(oldestToast);
  }

  // Show new toast
  const toastId = toast(message, {
    ...options,
    onClose: () => {
      // Remove from active list when closed
      activeToasts = activeToasts.filter(id => id !== toastId);
    }
  });

  // Add to active list
  activeToasts.push(toastId);

  return toastId;
}

/**
 * Success toast - with CheckCircle icon
 */
export function showSuccess(message, duration = 2500) {
  return showToast(
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <CheckCircle size={18} style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>,
    {
      duration,
      style: {
        background: '#ffffff',
        color: '#059669',
        border: '1px solid #34d399',
        padding: '12px 16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        borderRadius: '8px',
      },
      icon: null, // Remove default icon
    }
  );
}

/**
 * Error toast - with XCircle icon
 */
export function showError(message, duration = 3000) {
  return showToast(
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <XCircle size={18} style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>,
    {
      duration,
      style: {
        background: '#ffffff',
        color: '#dc2626',
        border: '1px solid #f87171',
        padding: '12px 16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        borderRadius: '8px',
      },
      icon: null, // Remove default icon
    }
  );
}

/**
 * Info toast - with Info icon
 */
export function showInfo(message, duration = 2500) {
  return showToast(
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <Info size={18} style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>,
    {
      duration,
      style: {
        background: '#ffffff',
        color: '#2563eb',
        border: '1px solid #60a5fa',
        padding: '12px 16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        borderRadius: '8px',
      },
      icon: null, // Remove default icon
    }
  );
}

/**
 * Warning toast - with AlertTriangle icon
 */
export function showWarning(message, duration = 2500) {
  return showToast(
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <AlertTriangle size={18} style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>,
    {
      duration,
      style: {
        background: '#ffffff',
        color: '#d97706',
        border: '1px solid #fbbf24',
        padding: '12px 16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        borderRadius: '8px',
      },
      icon: null, // Remove default icon
    }
  );
}

/**
 * Loading toast - with Loader2 icon
 */
export function showLoading(message) {
  return toast(
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <Loader2 size={18} style={{ flexShrink: 0, animation: 'spin 1s linear infinite' }} />
      <span>{message}</span>
    </div>,
    {
      duration: Infinity,
      style: {
        background: '#ffffff',
        color: '#475569',
        border: '1px solid #cbd5e1',
        padding: '12px 16px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        borderRadius: '8px',
      },
      icon: null, // Remove default icon
    }
  );
}

/**
 * Dismiss specific toast
 */
export function dismissToast(toastId) {
  toast.dismiss(toastId);
  activeToasts = activeToasts.filter(id => id !== toastId);
}

/**
 * Dismiss all toasts
 */
export function dismissAll() {
  toast.dismiss();
  activeToasts = [];
}

// Export default toast for backward compatibility
export default {
  success: showSuccess,
  error: showError,
  info: showInfo,
  warning: showWarning,
  loading: showLoading,
  dismiss: dismissToast,
  dismissAll,
};
