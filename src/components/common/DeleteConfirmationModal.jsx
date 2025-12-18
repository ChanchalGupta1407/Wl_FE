import React from 'react';
import { MdOutlineClose } from 'react-icons/md';

const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, itemType, itemName }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50">
      <div className="white-bg p-6 rounded-lg shadow-lg w-11/12 max-w-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray">Confirm Deletion</h2>
          <button onClick={onClose} className="text-gray hover:text-[var(--color-light-gray)]">
            <MdOutlineClose size={24} />
          </button>
        </div>
        <p className="text-gray mb-6">
          Are you sure you want to delete the {itemType}
          <span className="font-semibold">{itemName}</span>? This action cannot be undone.
        </p>
        <div className="flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray rounded-md gray-button transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 bg-danger white-text rounded-md hover:bg-[var(--color-red)] transition-colors duration-200"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmationModal;
