import React from 'react';
import styled from 'styled-components';
import Icon from './Icon/Icon';

const Card = styled.div`
  position: relative;
  width: 140px;
  height: 140px;
  overflow: hidden;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
  margin: 10px;
  border: 1px dashed rgba(50, 69, 88, 0.5);
  background-color: #f7fafc; /* Tailwind CSS gray-100 equivalent */
`;

const AddImageCard = ({ handleFileUpload, fileName, onImageUploadSuccess }) => {
  const onFileChange = async (event) => {
    const imageUrl = await handleFileUpload(event);
    if (imageUrl && onImageUploadSuccess) {
      onImageUploadSuccess(imageUrl);
    }
  };

  return (
    <Card>
      <div className="w-full h-full gap-2 flex flex-col justify-center items-center text-center px-2">
        {/* Hidden file input */}
        <input type="file" onChange={onFileChange} style={{ display: 'none' }} id="fileInput" />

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

        <p className="text-xs text-gray-500">
          Upload an image up to <span className="font-semibold">2MB</span>
        </p>
        {fileName && (
          <div style={{ color: '#808080' }} className="text-xs truncate max-w-[120px]">
            {fileName}
          </div>
        )}
      </div>
    </Card>
  );
};

export default AddImageCard;
