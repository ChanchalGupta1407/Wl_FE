import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGetAmenityMasterDataQuery } from '@/store/services/entityManagerApi';
import { useGetSpaceMasterDataQuery } from '@/store/services/entityManagerApi';
import { useAddEntityMutation } from '@/store/services/entityManagerApi';
import { useUploadFileMutation } from '@/store/services/api';
import toastService from '../../utils/toastService';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas, faQuestionCircle } from '@fortawesome/free-solid-svg-icons'; // Placeholder icon
import { useSelector } from 'react-redux'; // Import useSelector

const EntityRegistration = () => {
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state?.auth?.user); // Get current user from Redux
  const referralPartnerCode = currentUser?.referral_code || ''; // Extract referral_code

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
    referralCode: referralPartnerCode, // Auto-populate with referralPartnerCode
  });
  const [imagePreviews, setImagePreviews] = useState([]); // For previewing selected images
  const [formError, setFormError] = useState(''); // Validation error

  useEffect(() => {
    formReqBody = {
      name: formData.name,
      email: formData.email,
      address: formData.address,
      images: formData.images,
      opening_time: formData.opening_time,
      closing_time: formData.closing_time,
      status: formData.status,
      amenities: formData.amenities,
      spacetypes: formData.spacetypes,
    };
  }, [formData]);

  const { data: masterDataAmenities = {} } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpaceTypes = {} } = useGetSpaceMasterDataQuery();

  console.log('masterDataAmenities:', masterDataAmenities);
  console.log('masterDataSpaceTypes:', masterDataSpaceTypes);

  // Safely access the amenities array from the API response
  const amenities = (masterDataAmenities?.data?.masterData || []).map((amenity) => ({
    ...amenity,
    id: amenity._id || amenity.id, // Handle both _id and id for consistency
    name: amenity.name || amenity.amenity_name || 'Unnamed Amenity',
  }));

  // Safely access the space types array from the API response
  const spaceTypes = (masterDataSpaceTypes?.data?.masterData || []).map((space) => ({
    ...space,
    id: space._id || space.id, // Handle both _id and id for consistency
    name: space.name || space.space_name || 'Unnamed Space',
  }));

  console.log('Processed amenities:', amenities);
  console.log('Processed spaceTypes:', spaceTypes);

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
        const result = await uploadFile(file).unwrap();
        if (result && result.url) {
          // Update both previews and form data
          setImagePreviews((prev) => [...prev, { previewUrl, cloudinaryUrl: result.url }]);
          setFormData((prevData) => ({
            ...prevData,
            images: [...(prevData.images || []), result.url],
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
    if (!formData.email || !formData.name || !formData.address) {
      setFormError('All fields marked * are required');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    const toastId = toastService.loading('Registering entity...');
    try {
      const response = await addEntity(formReqBody);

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
        <form onSubmit={handleSubmit} className=" bg-white rounded-lg shadow-lg p-8 space-y-6">
          {formError && (
            <p className="text-red-500 text-center text-sm sm:text-base">{formError}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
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
              {formData.emailError && (
                <p className="text-red-500 text-xs sm:text-sm mt-1">{formData.emailError}</p>
              )}
            </div>
            <div className="col-span-1 sm:col-span-2">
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
            <div className="col-span-1 sm:col-span-2">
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
            <div className="col-span-1 sm:col-span-2">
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
            <div className="col-span-1 sm:col-span-2">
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
            <div className="col-span-1 sm:col-span-2">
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
            <div className="col-span-1 sm:col-span-2">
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
                className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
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

            <div className="col-span-1 sm:col-span-2">
              <label className="block text-gray-600 text-sm sm:text-base font-medium">
                Upload Images
              </label>
              <input
                type="file"
                multiple
                onChange={handleImageUpload}
                ref={fileInputRef}
                className="mt-2 block w-full text-xs sm:text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs sm:file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
              />
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-4">
                {imagePreviews.map((image, index) => (
                  <div key={index} className="relative border rounded">
                    <img
                      src={image.previewUrl}
                      alt={`Uploaded ${index}`}
                      className="w-full h-20 sm:h-24 object-cover rounded"
                    />
                    <button
                      type="button"
                      onClick={() => handleImageDelete(image.cloudinaryUrl)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 sm:w-6 h-5 sm:h-6 flex justify-center items-center"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-gray-600 text-sm sm:text-base font-medium">
                Amenities
              </label>
              <div className="flex flex-wrap gap-2 sm:gap-4 mt-2">
                {amenities.map((amenity) => {
                  // Find FontAwesome icon definition if available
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
                    <label key={amenity._id} className="flex items-center">
                      <input
                        type="checkbox"
                        id={amenity._id}
                        value={amenity.title}
                        checked={formData.amenities.some((el) => el.amenity === amenity._id)}
                        onChange={() =>
                          handleMultiSelectChange('amenities', {
                            amenity: amenity._id,
                            title: amenity.title,
                          })
                        }
                        className="mr-2 accent-teal-600"
                      />
                      {DynamicIcon ? (
                        <FontAwesomeIcon icon={DynamicIcon} size="lg" className="mr-1" />
                      ) : (
                        <FontAwesomeIcon icon={faQuestionCircle} size="lg" className="mr-1" />
                      )}
                      {amenity.title}
                    </label>
                  );
                })}
              </div>
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-gray-600 text-sm sm:text-base font-medium">
                Space Types
              </label>
              <div className="flex flex-wrap gap-2 sm:gap-4 mt-2">
                {spaceTypes.map((spacetype) => {
                  // Find FontAwesome icon definition if available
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
                    <label key={spacetype._id} className="flex items-center">
                      <input
                        type="checkbox"
                        id={spacetype.title}
                        value={spacetype.title}
                        checked={formData.spacetypes.some((el) => el.spacetype === spacetype._id)}
                        onChange={() =>
                          handleMultiSelectChange('spacetypes', {
                            spacetype: spacetype._id,
                            title: spacetype.title,
                          })
                        }
                        className="mr-2 accent-teal-600"
                      />
                      {DynamicIcon ? (
                        <FontAwesomeIcon icon={DynamicIcon} size="lg" className="mr-1" />
                      ) : (
                        <FontAwesomeIcon icon={faQuestionCircle} size="lg" className="mr-1" />
                      )}
                      {spacetype.title}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="w-full text-white py-2 bg-primary rounded button focus:ring-4 focus:ring-teal-300 text-sm sm:text-base"
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
};

export default EntityRegistration;
