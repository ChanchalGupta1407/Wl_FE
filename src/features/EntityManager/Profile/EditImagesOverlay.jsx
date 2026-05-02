import { useDispatch } from 'react-redux';
import React, { useState, useEffect } from 'react';
import ImageCard from '../../../components/ImageCard';
import AddImageCard from '../../../components/AddImageCard';
import { useUpdateEntityDetailsMutation } from '@/store/services/entityManagerApi';
import toastService from '../../../utils/toastService';

const EditImagesOverlay = ({
  images: propImages, // Rename prop to avoid conflict with local state
  togglePopup,
  handleFileUpload,
  fileName,
  handleNoImages,
  isOpen,
  entityId,
  entityData,
  setEntityData,
  isProfileImageUploading,
}) => {
  const dispatch = useDispatch();
  const [updateEntityDetails] = useUpdateEntityDetailsMutation();
  const [localImages, setLocalImages] = useState([]);
  const [localOptimizedImages, setLocalOptimizedImages] = useState([]);
  const hasImageChanges =
    propImages.length !== localImages.length ||
    propImages.some((img) => !localImages.includes(img)) ||
    (entityData?.optimizedImages || []).length !== localOptimizedImages.length;

  const isSaveDisabled = isProfileImageUploading || localImages.length === 0 || !hasImageChanges;

  useEffect(() => {
    if (isOpen) {
      setLocalImages(propImages || []);
      setLocalOptimizedImages(entityData?.optimizedImages || []);
    }
  }, [isOpen, propImages, entityData?.optimizedImages]);

  const handleRemoveImage = (imageUrl, index) => {
    const updatedImages = localImages.filter((_, i) => i !== index);
    const updatedOptimizedImages = localOptimizedImages.filter((_, i) => i !== index);
    setLocalImages(updatedImages);
    setLocalOptimizedImages(updatedOptimizedImages);
  };

  const handleSave = async () => {
    try {
      await updateEntityDetails({
        entityID: entityId,
        body: {
          images: localImages,
          optimizedImages: localOptimizedImages
        }
      }).unwrap();
      setEntityData((prev) => ({
        ...prev,
        images: localImages,
        optimizedImages: localOptimizedImages
      })); // Update parent state on successful save
      toastService.success('Images updated successfully!');
      handleNoImages(localImages.length === 0);
      togglePopup();
    } catch (error) {
      console.error('Error updating images:', error);
      toastService.error('Failed to update images');
    }
  };

  const handleCancel = () => {
    togglePopup();
    // Discard local changes by not updating parent state
    handleNoImages(propImages.length === 0);
  };

  // This function will be called from Profile.jsx after a successful upload
  const handleImageUploadSuccess = (result) => {
    const { fileUrl, optimizedImageUrl } = result;
    setLocalImages((prev) => [...prev, fileUrl]);
    setLocalOptimizedImages((prev) => [...prev, optimizedImageUrl]);
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 bg-opacity-50 z-40"></div>}
      <dialog
        id="custom-backdrop"
        open={isOpen}
        className="custom-backdrop rounded-2xl bg-white p-4 md:p-6 md:mx-auto z-50 overflow-y-auto fixed inset-x-2 md:inset-x-auto md:left-1/2 md:-translate-x-1/2 top-4 md:top-[15rem] bottom-4 md:bottom-auto md:max-h-[calc(100vh-10rem)] md:w-[min(640px,90vw)]"
      >
        <div className="flex flex-col h-full">
          {/* Scrollable image grid */}
          <div className="flex-1 overflow-y-auto flex flex-wrap justify-center gap-4 min-h-[120px] max-h-[45vh]">
            {localImages.map((image, index) => (
              <ImageCard key={index} imageUrl={image} onRemove={(img) => handleRemoveImage(img, index)} />
            ))}
            <AddImageCard
              handleFileUpload={handleFileUpload}
              fileName={fileName}
              onImageUploadSuccess={handleImageUploadSuccess}
            />
          </div>
          {/* Sticky action buttons */}
          <div className="flex justify-end mt-6 space-x-4 temp sticky bottom-0 bg-white pt-4 pb-2 z-10">
            <button onClick={handleCancel} className="button font-bold py-2 px-4 rounded">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isSaveDisabled}
              className={`button bg-[#0d9488] text-white font-bold py-2 px-4 rounded 
    ${isSaveDisabled ? 'opacity-50 cursor-not-allowed' : ''}
  `}
            >
              {isProfileImageUploading ? 'Uploading...' : 'Save'}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
};

export default EditImagesOverlay;
