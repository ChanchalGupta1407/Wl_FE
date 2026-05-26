import { useState, useEffect } from 'react';
import {
  useGetMyOrganisationQuery,
  useUpdateMyOrganisationMutation,
} from '@/store/services/organisationApi';
import OrganisationHeader from '../../../components/OrganisationHeader';
import toastService from '@/utils/toastService';
import useDocumentUpload from '@/hooks/useDocumentUpload';
import Loading from '../../../components/Loading';

import { useNavigate } from 'react-router-dom';
import {
  RequiredLabel,
  isValidUrl,
  isLinkedInUrl,
  isInstagramUrl,
} from '../../../utils/helperFunctions';
import Icon from '../../../components/Icon/Icon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';
import CountryPhoneInput from '@/components/common/CountryPhoneInput';

const OrganisationProfile = () => {
  const navigate = useNavigate();
  const [isEditMode, setIsEditMode] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [errors, setErrors] = useState({
    website: '',
    linkedin: '',
    instagram: '',
  });
  const [formData, setFormData] = useState({
    name: '',
    companyName: '',
    companyType: '',
    email: '',
    contact_no: '',
    gstNumber: '',
    website: '',
    linkedin: '',
    instagram: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
    },
    profileImage: '',
  });

  const { data: organisationData, isLoading, isError } = useGetMyOrganisationQuery();
  const [updateMyOrganisation, { isLoading: isUpdating }] = useUpdateMyOrganisationMutation();
  const { uploadFile, isUploading } = useDocumentUpload();
  const organisation = organisationData?.body;

  useEffect(() => {
    if (organisation) {
      setFormData({
        name: organisation.owner?.name || '',
        companyName: organisation.companyName || '',
        companyType: organisation.companyType || '',
        email: organisation.email || '',
        contact_no: organisation.contact_no || '',
        gstNumber: organisation.gstNumber || '',
        website: organisation.website || '',
        linkedin: organisation.linkedin || '',
        instagram: organisation.instagram || '',
        address: {
          street: organisation.address?.street || '',
          city: organisation.address?.city || '',
          state: organisation.address?.state || '',
          pincode: organisation.address?.pincode || '',
        },
        profileImage: organisation.profileImage || '',
      });
      setProfileImage(organisation.profileImage);
    }
  }, [organisation]);
  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      const response = await uploadFile({
        file,
        successMessage: 'Profile image uploaded successfully',
        errorMessage: 'Failed to upload profile image',
      });
      const imageUrl = response?.data?.imageUrl || response?.data?.fileurl;
      if (imageUrl) {
        setProfileImage(imageUrl);
        setFormData((prev) => ({ ...prev, profileImage: imageUrl }));
        try {
          const payload = { ...formData, profileImage: imageUrl };
          await updateMyOrganisation({ organisationId: organisation._id, ...payload }).unwrap();
          toastService.success('Profile updated successfully');
        } catch (err) {
          toastService.apiError(err, 'Failed to update profile');
        }
      }
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Handle nested address
    if (name.startsWith('address.')) {
      const addressField = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        address: {
          ...prev.address,
          [addressField]: value,
        },
      }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === 'website') {
      setErrors((prev) => ({
        ...prev,
        website: isValidUrl(value) ? '' : 'Please enter a valid website URL',
      }));
    }

    if (name === 'linkedin') {
      setErrors((prev) => ({
        ...prev,
        linkedin: isLinkedInUrl(value) ? '' : 'Please enter a valid LinkedIn profile URL',
      }));
    }

    if (name === 'instagram') {
      setErrors((prev) => ({
        ...prev,
        instagram: isInstagramUrl(value) ? '' : 'Please enter a valid Instagram profile URL',
      }));
    }
  };

  const handleSave = async () => {
    const newErrors = {
      website: isValidUrl(formData.website) ? '' : 'Please enter a valid website URL',
      linkedin: isLinkedInUrl(formData.linkedin) ? '' : 'Please enter a valid LinkedIn profile URL',
      instagram: isInstagramUrl(formData.instagram)
        ? ''
        : 'Please enter a valid Instagram profile URL',
    };
    setErrors(newErrors);
    // Stop submission if any URL is invalid
    if (Object.values(newErrors).some((msg) => msg)) {
      toastService.error('Please fix the invalid URLs in the form');
      return;
    }
    try {
      await updateMyOrganisation({
        organisationId: organisation._id,
        ...formData,
      }).unwrap();
      toastService.success('Profile updated successfully');
      setIsEditMode(false);
    } catch (error) {
      toastService.apiError(error, 'Failed to update profile');
    }
  };

  const handleRemoveProfileImage = async () => {
    setProfileImage(null);
    setFormData((prev) => ({ ...prev, profileImage: '' }));
    try {
      const payload = { ...formData, profileImage: '' };
      await updateMyOrganisation({ organisationId: organisation._id, ...payload }).unwrap();
      toastService.success('Profile image removed successfully');
    } catch (err) {
      toastService.apiError(err, 'Failed to remove profile image');
    }
  };

  if (isLoading) {
    return (
      <div className="text-center py-8">
        <Loading />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-8 text-red-500">Error fetching organisation profile.</div>
    );
  }

  return (
    <>
      <OrganisationHeader title="Profile" backPath="/org/dashboard" />
      <div className="pb-8  min-h-screen">
        <div className=" p-3 md:px-4 md:py-4 rounded-md shadow-md max-w-6xl mx-auto">
          <h2 className="text-xl font-semibold mb-4 md:ml-2 text-center md:text-left">
            Organisation Profile
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col items-center border rounded-md p-4 pt-16 md:h-[89%] bg-white">
              <div className="relative">
                <div className="w-20 h-20 md:w-24 md:h-24 xl:w-36 xl:h-36 rounded-full overflow-hidden bg-gray-50 flex items-center justify-center">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Profile Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Icon
                      name="Profile"
                      className="w-20 h-20 md:w-24 md:h-24 xl:w-36 xl:h-36 text-[#0d9488]"
                    />
                  )}
                </div>

                <label
                  htmlFor="profile-upload"
                  className="absolute -bottom-3 md:-bottom-4 -right-4 md:-right-2 bg-[#0d9488] p-2 rounded-full cursor-pointer border shadow-md"
                >
                  <Icon name="CameraWhite" className="w-8 h-8" />
                </label>
                <input
                  id="profile-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  disabled={isUploading}
                />
              </div>
              <div className="mt-4 text-center ">
                <p className="font-semibold">{organisation.owner?.name}</p>
                <p className="text-sm text-gray-600 break-words">{organisation?.companyName}</p>
                <p className="text-sm text-gray-600 break-all whitespace-normal w-full text-center">
                  {organisation?.email}
                </p>
              </div>

              {profileImage && (
                <button
                  onClick={handleRemoveProfileImage}
                  className="text-xs text-red-500 mt-2 hover:underline"
                >
                  Remove Profile Image
                </button>
              )}

              <button
                onClick={() => navigate('/change-profile-password')}
                className="mt-20 text-[#0d9488] font-medium hover:underline"
              >
                Change Password
              </button>
            </div>
            <div className="md:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="md:text-lg font-medium">Organisation Information</h3>
                <button
                  onClick={() => setIsEditMode(!isEditMode)}
                  className="text-base hover:underline text-[#0d9488] "
                >
                  <span className="flex items-center gap-1">
                    <Icon name="Edit" className="w-12 h-12" /> Edit
                  </span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm mb-1 block px-2">
                    Owner's Name <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditMode}
                    className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                      !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company Name <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    disabled={!isEditMode}
                    className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                      !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company Type <RequiredLabel />
                  </label>

                  <Select
                    variant="modern"
                    value={formData.companyType || ''}
                    onValueChange={(val) =>
                      handleChange({
                        target: { name: 'companyType', value: val },
                      })
                    }
                  >
                    <SelectTrigger
                      disabled={!isEditMode}
                      className={`
      w-full px-3 py-2 text-sm border border-gray-100 rounded-md
      focus:ring-2 focus:ring-[var(--focus-color)]
      ${!isEditMode ? 'bg-gray-50 text-gray-600 cursor-not-allowed opacity-70' : ''}
    `}
                    >
                      <SelectValue placeholder="Select Company Type" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="Pvt. Ltd.">Pvt. Ltd.</SelectItem>
                      <SelectItem value="LLP">LLP</SelectItem>
                      <SelectItem value="OPC">OPC</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company Email <RequiredLabel />
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    readOnly
                    tabIndex={-1}
                    className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50 text-gray-600 cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Mobile Number <RequiredLabel />
                  </label>
                  <div className={!isEditMode ? 'opacity-70 pointer-events-none' : ''}>
                    <CountryPhoneInput
                      value={formData.contact_no}
                      onChange={(value) =>
                        handleChange({ target: { name: 'contact_no', value } })
                      }
                      disabled={!isEditMode}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company GST Number <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    name="gstNumber"
                    value={formData.gstNumber}
                    onChange={handleChange}
                    disabled={!isEditMode}
                    className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                      !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Website <RequiredLabel />
                  </label>
                  <input
                    type="text"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    disabled={!isEditMode}
                    className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                      !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">LinkedIn Profile URL</label>
                  <input
                    type="text"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleChange}
                    disabled={!isEditMode}
                    className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                      !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                    }`}
                  />
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">Instagram Profile URL</label>
                  <input
                    type="text"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleChange}
                    disabled={!isEditMode}
                    className={`border text-sm md:pb-12 border-gray-100 rounded-md px-3 py-2 md:h-[73%] w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                      !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                    }`}
                  />
                </div>
              </div>

              <div className="mt-4">
                <h3 className="md:text-lg font-medium">
                  Address <RequiredLabel />
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                  <div>
                    <label className="text-sm mb-1 block px-2">Street</label>
                    <input
                      type="text"
                      name="address.street"
                      value={formData.address.street}
                      onChange={handleChange}
                      disabled={!isEditMode}
                      className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                        !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-sm mb-1 block px-2">
                      City <RequiredLabel />
                    </label>
                    <input
                      type="text"
                      name="address.city"
                      value={formData.address.city}
                      onChange={handleChange}
                      disabled={!isEditMode}
                      className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                        !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-sm mb-1 block px-2">
                      State <RequiredLabel />
                    </label>
                    <input
                      type="text"
                      name="address.state"
                      value={formData.address.state}
                      onChange={handleChange}
                      disabled={!isEditMode}
                      className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                        !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-sm mb-1 block px-2">
                      Pincode <RequiredLabel />
                    </label>
                    <input
                      type="text"
                      name="address.pincode"
                      value={formData.address.pincode}
                      onChange={handleChange}
                      disabled={!isEditMode}
                      className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                        !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-4">
                <button
                  onClick={handleSave}
                  className={`bg-[#0d9488] text-white px-6 py-2 rounded-md  ${
                    !isEditMode || isUpdating ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                  disabled={!isEditMode || isUpdating}
                >
                  {isUpdating ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};
export default OrganisationProfile;
