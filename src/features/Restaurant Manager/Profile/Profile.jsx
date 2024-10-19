import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ProfileImageSlider from "./ProfileImageSlider";
import EditImagesOverlay from "./EditImagesOverlay";
import ProfileImageBg from "./ProfileImageBg";
import { useDispatch, useSelector } from "react-redux";
import {
  addAmenities,
  addUserData,
  addUserImages,
} from "../../../../restaurantSlice";
import {
  useGetRestaurantDetailsQuery,
  useGetRestaurantsQuery,
  useUpdateRestaurantDetailsMutation,
} from "../../../services/Restaurant Manager/Restaurants/apiRestaurant";
import SaveAndNextButton from "../../../components/SaveAndNextButton";

const Profile = () => {
  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const [restaurantData, setRestaurantData] = useState(restaurantStoreData);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [updateRestaurantDetails] = useUpdateRestaurantDetailsMutation();

  const [noImages, setNoImages] = useState(
    restaurantData.images.length > 0 ? false : true
  );
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [fileName, setFileName] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { data: fetchedResData, status } = useGetRestaurantDetailsQuery();

  useEffect(() => {
    if (fetchedResData) {
      // console.log("res data fetched here from api call >>> ", fetchedResData);
      dispatch(addUserData(fetchedResData.data)); // updated store as soon as we get data
      setRestaurantData(fetchedResData.data);
      fetchedResData.data.amenities.map((amenity) => {
        dispatch(addAmenities(amenity));
      });
    }

    // const localStorageResData =
    //   JSON.parse(window.localStorage.getItem("User_Data")) || [];
    // dispatch(addUserData(localStorageResData));
  }, [fetchedResData]);

  useEffect(() => {
    if (restaurantStoreData) {
      window.localStorage.setItem(
        "User_Data",
        JSON.stringify(restaurantStoreData)
      ); // save in local storage
    }
  }, [restaurantStoreData]);

  const handleNoImages = () => {
    setNoImages(false);
  };

  useEffect(() => {
    dispatch(addUserData(restaurantData)); // updated store as soon as we get data
  }, [restaurantData]);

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
      console.log("file name >> ", fileName);
      const data = new FormData();
      // console.log("data >> ", data);

      data.append("file", file);
      data.append("upload_preset", "restaurant-images");
      data.append("cloud_name", "drwwaz5g9");
      const response = await fetch(
        "https://api.cloudinary.com/v1_1/drwwaz5g9/image/upload",
        {
          method: "POST",
          body: data,
        }
      );
      const uploadedImageURL = await response.json();

      // console.log(uploadedImageURL.url);
      dispatch(addUserImages(uploadedImageURL.secure_url));
      setFileName("");
    } catch (error) {
      console.log(error);
    }
  };

  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  const handleNameChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      name: e.target.value,
    });

    console.log("updated name: >> ", restaurantData.name);
    console.log(restaurantData);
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
      contact_no: e.target.value,
      contactError: "",
    });
  }; // const handleInputChange = (e) => {
  //   console.log("event >> ", e);
  //   const { name, value } = e.target;
  //   setRestaurantData((prevData) => ({
  //     ...prevData,
  //     [name]: value,
  //     emailError: name === "email" ? "" : prevData.emailError,
  //     contactError: name === "contact" ? "" : prevData.contactError,
  //   }));
  // };

  const validatePhoneNumber = () => {
    setErrorVibrate(false);
    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(restaurantData.contact_no)) {
      setRestaurantData((prevData) => ({
        ...prevData,
        contactError: "Please enter a valid mobile number",
      }));
    }
  };

  const handleEmailChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      email: e.target.value,
      emailError: "",
    });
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

  const handleNextClick = async (e) => {
    e.preventDefault();
    if (!restaurantData.emailError && !restaurantData.contactError) {
      setErrorVibrate(false);
      if (restaurantStoreData.newUser) {
        const body = {
          name: restaurantStoreData.name,
          email: restaurantStoreData.email,
          address: restaurantStoreData.address,
          opening_time: restaurantStoreData.opening_time,
          closing_time: restaurantStoreData.closing_time,
          status: restaurantStoreData.status,
          date: restaurantStoreData.date,
          images: restaurantStoreData.images,
        };

        const response = await updateRestaurantDetails(body);
        console.log(response);
        if (response?.error?.status >= 400) {
          console.log(
            "Some error occurred. Response from server: ",
            JSON.stringify(response)
          );
        } else {
          navigate("/restaurant_manager/amenity");
        }
      }
    } else {
      setErrorVibrate(true);
    }
  };

  // const handleFocus = (field) => {
  //   if (field === "contact") {
  //     setRestaurantData((prevData) => ({
  //       ...prevData,
  //       contactError: "",
  //     }));
  //   } else if (field === "email") {
  //     setRestaurantData((prevData) => ({
  //       ...prevData,
  //       emailError: "",
  //     }));
  //   }
  // };

  const images = restaurantStoreData.images;
  // console.log("image array >>", restaurantStoreData.images);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200 lg:ml-10">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full h-[100vh] transform transition-transform duration-300 overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-4xl font-extrabold text-gray-800 mx-auto">
              Your Profile
            </h2>
          </div>
          {noImages && <ProfileImageBg togglePopup={togglePopup} />}
          {!noImages && (
            <div className="h-[306px]">
              <ProfileImageSlider images={images} togglePopup={togglePopup} />
            </div>
          )}
          {isPopupVisible && (
            <EditImagesOverlay
              images={images}
              togglePopup={togglePopup}
              handleFileUpload={handleFileUpload}
              fileName={fileName}
              handleNoImages={handleNoImages}
            />
          )}

          <form onSubmit={handleNextClick}>
            <div className="grid grid-cols-2 gap-8 my-10">
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Restaurant Name
                  </label>
                  <input
                    type="text"
                    name="restaurant_name"
                    value={restaurantData.name}
                    // onChange={handleInputChange}
                    onChange={handleNameChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Email
                  </label>
                  <input
                    type="text"
                    name="email"
                    value={restaurantData.email}
                    // onChange={handleInputChange}
                    onChange={handleEmailChange}
                    onBlur={validateEmail}
                    onFocus={() => handleFocus("email")}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                  {restaurantData.emailError && (
                    <p
                      className={`text-red-500 text-sm font-semibold mt-1 ${
                        errorVibrate ? "animate-vibrate" : ""
                      }`}
                    >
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
                    // onChange={handleInputChange}
                    onChange={handleDateChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                </div>
              </div>
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Address
                  </label>
                  <input
                    type="text"
                    name="address"
                    value={restaurantData.address}
                    // onChange={handleInputChange}
                    onChange={handleAddressChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Contact No.
                  </label>
                  <input
                    type="number"
                    name="contact"
                    value={restaurantData.contact_no}
                    // onChange={handleInputChange}
                    onChange={handleContactChange}
                    onBlur={validatePhoneNumber}
                    // onFocus={() => handleFocus("contact")}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                  />
                  {restaurantData.contactError && (
                    <p
                      className={`text-red-500 text-sm font-semibold mt-1 ${
                        errorVibrate ? "animate-vibrate" : ""
                      }`}
                    >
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
                      // onChange={handleInputChange}
                      onChange={handleOpenTimeChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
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
                      // onChange={handleInputChange}
                      onChange={handleCloseTimeChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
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
                  // onChange={handleInputChange}
                  onChange={handleStatusChange}
                  required
                  className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-red-800 transition-transform duration-300"
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {restaurantStoreData.newUser && (
              <SaveAndNextButton
                label="Save and Next"
                navigationHandler={""}
                type="submit"
              />
            )}
            {!restaurantStoreData.newUser && (
              <SaveAndNextButton
                label="Save"
                navigationHandler={""}
                type={"submit"}
              />
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
