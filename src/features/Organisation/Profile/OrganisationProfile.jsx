import { useState, useEffect } from 'react';
import {
  useGetMyOrganisationQuery,
  useUpdateMyOrganisationMutation,
} from '@/store/services/organisationApi';
import OrganisationHeader from '../../../components/OrganisationHeader';
import toastService from '@/utils/toastService';
import useDocumentUpload from '@/hooks/useDocumentUpload';
import Loading from '../../../components/Loading';

import { useNavigate, useOutletContext } from 'react-router-dom';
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
  const { open } = useOutletContext() || { open: true };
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

  const hasChanges = React.useMemo(() => {
    if (!organisation) return false;
    const initial = {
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
    };
    return JSON.stringify(formData) !== JSON.stringify(initial) || profileImage !== organisation.profileImage;
  }, [formData, profileImage, organisation]);

  useEffect(() => {
    document.body.classList.add('has-action-bar');
    return () => document.body.classList.remove('has-action-bar');
  }, []);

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
  const calculateProgress = () => {
    let score = 0;
    if (formData.name?.trim()) score += 10;
    if (formData.companyName?.trim()) score += 15;
    if (formData.companyType?.trim()) score += 10;
    if (formData.email?.trim()) score += 10;
    if (formData.contact_no?.trim()) score += 10;
    if (formData.gstNumber?.trim()) score += 10;
    if (formData.website?.trim()) score += 5;
    if (formData.address?.city?.trim()) score += 10;
    if (formData.address?.state?.trim()) score += 10;
    if (formData.address?.pincode?.trim()) score += 10;
    return score;
  };
  const progress = calculateProgress();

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
      setErrors((prev) => ({ ...prev, [addressField]: '' }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));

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
    const missingFields = [];
    const newErrors = {};

    if (!formData.name?.trim()) {
      missingFields.push("Owner's Name");
      newErrors.name = 'Required';
    }
    if (!formData.companyName?.trim()) {
      missingFields.push("Company Name");
      newErrors.companyName = 'Required';
    }
    if (!formData.companyType?.trim()) {
      missingFields.push("Company Type");
      newErrors.companyType = 'Required';
    }
    if (!formData.contact_no?.trim()) {
      missingFields.push("Mobile Number");
      newErrors.contact_no = 'Required';
    }
    if (!formData.gstNumber?.trim()) {
      missingFields.push("Company GST Number");
      newErrors.gstNumber = 'Required';
    }
    if (!formData.website?.trim()) {
      missingFields.push("Website");
      newErrors.website = 'Required';
    }
    if (!formData.address?.city?.trim()) {
      missingFields.push("City");
      newErrors.city = 'Required';
    }
    if (!formData.address?.state?.trim()) {
      missingFields.push("State");
      newErrors.state = 'Required';
    }
    if (!formData.address?.pincode?.trim()) {
      missingFields.push("Pincode");
      newErrors.pincode = 'Required';
    }

    if (missingFields.length > 0) {
      setErrors((prev) => ({ ...prev, ...newErrors }));
      toastService.error(`Please fill in the required fields`);
      const firstError = missingFields[0].toLowerCase().replace(/[\s']/g, '');
      const el = document.getElementById(firstError);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const urlErrors = {
      website: isValidUrl(formData.website) ? '' : 'Please enter a valid website URL',
      linkedin: formData.linkedin?.trim() ? (isLinkedInUrl(formData.linkedin) ? '' : 'Please enter a valid LinkedIn profile URL') : '',
      instagram: formData.instagram?.trim() ? (isInstagramUrl(formData.instagram) ? '' : 'Please enter a valid Instagram profile URL') : '',
    };
    setErrors((prev) => ({ ...prev, ...urlErrors }));

    if (Object.values(urlErrors).some((msg) => msg)) {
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
      <div className="min-h-screen relative pb-24">
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gray-100 overflow-hidden z-10" title={`Profile ${progress}% Complete`}>
          <div className="h-full bg-[#0d9488] transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
        </div>
        <div className="p-3 md:px-4 md:py-4 rounded-md shadow-md max-w-6xl mx-auto bg-white mt-4 relative">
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
            <div className="md:col-span-2 space-y-6">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-xl font-bold text-gray-800">Organisation Details</h3>
                <button
                  onClick={() => setIsEditMode(!isEditMode)}
                  className="text-sm font-semibold hover:underline text-[#0d9488] bg-[#0d9488]/10 px-4 py-2 rounded-full transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Icon name="Edit" className="w-4 h-4" /> {isEditMode ? 'Cancel Edit' : 'Edit Profile'}
                  </span>
                </button>
              </div>

              {/* Company Information Card */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 shadow-sm space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-2">Company Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div id="ownersname">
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
                    } ${errors.name ? 'border-red-500' : ''}`}
                  />
                  {errors.name && <p className="text-red-500 text-sm px-2 mt-1">{errors.name}</p>}
                </div>
                <div id="companyname">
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
                    } ${errors.companyName ? 'border-red-500' : ''}`}
                  />
                  {errors.companyName && <p className="text-red-500 text-sm px-2 mt-1">{errors.companyName}</p>}
                </div>
                <div id="companytype">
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
      ${errors.companyType ? 'border-red-500' : ''}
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
                  {errors.companyType && <p className="text-red-500 text-sm px-2 mt-1">{errors.companyType}</p>}
                </div>
                <div>
                  <label className="text-sm  mb-1 block px-2">
                    Company Email <RequiredLabel />
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      readOnly
                      tabIndex={-1}
                      className="border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50 text-gray-600 cursor-not-allowed pr-24"
                    />
                    <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                      <span className="flex items-center gap-1 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full mr-1">
                        <Icon name="ShieldCheck" className="w-3 h-3" /> Verified
                      </span>
                    </div>
                  </div>
                </div>
                <div id="mobilenumber">
                  <label className="text-sm  mb-1 block px-2">
                    Mobile Number <RequiredLabel />
                  </label>
                  <div className={`${!isEditMode ? 'opacity-70 pointer-events-none' : ''} ${errors.contact_no ? 'border border-red-500 rounded-md' : ''}`}>
                    <CountryPhoneInput
                      value={formData.contact_no}
                      onChange={(value) =>
                        handleChange({ target: { name: 'contact_no', value } })
                      }
                      disabled={!isEditMode}
                    />
                  </div>
                  {errors.contact_no && <p className="text-red-500 text-sm px-2 mt-1">{errors.contact_no}</p>}
                </div>
                <div id="companygstnumber">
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
                    } ${errors.gstNumber ? 'border-red-500' : ''}`}
                  />
                  {errors.gstNumber && <p className="text-red-500 text-sm px-2 mt-1">{errors.gstNumber}</p>}
                </div>
                <div id="website">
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
                    } ${errors.website ? 'border-red-500' : ''}`}
                  />
                  {errors.website && <p className="text-red-500 text-sm px-2 mt-1">{errors.website}</p>}
                </div>
                <div id="linkedin">
                  <label className="text-sm  mb-1 block px-2">LinkedIn Profile URL</label>
                  <input
                    type="text"
                    name="linkedin"
                    value={formData.linkedin}
                    onChange={handleChange}
                    disabled={!isEditMode}
                    className={`border text-sm border-gray-100 rounded-md px-3 py-2 w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                      !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                    } ${errors.linkedin ? 'border-red-500' : ''}`}
                  />
                  {errors.linkedin && <p className="text-red-500 text-sm px-2 mt-1">{errors.linkedin}</p>}
                </div>
                <div id="instagram">
                  <label className="text-sm  mb-1 block px-2">Instagram Profile URL</label>
                  <input
                    type="text"
                    name="instagram"
                    value={formData.instagram}
                    onChange={handleChange}
                    disabled={!isEditMode}
                    className={`border text-sm md:pb-12 border-gray-100 rounded-md px-3 py-2 md:h-[73%] w-full focus:ring-2 focus:ring-[var(--focus-color)] ${
                      !isEditMode ? 'bg-gray-50 text-gray-600' : ''
                    } ${errors.instagram ? 'border-red-500' : ''}`}
                  />
                  {errors.instagram && <p className="text-red-500 text-sm px-2 mt-1">{errors.instagram}</p>}
                </div>
              </div>
            </div>

            {/* Address Card */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 shadow-sm space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-2">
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
                  <div id="city">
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
                      } ${errors.city ? 'border-red-500' : ''}`}
                    />
                    {errors.city && <p className="text-red-500 text-sm px-2 mt-1">{errors.city}</p>}
                  </div>
                  <div id="state">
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
                      } ${errors.state ? 'border-red-500' : ''}`}
                    />
                    {errors.state && <p className="text-red-500 text-sm px-2 mt-1">{errors.state}</p>}
                  </div>
                  <div id="pincode">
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
                      } ${errors.pincode ? 'border-red-500' : ''}`}
                    />
                    {errors.pincode && <p className="text-red-500 text-sm px-2 mt-1">{errors.pincode}</p>}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Sticky Action Bar */}
        <div className={`fixed bottom-[64px] lg:bottom-0 ${open ? 'lg:left-64' : 'lg:left-16'} left-0 right-0 bg-white border-t border-gray-200 p-4 px-4 md:px-6 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-30 flex justify-between items-center transition-all duration-300`}>
          <div className="text-sm text-gray-500 hidden md:flex items-center gap-2">
            {progress === 100 ? (
              <span className="text-green-600 font-semibold flex items-center gap-2"><Icon name="CheckCircle" className="w-4 h-4"/> Profile Complete</span>
            ) : (
              <span>Complete all required fields to unlock features.</span>
            )}
          </div>
          <div className="w-full md:w-auto flex justify-center md:justify-end">
            <button
              onClick={handleSave}
              className={`bg-[#0d9488] font-bold text-white px-8 py-2.5 rounded-md transition-all shadow-md ${
                !isEditMode || isUpdating || !hasChanges ? 'opacity-50 cursor-not-allowed' : 'hover:bg-teal-700'
              }`}
              disabled={!isEditMode || isUpdating || !hasChanges}
            >
              {isUpdating ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
export default OrganisationProfile;
