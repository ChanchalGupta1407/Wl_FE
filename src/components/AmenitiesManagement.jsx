import React, { useEffect, useState } from "react";
import AmenityCard from "./AmenityCard";
import { FaWifi } from "react-icons/fa6";
import { LuParkingCircle } from "react-icons/lu";
import { MdOutlinePets } from "react-icons/md";
import { useNavigate } from "react-router-dom";

const AmenitiesManagement = () => {
  const navigate = useNavigate();


  const handleNextClick = () => {
    navigate("/restaurant_manager/space")
  };

  const handleBackClick = () => {
    navigate("/restaurant_manager/profile")
  };

  const amenities = [
    {
      icon: <FaWifi size="50px" color="#20B08E" />,
      title: "Wifi"
    },
    {
      icon: <LuParkingCircle size="50px" color="#20B08E" />,
      title: "Parking"
    },
    {
      icon: <MdOutlinePets size="50px" color="#20B08E" />,
      title: "Pet-Friendly"
    },
    {
      icon: <FaWifi size="50px" color="#20B08E" />,
      title: "24/7-Access"
    },
    {
      icon: <FaWifi size="50px" color="#20B08E" />,
      title: "Wifi"
    },
    {
      icon: <LuParkingCircle size="50px" color="#20B08E" />,
      title: "Parking"
    },
    {
      icon: <MdOutlinePets size="50px" color="#20B08E" />,
      title: "Pet-Friendly"
    },
    {
      icon: <FaWifi size="50px" color="#20B08E" />,
      title: "24/7-Access"
    },
    {
      icon: <FaWifi size="50px" color="#20B08E" />,
      title: "Wifi"
    },
    {
      icon: <LuParkingCircle size="50px" color="#20B08E" />,
      title: "Parking"
    },
    {
      icon: <MdOutlinePets size="50px" color="#20B08E" />,
      title: "Pet-Friendly"
    },
    {
      icon: <FaWifi size="50px" color="#20B08E" />,
      title: "24/7-Access"
    },
  ]

  return (
    <div className="w-full h-full min-h-screen bg-gray-100 ">
      <div className="sticky top-0 z-40 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4 z-">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
          Amenity Management
        </h2>
      </div>
      <div className="mx-44 my-10 ">
      <div>
          <button className="text-lg text-red-800 hover:underline font-semibold" onClick={handleBackClick}> {"< "} Back</button>
        </div>
      <div className="p-4 flex flex-wrap justify-start">
        {amenities.map((amenity) => (
          <AmenityCard key={amenity.title} icon={amenity.icon} title={amenity.title} />
        ))}

      </div>
      <div className="flex justify-end">
        <button className="bg-red-800 text-white text-xl px-6 py-2 rounded-lg" onClick={handleNextClick}>
          Next
        </button>
      </div>
      </div>
      
    </div>
  );
};

export default AmenitiesManagement;
