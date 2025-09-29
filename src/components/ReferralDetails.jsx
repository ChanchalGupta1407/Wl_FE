import React, { useState } from 'react';
import { useGetAmenityMasterDataQuery } from '@/store/services/entityManagerApi';
import { useGetSpaceMasterDataQuery } from '@/store/services/entityManagerApi';
import { FaEdit } from 'react-icons/fa';
import { GiCancel } from 'react-icons/gi';
import { useEditReferralActionsMutation } from '@/store/services/referralPartnerApi';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';

const statusOptions = ['Closed', 'Open'];

const ReferralDetails = ({ entity, onClose, onEdit }) => {
  const [editDisable, seteditDisable] = useState(true);
  const [editedEntity, setEditedEntity] = useState({
    ...entity,
    amenities: Array.isArray(entity.amenities)
      ? entity.amenities.filter((item) => item !== null)
      : [],
    spacetypes: Array.isArray(entity.spacetypes)
      ? entity.spacetypes.filter((item) => item !== null)
      : [],
    images: Array.isArray(entity.images) ? entity.images : [],
    filePreviews: Array.isArray(entity.images)
      ? entity.images.map((img) => URL.createObjectURL(img))
      : [],
    entity_id: entity.entity_id || '',
    address: entity.address || '',
    opening_time: entity.opening_time || '',
    closing_time: entity.closing_time || '',
    email: entity.email || '',
    status: entity.status || '',
    name: entity.name || '',
  });

  const { data: masterDataAmenities } = useGetAmenityMasterDataQuery();
  const { data: masterDataSpaceTypes } = useGetSpaceMasterDataQuery();
  const [editReferralActions] = useEditReferralActionsMutation();

  const amenities = masterDataAmenities ? masterDataAmenities.data : [];
  const amenitiesOptions = amenities ? amenities.map((item) => item.title) : [];

  const spaceTypes = masterDataSpaceTypes ? masterDataSpaceTypes.data : [];
  const spacetypesOptions = spaceTypes ? spaceTypes.map((item) => item.title) : [];

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setEditedEntity({
      ...editedEntity,
      [field]: value,
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    const filePreviews = files.map((file) => URL.createObjectURL(file));
    setEditedEntity((prevState) => ({
      ...prevState,
      images: [...prevState.images, ...files],
      filePreviews: [...prevState.filePreviews, ...filePreviews],
    }));
  };

  const handleCheckboxChange = (field, value) => {
    const updatedValues = editedEntity[field].includes(value)
      ? editedEntity[field].filter((item) => item !== value)
      : [...editedEntity[field], value];
    handleChange(field, updatedValues);
  };

  const validateFields = () => {
    const newErrors = {};

    if (!/^\d{10}$/.test(editedEntity.contactNumber)) {
      newErrors.contactNumber = 'Contact number must be 10 digits.';
    }

    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(editedEntity.email)) {
      newErrors.email = 'Enter a valid email address.';
    }

    if (!editedEntity.status) {
      newErrors.status = 'Status is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    try {
      const response = await editReferralActions(editedEntity).unwrap();
      onEdit(editedEntity);
      onClose();
    } catch (error) {
      console.error('Failed to update entity:', error);
    }
  };

  const handleEditClick = () => {
    seteditDisable((prev) => !prev);
  };

  // List of all FontAwesome icon names
  const allFontAwesomeIcons = Object.keys(fas)
    .filter((key) => key !== 'prefix' && key !== 'iconName' && key !== 'icon')
    .map((key) => fas[key].iconName);

  return (
    <div className="fixed inset-0 z-50 flex  items-center justify-end">
      <div onClick={onClose} className="absolute inset-0 bg-black opacity-50 cursor-pointer"></div>
      <div className="relative bg-white w-full md:w-2/3 lg:w-1/3 h-full shadow-lg transform transition-transform duration-300 ease-in-out translate-x-0">
        <div className="my-2">
          <div>
            <button onClick={onClose} className="absolute top-2 right-6 text-color text-2xl ">
              <GiCancel />
            </button>
          </div>
          <div>
            <button
              onClick={handleEditClick}
              className="absolute top-2  border-color mx-3 text-color text-2xl "
            >
              <FaEdit />
            </button>
          </div>
        </div>
        {editedEntity && (
          <div className="p-8 ml-2  overflow-y-auto h-full">
            <div className="space-y-5">
              <div className="flex flex-col text-base  xl:text-lg">
                <label className="font-semibold text-gray-700">Entity ID:</label>
                <input
                  type="text"
                  value={editedEntity.entity_id}
                  disabled
                  onChange={(e) => handleChange('entity_id', e.target.value)}
                  className="border rounded-lg px-3 py-2 text-gray-600 bg-gray-200 text-sm lg:text-base"
                />
              </div>
              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Entity Name:</label>
                <input
                  type="text"
                  value={editedEntity.name}
                  disabled={editDisable}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 text-sm lg:text-base ${
                    editDisable ? 'bg-gray-200' : 'bg-white'
                  }`}
                />
              </div>
              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Email:</label>
                <input
                  type="email"
                  value={editedEntity.email}
                  disabled={editDisable}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 text-sm lg:text-base ${
                    editDisable ? 'bg-gray-200' : 'bg-white'
                  }`}
                />
                {errors.email && <span className="text-red-600 text-sm">{errors.email}</span>}
              </div>
              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Address:</label>
                <input
                  type="text"
                  value={editedEntity.address}
                  disabled={editDisable}
                  onChange={(e) => handleChange('address', e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 text-sm lg:text-base ${
                    editDisable ? 'bg-gray-200' : 'bg-white'
                  }`}
                />
              </div>
              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Opening Time:</label>
                <input
                  type="time"
                  value={editedEntity.opening_time}
                  disabled={editDisable}
                  onChange={(e) => handleChange('opening_time', e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 text-sm lg:text-base ${
                    editDisable ? 'bg-gray-200' : 'bg-white'
                  }`}
                />
              </div>
              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Closing Time:</label>
                <input
                  type="time"
                  value={editedEntity.closing_time}
                  disabled={editDisable}
                  onChange={(e) => handleChange('closing_time', e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 text-sm lg:text-base ${
                    editDisable ? 'bg-gray-200' : 'bg-white'
                  }`}
                />
              </div>
              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Status:</label>
                <select
                  value={editedEntity.status}
                  disabled={editDisable}
                  onChange={(e) => handleChange('status', e.target.value)}
                  className={`border rounded-lg px-3 py-2 text-gray-600 text-sm lg:text-base ${
                    editDisable ? 'bg-gray-200' : 'bg-white'
                  }`}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                {errors.status && <span className="text-red-600 text-sm">{errors.status}</span>}
              </div>
              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Images:</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={editDisable}
                  onChange={handleImageChange}
                  className={`border rounded-lg px-3 py-2 text-gray-600 text-sm lg:text-base ${
                    editDisable ? 'bg-gray-200' : 'bg-white'
                  }`}
                />

                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {editedEntity.filePreviews.map((preview, index) => (
                    <div key={index} className="relative">
                      <img
                        src={preview}
                        alt={`image-preview-${index}`}
                        className="w-full h-auto object-cover overflow-hidden"
                      />
                      <button
                        onClick={() => {
                          const updatedFiles = editedEntity.images.filter((_, i) => i !== index);
                          const updatedPreviews = editedEntity.filePreviews.filter(
                            (_, i) => i !== index,
                          );
                          setEditedEntity({
                            ...editedEntity,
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

              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Amenities:</label>
                <div className="space-y-2">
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
                      <div key={amenity._id} className="flex items-center">
                        <input
                          type="checkbox"
                          disabled={editDisable}
                          checked={editedEntity.amenities.includes(amenity._id)}
                          onChange={() => handleCheckboxChange('amenities', amenity._id)}
                          className="mr-2 accent-teal-600 "
                        />
                        {DynamicIcon && (
                          <FontAwesomeIcon icon={DynamicIcon} size="lg" className="mr-1" />
                        )}
                        <span className="text-sm lg:text-base">{amenity.title}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Space Types:</label>
                <div className="space-y-2">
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
                      <div key={spacetype._id} className="flex items-center">
                        <input
                          type="checkbox"
                          disabled={editDisable}
                          checked={editedEntity.spacetypes.includes(spacetype._id)}
                          onChange={() => handleCheckboxChange('spacetypes', spacetype._id)}
                          className="mr-2 accent-teal-600"
                        />
                        {DynamicIcon && (
                          <FontAwesomeIcon icon={DynamicIcon} size="lg" className="mr-1" />
                        )}
                        <span className="text-sm lg:text-base">{spacetype.title}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-around items-center space-x-4">
              <button
                onClick={handleSave}
                disabled={editDisable}
                className={` text-teal-800 bg-teal-100 px-6 py-3 rounded-lg shadow-md transform transition duration-300 ease-in-out ${
                  editDisable ? 'bg-gray-200 hover:bg-slate-200' : 'button'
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
