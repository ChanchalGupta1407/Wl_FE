import React from 'react';
import { toast, cssTransition } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// --- ANIMATION TRANSITIONS ---
const SlideTransition = cssTransition({
  enter: 'toast-slide-enter',
  exit: 'toast-slide-exit',
  appendPosition: false,
  collapse: true,
  collapseDuration: 300,
});

const BounceTransition = cssTransition({
  enter: 'toast-bounce-enter',
  exit: 'toast-bounce-exit',
  appendPosition: false,
  collapse: true,
  collapseDuration: 300,
});

const FlipTransition = cssTransition({
  enter: 'toast-flip-enter',
  exit: 'toast-flip-exit',
  appendPosition: false,
  collapse: true,
  collapseDuration: 300,
});

const HologramTransition = cssTransition({
  enter: 'toast-hologram-enter',
  exit: 'toast-hologram-exit',
  appendPosition: false,
  collapse: true,
  collapseDuration: 300,
});

const getTransition = (animationName) => {
  switch (animationName) {
    case 'bounce': return BounceTransition;
    case 'flip': return FlipTransition;
    case 'hologram': return HologramTransition;
    case 'slide':
    default: return SlideTransition;
  }
};

// Minimalist custom icons using raw SVG to prevent bundle bloat
const SuccessIcon = () => (
  <svg className="w-[18px] h-[18px] text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
  </svg>
);

const ErrorIcon = () => (
  <svg className="w-[18px] h-[18px] text-rose-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const InfoIcon = () => (
  <svg className="w-[18px] h-[18px] text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const WarningIcon = () => (
  <svg className="w-[18px] h-[18px] text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
  </svg>
);

let activeToastId = null;

// Pure Tailwind configuration overriding react-toastify's defaults via !important
const defaultOptions = {
  position: 'top-right',
  autoClose: 3500,
  hideProgressBar: true,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  closeButton: false, // Hidden for a cleaner, minimalist look
  transition: SlideTransition,
  className: '!bg-white !shadow-[0_8px_30px_rgba(0,0,0,0.06)] !border !border-slate-100 !rounded-[16px] !px-4 !py-3.5 !min-h-0 !w-auto !max-w-md !mx-auto',
  bodyClassName: '!text-slate-800 !font-sans !text-[14px] !font-medium !p-0 !m-0 !flex !items-center !gap-3',
};

const toastService = {
  success: (message, options = {}) => {
    if (activeToastId) return;

    activeToastId = toast.success(message, {
      ...defaultOptions,
      ...options,
      transition: options.animation ? getTransition(options.animation) : defaultOptions.transition,
      icon: <SuccessIcon />,
      onClose: () => {
        activeToastId = null;
        options.onClose?.();
      },
    });
  },

  error: (message, options = {}) => {
    toast.error(message, {
      ...defaultOptions,
      ...options,
      transition: options.animation ? getTransition(options.animation) : defaultOptions.transition,
      icon: <ErrorIcon />,
      toastId: `error-${Date.now()}`,
      autoClose: options.autoClose || 5000,
    });
  },

  apiError: (error, defaultMessage = 'An error occurred', options = {}) => {
    // Extract specific backend error if available, else fallback to the provided frontend message
    const message = error?.data?.message || error?.data?.error || error?.message || defaultMessage;
    toastService.error(message, options);
  },

  warning: (message, options = {}) => {
    toast.warn(message, {
      ...defaultOptions,
      ...options,
      transition: options.animation ? getTransition(options.animation) : defaultOptions.transition,
      icon: <WarningIcon />,
      toastId: `warning-${Date.now()}`,
    });
  },

  info: (message, options = {}) => {
    toast.info(message, {
      ...defaultOptions,
      ...options,
      transition: options.animation ? getTransition(options.animation) : defaultOptions.transition,
      icon: <InfoIcon />,
      toastId: options.toastId || `info-${Date.now()}`,
    });
  },

  loading: (message, options = {}) => {
    return toast.loading(message, {
      ...defaultOptions,
      ...options,
      transition: options.animation ? getTransition(options.animation) : defaultOptions.transition,
      className: '!bg-white !shadow-[0_8px_30px_rgba(0,0,0,0.06)] !border !border-slate-100 !rounded-[16px] !px-4 !py-3.5 !min-h-0 !w-auto !max-w-md !mx-auto',
      bodyClassName: '!text-slate-800 !font-sans !text-[14px] !font-medium !p-0 !m-0',
    });
  },

  // --- NEW IDEA 1: Actionable Toasts ---
  // Useful for "Undo" or "View details" flows directly in the toast
  action: (message, buttonText, onActionClick, options = {}) => {
    toast(
      <div className="flex items-center justify-between w-full gap-5">
        <span className="text-slate-800 text-[14px] font-medium">{message}</span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onActionClick();
            toast.dismiss(); // Close after action
          }}
          className="px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors shrink-0"
        >
          {buttonText}
        </button>
      </div>,
      {
        ...defaultOptions,
        ...options,
        transition: options.animation ? getTransition(options.animation) : defaultOptions.transition,
        icon: <SuccessIcon />,
      }
    );
  },

  // --- NEW IDEA 2: Promise Toasts ---
  // Automatically handles loading, success, and error states for an async action
  promise: (promise, messages = { pending: 'Loading...', success: 'Success!', error: 'Failed' }, options = {}) => {
    const transition = options.animation ? getTransition(options.animation) : defaultOptions.transition;
    return toast.promise(promise, {
      pending: {
        render: messages.pending,
        ...defaultOptions,
        transition,
        className: '!bg-white !shadow-[0_8px_30px_rgba(0,0,0,0.06)] !border !border-slate-100 !rounded-[16px] !px-4 !py-3.5 !min-h-0',
      },
      success: {
        render: messages.success,
        ...defaultOptions,
        transition,
        icon: <SuccessIcon />,
      },
      error: {
        render: messages.error,
        ...defaultOptions,
        transition,
        icon: <ErrorIcon />,
      }
    });
  },

  update: (id, options = {}) => {
    toast.update(id, {
      ...options,
    });
  },

  dismiss: () => {
    toast.dismiss();
  },

  isActive: (toastId) => {
    return toast.isActive(toastId);
  },
};

export default toastService;
