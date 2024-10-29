import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

const AmenityAndSpaceCard = ({
  isAmenitiesOrSpace,
  img,
  title,
  handleClickAmenityOrSpace,
  selected,
}) => {
  let fetchedAmenitiesOrSpaces = [];
  if (isAmenitiesOrSpace === "amenities") {
    fetchedAmenitiesOrSpaces = useSelector(
      (store) => store.restaurantData.user.amenities
    );
  } else if (isAmenitiesOrSpace === "spaces") {
    fetchedAmenitiesOrSpaces = useSelector(
      (store) => store.restaurantData.user.spaceTypes
    );
  }

  const notSelectedCssString =
    "p-2 lg:p-4 m-2 lg:m-4 border-2 shadow-lg w-36 h-36 lg:w-48 lg:h-48 items-center hover:border-[#20B08E] hover:cursor-pointer";
  const selectedCssString =
    "p-2 lg:p-4 m-2 lg:m-4 border-[4px] w-36 h-36 lg:w-48 lg:h-48 items-center border-[#20B08E] border-[#20B08E] hover:cursor-pointer";

  const handleClick = (title) => {
    handleClickAmenityOrSpace(title);
  };

  return (
    <div
      className={`${selected ? selectedCssString : notSelectedCssString}`}
      onClick={() => handleClick(title)}
    >
      <div className="h-[80%] flex justify-center items-center">
        <img src={img} className="h-12 w-12 md:h-auto md:w-auto" />
      </div>
      <div className="h-[20%] flex justify-center items-center text-md lg:text-xl font-bold">
        {title}
      </div>
    </div>
  );
};

export default AmenityAndSpaceCard;
