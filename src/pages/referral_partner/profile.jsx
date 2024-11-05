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
  useUpdateRestaurantDetailsMutation,
} from "../../../services/Restaurant Manager/Restaurants/apiRestaurant";
import SaveAndNextButton from "../../../components/SaveAndNextButton";

const Profile = () => {
  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const [restaurantData, setRestaurantData] = useState(restaurantStoreData);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [updateRestaurantDetails] = useUpdateRestaurantDetailsMutation();
  const [showAlert, setShowAlert] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { data: fetchedResData, isLoading } = useGetRestaurantDetailsQuery();

  useEffect(() => {
    if (!restaurantStoreData || !window.localStorage.getItem("token")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantStoreData, navigate]);

  useEffect(() => {
    if (fetchedResData) {
      console.log("fetched data >>> ", fetchedResData);
      dispatch(addUserData(fetchedResData.data)); // updated store as soon as we get data
      setRestaurantData(fetchedResData.data);
      dispatch(addAmenities(fetchedResData.data.amenities));
      setNoImages(fetchedResData.data.images.length > 0 ? false : true);
    }
  }, [fetchedResData]);

  useEffect(() => {
    if (showAlert) {
      const timer = setTimeout(() => {
        setShowAlert(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showAlert]);

  useEffect(() => {
    if (restaurantStoreData) {
      window.localStorage.setItem(
        "User_Data",
        JSON.stringify(restaurantStoreData)
      ); // save in local storage
    }
  }, [restaurantStoreData]);

  useEffect(() => {
    dispatch(addUserData(restaurantData)); // updated store as soon as we get data
  }, [restaurantData]);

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


  const handleNextClick = async (e) => {
    e.preventDefault();
    if (!restaurantData.emailError && !restaurantData.contactError) {
      setErrorVibrate(false);

      const body = {
        name: restaurantStoreData.name,
        email: restaurantStoreData.email,
        address: restaurantStoreData.address,
        contact_no: restaurantStoreData.contact_no
      };

      const response = await updateRestaurantDetails(body);
      if (response?.error?.status >= 400) {
        console.log(
          "Some error occurred. Response from server: ",
          JSON.stringify(response)
        );
      } else if (restaurantStoreData?.owner?.isNewUser) {
        navigate("/restaurant_manager/amenity");
      } else if (!restaurantStoreData?.owner?.isNewUser) {
        setShowAlert(true);
      }
    } else {
      setErrorVibrate(true);
    }
  };

  const dateFormatter = (dateString) => {

    console.log(dateString);
    console.log(restaurantData);
    const formattedDate = dateString.split('T')[0];
    return formattedDate;
  };

  const currentDate = () => {
    let timestamp = Date.now();

    // Create a new Date object
    let date = new Date(timestamp);

    // Format the date as yyyy-mm-ddThh:mm:ss.sssZ
    let isoString = date.toISOString();

    // Split the string by 'T' and return the first part
    let formattedDate = isoString.split('T')[0];

    return formattedDate;
  }

  if (isLoading || !restaurantData) {
    const loading = (
      <div className="h-screen w-full flex justify-center items-center">
        <div>
          <img
            src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif"
          />
        </div>
      </div>
    );

    return loading;
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r  from-gray-100 to-gray-200 ">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full h-[100vh] transform transition-transform duration-300 overflow-y-auto">
        <div className="p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-4xl font-extrabold text-gray-800 mx-auto">
              Your Profile
            </h2>
          </div>
          <form onSubmit={handleNextClick}>
            <div className="grid md:grid-cols-2 grid-cols-1 gap-8 my-10">
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Restaurant Name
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
                    value={restaurantData.email}
                    onChange={handleEmailChange}
                    onBlur={validateEmail}
                    onFocus={() => handleFocus("email")}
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
              </div>
            </div>
            {restaurantStoreData?.owner?.isNewUser && (
              <SaveAndNextButton
                label="Save and Next"
                navigationHandler={""}
                type="submit"
              />
            )}
            {!restaurantStoreData?.owner?.isNewUser && (
              <SaveAndNextButton
                label="Save"
                navigationHandler={""}
                type={"submit"}
              />
            )}
          </form>
        </div>
        {showAlert && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-green-600 text-white font-bold px-4 py-2 rounded">
            Your changes have been updated !
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
