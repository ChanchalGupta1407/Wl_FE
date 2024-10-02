import React, { useState, useEffect } from "react";
import axios from "../../../axiosConfig";
import { toast } from "react-toastify";
import { TbCameraUp } from "react-icons/tb";
import { useNavigate } from "react-router-dom";
import ProfileImageSlider from "./ProfileImageSlider";
import EditImagesOverlay from "./EditImagesOverlay";

const Profile = () => {
  const [restaurantData, setRestaurantData] = useState({
    name: "",
    email: "",
    password: "",
    restaurant_name: "",
    address: "",
    opening_time: "",
    closing_time: "",
    status: "Closed",
  });

  const [noImages, setNoImages] = useState(false);
  const [isPopupVisible, setIsPopupVisible] = useState(false);

  const navigate = useNavigate();

  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  // useEffect(() => {
  //   const fetchRestaurantData = async () => {
  //     try {
  //       const response = await axios.get("/api/auth/user");
  //       setRestaurantData(response.data);
  //     } catch (err) {
  //       console.log(err.message);
  //     }
  //   };
  //   fetchRestaurantData();
  // }, []);

  const handleInputChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      [e.target.name]: e.target.value,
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

          {/* Profile Image Section */}
          {noImages && (
            <div className="flex justify-center items-center bg-gray-200 h-[306px] rounded-xl w-full">
              <div
                className="rounded-[50%] h-[170px] w-[170px] bg-gray-100 items-center text-[20px] flex justify-center font-semibold hover:cursor-pointer"
                style={{ color: "#808080" }}
              >
                <div className="flex flex-col items-center justify-center h-full w-full relative">
                  <TbCameraUp size="30px" color="gray" />
                  <div className="mt-2">Add Images</div>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    className="absolute opacity-0 h-full w-full cursor-pointer "
                  />
                </div>
              </div>
            </div>
          )}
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
                  value={restaurantData.name}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full p-3 border"border-transparent" rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform duration-300 transform 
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
                  onChange={handleInputChange}
                  className={`mt-1 block w-full p-3 border border-transparent rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform duration-300 transform
                    `}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Date
                </label>
                <input
                  type="text"
                  name="date"
                  value={restaurantData.restaurant_name}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full p-3 border border-transparent rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform duration-300 transform`}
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
                  onChange={handleInputChange}
                  className={`mt-1 block w-full p-3 borderborder-transparent
                    rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform duration-300 transform `}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">
                  Contact No.
                </label>
                <input
                  type="text"
                  name="contactNo"
                  value={restaurantData.address}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full p-3 borderborder-transparent
                    } rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform duration-300 transform
                    `}
                />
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
                    onChange={handleInputChange}
                    className={`mt-1 block w-full p-3 border border-transparent
                      rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform duration-300 transform `}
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
                    onChange={handleInputChange}
                    className={`mt-1 block w-full p-3 border border-transparent
                      rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform duration-300 transform`}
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
                onChange={handleInputChange}
                className={`mt-1 block w-full p-3 borderborder-transparent
                  } rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-transform duration-300 transform `}
              >
                <option value="Open">Open</option>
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
