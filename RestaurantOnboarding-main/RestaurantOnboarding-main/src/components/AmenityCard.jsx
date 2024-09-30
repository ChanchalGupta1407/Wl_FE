import React, { useState } from 'react';

const AmenityCard = ({ icon, title }) => {
  const [isSelected, setIsSelected] = useState(false);

  const notSelectedCssString = "p-4 m-4 border-2 shadow-lg w-48 h-48 items-center hover:border-red-800 hover:cursor-pointer";
  const selectedCssString = "p-4 m-4 border-[4px] w-48 h-48 items-center border-red-800 border-red-800 hover:cursor-pointer";

  const handleClick = () => {
    setIsSelected(!isSelected);
  };

  return (
    <div className={`${isSelected ? selectedCssString : notSelectedCssString}`} onClick={handleClick}>
      <div className='h-[80%] flex justify-center items-center'>
        {icon}
      </div>
      <div className='h-[20%] flex justify-center items-center text-xl font-bold'>
        {title}
      </div>
    </div>
  );
};

export default AmenityCard;
