import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetUserByIdQuery, useUpdateUserDetailsMutation } from '@/store/services/userApi';
import { addCurrentUser } from '@/store/slices/currentUserSlice';
import Icon from '../../../components/Icon/Icon';
import { IconButton, Typography, Box, CircularProgress } from '@mui/material';
import toastService from '../../../utils/toastService';

const AdminUserEditForm = ({ userId, onClose }) => {
  const dispatch = useDispatch();
  const {
    data: fetchedUser,
    isLoading,
    error,
    refetch,
  } = useGetUserByIdQuery(userId, { skip: !userId });
  const [updateUserDetails] = useUpdateUserDetailsMutation();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    contact_no: '',
    role: '',
    isBlocked: false,
  });

  useEffect(() => {
    if (fetchedUser && fetchedUser.data && fetchedUser.data.user) {
      const user = fetchedUser.data.user;
      setFormData({
        name: user.name || '',
        email: user.email || '',
        contact_no: user.contact_no || '',
        role: user.role || '',
        isBlocked: user.isBlocked || false,
      });
    }
  }, [fetchedUser]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await updateUserDetails({ userId, ...formData }).unwrap();
      toastService.success('User updated successfully!');
      onClose();
    } catch (err) {
      console.error('Failed to update user:', err);
      toastService.error(err?.data?.message || 'Failed to update user.');
    }
  };

  if (isLoading) return <CircularProgress />;
  if (error) return <Typography color="error">Error loading user: {error.message}</Typography>;

  const roleOptions = [
    { value: 'professional', label: 'Professional' },
    { value: 'entity_manager', label: 'Entity Manager' },
    { value: 'referral_partner', label: 'Referral Partner' },
    { value: 'organisation', label: 'Organisation' },
    { value: 'employee', label: 'Employee' },
    { value: 'admin', label: 'Admin' },
  ];

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h6" component="h3" gutterBottom>
        Edit User: {formData.name}
      </Typography>
      <IconButton
        onClick={onClose}
        sx={{
          position: 'absolute',
          right: 8,
          top: 0,
          color: '#6b7280',
          width: 100,
          height: 100,
        }}
      >
        <Icon name="Close" width={50} height={50} /> {/* FIXED SIZE */}
      </IconButton>

      <form onSubmit={handleSubmit} className="space-y-4 mt-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-gray">
            Name
          </label>
          <input
            type="text"
            name="name"
            id="name"
            value={formData.name}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray rounded-md shadow-sm p-2"
            required
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray">
            Email
          </label>
          <input
            type="email"
            name="email"
            id="email"
            value={formData.email}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray rounded-md shadow-sm p-2"
            required
          />
        </div>
        <div>
          <label htmlFor="contact_no" className="block text-sm font-medium text-gray">
            Contact No.
          </label>
          <input
            type="text"
            name="contact_no"
            id="contact_no"
            value={formData.contact_no}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray rounded-md shadow-sm p-2"
            required
          />
        </div>
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-gray">
            Role
          </label>
          <select
            name="role"
            id="role"
            value={formData.role}
            onChange={handleChange}
            className="mt-1 block w-full border border-gray rounded-md shadow-sm p-2"
            required
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center">
          <input
            type="checkbox"
            name="isBlocked"
            id="isBlocked"
            checked={formData.isBlocked}
            onChange={handleChange}
            className="h-4 w-4 text-teal-primary border-gray rounded"
          />
          <label htmlFor="isBlocked" className="ml-2 block text-sm ">
            Is Blocked
          </label>
        </div>
        <div className="flex justify-center">
          <button
            type="submit"
            className=" py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium white-text bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)]"
          >
            Update User
          </button>
        </div>
      </form>
    </Box>
  );
};

export default AdminUserEditForm;
