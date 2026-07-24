import React, { useEffect } from 'react';
import { FiAlertTriangle, FiX } from 'react-icons/fi';

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  // Legacy props:
  text,
  confirmText,
  // New props for better UX:
  title,
  message,
  confirmButtonText,
  confirmButtonClass,
  cancelButtonText = 'Cancel',
  disableConfirm = false,
}) => {
  if (!isOpen) return null;

  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  // Determine what text to show based on what props were provided
  const displayTitle = title || 'Confirm Action';
  const displayMessage = message || text || 'Are you sure you want to proceed?';
  const displayConfirmBtn = confirmButtonText || confirmText || 'Confirm';
  const btnClass = confirmButtonClass || 'bg-red-600 hover:bg-red-700 focus:ring-red-500';

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-0">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div 
        className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md transform overflow-hidden transition-all flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header / Icon */}
        <div className="px-6 pt-6 pb-4 flex flex-col items-center text-center">
          <div className="mx-auto flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-full bg-red-100 mb-4">
            <FiAlertTriangle className="h-7 w-7 text-red-600" aria-hidden="true" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 leading-tight">
            {displayTitle}
          </h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed font-medium px-2">
            {displayMessage}
          </p>
        </div>

        {/* Actions */}
        <div className="px-6 pb-6 pt-2 flex flex-col sm:flex-row gap-3 sm:justify-center">
          <button
            type="button"
            className="w-full sm:w-auto inline-flex justify-center items-center px-6 py-2.5 border border-slate-200 shadow-sm text-sm font-bold rounded-lg text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 transition-colors"
            onClick={onClose}
            disabled={disableConfirm}
          >
            {cancelButtonText}
          </button>
          <button
            type="button"
            className={`w-full sm:w-auto inline-flex justify-center items-center px-6 py-2.5 border border-transparent shadow-sm text-sm font-bold rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${disableConfirm ? 'opacity-50 cursor-not-allowed' : ''} ${btnClass}`}
            onClick={onConfirm}
            disabled={disableConfirm}
          >
            {displayConfirmBtn}
          </button>
        </div>
        
        {/* Absolute Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default ConfirmationModal;