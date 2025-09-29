import { useDispatch } from 'react-redux';
import ImageCard from '../../../components/ImageCard';
import AddImageCard from '../../../components/AddImageCard';
import { removeUserImage } from '@/store/slices/entityDataSlice';
import { useUpdateEntityDetailsMutation } from '@/store/services/entityManagerApi';
import toastService from '../../../utils/toastService';

const EditImagesOverlay = ({
  images,
  togglePopup,
  handleFileUpload,
  fileName,
  handleNoImages,
  isOpen,
  entityId,
  entityData,
  setEntityData,
}) => {
  const dispatch = useDispatch();
  const [updateEntityDetails] = useUpdateEntityDetailsMutation();

  const handleRemoveImage = async (imageUrl) => {
    try {
      dispatch(removeUserImage(imageUrl));
      const updatedImages = images.filter((img) => img !== imageUrl);
      setEntityData((prev) => ({ ...prev, images: updatedImages }));
      await updateEntityDetails({ entityID: entityId, body: { images: updatedImages } }).unwrap();
      toastService.success('Image removed successfully!');
      handleNoImages(updatedImages.length === 0);
    } catch (error) {
      console.error('Error removing image:', error);
      toastService.error('Failed to remove image');
    }
  };

  const handleSave = async () => {
    togglePopup();
    await updateEntityDetails({ entityID: entityId, body: { images: entityData.images } }).unwrap();
  };

  const handleCancel = () => {
    togglePopup();
    handleNoImages(entityData.images.length > 0);
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-[#121112e6] bg-opacity-50 z-40"></div>}
      <dialog
        id="custom-backdrop"
        open={isOpen}
        className="custom-backdrop rounded-2xl p-6  max-w-md mx-auto z-50 overflow-y-auto top-[50px] bottom-[50px]"
      >
        <div>
          <div className="flex flex-wrap justify-center gap-4">
            {images.map((image, index) => (
              <ImageCard key={index} imageUrl={image} onRemove={handleRemoveImage} />
            ))}
            <AddImageCard handleFileUpload={handleFileUpload} fileName={fileName} />
          </div>
          <div className="flex justify-end mt-6 space-x-4 temp">
            <button onClick={handleCancel} className="button font-bold py-2 px-4 rounded">
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="button bg-primary text-white font-bold py-2 px-4 rounded"
            >
              Save
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
};

export default EditImagesOverlay;
