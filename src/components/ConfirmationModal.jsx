import { Button } from '@mui/material';
import React from 'react';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, text }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 black-bg bg-opacity-50 flex items-center justify-center z-50 px-6 md:px-0">
      <div className="white-bg p-6 rounded-md w-80 md:w-96">
        <h2 className="lg:text-lg text-gray font-semibold mb-4 text-center">{text}</h2>
        <div className="flex justify-center gap-4 mt-6">
          <Button className="bg-primary" onClick={onConfirm} variant="contained">
            Yes
          </Button>
          <Button onClick={onClose} variant="outlined" color="error">
            No
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
