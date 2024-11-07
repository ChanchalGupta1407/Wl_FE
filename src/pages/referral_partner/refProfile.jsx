import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { addUserData } from "../../../restaurantSlice";
import { useGetRestaurantDetailsQuery, useUpdateRestaurantDetailsMutation } from "../../services/Restaurant Manager/Restaurants/apiRestaurant";
import SaveAndNextButton from "../../components/SaveAndNextButton";
import { useGetCurrentUserDetailsQuery } from "../../services/Current User/apiCurrentUser";

const RefProfile = () => {
  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const [restaurantData, setRestaurantData] = useState(restaurantStoreData);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [updateRestaurantDetails] = useUpdateRestaurantDetailsMutation();
  const [showAlert, setShowAlert] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { data: userData, isLoading } = useGetCurrentUserDetailsQuery();

  useEffect(() => {
    if (!restaurantStoreData || !window.localStorage.getItem("token")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantStoreData, navigate]);

  useEffect(() => {
    if (userData) {
      console.log("user Data", userData);
      dispatch(addUserData(userData.data)); // updated store as soon as we get data
      setRestaurantData(userData.data);
    }
  }, [userData]);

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
        name: restaurantStoreData.owner.name,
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
      } else {
        setShowAlert(true);
      }
    } else {
      setErrorVibrate(true);
    }
  };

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
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200">
      <div className="bg-white shadow-xl rounded-lg w-full max-w-lg p-6 md:p-8 mx-4">
        <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">Your Profile</h2>

        <form onSubmit={handleNextClick} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-600">Name</label>
            <input
              type="text"
              name="restaurant_name"
              value={restaurantData?.owner?.name}
              onChange={handleNameChange}
              required
              className="mt-2 block w-full p-2.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition ease-in-out duration-150"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600">Email</label>
            <input
              type="email"
              name="email"
              value={restaurantData?.email}
              onChange={handleEmailChange}
              onBlur={validateEmail}
              required
              className="mt-2 block w-full p-2.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition ease-in-out duration-150"
            />
            {restaurantData.emailError && (
              <p className="text-red-500 text-sm mt-1">{restaurantData.emailError}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600">Contact No.</label>
            <input
              type="number"
              name="contact"
              value={restaurantData?.contact_no}
              onChange={handleContactChange}
              onBlur={validatePhoneNumber}
              required
              className="mt-2 block w-full p-2.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition ease-in-out duration-150"
            />
            {restaurantData.contactError && (
              <p className="text-red-500 text-sm mt-1">{restaurantData.contactError}</p>
            )}
          </div>

          <SaveAndNextButton
            label="Save"
            navigationHandler={""}
            type="submit"
            className="w-full bg-teal-500 text-white font-semibold py-2.5 rounded-md shadow-lg hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500 transition ease-in-out duration-150"
          />
        </form>

        {showAlert && (
          <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-teal-600 text-white font-bold px-4 py-2 rounded-lg shadow-lg">
            Your changes have been updated!
          </div>
        )}
      </div>
    </div>
  );

};

export default RefProfile;
