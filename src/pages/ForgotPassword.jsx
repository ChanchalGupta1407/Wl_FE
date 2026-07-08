import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForgetPasswordMutation } from '@/store/services/userApi';
import EmailPage from '../components/EmailPage';
import { useSelector } from 'react-redux';
import AuthLayout from '../components/AuthLayout';
import Icon from '@/components/Icon/Icon.jsx';
import { RequiredLabel } from '../../src/utils/helperFunctions';

import toastService from '../utils/toastService';
import Button from '../components/common/Button';
import executeRecaptcha from '../utils/recaptcha';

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
    if (isLoading) return;

    let recaptchaToken;
    try {
      recaptchaToken = await executeRecaptcha('forgot_password');
    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      toastService.error(error.message || 'Security verification failed. Please try again.');
      return;
    }

    if (!recaptchaToken) {
      toastService.error('Security verification failed. Please refresh the page and try again.');
      return;
    }

    try {
      const res = await forgetPassword({ email, recaptchaToken }).unwrap();

      toastService.success(res.message);
      setResetLinkSent(true);
    } catch (err) {
      if (err?.status === 404) {
        toastService.error('Email not registered');
      } else if (err?.status === 403) {
        toastService.error('Please verify your email before resetting your password');
      } else if (err?.status === 400) {
        toastService.error(err?.data?.message || 'Invalid request');
      } else {
        toastService.error('Something went wrong');
      }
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
                <Icon name="Email" className="w-10 h-10" /> Email <RequiredLabel />
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                name="email"
                value={email}
                onChange={handleEmailChange}
                className="mt-1 border border-gray-100 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] focus:border-transparent"
                required
              />
            </div>
            <button
              type="submit"
              disabled={!isValidEmail}
              className={`w-full py-2 rounded-lg text-lg font-semibold transition duration-200 ${
                isValidEmail ? 'bg-[#0d9488] text-white cursor-pointer hover:opacity-90' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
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
              className={`w-full py-2 rounded-lg text-lg font-semibold transition duration-200 ${
                !isLoading ? 'bg-[#0d9488] text-white cursor-pointer hover:opacity-90' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <Button
          type="button"
          onClick={() => navigate('/signin')}
          className="mt-6 w-full text-center text-sm font-semibold text-[#0d9488] hover:underline"
        >
          Back to Sign In
        </Button>
      </div>
    </AuthLayout>
  );
};

export default ForgotPassword;
