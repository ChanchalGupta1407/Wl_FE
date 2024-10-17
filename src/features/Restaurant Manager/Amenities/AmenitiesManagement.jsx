import React, { useEffect, useState } from "react";
import AmenityAndSpaceCard from "../../../components/AmenityAndSpaceCard";
import { FaWifi } from "react-icons/fa6";
import { LuParkingCircle } from "react-icons/lu";
import { MdOutlinePets } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { FaRestroom } from "react-icons/fa";
import { TbHours24 } from "react-icons/tb";
import { FaWheelchair } from "react-icons/fa6";
import { PiPlugChargingFill } from "react-icons/pi";
import { MdMeetingRoom } from "react-icons/md";
import { FaBottleWater } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { addAmenities, removeAmenity } from "../../../../restaurantSlice";

const AmenitiesManagement = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const amenitiesInStore = useSelector(
    (store) => store.restaurantData.amenities
  );
  const [selectedAmenities, setSelectedAmenities] = useState(amenitiesInStore);

  // Handle adding and removing amenities, ensuring no duplicates
  const addOrRemoveAmenity = (amenityName) => {
    if (amenitiesInStore.includes(amenityName)) {
      dispatch(removeAmenity(amenityName));
    } else {
      dispatch(addAmenities(amenityName));
    }
  };

  const handleClickAmenity = (amenityName) => {
    setSelectedAmenities((prevItems) => {
      if (selectedAmenities.includes(amenityName)) {
        return selectedAmenities.filter((item) => item != amenityName);
      } else {
        return [...prevItems, amenityName];
      }
    });
  };
  const handleNextClick = () => {
    navigate("/restaurant_manager/space");
  };

  const handleBackClick = () => {
    navigate("/restaurant_manager/profile");
  };

  // Log selected amenities after each update
  useEffect(() => {
    console.log("Selected Amenities >>>>", selectedAmenities);
  }, [selectedAmenities]);

  const amenities = [
    {
      img: "./../../public/wifi.png",
      title: "Wifi",
    },

    { img: "./../../public/parking-area.png", title: "Parking" },

    { img: "./../../public/24-7.png", title: "24/7-Access" },
    {
      img: "./../../public/patient.png",
      title: "Wheel-Chair",
    },
    {
      img: "./../../public/power-plug.png",
      title: "Charging Plugs",
    },
    {
      img: "./../../public/meeting.png",
      title: "Meeting Rooms",
    },
    { img: "./../../public/restroom.png", title: "Restrooms" },
    {
      img: "./../../public/water.png",
      title: "Mineral Water",
    },
  ];

  return (
    <div className="w-full h-full min-h-screen bg-gray-100">
      <div className="sticky top-0 z-40 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
          Amenity Management
        </h2>
      </div>
      <div className="mx-44 my-10">
        <div>
          <button
            className="text-lg text-red-800 hover:underline font-semibold"
            onClick={handleBackClick}
          >
            {"< "} Back
          </button>
        </div>
        <div className="p-4 flex flex-wrap justify-start">
          {amenities.map((amenity) => (
            <AmenityAndSpaceCard
              key={amenity.title}
              isAmenitiesOrSpace="amenities"
              img={amenity.img}
              title={amenity.title}
              addOrRemoveAmenityOrSpace={addOrRemoveAmenity}
              handleClickAmenityOrSpace={handleClickAmenity}
              selectedAmenitiesOrSpace={selectedAmenities}
            />
          ))}
        </div>
        <div className="flex justify-end">
          <button
            className="bg-red-800 text-white text-xl px-6 py-2 rounded-lg"
            onClick={handleNextClick}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default AmenitiesManagement;
