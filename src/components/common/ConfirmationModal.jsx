import React from 'react';
import { MdOutlineClose } from 'react-icons/md';

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmButtonText = 'Confirm',
  confirmButtonClass = 'bg-blue-600 hover:bg-blue-700',
  children, // Add children here
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="bg-white px-4 py-4 rounded-lg shadow-lg w-11/12 max-w-md border border-primary">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-600">{title}</h2>
          <button onClick={onClose} className="text-gray-600 hover:bg-gray-50">
            <MdOutlineClose size={24} />
          </button>
        </div>
        <p className="text-gray-600 mb-6">{message}</p>
        {children && <div className="mb-6">{children}</div>} {/* Render children if provided */}
        <div className="flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-1 border border-[var(--color-red)] rounded-md text-red-500 hover:bg-gray-100 transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-1 text-white bg-[#0d9488] rounded-md transition-colors duration-200 ${confirmButtonClass}`}
          >
            {confirmButtonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
