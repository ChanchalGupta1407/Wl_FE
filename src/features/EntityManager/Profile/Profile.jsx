import React, { useState, useEffect, useRef } from 'react';
import ProfileImageSlider from './ProfileImageSlider';
import EditImagesOverlay from './EditImagesOverlay';
import ProfileImageBg from './ProfileImageBg';
import { useDispatch, useSelector } from 'react-redux';
import {
  useGetEntityProfileQuery,
  useUpdateEntityDetailsMutation,
  useGenerateEntityQRCodeQuery,
  useDownloadEntityQRCodeMutation,
  useGenerateOnboardingPaymentLinkMutation,
} from '@/store/services/entityManagerApi';
import { useUploadFileMutation } from '@/store/services/api';
import { RequiredLabel, downloadBase64File } from '../../../../src/utils/helperFunctions';
import Loading from '../../../components/Loading';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import DashboardHeader from '../../../components/DashboardHeader';
import KeyHighlights from '../../EntityManager/Profile/KeyHighlight';
import Icon from '../../../components/Icon/Icon';
import toastService from '../../../utils/toastService';
import AddressEditModal from './AddressEditModal';
import { useNavigate, Link, useOutletContext } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';
import CountryPhoneInput from '@/components/common/CountryPhoneInput';

const Profile = () => {
  const authUser = useSelector((store) => store.auth.user);
  const { open } = useOutletContext() || { open: true };
  const [entityData, setEntityData] = useState(null);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [updateEntityDetails] = useUpdateEntityDetailsMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();
  const [downloadEntityQRCode, { isLoading: isDownloadingQR }] = useDownloadEntityQRCodeMutation();
  const [noImages, setNoImages] = useState(true);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [fileName, setFileName] = useState('');
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [showQrCodeModal, setShowQrCodeModal] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [isProfileImageUploading, setIsProfileImageUploading] = useState(false);
  const [generatePaymentLink, { isLoading: isGeneratingLink }] = useGenerateOnboardingPaymentLinkMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [wifi, setWifi] = useState({ ssid: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [hasWifiPassword, setHasWifiPassword] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const resId = authUser?.entity_id;

  const {
    data: fetchedResData,
    isLoading,
    isError: isEntityDetailsError,
    error: entityDetailsError,
    refetch,
  } = useGetEntityProfileQuery(resId, { skip: !resId });

  const {
    data: qrCodeRes,
    isLoading: isQrCodeLoading,
    isError: isQrCodeError,
    error: qrCodeError,
  } = useGenerateEntityQRCodeQuery(resId, { skip: !resId || !showQrCodeModal });



  useEffect(() => {
    if (isLoading || isEntityDetailsError) {
      if (isEntityDetailsError) console.error('Error fetching entity details:', entityDetailsError);
      return;
    }
    if (!fetchedResData) return;

    const responseData = fetchedResData.data || fetchedResData;
    const data = responseData?.data || responseData || {};



    const unifiedHighlights = (Array.isArray(data.keyHighlights) ? data.keyHighlights : []).map(
      (h) => ({
        _id: h?._id || '',
        id: h?._id || '',
        name: h?.name || h?.label || '',
        label: h?.label || h?.name || '',
        icon: h?.icon || 'Star',
        color: h?.color || '#000000',
        isCustom: Boolean(h?.isCustom),
        image: h?.image || null,
        text: h?.text || '',
      }),
    );

    console.log(
      '%c[Profile] ✅ Syncing highlights from server',
      'color: lightgreen',
      unifiedHighlights,
    );

    setEntityData({
      ...data,
      name: data?.name || '',
      address: {
        street: data?.address?.street || '',
        city: data?.address?.city || '',
        state: data?.address?.state || '',
        pincode: data?.address?.pincode || '',
        country: data?.address?.country || '',
        formattedAddress: data?.address?.formattedAddress || '',
      },
      contact_no: data?.contact_no || '',
      description: data?.description || '',
      email: data?.email || '',
      images: Array.isArray(data?.images) ? data.images : [],
      keyHighlights: unifiedHighlights,
    });

    setWifi({ ssid: data?.wifi?.ssid || '', password: '' });
    setHasWifiPassword(!!data?.wifi?.ssid);
    setNoImages(!(data?.images?.length > 0));
  }, [fetchedResData, isLoading, isEntityDetailsError, entityDetailsError]);

  const hasChanges = React.useMemo(() => {
    if (!fetchedResData?.data) return false;
    const data = fetchedResData.data;
    const initialEntity = {
      name: data?.name || '',
      address: {
        _id: data?.address?._id || (typeof data?.address === 'string' ? data?.address : undefined),
        street: data?.address?.street || '',
        city: data?.address?.city || '',
        state: data?.address?.state || '',
        pincode: data?.address?.pincode || '',
        country: data?.address?.country || '',
        formattedAddress: data?.address?.formattedAddress || '',
      },
      contact_no: data?.contact_no || '',
      email: data?.email || '',
      images: Array.isArray(data?.images) ? data.images : [],
      pricePerHour: data?.pricePerHour || '',
      description: data?.description || '',
      allowEventHosting: !!data?.allowEventHosting,
      // For keyHighlights we do a shallow comparison of lengths to keep it simple, or JSON stringify
    };

    const currentEntity = {
      name: entityData?.name || '',
      address: {
        _id: entityData?.address?._id || (typeof entityData?.address === 'string' ? entityData?.address : undefined),
        street: entityData?.address?.street || '',
        city: entityData?.address?.city || '',
        state: entityData?.address?.state || '',
        pincode: entityData?.address?.pincode || '',
        country: entityData?.address?.country || '',
        formattedAddress: entityData?.address?.formattedAddress || '',
      },
      contact_no: entityData?.contact_no || '',
      email: entityData?.email || '',
      images: Array.isArray(entityData?.images) ? entityData.images : [],
      pricePerHour: entityData?.pricePerHour || '',
      description: entityData?.description || '',
      allowEventHosting: !!entityData?.allowEventHosting,
    };
    
    const initialWifi = { ssid: data?.wifi?.ssid || '', password: '' };
    const currentWifi = wifi;
    
    const wifiChanged = JSON.stringify(initialWifi) !== JSON.stringify(currentWifi);
    const entityChanged = JSON.stringify(initialEntity) !== JSON.stringify(currentEntity);
    const highlightsChanged = JSON.stringify(data?.keyHighlights || []) !== JSON.stringify(entityData?.keyHighlights || []);

    return wifiChanged || entityChanged || highlightsChanged || isProfileImageUploading;
  }, [entityData, wifi, fetchedResData, isProfileImageUploading]);

  useEffect(() => {
    if (qrCodeRes?.data) setQrCodeDataUrl(qrCodeRes.data);
    if (isQrCodeError)
      toastService.apiError(qrCodeError, 'Failed to generate QR code.');
  }, [qrCodeRes, isQrCodeError, qrCodeError]);

  const handleUpdateKeyHighlight = (newHighlights) => {
    if (!Array.isArray(newHighlights)) return;

    const normalized = newHighlights.map((hl) => ({
      _id: hl._id || hl.id || '',
      id: hl._id || hl.id || '',
      name: hl.name || hl.label || '',
      label: hl.label || hl.name || '',
      icon: hl.icon || 'Star',
      color: hl.color || '#000000',
      isCustom: Boolean(hl.isCustom),
      image: hl.image || null,
      text: hl.text || '',
    }));

    setEntityData((prev) => ({ ...prev, keyHighlights: normalized }));
  };

  const handleDownloadQRCode = async () => {
    try {
      const blob = await downloadEntityQRCode(resId).unwrap();
      const reader = new FileReader();
      reader.readAsDataURL(blob);
      reader.onloadend = () => {
        const base64data = reader.result;
        downloadBase64File(
          base64data,
          `qr-code-${entityData?.name?.replace(/\s+/g, '-').toLowerCase() || 'entity'}.png`,
        );
        toastService.success('QR Code downloaded successfully');
      };
    } catch (err) {
      console.error('Download error:', err);
      toastService.apiError(err, 'Failed to download QR Code');
    }
  };

  const handleEditAddressClick = () => setIsEditingAddress(true);
  const handleAddressModalClose = () => setIsEditingAddress(false);
  const handleAddressModalSave = (updatedAddress) => {
    setEntityData((prev) => ({ ...prev, address: updatedAddress }));
    setIsEditingAddress(false);
  };

  const handleNoImages = (areNoImages) => setNoImages(areNoImages);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    setIsProfileImageUploading(true);
    setFileName(file.name);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result = await uploadFile(formData).unwrap();
      if (result?.data?.fileUrl) {
        toastService.success('Image uploaded successfully');
        setTimeout(() => setIsProfileImageUploading(false), 300);
        return {
          fileUrl: result.data.fileUrl,
          optimizedImageUrl: result.data.optimizedImageUrl,
        };
      }
    } catch (error) {
      setIsProfileImageUploading(false);
      toastService.apiError(error, 'Image upload failed');
    }
  };

  const togglePopup = () => setIsPopupVisible(!isPopupVisible);
  const handleNameChange = (e) => setEntityData({ ...entityData, name: e.target.value });
  const handleAddressChange = (e) =>
    setEntityData((prev) => ({
      ...prev,
      address: { ...prev.address, formattedAddress: e.target.value },
    }));
  const handleContactChange = (e) =>
    setEntityData({ ...entityData, contact_no: e.target.value, contactError: '' });
  const handlePricePerHourChange = (e) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setEntityData({ ...entityData, pricePerHour: value });
    }
  };
  const validatePhoneNumber = () => {
    setErrorVibrate(false);
    const formattedContact = entityData.contact_no ? String(entityData.contact_no).trim() : '';
    // Relaxed regex: optional '+' followed by 7 to 20 digits, spaces, dashes
    if (formattedContact && !/^\+?[\d\s\-\(\)]{7,20}$/.test(formattedContact)) {
      setEntityData((prev) => ({ ...prev, contactError: 'Please enter a valid contact number (10 digits or with country code).' }));
      return false;
    }
    setEntityData((prev) => ({ ...prev, contactError: '' }));
    return true;
  };
  const handleEmailChange = (e) =>
    setEntityData({ ...entityData, email: e.target.value, emailError: '' });
  const validateEmail = () => {
    setErrorVibrate(false);
    if (!/\S+@\S+\.\S+/.test(entityData.email)) {
      setEntityData((prev) => ({ ...prev, emailError: 'Please enter a valid email address' }));
    }
  };


  const validateWifi = () => {
    if (!wifi.ssid && !wifi.password) return true;
    if (!wifi.ssid) {
      toastService.error('WiFi name required if password added');
      return false;
    }
    if (!wifi.password && !hasWifiPassword) {
      toastService.error('WiFi password required if SSID added');
      return false;
    }
    if (wifi.password && wifi.password !== '••••••••' && wifi.password.length < 8) {
      toastService.error('WiFi password must be at least 8 characters');
      return false;
    }
    return true;
  };

  const handleNextClick = async (e) => {
    if (e) e.preventDefault();
    if (!entityData) {
      toastService.error('Entity data not available');
      return;
    }

    const missingFields = [];
    const errors = {};

    if (!entityData.name?.trim()) {
      missingFields.push('Entity Name');
      errors.name = 'Entity Name is required';
    }
    if (!entityData.email?.trim()) {
      missingFields.push('Email');
      errors.email = 'Email is required';
    }
    if (!entityData.address?.formattedAddress?.trim()) {
      missingFields.push('Address');
      errors.address = 'Address is required';
    }
    if (!entityData.contact_no?.trim()) {
      missingFields.push('Contact Number');
      errors.contactNo = 'Contact Number is required';
    }
    if (!entityData.images || entityData.images.length === 0) {
      missingFields.push('Images');
      errors.images = 'At least one image is required';
    }

    setFormErrors(errors);

    if (missingFields.length > 0) {
      toastService.error('Please fill in the required fields');
      const firstError = missingFields[0].toLowerCase().replace(' ', '');
      const elementId = firstError === 'entityname' ? 'entity_name' : firstError === 'contactnumber' ? 'contactNo' : firstError;
      const el = document.getElementById(elementId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    if (!validatePhoneNumber()) {
      toastService.error('Please enter a valid contact number (10 digits or with country code).');
      return;
    }
    if (entityData.pricePerHour !== undefined && entityData.pricePerHour !== '') {
      const price = parseFloat(entityData.pricePerHour);
      if (isNaN(price) || price < 0) {
        toastService.error('Please enter a valid price per hour');
        return;
      }
    }
    if (!validateWifi()) return;

    let finalContactNo = entityData.contact_no;
    if (entityData.contact_no) {
      const strippedContact = String(entityData.contact_no).replace(/[\s\-\(\)]/g, '');
      if (/^\d{10}$/.test(strippedContact)) {
        finalContactNo = '+91' + strippedContact;
      } else if (/^\d{11,15}$/.test(strippedContact)) {
        finalContactNo = '+' + strippedContact;
      } else {
        finalContactNo = strippedContact.startsWith('+') ? strippedContact : '+' + strippedContact;
      }
    }

    try {
      const keyHighlights = entityData.keyHighlights.map((h) => ({
        _id: h._id,
        name: h.name,
        label: h.label,
        icon: h.icon,
        color: h.color,
        isCustom: h.isCustom,
        image: h.image || null,
        text: h.text || '',
      }));
      const body = {
        name: entityData.name,
        description: entityData.description,
        address: entityData.address,
        contact_no: finalContactNo,
        images: entityData.images,
        keyHighlights,
        pricePerHour: entityData.pricePerHour ? parseFloat(entityData.pricePerHour) : 0,
        bankDetails: entityData.bankDetails,
        cashoutFrequency: entityData.cashoutFrequency || 'Manual',
        allowEventHosting: Boolean(entityData.allowEventHosting),
        ...(wifi.ssid || wifi.password ? { wifi } : {}),
      };
      await updateEntityDetails({ entityID: resId, body }).unwrap();
      toastService.success('Profile updated successfully');
      setWifi((prev) => ({ ssid: prev.ssid, password: '' }));
      setHasWifiPassword(true);
      await refetch();
      if (authUser?.isNewUser) navigate('/entity-manager/table-management');
    } catch (error) {
      toastService.apiError(error, 'Error updating profile');
      console.error('Error updating profile:', error);
    }
  };



  useEffect(() => {
    document.body.classList.add('has-action-bar');
    return () => document.body.classList.remove('has-action-bar');
  }, []);

  const calculateProgress = () => {
    let score = 0;
    if (entityData?.name?.trim()) score += 20;
    if (entityData?.email?.trim()) score += 20;
    if (entityData?.address?.formattedAddress?.trim()) score += 20;
    if (entityData?.contact_no?.trim()) score += 20;
    if (entityData?.images && entityData.images.length > 0) score += 20;
    return score;
  };

  const progress = calculateProgress();

  const handleGenerateQrCode = () => {
    if (!resId) {
      toastService.error('Entity ID not available.');
      return;
    }
    setShowQrCodeModal(true);
  };

  let images = entityData?.images || [];

  if (isLoading || !entityData) return <Loading />;

  return (
    <>
      <DashboardHeader title="Profile" backPath="/entity-manager" />
      
      {authUser?.isNewUser ? (
        <div className="mx-2 xl:mx-4 mt-4 p-4 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-3">
          <span className="text-amber-600 text-xl flex-shrink-0">⚠️</span>
          <div>
            <p className="text-amber-800 font-semibold text-sm">Complete Your Profile</p>
            <p className="text-amber-700 text-xs mt-1">
              Fill in all required fields and save to unlock all features.
            </p>
          </div>
        </div>
      ) : entityData?.onboardingPayment?.status !== 'completed' &&
        entityData?.onboardingPayment?.status !== 'waived' &&
        !entityData?.activeSubscription &&
        entityData?.subscriptionStatus !== 'active' ? (
        <div className="mx-2 xl:mx-4 mt-4 p-4 bg-teal-50 border border-teal-500 rounded-lg shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-center gap-3">
            <Icon name="CreditCard" className="w-6 h-6 text-teal-600" />
            <div>
              <p className="text-teal-900 font-bold text-sm md:text-base">
                Your profile is almost ready! Please pay the onboarding fee to go live.
              </p>
              <p className="text-teal-700 text-xs md:text-sm mt-0.5">
                Complete the onboarding process to start hosting remote workers.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/entity-manager/subscriptions')}
            className="w-full md:w-auto px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-full shadow-md transition-all text-sm whitespace-nowrap"
          >
            Pay Now
          </button>
        </div>
      ) : null}
      <div className="flex items-center justify-center min-h-screen p-2 md:px-4 md:py-4 pb-40 md:pb-28">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full transform transition-transform duration-300 relative">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gray-100 overflow-hidden" title={`Profile ${progress}% Complete`}>
            <div className="h-full bg-[#0d9488] transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
          </div>
          <div className="p-4 md:p-6 md:mt-0 mt-2">
            {noImages && <ProfileImageBg togglePopup={togglePopup} />}
            {!noImages && (
              <div className="md:h-[306px] h-[200px]">
                <ProfileImageSlider images={images} togglePopup={togglePopup} />
              </div>
            )}
            <form onSubmit={handleNextClick} autoComplete="off" noValidate>
              <div className="grid md:grid-cols-2 grid-cols-1 gap-8 my-10">
                {/* Basic Details Card */}
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 shadow-sm space-y-5">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-2">Basic Details</h3>
                  <div>
                    <label className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-1">Entity Name <RequiredLabel /></label>
                    <div className="relative">
                      <input
                        type="text"
                        id="entity_name"
                        name="entity_name"
                        value={entityData.name || ''}
                        onChange={(e) => {
                          handleNameChange(e);
                          if (formErrors.name) setFormErrors(prev => ({ ...prev, name: '' }));
                        }}
                        required
                        className={`mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] pr-10 ${formErrors.name ? 'border-red-500 bg-red-50' : entityData?.name?.trim() ? 'border-green-200' : ''}`}
                      />
                      {entityData?.name?.trim() && !formErrors.name && (
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none mt-1">
                          <Icon name="CheckCircle" className="w-5 h-5 text-green-500" />
                        </div>
                      )}
                    </div>
                    {formErrors.name && <p className="text-red-500 text-sm font-semibold mt-1">{formErrors.name}</p>}
                  </div>
                  <div>
                    <label className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-1">Email <RequiredLabel /></label>
                    <div className="relative">
                      <input
                        type="text"
                        id="email"
                        name="email"
                        disabled
                        value={entityData.email || ''}
                        onChange={(e) => {
                          handleEmailChange(e);
                          if (formErrors.email) setFormErrors(prev => ({ ...prev, email: '' }));
                        }}
                        onBlur={validateEmail}
                        required
                        className={`mt-1 block w-full p-2.5 md:p-3 text-sm md:text-base border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)] pr-10 bg-gray-50 ${formErrors.email ? 'border-red-500 bg-red-50' : ''}`}
                      />
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 mt-1">
                        <span className="flex items-center gap-1 bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full mr-1">
                          <Icon name="ShieldCheck" className="w-3 h-3" /> Verified
                        </span>
                      </div>
                    </div>
                    {(entityData.emailError || formErrors.email) && (
                      <p
                        className={`text-red-500 text-sm font-semibold mt-1 ${errorVibrate ? 'animate-vibrate' : ''}`}
                      >
                        {entityData.emailError || formErrors.email}
                      </p>
                    )}
                  </div>
                  
                  <div>
                    <label className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-1">Description</label>
                    <textarea
                      id="entity_description"
                      name="entity_description"
                      value={entityData.description || ''}
                      onChange={(e) => setEntityData({ ...entityData, description: e.target.value })}
                      placeholder="Enter a brief description of your restaurant/workspace"
                      rows="3"
                      className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                  </div>
                </div>
                {/* Contact & Location Card */}
                <div className="bg-gray-50 border border-gray-100 rounded-xl p-5 space-y-5 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-800 mb-2 border-b pb-2">Contact & Location</h3>
                  <div id="address">
                    <label className="text-xs md:text-sm font-medium text-gray-600 flex items-center gap-1 mb-1">Address <RequiredLabel /></label>
                    <div className="flex items-center space-x-2 relative">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          name="formattedAddress"
                          value={entityData.address.formattedAddress || ''}
                          readOnly
                          className={`mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md shadow-md bg-gray-50 focus:outline-none pr-10 ${formErrors.address ? 'border-red-500 bg-red-50' : entityData?.address?.formattedAddress?.trim() ? 'border-green-200' : ''}`}
                        />
                        {entityData?.address?.formattedAddress?.trim() && !formErrors.address && (
                          <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none mt-1">
                            <Icon name="CheckCircle" className="w-5 h-5 text-green-500" />
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          handleEditAddressClick();
                          if (formErrors.address) setFormErrors(prev => ({ ...prev, address: '' }));
                        }}
                        className="mt-1 px-4 py-2.5 md:py-3 bg-[#0d9488] text-white font-bold rounded-md shadow-md text-xs md:text-sm"
                      >
                        Edit
                      </button>
                    </div>
                    {formErrors.address && <p className="text-red-500 text-sm font-semibold mt-1">{formErrors.address}</p>}
                  </div>
                  {entityData.pricePerHour != 150 && (
                    <div>
                      <label className="text-xs md:text-sm font-medium text-gray-600">
                        Price Per Hour (₹){' '}
                        <span className="text-xs text-gray-600 ml-1">(optional)</span>
                      </label>
                      <input
                        type="text"
                        name="pricePerHour"
                        value={entityData.pricePerHour ?? ''}
                        onChange={handlePricePerHourChange}
                        placeholder="e.g., 250.00"
                        className="mt-1 block w-full p-2.5 md:p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                      />
                    </div>
                  )}
                  <div className="w-full relative" id="contactNo">
                    <label className="text-xs md:text-sm font-medium text-gray-600 mb-1 flex items-center gap-1">
                      Contact No. <RequiredLabel />
                    </label>
                    <div className={`relative ${formErrors.contactNo ? 'border border-red-500 rounded-md bg-red-50' : entityData?.contact_no ? 'ring-1 ring-green-200 rounded-md' : ''}`}>
                      <CountryPhoneInput
                        value={entityData.contact_no || ''}
                        onChange={(value) => {
                          handleContactChange({ target: { value } });
                          if (formErrors.contactNo) setFormErrors(prev => ({ ...prev, contactNo: '' }));
                        }}
                        onBlur={validatePhoneNumber}
                        className="mt-1"
                      />
                      {entityData?.contact_no && !formErrors.contactNo && !entityData.contactError && (
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none mt-1">
                          <Icon name="CheckCircle" className="w-5 h-5 text-green-500 z-10" />
                        </div>
                      )}
                    </div>
                    {(entityData.contactError || formErrors.contactNo) && (
                      <p
                        className={`text-red-500 text-sm font-semibold mt-1 ${errorVibrate ? 'animate-vibrate' : ''}`}
                      >
                        {entityData.contactError || formErrors.contactNo}
                      </p>
                    )}
                  </div>
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={handleGenerateQrCode}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 md:py-3 px-4 rounded-md flex items-center justify-center transition-colors text-xs md:text-sm"
                    >
                      <Icon name="CameraWhite" className="mr-2 w-5 h-5 md:w-5 md:h-5" /> Generate QR Code
                    </button>
                  </div>
                </div>

                {/* Bank Details Section */}
                <div className="mt-0 md:mt-6 md:col-span-2 grid md:grid-cols-2 grid-cols-1 gap-8 items-start">
                  <div className="mb-8">
                    <h3 className="text-md md:text-xl font-semibold text-gray-800 mb-4">Bank Details</h3>
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-6 bg-gray-50 p-4 md:p-6 rounded-lg border border-gray-200">
                      <div>
                        <label className="text-xs md:text-sm font-medium text-gray-600">Account Number</label>
                        <input
                          type="text"
                          value={entityData.bankDetails?.accountNumber || ''}
                          onChange={(e) => {
                            const val = e.target.value.replace(/[^0-9]/g, '');
                            setEntityData({
                              ...entityData,
                              bankDetails: {
                                ...entityData.bankDetails,
                                accountNumber: val,
                              },
                            });
                          }}
                          onKeyDown={(e) => {
                            // Allow navigation keys, backspace, delete, tab, etc.
                            if (
                              [
                                'Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 
                                'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
                              ].includes(e.key) ||
                              // Allow Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
                              (e.ctrlKey || e.metaKey)
                            ) {
                              return;
                            }
                            // Block any non-digit character
                            if (!/^[0-9]$/.test(e.key)) {
                              e.preventDefault();
                            }
                          }}
                          placeholder="Enter Account Number"
                          className="mt-1 block w-full p-2.5 md:p-3 text-sm md:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>

                      <div>
                        <label className="text-xs md:text-sm font-medium text-gray-600">IFSC Code</label>
                        <input
                          type="text"
                          value={entityData.bankDetails?.ifsc || ''}
                          onChange={(e) => {
                            let val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11);
                            let filtered = '';
                            for (let i = 0; i < val.length; i++) {
                              if (i < 4) {
                                if (/[A-Z]/.test(val[i])) filtered += val[i];
                              } else {
                                if (/[0-9]/.test(val[i])) filtered += val[i];
                              }
                            }
                            setEntityData({
                              ...entityData,
                              bankDetails: { ...entityData.bankDetails, ifsc: filtered },
                            });
                          }}
                          placeholder="Enter IFSC Code"
                          className="mt-1 block w-full p-2.5 md:p-3 text-sm md:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="text-xs md:text-sm font-medium text-gray-600">Beneficiary Name</label>
                        <input
                          type="text"
                          value={entityData.bankDetails?.beneficiaryName || ''}
                          onChange={(e) =>
                            setEntityData({
                              ...entityData,
                              bankDetails: {
                                ...entityData.bankDetails,
                                beneficiaryName: e.target.value,
                              },
                            })
                          }
                          placeholder="Enter Beneficiary Name"
                          className="mt-1 block w-full p-2.5 md:p-3 text-sm md:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>

                      <div>
                        <label className="text-xs md:text-sm font-medium text-gray-600">Cashout Frequency</label>
                        <Select
                          variant="modern"
                          value={entityData.cashoutFrequency || 'Manual'}
                          onValueChange={(val) =>
                            setEntityData({
                              ...entityData,
                              cashoutFrequency: val,
                            })
                          }
                        >
                          <SelectTrigger className="mt-1 w-full px-3 py-2 text-sm border border-gray-100 rounded-md focus:ring-2 focus:ring-[var(--focus-color)] bg-white text-gray-800">
                            <SelectValue placeholder="Select Frequency" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem className="text-sm md:text-base" value="Manual">Manual</SelectItem>
                            <SelectItem className="text-sm md:text-base" value="Weekly">Weekly</SelectItem>
                            <SelectItem className="text-sm md:text-base" value="Biweekly">Bi-weekly</SelectItem>
                            <SelectItem className="text-sm md:text-base" value="Monthly">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                          <Icon name="Info" className="w-4 h-4" />
                          How often you can request cashouts.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg md:text-xl font-semibold text-gray-800 mb-4">WiFi Details</h3>
                      <div className="grid md:grid-cols-2 grid-cols-1 gap-6 bg-gray-50 p-4 md:p-6 rounded-lg border">
                        <div>
                          <label className="text-xs md:text-sm font-medium text-gray-600">WiFi Name (SSID)</label>
                          <input
                            type="text"
                            value={wifi.ssid}
                            autoComplete="off"
                            name="wifi-ssid"
                            onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
                            placeholder="Enter WiFi Name"
                            className="mt-1 block w-full text-sm md:text-base p-2.5 md:p-3 border rounded-md shadow-sm"
                          />
                        </div>

                        <div>
                          <label className="text-xs md:text-sm font-medium text-gray-600">WiFi Password</label>
                          <div className="relative">
                            <input
                              type={showPassword ? 'text' : 'password'}
                              value={
                                wifi.password !== ''
                                  ? wifi.password
                                  : hasWifiPassword
                                    ? '••••••••'
                                    : ''
                              }
                              autoComplete="new-password"
                              name="wifi-password"
                              onChange={(e) => {
                                setWifi({ ...wifi, password: e.target.value });
                                setHasWifiPassword(false);
                              }}
                              placeholder="Enter WiFi Password"
                              className="mt-1 block text-sm md:text-base w-full p-2.5 md:p-3 pr-12 border rounded-md shadow-sm"
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-1/2 -translate-y-1/2"
                            >
                              {showPassword ? (
                                <Icon name="EyeHidden" className="h-10 w-10" />
                              ) : (
                                <Icon name="EyeVisible" className="h-10 w-10" />
                              )}
                            </button>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">Minimum 8 characters required</p>
                          <p className="text-xs text-gray-600 mt-1">
                            Password is saved securely and cannot be viewed again. You can reset it anytime.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* ✅ FIXED: Event Hosting toggle — mobile responsive */}
                    <div>
                      <div className="rounded-xl border border-gray-200 bg-white px-5 py-4 shadow-sm overflow-hidden">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <h3 className="text-base font-semibold text-gray-900">Event Hosting</h3>
                            <p className="mt-1 text-sm text-gray-500">
                              Let users request to host events at your venue. You'll still approve
                              every request.
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              setEntityData((prev) => ({
                                ...prev,
                                allowEventHosting: !prev.allowEventHosting,
                              }))
                            }
                            className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full transition-all duration-300 mt-1 ${
                              entityData?.allowEventHosting ? 'bg-teal-600' : 'bg-gray-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-all duration-300 ${
                                entityData?.allowEventHosting ? 'translate-x-5' : 'translate-x-1'
                              }`}
                            />
                          </button>
                        </div>

                        <div className="mt-4 text-xs">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 ${
                              entityData?.allowEventHosting
                                ? 'bg-green-50 text-green-700'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                entityData?.allowEventHosting ? 'bg-green-500' : 'bg-gray-400'
                              }`}
                            />
                            {entityData?.allowEventHosting ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Highlights */}
              <div className="mt-0 md:mt-6">
                <KeyHighlights
                  entityId={resId}
                  keyHighlights={entityData?.keyHighlights || []}
                  onUpdate={handleUpdateKeyHighlight}
                />
              </div>

              {/* Active Onboarding Plan */}
              {entityData?.onboardingPayment?.status === 'completed' && (
                <div className="mt-0 md:mt-6">
                  <div className="bg-gradient-to-r from-teal-50 to-white border border-teal-100 rounded-xl p-5 shadow-sm">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h3 className="text-lg font-bold text-teal-900">
                            {entityData.onboardingPayment.isTrial ? 'Active Free Trial' : 'Active Onboarding Plan'}
                          </h3>
                          <span className="bg-teal-100 text-teal-800 text-xs font-bold px-2 py-0.5 rounded-full uppercase">
                            {entityData.onboardingPayment.plan || 'N/A'}
                          </span>
                          {entityData.onboardingPayment.isTrial && (
                            <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2 py-0.5 rounded-full uppercase">
                              Trial
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-teal-700">
                          Started:{' '}
                          {entityData.onboardingPayment.subscriptionStartDate
                            ? new Date(entityData.onboardingPayment.subscriptionStartDate).toLocaleDateString('en-GB')
                            : entityData.onboardingPayment.paidAt
                              ? new Date(entityData.onboardingPayment.paidAt).toLocaleDateString('en-GB')
                              : 'N/A'}
                        </p>
                        <p className="text-sm text-teal-700">
                          {entityData.onboardingPayment.isTrial ? 'Trial ends' : 'Expires on'}:{' '}
                          {entityData.onboardingPayment.subscriptionExpiryDate
                            ? new Date(entityData.onboardingPayment.subscriptionExpiryDate).toLocaleDateString('en-GB')
                            : 'N/A'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/entity-manager/subscriptions')}
                        className="px-5 py-2 bg-teal-600 text-white text-sm font-bold rounded-lg hover:bg-teal-700 transition-colors shadow-sm whitespace-nowrap"
                      >
                        Change / Upgrade Plan
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Operating Hours Link Card */}
              <div className="mt-0 md:mt-6">
                <Link
                  to="/entity-manager/operating-hours"
                  className="block bg-gradient-to-r from-[#0d9488]/5 to-transparent border border-[#0d9488]/20 rounded-xl p-5 hover:border-[#0d9488]/40 hover:shadow-md transition-all duration-300 group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#0d9488]/10 flex items-center justify-center">
                        <svg className="w-5 h-5 text-[#0d9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">Operating Hours</h3>
                        <p className="text-xs text-slate-400">Manage your weekly schedule and availability</p>
                      </div>
                    </div>
                    <svg className="w-5 h-5 text-slate-400 group-hover:text-[#0d9488] group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </Link>
              </div>

              {/* We removed the inline Save And Next button below, it's now in the sticky bar */}
            </form>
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
            {authUser?.isNewUser ? (
              <SaveAndNextButton label="Save and Next" type="submit" onClick={handleNextClick} disabled={isUploading} />
            ) : (
              <SaveAndNextButton label="Save" type="submit" onClick={handleNextClick} disabled={isUploading || !hasChanges} className={!hasChanges ? "opacity-50 cursor-not-allowed" : ""} />
            )}
          </div>
        </div>



        {/* QR Code Modal */}
        {showQrCodeModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 px-6 md:px-0">
            <div className="bg-white p-8 rounded-lg shadow-xl relative">
              <button
                onClick={() => setShowQrCodeModal(false)}
                className="absolute top-2 right-2 text-gray-600 text-2xl"
              >
                ✕
              </button>
              <h2 className="text-2xl font-bold mb-4 text-center">Scan to Pay</h2>
              {isQrCodeLoading ? (
                <Loading />
              ) : qrCodeDataUrl ? (
                <>
                  <img
                    src={qrCodeDataUrl}
                    alt="QR Code"
                    className="w-64 h-64 mx-auto"
                    width={256}
                    height={256}
                  />
                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={handleDownloadQRCode}
                      disabled={isDownloadingQR}
                      className="bg-[#0d9488] text-white font-bold py-2 px-6 rounded-md flex items-center justify-center"
                    >
                      <Icon name="Download" className="mr-2 w-10 h-10" />
                      {isDownloadingQR ? 'Downloading...' : 'Download QR Code'}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-red-500 text-center">Failed to load QR Code.</p>
              )}
            </div>
          </div>
        )}

        <EditImagesOverlay
          isOpen={isPopupVisible}
          images={images}
          togglePopup={togglePopup}
          handleFileUpload={handleFileUpload}
          fileName={fileName}
          handleNoImages={handleNoImages}
          entityId={resId}
          entityData={entityData}
          setEntityData={setEntityData}
          isProfileImageUploading={isProfileImageUploading}
        />

        {isEditingAddress && (
          <AddressEditModal
            isOpen={isEditingAddress}
            onClose={handleAddressModalClose}
            onSave={handleAddressModalSave}
            initialAddress={entityData.address}
          />
        )}
      </div>
    </>
  );
};

export default Profile;