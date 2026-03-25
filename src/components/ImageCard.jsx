import React from 'react';
import { IoMdClose } from 'react-icons/io';

const ImageCard = ({ imageUrl, onRemove }) => {
  return (
    <div className="relative w-[140px] h-[140px] overflow-hidden rounded-lg shadow-md m-[10px]">
      <img src={imageUrl} alt="Card Image" className="w-full h-full object-cover" />
      {onRemove && (
        <button
          onClick={() => onRemove(imageUrl)}
          className="absolute top-[6px] right-[6px] bg-red-500/90 text-white rounded-full w-6 h-6 flex items-center justify-center cursor-pointer transition-colors duration-200 hover:bg-red-600"
        >
          <IoMdClose size={14} />
        </button>
      )}
    </div>
  );
};

export default ImageCard;
