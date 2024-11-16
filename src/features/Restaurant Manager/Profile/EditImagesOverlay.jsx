import React, { useState } from 'react';
import ImageCard from '../../../components/ImageCard';
import AddImageCard from '../../../components/AddImageCard';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';


const EditImagesOverlay = ({ images, togglePopup, handleFileUpload, fileName, handleNoImages, isOpen }) => {

  const handleClick = () => {
    toast.success("Images saved successfully!", {
      position: "top-right",
      autoClose: 5000,
      // hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      style: {
        whiteSpace: "nowrap",
        overflow: "hidden",
        textOverflow: "ellipsis",
        width: "100%",
      },
    });
    togglePopup();
    handleNoImages();
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-40"></div>}
      <dialog
        id="custom-backdrop"
        open={isOpen}
        className="custom-backdrop rounded-2xl p-6 w-[90%] sm:w-[80%] md:w-[70%] lg:w-[60%] xl:w-[50%] max-w-lg mx-auto z-50 max-h-[80vh] overflow-y-auto"
      >
        <div>
          <div className="flex flex-wrap justify-center sm:justify-start gap-4">
            {images.map((image, index) => (
              <ImageCard key={index} imageUrl={image} />
            ))}
            <AddImageCard handleFileUpload={handleFileUpload} fileName={fileName} />
          </div>
          <div className="flex justify-end mt-6 space-x-4 temp">
            <button onClick={togglePopup} className="button font-bold py-2 px-4 rounded">
              Cancel
            </button>
            <button onClick={handleClick} className="button text-white font-bold py-2 px-4 rounded">
              Save
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
};

export default EditImagesOverlay;
