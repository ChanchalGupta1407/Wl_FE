import React, { useState, useEffect } from "react";
import axios from "../../../axiosConfig";
import { toast } from "react-toastify";
import { TbCameraUp } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import ProfileImageSlider from "./ProfileImageSlider";
import EditImagesOverlay from "./EditImagesOverlay";
import ProfileImageBg from "./ProfileImageBg";

const Profile = () => {
  const [restaurantData, setRestaurantData] = useState({
    email: "",
    contact: "",
    restaurant_name: "",
    address: "",
    opening_time: "",
    closing_time: "",
    status: "Open",
    date: new Date().toISOString().split("T")[0],
    emailError: "",
    contactError: "",
  });

  const [noImages, setNoImages] = useState(false);
  const [isPopupVisible, setIsPopupVisible] = useState(false);

  const navigate = useNavigate();

  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  const handletNameChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      restaurant_name: e.target.value,
    });
  };

  const handleAddressChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      address: e.target.value,
    });
  };

  const handleContactChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      contact: e.target.value,
      contactError: "",
    });
  };

  function validatePhoneNumber(phoneNumber) {
    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(restaurantData.contact)) {
      setRestaurantData((prevData) => ({
        ...prevData,
        contactError: "Please enter a valid mobile number",
      }));
    } else {
      setRestaurantData((prevData) => ({
        ...prevData,
        contactError: "",
      }));
    }
  }

  const handleEmailChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      email: e.target.value,
      emailError: "",
    });
  };

  const validateEmail = () => {
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(restaurantData.email)) {
      setRestaurantData((prevData) => ({
        ...prevData,
        emailError: "Please enter a valid email addresss",
      }));
    } else {
      setRestaurantData((prevData) => ({
        ...prevData,
        emailError: "",
      }));
    }
  };

  const handleDateChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      date: e.target.value,
    });
  };

  const handleOpenTimeChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      opening_time: e.target.value,
    });
  };

  const handleCloseTimeChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      closing_time: e.target.value,
    });
  };

  const handleStatusChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      status: e.target.value,
    });
  };

  const handleFileUpload = async (event) => {
    // const file = event.target.files[0];
    // if (!file) return;
    // const data = new FormData();
    // data.append("file", file);
    // data.append("upload_preset", "restaurant-images");
    // data.append("cloud_name", "drwwaz5g9")
    // const response = await fetch("https://api.cloudinary.com/v1_1/drwwaz5g9/image/upload",
    //   {
    //     method: "POST",
    //     body: data
    //   }
    // )
    // const uploadedImageURL = await response.json();
    // console.log(uploadedImageURL.url);
  };

  const handleNextClick = () => {
    navigate("/restaurant_manager/amenity");
  };

  const images = [
    "https://images.unsplash.com/photo-1458682625221-3a45f8a844c7?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8cGF0dGVybnxlbnwwfDB8MHx8fDI%3D",
    "https://images.unsplash.com/photo-1476445704028-a36e0c798192?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Nnx8cGF0dGVybnxlbnwwfDB8MHx8fDI%3D",
    "https://images.unsplash.com/photo-1506463108611-88834e9f6169?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8cGF0dGVybnxlbnwwfDB8MHx8fDI%3D",
    "https://images.unsplash.com/photo-1541471943749-e5976783f6c3?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8OXx8cGF0dGVybnxlbnwwfDB8MHx8fDI%3D",
  ];

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200 lg:ml-10 ">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full h-[100vh] transform transition-transform duration-300 overflow-y-auto">
        <div className="p-8 ">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-4xl font-extrabold text-gray-800 mx-auto">
              Your Profile
            </h2>
          </div>
          {noImages && <ProfileImageBg />}
          {!noImages && (
            <div className="h-[306px]">
              <ProfileImageSlider images={images} togglePopup={togglePopup} />
            </div>
          )}
          {isPopupVisible && (
            <EditImagesOverlay images={images} togglePopup={togglePopup} />
          )}
          <div className="grid grid-cols-2 gap-8 my-10">
            <div className="space-y-5">
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Restaurant Name
                </label>
                <input
                  type="text"
                  name="restaurantName"
                  value={restaurantData.restaurant_name}
                  onChange={handletNameChange}
                  className={`mt-1 block w-full p-3 border"border-transparent" rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300 transform 
                    `}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={restaurantData.email}
                  onChange={handleEmailChange}
                  onBlur={validateEmail}
                  className={`mt-1 block w-full p-3 border border-transparent rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300 transform
                    `}
                />
                {restaurantData.emailError && (
                  <p className="text-red-500 text-sm mt-1">
                    {restaurantData.emailError}
                  </p>
                )}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={restaurantData.date}
                  onChange={handleDateChange}
                  className="mt-1 block w-full p-3 border border-transparent rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300 transform"
                />
              </div>
            </div>
            <div className="space-y-5 ">
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Address
                </label>
                <input
                  type="text"
                  name="address"
                  value={restaurantData.address}
                  onChange={handleAddressChange}
                  className={`mt-1 block w-full p-3 borderborder-transparent
                    rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300 transform `}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Contact No.
                </label>
                <input
                  type="number"
                  name="contactNo"
                  value={restaurantData.contact}
                  onChange={handleContactChange}
                  onBlur={validatePhoneNumber}
                  className={`mt-1 block w-full p-3 borderborder-transparent
                    } rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300 transform
                    `}
                />
                {restaurantData.contactError && (
                  <p className="text-red-500 text-sm mt-1">
                    {restaurantData.contactError}
                  </p>
                )}
              </div>
              <div className="flex space-x-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Opening Time
                  </label>
                  <input
                    type="time"
                    name="opening_time"
                    value={restaurantData.opening_time}
                    onChange={handleOpenTimeChange}
                    className={`mt-1 block w-full p-3 border border-transparent
                      rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300 transform `}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Closing Time
                  </label>
                  <input
                    type="time"
                    name="closing_time"
                    value={restaurantData.closing_time}
                    onChange={handleCloseTimeChange}
                    className={`mt-1 block w-full p-3 border border-transparent
                      rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300 transform`}
                  />
                </div>
              </div>
            </div>
            <div className="col-span-full">
              <label className="text-sm font-medium text-gray-600">
                Status
              </label>
              <select
                name="status"
                value={restaurantData.status}
                onChange={handleStatusChange}
                className={`mt-1 block w-full p-3 borderborder-transparent rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300 transform `}
              >
                <option
                  value="Open"
                  className="hover:bg-red-800 hover:text-white"
                >
                  Open
                </option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>
          <div className="my-6 flex justify-end">
            <button
              className="bg-red-800 text-white text-lg font-semibold px-9 py-2 rounded-lg hover:bg-red-700 transition-all duration-300 transform "
              onClick={handleNextClick}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
