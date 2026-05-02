import React from 'react';
import { useNavigate } from 'react-router-dom';
import reset from '../assets/Reset.png';
import Button from './common/Button';

const ResetPageUi = () => {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-teal-100 via-white to-teal-100">
      <div className="bg-white p-10 rounded-xl shadow-lg text-center max-w-md w-full border-2 border-teal-600 hover:border-teal-400 hover:shadow-teal-500 hover:shadow-2xl transition-all duration-300">
        <div className="flex items-center justify-center mb-6 text-5xl">
          <img src={reset} alt="Reset Password" />
        </div>

        <h2 className="text-2xl font-extrabold text-color mb-4">Password Reset Successfully!</h2>
        <p className="text-gray-600 mb-8 text-lg">
          Your password has been updated. You can now sign in with your new password.
        </p>

        <Button
          onClick={() => navigate('/signin')}
          textColor="text-white"
          bgColor="bg-teal-600 hover:bg-teal-700"
          className="py-2 px-8 rounded-lg text-lg font-semibold focus:outline-none focus:ring-4 focus:ring-teal-400 focus:ring-opacity-50 transition-all duration-200"
          title="Back to Sign In"
        >
          Back to Sign In
        </Button>
      </div>
    </div>
  );
};

export default ResetPageUi;
