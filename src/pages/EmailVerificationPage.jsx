import React, { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useVerifyEmailMutation } from '@/store/services/authApi';
import AuthLayout from '../components/AuthLayout'; // Assuming you have a layout
import toastService from '../utils/toastService';
import Loading from '../components/Loading';

const EmailVerificationPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [verifyEmail, { isLoading, isSuccess, isError, error }] = useVerifyEmailMutation();
  const [verificationStatus, setVerificationStatus] = useState('Verifying your email...');
  const initiatedRef = useRef(false);

  useEffect(() => {
    if (token) {
      if (initiatedRef.current) return;
      initiatedRef.current = true;

      verifyEmail(token)
        .unwrap()
        .then((response) => {
          if (response.success) {
            setVerificationStatus('Email verified successfully! You can now log in.');
            toastService.success('Email verified successfully! Redirecting to login...');
            setTimeout(() => {
              navigate('/signin');
            }, 3000);
          } else {
            // This case might occur if the API returns success: false even with a 2xx status
            setVerificationStatus(
              response.message || 'Email verification failed. Please try again or contact support.',
            );
            toastService.error(response.message || 'Email verification failed.');
          }
        })
        .catch((err) => {
          // This catches errors from the mutation (e.g., network error, 4xx/5xx status)
          let message = 'Email verification failed. The link may be invalid or expired.';
          if (err.data && err.data.message) {
            message = err.data.message;
          } else if (err.message) {
            message = err.message;
          }
          setVerificationStatus(message);
          toastService.error(message);
        });
    } else {
      setVerificationStatus('Invalid verification link. No token provided.');
      toastService.error('Invalid verification link.');
    }
  }, [token, verifyEmail, navigate]);

  return (
    <AuthLayout title="Email Verification" subtitle={verificationStatus}>
      <div className="text-center">
        {isLoading && (
          <p>
            <Loading />
          </p>
        )}
        {!isLoading && (
          <Link
            to="/signin"
            className="button w-full text-white py-2.5 px-4 bg-teal-600 hover:bg-teal-700 rounded-lg text-lg font-semibold transition-transform duration-300 ease-in-out mt-4"
          >
            Go to Sign In
          </Link>
        )}
      </div>
    </AuthLayout>
  );
};

export default EmailVerificationPage;
