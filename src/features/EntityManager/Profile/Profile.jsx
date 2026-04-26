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
import { useNavigate } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';
import CountryPhoneInput from '@/components/common/CountryPhoneInput';

const defaultWeeklyAvailability = {
  Monday: { open: '09:00', close: '18:00', status: 'Open' },
  Tuesday: { open: '09:00', close: '18:00', status: 'Open' },
  Wednesday: { open: '09:00', close: '18:00', status: 'Open' },
  Thursday: { open: '09:00', close: '18:00', status: 'Open' },
  Friday: { open: '09:00', close: '18:00', status: 'Open' },
  Saturday: { open: '09:00', close: '18:00', status: 'Closed' },
  Sunday: { open: '09:00', close: '18:00', status: 'Closed' },
};

const Profile = () => {
  const authUser = useSelector((store) => store.auth.user);
  const [entityData, setEntityData] = useState(null);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [updateEntityDetails] = useUpdateEntityDetailsMutation();
  const [uploadFile, { isLoading: isUploading }] = useUploadFileMutation();
  const [downloadEntityQRCode, { isLoading: isDownloadingQR }] = useDownloadEntityQRCodeMutation();
  const [noImages, setNoImages] = useState(true);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [fileName, setFileName] = useState('');
  const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [showQrCodeModal, setShowQrCodeModal] = useState(false);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState('');
  const [isProfileImageUploading, setIsProfileImageUploading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [wifi, setWifi] = useState({ ssid: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [hasWifiPassword, setHasWifiPassword] = useState(false);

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

  const [weeklyAvailability, setWeeklyAvailability] = useState(defaultWeeklyAvailability);

  useEffect(() => {
    if (isLoading || isEntityDetailsError) {
      if (isEntityDetailsError) console.error('Error fetching entity details:', entityDetailsError);
      return;
    }
    if (!fetchedResData) return;

    const responseData = fetchedResData.data || fetchedResData;
    const data = responseData?.data || responseData || {};

    setWeeklyAvailability({
      ...defaultWeeklyAvailability,
      ...(responseData.weeklyAvailability || {}),
    });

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
      email: data?.email || '',
      images: Array.isArray(data?.images) ? data.images : [],
      keyHighlights: unifiedHighlights,
    });

    setWifi({ ssid: data?.wifi?.ssid || '', password: '' });
    setHasWifiPassword(!!data?.wifi?.ssid);
    setNoImages(!(data?.images?.length > 0));
  }, [fetchedResData, isLoading, isEntityDetailsError, entityDetailsError]);

  useEffect(() => {
    if (qrCodeRes?.data) setQrCodeDataUrl(qrCodeRes.data);
    if (isQrCodeError)
      toastService.error(qrCodeError?.data?.message || 'Failed to generate QR code.');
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
      toastService.error('Failed to download QR Code');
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
      toastService.error('Image upload failed');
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
  const handleAvailabilityChange = (day, field, value) =>
    setWeeklyAvailability((prev) => ({ ...prev, [day]: { ...prev[day], [field]: value } }));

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
        weeklyAvailability,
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
      toastService.error('Error updating profile');
      console.error('Error updating profile:', error);
    }
  };

  const handleSaveAvailability = async () => {
    try {
      for (const [day, schedule] of Object.entries(weeklyAvailability)) {
        if (schedule.status === 'Open' && schedule.open === '00:00' && schedule.close === '00:00') {
          toastService.error(`Invalid hours for ${day}.`);
          return;
        }
      }
      await updateEntityDetails({
        entityID: resId,
        body: { ...entityData, weeklyAvailability },
      }).unwrap();
      setEntityData((prev) => ({ ...prev, weeklyAvailability }));
      toastService.success('Availability settings saved successfully');
      setIsAvailabilityModalOpen(false);
      refetch();
    } catch (error) {
      toastService.error('Error saving availability');
    }
  };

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
      {authUser?.isNewUser && (
        <div className="mx-2 xl:mx-4 mt-2 p-4 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-3">
          <span className="text-amber-600 text-xl flex-shrink-0">⚠️</span>
          <div>
            <p className="text-amber-800 font-semibold text-sm">Complete Your Profile</p>
            <p className="text-amber-700 text-xs mt-1">
              Fill in all required fields and save to unlock all features.
            </p>
          </div>
        </div>
      )}
      <div className="flex items-center justify-center min-h-screen p-2 md:px-4 md:py-4">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full transform transition-transform duration-300">
          <div className="p-4 md:p-6 md:mt-0 mt-2">
            {noImages && <ProfileImageBg togglePopup={togglePopup} />}
            {!noImages && (
              <div className="md:h-[306px] h-[200px]">
                <ProfileImageSlider images={images} togglePopup={togglePopup} />
              </div>
            )}
            <form onSubmit={handleNextClick} autoComplete="off">
              <div className="grid md:grid-cols-2 grid-cols-1 gap-8 my-10">
                <div className="space-y-5">
                  <div>
                    <label className="text-xs md:text-sm font-medium text-gray-600">Entity Name</label>
                    <RequiredLabel />
                    <input
                      type="text"
                      name="entity_name"
                      value={entityData.name || ''}
                      onChange={handleNameChange}
                      required
                      className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                  </div>
                  <div>
                    <label className="text-xs md:text-sm font-medium text-gray-600">Email</label>
                    <RequiredLabel />
                    <input
                      type="text"
                      name="email"
                      disabled
                      value={entityData.email || ''}
                      onChange={handleEmailChange}
                      onBlur={validateEmail}
                      required
                      className="mt-1 block w-full p-2.5 md:p-3 text-sm md:text-base border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                    {entityData.emailError && (
                      <p
                        className={`text-red-500 text-sm font-semibold mt-1 ${errorVibrate ? 'animate-vibrate' : ''}`}
                      >
                        {entityData.emailError}
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-5">
                  <div>
                    <label className="text-xs md:text-sm font-medium text-gray-600">Address</label>
                    <RequiredLabel />
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        name="formattedAddress"
                        value={entityData.address.formattedAddress || ''}
                        readOnly
                        className="mt-1 block w-full p-2.5 text-sm md:text-base md:p-3 border rounded-md shadow-md bg-gray-50 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleEditAddressClick}
                        className="mt-1 px-4 py-2.5 md:py-3 bg-[#0d9488] text-white font-bold rounded-md shadow-md text-xs md:text-sm"
                      >
                        Edit
                      </button>
                    </div>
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
                  <div className="w-full">
                    <label className="text-xs md:text-sm font-medium text-gray-600 mb-1 flex items-center gap-1">
                      Contact No. <RequiredLabel />
                    </label>
                    <CountryPhoneInput
                      value={entityData.contact_no || ''}
                      onChange={(value) => handleContactChange({ target: { value } })}
                      onBlur={validatePhoneNumber}
                      className="mt-1"
                    />
                    {entityData.contactError && (
                      <p
                        className={`text-red-500 text-sm font-semibold mt-1 ${errorVibrate ? 'animate-vibrate' : ''}`}
                      >
                        {entityData.contactError}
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
                          onChange={(e) =>
                            setEntityData({
                              ...entityData,
                              bankDetails: {
                                ...entityData.bankDetails,
                                accountNumber: e.target.value,
                              },
                            })
                          }
                          placeholder="Enter Account Number"
                          className="mt-1 block w-full p-2.5 md:p-3 text-sm md:text-base border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>

                      <div>
                        <label className="text-xs md:text-sm font-medium text-gray-600">IFSC Code</label>
                        <input
                          type="text"
                          value={entityData.bankDetails?.ifsc || ''}
                          onChange={(e) =>
                            setEntityData({
                              ...entityData,
                              bankDetails: { ...entityData.bankDetails, ifsc: e.target.value },
                            })
                          }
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

              {/* Weekly Availability */}
              <div className="mt-0 md:mt-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray-600">Weekly Availability</label>
                  <button
                    type="button"
                    onClick={() => setIsAvailabilityModalOpen(true)}
                    className="text-sm font-medium"
                  >
                    Edit Availability
                  </button>
                </div>
                <div className="bg-gray-50 p-4 md:p-6 rounded-lg shadow-inner">
                  {Object.keys(weeklyAvailability).map((day) => (
                    <div key={day} className="flex items-center space-x-3 mb-2">
                      <span className="font-medium w-28">{day}:</span>
                      {weeklyAvailability[day].status === 'Closed' ? (
                        <span className="bg-red-100 text-red-500 px-3 py-1 rounded-full text-xs md:text-sm">
                          Closed
                        </span>
                      ) : (
                        <span className="bg-[#ccfbf1] text-[#0d9488] px-3 py-1 rounded-full text-xs md:text-sm">
                          {weeklyAvailability[day].open} - {weeklyAvailability[day].close}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="md:pb-32 pb-5 lg:pb-8 flex justify-center">
                {authUser?.isNewUser ? (
                  <SaveAndNextButton label="Save and Next" type="submit" disabled={isUploading} />
                ) : (
                  <SaveAndNextButton label="Save" type="submit" disabled={isUploading} />
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Availability Modal */}
        {isAvailabilityModalOpen && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm px-3 flex justify-center items-center z-50">
            <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl p-6 relative max-h-[90vh] overflow-y-auto border-t-4 border-primary">
              <h2 className="text-lg md:text-xl font-bold mb-6 text-[#0d9488] text-center">
                Set Weekly Availability
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.keys(weeklyAvailability).map((day) => (
                  <div key={day} className="bg-gray-50 border border-gray-100 p-5 rounded-lg shadow-sm">
                    <h3 className="font-semibold mb-3 text-[#0d9488]">{day}</h3>
                    <div className="flex space-x-4 mb-3">
                      <div>
                        <label className="text-sm text-gray-600">Opening</label>
                        <input
                          type="time"
                          value={weeklyAvailability[day].open}
                          onChange={(e) => handleAvailabilityChange(day, 'open', e.target.value)}
                          className="mt-1 block w-full p-2 border rounded-md shadow"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">Closing</label>
                        <input
                          type="time"
                          value={weeklyAvailability[day].close}
                          onChange={(e) => handleAvailabilityChange(day, 'close', e.target.value)}
                          className="mt-1 block w-full p-2 border rounded-md shadow"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm text-gray-600">Status</label>
                      <Select
                        variant="modern"
                        value={weeklyAvailability[day].status}
                        onValueChange={(value) => handleAvailabilityChange(day, 'status', value)}
                      >
                        <SelectTrigger className="mt-1">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Open">Open</SelectItem>
                          <SelectItem value="Closed">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex justify-end mt-8 space-x-4 pb-8 lg:pb-0">
                <button
                  onClick={() => setIsAvailabilityModalOpen(false)}
                  className="px-5 py-1 lg:py-2 rounded-lg bg-gray-50 text-gray-600 hover:bg-gray-50 border transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAvailability}
                  className="px-6 py-1 lg:py-2 rounded-lg bg-[#0d9488] text-white md:font-semibold shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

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