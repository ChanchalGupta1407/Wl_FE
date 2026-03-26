import React, { useState, useEffect } from 'react';
import ProfileImageSlider from './ProfileImageSlider';
import EditImagesOverlay from './EditImagesOverlay';
import ProfileImageBg from './ProfileImageBg';
import { useDispatch, useSelector } from 'react-redux';
import {
  useGetEntityProfileQuery,
  useUpdateEntityDetailsMutation,
  useGenerateEntityQRCodeQuery,
  useDownloadEntityQRCodeMutation, // Import the new hook
} from '@/store/services/entityManagerApi';
import { useUploadFileMutation } from '@/store/services/api';
import { RequiredLabel, downloadBase64File } from '../../../../src/utils/helperFunctions';
import Loading from '../../../components/Loading';
import SaveAndNextButton from '../../../components/SaveAndNextButton';
import DashboardHeader from '../../../components/DashboardHeader';
import KeyHighlights from '../../EntityManager/Profile/KeyHighlight';
import Icon from '../../../components/Icon/Icon';
import toastService from '../../../utils/toastService';
import AddressEditModal from './AddressEditModal'; // Import AddressEditModal
import { useNavigate } from 'react-router-dom';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

// Default Weekly Availability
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
  const [showQrCodeModal, setShowQrCodeModal] = useState(false); // New state for QR code modal
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState(''); // New state for QR code data URL
  const [isProfileImageUploading, setIsProfileImageUploading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [wifi, setWifi] = useState({
    ssid: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [hasWifiPassword, setHasWifiPassword] = useState(false);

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

  const handleEditAddressClick = () => {
    setIsEditingAddress(true);
  };

  const handleAddressModalClose = () => {
    setIsEditingAddress(false);
  };

  const handleAddressModalSave = (updatedAddress) => {
    setEntityData((prevEntityData) => ({
      ...prevEntityData,
      address: updatedAddress,
    }));
    setIsEditingAddress(false);
    // For now, we'll rely on the main form submission (handleNextClick)
  };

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
    refetch: refetchQrCode,
  } = useGenerateEntityQRCodeQuery(resId, { skip: !resId || !showQrCodeModal }); // Only fetch when modal is open

  const [weeklyAvailability, setWeeklyAvailability] = useState(defaultWeeklyAvailability);

  useEffect(() => {
    if (isLoading || isEntityDetailsError) {
      if (isEntityDetailsError) console.error('Error fetching entity details:', entityDetailsError);
      return;
    }

    if (!fetchedResData) return;

    const responseData = fetchedResData.data || fetchedResData;
    const data = responseData?.data || responseData || {};

    // Merge weekly availability with defaults
    setWeeklyAvailability({
      ...defaultWeeklyAvailability,
      ...(responseData.weeklyAvailability || {}),
    });

    // Normalize keyHighlights
    const unifiedHighlights = (Array.isArray(data.keyHighlights) ? data.keyHighlights : []).map(
      (h) => ({
        _id: h?._id || '',
        id: h?._id || '',
        name: h?.name || h?.label || '',
        label: h?.label || h?.name || '',
        icon: h?.icon || '',
        color: h?.color || '',
        isCustom: Boolean(h?.isCustom),
        image: h?.image || null,
        text: h?.text || '',
      }),
    );

    // Set entity data with defaults and unified highlights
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
      allowEventHosting: Boolean(data?.allowEventHosting),
    });

    setWifi({
      ssid: data?.wifi?.ssid || '',
      password: '',
    });

    setHasWifiPassword(!!data?.wifi?.ssid);

    setNoImages(!(data?.images?.length > 0));
  }, [fetchedResData, isLoading, isEntityDetailsError, entityDetailsError]);

  useEffect(() => {
    if (qrCodeRes?.data) {
      setQrCodeDataUrl(qrCodeRes.data);
    }
    if (isQrCodeError) {
      toastService.error(qrCodeError?.data?.message || 'Failed to generate QR code.');
    }
  }, [qrCodeRes, isQrCodeError, qrCodeError]);

  const handleNoImages = (areNoImages) => {
    setNoImages(areNoImages);
  };
  // useEffect(() => {
  //   dispatch(addUserData(entityData));
  // }, [entityData]);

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

        setTimeout(() => {
          setIsProfileImageUploading(false);
        }, 300);

        return result.data.fileUrl;
      }
    } catch (error) {
      setIsProfileImageUploading(false);
      toastService.error('Image upload failed');
    }
  };

  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  const handleNameChange = (e) => {
    setEntityData({
      ...entityData,
      name: e.target.value,
    });
  };

  const handleAddressChange = (e) => {
    setEntityData((prevEntityData) => ({
      ...prevEntityData,
      address: {
        ...prevEntityData.address,
        formattedAddress: e.target.value,
      },
    }));
  };

  const handleContactChange = (e) => {
    setEntityData({
      ...entityData,
      contact_no: e.target.value,
      contactError: '',
    });
  };
  const handlePricePerHourChange = (e) => {
    const value = e.target.value;
    // Only allow numbers and one decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setEntityData({
        ...entityData,
        pricePerHour: value,
      });
    }
  };

  const validatePhoneNumber = () => {
    setErrorVibrate(false);
    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(entityData.contact_no)) {
      setEntityData((prevData) => ({
        ...prevData,
        contactError: 'Please enter a valid mobile number',
      }));
    }
  };

  const handleEmailChange = (e) => {
    setEntityData({
      ...entityData,
      email: e.target.value,
      emailError: '',
    });
  };

  const validateEmail = () => {
    setErrorVibrate(false);
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(entityData.email)) {
      setEntityData((prevData) => ({
        ...prevData,
        emailError: 'Please enter a valid email address',
      }));
    }
  };

  // Weekly Availability Handler
  const handleAvailabilityChange = (day, field, value) => {
    setWeeklyAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleUpdateKeyHighlight = async (newHighlights, closePopup) => {
    try {
      // Prepare the update payload
      const updatePayload = {
        entityID: resId,
        body: {
          keyHighlights: newHighlights.map((hl) => ({
            _id: hl._id,
            name: hl.name || hl.label,
            label: hl.label || hl.name,
            icon: hl.icon || 'Star',
            color: hl.color || '#000000',
            isCustom: Boolean(hl.isCustom),
            image: hl.image || null,
            text: hl.text || '',
          })),
        },
      };

      // Update local state immediately for better UX
      setEntityData((prev) => ({
        ...prev,
        keyHighlights: updatePayload.body.keyHighlights,
      }));

      // Send to backend
      const response = await updateEntityDetails(updatePayload).unwrap();

      // If the backend returns the updated highlights, use them
      if (response?.data?.keyHighlights) {
        setEntityData((prev) => ({
          ...prev,
          keyHighlights: response.data.keyHighlights,
        }));
      }

      toastService.success('Highlights updated successfully');

      // Close the popup if provided
      if (closePopup && typeof closePopup === 'function') {
        closePopup();
      }

      return response?.data?.keyHighlights || updatePayload.body.keyHighlights;
    } catch (error) {
      console.error('Error updating highlights:', error);
      toastService.error('Failed to update highlights');
      // Revert to server state on error
      await refetch();
      throw error;
    }
  };

  const validateWifi = () => {
    if (!wifi.ssid && !wifi.password) return true; // optional field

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

    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(entityData.contact_no)) {
      setEntityData((prevData) => ({
        ...prevData,
        contactError: 'Please enter a valid mobile number',
      }));
      toastService.error('Invalid contact number. Please enter 10 digits.');
      return;
    }

    // Validate pricePerHour if provided
    if (entityData.pricePerHour !== undefined && entityData.pricePerHour !== '') {
      const price = parseFloat(entityData.pricePerHour);
      if (isNaN(price) || price < 0) {
        toastService.error('Please enter a valid price per hour (must be a positive number)');
        return;
      }
    }
    if (!validateWifi()) return;

    try {
      // Prepare highlights in consistent format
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
        address: entityData.address, // Send the entire address object
        contact_no: entityData.contact_no,
        images: entityData.images,
        weeklyAvailability,
        keyHighlights: keyHighlights,
        pricePerHour: entityData.pricePerHour ? parseFloat(entityData.pricePerHour) : 0,
        bankDetails: entityData.bankDetails,
        cashoutFrequency: entityData.cashoutFrequency || 'Manual',
        allowEventHosting: Boolean(entityData.allowEventHosting),
        ...(wifi.ssid || wifi.password ? { wifi } : {}),
      };

      await updateEntityDetails({ entityID: resId, body }).unwrap();

      toastService.success('Profile updated successfully');

      setWifi((prev) => ({
        ssid: prev.ssid,
        password: '',
      }));
      setHasWifiPassword(true);

      await refetch();
      if (authUser?.isNewUser) {
        navigate('/entity-manager/table-management');
      }
    } catch (error) {
      toastService.error('Error updating profile');
      console.error('Error updating profile:', error);
    }
  };
  // Handle saving availability changes
  const handleSaveAvailability = async () => {
    try {
      // Validation: Check for 00:00 to 00:00 on Open days
      for (const [day, schedule] of Object.entries(weeklyAvailability)) {
        if (schedule.status === 'Open' && schedule.open === '00:00' && schedule.close === '00:00') {
          toastService.error(
            `Invalid hours for ${day}. Please use 00:00 - 23:59 for full day availability.`,
          );
          // Keep the modal open so they can fix it
          return;
        }
      }

      await updateEntityDetails({
        entityID: resId,
        body: {
          ...entityData,
          weeklyAvailability,
        },
      }).unwrap();

      setEntityData((prev) => ({
        ...prev,
        weeklyAvailability,
      }));

      toastService.success('Availability settings saved successfully');
      setIsAvailabilityModalOpen(false);

      refetch();
    } catch (error) {
      toastService.error('Error saving availability');
      console.error('Error saving availability:', error);
    }
  };

  const handleGenerateQrCode = () => {
    if (!resId) {
      toastService.error('Entity ID not available.');
      return;
    }
    setShowQrCodeModal(true); // This will trigger the RTK Query hook
  };

  let images = entityData?.images || [];

  if (isLoading || !entityData) {
    return <Loading />;
  }

  return (
    <>
      <DashboardHeader title="Profile" />
      {authUser?.isNewUser && (
        <div className="mx-2 xl:mx-4 mt-2 p-4 bg-amber-50 border border-amber-300 rounded-lg flex items-start gap-3">
          <span className="text-amber-600 text-xl flex-shrink-0">⚠️</span>
          <div>
            <p className="text-amber-800 font-semibold text-sm">Complete Your Profile</p>
            <p className="text-amber-700 text-xs mt-1">
              Fill in all required fields and save to unlock all features like dashboard, bookings,
              and more.
            </p>
          </div>
        </div>
      )}
      <div className="flex items-center justify-center min-h-screen  xl:p-4 px-2 py-2">
        <div className="white-bg shadow-lg rounded-lg overflow-hidden w-full transform transition-transform duration-300">
          <div className="p-2 xl:p-4">
            {noImages && <ProfileImageBg togglePopup={togglePopup} />}
            {!noImages && (
              <div className="h-[306px]">
                <ProfileImageSlider images={images} togglePopup={togglePopup} />
              </div>
            )}
            <form onSubmit={handleNextClick} autoComplete="off">
              <div className="grid md:grid-cols-2 grid-cols-1 gap-8 my-10">
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-gray">Entity Name</label>
                    <RequiredLabel />
                    <input
                      type="text"
                      name="entity_name"
                      value={entityData.name || ''}
                      onChange={handleNameChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray">Email</label>
                    <RequiredLabel />
                    <input
                      type="text"
                      name="email"
                      disabled
                      value={entityData.email || ''}
                      onChange={handleEmailChange}
                      onBlur={validateEmail}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                    />
                    {entityData.emailError && (
                      <p
                        className={`text-danger text-sm font-semibold mt-1 ${
                          errorVibrate ? 'animate-vibrate' : ''
                        }`}
                      >
                        {entityData.emailError}
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-5">
                  <div>
                    <label className="text-sm font-medium text-gray">Address</label>
                    <RequiredLabel />
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        name="formattedAddress"
                        value={entityData.address.formattedAddress || ''}
                        readOnly
                        className="mt-1 block w-full p-3 border rounded-md shadow-md bg-gray focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleEditAddressClick}
                        className="mt-1 px-4 py-3 bg-primary white-text font-bold rounded-md shadow-md  focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                  {/* Only show Price Per Hour if it's NOT the default 150 (set by admin) */}
                  {entityData.pricePerHour != 150 && (
                    <div>
                      <label className="text-sm font-medium text-gray">
                        Price Per Hour (₹)
                        <span className="text-xs text-gray ml-1">(optional)</span>
                      </label>
                      <input
                        type="text"
                        name="pricePerHour"
                        value={entityData.pricePerHour ?? ''}
                        onChange={handlePricePerHourChange}
                        placeholder="e.g., 250.00"
                        className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                      />
                      <p className="text-xs text-gray mt-1">
                        Leave empty if you don't want to charge per hour
                      </p>
                    </div>
                  )}
                  <div>
                    <label className="text-sm font-medium text-gray">Contact No.</label>
                    <RequiredLabel />
                    <input
                      type="text"
                      pattern="[0-9]{10}"
                      name="contact"
                      value={entityData.contact_no || ''}
                      onChange={handleContactChange}
                      onBlur={validatePhoneNumber}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                    />

                    {entityData.contactError && (
                      <p
                        className={`text-danger text-sm font-semibold mt-1 ${
                          errorVibrate ? 'animate-vibrate' : ''
                        }`}
                      >
                        {entityData.contactError}
                      </p>
                    )}
                  </div>
                  {/* New QR Code Button */}
                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={handleGenerateQrCode}
                      className="w-full bg-teal-primary white-text font-bold py-0 px-4 rounded-md focus:outline-none focus:shadow-outline flex items-center justify-center"
                    >
                      <Icon name="CameraWhite" className="mr-2 w-10 h-10" /> Generate QR Code
                    </button>
                  </div>
                </div>

                {/* Bank Details Section */}
                <div className="mt-6 md:col-span-2 grid md:grid-cols-2 grid-cols-1 gap-8 items-start">
                  <div className="mb-8">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Bank Details</h3>
                    <div className="grid md:grid-cols-2 grid-cols-1 gap-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                      <div>
                        <label className="text-sm font-medium text-gray">Account Number</label>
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
                          className="mt-1 block w-full p-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray">IFSC Code</label>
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
                          className="mt-1 block w-full p-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <label className="text-sm font-medium text-gray">Beneficiary Name</label>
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
                          className="mt-1 block w-full p-3 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>

                      <div>
                        <label className="text-sm font-medium text-gray">Cashout Frequency</label>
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
                          <SelectTrigger className="mt-1 w-full px-3 py-2 text-sm border border-gray rounded-md focus:ring-2 focus:ring-[var(--focus-color)] bg-white text-gray-800">
                            <SelectValue placeholder="Select Frequency" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Manual">Manual</SelectItem>
                            <SelectItem value="Weekly">Weekly</SelectItem>
                            <SelectItem value="Biweekly">Bi-weekly</SelectItem>
                            <SelectItem value="Monthly">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-gray mt-1 flex items-center gap-1">
                          <Icon name="Info" className="w-4 h-4" />
                          How often you can request cashouts.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-800 mb-4">WiFi Details</h3>
                      <div className="grid md:grid-cols-2 grid-cols-1 gap-6 bg-gray-50 p-4 rounded-lg border">
                        <div>
                          <label className="text-sm font-medium text-gray">WiFi Name (SSID)</label>
                          <input
                            type="text"
                            value={wifi.ssid}
                            autoComplete="off"
                            name="wifi-ssid"
                            onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
                            placeholder="Enter WiFi Name"
                            className="mt-1 block w-full p-3 border rounded-md shadow-sm"
                          />
                        </div>

                        <div>
                          <label className="text-sm font-medium text-gray">WiFi Password</label>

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
                              className="mt-1 block w-full p-3 pr-12 border rounded-md shadow-sm"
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

                          <p className="text-xs text-gray mt-1">Minimum 8 characters required</p>
                          <p className="text-xs text-gray mt-1">
                            Password is saved securely and cannot be viewed again. You can reset it
                            anytime.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <div className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 shadow-sm">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-base font-semibold text-gray-900">Event Hosting</h3>
                            <p className="mt-1 text-sm text-gray-500 max-w-sm">
                              Let users request to host events at your venue. You’ll still approve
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
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 ${
                              entityData?.allowEventHosting ? 'bg-teal-500' : 'bg-gray-300'
                            }`}
                          >
                            <span
                              className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-all duration-300 ${
                                entityData?.allowEventHosting ? 'translate-x-6' : 'translate-x-1'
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

              {/* Key Highlights Section */}
              <div className="mt-6">
                <KeyHighlights
                  entityId={resId}
                  keyHighlights={entityData.keyHighlights || []}
                  onUpdate={handleUpdateKeyHighlight}
                />
              </div>

              {/* Weekly Availability Section */}
              <div className="mt-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-medium text-gray">Weekly Availability</label>
                  <button
                    type="button"
                    onClick={() => setIsAvailabilityModalOpen(true)}
                    className="text-sm font-medium"
                  >
                    Edit Availability
                  </button>
                </div>
                <div className="bg-gray p-4 rounded-lg shadow-inner">
                  {Object.keys(weeklyAvailability).map((day) => (
                    <div key={day} className="flex items-center space-x-3 mb-2">
                      <span className="font-medium w-28">{day}:</span>
                      {weeklyAvailability[day].status === 'Closed' ? (
                        <span className="bg-red-100 text-danger px-3 py-1 rounded-full text-sm">
                          Closed
                        </span>
                      ) : (
                        <span className="bg-teal-light text-teal-primary px-3 py-1 rounded-full text-sm">
                          {weeklyAvailability[day].open} - {weeklyAvailability[day].close}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {authUser?.isNewUser && (
                <SaveAndNextButton label="Save and Next" type="submit" disabled={isUploading} />
              )}
              {!authUser?.isNewUser && (
                <SaveAndNextButton label="Save" type="submit" disabled={isUploading} />
              )}
            </form>
          </div>
        </div>

        {/* Availability Modal */}
        {isAvailabilityModalOpen && (
          <div className="fixed inset-0 bg-black/30 backdrop-blur-sm px-3 flex justify-center items-center z-50">
            <div className="white-bg w-full max-w-4xl rounded-2xl shadow-xl p-6 relative max-h-[90vh] overflow-y-auto border-t-4 border-primary ">
              {/* <button
                onClick={() => setIsAvailabilityModalOpen(false)}
                className="absolute top-1 right-4 text-gray hover:text-[var(--color-red)] text-2xl"
              >
                ✕
              </button> */}

              <h2 className="text-xl lg:text-2xl font-bold mb-6 text-teal-primary text-center">
                Set Weekly Availability
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.keys(weeklyAvailability).map((day) => (
                  <div
                    key={day}
                    className="bg-gray border border-gray p-5 rounded-lg shadow-sm hover:shadow-md transition"
                  >
                    <h3 className="font-semibold mb-3 text-teal-primary">{day}</h3>
                    <div className="flex space-x-4 mb-3">
                      <div>
                        <label className="text-sm text-gray">Opening</label>
                        <input
                          type="time"
                          value={weeklyAvailability[day].open}
                          onChange={(e) => handleAvailabilityChange(day, 'open', e.target.value)}
                          className="mt-1 block w-full p-2 border rounded-md shadow focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray">Closing</label>
                        <input
                          type="time"
                          value={weeklyAvailability[day].close}
                          onChange={(e) => handleAvailabilityChange(day, 'close', e.target.value)}
                          className="mt-1 block w-full p-2 border rounded-md shadow focus:outline-none focus:ring-2 focus:ring-[var(--focus-color)]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-sm text-gray">Status</label>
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
                  className="px-5 py-1 lg:py-2 rounded-lg bg-gray gray-button border transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveAvailability}
                  className="px-6 py-1 lg:py-2 rounded-lg bg-primary white-text md:font-semibold shadow-md hover:shadow-lg transition text-nowrap"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}

        {/* QR Code Display Modal */}
        {showQrCodeModal && (
          <div className="fixed inset-0 black-bg backdrop-blur-sm flex justify-center items-center z-50 px-6 md:px-0">
            <div className="white-bg p-8 rounded-lg shadow-xl relative">
              <button
                onClick={() => setShowQrCodeModal(false)}
                className="absolute top-2 right-2 text-gray hover:text-[var(--color-red)] text-2xl"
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
                      className="bg-primary white-text font-bold py-2 px-6 rounded-md focus:outline-none focus:shadow-outline flex items-center justify-center"
                    >
                      <Icon name="Download" className="mr-2 w-10 h-10" />
                      {isDownloadingQR ? 'Downloading...' : 'Download QR Code'}
                    </button>
                  </div>
                </>
              ) : (
                <p className="text-danger text-center">Failed to load QR Code.</p>
              )}
              <p className="text-center text-gray mt-4">
                Customers can scan this QR code to send money to your entity.
              </p>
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

        {/* Address Edit Modal */}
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
