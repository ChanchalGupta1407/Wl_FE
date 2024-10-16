import React, { useEffect, useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import axios from "../../../axiosConfig";
import { IoEyeOutline } from "react-icons/io5";
import SpaceCard from "./SpaceCard";

const SpacesManagement = () => {
  const [showAlert, setShowAlert] = useState(false);
  const navigate = useNavigate();

  // const handleClick = () => {
  //   setShowAlert(true);
  //   setTimeout(() => {
  //     setShowAlert(false);
  //   }, 4000);
  // };
  const handleNextClick = () => {
    navigate("/restaurant_manager/Audit")
  };

  const handleBackClick = () => {
    navigate("/restaurant_manager/amenity")
  };
  const spaces = [
    {
      image: "https://picsum.photos/200/300",
      title: "Conference Room"
    },
    {
      image: "https://picsum.photos/200/300",
      title: "Conference Room"
    },
    {
      image: "https://picsum.photos/200/300",
      title: "Conference Room"
    },
    {
      image: "https://picsum.photos/200/300",
      title: "Conference Room"
    },
    {
      image: "https://picsum.photos/200/300",
      title: "Conference Room"
    },
    {
      image: "https://picsum.photos/200/300",
      title: "Conference Room"
    },
    {
      image: "https://picsum.photos/200/300",
      title: "Conference Room"
    },
    {
      image: "https://picsum.photos/200/300",
      title: "Conference Room"
    }
  ]

  return (
    <div className="w-full min-h-screen">
      <div className="sticky top-0 z-20 bg-white shadow-xl  border-b-2 border-t-2 border-r-2 border-gray-400">
        <h2 className="text-3xl text-black text-center font-bold  pt-3 mb-4">
          Space Management
        </h2>
      </div>
      <div className="mx-44 my-10">
        <div>
          <button className="text-lg text-red-800 hover:underline font-semibold" onClick={handleBackClick}> {"< "} Back</button>
        </div>
        <div className="p-4 flex flex-wrap justify-start">
          {spaces.map((space) => (
            <SpaceCard key={space.title} image={space.image} title={space.title} />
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
      {/* {showAlert && (
        <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-green-600 text-white font-bold px-4 py-2 rounded">
        Your changes have been updated !
      </div>
      
      )} */}
    </div>
  );
};

export default SpacesManagement;
