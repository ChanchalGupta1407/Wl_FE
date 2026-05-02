import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUpdatePasswordOfUserMutation } from '@/store/services/userApi';
import ExpiredToken from '../components/ExpiredToken';
import { decode } from 'jwt-js-decode';
import toastService from '../utils/toastService';
import Icon from '../components/Icon/Icon';
import Button from '../components/common/Button';
import Loading from '../components/Loading';
import executeRecaptcha from '../utils/recaptcha';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get('token');

  const [formData, setFormData] = useState({
    newPassword: '',
    confirmNewPassword: '',
  });

  const [state, setState] = useState({
    isTokenExpired: null,
    decodedTokenObj: null,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (token) {
      let decodedToken = decode(token)?.payload;
      if (decodedToken) {
        const currentTime = Math.floor(Date.now() / 1000);

        if (decodedToken.exp < currentTime) {
          setState((prev) => ({ ...prev, isTokenExpired: true }));
        } else {
          setState({ isTokenExpired: false, decodedTokenObj: decodedToken });
        }
      } else {
        console.error('Invalid token.');
      }
    }
  }, [token]);

  const { newPassword, confirmNewPassword } = formData;

  const [updatePasswordOfUser, { isLoading: isUpdating }] = useUpdatePasswordOfUserMutation();

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmNewPassword) {
      toastService.error('Passwords do not match.');
      return;
    }

    let recaptchaToken;
    try {
      recaptchaToken = await executeRecaptcha('reset_password');
    } catch (error) {
      console.error('reCAPTCHA execution error:', error);
      toastService.error(error.message || 'Security verification failed. Please try again.');
      return;
    }

    if (!recaptchaToken) {
      toastService.error('Security verification failed. Please refresh the page and try again.');
      return;
    }

    if (state.isTokenExpired === false) {
      try {
        const response = await updatePasswordOfUser({
          newPassword,
          userId: state.decodedTokenObj?.id,
          token,
          recaptchaToken,
        }).unwrap();

        if (response?.success) {
          toastService.success('Password reset successfully.');
          navigate('/signin');
        } else {
          toastService.error(response?.message || 'Failed to reset password.');
        }
      } catch (err) {
        console.error(err);
        toastService.error(err?.data?.message || 'Failed to reset password.');
      }
    }
  };

  if (state.isTokenExpired) {
    return <ExpiredToken />;
  } else if (state.isTokenExpired === false) {
    return (
      <div className="relative flex items-center justify-center min-h-screen">
        <div className="sidebar-background absolute inset-0 bg-cover bg-center blur-sm"></div>
        <Button
          type="button"
          onClick={() => navigate(-1)}
          className="absolute top-6 left-6 z-50 text-base bg-[#0d9488] px-4 py-1.5 rounded-lg flex items-center gap-2 text-white hover:bg-teal-700 transition-colors"
        >
          <Icon name="LeftArrowWhite" className="w-6 h-6" />
          Back
        </Button>
        <div className="relative bg-white bg-opacity-90 backdrop-blur-md p-10 rounded-lg shadow-lg w-full max-w-md border-2 border-teal-600 hover:border-teal-400 hover:shadow-black hover:shadow-2xl">
          <h2 className="text-3xl font-bold text-center mb-6">Reset Password</h2>
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="relative">
              <label htmlFor="newPassword" className="block text-m font-bold">
                New Password
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="New Password"
                name="newPassword"
                value={newPassword}
                onChange={onChange}
                className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
              >
                <Icon name={showPassword ? 'EyeVisible' : 'EyeHidden'} className="w-10 h-10" />
              </button>
            </div>
            <div className="relative">
              <label htmlFor="confirmNewPassword" className="block text-m font-bold">
                Confirm New Password
              </label>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm New Password"
                name="confirmNewPassword"
                value={confirmNewPassword}
                onChange={onChange}
                className="mt-1 border border-gray-300 rounded-md w-full p-3 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent pr-10"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
              >
                <Icon name={showConfirmPassword ? 'EyeVisible' : 'EyeHidden'} className="w-8 h-8" />
              </button>
            </div>
            <button
              type="submit"
              disabled={isUpdating}
              className={`w-full text-white py-2 rounded-lg text-lg font-semibold transition duration-200 ${
                isUpdating ? 'bg-gray-400 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-700'
              }`}
            >
              {isUpdating ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
        </div>
      </div>
    );
  } else {
    return (
      <div>
        <Loading />
      </div>
    );
  }
};

export default ResetPassword;
