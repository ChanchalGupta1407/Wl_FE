import React from 'react';
import { IoArrowBackOutline } from 'react-icons/io5';
import { useNavigate } from 'react-router-dom';

const ErrorPage = ({ error, resetErrorBoundary, onReset, variant = 'page' }) => {
  let navigate;
  try {
    navigate = useNavigate();
  } catch (e) {
    // Not in router context
  }

  const handleClick = () => {
    if (onReset) {
      onReset();
    } else if (navigate) {
      navigate('/');
    } else {
      window.location.href = '/';
    }
  };
  return (
    <div
      className={`flex flex-col bg-white items-center justify-center ${variant === 'page' ? 'h-screen' : 'h-full p-6 py-12'}`}
    >
      <div>
        {variant === 'page' ? (
          <img src="/Error.gif" className="h-[500px]" alt="Error" />
        ) : (
          <div className="text-gray-400 mb-4 bg-gray-50 rounded-full p-4">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
        )}
      </div>
      <div className="text-red-500 font-bold p-4 max-w-full overflow-auto break-words whitespace-pre-wrap mt-4 bg-red-50 rounded-lg text-center mx-4 border border-red-200">
        <p className="text-sm text-gray-700 mb-2">Developer Error Details:</p>
        {error?.message || 'Something went wrong.'}
        {error?.stack && <p className="text-xs font-mono mt-2 text-left text-red-400 max-h-40 overflow-y-auto">{error.stack}</p>}
      </div>
      <div>
        <button
          className="relative inline-flex items-center justify-center p-0.5 mb-2 me-2  mt-4 overflow-hidden text-sm font-medium  rounded-lg group bg-gradient-to-br from-green-400 to-blue-600 group-hover:from-green-400 group-hover:to-blue-600 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-green-200 dark:focus:ring-green-800"
          onClick={resetErrorBoundary}
        >
          <span 
            onClick={handleClick}
            className="flex items-center gap-4 relative px-5 py-2.5 transition-all ease-in duration-75 bg-[#0d9488] rounded-md group-hover:bg-opacity-0  cursor-pointer"
          >
            {variant === 'page' ? <IoArrowBackOutline size={18} /> : null}
            {variant === 'page' ? 'Back To Home Page' : 'Try Again'}
          </span>
        </button>
      </div>
    </div>
  );
};

export default ErrorPage;
