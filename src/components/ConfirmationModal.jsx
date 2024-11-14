import React from "react";

const ConfirmationModal = ({ isOpen, onClose, onConfirm }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-md w-96">
        <h2 className="text-xl font-semibold mb-4">
          Are you sure you want to log out?
        </h2>
        <div className="flex justify-evenly">
          <button
            onClick={onConfirm}
            className="background  text-white px-8 py-2 rounded-md "
          >
            Yes
          </button>
          <button
            onClick={onClose}
            className="background text-white px-8 py-2 rounded-md"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
