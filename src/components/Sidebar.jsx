import React, { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { IoHome, IoWalletOutline } from "react-icons/io5";
import { IoRestaurant } from "react-icons/io5";
import { BiSolidCool } from "react-icons/bi";
import { TbSpaces } from "react-icons/tb";
import { FaCircleUser } from "react-icons/fa6";
import { CiLogout } from "react-icons/ci";
import { IoCalendarSharp } from "react-icons/io5";
import { SiTablecheck } from "react-icons/si";
import { GrDocumentVerified } from "react-icons/gr";
import { FaPeopleGroup } from "react-icons/fa6";
import { FaUserGroup } from "react-icons/fa6";
import { handleLogout, handleTimeOut } from "../utils/helperFunctions";
import { useDispatch, useSelector } from "react-redux";
import {
  clearAllAmenities,
  clearAllSpaceTypes,
  clearUserData,
} from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { PiListStarBold } from "react-icons/pi";
import {
  clearAuthDataFromStorage,
  logoutAsync,
} from "../services/Restaurant Manager/auth/authSlice";
import { BiSolidSelectMultiple } from "react-icons/bi";
import ConfirmationModal from "./ConfirmationModal";
import { currentUserApi } from "../services/Current User/apiCurrentUser";
import { resetState as resetRestaurantData } from "../services/Restaurant Manager/Restaurants/restaurantSlice";
import { resetState as resetCurrentUserData } from "../services/Current User/currentUserSlice";
import { resetState as resetAuthSlice } from "../services/Restaurant Manager/auth/authSlice";
import store from "../store";
import { restaurantApi } from "../services/Restaurant Manager/Restaurants/apiRestaurant";
import { reservationApi } from "../services/Restaurant Manager/Reservations/apiReservation";
import { tableApi } from "../services/Restaurant Manager/Tables/apiTables";
import { amenityApi } from "../services/Restaurant Manager/amenity/apiAmenity";
import { spaceTypeApi } from "../services/Restaurant Manager/spaceTypes/apiSpaceTypes";
import { feedbackApi } from "../services/Restaurant Manager/Feedbacks/apiFeedback";
import { tableManagementApi } from "../services/Restaurant Manager/Tables/apiTableManagement";
import { restaurantAuditApi } from "../services/AdminPortal/Audit/apiRestaurantAudit";
import { adminRestaurantApi } from "../services/AdminPortal/Restaurant/apiAdminRestaurant";
import { userManagementApi } from "../services/AdminPortal/UserManagement/apiUserManagement";
import { adminDashBoardApi } from "../services/AdminPortal/Dashboard/apiDashBoard";
import { referralDashBoardApi } from "../services/ReferralPartner/Dashboard/apiReferraldashboard";
import { restaurantDashBoardApi } from "../services/Restaurant Manager/Dashboard/apiRMDashboard";
import { referralTableApi } from "../services/ReferralPartner/Referral Table/apiReferralTable";
import { masterDataApi } from "../services/AdminPortal/MasterData/apiMasterData";
import { userApi } from "../services/Password/apiPassword";
import { subscriptionApi } from "../services/ReferralPartner/Subscriptions/apiSubscription";

const Sidebar = ({ open, setOpen }) => {
  const location = useLocation();
  const dispatch = useDispatch();
  const role = useSelector((store) => store.auth.user.role);
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const restaurantManagerMenus = [
    { title: "Dashboard", icon: <IoHome />, path: "/restaurant_manager" },
    {
      title: "Profile",
      icon: <FaCircleUser />,
      gap: true,
      path: "/restaurant_manager/profile",
    },
    {
      title: "Tables",
      icon: <SiTablecheck />,
      path: "/restaurant_manager/tableManagement",
    },
    // {
    //   title: "Menu",
    //   icon: <BiSolidFoodMenu />,
    //   path: "/restaurant_manager/menu",
    // },
    {
      title: "Amenities",
      icon: <BiSolidCool />,
      path: "/restaurant_manager/amenity",
    },
    {
      title: "Space Type",
      icon: <TbSpaces />,
      path: "/restaurant_manager/space",
    },
    // {
    //   title: "Audit",
    //   icon: <AiOutlineAudit />,
    //   path: "/restaurant_manager/Audit",
    // },
    {
      title: "Reservations",
      icon: <IoCalendarSharp />,
      path: "/restaurant_manager/reservations",
    },
    // {
    //   title: "Feedbacks",
    //   icon: <MdReviews />,
    //   path: "/restaurant_manager/FeedbackSuggestion",
    // },
  ];

  const referralPartnerMenus = [
    { title: "Dashboard", icon: <IoHome />, path: "/referral_partner" },
    // {
    //   title: "Profile",
    //   icon: <FaCircleUser />,
    //   gap: true,
    //   path: "/referral_partner/profile",
    // },
    {
      title: "My Referrals",
      icon: <PiListStarBold />,
      gap: true,
      path: "/referral_partner/referrals",
    },
    {
      title: "Subscriptions",
      icon: <BiSolidSelectMultiple />,
      gap: true,
      path: "/referral_partner/subscriptions",
    },
    {
      title: "Wallet",
      icon: <IoWalletOutline />,
      gap: true,
      path: "/referral_partner/wallet",
    },
  ];

  const adminMenues = [
    { title: "Dashboard", icon: <IoHome />, path: "/admin/dashboard" },
    {
      title: "Audit",
      icon: <GrDocumentVerified />,
      path: "/admin/restaurantAudits",
    },
    {
      title: "Restaurants",
      icon: <IoRestaurant />,
      path: "/admin/restaurants",
    },
    { title: "Users", icon: <FaUserGroup />, path: "/admin/usersManagement" },
    { title: "Master Data", icon: <TbSpaces />, path: "/admin/masterData" },
    { title: "Visitors", icon: <FaPeopleGroup />, path: "/admin/visitors" },
    {
      title: "Reservations",
      icon: <IoCalendarSharp />,
      path: "/admin/reservations",
    },
  ];

  const Logout = [{ title: "Logout", icon: <CiLogout />, gap: true }];

  const clearUserDataFromRedux = () => {
    // remove user data from the redux store
    dispatch(clearUserData());
    dispatch(clearAllAmenities());
    dispatch(clearAllSpaceTypes());
    dispatch(clearAuthDataFromStorage());
    navigate("/");
  };

  // useEffect(() => {
  //   const now = new Date();
  //   const expiry = localStorage.getItem("expiry");
  //   if (now.getTime() > expiry) {
  //     handleTimeOut();
  //     clearUserDataFromRedux();
  //   }
  // });

  const logoutClick = () => {
    setIsModalOpen(true);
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

  const handleLogoutClose = () => {
    setIsModalOpen(false);
  };

  return (
    <div
      className={`sidebar-background flex fixed z-50 border-r-2 h-screen lg:h-screen min-[320px]:h-full ${
        open ? "transition-all duration-300 ease-in-out" : ""
      }`}
    >
      <div
        className={`${
          open ? "min-[320px]:w-[225px]" : "min-[320px]:w-14 sm:w-20 lg:w-24 "
        } h-full p-3 xl:p-5  relative duration-300 transition-all ease-in-out`}
      >
        <div className="flex -mr-2 justify-end md:mr-2 xl:mr-auto">
          <img
            src={`${
              open
                ? "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2030%2030%22%3E%3Cpath%20fill%3D%22%23fcfcfc%22%20fill-rule%3D%22evenodd%22%20d%3D%22M27%2014.5C27%207.596%2021.404%202%2014.5%202S2%207.596%202%2014.5%207.596%2027%2014.5%2027%2027%2021.404%2027%2014.5zm-24%200C3%208.149%208.149%203%2014.5%203S26%208.149%2026%2014.5%2020.851%2026%2014.5%2026%203%2020.851%203%2014.5zm7.49.354%205.656%205.656a.5.5%200%200%200%20.708%200l.707-.707a.5.5%200%200%200%200-.707L12.964%2014.5l4.597-4.596a.5.5%200%200%200%200-.707l-.707-.707a.5.5%200%200%200-.708%200l-5.656%205.656a.495.495%200%200%200%200%20.708z%22%20class%3D%22color000000%20svgShape%22%2F%3E%3C%2Fsvg%3E"
                : "data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2030%2030%22%3E%3Cpath%20fill%3D%22%23fcfcfc%22%20fill-rule%3D%22evenodd%22%20d%3D%22M27%2014.5C27%207.596%2021.404%202%2014.5%202S2%207.596%202%2014.5%207.596%2027%2014.5%2027%2027%2021.404%2027%2014.5zm-24%200C3%208.149%208.149%203%2014.5%203S26%208.149%2026%2014.5%2020.851%2026%2014.5%2026%203%2020.851%203%2014.5zm7.49.354%205.656%205.656a.5.5%200%200%200%20.708%200l.707-.707a.5.5%200%200%200%200-.707L12.964%2014.5l4.597-4.596a.5.5%200%200%200%200-.707l-.707-.707a.5.5%200%200%200-.708%200l-5.656%205.656a.495.495%200%200%200%200%20.708z%22%20class%3D%22color000000%20svgShape%22%2F%3E%3C%2Fsvg%3E"
            }`}
            className={` cursor-pointer  w-6 md:w-8 md:-mr-3  ${
              !open && "rotate-180"
            }`}
            onClick={() => setOpen(!open)}
          />
        </div>

        <img
          src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/latestLogo.png"
          className={`w-10 md:w-16 mt-3 xl:mt-4 cursor-pointer mx-auto duration-500 transform rounded-[50%] mb-2 ${
            open ? "rotate-[360deg] scale-150 rounded-[50%] mb-2" : ""
          } `}
        />

        <h1
          className={`mt-4 xl:mt-6 text-white text-center origin-left font-bold text-xl duration-200 ${
            !open && "scale-0"
          }`}
        >
          Workleisure
        </h1>

        <ul className="pt-3 xl:pt-6 flex flex-col justify-center">
          {role === "restaurant_manager" &&
            restaurantManagerMenus.map((Menu, index) => (
              <NavLink
                to={Menu.path}
                key={index}
                className={() =>
                  `flex rounded-md p-[7px] xl:p-2 cursor-pointer hover:bg-light-white text-white text-m items-center gap-x-4 mt-1 xl:mt-2"
                } ${location.pathname === Menu.path ? "sidebar-text" : ""}`
                }
              >
                <div className="icon text-xl font-bold">{Menu.icon}</div>
                <span
                  className={`${!open && "hidden"} origin-left duration-200`}
                >
                  {Menu.title}
                </span>
              </NavLink>
            ))}
          {role === "referral_partner" &&
            referralPartnerMenus.map((Menu, index) => (
              <NavLink
                to={Menu.path}
                key={index}
                className={() =>
                  `flex rounded-md p-[7px] xl:p-2 cursor-pointer hover:bg-light-white text-white text-m items-center gap-x-4 mt-1 xl:mt-2"
                } ${location.pathname === Menu.path ? "sidebar-text " : ""}`
                }
              >
                <div className="icon text-xl font-bold">{Menu.icon}</div>
                <span
                  className={`${!open && "hidden"} origin-left duration-200`}
                >
                  {Menu.title}
                </span>
              </NavLink>
            ))}
          {role === "admin" &&
            adminMenues.map((Menu, index) => (
              <NavLink
                to={Menu.path}
                key={index}
                className={() =>
                  `flex rounded-md p-[7px] xl:p-2 cursor-pointer hover:bg-light-white text-white text-m items-center gap-x-4 mt-1 xl:mt-2"
                } ${location.pathname === Menu.path ? "sidebar-text " : ""}`
                }
              >
                <div className="icon text-xl font-bold">{Menu.icon}</div>
                <span
                  className={`${!open && "hidden"} origin-left duration-200`}
                >
                  {Menu.title}
                </span>
              </NavLink>
            ))}
          {Logout.map((Menu, index) => (
            <NavLink
              key={index}
              to="#"
              onClick={(e) => {
                e.preventDefault();
                logoutClick();
              }}
              className={() =>
                `flex rounded-md p-[7px] xl:p-2 cursor-pointer hover:bg-light-white text-white text-m items-center gap-x-4 mt-1 xl:mt-2"
                } `
              }
            >
              <div className="icon text-2xl font-bold">{Menu.icon}</div>
              <span
                className={`${
                  !open && "hidden"
                } origin-left duration-200 text-m font-semibold`}
              >
                {Menu.title}
              </span>
            </NavLink>
          ))}
        </ul>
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

export default Sidebar;
