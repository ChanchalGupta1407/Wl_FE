import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ProfileImageSlider from "./ProfileImageSlider";
import EditImagesOverlay from "./EditImagesOverlay";
import ProfileImageBg from "./ProfileImageBg";
import { useDispatch, useSelector } from "react-redux";
import { addUserData, addUserImages } from "../../../../restaurantSlice";
import { useGetRestaurantByIdQuery } from "../../../services/Restaurant Manager/Restaurants/apiRestaurant";
import SaveAndNextButton from "../../../components/SaveAndNextButton";

const Profile = () => {
  const restaurantDetails = useSelector((store) => store.restaurantData.user);
  const [restaurantData, setRestaurantData] = useState(restaurantDetails);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [noImages, setNoImages] = useState(restaurantData.images.length > 0 ? false : true);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [fileName, setFileName] = useState('');

  const navigate = useNavigate();
  const dispatch = useDispatch();

  // console.log("restaurant image length >>>> ", restaurantDetails.images.length);
  const { data: restaurants_data } = useGetRestaurantByIdQuery("6710da7e4e5db06a7c131b78");
  console.log(restaurants_data);

  // Only dispatch when restaurants_data changes
  useEffect(() => {
    if (restaurants_data?.data) {
      dispatch(addUserData(restaurants_data.data));
    }
  }, [restaurants_data, dispatch]);

  useEffect(() => {
    if (restaurantDetails) {
      setRestaurantData(restaurantDetails);
    }
  }, [restaurantDetails]);

  const handleNoImages = () => {
    setNoImages(false);
  }

  // const handleFileChange = (fileName) => {
  //   const file = event.target.files[0];
  //     if (!file) return;
  //     setFileName(file.name);
  // }


  const handleFileUpload = async (event) => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      setFileName(file.name);
      console.log("file name >> ", fileName)
      const data = new FormData();
      // console.log("data >> ", data);

      data.append("file", file);
      data.append("upload_preset", "restaurant-images");
      data.append("cloud_name", "drwwaz5g9")
      const response = await fetch("https://api.cloudinary.com/v1_1/drwwaz5g9/image/upload",
        {
          method: "POST",
          body: data
        }
      )
      const uploadedImageURL = await response.json();

      // console.log(uploadedImageURL.url);
      dispatch(addUserImages(uploadedImageURL.secure_url));
      setFileName("")
    }
    catch (error) {
      console.log(error);
    }
  }

  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setRestaurantData((prevData) => ({
      ...prevData,
      [name]: value,
      emailError: name === "email" ? "" : prevData.emailError,
      contactError: name === "contact" ? "" : prevData.contactError,
    }));
  };

  const validatePhoneNumber = () => {
    setErrorVibrate(false);
    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(restaurantData.contact)) {
      setRestaurantData((prevData) => ({
        ...prevData,
        contactError: "Please enter a valid mobile number",
      }));
    }
  };

  const validateEmail = () => {
    setErrorVibrate(false);
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(restaurantData.email)) {
      setRestaurantData((prevData) => ({
        ...prevData,
        emailError: "Please enter a valid email address",
      }));
    }
  };



  const handleNextClick = (e) => {
    e.preventDefault();
    if (!restaurantData.emailError && !restaurantData.contactError) {
      setErrorVibrate(false);
      dispatch(addUserData(restaurantData));
      if (restaurantData.newUser) {
        navigate("/restaurant_manager/amenity");
      }
    } else {
      setErrorVibrate(true);
    }
  };

  const handleFocus = (field) => {
    if (field === "contact") {
      setRestaurantData((prevData) => ({
        ...prevData,
        contactError: "",
      }));
    } else if (field === "email") {
      setRestaurantData((prevData) => ({
        ...prevData,
        emailError: "",
      }));
    }
  };

  const images = restaurantDetails.images;
  console.log("image array >>", restaurantDetails.images);


  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200 lg:ml-10">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full h-[100vh] transform transition-transform duration-300 overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-4xl font-extrabold text-gray-800 mx-auto">Your Profile</h2>
          </div>
          {noImages && <ProfileImageBg togglePopup={togglePopup}/>}
          {!noImages && (
            <div className="h-[306px]">
              <ProfileImageSlider images={images} togglePopup={togglePopup} />
            </div>
          )}
          {isPopupVisible && <EditImagesOverlay images={images} togglePopup={togglePopup} handleFileUpload={handleFileUpload} fileName={fileName}  handleNoImages={handleNoImages}/>}

          {/* Form starts here */}
          <form onSubmit={handleNextClick}>
            <div className="grid grid-cols-2 gap-8 my-10">
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-600">Restaurant Name</label>
                  <input
                    type="text"
                    name="restaurant_name"
                    value={restaurantData.name}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Email</label>
                  <input
                    type="text"
                    name="email"
                    value={restaurantData.email}
                    onChange={handleInputChange}
                    onBlur={validateEmail}
                    onFocus={() => handleFocus("email")}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                  {restaurantData.emailError && (
                    <p className={`text-red-500 text-sm font-semibold mt-1 ${errorVibrate ? "animate-vibrate" : ""}`}>
                      {restaurantData.emailError}
                    </p>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={restaurantData.date}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                </div>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-600">Address</label>
                  <input
                    type="text"
                    name="address"
                    value={restaurantData.address}
                    onChange={handleInputChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Contact No.</label>
                  <input
                    type="number"
                    name="contact"
                    value={restaurantData.contact}
                    onChange={handleInputChange}
                    onBlur={validatePhoneNumber}
                    onFocus={() => handleFocus("contact")}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                  {restaurantData.contactError && (
                    <p className={`text-red-500 text-sm font-semibold mt-1 ${errorVibrate ? "animate-vibrate" : ""}`}>
                      {restaurantData.contactError}
                    </p>
                  )}
                </div>
                <div className="flex space-x-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Opening Time</label>
                    <input
                      type="time"
                      name="opening_time"
                      value={restaurantData.opening_time}
                      onChange={handleInputChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Closing Time</label>
                    <input
                      type="time"
                      name="closing_time"
                      value={restaurantData.closing_time}
                      onChange={handleInputChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                    />
                  </div>
                </div>
              </div>
              <div className="col-span-full">
                <label className="text-sm font-medium text-gray-600">Status</label>
                <select
                  name="status"
                  value={restaurantData.status}
                  onChange={handleInputChange}
                  required
                  className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>


            {restaurantData.newUser && <SaveAndNextButton label="Save and Next" navigationHandler={""} type={"submit"} />}
            {!restaurantData.newUser && <SaveAndNextButton label="Save" navigationHandler={""} type={"submit"} />}

          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
