import React, { useState } from 'react'

const SpaceCard = ({image, title}) => {
    const [isSelected, setIsSelected] = useState(false);

    const notSelectedCssString = "p-2 m-4 border-2 shadow-lg w-48 h-48 items-center hover:border-[#20B08E] hover:cursor-pointer";
  const selectedCssString = "p-2 m-4 border-[4px] w-48 h-48 items-center border-[#20B08E] border-[#20B08E] hover:cursor-pointer";

    const handleClick = () => {
        setIsSelected(!isSelected);
    }
    
      return (
        <div className={`${isSelected ? selectedCssString : notSelectedCssString}`} onClick={handleClick}>
      <div className='h-[70%] flex justify-center items-center overflow-hidden object-cover'>
        <img src={image} />
      </div> 
      <div className='h-[30%] flex justify-center items-center text-xl font-bold'>
        {title}
      </div>
    </div>
    
      )
}

export default SpaceCard
