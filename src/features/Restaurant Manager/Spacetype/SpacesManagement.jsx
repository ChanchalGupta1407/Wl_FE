import React, { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import axios from "../../../axiosConfig";
import { IoEyeOutline } from "react-icons/io5";
import SpaceCard from "./SpaceCard";
import { useDispatch, useSelector } from "react-redux";
import AmenityAndSpaceCard from "../../../components/AmenityAndSpaceCard";
import { addSpace, removeSpace } from "../../../../restaurantSlice";
import { useGetSpaceMasterDataQuery } from "../../../services/spaceTypes/apiSpaceTypes";
import SaveAndNextButton from "../../../components/SaveAndNextButton";

const SpacesManagement = () => {
  const [showAlert, setShowAlert] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const spacesInStore = useSelector((store) => store.restaurantData.spaceTypes);
  const restaurantDetails = useSelector((store) => store.restaurantData.user);

  const { data: masterData, error, isLoading } = useGetSpaceMasterDataQuery();
  const [selectedSpaces, setSelectedSpaces] = useState(spacesInStore);

  // Handle adding and removing spaces, ensuring no duplicates
  const addOrRemoveSpace = (spaceName) => {
    if (spacesInStore.includes(spaceName)) {
      dispatch(removeSpace(spaceName));
    } else {
      dispatch(addSpace(spaceName));
    }
  };

  const handleClickSpace = (spaceName) => {
    setSelectedSpaces((prevItems) => {
      if (selectedSpaces.includes(spaceName)) {
        return selectedSpaces.filter((item) => item != spaceName);
      } else {
        return [...prevItems, spaceName];
      }
    });
  };

  const handleFinishClick = () => {
    setShowAlert(true);
    setTimeout(() => {
      setShowAlert(false);
      navigate('/restaurant_manager/tableManagement');
    }, 4000);
  };

  // useEffect(() => {
  //   console.log("Selected Spaces >>>>", selectedSpaces);
  // }, [selectedSpaces]);

  // const handleNextClick = () => {
  //   navigate("/restaurant_manager/Audit")
  // };

  const handleBackClick = () => {
    navigate("/restaurant_manager/amenity");
  };

  // const spaces = [
  //   {
  //     img: "./../../public/dice.png",
  //     title: "Game Zone",
  //   },
  //   {
  //     img: "./../../public/pet.png",
  //     title: "Pet-Friendly",
  //   },
  //   {
  //     img: "./../../public/eco-friendly.png",
  //     title: "Nature-Friendly",
  //   },
  //   {
  //     img: "./../../public/coffee-cup.png",
  //     title: "Cafe",
  //   },
  //   {
  //     img: "./../../public/tray.png",
  //     title: "Restaurant",
  //   },
  //   {
  //     img: "./../../public/hotel-bed.png",
  //     title: "Hotel",
  //   },
  //   {
  //     img: "./../../public/live-music.png",
  //     title: "Live Music",
  //   },
  //   {
  //     img: "./../../public/live-sports.png",
  //     title: "Live Sports",
  //   },
  //   {
  //     img: "./../../public/bar-counter.png",
  //     title: "Bar",
  //   },
  // ];

  const spaces = masterData?.data;


  return (
    <div className="w-full min-h-screen">
      <div className="sticky top-0 z-20 bg-white shadow-xl  border-b-2 border-t-2 border-r-2 border-gray-400">
        <h2 className="text-3xl text-black text-center font-bold  pt-3 mb-4">
          Space Management
        </h2>
      </div>
      <div className="mx-44 my-10">
        <div>
          <button
            className="text-lg text-red-800 hover:underline font-semibold"
            onClick={handleBackClick}
          >
            {" "}
            {"< "} Back
          </button>
        </div>
        <div className="p-4 flex flex-wrap justify-start">
          {spaces && spaces.map((space) => (
            <AmenityAndSpaceCard
              key={space.title}
              isAmenitiesOrSpace="spaces"
              img={space.img}
              title={space.title}
              addOrRemoveAmenityOrSpace={addOrRemoveSpace}
              handleClickAmenityOrSpace={handleClickSpace}
              selectedAmenitiesOrSpace={selectedSpaces}
            />
          ))}
        </div>
        {restaurantDetails.newUser && <SaveAndNextButton label="Save and Next" navigationHandler={handleFinishClick} type={""}/>}
             {!restaurantDetails.newUser && <SaveAndNextButton label="Save" navigationHandler={""} type={""}/>}
      </div>
      {showAlert && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-green-600 text-white font-bold px-4 py-2 rounded">
          Your changes have been updated !
        </div>
      )}
    </div>
  );
};

export default SpacesManagement;
