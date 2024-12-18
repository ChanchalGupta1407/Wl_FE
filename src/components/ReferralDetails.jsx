import React, { useState } from "react";
import { useGetAmenityMasterDataQuery } from "../services/Restaurant Manager/amenity/apiAmenity";
import { useGetSpaceMasterDataQuery } from "../services/Restaurant Manager/spaceTypes/apiSpaceTypes";
import { FaEdit } from "react-icons/fa";
import { GiCancel } from "react-icons/gi";
import { useEditReferralActionsMutation } from "../services/ReferralPartner/Referral Table/apiReferralTable";

const statusOptions = ["Closed", "Open"];

const ReferralDetails = ({ restaurant, onClose, onEdit }) => {
  const [editDisable, seteditDisable] = useState(true);
  const [editedRestaurant, setEditedRestaurant] = useState({
    ...restaurant,
    amenities: Array.isArray(restaurant.amenities) ? restaurant.amenities : [],
    spacetypes: Array.isArray(restaurant.spacetypes)
      ? restaurant.spacetypes
      : [],
    images: Array.isArray(restaurant.images) ? restaurant.images : [],
    filePreviews: Array.isArray(restaurant.images)
      ? restaurant.images.map((img) => URL.createObjectURL(img))
      : [],
    restaurant_id: restaurant.restaurant_id || "",
    address: restaurant.address || "",
    Opening_time: restaurant.opening_time || "",
    Closing_time: restaurant.closing_time || "",
    email: restaurant.email || "",
    status: restaurant.status || "",
    name: restaurant.name || ""
  });
  const {data: masterDataAmenities } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpaceTypes } = useGetSpaceMasterDataQuery();
  const [editReferralActions] = useEditReferralActionsMutation();

  const amenities = masterDataAmenities?.data;
  const amenitiesOptions = amenities ? amenities.map((item) => item.title) : [];

  const spaceTypes = masterDataSpaceTypes?.data;
  const spacetypesOptions = spaceTypes
    ? spaceTypes.map((item) => item.title)
    : [];

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setEditedRestaurant({
      ...editedRestaurant,
      [field]: value,
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const filePreviews = files.map((file) => URL.createObjectURL(file));
    setEditedRestaurant((prevState) => ({
      ...prevState,
      images: [...prevState.images, ...files],
      filePreviews: [...prevState.filePreviews, ...filePreviews],
    }));
  };

  const handleCheckboxChange = (field, value) => {
    const updatedValues = editedRestaurant[field].includes(value)
      ? editedRestaurant[field].filter((item) => item !== value)
      : [...editedRestaurant[field], value];
    handleChange(field, updatedValues);
  };

  const validateFields = () => {
    const newErrors = {};

    if (!/^\d{10}$/.test(editedRestaurant.contactNumber)) {
      newErrors.contactNumber = "Contact number must be 10 digits.";
    }

    if (
      !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(
        editedRestaurant.email
      )
    ) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!editedRestaurant.status) {
      newErrors.status = "Status is required.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // const handleSave = () => {
  //   if (validateFields()) {
  //     onEdit(editedRestaurant);
  //     onClose();
  //   }
  //   console.log(editedRestaurant);
  // };

  const handleSave = async () => {
    // if (validateFields()) {
      try {
        // Call the mutation and pass the edited restaurant data
        const response = await editReferralActions(editedRestaurant).unwrap();
        console.log("API Response:", response);
  
        // Invoke the onEdit callback and close the modal
        onEdit(editedRestaurant);
        onClose();
      } catch (error) {
        console.error("Failed to update restaurant:", error);
      }
    // }
    console.log(editedRestaurant);
  };
  
  const handleEditClick = () => {
    seteditDisable((prev) => !prev); 
  };

  return (
    <div className="fixed inset-0 z-50 flex  items-center justify-end">
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black opacity-50 cursor-pointer"
      ></div>
      <div className="relative bg-white w-full md:w-2/3 lg:w-1/3 h-full shadow-lg transform transition-transform duration-300 ease-in-out translate-x-0">
        <div className="my-2">
          <div>
            <button
              onClick={onClose}
              className="absolute top-2 right-6 text-color text-2xl "
            >
              <GiCancel />
            </button>
          </div>
          <div>
            <button
              onClick={handleEditClick}
              className="absolute top-2  border-colo mx-3 text-color text-2xl "
            >
              <FaEdit />
            </button>
          </div>
        </div>
        {editedRestaurant && (
          <div className="p-8 ml-2  overflow-y-auto h-full">
            <div className="space-y-5">     
              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">
                  Entity ID:
                </label>
                <input
                  type="text"
                  value={editedRestaurant.restaurant_id}
                  disabled
                  onChange={(e) =>
                    handleChange("restaurant_id", e.target.value)
                  }
                  className="border rounded-lg px-3 py-2 text-gray-600 bg-gray-200"
                  
                />
              </div>
              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">
                  Entity Name:
                </label>
                <input
                  type="text"
                  value={editedRestaurant.name}
                  disabled={editDisable}
                  onChange={(e) =>
                    handleChange("name", e.target.value)
                  }
                  className={`border rounded-lg px-3 py-2 text-gray-600 ${
                    editDisable ? "bg-gray-200" : "bg-white"
                  }`}
                />
              </div>
              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">Email:</label>
                <input
                  type="email"
                  value={editedRestaurant.email}
                  disabled={editDisable}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 ${
                    editDisable ? "bg-gray-200" : "bg-white"
                  }`}
                />
                {errors.email && (
                  <span className="text-red-600 text-sm">{errors.email}</span>
                )}
              </div>
              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">Address:</label>
                <input
                  type="text"
                  value={editedRestaurant.address}
                  disabled={editDisable}
                  onChange={(e) => handleChange("address", e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 ${
                    editDisable ? "bg-gray-200" : "bg-white"
                  }`}
                />
              </div>
              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">
                  Opening Time:
                </label>
                <input
                  type="time"
                  value={editedRestaurant.opening_time}
                  disabled={editDisable}
                  onChange={(e) => handleChange("opening_time", e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 ${
                    editDisable ? "bg-gray-200" : "bg-white"
                  }`}
                />
              </div>
              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">
                  Closing Time:
                </label>
                <input
                  type="time"
                  value={editedRestaurant.closing_time}
                  disabled={editDisable}
                  onChange={(e) => handleChange("closing_time", e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 ${
                    editDisable ? "bg-gray-200" : "bg-white"
                  }`}
                />
              </div>
              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">Status:</label>
                <select
                  value={editedRestaurant.status}
                  disabled={editDisable}
                  onChange={(e) => handleChange("status", e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 ${
                    editDisable ? "bg-gray-200" : "bg-white"
                  }`}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <span className="text-red-600 text-sm">{errors.status}</span>
                )}
              </div>
              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">Images:</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={editDisable}
                  onChange={handleImageChange}
                  className={`border rounded-lg px-3 py-2 text-gray-600 ${
                    editDisable ? "bg-gray-200" : "bg-white"
                  }`}
                />

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {editedRestaurant.filePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`image-preview-${index}`}
                        className="w-full h-auto object-cover overflow-hidden"
                      />
                      <button
                        onClick={() => {
                          const updatedFiles = editedRestaurant.images.filter(
                            (_, i) => i !== index
                          );
                          const updatedPreviews =
                            editedRestaurant.filePreviews.filter(
                              (_, i) => i !== index
                            );
                          setEditedRestaurant({
                            ...editedRestaurant,
                            images: updatedFiles,
                            filePreviews: updatedPreviews,
                          });
                        }}
                        className="absolute top-0 right-0 background text-white "
                      >
                        &times;
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">
                  Amenities:
                </label>
                <div className="space-y-2">
                  {amenitiesOptions.map((amenity) => (
                    <div key={amenity} className="flex items-center">
                      <input
                        type="checkbox"
                        disabled={editDisable}
                        checked={editedRestaurant.amenities.includes(amenity)}
                        onChange={() =>
                          handleCheckboxChange("amenities", amenity)
                        }
                        className="mr-2 accent-teal-600"
                      />
                      <span>{amenity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col text-lg">
                <label className="font-semibold text-gray-700">
                  Space Types:
                </label>
                <div className="space-y-2">
                  {spacetypesOptions.map((spacetype) => (
                    <div key={spacetype} className="flex items-center">
                      <input
                        type="checkbox"
                        disabled={editDisable}
                        checked={editedRestaurant.spacetypes.includes(
                          spacetype
                        )}
                        onChange={() =>
                          handleCheckboxChange("spacetypes", spacetype)
                        }
                        className="mr-2 accent-teal-600"
                      />
                      <span>{spacetype}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-around items-center space-x-4">
              <button
                onClick={handleSave}
                disabled={editDisable}
                className={` text-white px-6 py-3 rounded-lg shadow-md transform transition duration-300 ease-in-out ${
                  editDisable ? "bg-gray-200 hover:bg-slate-200" : "button"
                }`}
              >
                Save
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReferralDetails;
