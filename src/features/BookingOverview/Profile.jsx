import React, { useState, useEffect } from 'react';
import toastService from '@/utils/toastService';
import { useDispatch, useSelector } from 'react-redux';
import {
  useGetCurrentUserDetailsQuery,
  useUpdateUserDetailsMutation,
} from '@/store/services/userApi';
import { useUploadFileMutation } from '@/store/services/api';
import { RequiredLabel } from '@/utils/helperFunctions';
import Loading from '../../components/Loading';
import Icon from '../../components/Icon/Icon';
import Button from '../../components/common/Button';

import DashboardHeader from '../../components/DashboardHeader';

const ProfessionalProfile = () => {
  const dispatch = useDispatch();
  const { data: fetchedUserData, isLoading, refetch } = useGetCurrentUserDetailsQuery();
  const [updateUserDetails, { isLoading: isUpdating }] = useUpdateUserDetailsMutation();
  const [isEditing, setIsEditing] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [profilePicture, setProfilePicture] = useState('https://via.placeholder.com/150'); // Placeholder image
  const [selectedFile, setSelectedFile] = useState(null); // To store the actual file object
  const [bio, setBio] = useState('');
  const [address, setAddress] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  });
  const [workAddress, setWorkAddress] = useState({
    street: '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
  });

  const [uploadFile] = useUploadFileMutation();

  const handleProfilePictureChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file); // Store the file object

      const reader = new FileReader();
      reader.onload = (event) => {
        setProfilePicture(event.target.result); // Store the Base64 URL for immediate display
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddressChange = (field, value) => {
    setAddress((prevAddress) => ({ ...prevAddress, [field]: value }));
  };

  const handleSave = async () => {
    try {
      // PINCODE VALIDATION
      if (!address.pincode || address.pincode.trim() === '') {
        toastService.error('Residential pincode is required');
        return;
      }

      if (!workAddress.pincode || workAddress.pincode.trim() === '') {
        toastService.error('Work pincode is required');
        return;
      }
      let profilePictureUrl = profilePicture;

      // If the profilePicture is still the placeholder, set it to null before sending to backend
      if (profilePictureUrl === 'https://via.placeholder.com/150') {
        profilePictureUrl = null;
      }

      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        try {
          const uploadResult = await uploadFile(formData).unwrap(); // Use unwrap to handle errors directly
          if (uploadResult?.data?.fileUrl) {
            profilePictureUrl = uploadResult.data.fileUrl;
            toastService.success('Profile picture uploaded successfully!');
            setSelectedFile(null); // Clear the selected file after successful upload
          } else {
            throw new Error('No fileUrl found in upload response data.');
          }
        } catch (error) {
          toastService.error('Failed to upload profile picture.');
          console.error('Upload error:', error);
          return;
        }
      }

      const body = {
        name,
        email,
        contact_no: contactNo,
        profile_img: profilePictureUrl,
        bio,
        address: address, // Send structured address object
        workLocation: workAddress, // Send structured workAddress object
      };

      // ✅ 6. API UPDATE
      await updateUserDetails(body).unwrap();
      toastService.success('Profile updated successfully!');
      refetch(); // Refetch user data to update the UI
      setIsEditing(false); // Exit editing mode
    } catch (error) {
      toastService.error('Failed to update profile.');
      console.error('Update error:', error);
    }
  };

  useEffect(() => {
    if (fetchedUserData) {
      const user = fetchedUserData?.data?.user;
      setName(user?.name || '');
      setEmail(user?.email || '');
      setContactNo(user?.contact_no || '');
      setProfilePicture(
        user?.profile_img ? user.profile_img : null, // Use null to indicate no image, so Icon will be shown
      );
      setBio(user?.bio || '');
      setSelectedFile(null); // Reset selected file on data fetch
      setAddress(
        user?.address || {
          street: '',
          city: '',
          state: '',
          pincode: '',
          country: 'India',
        },
      );
      setWorkAddress(
        user?.workLocation || {
          street: '',
          city: '',
          state: '',
          pincode: '',
          country: 'India',
        },
      );
    }
  }, [fetchedUserData]);

  if (isLoading) {
    return (
      <div className="p-6">
        <Loading />
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="My Profile" />
      <div className="p-6 white-bg shadow-md rounded-lg">
        <div className="relative bg-teal-600-800-gradient px-6 py-8 white-text rounded-t-lg -mx-6 -mt-2 mb-6 ml-[0.5px] mr-[0.5px]">
          <div className="text-center ">
            <div className="h-20 w-20 lg:w-24 lg:h-24 black-bg rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm overflow-hidden relative group">
              {profilePicture && typeof profilePicture === 'string' ? (
                <img
                  src={profilePicture}
                  alt="Profile"
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <Icon name="Profile" className="w-16 h-16 lg:w-20 lg:h-20 text-teal-primary" />
              )}
              {isEditing && (
                <label
                  htmlFor="profile-picture-upload"
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 white-text text-lg cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"
                >
                  <Icon name="Profile" className="w-8 h-8" />
                </label>
              )}
              {isEditing && (
                <input
                  id="profile-picture-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePictureChange}
                  className="hidden"
                />
              )}
            </div>
            <h2 className="lg:text-3xl font-bold mb-1">Professional Profile</h2>
            <p className="white-text text-sm">Manage your account information</p>
            {!isEditing && !profilePicture && (
              <p className="text-sm white-text">Click edit to change profile picture</p>
            )}
          </div>
        </div>

        <div className="flex flex-col items-center mb-6 relative"></div>

        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="flex items-center gap-2 text-sm font-medium text-gray">
              <Icon name="Profile" className="w-10 h-10 text-teal-primary" />
              Name <RequiredLabel />
            </label>
            <input
              type="text"
              id="name"
              className="mt-1 block w-full max-w-lg px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div>
            <label
              htmlFor="email"
              className="flex items-center gap-2 text-sm font-medium text-gray"
            >
              <Icon name="Email" className="w-10 h-10 text-teal-primary" />
              Email <RequiredLabel />
            </label>
            <input
              type="email"
              id="email"
              className="mt-1 block w-full max-w-lg px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div>
            <label
              htmlFor="contactNo"
              className="flex items-center gap-2 text-sm font-medium text-gray"
            >
              <Icon name="Phone" className="w-10 h-10 text-teal-primary" />
              Contact Number <RequiredLabel />
            </label>
            <input
              type="text"
              id="contactNo"
              className="mt-1 block w-full max-w-lg px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
              value={contactNo}
              onChange={(e) => setContactNo(e.target.value)}
              disabled={!isEditing}
            />
          </div>

          <div>
            <label htmlFor="bio" className="block text-sm font-medium text-gray">
              Bio
            </label>
            <textarea
              id="bio"
              rows="4"
              className="mt-1 block w-full max-w-lg px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={!isEditing}
            ></textarea>
          </div>

          <div className="space-y-4">
            <div className="mt-6">
              <h3 className="text-lg font-medium leading-6 ">Residential Address</h3>
              <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6 mt-2">
                <div className="sm:col-span-3">
                  <label htmlFor="address-street" className="block text-sm font-medium text-gray">
                    Street
                  </label>
                  <input
                    type="text"
                    id="address-street"
                    className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                    value={address.street || ''}
                    onChange={(e) => handleAddressChange('street', e.target.value)}
                    disabled={!isEditing}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="address-city" className="block text-sm font-medium text-gray">
                    City
                  </label>
                  <input
                    type="text"
                    id="address-city"
                    className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                    value={address.city || ''}
                    onChange={(e) => handleAddressChange('city', e.target.value)}
                    disabled={!isEditing}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="address-state" className="block text-sm font-medium text-gray">
                    State
                  </label>
                  <input
                    type="text"
                    id="address-state"
                    className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                    value={address.state || ''}
                    onChange={(e) => handleAddressChange('state', e.target.value)}
                    disabled={!isEditing}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="address-pincode" className="block text-sm font-medium text-gray">
                    Pincode <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    id="address-pincode"
                    className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                    value={address.pincode || ''}
                    onChange={(e) => handleAddressChange('pincode', e.target.value)}
                    disabled={!isEditing}
                  />
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="address-country" className="block text-sm font-medium text-gray">
                    Country
                  </label>
                  <input
                    type="text"
                    id="address-country"
                    className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                    value={address.country || 'India'}
                    onChange={(e) => handleAddressChange('country', e.target.value)}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>

            <h3 className="text-lg font-semibold text-gray mt-4">Work Address</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="workAddressStreet" className="block text-sm font-medium text-gray">
                  Street
                </label>
                <input
                  type="text"
                  id="workAddressStreet"
                  className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                  value={workAddress.street}
                  onChange={(e) => setWorkAddress({ ...workAddress, street: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <label htmlFor="workAddressCity" className="block text-sm font-medium text-gray">
                  City
                </label>
                <input
                  type="text"
                  id="workAddressCity"
                  className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                  value={workAddress.city}
                  onChange={(e) => setWorkAddress({ ...workAddress, city: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <label htmlFor="workAddressState" className="block text-sm font-medium text-gray">
                  State
                </label>
                <input
                  type="text"
                  id="workAddressState"
                  className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                  value={workAddress.state}
                  onChange={(e) => setWorkAddress({ ...workAddress, state: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <label htmlFor="workAddressPincode" className="block text-sm font-medium text-gray">
                  Pincode <RequiredLabel />
                </label>
                <input
                  type="text"
                  id="workAddressPincode"
                  className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                  value={workAddress.pincode}
                  onChange={(e) => setWorkAddress({ ...workAddress, pincode: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <label htmlFor="workAddressCountry" className="block text-sm font-medium text-gray">
                  Country
                </label>
                <input
                  type="text"
                  id="workAddressCountry"
                  className="mt-1 block w-full px-3 py-2 border border-gray rounded-md shadow-sm focus:outline-none focus:ring-[var(--focus-color)]
 focus:border-[var(--focus-color)] sm:text-sm"
                  value={workAddress.country}
                  onChange={(e) => setWorkAddress({ ...workAddress, country: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end space-x-2">
            {!isEditing ? (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md white-text bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)]"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <Button
                  type="button"
                  onClick={() => {
                    // Reset form fields to original fetched data
                    if (fetchedUserData) {
                      const user = fetchedUserData?.data?.user;
                      setName(user?.name || '');
                      setEmail(user?.email || '');
                      setContactNo(user?.contact_no || '');
                      setProfilePicture(user?.profile_picture || 'https://via.placeholder.com/150');
                      setBio(user?.bio || '');
                      setAddress({
                        street: user?.address?.street || '',
                        city: user?.address?.city || '',
                        state: user?.address?.state || '',
                        pincode: user?.address?.pincode || '',
                        country: user?.address?.country || 'India',
                      });
                      const workLocationString = user?.workLocation || '';
                      const parts = workLocationString.split(', ').map((p) => p.trim());
                      setWorkAddress((prev) => ({
                        ...prev,
                        street: parts[0] || '',
                        city: parts[1] || '',
                        state: parts[2] || '',
                        pincode: parts[3] || '',
                        country: parts[4] || 'India',
                      }));
                    }
                    setIsEditing(false);
                  }}
                  className="inline-flex justify-center py-2 px-4 border border-gray shadow-sm text-sm font-medium rounded-md text-gray white-bg hover:bg-[var(--bg-hover)] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)]"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  onClick={handleSave}
                  disabled={isUpdating}
                  className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md white-text bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isUpdating ? 'Saving...' : 'Save Profile'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfessionalProfile;
