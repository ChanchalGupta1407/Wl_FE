import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Icon from './Icon/Icon';

const AuthLayout = ({ children, title, subtitle, leftPanelContent, onBackClick }) => {
  const navigate = useNavigate();

  const handleBack = (e) => {
    if (e) e.preventDefault();
    if (onBackClick) {
      onBackClick();
      return;
    }
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-6 bg-auth">
      {/* Mobile Header */}
      <div className="w-full max-w-6xl flex justify-between items-center md:mb-6 mb-0 lg:hidden px-2">
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-2 text-[#0d9488] font-medium hover:opacity-80 transition-opacity bg-transparent border-none p-0 cursor-pointer"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19 12H5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M12 19L5 12L12 5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </button>
        <img src="/latestLogo.webp" alt="Logo" className="h-24 w-auto object-contain" />
      </div>

      <div className="w-full max-w-6xl flex flex-col lg:flex-row rounded-2xl overflow-hidden shadow-2xl mx-2">
        {/* Illustration Side */}
        <div className="hidden lg:flex lg:flex-col lg:w-1/2 bg-[#13c2b3] p-8 lg:p-12 relative overflow-hidden gap-4">
          <button type="button" onClick={handleBack} className="z-50 text-white bg-transparent border-none p-0 cursor-pointer text-left">
            <div className="flex  items-center gap-2">
              <Icon name="ArrrowLeftWhite" className="w-10 h-10" /> Back
            </div>
          </button>
          <div className="relative z-10 flex flex-col h-full justify-between">
            {leftPanelContent ? (
              leftPanelContent
            ) : (
              <div>
                <div>
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-4xl font-bold text-white"
                  >
                    Welcome Back
                  </motion.h1>
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-white mt-4 max-w-sm"
                  >
                    Access your account to manage your tasks, view analytics, and stay connected.
                  </motion.p>
                </div>

                <motion.div
                  className="animate-float"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                >
                  <svg
                    width="300"
                    height="300"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="text-white opacity-20"
                  >
                    <path
                      fillRule="evenodd"
                      clipRule="evenodd"
                      d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM12 5C13.66 5 15 6.34 15 8C15 9.66 13.66 11 12 11C10.34 11 9 9.66 9 8C9 6.34 10.34 5 12 5ZM6 15.98C6.29 13.81 8.4 12.16 11 12.16C13.6 12.16 15.71 13.81 16 15.98C14.86 17.19 13.5 18 12 18C10.5 18 9.14 17.19 6 15.98Z"
                      fill="currentColor"
                    />
                  </svg>
                </motion.div>
              </div>
            )}
          </div>

          {/* Background pattern */}
          <div className="absolute inset-0 bg-[#0d9488]"></div>
        </div>

        {/* Form Side */}
        <div className="w-full lg:w-1/2 bg-white p-6 md:p-12 flex items-center relative border-2 border-[#0f766e] lg:border-0 rounded-2xl lg:rounded-none mt-0">
          <div className="max-w-lg mx-auto w-full">
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold mb-2">{title}</h2>
              {subtitle && <p className="text-gray-600 text-sm md:text-base">{subtitle}</p>}
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
