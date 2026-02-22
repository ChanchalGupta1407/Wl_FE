import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
let activeToastId = null;

const defaultOptions = {
  position: 'top-right',
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
  progress: undefined,
  theme: 'light',
  pauseOnFocusLoss: false,
  newestOnTop: true,
  closeButton: true,
};

const toastService = {
  success: (message, options = {}) => {
    if (activeToastId) return;

    activeToastId = toast.success(message, {
      ...defaultOptions,
      ...options,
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
      toastId: `error-${Date.now()}`,
      autoClose: options.autoClose || 5000,
    });
  },

  warning: (message, options = {}) => {
    toast.warn(message, {
      ...defaultOptions,
      ...options,
      toastId: `warning-${Date.now()}`,
    });
  },

  info: (message, options = {}) => {
    toast.info(message, {
      ...defaultOptions,
      ...options,
      toastId: options.toastId || `info-${Date.now()}`,
    });
  },

  loading: (message, options = {}) => {
    return toast.loading(message, {
      ...defaultOptions,
      ...options,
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
