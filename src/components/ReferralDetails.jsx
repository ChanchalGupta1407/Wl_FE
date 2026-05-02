import React, { useState } from 'react';
import { useGetAmenityMasterDataQuery } from '@/store/services/entityManagerApi';
import { useGetSpaceMasterDataQuery } from '@/store/services/entityManagerApi';
import { FaEdit } from 'react-icons/fa';
import { GiCancel } from 'react-icons/gi';
import Icon from './Icon/Icon';
import { useEditReferralActionsMutation } from '@/store/services/referralPartnerApi';
import Button from './common/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../features/BookingOverview/ui/select';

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
      ? entity.images
          .map((img) => {
            if (typeof img === 'string') {
              return img; // Already a URL, use directly
            } else if (img instanceof Blob || img instanceof File) {
              return URL.createObjectURL(img); // Newly uploaded File/Blob
            }
            return null; // Handle unexpected types gracefully
          })
          .filter(Boolean)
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

  const amenities = masterDataAmenities?.masterData || [];

  const spaceTypes = masterDataSpaceTypes?.masterData || [];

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

  // const validateFields = () => {
  //   const newErrors = {};

  //   if (!/^\d{10}$/.test(editedEntity.contactNumber)) {
  //     newErrors.contactNumber = 'Contact number must be 10 digits.';
  //   }

  //   if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(editedEntity.email)) {
  //     newErrors.email = 'Enter a valid email address.';
  //   }

  //   if (!editedEntity.status) {
  //     newErrors.status = 'Status is required.';
  //   }

  //   setErrors(newErrors);
  //   return Object.keys(newErrors).length === 0;
  // };

  const handleSave = async () => {
    try {
      const entityId = entity?._id || editedEntity?._id;
      if (!entityId) {
        console.error('Entity ID missing');
        return;
      }

      const cleanedData = {
        ...editedEntity,

        // FIX 1: entity.status — only 'Open' or 'Closed' allowed
        status:
          editedEntity.status === 'Open' || editedEntity.status === 'Closed'
            ? editedEntity.status
            : 'Closed', // fallback safe value

        // FIX 2: amenities conversion
        amenities: (editedEntity.amenities || []).map((item) => {
          if (typeof item === 'object') return item;

          return {
            amenity: item,
            status: 'Pending', // only valid enum
            isVerified: false,
            verificationResult: '',
            imageUrl: '',
          };
        }),

        // FIX 3: spacetypes conversion
        spacetypes: (editedEntity.spacetypes || []).map((item) => {
          if (typeof item === 'object') return item;

          return {
            spacetype: item,
            status: 'Pending', // only valid enum
            isVerified: false,
            verificationResult: '',
            imageUrl: '',
          };
        }),
      };

      await editReferralActions({
        entityId,
        data: cleanedData,
      }).unwrap();

      onEdit(cleanedData);
      onClose();
    } catch (error) {
      console.error('Failed to update entity:', error);
    }
  };

  const handleEditClick = () => {
    seteditDisable((prev) => !prev);
  };

  return (
    <div className="fixed inset-0 z-50 flex  items-center justify-end">
      <div onClick={onClose} className="absolute inset-0 bg-black opacity-50 cursor-pointer"></div>
      <div className="relative bg-white w-full md:w-2/3 lg:w-1/3 h-full shadow-lg transform transition-transform duration-300 ease-in-out translate-x-0">
        <div className="my-2">
          <div>
            <Button onClick={onClose} className="absolute top-2 right-6 text-color text-2xl ">
              <GiCancel />
            </Button>
          </div>
          <div>
            <Button
              onClick={handleEditClick}
              className="absolute top-2  border-[#0d9488] mx-3 text-color text-2xl "
            >
              <FaEdit />
            </Button>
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
                <Select
                  variant="legacy"
                  value={editedEntity.status}
                  onValueChange={(val) => handleChange('status', val)}
                >
                  <SelectTrigger
                    disabled={editDisable}
                    className={`border rounded-lg px-3 py-2 text-sm lg:text-base ${
                      editDisable ? 'bg-gray-200 cursor-not-allowed' : 'bg-white'
                    }`}
                  >
                    <SelectValue placeholder="Select Status" />
                  </SelectTrigger>

                  {!editDisable && (
                    <SelectContent>
                      {statusOptions.map((status) => (
                        <SelectItem key={status} value={status}>
                          {status}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  )}
                </Select>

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
                      <Button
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
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col text-base xl:text-lg">
                <label className="font-semibold text-gray-700">Amenities:</label>
                <div className="space-y-2">
                  {amenities.map((amenity) => {
                    return (
                      <div key={amenity._id} className="flex items-center">
                        <input
                          type="checkbox"
                          disabled={editDisable}
                          checked={editedEntity.amenities.includes(amenity._id)}
                          onChange={() => handleCheckboxChange('amenities', amenity._id)}
                          className="mr-2 accent-teal-600 "
                        />
                        {amenity.icon && <Icon name={amenity.icon} size="lg" className="mr-1" />}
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
                    return (
                      <div key={spacetype._id} className="flex items-center">
                        <input
                          type="checkbox"
                          disabled={editDisable}
                          checked={editedEntity.spacetypes.includes(spacetype._id)}
                          onChange={() => handleCheckboxChange('spacetypes', spacetype._id)}
                          className="mr-2 accent-teal-600"
                        />
                        {spacetype.icon && (
                          <Icon name={spacetype.icon} size="lg" className="mr-1" />
                        )}
                        <span className="text-sm lg:text-base">{spacetype.title}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-around items-center space-x-4">
              <Button
                onClick={handleSave}
                disabled={editDisable}
                className={` text-teal-800 bg-teal-100 px-6 py-3 rounded-lg shadow-md transform transition duration-300 ease-in-out ${
                  editDisable ? 'bg-gray-200 hover:bg-slate-200' : 'button'
                }`}
              >
                Save
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReferralDetails;
