// import { useSelector } from "react-redux";

// const AmenityAndSpaceCard = ({
//   isAmenitiesOrSpace,
//   img,
//   title,
//   handleClickAmenityOrSpace,
//   selected,
//   status,
//   isNew,
// }) => {
//   let fetchedAmenitiesOrSpaces = [];
//   if (isAmenitiesOrSpace === "amenities") {
//     fetchedAmenitiesOrSpaces = useSelector(
//       (store) => store.entityData.user.amenities
//     );
//   } else if (isAmenitiesOrSpace === "spaces") {
//     fetchedAmenitiesOrSpaces = useSelector(
//       (store) => store.entityData.user.spaceTypes
//     );
//   }

//   const baseCss =
//     "p-2 lg:p-4 m-2 lg:m-4 border-4 shadow-lg w-36 h-36 lg:w-48 lg:h-48 items-center hover:cursor-pointer";

//   const statusColors = {
//     Pending: "border-orange-400  hover:border-orange-500",
//     Approved: "border-green-400  hover:border-green-500",
//     New: "border-teal-400  hover:border-teal-500",
//     Default: "border-gray-300 bg-white hover:border-teal-500",
//   };

//   const selectedCss =
//     isNew && selected
//       ? statusColors.New
//       : statusColors[status] || statusColors.Default;

//   const cssString = `${baseCss} ${
//     selected ? selectedCss : statusColors.Default
//   }`;

//   const handleClick = () => {
//     handleClickAmenityOrSpace(title);
//   };

//   return (
//     <div className={cssString} onClick={handleClick}>
//       <div className="h-[80%] flex justify-center items-center">
//         <img src={img} className="h-12 w-12 md:h-auto md:w-auto" />
//       </div>
//       <div className="h-[20%] flex justify-center items-center text-md lg:text-xl font-bold">
//         {title}
//       </div>
//     </div>
//   );
// };

// export default AmenityAndSpaceCard;

import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import Switch from "./Switch";
import ConfirmModal from "./ConfirmModal";

const AmenityAndSpaceCard = ({
  isAmenitiesOrSpace,
  img,
  title,
  handleClickAmenityOrSpace,
  selected,
  status,
  isNew,
}) => {
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingChecked, setPendingChecked] = useState(null);
  const [tempChecked, setTempChecked] = useState(selected);

  useEffect(() => {
    setTempChecked(selected);
  }, [selected]);

  let fetchedAmenitiesOrSpaces = [];
  if (isAmenitiesOrSpace === "amenities") {
    fetchedAmenitiesOrSpaces = useSelector(
      (store) => store.entityData.user.amenities
    );
  } else if (isAmenitiesOrSpace === "spaces") {
    fetchedAmenitiesOrSpaces = useSelector(
      (store) => store.entityData.user.spaceTypes
    );
  }

  const handleToggle = () => {
    setPendingChecked(!selected);
    setShowConfirm(true);
  };

  const handleConfirm = () => {
    handleClickAmenityOrSpace();
    setTempChecked(pendingChecked);
    setShowConfirm(false);
  };

  const handleCancel = () => {
    setPendingChecked(null);
    setShowConfirm(false);
  };

  const confirmationMessage = pendingChecked
    ? "Are you sure you want to activate this?"
    : "Are you sure you want to deactivate this?";

  const amenityIcon = (
    <img src={img} className="h-3 w-5 md:h-6 md:w-6" alt={title} />
  );

  const description = isNew
    ? "Newly added"
    : status
    ? `Status: ${status}`
    : "Available option";

  return (
    <>
      <div
        className={`group transition-all duration-300 cursor-pointer border-2 rounded-lg ${
          selected
            ? "border-primary shadow-lg"
            : "hover:border-primary hover:shadow-md border-gray-200"
        }`}
        onClick={handleClickAmenityOrSpace}
      >
        <div className="p-6 xl:p-4 transition-transform duration-200 ease-in-out group-hover:scale-[1.01]">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div
                className={`p-3 rounded-lg ${
                  selected
                    ? "bg-primary text-white"
                    : "bg-primary/10 text-primary"
                } transition-colors duration-300`}
              >
                {amenityIcon}
              </div>
              <div>
                <h3 className="font-semibold md:text-lg text-gray-900 mb-1">
                  {title}
                </h3>
                <p className="text-sm text-gray-600">{description}</p>
              </div>
            </div>

            <div onClick={(e) => e.stopPropagation()}>
              <Switch
                checked={tempChecked}
                onChange={handleToggle}
                disabled={showConfirm}
                size="medium"
                className={`ml-1 md:mr-1 transition-transform duration-200 ${
                  showConfirm ? "opacity-50 cursor-not-allowed" : ""
                }`}
              />
            </div>
          </div>
        </div>
      </div>

      {showConfirm && (
        <ConfirmModal
          message={confirmationMessage}
          onConfirm={handleConfirm}
          onCancel={handleCancel}
        />
      )}
    </>
  );
};

export default AmenityAndSpaceCard;
