import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import SaveAndNextButton from "../components/SaveAndNextButton";
import {
  useGetCurrentUserDetailsQuery,
  useUpdateCurrentUserDetailsMutation,
} from "../services/Current User/apiCurrentUser";
import { addCurrentUser } from "../services/Current User/currentUserSlice";
import { FaPhone, FaUser } from "react-icons/fa6";
import { LuMail } from "react-icons/lu";

const CurrentUserProfile = () => {
  const userStoreData = useSelector(
    (store) => store?.currentUserData?.currentUser
  );
  const [userData, setUserData] = useState(userStoreData);
  const [errorVibrate, setErrorVibrate] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [updateCurrentUserDetails] = useUpdateCurrentUserDetailsMutation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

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
    <>
      <div className="w-full flex md:flex-row">
        {/* Right Side: Form */}
        <div className="relative w-full bg-white rounded-lg shadow-2xl animate-scale-in overflow-hidden">
          <div className="relative bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2 text-white">
            <div className="text-center ">
              <div className="h-14 w-14 lg:w-16 lg:h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
                <FaUser className="text-lg lg:text-2xl" />
              </div>
              <h2 className="lg:text-2xl font-bold mb-1">Your Profile</h2>
              <p className="text-emerald-100 text-sm">
                Manage your account information
              </p>
            </div>
          </div>

          <form
            onSubmit={handleNextClick}
            className="px-6 py-0 space-y-3 lg:space-y-2"
          >
            <div className="space-y-3 lg:space-y-2 ">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 pt-5 pl-4">
                <FaUser size={16} className="text-emerald-600" />
                Name
              </label>
              <input
                type="text"
                name="entity_name"
                value={userData.name}
                onChange={handleNameChange}
                required
                className="w-full px-4 py-3 bg-[#f9fafb] border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600 text-gray-800 placeholder-gray-400"
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 pt-0 pl-4">
                <LuMail size={16} className="text-emerald-600" />
                Email
              </label>
              <input
                type="email"
                name="email"
                value={userData?.email}
                onChange={handleEmailChange}
                onBlur={validateEmail}
                required
                className="w-full px-4 py-3 bg-[#f9fafb] border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600 text-gray-800 placeholder-gray-400"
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
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 pt-0 pl-4">
                <FaPhone size={16} className="text-emerald-600" />
                Contact No.
              </label>
              <input
                type="number"
                name="contact"
                value={userData?.contact_no}
                onChange={handleContactChange}
                onBlur={validatePhoneNumber}
                required
                placeholder="Enter 10 digit mobile number"
                className="w-full px-4 py-3 bg-[#f9fafb] border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600 text-gray-800 placeholder-gray-400"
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
            <div className="w-full">
              <SaveAndNextButton
                label="Save"
                navigationHandler={""}
                type="submit"
              />
            </div>
          </form>

          {showAlert && (
            <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-teal-600 text-white font-bold px-4 py-2 rounded-lg shadow-lg">
              Your changes have been updated!
            </div>
          )}
          {/* Decorative Elements */}
          <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-16 -translate-y-16" />
          <div className="absolute bottom-0 right-0 w-24 h-24 bg-white/10 rounded-full translate-x-12 translate-y-12" />
        </div>
      </div>
    </>
  );
};

export default CurrentUserProfile;
