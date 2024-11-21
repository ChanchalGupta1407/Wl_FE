import React, { useEffect } from "react";
import { FcDatabase } from "react-icons/fc";
import { FcAcceptDatabase } from "react-icons/fc";
import { FcDeleteDatabase } from "react-icons/fc";
import { FaLayerGroup } from "react-icons/fa";
import { FaArrowDown } from "react-icons/fa";
import { FaArrowUp } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
// import { addAmenities, addUserData } from "../../restaurantSlice";
import { useGetRestaurantDetailsQuery } from "../../services/Restaurant Manager/Restaurants/apiRestaurant";
import { addUserData } from "../../services/Restaurant Manager/Restaurants/restaurantSlice";
import { useGetDashBoardDataQuery } from "../../services/ReferralPartner/Dashboard/apiReferraldashboard";

const RefDashboard = () => {
  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const authStr = window?.localStorage?.auth;
  const authObj = JSON.parse(authStr);
  const resId = authObj.user.restaurantId;
  const { data: referralDashboard } = useGetDashBoardDataQuery();
  console.log(referralDashboard);
  const referralDashboardData =
    referralDashboard && referralDashboard.body ? referralDashboard.body : {};
  const {
    total_approved_restaurants,
    total_rejected_restaurants,
    total_resturants,
  } = referralDashboardData;

  // const { data: fetchedResData, isLoading } = useGetRestaurantDetailsQuery(resId);

  useEffect(() => {
    if (!restaurantStoreData || !window.localStorage.getItem("auth")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantStoreData, navigate]);

  // useEffect(() => {
  //   if (fetchedResData) {
  //     dispatch(addUserData(fetchedResData.data)); // updated store as soon as we get data
  //   }
  // }, [fetchedResData]);

  // useEffect(() => {
  //   if (restaurantStoreData) {
  //     window.localStorage.setItem(
  //       "User_Data",
  //       JSON.stringify(restaurantStoreData)
  //     ); // save in local storage
  //   }
  // }, [restaurantStoreData]);

  return (
    <div className="flex justify-center min-h-screen bg-gradient-to-r from-gray-100 to-gray-200 h-full">
      <div className="bg-white shadow-lg rounded-lg overflow-hidden w-full h-full transform transition-transform duration-300 overflow-y-auto px-2">
        <div className="p-2 sm:p-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-gray-800 mx-auto">
              Welcome to the Dashboard
            </h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          <div className="bg-white p-2 sm:p-6 w-[90%] rounded-lg shadow-lg flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-14 h-14 text-white rounded-full flex items-center justify-center text-2xl mr-4">
                <FcDatabase size="50px" />
              </div>
              <div>
                <h3 className="text-gray-600 text-sm">Total Referrals </h3>
                <p className="text-2xl font-semibold">{total_resturants}</p>
              </div>
            </div>
            <div className="text-3xl ">
              <FaLayerGroup />
            </div>
          </div>
          <div className="bg-white p-2 sm:p-6 w-[90%] rounded-lg shadow-lg flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-14 h-14 text-white rounded-full flex items-center justify-center text-2xl mr-4">
                <FcAcceptDatabase size="50px" />
              </div>
              <div>
                <h3 className="text-gray-600 text-sm">Approved Referrals </h3>
                <p className="text-2xl font-semibold">
                  {total_approved_restaurants}
                </p>
              </div>
            </div>
            <div className="text-green-700 text-3xl">
              <FaArrowUp />
            </div>
          </div>
          <div className="bg-white p-2 sm:p-6 w-[90%] rounded-lg shadow-lg flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-14 h-14 text-white rounded-full flex items-center justify-center text-2xl mr-4">
                <FcDeleteDatabase size="50px" />
              </div>
              <div>
                <h3 className="text-gray-600 text-sm">Rejected Referrals</h3>
                <p className="text-2xl font-semibold">
                  {total_rejected_restaurants}
                </p>
              </div>
            </div>
            <div className="text-red-900 text-3xl">
              <FaArrowDown />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RefDashboard;
