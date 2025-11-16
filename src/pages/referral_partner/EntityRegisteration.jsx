import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAmenityMasterDataQuery } from '@/store/services/entityManagerApi';
import { useGetSpaceMasterDataQuery } from '@/store/services/entityManagerApi';
import { useRegisterMutation } from '@/store/services/authApi';
import { useUploadFileMutation } from '@/store/services/api';
import toastService from '../../utils/toastService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas, faQuestionCircle } from '@fortawesome/free-solid-svg-icons'; // Placeholder icon
import { useSelector } from 'react-redux'; // Import useSelector

const EntityRegistration = () => {
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state?.auth?.user); // Get current user from Redux
  const referralPartnerCode = currentUser?.referral_code || ''; // Extract referral_code
  const [register] = useRegisterMutation();
  const [uploadFile] = useUploadFileMutation();
  const [formData, setFormData] = useState({
    email: '',
    name: '',
    address: {
      street: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
    },
    images: [],
    opening_time: '',
    closing_time: '',
    status: 'Closed',
    amenities: [],
    spacetypes: [],
    emailError: '',
    contact_no: '',
    referralCode: referralPartnerCode, // Auto-populate with referralPartnerCode
  });
  const [imagePreviews, setImagePreviews] = useState([]); // For previewing selected images
  const [formError, setFormError] = useState(''); // Validation error

  useEffect(() => {
          formReqBody = {
            name: formData.name,
            entity_name: formData.name,
            email: formData.email,
            address: formData.address,
            images: formData.images,
            opening_time: formData.opening_time,
            closing_time: formData.closing_time,
            status: formData.status,
            amenities: formData.amenities,
            spacetypes: formData.spacetypes,
            contact_no: formData.contact_no,
            role: 'entity_manager',
            referralCode: formData.referralCode, // Add referralCode to the request body
          };  }, [formData]);

  const { data: masterDataAmenities = {} } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpaceTypes = {} } = useGetSpaceMasterDataQuery();


  // Safely access the amenities array from the API response
  const amenities = (masterDataAmenities?.masterData || []).map((amenity) => ({
    ...amenity,
    id: amenity._id || amenity.id, // Handle both _id and id for consistency
    name: amenity.name || amenity.amenity_name || 'Unnamed Amenity',
  }));

  // Safely access the space types array from the API response
  const spaceTypes = (masterDataSpaceTypes?.masterData || []).map((space) => ({
    ...space,
    id: space._id || space.id, // Handle both _id and id for consistency
    name: space.name || space.space_name || 'Unnamed Space',
  }));

  const fileInputRef = useRef(null);
  let formReqBody = {};

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAddressChange = (e) => {
    setFormData({
      ...formData,
      address: {
        ...formData.address,
        [e.target.name]: e.target.value,
      },
    });
  };

  const handleMultiSelectChange = (name, item) => {
    const key = name === 'amenities' ? 'amenity' : 'spacetype';

    const exists = formData[name].some((el) => el[key] === item[key]);

    const updatedValues = exists
      ? formData[name].filter((el) => el[key] !== item[key])
      : [...formData[name], item];

    setFormData({
      ...formData,
      [name]: updatedValues,
    });
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);

    for (const file of files) {
      const previewUrl = URL.createObjectURL(file);

      try {
        const formData = new FormData();
        formData.append('file', file); // Append the file with the key 'file'

        const result = await uploadFile(formData).unwrap();
        if (result && result.data.fileUrl) {
          // Update both previews and form data
          setImagePreviews((prev) => [...prev, { previewUrl, cloudinaryUrl: result.data.fileUrl }]);
          setFormData((prevData) => ({
            ...prevData,
            images: [...(prevData.images || []), result.data.fileUrl],
          }));
        } else {
          console.error('File upload failed');
          toastService.error('Failed to upload image. Please try again.');
        }

        if (fileInputRef.current) {
          fileInputRef.current.value = null; // Clear the file input field
        }
      } catch (error) {
        console.error('Error uploading image:', error);
        toastService.error(error?.data?.message || 'Error uploading image. Please try again.');
      }
    }
  };

  const handleImageDelete = (cloudinaryUrl) => {
    // Remove the image from form data (Cloudinary URLs)
    setFormData((prevData) => ({
      ...prevData,
      Images: prevData.images.filter((url) => url !== cloudinaryUrl),
    }));

    // Remove the corresponding preview from image previews
    setImagePreviews((prev) => prev.filter((item) => item.cloudinaryUrl !== cloudinaryUrl));

    if (fileInputRef.current) {
      fileInputRef.current.value = null; // Clear the file input field
    }
  };

  const validateForm = () => {
    if (!formData.email || !formData.name || !formData.address || !formData.contact_no) {
      setFormError('All fields marked * are required');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toastService.error(formError || 'Please fill in all required fields.');
      return;
    }

    const toastId = toastService.loading('Registering entity...');
    try {
      const response = await register(formReqBody);

      if (response?.error) {
        if (
          response.error.status === 400 &&
          response.error.data?.message?.includes('already exists')
        ) {
          toastService.update(toastId, {
            render: 'This email is already registered. Please use a different email.',
            type: 'error',
            isLoading: false,
            autoClose: 5000,
            closeOnClick: true,
          });
          return;
        }
        const errorMessage = response.error.data?.message || 'Failed to add entity';
        toastService.update(toastId, {
          render: errorMessage,
          type: 'error',
          isLoading: false,
          autoClose: 5000,
          closeOnClick: true,
        });
        return;
      }
      toastService.update(toastId, {
        render: 'Entity successfully registered!',
        type: 'success',
        isLoading: false,
        autoClose: 5000,
        closeOnClick: true,
      });

      setFormData({
        email: '',
        name: '',
        address: '',
        images: [],
        opening_time: '',
        closing_time: '',
        status: 'Closed',
        amenities: [],
        spacetypes: [],
        emailError: '',
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      toastService.update(toastId, {
        render: 'An unexpected error occurred. Please try again.',
        type: 'error',
        isLoading: false,
        autoClose: 5000,
        closeOnClick: true,
      });
    }
  };

  const handleEmailChange = (e) => {
    setFormData({
      ...formData,
      email: e.target.value,
      emailError: '',
    });
  };

  const validateEmail = () => {
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(formData.email)) {
      setFormData((prevData) => ({
        ...prevData,
        emailError: 'Please enter a valid email address',
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        emailError: '',
      }));
    }
  };

  const handleBack = () => {
    navigate(-1); // Navigate to the previous page
  };

  // List of all FontAwesome icon names
  const allFontAwesomeIcons = Object.keys(fas)
    .filter((key) => key !== 'prefix' && key !== 'iconName' && key !== 'icon')
    .map((key) => fas[key].iconName);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="w-full ">
        <button
          onClick={handleBack}
          className="mb-4 text-color hover:underline text-sm sm:text-lg font-bold"
        >
          &larr; Back
        </button>
        <h1 className="text-2xl font-bold text-gray-800">Add New Entity</h1>
        <p className="text-gray-500 mb-8">Create a new entity by filling out the form below.</p>
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column */}
            <div className="space-y-6">
              {formError && (
                <p className="text-red-500 text-center text-sm sm:text-base">{formError}</p>
              )}
              <div>
                <label
                  htmlFor="name"
                  className="block text-gray-600 text-sm sm:text-base font-medium"
                >
                  Entity Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  placeholder="Enter entity name"
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="block text-gray-600 text-sm sm:text-base font-medium"
                >
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleEmailChange}
                  onBlur={validateEmail}
                  className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  placeholder="Enter email"
                />
              </div>
              <div>
                <label
                  htmlFor="contact_no"
                  className="block text-gray-600 text-sm sm:text-base font-medium"
                >
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="contact_no"
                  name="contact_no"
                  value={formData.contact_no}
                  onChange={(e) => handleChange('contact_no', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                  placeholder="Enter contact number"
                />
              </div>
              <div className="border-t border-gray-200 pt-6">
                <h2 className="text-lg font-semibold text-gray-700 mb-4">Address Information</h2>
                <div>
                  <label
                    htmlFor="street"
                    className="block text-gray-600 text-sm sm:text-base font-medium"
                  >
                    Street <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="street"
                    name="street"
                    value={formData.address.street}
                    onChange={handleAddressChange}
                    className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    placeholder="Enter street"
                  />
                </div>
                <div className="mt-4">
                  <label
                    htmlFor="city"
                    className="block text-gray-600 text-sm sm:text-base font-medium"
                  >
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    value={formData.address.city}
                    onChange={handleAddressChange}
                    className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    placeholder="Enter city"
                  />
                </div>
                <div className="mt-4">
                  <label
                    htmlFor="state"
                    className="block text-gray-600 text-sm sm:text-base font-medium"
                  >
                    State <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="state"
                    name="state"
                    value={formData.address.state}
                    onChange={handleAddressChange}
                    className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    placeholder="Enter state"
                  />
                </div>
                <div className="mt-4">
                  <label
                    htmlFor="pincode"
                    className="block text-gray-600 text-sm sm:text-base font-medium"
                  >
                    Pincode <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="pincode"
                    name="pincode"
                    value={formData.address.pincode}
                    onChange={handleAddressChange}
                    className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    placeholder="Enter pincode"
                  />
                </div>
                <div className="mt-4">
                  <label
                    htmlFor="country"
                    className="block text-gray-600 text-sm sm:text-base font-medium"
                  >
                    Country <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="country"
                    name="country"
                    value={formData.address.country}
                    onChange={handleAddressChange}
                    className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                    placeholder="Enter country"
                  />
                </div>
              </div>
            </div>
            {/* Right Column */}
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="referralCode"
                  className="block text-gray-600 text-sm sm:text-base font-medium"
                >
                  Referral Code
                </label>
                <input
                  type="text"
                  id="referralCode"
                  name="referralCode"
                  disabled
                  value={formData.referralCode}
                  onChange={(e) => handleChange('referralCode', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-300 rounded bg-gray-100 cursor-not-allowed text-sm sm:text-base"
                  placeholder="Enter referral code (optional)"
                />
              </div>
              <div>
                <label
                  htmlFor="opening_time"
                  className="block text-gray-600 text-sm sm:text-base font-medium"
                >
                  Opening Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  id="opening_time"
                  name="opening_time"
                  value={formData.opening_time}
                  onChange={(e) => handleChange('opening_time', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                />
              </div>
              <div>
                <label
                  htmlFor="closing_time"
                  className="block text-gray-600 text-sm sm:text-base font-medium"
                >
                  Closing Time <span className="text-red-500">*</span>
                </label>
                <input
                  type="time"
                  id="closing_time"
                  name="closing_time"
                  value={formData.closing_time}
                  onChange={(e) => handleChange('closing_time', e.target.value)}
                  className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                />
              </div>
              <div>
                <label className="block text-gray-600 text-sm sm:text-base font-medium">
                  Upload Images
                </label>
                <div className="mt-2 flex items-center justify-center w-full">
                  <label
                    htmlFor="file-upload"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <svg
                        className="w-8 h-8 mb-4 text-gray-500"
                        aria-hidden="true"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 20 16"
                      >
                        <path
                          stroke="currentColor"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
                        />
                      </svg>
                      <p className="mb-2 text-sm text-gray-500">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">SVG, PNG, JPG or GIF (MAX. 800x400px)</p>
                    </div>
                    <input
                      id="file-upload"
                      type="file"
                      multiple
                      onChange={handleImageUpload}
                      ref={fileInputRef}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {imagePreviews.map((image, index) => (
                    <div key={index} className="relative border rounded-lg overflow-hidden">
                      <img
                        src={image.previewUrl}
                        alt={`Uploaded ${index}`}
                        className="w-full h-20 sm:h-24 object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => handleImageDelete(image.cloudinaryUrl)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 sm:w-6 h-5 sm:h-6 flex justify-center items-center opacity-75 hover:opacity-100 transition-opacity"
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Amenities and Space Types */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-gray-200">
            <div>
              <label className="block text-gray-700 text-base font-bold mb-4">Amenities</label>
              <div className="grid grid-cols-2 gap-4">
                {amenities.map((amenity) => {
                  const isSelected = formData.amenities.some(
                    (el) => el.amenity === amenity._id,
                  );
                  let DynamicIcon = null;
                  if (amenity.icon && allFontAwesomeIcons.includes(amenity.icon)) {
                    const iconKey = Object.keys(fas).find(
                      (key) =>
                        fas[key] &&
                        typeof fas[key] === 'object' &&
                        fas[key].iconName === amenity.icon,
                    );
                    if (iconKey) {
                      DynamicIcon = fas[iconKey];
                    }
                  }
                  return (
                    <div
                      key={amenity._id}
                      className={`flex items-center p-3 rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-blue-100 border-blue-500 shadow-md'
                          : 'bg-gray-50 hover:bg-gray-100 border-transparent'
                      }`}
                      onClick={() =>
                        handleMultiSelectChange('amenities', {
                          amenity: amenity._id,
                          title: amenity.title,
                        })
                      }
                    >
                      {DynamicIcon ? (
                        <FontAwesomeIcon
                          icon={DynamicIcon}
                          size="lg"
                          className={`mr-3 ${isSelected ? 'text-blue-600' : 'text-gray-600'}`}
                        />
                      ) : (
                        <FontAwesomeIcon
                          icon={faQuestionCircle}
                          size="lg"
                          className={`mr-3 ${isSelected ? 'text-blue-500' : 'text-gray-400'}`}
                        />
                      )}
                      <span
                        className={`font-medium ${
                          isSelected ? 'text-blue-800' : 'text-gray-700'
                        }`}
                      >
                        {amenity.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div>
              <label className="block text-gray-700 text-base font-bold mb-4">Space Types</label>
              <div className="grid grid-cols-2 gap-4">
                {spaceTypes.map((spacetype) => {
                  const isSelected = formData.spacetypes.some(
                    (el) => el.spacetype === spacetype._id,
                  );
                  let DynamicIcon = null;
                  if (spacetype.icon && allFontAwesomeIcons.includes(spacetype.icon)) {
                    const iconKey = Object.keys(fas).find(
                      (key) =>
                        fas[key] &&
                        typeof fas[key] === 'object' &&
                        fas[key].iconName === spacetype.icon,
                    );
                    if (iconKey) {
                      DynamicIcon = fas[iconKey];
                    }
                  }
                  return (
                    <div
                      key={spacetype._id}
                      className={`flex items-center p-3 rounded-lg cursor-pointer transition-all ${
                        isSelected
                          ? 'bg-blue-100 border-blue-500 shadow-md'
                          : 'bg-gray-50 hover:bg-gray-100 border-transparent'
                      }`}
                      onClick={() =>
                        handleMultiSelectChange('spacetypes', {
                          spacetype: spacetype._id,
                          title: spacetype.value,
                        })
                      }
                    >
                      {DynamicIcon ? (
                        <FontAwesomeIcon
                          icon={DynamicIcon}
                          size="lg"
                          className={`mr-3 ${isSelected ? 'text-blue-600' : 'text-gray-600'}`}
                        />
                      ) : (
                        <FontAwesomeIcon
                          icon={faQuestionCircle}
                          size="lg"
                          className={`mr-3 ${isSelected ? 'text-blue-500' : 'text-gray-400'}`}
                        />
                      )}
                      <span
                        className={`font-medium ${
                          isSelected ? 'text-blue-800' : 'text-gray-700'
                        }`}
                      >
                        {spacetype.value}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="flex justify-end pt-6">
            <button
              type="submit"
              className="w-full md:w-auto bg-primary hover:bg-primary-dark text-white font-bold py-3 px-8 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-light transition-transform transform hover:scale-105"
            >
              Register Entity
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntityRegistration;
