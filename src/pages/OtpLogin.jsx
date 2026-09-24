import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { auth, verifyOTP } from '../firebase';
import { useVerifyAndSignInMutation } from '@/store/services/authApi';
import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { loginFulfilled } from '@/store/slices/authSlice';
import { closeGatingModal } from '@/store/slices/uiSlice';
import { useDispatch } from 'react-redux';
import { FaPhoneSquareAlt } from 'react-icons/fa';
import toastService from '../utils/toastService';
import { getFCMToken, registerFcmDevice } from '../utils/fcmBridge';

const OtpLogin = () => {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [verifyAndSignIn, { isLoading: isVerifyingAndSigningIn }] = useVerifyAndSignInMutation();

  const handleSendOTP = async (phoneNumber) => {
    const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;
    setLoading(true);
    try {
      const recaptcha = new RecaptchaVerifier(auth, 'recaptcha', {});
      const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, recaptcha);
      window.confirmationResult = confirmationResult;
      setStep(2);
      toastService.success('OTP sent to your mobile number!');
    } catch (error) {
      let message = 'Failed to send OTP';
      if (error.code === 'auth/invalid-phone-number') {
        message = 'Invalid phone number format. Please check and try again.';
      } else if (error.code === 'auth/too-many-requests') {
        message = 'Too many requests. Please try again later.';
      } else if (error.code === 'auth/quota-exceeded') {
        message = 'SMS quota exceeded. Please try again later.';
      } else if (error.code === 'auth/user-disabled') {
        message = 'This user is disabled. Please contact us for support.';
      } else if (error.message) {
        message = error.message;
      }
      toastService.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await verifyOTP(otp);
      const idToken = response._tokenResponse?.idToken;
      const contact_number = response.user?.phoneNumber;
      if (!idToken || !contact_number) {
        toastService.error('Could not extract idToken or contact number from response');
        return;
      }
      let backendResponse;
      try {
        const fcmToken = await getFCMToken();
        backendResponse = await verifyAndSignIn({ idToken, contact_number, fcmToken }).unwrap();
      } catch (err) {
        let message = 'Login failed. Please try again.';
        if (err?.data?.message === 'Unauthorized') {
          message = 'Session expired or invalid credentials. Please try again.';
        } else if (err?.data?.message === 'User not found') {
          message = 'No user found with this phone number.';
        } else if (err?.data?.message === 'User is not verified. Please verify your email.') {
          message = 'Your account is not verified. Please verify your email.';
        } else if (err?.data?.message === 'User is blocked. Please contact  support.') {
          message = 'Your account is blocked. Please contact support.';
        } else if (err?.data?.message) {
          message = err.data.message;
        }
        toastService.error(message, { autoClose: 7000 });
        setTimeout(() => navigate('/signin'), 3000);
      }

      dispatch(loginFulfilled(backendResponse));
      dispatch(closeGatingModal());

      // Register FCM device token via dedicated endpoint (fire-and-forget)
      if (backendResponse?.accessToken) {
        registerFcmDevice(backendResponse.accessToken);
      }

      window.localStorage.setItem('access_token', backendResponse?.accessToken?.replace('"', ''));
      window.localStorage.setItem('refresh_token', backendResponse?.refreshToken);
      toastService.success('Logged in successfully!');
      const user = backendResponse?.user;
      if (user?.role === 'admin') {
        navigate('/admin');
      } else if (user?.role === 'entity_manager') {
        const hasEntity = user?.entity_id;
        if (user?.isNewUser && !hasEntity) {
          navigate('/entity-manager/profile');
        } else {
          navigate('/entity-manager');
        }
      } else if (user?.role === 'referral_partner') {
        navigate('/referral-partner');
      } else {
        toastService.error('Invalid role');
      }
    } catch (e) {
      let message = 'Invalid OTP or sign-in failed';
      if (e.code === 'auth/invalid-verification-code') {
        message = 'Invalid OTP. Please check and try again.';
      } else if (e.code === 'auth/code-expired') {
        message = 'OTP has expired. Please request a new one.';
      } else if (e.message) {
        message = e.message;
      }
      toastService.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign In using OTP" subtitle="Enter your mobile number to receive an OTP">
      {/* Google reCAPTCHA widget will be rendered here by Firebase */}
      {step === 1 && (
        <div id="recaptcha" className="flex justify-center items-center min-h-[60px]"></div>
      )}
      {step === 1 ? (
        <form
          className="space-y-6"
          onSubmit={(e) => {
            e.preventDefault();
            handleSendOTP(phone);
          }}
        >
          <label
            htmlFor="phone"
            className="flex items-center gap-1 text-m font-bold mb-1 mt-3 text-center"
          >
            <FaPhoneSquareAlt /> Phone Number
          </label>
          <PhoneInput
            country={'in'}
            value={phone}
            onChange={setPhone}
            inputProps={{ name: 'phone', required: true, id: 'phone' }}
            containerClass="w-full"
            inputClass="form-control !w-full  !py-3 !pl-12 !pr-3 !rounded-md !border !border-gray-300 focus:!ring-2 focus:!ring-teal-500 focus:!border-transparent"
          />
          <button
            type="submit"
            className="w-full button text-white bg-teal-600 hover:bg-teal-700 py-2 rounded-lg text-lg font-semibold transition duration-200 cursor-pointer"
            disabled={loading || isVerifyingAndSigningIn}
          >
            {loading ? 'Sending...' : 'Send OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOTP} className="space-y-6">
          <label htmlFor="otp" className="block text-m font-bold">
            Enter OTP
          </label>
          <input
            type="text"
            placeholder="Enter OTP"
            name="otp"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            required
          />
          <button
            type="submit"
            className="w-full button text-white bg-teal-600 hover:bg-teal-700 py-2 rounded-lg text-lg font-semibold transition duration-200"
            disabled={loading}
          >
            {loading || isVerifyingAndSigningIn ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>
      )}
      <div className="mt-6 text-center text-m font-semibold">
        Back to{' '}
        <span
          className="text-color hover:underline cursor-pointer"
          onClick={() => navigate('/signin')}
        >
          Sign In
        </span>
      </div>
    </AuthLayout>
  );
};

export default OtpLogin;
