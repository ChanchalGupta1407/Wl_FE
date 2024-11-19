import React from "react";

const ConfirmationModal = ({ isOpen, onClose, onConfirm, text }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-md w-96">
        <h2 className="text-lg text-gray-600 font-semibold mb-4 text-center">
          {text}
        </h2>
        <div className="flex justify-evenly mt-6">
          <button
            onClick={onConfirm}
            className="background  text-white font-semibold px-8 py-2 rounded-md "
          >
            Yes
          </button>
          <button
            onClick={onClose}
            className="background text-white font-semibold px-8 py-2 rounded-md"
          >
            No
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
