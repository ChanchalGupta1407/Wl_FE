import React, { useEffect } from 'react';
import Button from './common/Button';

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  text,
  confirmText = 'Yes',
  disableConfirm = false,
}) => {
  if (!isOpen) return null;

  useEffect(() => {
    const handleEsc = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  return (
    <div  
      className="fixed inset-0 bg-black/50 bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 px-6 md:px-0 cursor-pointer"
      onClick={onClose}
    >
      <div  
        className="bg-white p-6 rounded-md w-80 md:w-96 cursor-pointer"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="lg:text-lg text-gray-600 font-semibold mb-4 text-center">{text}</h2>

        <div className="flex justify-center gap-4 mt-6">
          <Button
            className="bg-[#0d9488] text-white px-6 py-1"
            onClick={onConfirm}
            variant="contained"
            disabled={disableConfirm}
          >
            {confirmText}
          </Button>

          <Button
            className="px-6 py-1 border border-[var(--color-red)] text-[var(--color-red)]"
            onClick={onClose}
            disabled={disableConfirm}
          >
            No
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;