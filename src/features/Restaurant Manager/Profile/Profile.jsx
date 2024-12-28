import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ProfileImageSlider from "./ProfileImageSlider";
import EditImagesOverlay from "./EditImagesOverlay";
import ProfileImageBg from "./ProfileImageBg";
import { useDispatch, useSelector } from "react-redux";
import {
  addAmenities,
  addUserData,
  addUserImages,
} from "../../../services/Restaurant Manager/Restaurants/restaurantSlice";
import {
  useGetRestaurantDetailsQuery,
  useUpdateRestaurantDetailsMutation,
} from "../../../services/Restaurant Manager/Restaurants/apiRestaurant";
import SaveAndNextButton from "../../../components/SaveAndNextButton";
import { ArrowDropDownCircleOutlined } from "@mui/icons-material";
import Header from "../../../components/Header";

const Profile = () => {
  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const [restaurantData, setRestaurantData] = useState(restaurantStoreData);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [updateRestaurantDetails, { isSuccess, isError }] =
    useUpdateRestaurantDetailsMutation();
  const [noImages, setNoImages] = useState(true);
  const [isPopupVisible, setIsPopupVisible] = useState(false);
  const [fileName, setFileName] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isChangePasswordVisible, setIsChangePasswordVisible] = useState(false);

  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.restaurant_id;

  const {
    data: fetchedResData,
    isLoading,
    refetch,
  } = useGetRestaurantDetailsQuery(resId);

  useEffect(() => {
    if (!restaurantStoreData || !window.localStorage.getItem("auth")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantStoreData, navigate]);

  useEffect(() => {
    if (fetchedResData) {
      dispatch(addUserData(fetchedResData?.data)); // updated store as soon as we get data
      setRestaurantData(fetchedResData?.data);
      dispatch(addAmenities(fetchedResData?.data?.amenities));
      setNoImages(fetchedResData?.data?.images?.length > 0 ? false : true);
    }
  }, [fetchedResData]);

  useEffect(() => {
    if (restaurantStoreData) {
      window.localStorage.setItem(
        "User_Data",
        JSON.stringify(restaurantStoreData)
      ); // save in local storage
    }
  }, [restaurantStoreData]);

  const handleNoImages = (areNoImages) => {
    setNoImages(areNoImages);
  };

  useEffect(() => {
    dispatch(addUserData(restaurantData)); // updated store as soon as we get data
  }, [restaurantData]);

  const handleFileUpload = async (event) => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      setFileName(file.name);
      const data = new FormData();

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

      dispatch(addUserImages(uploadedImageURL.secure_url));
      setFileName("");
    } catch (error) {
      console.log(error);
    }
  };

  const togglePopup = () => {
    setIsPopupVisible(!isPopupVisible);
  };

  const toggleMenu = () => {
    setIsChangePasswordVisible(!isChangePasswordVisible);
  };

  const handleNameChange = (e) => {
    setRestaurantData({
      ...restaurantData,
      name: e.target.value,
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
      contact_no: e.target.value,
      contactError: "",
    });
  };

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

      const body = {
        name: restaurantStoreData.name,
        email: restaurantStoreData.email,
        address: restaurantStoreData.address,
        opening_time: restaurantStoreData.opening_time,
        closing_time: restaurantStoreData.closing_time,
        status: restaurantStoreData.status,
        date: restaurantStoreData.date,
        images: restaurantStoreData.images,
        contact_no: restaurantStoreData.contact_no,
      };

      try {
        await updateRestaurantDetails(body);
        if (isSuccess) {
          refetch();
          toast.success("Your changes have been updated!", {
            position: "bottom-center",
            autoClose: 5000,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
            style: {
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0 5px",
            },
          });

          if (restaurantStoreData?.owner?.isNewUser) {
            navigate("/restaurant_manager/amenity");
          }
        } else if (isError) {
          toast.error("Failed to update changes. Please try again later.", {
            position: "bottom-center",
            autoClose: 5000,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: true,
          });
        }
      } catch (error) {
        toast.error("An unexpected error occurred. Please try again.", {
          position: "bottom-center",
          autoClose: 5000,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
      }
    } else {
      setErrorVibrate(true);
    }
  };

  const dateFormatter = (dateString) => {
    const formattedDate = dateString.split("T")[0];
    return formattedDate;
  };

  const currentDate = () => {
    let timestamp = Date.now();

    // Create a new Date object
    let date = new Date(timestamp);

    // Format the date as yyyy-mm-ddThh:mm:ss.sssZ
    let isoString = date.toISOString();

    // Split the string by 'T' and return the first part
    let formattedDate = isoString.split("T")[0];

    return formattedDate;
  };

  let images = restaurantStoreData.images;

  if (isLoading || !restaurantData) {
    const loading = (
      <div className="h-screen w-full flex justify-center items-center">
        <div>
          <img src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif" />
        </div>
      </div>
    );

    return loading;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r  from-gray-100 to-gray-200 ">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full h-[100vh] transform transition-transform duration-300 overflow-y-auto">
        <div className="p-4 ">
          <div className="flex-1 flex justify-center">
            <Header
              title="Your Profile"
              className="font-extrabold text-3xl md:text-4xl"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={toggleMenu}
              className="text-3xl text-color mb-4 mr-2"
            >
              <ArrowDropDownCircleOutlined fontSize="large" className="" />{" "}
              {/* Hamburger icon */}
            </button>
            {isChangePasswordVisible && (
              <button
                onClick={() => navigate("/change-profile-password")}
                className="m-2 p-2 button text-white rounded-md shadow-md mb-4"
              >
                Change Profile Password
              </button>
            )}
          </div>

          {noImages && <ProfileImageBg togglePopup={togglePopup} />}
          {!noImages && (
            <div className="h-[306px]">
              <ProfileImageSlider images={images} togglePopup={togglePopup} />
            </div>
          )}
          <form onSubmit={handleNextClick}>
            <div className="grid md:grid-cols-2 grid-cols-1 gap-8 my-10">
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Entity Name
                  </label>
                  <input
                    type="text"
                    name="restaurant_name"
                    value={restaurantData.name}
                    onChange={handleNameChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Email
                  </label>
                  <input
                    type="text"
                    name="email"
                    disabled
                    value={restaurantData.email}
                    onChange={handleEmailChange}
                    onBlur={validateEmail}
                    onFocus={() => {
                      "email";
                    }}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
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
                    value={
                      restaurantData?.date
                        ? dateFormatter(restaurantData?.date)
                        : currentDate()
                    }
                    onChange={handleDateChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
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
                    onChange={handleAddressChange}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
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
                    onChange={handleContactChange}
                    onBlur={validatePhoneNumber}
                    required
                    className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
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
                <div className="md:flex md:space-x-4 space-y-5 md:space-y-0">
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Opening Time
                    </label>
                    <input
                      type="time"
                      name="opening_time"
                      value={
                        restaurantData?.opening_time
                          ? restaurantData?.opening_time
                          : "00:00"
                      }
                      onChange={handleOpenTimeChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">
                      Closing Time
                    </label>
                    <input
                      type="time"
                      name="closing_time"
                      value={
                        restaurantData?.closing_time
                          ? restaurantData?.closing_time
                          : "00:00"
                      }
                      onChange={handleCloseTimeChange}
                      required
                      className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                    />
                  </div>
                </div>
              </div>
              <div className="md:col-span-full">
                <label className="text-sm font-medium text-gray-600">
                  Status
                </label>
                <select
                  name="status"
                  value={restaurantData.status}
                  onChange={handleStatusChange}
                  required
                  className="mt-1 block w-full p-3 border rounded-md shadow-md focus:outline-none focus:ring-2 focus:ring-[#20B08E] transition-transform duration-300"
                >
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {restaurantStoreData?.owner?.isNewUser && (
              <SaveAndNextButton
                label="Save and Next"
                // navigationHandler={""}
                type="submit"
              />
            )}
            {!restaurantStoreData?.owner?.isNewUser && (
              <SaveAndNextButton
                label="Save"
                //  navigationHandler={""}
                type={"submit"}
              />
            )}
          </form>
        </div>
      </div>
      <EditImagesOverlay
        isOpen={isPopupVisible}
        images={images}
        togglePopup={togglePopup}
        handleFileUpload={handleFileUpload}
        fileName={fileName}
        handleNoImages={handleNoImages}
      />

      <ToastContainer />
    </div>
  );
};

export default Profile;