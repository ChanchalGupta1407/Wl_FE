import React from 'react';
import Icon from './Icon/Icon';

const AddImageCard = ({ handleFileUpload, fileName, onImageUploadSuccess }) => {
  const onFileChange = async (event) => {
    const imageUrl = await handleFileUpload(event);
    if (imageUrl && onImageUploadSuccess) {
      onImageUploadSuccess(imageUrl);
    }
  };

  return (
    <div className="relative w-[140px] h-[140px] overflow-hidden rounded-lg shadow-md m-[10px] border border-dashed border-[#324558]/50 bg-gray-50">
      <div className="w-full h-full gap-2 flex flex-col justify-center items-center text-center px-2">
        {/* Hidden file input */}
        <input type="file" onChange={onFileChange} className="hidden" id="fileInput" />

        {/* Label for Add Images */}
        <label htmlFor="fileInput" className="hover:cursor-pointer">
          <div className="flex justify-center">
            {/* Replace GrGallery with Icon ImageGallery */}
            <Icon name="ImageGallery" className="text-color" style={{ width: 30, height: 30 }} />
          </div>
          <div style={{ color: '#808080' }} className="hover:cursor-pointer">
            Add Images
          </div>
        </label>

        <p className="text-xs text-gray">
          Upload an image up to <span className="font-semibold">2MB</span>
        </p>
        {fileName && (
          <div style={{ color: '#808080' }} className="text-xs truncate max-w-[120px]">
            {fileName}
          </div>
        )}
      </div>
    </div>
  );
};

export default AddImageCard;
