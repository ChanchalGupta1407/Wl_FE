import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChangePasswordMutation } from '../store/services/userApi';
import toastService from '../utils/toastService';
import { RequiredLabel } from '../utils/helperFunctions';

const ChangeProfilePassword = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (currentPassword === '' || newPassword === '' || confirmPassword === '') {
      toastService.error('Please fill out all fields.');
      return;
    }

    if (newPassword.length < 8) {
      toastService.error('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toastService.error('Passwords do not match.');
      return;
    }

    try {
      const response = await changePassword({
        oldPassword: currentPassword,
        newPassword,
        confirmPassword,
      }).unwrap();
      toastService.success(response.message || 'Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      console.error('Failed to update password:', err);
      toastService.error(err?.data?.message || 'Error updating password.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen sidebar-background px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold text-gray-800 text-center mb-6">Change Password</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-600">
              Current Password <RequiredLabel />
            </label>
            <input
              type="password"
              id="currentPassword"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-600">
              New Password <RequiredLabel />
            </label>
            <input
              type="password"
              id="newPassword"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
              required
            />
          </div>
          <div className="mb-4">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-600">
              Confirm New Password <RequiredLabel />
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E]"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full button text-white p-3 rounded-md shadow-md bg-teal-600  hover:bg-[#1b9275] transition"
            disabled={isLoading}
          >
            {isLoading ? 'Updating...' : 'Update Password'}
          </button>
        </form>
        <h2
          className="text-color mt-6 text-center text-m font-semibold hover:underline cursor-pointer"
          onClick={() => navigate('/signin')}
        >
          Back to Sign In
        </h2>
      </div>
    </div>
  );
};

export default ChangeProfilePassword;
