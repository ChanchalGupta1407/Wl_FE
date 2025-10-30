import React, { useState, useEffect } from 'react';
import { FaPhone, FaUser } from 'react-icons/fa6';
import { LuMail } from 'react-icons/lu';
import toastService from '@/utils/toastService';
import { useDispatch, useSelector } from 'react-redux';
import {
  useGetCurrentUserDetailsQuery,
  useUpdateUserDetailsMutation,
} from '@/store/services/userApi';
import { useUploadFileMutation } from '@/store/services/api';

const ProfessionalProfile = () => {
  const dispatch = useDispatch();
  const { data: fetchedUserData, isLoading, refetch } = useGetCurrentUserDetailsQuery();
  const [updateUserDetails] = useUpdateUserDetailsMutation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [profilePicture, setProfilePicture] = useState('https://via.placeholder.com/150'); // Placeholder image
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
      const reader = new FileReader();
      reader.onload = (event) => {
        setProfilePicture(e.target.files[0]); // Store the File object
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    let profilePictureUrl = profilePicture;

    if (profilePicture instanceof File) {
      const formData = new FormData();
      formData.append('file', profilePicture);
      try {
        const uploadResult = await uploadFile(formData);
        console.log('Full Upload Result:', uploadResult);

        if (uploadResult?.data?.fileUrl) {
          profilePictureUrl = uploadResult.data.fileUrl;
          toastService.success('Profile picture uploaded successfully!');
        } else if (uploadResult.error) {
          throw new Error(uploadResult.error.message || 'Failed to upload file.');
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
      profile_picture: profilePictureUrl,
      bio,
      address: address, // Send structured address object
      workLocation: `${workAddress.street}, ${workAddress.city}, ${workAddress.state}, ${workAddress.pincode}, ${workAddress.country}`, // Concatenate work address fields
    };

    try {
      await updateUserDetails(body).unwrap();
      toastService.success('Profile updated successfully!');
      refetch(); // Refetch user data to update the UI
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
      setProfilePicture(user?.profile_picture || 'https://via.placeholder.com/150');
      setBio(user?.bio || '');
      setAddress({
        street: user?.address?.street || '',
        city: user?.address?.city || '',
        state: user?.address?.state || '',
        pincode: user?.address?.pincode || '',
        country: user?.address?.country || 'India',
      });
      // Parse workLocation string into structured workAddress fields
      const workLocationString = user?.workLocation || '';
      const parts = workLocationString.split(', ').map(p => p.trim());
      setWorkAddress(prev => ({
        ...prev,
        street: parts[0] || '',
        city: parts[1] || '',
        state: parts[2] || '',
        pincode: parts[3] || '',
        // Country is often the last part, but might be missing or different
        // If country is always 'India' as a default, we can keep it.
        // Otherwise, we might need more robust parsing or a separate field in the backend.
        // For now, assume it's always India if not explicitly parsed.
        country: parts[4] || 'India',
      }));
    }
  }, [fetchedUserData]);

  if (isLoading) {
    return <div className="p-6">Loading profile...</div>;
  }

  return (
    <div className="p-6 bg-white shadow-md rounded-lg">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Professional Profile</h1>

      <div className="flex flex-col items-center mb-6">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-100 flex items-center justify-center mb-4">
          {profilePicture && typeof profilePicture === 'string' ? (
            <img src={profilePicture} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <FaUser className="text-5xl text-gray-400" />
          )}
        </div>
        <input
          type="file"
          accept="image/*"
          onChange={handleProfilePictureChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-full file:border-0
            file:text-sm file:font-semibold
            file:bg-emerald-50 file:text-emerald-700
            hover:file:bg-emerald-100"
        />
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="name" className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <FaUser size={16} className="text-emerald-600" />
            Name
          </label>
          <input
            type="text"
            id="name"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="email" className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <LuMail size={16} className="text-emerald-600" />
            Email
          </label>
          <input
            type="email"
            id="email"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="contactNo" className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <FaPhone size={16} className="text-emerald-600" />
            Contact Number
          </label>
          <input
            type="text"
            id="contactNo"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
            value={contactNo}
            onChange={(e) => setContactNo(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-gray-700">Bio</label>
          <textarea
            id="bio"
            rows="4"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          ></textarea>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
          <div>
            <label htmlFor="addressStreet" className="block text-sm font-medium text-gray-700">Street</label>
            <input
              type="text"
              id="addressStreet"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={address.street}
              onChange={(e) => setAddress({ ...address, street: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="addressCity" className="block text-sm font-medium text-gray-700">City</label>
            <input
              type="text"
              id="addressCity"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={address.city}
              onChange={(e) => setAddress({ ...address, city: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="addressState" className="block text-sm font-medium text-gray-700">State</label>
            <input
              type="text"
              id="addressState"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={address.state}
              onChange={(e) => setAddress({ ...address, state: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="addressPincode" className="block text-sm font-medium text-gray-700">Pincode</label>
            <input
              type="text"
              id="addressPincode"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={address.pincode}
              onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="addressCountry" className="block text-sm font-medium text-gray-700">Country</label>
            <input
              type="text"
              id="addressCountry"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={address.country}
              onChange={(e) => setAddress({ ...address, country: e.target.value })}
            />
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-800 mt-4">Work Address</h3>
          <div>
            <label htmlFor="workAddressStreet" className="block text-sm font-medium text-gray-700">Street</label>
            <input
              type="text"
              id="workAddressStreet"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={workAddress.street}
              onChange={(e) => setWorkAddress({ ...workAddress, street: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="workAddressCity" className="block text-sm font-medium text-gray-700">City</label>
            <input
              type="text"
              id="workAddressCity"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={workAddress.city}
              onChange={(e) => setWorkAddress({ ...workAddress, city: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="workAddressState" className="block text-sm font-medium text-gray-700">State</label>
            <input
              type="text"
              id="workAddressState"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={workAddress.state}
              onChange={(e) => setWorkAddress({ ...workAddress, state: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="workAddressPincode" className="block text-sm font-medium text-gray-700">Pincode</label>
            <input
              type="text"
              id="workAddressPincode"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={workAddress.pincode}
              onChange={(e) => setWorkAddress({ ...workAddress, pincode: e.target.value })}
            />
          </div>
          <div>
            <label htmlFor="workAddressCountry" className="block text-sm font-medium text-gray-700">Country</label>
            <input
              type="text"
              id="workAddressCountry"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
              value={workAddress.country}
              onChange={(e) => setWorkAddress({ ...workAddress, country: e.target.value })}
            />
          </div>
          </div>
        </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            onClick={handleSave}
            className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
          >
            Save Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalProfile;