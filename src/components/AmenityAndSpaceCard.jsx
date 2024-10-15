import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addAmenities } from "../../restaurantSlice";

const AmenityAndSpaceCard = ({
  isAmenitiesOrSpaces,
  img,
  title,
  addOrRemoveAmenityOrSpace,
  handleClickAmenityOrSpace,
  selectedAmenitiesOrSpace,
}) => {
  let storeData = [];
  if (isAmenitiesOrSpaces === "amenities") {
    storeData = useSelector((store) => store.restaurantData.amenities);
  } else if (isAmenitiesOrSpaces === "spaces") {
    storeData = useSelector((store) => store.restaurantData.spaceTypes);
  }

  const notSelectedCssString =
    "p-4 m-4 border-2 shadow-lg w-48 h-48 items-center hover:border-red-800 hover:cursor-pointer";
  const selectedCssString =
    "p-4 m-4 border-[4px] w-48 h-48 items-center border-red-800 border-red-800 hover:cursor-pointer";

  const handleClick = (title) => {
    handleClickAmenityOrSpace(title);
    addOrRemoveAmenityOrSpace(title);
  };

  const ifExistsInStore = (title) => {
    return storeData.includes(title);
  };

  return (
    <div
      className={`${
        ifExistsInStore(title) || selectedAmenitiesOrSpace.includes(title)
          ? selectedCssString
          : notSelectedCssString
      }`}
      onClick={() => handleClick(title)}
    >
      <div className="h-[80%] flex justify-center items-center">
        <img src={img} className="" />
      </div>
      <div className="h-[20%] flex justify-center items-center text-xl font-bold">
        {title}
      </div>
    </div>
  );
};

export default AmenityAndSpaceCard;
