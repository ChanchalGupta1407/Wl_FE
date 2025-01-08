import React, {
  useEffect,
  useRef,
  useState,
} from 'react';

import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import {
  useGetAmenityMasterDataQuery,
} from '../../services/Restaurant Manager/amenity/apiAmenity';
import {
  useAddEntityMutation,
} from '../../services/Restaurant Manager/Restaurants/apiRestaurant';
import {
  useGetSpaceMasterDataQuery,
} from '../../services/Restaurant Manager/spaceTypes/apiSpaceTypes';

const EntityRegistration = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    address: "",
    images: [],
    opening_time: "",
    closing_time: "",
    status: "Closed",
    amenities: [],
    spacetypes: [],
    emailError: "",
  });
  const [imagePreviews, setImagePreviews] = useState([]); // For previewing selected images
  const [formError, setFormError] = useState(""); // Validation error

  const { data: masterDataAmenities } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpaceTypes } = useGetSpaceMasterDataQuery();
  const [addRestaurant] = useAddEntityMutation();

  const amenities = masterDataAmenities ? masterDataAmenities.data : [];
  const spaceTypes = masterDataSpaceTypes ? masterDataSpaceTypes.data : [];

  const fileInputRef = useRef(null);
  let formReqBody = {};

  const handleChange = (name, value) => {
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleMultiSelectChange = (name, item) => {
    const key = name === "amenities" ? "amenity_id" : "space_id";

    const exists = formData[name].some((el) => el[key] === item[key]);

    const updatedValues = exists
      ? formData[name].filter((el) => el[key] !== item[key])
      : [...formData[name], item];

    setFormData({
      ...formData,
      [name]: updatedValues,
    });
  };

  console.log("form data", formData);
  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);

    for (const file of files) {
      const previewUrl = URL.createObjectURL(file);

      // Prepare form data for Cloudinary upload
      const data = new FormData();
      data.append("file", file);
      data.append("upload_preset", "restaurant-images");
      data.append("cloud_name", "drwwaz5g9");

      try {
        // Upload file to Cloudinary
        const response = await fetch(
          "https://api.cloudinary.com/v1_1/drwwaz5g9/image/upload",
          {
            method: "POST",
            body: data,
          }
        );
        const result = await response.json();

        if (response.ok) {
          const cloudinaryUrl = result.secure_url;

          // Update both previews and form data
          setImagePreviews((prev) => [...prev, { previewUrl, cloudinaryUrl }]);
          setFormData((prevData) => ({
            ...prevData,
            Images: [...prevData.images, cloudinaryUrl],
          }));
        } else {
          console.error("Cloudinary upload failed", result);
        }

        if (fileInputRef.current) {
          fileInputRef.current.value = null; // Clear the file input field
        }
      } catch (error) {
        console.error("Error uploading image to Cloudinary:", error);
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
    setImagePreviews((prev) =>
      prev.filter((item) => item.cloudinaryUrl !== cloudinaryUrl)
    );

    if (fileInputRef.current) {
      fileInputRef.current.value = null; // Clear the file input field
    }
  };

  const validateForm = () => {
    if (!formData.email || !formData.name || !formData.address) {
      setFormError("All fields marked * are required");
      return false;
    }
    setFormError("");
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    const response = await addRestaurant(formReqBody);
    if (response?.error?.status >= 400) {
      toast.error("Failed to add product");
      console.log(
        "Some error occurred. Response from server: ",
        JSON.stringify(response)
      );
    } else {
      toast.success("Entity is successfully registered", {
        position: "bottom-center",
        autoClose: 5000,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        style: {
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          width: "100%",
        },
      });

      setFormData({
        email: "",
        name: "",
        address: "",
        images: [],
        opening_time: "",
        closing_time: "",
        status: "Closed",
        amenities: [],
        spacetypes: [],
        emailError: "",
      });
    }
  };

  useEffect(() => {
    if (!window.localStorage.getItem("auth")) {
      navigate("/error");
    }
  }, [navigate]);

  const handleEmailChange = (e) => {
    setFormData({
      ...formData,
      email: e.target.value,
      emailError: "",
    });
  };

  const validateEmail = () => {
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(formData.email)) {
      setFormData((prevData) => ({
        ...prevData,
        emailError: "Please enter a valid email address",
      }));
    } else {
      setFormData((prevData) => ({
        ...prevData,
        emailError: "",
      }));
    }
  };

  useEffect(() => {
    formReqBody = {
      name: formData.name,
      email: formData.email,
      address: formData.address,
      images: formData.images,
      opening_time: formData.opening_time,
      closing_time: formData.closing_time,
      Status: formData.status,
      amenities: formData.amenities,
      spacetypes: formData.spacetypes,
    };
  }, [formData]);

  const handleBack = () => {
    navigate(-1); // Navigate to the previous page
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <h2 className="text-2xl sm:text-3xl bg-white md:text-4xl font-semibold text-black text-center py-5 md:py-7 shadow-md w-full mb-6 rounded-md ">
        Register Entity
      </h2>
      <div className="w-full ">
        <button
          onClick={handleBack}
          className="mb-4 text-color hover:underline text-sm sm:text-lg font-bold"
        >
          &larr; Back
        </button>
        <form
          onSubmit={handleSubmit}
          className=" bg-white rounded-lg shadow-lg p-8 space-y-6"
        >
          {formError && (
            <p className="text-red-500 text-center text-sm sm:text-base">
              {formError}
            </p>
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
                onChange={(e) => handleChange("name", e.target.value)}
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
                <p className="text-red-500 text-xs sm:text-sm mt-1">
                  {formData.emailError}
                </p>
              )}
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label
                htmlFor="address"
                className="block text-gray-600 text-sm sm:text-base font-medium"
              >
                Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={(e) => handleChange("address", e.target.value)}
                className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
                placeholder="Enter address"
              />
            </div>
            {/* <div>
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
                onChange={handleChange}
                className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
              />
            </div> */}
            {/* <div>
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
                onChange={handleChange}
                className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
              />
            </div> */}
            {/* <div className="col-span-1 sm:col-span-2">
              <label
                htmlFor="status"
                className="block text-gray-600 text-sm sm:text-base font-medium"
              >
                Status <span className="text-red-500">*</span>
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full mt-1 p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 text-sm sm:text-base"
              >
                <option value="Open">Open</option>
                <option value="Closed">Closed</option>
              </select>
            </div> */}
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-gray-600 text-sm sm:text-base font-medium">
                Upload Images
              </label>
              <input
                type="file"
                multiple
                onChange={handleImageUpload}
                ref={fileInputRef}
                className="block w-full text-xs sm:text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs sm:file:text-sm file:font-semibold file:bg-blue-100 file:text-blue-700 hover:file:bg-blue-200"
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
                {amenities.map((amenity) => (
                  <label key={amenity._id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={amenity._id}
                      value={amenity.title}
                      checked={formData.amenities.some(
                        (el) => el.amenity_id === amenity._id
                      )}
                      onChange={() =>
                        handleMultiSelectChange("amenities", {
                          amenity_id: amenity._id,
                        })
                      }
                      className="mr-2 accent-teal-600"
                    />
                    {amenity.title}
                  </label>
                ))}
              </div>
            </div>
            <div className="col-span-1 sm:col-span-2">
              <label className="block text-gray-600 text-sm sm:text-base font-medium">
                Space Types
              </label>
              <div className="flex flex-wrap gap-2 sm:gap-4 mt-2">
                {spaceTypes.map((spacetype) => (
                  <label key={spacetype._id} className="flex items-center">
                    <input
                      type="checkbox"
                      id={spacetype.title}
                      value={spacetype.title}
                      checked={formData.spacetypes.some(
                        (el) => el.space_id === spacetype._id
                      )}
                      onChange={() =>
                        handleMultiSelectChange("spacetypes", {
                          space_id: spacetype._id,
                        })
                      }
                      className="mr-2 accent-teal-600"
                    />
                    {spacetype.title}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <button
            type="submit"
            className="w-full text-white py-2 rounded button focus:ring-4 focus:ring-teal-300 text-sm sm:text-base"
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
};

export default EntityRegistration;
