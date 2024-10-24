import React, { useState } from 'react';
import ImageCard from '../../../components/ImageCard';
import AddImageCard from '../../../components/AddImageCard';

const EditImagesOverlay = ({ images, togglePopup, handleFileUpload, fileName, handleNoImages }) => {

  const handleClick = () => {
    togglePopup();
    handleNoImages();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-4xl h-3/4 overflow-y-auto flex flex-col justify-between">
        <div className="flex justify-start flex-wrap">
          {images.map((image, index) => (
            <ImageCard key={index} imageUrl={image} />
          ))}
          <AddImageCard  handleFileUpload={handleFileUpload} fileName={fileName} />
        </div>

        <div className='flex justify-end bottom-0'>
          <div>
            <button className='bg-[#20B08E] px-6 py-2 w-24 text-white font-semibold rounded-md mx-2' onClick={togglePopup}>
              Cancel
            </button>
            </div>
            <div>
              <button  className='bg-[#20B08E] px-6 py-2 w-24 text-white font-semibold rounded-md mx-2' onClick={handleClick}>
                Save
              </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default EditImagesOverlay;
