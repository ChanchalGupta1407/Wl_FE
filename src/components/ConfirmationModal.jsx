import React from 'react';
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

  return (
    <div className="fixed inset-0 black-bg bg-opacity-50 flex items-center justify-center z-50 px-6 md:px-0">
      <div className="white-bg p-6 rounded-md w-80 md:w-96">
        <h2 className="lg:text-lg text-gray font-semibold mb-4 text-center">
          {text}
        </h2>

        <div className="flex justify-center gap-4 mt-6">
          <Button
            className="bg-primary px-6 py-1"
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
