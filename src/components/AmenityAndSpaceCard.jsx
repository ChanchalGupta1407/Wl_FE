import { useSelector } from "react-redux";

const AmenityAndSpaceCard = ({
  isAmenitiesOrSpace,
  img,
  title,
  handleClickAmenityOrSpace,
  selected,
  status,
  isNew,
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

  const baseCss =
    "p-2 lg:p-4 m-2 lg:m-4 border-4 shadow-lg w-36 h-36 lg:w-48 lg:h-48 items-center hover:cursor-pointer";

  const statusColors = {
    Pending: "border-orange-400  hover:border-orange-500",
    Approved: "border-green-400  hover:border-green-500",
    New: "border-teal-400  hover:border-teal-500",
    Default: "border-gray-300 bg-white hover:border-teal-500",
  };

  const selectedCss =
    isNew && selected
      ? statusColors.New
      : statusColors[status] || statusColors.Default;

  const cssString = `${baseCss} ${
    selected ? selectedCss : statusColors.Default
  }`;

  const handleClick = () => {
    handleClickAmenityOrSpace(title);
  };

  return (
    <div className={cssString} onClick={handleClick}>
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
