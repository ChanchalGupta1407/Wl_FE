import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useChangePasswordMutation,
  useGetCurrentUserDetailsQuery,
  useSetPasswordMutation,
} from '../store/services/userApi';
import toastService from '../utils/toastService';
import { RequiredLabel } from '../utils/helperFunctions';
import Button from '../components/common/Button';
import Icon from '../components/Icon/Icon';
import { useDispatch } from 'react-redux';
import { updateUser } from '../store/slices/authSlice';

const ChangeProfilePassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [setPassword, { isLoading: isSettingPassword }] = useSetPasswordMutation();
  const { data: profileResponse } = useGetCurrentUserDetailsQuery();
  const [confirmError, setConfirmError] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const hasPasswordSet = profileResponse?.data?.user?.hasPasswordSet !== false;
  const isBusy = isLoading || isSettingPassword;

  const handleConfirmPasswordChange = (e) => {
    const value = e.target.value;
    setConfirmPassword(value);

    if (newPassword && value !== newPassword) {
      setConfirmError('Passwords do not match');
    } else {
      setConfirmError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword === '' || confirmPassword === '') {
      toastService.error('Please fill out all fields.');
      return;
    }

    if (hasPasswordSet && currentPassword === '') {
      toastService.error('Please fill out all fields.');
      return;
    }

    if (newPassword.length < 8) {
      toastService.error('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setConfirmError('Passwords do not match');
      toastService.error('Passwords do not match.');
      return;
    }

    try {
      const response = hasPasswordSet
        ? await changePassword({
            oldPassword: currentPassword,
            newPassword,
            confirmPassword,
          }).unwrap()
        : await setPassword({
            newPassword,
            confirmPassword,
          }).unwrap();

      toastService.success(
        response.message || (hasPasswordSet ? 'Password updated successfully!' : 'Password set successfully!'),
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      if (!hasPasswordSet) {
        dispatch(updateUser({ hasPasswordSet: true }));
      }
      navigate('/booking/profile', { replace: true });
    } catch (err) {
      console.error('Failed to update password:', err);
      toastService.error(err?.data?.message || 'Error updating password.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen sidebar-background px-4 sm:px-6 lg:px-8 relative">
      <Button
        type="button"
        onClick={() => navigate(-1)}
        className="absolute top-6 left-6 z-50 text-base bg-primary px-4 py-1.5 rounded-lg flex items-center gap-2 white-text hover:bg-teal-700 transition-colors"
      >
        <Icon name="LeftArrowWhite" className="w-6 h-6" />
        Back
      </Button>

      <div className="white-bg shadow-xl rounded-2xl p-6 sm:p-10 w-full max-w-lg border border-gray-100">
        <h1 className="text-3xl font-bold text-gray-800 text-center mb-8">
          {hasPasswordSet ? 'Change Password' : 'Set Password'}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          {hasPasswordSet ? (
            <div className="relative">
              <label
                htmlFor="currentPassword"
                className="block text-sm font-semibold text-gray-700 mb-2"
              >
                Current Password <RequiredLabel />
              </label>
              <input
                type={showCurrentPassword ? 'text' : 'password'}
                id="currentPassword"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-gray-900 bg-gray-50 pr-10"
                required={hasPasswordSet}
                placeholder="Enter current password"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
              >
                <Icon
                  name={showCurrentPassword ? 'EyeVisible' : 'EyeHidden'}
                  className="w-8 h-8"
                />
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Set a password once here, and after that you can sign in with either password or email OTP.
            </div>
          )}
          <div className="relative">
            <label htmlFor="newPassword" className="block text-sm font-semibold text-gray-700 mb-2">
              New Password <RequiredLabel />
            </label>
            <input
              type={showNewPassword ? 'text' : 'password'}
              id="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="block w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all text-gray-900 bg-gray-50 pr-10"
              required
              placeholder="Enter new password"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
            >
              <Icon name={showNewPassword ? 'EyeVisible' : 'EyeHidden'} className="w-10 h-10" />
            </button>
          </div>
          <div className="relative">
            <label
              htmlFor="confirmPassword"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Confirm New Password <RequiredLabel />
            </label>
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="confirmPassword"
              value={confirmPassword}
              onChange={handleConfirmPasswordChange}
              className={`block w-full px-4 py-3 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition-all text-gray-900 bg-gray-50 pr-10
                ${
                  confirmError
                    ? 'border-red-500 focus:ring-red-500 focus:border-red-500'
                    : 'border-gray-300 focus:ring-teal-500 focus:border-teal-500'
                }`}
              required
              placeholder="Confirm new password"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-9 text-gray-500 hover:text-gray-700"
            >
              <Icon name={showConfirmPassword ? 'EyeVisible' : 'EyeHidden'} className="w-10 h-10" />
            </button>
            {confirmError && (
              <p className="text-red-500 text-sm mt-1 font-medium">{confirmError}</p>
            )}
          </div>
          <button
            type="submit"
            disabled={isBusy || confirmError}
            className={`w-full py-3.5 px-4 rounded-lg shadow-md text-white font-semibold text-lg transition-all duration-200 transform hover:-translate-y-0.5
              ${
                confirmError || isBusy
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-teal-600 hover:bg-teal-700 hover:shadow-lg'
              }`}
          >
            {isBusy
              ? hasPasswordSet
                ? 'Updating...'
                : 'Saving...'
              : hasPasswordSet
                ? 'Update Password'
                : 'Set Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChangeProfilePassword;
