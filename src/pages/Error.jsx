import React from 'react';
import { IoArrowBackOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';

const ErrorPage = ({ error, resetErrorBoundary }) => {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate('/');
  };
  return (
    <div className="flex flex-col bg-white h-screen items-center justify-center">
      <div>
        <img src="/Error.gif" className="h-[500px] " />
      </div>
      <span className="hidden">{error?.message || 'Something went wrong.'}</span>
      <div>
        <button
          className="relative inline-flex items-center justify-center p-0.5 mb-2 me-2  mt-4 overflow-hidden text-sm font-medium text-gray-900 rounded-lg group bg-gradient-to-br from-green-400 to-blue-600 group-hover:from-green-400 group-hover:to-blue-600 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-green-200 dark:focus:ring-green-800"
          onClick={resetErrorBoundary}
        >
          <span
            onClick={handleClick}
            className="flex items-center gap-4 relative px-5 py-2.5 transition-all ease-in duration-75 bg-white dark:bg-gray-900 rounded-md group-hover:bg-opacity-0"
          >
            <IoArrowBackOutline size={18} /> Back To Home Page
          </span>
        </button>
      </div>
    </div>
  );
};

export default ErrorPage;
