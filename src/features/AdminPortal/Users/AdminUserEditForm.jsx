import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useGetUserByIdQuery, useUpdateUserDetailsMutation } from '@/store/services/userApi';
import { addCurrentUser } from '@/store/slices/currentUserSlice';
import toastService from '../../../utils/toastService';
import Modal from '@/components/Modal';
import UserCreditHistory from './UserCreditHistory';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';
import CountryPhoneInput from '@/components/common/CountryPhoneInput';

const AdminUserEditForm = ({ userId, onClose }) => {
  const dispatch = useDispatch();

  const {
    data: fetchedUser,
    isLoading,
    error,
    refetch,
  } = useGetUserByIdQuery(userId, { skip: !userId });

  const [updateUserDetails, { isLoading: isUpdating }] = useUpdateUserDetailsMutation();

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

  const handleSubmit = async () => {
    if (!formData.role) {
      toastService.error('Role is required');
      return;
    }

    if (formData.contact_no) {
      const formattedContact = String(formData.contact_no).trim();
      // Relaxed regex: optional '+' followed by 7 to 20 digits, spaces, dashes
      if (formattedContact && !/^\+?[\d\s\-\(\)]{7,20}$/.test(formattedContact)) {
        toastService.error('Please enter a valid contact number (10 digits or with country code).');
        return;
      }
    }

    let finalContactNo = formData.contact_no;
    if (formData.contact_no) {
      const strippedContact = String(formData.contact_no).replace(/[\s\-\(\)]/g, '');
      if (/^\d{10}$/.test(strippedContact)) {
        finalContactNo = '+91' + strippedContact;
      } else if (/^\d{11,15}$/.test(strippedContact)) {
        finalContactNo = '+' + strippedContact;
      } else {
        finalContactNo = strippedContact.startsWith('+') ? strippedContact : '+' + strippedContact;
      }
    }

    try {
      const updatedUser = await updateUserDetails({
        userId,
        ...formData,
        contact_no: finalContactNo,
      }).unwrap();

      dispatch(addCurrentUser(updatedUser));
      refetch();
      toastService.success('User updated successfully!');
      onClose();
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to update user.');
    }
  };

  const roleOptions = [
    { value: 'professional', label: 'Professional' },
    { value: 'entity_manager', label: 'Entity Manager' },
    { value: 'referral_partner', label: 'Referral Partner' },
    { value: 'organisation', label: 'Organisation' },
    { value: 'employee', label: 'Employee' },
    { value: 'admin', label: 'Admin' },
  ];

  if (isLoading) return null;
  if (error) {
    toastService.error('Error loading user');
    return null;
  }

  return (
    <Modal onClose={onClose} showCloseButton={false}>
      <div className="px-4 max-h-[75vh] overflow-y-auto pr-4">
        <h2 className="text-xl font-bold mb-4">Edit User: {formData.name}</h2>

        <div className="mb-4">
          <label className="block text-gray-600 text-sm font-bold mb-2">Name</label>
          <input
            type="text"
            name="name"
            id="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="
    shadow
    border
    rounded
    w-full
    py-2
    px-3
    text-gray-600
    focus:outline-none
    focus:ring-1
    focus:ring-[var(--focus-color)]
    focus:border-[var(--focus-color)]
  "
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-600 text-sm font-bold mb-2">Email</label>
          <input
            type="email"
            name="email"
            id="email"
            required
            value={formData.email}
            onChange={handleChange}
            className="shadow border rounded w-full py-2 px-3 text-gray-600 focus:outline-none
    focus:ring-1
    focus:ring-[var(--focus-color)]
    focus:border-[var(--focus-color)]"
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-600 text-sm font-bold mb-2">Contact No.</label>
          <CountryPhoneInput
            value={formData.contact_no}
            onChange={(value) =>
              setFormData({
                ...formData,
                contact_no: value,
              })
            }
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-600 text-sm font-bold mb-2">Role</label>

          <Select
            variant="modern"
            value={formData.role || ''}
            onValueChange={(val) =>
              setFormData((prev) => ({
                ...prev,
                role: val,
              }))
            }
          >
            <SelectTrigger
              className="bg-white
      w-full py-2 px-3 text-sm
      focus:ring-1
      focus:ring-[var(--focus-color)]
      focus:border-[var(--focus-color)]
    "
            >
              <SelectValue placeholder="Select Role" />
            </SelectTrigger>

            <SelectContent>
              {roleOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center mb-4 ml-1">
          <input
            type="checkbox"
            name="isBlocked"
            id="isBlocked"
            checked={formData.isBlocked}
            onChange={handleChange}
            className="h-4 w-4 border-gray-100 rounded"
          />
          <label className="ml-2 text-sm">Is Blocked</label>
        </div>
        <div className="px-2">
          <UserCreditHistory userId={userId} />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="bg-gray-50 hover:bg-[var(--bg-hover)] text-red-500 border border-[var(--color-red)] px-4 py-1 rounded-md transition text-sm lg:text-base md:py-1.5"
          >
            Cancel
          </button>

          <button
            onClick={handleSubmit}
            disabled={isUpdating}
            className="bg-[#0d9488] text-white px-6 py-1 rounded-md transition text-sm lg:text-base md:py-1.5"
          >
            {isUpdating ? 'Updating...' : 'Update User'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AdminUserEditForm;
