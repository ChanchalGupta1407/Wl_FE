import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import SaveAndNextButton from "../../components/SaveAndNextButton";
import {
  useGetCurrentUserDetailsQuery,
  useUpdateCurrentUserDetailsMutation,
} from "../../services/Current User/apiCurrentUser";
import { addCurrentUser } from "../../services/Current User/currentUserSlice";

const RefProfile = () => {
  const userStoreData = useSelector(
    (store) => store?.currentUserData?.currentUser
  );
  const [userData, setUserData] = useState(userStoreData);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [updateCurrentUserDetails] = useUpdateCurrentUserDetailsMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isChangePasswordVisible, setIsChangePasswordVisible] = useState(false);

  const {
    data: fetchedUserData,
    isLoading,
    refetch,
  } = useGetCurrentUserDetailsQuery();

  useEffect(() => {
    if (!userStoreData || !window.localStorage.getItem("auth")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [userStoreData, navigate]);

  useEffect(() => {
    if (fetchedUserData) {
      dispatch(addCurrentUser(fetchedUserData?.data?.user)); // updated store as soon as we get data
      setUserData(fetchedUserData?.data?.user);
    }
  }, [fetchedUserData]);

  useEffect(() => {
    if (showAlert) {
      const timer = setTimeout(() => {
        setShowAlert(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [showAlert]);

  useEffect(() => {
    if (userStoreData) {
      window.localStorage.setItem("User_Data", JSON.stringify(userStoreData)); // save in local storage
    }
  }, [userStoreData]);

  useEffect(() => {
    dispatch(addCurrentUser(userData)); // updated store as soon as we get data
  }, [userData]);

  const handleNameChange = (e) => {
    setUserData({
      ...userData,
      name: e.target.value,
    });
  };

  const handleContactChange = (e) => {
    setUserData({
      ...userData,
      contact_no: e.target.value,
      contactError: "",
    });
  };

  const validatePhoneNumber = () => {
    setErrorVibrate(false);
    const contactPattern = /^\d{10}$/;
    if (!contactPattern.test(userData.contact_no)) {
      setUserData((prevData) => ({
        ...prevData,
        contactError: "Please enter a valid mobile number",
      }));
    }
  };

  const handleEmailChange = (e) => {
    setUserData({
      ...userData,
      email: e.target.value,
      emailError: "",
    });
  };

  const validateEmail = () => {
    setErrorVibrate(false);
    const emailRegex = /\S+@\S+\.\S+/;
    if (!emailRegex.test(userData.email)) {
      setUserData((prevData) => ({
        ...prevData,
        emailError: "Please enter a valid email address",
      }));
    }
  };

  const toggleMenu = () => {
    setIsChangePasswordVisible(!isChangePasswordVisible);
  };

  const handleNextClick = async (e) => {
    e.preventDefault();
    if (!userData.emailError && !userData.contactError) {
      setErrorVibrate(false);

      const body = {
        name: userStoreData.name,
        email: userStoreData.email,
        contact_no: userStoreData.contact_no,
      };

      const response = await updateCurrentUserDetails(body);
      if (response?.error?.status >= 400) {
        console.log(
          "Some error occurred. Response from server: ",
          JSON.stringify(response)
        );
      } else {
        refetch();
        setShowAlert(true);
      }
    } else {
      setErrorVibrate(true);
    }
  };

  if (isLoading || !userData) {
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
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200">
      <div className="bg-white shadow-xl rounded-lg w-full max-w-6xl flex flex-col md:flex-row">
        {/* Left Side: Image */}
        <div className="w-full md:w-1/3 p-4 flex justify-center items-center">
          <img
            src="./../../../public/profile.jpg" // replace with your image URL
            alt="Profile"
            className="w-full h-auto object-cover rounded-lg max-h-96"
          />
        </div>

        {/* Right Side: Form */}
        <div className="w-full md:w-2/3 p-6 md:p-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-6">
            Your Profile
          </h2>
          

          <form onSubmit={handleNextClick} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-600">
                Name
              </label>
              <input
                type="text"
                name="restaurant_name"
                value={userData.name}
                onChange={handleNameChange}
                required
                className="mt-2 block w-full p-2.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition ease-in-out duration-150"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">
                Email
              </label>
              <input
                type="email"
                name="email"
                value={userData?.email}
                onChange={handleEmailChange}
                onBlur={validateEmail}
                required
                className="mt-2 block w-full p-2.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition ease-in-out duration-150"
              />
              {userData.emailError && (
                <p
                  className={`text-red-500 text-sm font-semibold mt-1 ${
                    errorVibrate ? "animate-vibrate" : ""
                  }`}
                >
                  {userData.emailError}
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600">
                Contact No.
              </label>
              <input
                type="number"
                name="contact"
                value={userData?.contact_no}
                onChange={handleContactChange}
                onBlur={validatePhoneNumber}
                required
                className="mt-2 block w-full p-2.5 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition ease-in-out duration-150"
              />
              {userData.contactError && (
                <p
                  className={`text-red-500 text-sm font-semibold mt-1 ${
                    errorVibrate ? "animate-vibrate" : ""
                  }`}
                >
                  {userData.contactError}
                </p>
              )}
            </div>
            <div className="flex md:justify-end justify-center ">
              <SaveAndNextButton
                label="Save"
                navigationHandler={""}
                type="submit"
                className="w-full sm:w-auto bg-teal-500 text-white font-semibold py-2.5 rounded-md shadow-lg hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500 transition ease-in-out duration-150"
              />
            </div>
          </form>

          {showAlert && (
            <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-teal-600 text-white font-bold px-4 py-2 rounded-lg shadow-lg">
              Your changes have been updated!
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RefProfile;
