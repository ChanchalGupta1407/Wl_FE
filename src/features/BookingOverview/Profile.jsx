import React, { useState, useEffect, useRef } from 'react';
import toastService from '@/utils/toastService';
import { useDispatch } from 'react-redux';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import {
  useGetCurrentUserDetailsQuery,
  useUpdateUserDetailsMutation,
  useGetNotificationPreferencesQuery,
  useUpdateNotificationPreferencesMutation,
} from '@/store/services/userApi';
import { useUploadFileMutation } from '@/store/services/api';
import { RequiredLabel, isLinkedInUrl, isInstagramUrl, isValidUrl } from '@/utils/helperFunctions';
import { reverseGeocode } from '@/utils/geocoding';
import Loading from '../../components/Loading';
import { addCurrentUser } from '@/store/slices/currentUserSlice';
import Icon from '../../components/Icon/Icon';
import Button from '../../components/common/Button';
import { updateUser } from '@/store/slices/authSlice';
import DashboardHeader from '../../components/DashboardHeader';
import CountryPhoneInput from '@/components/common/CountryPhoneInput';

const shouldHideDerivedProfileName = (user = {}) => {
  if (user?.isNewUser !== true) return false;
  const normalizedName = String(user?.name || '').trim().toLowerCase();
  const normalizedEmailPrefix = String(user?.email || '').split('@')[0].trim().toLowerCase();
  return Boolean(normalizedName && normalizedEmailPrefix && normalizedName === normalizedEmailPrefix);
};

