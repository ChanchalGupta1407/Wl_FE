import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForgetPasswordMutation } from '@/store/services/userApi';
import EmailPage from '../components/EmailPage';
import { useSelector } from 'react-redux';
import AuthLayout from '../components/AuthLayout';
import Icon from '@/components/Icon/Icon.jsx';
import { RequiredLabel } from '../../src/utils/helperFunctions';

import toastService from '../utils/toastService';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isValidEmail, setIsValidEmail] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resetLinkSent, setResetLinkSent] = useState(false);
  const [forgetPassword, { isLoading }] = useForgetPasswordMutation();
  const navigate = useNavigate();

  const role = useSelector((store) => store?.auth?.user?.role);

  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(value);
  };

  const handleEmailChange = (e) => {
    const inputEmail = e.target.value;
    setEmail(inputEmail);
    setIsValidEmail(validateEmail(inputEmail));
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (isValidEmail) {
      setIsSubmitted(true);
    } else {
      toastService.error('Please enter a valid email address.');
    }
  };

  const handleSendResetLink = async (e) => {
    e.preventDefault();

    try {
      await forgetPassword(email).unwrap();
      toastService.success('Password reset link has been sent to your email.');
      setResetLinkSent(true);
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to send reset link.');
    }
  };

  useEffect(() => {
    if (window.localStorage.getItem('auth')) {
      if (role === 'entity_manager') {
        navigate('/entity-manager');
      } else if (role === 'referral_partner') {
        navigate('/referral-partner/dashboard');
      } else if (role === 'admin') {
        navigate('/admin/dashboard');
      }
    }
  }, []);

  if (resetLinkSent) {
    return <EmailPage />;
  }
  const dynamicTitle = isSubmitted ? 'Confirm Your Email' : 'Reset Password';

  return (
    <AuthLayout
      title={dynamicTitle}
      subtitle="Enter your email and we'll send you instructions to reset your password"
    >
      <div>
        {/* <h2 className="text-xl font-bold text-center mb-6">
          {isSubmitted ? "Confirm Your Email" : "Forgot Password"}
        </h2> */}

        {!isSubmitted ? (
          <form onSubmit={handleEmailSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="flex items-center gap-1 text-m font-bold">
                <Icon name="Email" className= 'w-10 h-10' /> Email <RequiredLabel />
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                name="email"
                value={email}
                onChange={handleEmailChange}
                className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                required
              />
            </div>
            <button
              type="submit"
              disabled={!isValidEmail}
              className={`w-full white-text py-2 rounded-lg text-lg bg-primary font-semibold transition duration-200 ${
                isValidEmail ? 'button cursor-pointer' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              Next
            </button>
          </form>
        ) : (
          <form onSubmit={handleSendResetLink} className="space-y-6">
            <p className="text-gray-600 text-center">
              Sending reset link to <span className="font-bold">{email}</span>
            </p>
            <button
              type="submit"
              disabled={isLoading}
              className={`w-full white-text py-2 bg-primary hover:bg-teal-600 rounded-lg text-lg font-semibold transition duration-200 ${
                !isLoading ? 'button cursor-pointer' : 'bg-gray-400 cursor-not-allowed'
              }`}
            >
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p
          className="text-color mt-6 text-center text-m font-semibold hover:underline cursor-pointer"
          onClick={() => navigate('/signin')}
        >
          Back to Sign In
        </p>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
