import { useState } from "react";
import { RiUserSettingsLine } from "react-icons/ri";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "./ConfirmationModal";
import { useDispatch } from "react-redux";
import { clearAuthDataFromStorage, logoutAsync } from "../services/Restaurant Manager/auth/authSlice";
import { resetState as resetRestaurantData } from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { resetState as resetCurrentUserData } from "../services/Current User/currentUserSlice";
import { resetState as resetAuthSlice } from "../services/Restaurant Manager/auth/authSlice";
import {
  clearAllAmenities,
  clearAllSpaceTypes,
  clearUserData,
} from "../services/Restaurant Manager/Restaurants/restaurantSlice";

const Header = ({
  title,
  sticky = true,
  zIndex = 20,
  className = "font-extrabold",
}) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dispatch = useDispatch();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSettingsClick = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const logoutClick = () => {
    setIsModalOpen(true);
  };

  const handleChangePassword = () => {
    navigate("/change-profile-password");
  };

  const handleLogoutClose = () => {
    setIsModalOpen(false);
  };

  const handleLogoutConfirm = () => {
    clearUserDataFromRedux();
    localStorage.removeItem("User_Data");
    localStorage.removeItem("auth");
    localStorage.removeItem("role");
    dispatch(logoutAsync());
    navigate("/");
    setIsModalOpen(false);

    dispatch(currentUserApi.util.resetApiState());
    dispatch(reservationApi.util.resetApiState());
    dispatch(tableApi.util.resetApiState());
    dispatch(amenityApi.util.resetApiState());
    dispatch(spaceTypeApi.util.resetApiState());
    dispatch(feedbackApi.util.resetApiState());
    dispatch(restaurantApi.util.resetApiState());
    dispatch(tableManagementApi.util.resetApiState());
    dispatch(restaurantAuditApi.util.resetApiState());
    dispatch(adminRestaurantApi.util.resetApiState());
    dispatch(userManagementApi.util.resetApiState());
    dispatch(adminDashBoardApi.util.resetApiState());
    dispatch(referralDashBoardApi.util.resetApiState());
    dispatch(restaurantDashBoardApi.util.resetApiState());
    dispatch(referralTableApi.util.resetApiState());
    dispatch(masterDataApi.util.resetApiState());
    dispatch(userApi.util.resetApiState());
    dispatch(subscriptionApi.util.resetApiState());

    store.dispatch(resetRestaurantData());
    store.dispatch(resetCurrentUserData());
    store.dispatch(resetAuthSlice());
  };

  const clearUserDataFromRedux = () => {
    // remove user data from the redux store
    dispatch(clearUserData());
    dispatch(clearAllAmenities());
    dispatch(clearAllSpaceTypes());
    dispatch(clearAuthDataFromStorage());
    navigate("/");
  };

  return (
    <div
      className={`${sticky ? "sticky top-0" : ""
        } z-${zIndex} bg-white pb-4 ${className} shadow-xl mb-3`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-3xl text-black font-bold pt-3 mb-4 flex-grow text-center">
          {title}
        </h2>
        <div className="relative">
          <div className="cursor-pointer mr-4" onClick={handleSettingsClick}>
            <RiUserSettingsLine size={"28px"} />
          </div>
          {dropdownOpen && (
            <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg">
              <ul>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={handleChangePassword}
                >
                  Change Password
                </li>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  onClick={() => logoutClick()}
                >
                  Logout
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
      <ConfirmationModal
        text={"Are you sure you want to log out?"}
        isOpen={isModalOpen}
        onClose={handleLogoutClose}
        onConfirm={handleLogoutConfirm}
      />
    </div>
  );
};

export default Header;