const ProfessionalProfile = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { open } = useOutletContext() || { open: true };
  const { data: fetchedUserData, isLoading, refetch } = useGetCurrentUserDetailsQuery();
  const [updateUserDetails, { isLoading: isUpdating }] = useUpdateUserDetailsMutation();
  const { data: notificationPrefs = {} } = useGetNotificationPreferencesQuery();
  const [updateNotificationPrefs, { isLoading: isUpdatingNotificationPrefs }] = useUpdateNotificationPreferencesMutation();
  const [isEditing, setIsEditing] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const handleUpdateNotificationPrefs = async (newPrefs) => {
    const toastId = toastService.loading('Updating preferences...');
    try {
      await updateNotificationPrefs(newPrefs).unwrap();
      toastService.update(toastId, { render: 'Preferences updated successfully!', type: 'success', isLoading: false, autoClose: 3000 });
    } catch (error) {
      toastService.update(toastId, { render: 'Failed to update preferences.', type: 'error', isLoading: false, autoClose: 5000 });
    }
  };
  const wasProfileIncomplete = useRef(false);
  const redirectAfterCompletionRef = useRef(
    typeof location.state?.from === 'string' ? location.state.from : '',
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNo, setContactNo] = useState('');
  const [profilePicture, setProfilePicture] = useState('https://via.placeholder.com/150');
  const [selectedFile, setSelectedFile] = useState(null);
  const [bio, setBio] = useState('');
  const [address, setAddress] = useState({ street: '', city: '', state: '', pincode: '', country: 'India' });
  const [workAddress, setWorkAddress] = useState({ street: '', city: '', state: '', pincode: '', country: 'India' });
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [instagram, setInstagram] = useState('');
  const [website, setWebsite] = useState('');
  const [defaultVisibility, setDefaultVisibility] = useState(true);
  const [hideMyRegularStatus, setHideMyRegularStatus] = useState(false);
  const [bankDetails, setBankDetails] = useState({ accountNumber: '', ifsc: '', beneficiaryName: '' });
  const [cashoutFrequency, setCashoutFrequency] = useState('Manual');

  const hasChanges = React.useMemo(() => {
    if (!fetchedUserData?.data?.user) return false;
    const user = fetchedUserData.data.user;
    const current = {
      name: name || '',
      email: email || '',
      contactNo: contactNo || '',
      bio: bio || '',
      company: company || '',
      designation: designation || '',
      website: website || '',
      linkedin: linkedin || '',
      instagram: instagram || '',
      defaultVisibility,
      hideMyRegularStatus,
      address: {
        street: address?.street || '',
        city: address?.city || '',
        state: address?.state || '',
        pincode: address?.pincode || '',
        country: address?.country || 'India'
      },
      workAddress: {
        street: workAddress?.street || '',
        city: workAddress?.city || '',
        state: workAddress?.state || '',
        pincode: workAddress?.pincode || '',
        country: workAddress?.country || 'India'
      },
      bankDetails: {
        accountNumber: bankDetails?.accountNumber || '',
        ifsc: bankDetails?.ifsc || '',
        beneficiaryName: bankDetails?.beneficiaryName || ''
      },
      cashoutFrequency: cashoutFrequency || 'Manual'
    };
    
    const initial = {
      name: shouldHideDerivedProfileName(user) ? '' : user?.name || '',
      email: user?.email || '',
      contactNo: user?.contact_no || '',
      bio: user?.bio || '',
      company: user?.company || '',
      designation: user?.designation || '',
      website: user?.website || '',
      linkedin: user?.linkedin || '',
      instagram: user?.instagram || '',
      defaultVisibility: user?.communitySettings?.defaultVisibility ?? true,
      hideMyRegularStatus: user?.communitySettings?.hideMyRegularStatus || false,
      address: {
        street: user?.address?.street || '',
        city: user?.address?.city || '',
        state: user?.address?.state || '',
        pincode: user?.address?.pincode || '',
        country: user?.address?.country || 'India'
      },
      workAddress: {
        street: user?.workLocation?.street || '',
        city: user?.workLocation?.city || '',
        state: user?.workLocation?.state || '',
        pincode: user?.workLocation?.pincode || '',
        country: user?.workLocation?.country || 'India'
      },
      bankDetails: {
        accountNumber: user?.bankDetails?.accountNumber || '',
        ifsc: user?.bankDetails?.ifsc || '',
        beneficiaryName: user?.bankDetails?.beneficiaryName || ''
      },
      cashoutFrequency: user?.cashoutFrequency || 'Manual'
    };
    
    return JSON.stringify(current) !== JSON.stringify(initial) || selectedFile !== null;
  }, [fetchedUserData, name, email, contactNo, bio, company, designation, website, linkedin, instagram, defaultVisibility, hideMyRegularStatus, selectedFile, address, workAddress, bankDetails, cashoutFrequency]);

  const [uploadFile] = useUploadFileMutation();
  const hasPasswordSet = fetchedUserData?.data?.user?.hasPasswordSet !== false;

  useEffect(() => {
    if (!redirectAfterCompletionRef.current && typeof location.state?.from === 'string') {
      redirectAfterCompletionRef.current = location.state.from;
    }
  }, [location.state]);

  const handleProfilePictureChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => setProfilePicture(event.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleAddressChange = (field, value) => {
    setAddress((prevAddress) => ({ ...prevAddress, [field]: value }));
  };

  const handleLocationClick = (type) => {
    if (!navigator.geolocation) {
      toastService.error('Geolocation is not supported by your browser');
      return;
    }
    const toastId = toastService.loading('Fetching your location...');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const addressDetails = await reverseGeocode(latitude, longitude);
          if (type === 'residential') {
            setAddress((prev) => ({
              ...prev,
              street: addressDetails.street || prev.street,
              city: addressDetails.city || prev.city,
              state: addressDetails.state || prev.state,
              pincode: addressDetails.pincode || prev.pincode,
              country: addressDetails.country || prev.country,
            }));
          } else if (type === 'work') {
            setWorkAddress((prev) => ({
              ...prev,
              street: addressDetails.street || prev.street,
              city: addressDetails.city || prev.city,
              state: addressDetails.state || prev.state,
              pincode: addressDetails.pincode || prev.pincode,
              country: addressDetails.country || prev.country,
            }));
          }
          toastService.update(toastId, { render: 'Address autofilled from location!', type: 'success', isLoading: false, autoClose: 3000 });
        } catch (error) {
          toastService.update(toastId, { render: 'Could not fetch address details. Please fill manually.', type: 'error', isLoading: false, autoClose: 5000 });
        }
      },
      (error) => {
        toastService.dismiss(toastId);
        toastService.error('Please enable location services to use this feature.');
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleSave = async () => {
    const missingFields = [];
    const errors = {};
    if (!name?.trim()) {
      missingFields.push('Name');
      errors.name = 'Name is required';
    }
    if (!email?.trim()) {
      missingFields.push('Email');
      errors.email = 'Email is required';
    }
    if (!contactNo?.trim()) {
      missingFields.push('Contact Number');
      errors.contactNo = 'Contact Number is required';
    }

    if (!linkedin?.trim() && !instagram?.trim()) {
      errors.social = 'Please enter either a LinkedIn Profile URL or an Instagram Profile URL';
      missingFields.push('Social');
    }

    setFormErrors(errors);

    if (missingFields.length > 0) {
      toastService.error(`Please fill in the required fields`);
      const firstError = missingFields[0].toLowerCase().replace(' ', '');
      const elementId = firstError === 'social' ? 'linkedin' : firstError === 'contactnumber' ? 'contactNo' : firstError;
      const el = document.getElementById(elementId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (linkedin?.trim() && !isLinkedInUrl(linkedin.trim())) {
      toastService.error('Please enter a valid LinkedIn Profile URL.');
      return;
    }

    if (instagram?.trim() && !isInstagramUrl(instagram.trim())) {
      toastService.error('Please enter a valid Instagram Profile URL.');
      return;
    }

    if (website?.trim() && !isValidUrl(website.trim())) {
      toastService.error('Please enter a valid Personal Website URL.');
      return;
    }

    try {
      if (contactNo) {
        const formattedContact = contactNo.trim();
        if (formattedContact && !/^\+?[\d\s\-\(\)]{7,20}$/.test(formattedContact)) {
          toastService.error('Please enter a valid contact number (10 digits or with country code).');
          return;
        }
      }

      let finalContactNo = contactNo;
      if (contactNo) {
        const strippedContact = String(contactNo).replace(/[\s\-\(\)]/g, '');
        if (/^\d{10}$/.test(strippedContact)) {
          finalContactNo = '+91' + strippedContact;
        } else if (/^\d{11,15}$/.test(strippedContact)) {
          finalContactNo = '+' + strippedContact;
        } else {
          finalContactNo = strippedContact.startsWith('+') ? strippedContact : '+' + strippedContact;
        }
      }

      if (address.pincode && !/^\d{6}$/.test(address.pincode)) {
        toastService.error('Please enter a valid 6-digit residential pincode.');
        return;
      }
      if (workAddress.pincode && !/^\d{6}$/.test(workAddress.pincode)) {
        toastService.error('Please enter a valid 6-digit work address pincode.');
        return;
      }

      let profilePictureUrl = profilePicture;
      if (profilePictureUrl === 'https://via.placeholder.com/150') profilePictureUrl = null;

      if (selectedFile) {
        const formData = new FormData();
        formData.append('file', selectedFile);
        try {
          const uploadResult = await uploadFile(formData).unwrap();
          if (uploadResult?.data?.fileUrl) {
            profilePictureUrl = uploadResult.data.fileUrl;
            toastService.success('Profile picture uploaded successfully!');
            setSelectedFile(null);
          } else {
            throw new Error('No fileUrl found in upload response data.');
          }
        } catch (error) {
          toastService.error('Failed to upload profile picture.');
          return;
        }
      }

      const body = {
        name,
        email,
        contact_no: finalContactNo,
        profile_img: profilePictureUrl,
        bio,
        company,
        designation,
        linkedin,
        instagram,
        website,
        communitySettings: {
          defaultVisibility,
          hideMyRegularStatus,
        },
        address,
        workLocation: workAddress,
        photoURL: profilePictureUrl,
        bankDetails,
        cashoutFrequency
      };

      await updateUserDetails(body).unwrap();
      toastService.success('Profile updated successfully!');
      const freshData = await refetch();
      if (freshData?.data?.data?.user) {
        dispatch(addCurrentUser(freshData.data.data.user));
      }
      setIsEditing(false);

      const hasCompletedProfile = Boolean(name && email && contactNo && (linkedin?.trim() || instagram?.trim()));
      if (hasCompletedProfile) {
        dispatch(updateUser({ isNewUser: false, profileComplete: true, name, email, contact_no: contactNo }));
      }

      if (wasProfileIncomplete.current) {
        wasProfileIncomplete.current = false;
        navigate(redirectAfterCompletionRef.current || '/booking/dashboard', { replace: true });
      }
    } catch (error) {
      toastService.apiError(error, 'Failed to update profile.');
    }
  };

  useEffect(() => {
    if (fetchedUserData) {
      const userData = fetchedUserData?.data?.user;
      setName(shouldHideDerivedProfileName(userData) ? '' : userData?.name || '');
      setEmail(userData?.email || '');
      setContactNo(userData?.contact_no || '');
      setProfilePicture(userData?.profile_img || userData?.photoURL || null);
      setBio(userData?.bio || '');
      setSelectedFile(null);
      setAddress(userData?.address || { street: '', city: '', state: '', pincode: '', country: 'India' });
      setWorkAddress(userData?.workLocation || { street: '', city: '', state: '', pincode: '', country: 'India' });
      setCompany(userData?.company || '');
      setDesignation(userData?.designation || '');
      setLinkedin(userData?.linkedin || '');
      setInstagram(userData?.instagram || '');
      setWebsite(userData?.website || '');
      setDefaultVisibility(userData?.communitySettings?.defaultVisibility ?? true);
      setHideMyRegularStatus(userData?.communitySettings?.hideMyRegularStatus || false);
      setBankDetails({
        accountNumber: userData?.bankDetails?.accountNumber || '',
        ifsc: userData?.bankDetails?.ifsc || '',
        beneficiaryName: userData?.bankDetails?.beneficiaryName || ''
      });
      setCashoutFrequency(userData?.cashoutFrequency || 'Manual');
    }
  }, [fetchedUserData]);

  useEffect(() => {
    if (isEditing) {
      document.body.classList.add('has-action-bar');
    } else {
      document.body.classList.remove('has-action-bar');
    }
    return () => document.body.classList.remove('has-action-bar');
  }, [isEditing]);

  const calculateProgress = () => {
    let score = 0;
    if (name?.trim()) score += 25;
    if (email?.trim()) score += 25;
    if (contactNo?.trim()) score += 25;
    if (linkedin?.trim() || instagram?.trim()) score += 25;
    return score;
  };
  const progress = calculateProgress();

  const isProfileIncomplete = !name || !email || !contactNo || (!linkedin?.trim() && !instagram?.trim());

  useEffect(() => {
    if (!isLoading && fetchedUserData && isProfileIncomplete) {
      wasProfileIncomplete.current = true;
      setIsEditing(true);
    }
  }, [isLoading, fetchedUserData, isProfileIncomplete]);

  if (isLoading) {
    return <div className="p-6"><Loading /></div>;
  }

  return (
    <>
      <DashboardHeader title="My Profile" backPath="/booking/dashboard" />
      {isProfileIncomplete && (
        <div className="max-w-4xl mx-auto mt-2 p-4 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-3">
          <span className="text-amber-600 text-xl flex-shrink-0">⚠️</span>
          <div>
            <p className="text-amber-800 font-semibold text-sm">Complete Your Profile</p>
            <p className="text-amber-700 text-xs mt-1">
              Fill in your name, email, contact number, and either a LinkedIn or Instagram profile URL to start booking workspaces.
            </p>
          </div>
        </div>
      )}
      <div className={`max-w-4xl mx-auto p-4 md:p-6 lg:p-8 bg-white shadow-lg rounded-xl pt-8 ${isEditing ? 'mb-24' : ''}`}>
        {/* Header Banner */}
        <div className="relative bg-gradient-to-r from-[#0d9488] to-[#134e4a] px-6 py-8 text-white rounded-t-lg -mx-6 -mt-2 mb-6 ml-[0.5px] mr-[0.5px]">
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-black/20 rounded-t-lg overflow-hidden" title={`Profile ${progress}% Complete`}>
            <div className="h-full bg-green-400 transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-center mt-2">
            <div className="h-12 w-12 md:h-24 md:w-24 lg:w-32 lg:h-32 bg-white rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden relative group border-4 border-white shadow-lg">
              {profilePicture && typeof profilePicture === 'string' ? (
                <img src={profilePicture} alt="Profile" className="w-full h-full object-cover rounded-full" />
              ) : (
                <Icon name="Profile" className="w-10 h-10 md:w-16 md:h-16 lg:w-20 lg:h-20 text-teal-600" />
              )}
              {isEditing && (
                <label
                  htmlFor="profile-picture-upload"
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white text-sm md:text-lg cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"
                >
                  <Icon name="Profile" className="w-8 h-8" />
                </label>
              )}
              {isEditing && (
                <input id="profile-picture-upload" type="file" accept="image/*" onChange={handleProfilePictureChange} className="hidden" />
              )}
            </div>
            <h2 className="lg:text-3xl font-bold mb-1">Professional Profile</h2>
            <p className="text-white text-sm">Manage your account information</p>
            {!isEditing && !profilePicture && (
              <p className="text-sm text-white">Click edit to change profile picture</p>
            )}
            {!isEditing && (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="absolute top-4 right-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-teal-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-teal-600 focus:ring-white"
              >
                <Icon name="Edit" className="w-4 h-4 mr-2" />
                Edit Profile
              </button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {/* Basic Details Card */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 md:p-6 shadow-sm space-y-5">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Basic Details</h3>
            
            {/* Name */}
            <div id="namecontainer">
              <label htmlFor="name" className="flex items-center gap-1 text-sm font-medium text-gray-600 mb-1">
                Name <RequiredLabel />
                {name?.trim() && !formErrors.name && <span className="text-green-500 ml-1">✓</span>}
              </label>
              <input
                type="text"
                id="name"
                className={`mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] ${formErrors.name ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }));
                }}
                disabled={!isEditing}
              />
              {formErrors.name && <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>}
            </div>

            {/* Email */}
            <div id="emailcontainer">
              <label htmlFor="email" className="flex items-center gap-1 text-sm font-medium text-gray-600 mb-1">
                Email <RequiredLabel />
                {email && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold ml-1">Verified ✓</span>}
              </label>
              <input
                type="email"
                id="email"
                className={`mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] ${formErrors.email ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: '' }));
                }}
                disabled={!isEditing}
              />
              {formErrors.email && <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>}
            </div>

            {/* Contact Number */}
            <div id="contactno" className="w-full">
              <label htmlFor="contactNo" className="flex items-center gap-1 text-sm font-medium text-gray-600 mb-1">
                Contact Number <RequiredLabel />
                {contactNo?.trim() && !formErrors.contactNo && <span className="text-green-500 ml-1">✓</span>}
                <span title="Required to verify identity for bookings" className="text-gray-400 cursor-help ml-1">(?)</span>
              </label>
              <div className={formErrors.contactNo ? 'border border-red-500 rounded-md' : ''}>
                <CountryPhoneInput
                  value={contactNo}
                  onChange={(value) => {
                    setContactNo(value);
                    if (formErrors.contactNo) setFormErrors((prev) => ({ ...prev, contactNo: '' }));
                  }}
                  disabled={!isEditing}
                />
              </div>
              {formErrors.contactNo && <p className="text-red-500 text-sm mt-1">{formErrors.contactNo}</p>}
            </div>

            {/* Password */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 mt-2">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Password</p>
                  <p className="mt-1 text-xs text-slate-600">
                    {hasPasswordSet
                      ? 'You can change your password anytime for email sign in.'
                      : 'Set your password once so you can sign in with email and password, not only OTP.'}
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => navigate('/change-profile-password')}
                  className="w-full sm:w-auto rounded-md bg-[#0d9488] px-4 py-2 text-sm text-white"
                >
                  {hasPasswordSet ? 'Change Password' : 'Set Password'}
                </Button>
              </div>
            </div>

            {/* Bio */}
            <div>
              <label htmlFor="bio" className="block text-sm font-medium text-gray-600 mb-1">Bio</label>
              <textarea
                id="bio"
                rows={4}
                className="mt-1 block w-full px-4 py-3 bg-gray-50 border focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] rounded-lg focus:border-teal-500 transition-all duration-200 sm:text-sm"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>

          {/* Professional Details Card */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 md:p-6 shadow-sm space-y-5">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Professional Details</h3>
            
            {/* Company & Designation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="company" className="block text-sm font-medium text-gray-600 mb-1">Company</label>
                <input
                  type="text"
                  id="company"
                  className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  disabled={!isEditing}
                  placeholder="Where do you work?"
                />
              </div>
              <div>
                <label htmlFor="designation" className="block text-sm font-medium text-gray-600 mb-1">Designation</label>
                <input
                  type="text"
                  id="designation"
                  className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  disabled={!isEditing}
                  placeholder="What is your role?"
                />
              </div>
            </div>

            {/* Social Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div id="sociallinks" className="md:col-span-2">
                <p className="text-sm text-gray-500 mb-3">Please provide at least one social profile (LinkedIn or Instagram) <RequiredLabel /></p>
              </div>
              <div>
                <label htmlFor="linkedin" className="flex items-center gap-1 text-sm font-medium text-gray-600 mb-1">
                  LinkedIn Profile URL
                  {linkedin?.trim() && !formErrors.social && <span className="text-green-500 ml-1">✓</span>}
                </label>
                <input
                  type="url"
                  id="linkedin"
                  className={`mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] ${formErrors.social ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                  value={linkedin}
                  onChange={(e) => {
                    setLinkedin(e.target.value);
                    if (formErrors.social) setFormErrors((prev) => ({ ...prev, social: '' }));
                  }}
                  disabled={!isEditing}
                  placeholder="https://linkedin.com/in/username"
                />
                {formErrors.social && <p className="text-red-500 text-sm mt-1">{formErrors.social}</p>}
              </div>
              <div>
                <label htmlFor="instagram" className="flex items-center gap-1 text-sm font-medium text-gray-600 mb-1">
                  Instagram Profile URL
                  {instagram?.trim() && !formErrors.social && <span className="text-green-500 ml-1">✓</span>}
                </label>
                <input
                  type="url"
                  id="instagram"
                  className={`mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] ${formErrors.social ? 'border-red-500 bg-red-50' : 'bg-gray-50'}`}
                  value={instagram}
                  onChange={(e) => {
                    setInstagram(e.target.value);
                    if (formErrors.social) setFormErrors((prev) => ({ ...prev, social: '' }));
                  }}
                  disabled={!isEditing}
                  placeholder="https://instagram.com/username"
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="website" className="block text-sm font-medium text-gray-600 mb-1">Personal Website / Portfolio</label>
                <input
                  type="url"
                  id="website"
                  className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  disabled={!isEditing}
                  placeholder="https://yourwebsite.com"
                />
              </div>
            </div>
          </div>

          {/* Community & Privacy */}
          <div className="bg-[#0d9488]/5 rounded-xl p-6 border border-primary/10 mt-8">
            <h3 className="md:text-lg text-base font-semibold text-gray-800 mb-4">Community & Privacy</h3>

            {/* Default Visibility */}
            <div className="flex items-center justify-between">
              <div className="flex-1 pr-4">
                <p className="text-sm font-semibold text-gray-800">Default Visibility</p>
                <p className="text-xs text-gray-500 mt-1">
                  Automatically show me to other professionals at the venue when I start a booking. You can still change this per visit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => isEditing && setDefaultVisibility(!defaultVisibility)}
                disabled={!isEditing}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0d9488] transition-colors duration-300 ease-in-out ${isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                  } ${defaultVisibility ? 'bg-[#20B08E]' : 'bg-gray-300'}`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${defaultVisibility ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                />
              </button>
            </div>

            {/* Show in Regular Visitors */}
            <div className="flex items-center justify-between border-t border-primary/10 pt-4 mt-4">
              <div className="flex-1 pr-4">
                <p className="text-sm font-semibold text-gray-800">Show in 'Regular Visitors' list</p>
                <p className="text-xs text-gray-500 mt-1">
                  You will be shown in the regular visitors list of venues you visit frequently.
                </p>
              </div>
              <button
                type="button"
                onClick={() => isEditing && setHideMyRegularStatus(!hideMyRegularStatus)}
                disabled={!isEditing}
                className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#0d9488] transition-colors duration-300 ease-in-out ${isEditing ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                  } ${!hideMyRegularStatus ? 'bg-[#20B08E]' : 'bg-gray-300'}`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${!hideMyRegularStatus ? 'translate-x-6' : 'translate-x-0.5'
                    }`}
                />
              </button>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="bg-indigo-50/40 rounded-xl p-6 border border-indigo-100 mt-8">
            <h3 className="md:text-lg text-base font-semibold text-gray-800 mb-4">Notification Preferences</h3>
            
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-4">
              <div>
                <h4 className="text-sm font-bold text-gray-600 mb-3">Channels</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Push Notifications</span>
                    <button
                      type="button"
                      disabled={isUpdatingNotificationPrefs}
                      onClick={() => handleUpdateNotificationPrefs({ receivePushNotifications: !(notificationPrefs.receivePushNotifications ?? true) })}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 ease-in-out ${isUpdatingNotificationPrefs ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${(notificationPrefs.receivePushNotifications ?? true) ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${(notificationPrefs.receivePushNotifications ?? true) ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Email Notifications</span>
                    <button
                      type="button"
                      disabled={isUpdatingNotificationPrefs}
                      onClick={() => handleUpdateNotificationPrefs({ receiveEmailNotifications: !(notificationPrefs.receiveEmailNotifications ?? true) })}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 ease-in-out ${isUpdatingNotificationPrefs ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${(notificationPrefs.receiveEmailNotifications ?? true) ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${(notificationPrefs.receiveEmailNotifications ?? true) ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">SMS Notifications</span>
                    <button
                      type="button"
                      disabled={isUpdatingNotificationPrefs}
                      onClick={() => handleUpdateNotificationPrefs({ receiveSmsNotifications: !(notificationPrefs.receiveSmsNotifications ?? false) })}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 ease-in-out ${isUpdatingNotificationPrefs ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${(notificationPrefs.receiveSmsNotifications ?? false) ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${(notificationPrefs.receiveSmsNotifications ?? false) ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">WhatsApp Notifications</span>
                    <button
                      type="button"
                      disabled={isUpdatingNotificationPrefs}
                      onClick={() => handleUpdateNotificationPrefs({ receiveWhatsappNotifications: !(notificationPrefs.receiveWhatsappNotifications ?? false) })}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 ease-in-out ${isUpdatingNotificationPrefs ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${(notificationPrefs.receiveWhatsappNotifications ?? false) ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${(notificationPrefs.receiveWhatsappNotifications ?? false) ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-gray-600 mb-3">Notification Types</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Booking Updates</span>
                    <button
                      type="button"
                      disabled={isUpdatingNotificationPrefs}
                      onClick={() => handleUpdateNotificationPrefs({ notificationTypes: { ...notificationPrefs.notificationTypes, booking: !(notificationPrefs.notificationTypes?.booking ?? true) }})}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 ease-in-out ${isUpdatingNotificationPrefs ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${(notificationPrefs.notificationTypes?.booking ?? true) ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${(notificationPrefs.notificationTypes?.booking ?? true) ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Event Broadcasts</span>
                    <button
                      type="button"
                      disabled={isUpdatingNotificationPrefs}
                      onClick={() => handleUpdateNotificationPrefs({ notificationTypes: { ...notificationPrefs.notificationTypes, eventBroadcasts: !(notificationPrefs.notificationTypes?.eventBroadcasts ?? true) }})}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 ease-in-out ${isUpdatingNotificationPrefs ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${(notificationPrefs.notificationTypes?.eventBroadcasts ?? true) ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${(notificationPrefs.notificationTypes?.eventBroadcasts ?? true) ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Promotions & Offers</span>
                    <button
                      type="button"
                      disabled={isUpdatingNotificationPrefs}
                      onClick={() => handleUpdateNotificationPrefs({ notificationTypes: { ...notificationPrefs.notificationTypes, promotional: !(notificationPrefs.notificationTypes?.promotional ?? true) }})}
                      className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-300 ease-in-out ${isUpdatingNotificationPrefs ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${(notificationPrefs.notificationTypes?.promotional ?? true) ? 'bg-indigo-600' : 'bg-gray-300'}`}
                    >
                      <span className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition-transform duration-300 ease-in-out ${(notificationPrefs.notificationTypes?.promotional ?? true) ? 'translate-x-6' : 'translate-x-0.5'}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bank Details Card */}
          <div className="bg-white border border-gray-100 rounded-xl p-5 md:p-6 shadow-sm space-y-5">
            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Bank Details</h3>
            <p className="text-sm text-gray-500 mb-4">These details are used to transfer your earnings from events directly to your bank account.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="accountNumber" className="block text-sm font-medium text-gray-600 mb-1">Account Number</label>
                <input
                  type="text"
                  id="accountNumber"
                  className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50"
                  value={bankDetails.accountNumber}
                  onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Enter Account Number"
                />
              </div>
              <div>
                <label htmlFor="ifsc" className="block text-sm font-medium text-gray-600 mb-1">IFSC Code</label>
                <input
                  type="text"
                  id="ifsc"
                  className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50"
                  value={bankDetails.ifsc}
                  onChange={(e) => setBankDetails({ ...bankDetails, ifsc: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Enter IFSC Code"
                />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="beneficiaryName" className="block text-sm font-medium text-gray-600 mb-1">Beneficiary Name</label>
                <input
                  type="text"
                  id="beneficiaryName"
                  className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50"
                  value={bankDetails.beneficiaryName}
                  onChange={(e) => setBankDetails({ ...bankDetails, beneficiaryName: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Enter Beneficiary Name"
                />
              </div>
              <div>
                <label htmlFor="cashoutFrequency" className="block text-sm font-medium text-gray-600 mb-1">Cashout Frequency</label>
                <select
                  id="cashoutFrequency"
                  className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] bg-gray-50"
                  value={cashoutFrequency}
                  onChange={(e) => setCashoutFrequency(e.target.value)}
                  disabled={!isEditing}
                >
                  <option value="Manual">Manual (Default)</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Biweekly">Biweekly</option>
                  <option value="Monthly">Monthly</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action Buttons - Sticky Footer */}
          {isEditing && (
            <div className={`fixed bottom-[64px] lg:bottom-0 ${open ? 'lg:left-64' : 'lg:left-16'} left-0 right-0 bg-white border-t border-gray-200 p-3 md:p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40 transition-all duration-300`}>
              <div className="max-w-4xl mx-auto w-full flex justify-end gap-3 px-4 lg:px-8">
                <Button
                  type="button"
                  onClick={() => {
                    if (fetchedUserData) {
                      const user = fetchedUserData.data.user;
                      setName(user?.name || '');
                      setEmail(user?.email || '');
                      setContactNo(user?.contact_no || '');
                      setProfilePicture(user?.profile_img || user?.photoURL || null);
                      setBio(user?.bio || '');
                      setCompany(user?.company || '');
                      setDesignation(user?.designation || '');
                      setWebsite(user?.website || '');
                      setLinkedin(user?.linkedin || '');
                      setInstagram(user?.instagram || '');
                      setDefaultVisibility(user?.communitySettings?.defaultVisibility ?? true);
                      setHideMyRegularStatus(user?.communitySettings?.hideMyRegularStatus || false);
                    }
                    setIsEditing(false);
                  }}
                  className="flex justify-center py-2 px-6 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)] w-full sm:w-auto"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  onClick={handleSave}
                  disabled={isUpdating || !hasChanges}
                  className={`flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 disabled:cursor-not-allowed w-full sm:w-auto ${(isUpdating || !hasChanges)
                      ? 'opacity-50 cursor-not-allowed'
                      : ''
                    }`}
                >
                  {isUpdating ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ProfessionalProfile;