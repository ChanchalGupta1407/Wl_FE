// import { Divider, IconButton } from "@mui/material";
// import NotificationsIcon from "@mui/icons-material/Notifications";
// import React, { useEffect, useState } from "react";
// import UserAvatar from "../UserAvatar";
// import { useGetCurrentUserDetailsQuery } from "../../services/Current User/apiCurrentUser";
// import CurrentUserProfile from "../../pages/CurrentUserProfile";
// import Modal from "../../components/Modal";
// import { FaPlus } from "react-icons/fa6";
// import { RiLockPasswordLine } from "react-icons/ri";
// import { FaRegUser } from "react-icons/fa";
// import useHandleLogout from "../../hooks/useHandleLogout";
// import { LuLogOut } from "react-icons/lu";
// import ConfirmationModal from "../ConfirmationModal";

// function ReferralHeader({ title, onHandleClick, showButton }) {
//   const [isOpenModal, setIsOpenModal] = useState(false);
//   const { data: currentuser } = useGetCurrentUserDetailsQuery();
//   const currentUserDataName =
//     currentuser && currentuser.data ? currentuser.data.user : {};
//   const { name } = currentUserDataName;

//   useEffect(() => {
//     if (currentuser) {
//       window.localStorage.setItem("User_Data", JSON.stringify(currentuser)); // save in local storage
//     }
//   }, [currentuser]);
//   const [dropdownOpen, setDropdownOpen] = useState(false);
//   const [isModalOpen, setIsModalOpen] = useState(false);
//   const handleLogout = useHandleLogout();

//   const handleSettingsClick = () => {
//     setDropdownOpen(!dropdownOpen);
//   };

//   const logoutClick = () => {
//     setIsModalOpen(true);
//   };

//   const handleLogoutClose = () => {
//     setIsModalOpen(false);
//     setDropdownOpen(false);
//   };
//   return (
//     <>
//       <div className="bg-white py-4 px-4 flex items-center">
//         <div className="flex justify-center gap-0  md:justify-end md:w-auto ">
//           {showButton && (
//             <button
//               onClick={onHandleClick}
//               className="border-2 button text-white px-3 py-1.5 lg:py-2 rounded-xl bg-primary flex items-center gap-2"
//             >
//               <FaPlus /> Add Entity
//             </button>
//           )}
//         </div>
//         <h1 className="text-base md:text-lg lg:text-2xl font-bold text-center md:text-center flex-grow ml-0 ">
//           {title}
//         </h1>
//         <div className="flex gap-1">
//           {/* <div className="cursor-pointer"
//             onClick={() => setIsOpenModal((show) => !show)}
//           >
//             <UserAvatar fullName={name} />
//           </div>
//  */}

//           <div className="relative">
//             <div className="relative flex shrink-0 overflow-hidden rounded-full h-10 w-10 border-2 border-emerald-500">
//               <div
//                 className="flex h-full w-full items-center justify-center rounded-full bg-emerald-100 text-emerald-700 cursor-pointer"
//                 onClick={handleSettingsClick}
//               >
//                 <FaRegUser size={20} />
//               </div>
//             </div>
//             {dropdownOpen && (
//               <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg">
//                 <ul>
//                   <li
//                     className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
//                     onClick={() => setIsOpenModal((show) => !show)}
//                   >
//                     <RiLockPasswordLine /> Profile
//                   </li>
//                   {/* <li
//                     className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
//                     onClick={() => logoutClick()}
//                   >
//                     <LuLogOut /> Logout
//                   </li> */}
//                 </ul>
//               </div>
//             )}
//           </div>

//           <div className="hidden md:block">
//             <IconButton edge="end" sx={{ color: "#20B08E" }}>
//               <NotificationsIcon />
//             </IconButton>
//           </div>
//           {isOpenModal && (
//             <Modal onClose={() => setIsOpenModal(false)}>
//               <CurrentUserProfile onClose={() => setIsOpenModal(false)} />
//             </Modal>
//           )}
//         </div>
//       </div>
//       <Divider />
//       <ConfirmationModal
//         text={"Are you sure you want to log out?"}
//         isOpen={isModalOpen}
//         onClose={handleLogoutClose}
//         onConfirm={handleLogout}
//       />
//     </>
//   );
// }

// export default ReferralHeader;

import { Divider, IconButton } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import React, { useEffect, useState } from "react";
import { useGetCurrentUserDetailsQuery } from "../../services/Current User/apiCurrentUser";
import CurrentUserProfile from "../../pages/CurrentUserProfile";
import Modal from "../../components/Modal";
import { FaPlus } from "react-icons/fa6";
import { RiLockPasswordLine } from "react-icons/ri";
import { FaRegUser } from "react-icons/fa";
import useHandleLogout from "../../hooks/useHandleLogout";
import { LuLogOut } from "react-icons/lu";
import ConfirmationModal from "../ConfirmationModal";

function ReferralHeader({ title, onHandleClick, showButton }) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const { data: currentuser } = useGetCurrentUserDetailsQuery();
  const currentUserDataName =
    currentuser && currentuser.data ? currentuser.data.user : {};
  const { name } = currentUserDataName;

  useEffect(() => {
    if (currentuser) {
      window.localStorage.setItem("User_Data", JSON.stringify(currentuser));
    }
  }, [currentuser]);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleLogout = useHandleLogout();

  const handleSettingsClick = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const handleLogoutClose = () => {
    setIsModalOpen(false);
    setDropdownOpen(false);
  };

  return (
    <>
      <div className="bg-white py-4 px-4 flex flex-col sm:flex-row items-center sm:justify-between gap-4">
        <div className="flex justify-center md:justify-start md:pl-3">
          {showButton && (
            <button
              onClick={onHandleClick}
              className="border-2 button text-white px-3 py-1.5 lg:py-2 rounded-xl bg-primary flex items-center gap-2"
            >
              <FaPlus /> Add Entity
            </button>
          )}
        </div>

        <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-center sm:text-left w-full sm:w-auto ">
          {title}
        </h1>

        <div className="flex gap-2 items-center">
          <div className="relative">
            <div className="relative flex shrink-0 overflow-hidden rounded-full h-10 w-10 border-2 border-emerald-500">
              <div
                className="flex h-full w-full items-center justify-center rounded-full bg-emerald-100 text-emerald-700 cursor-pointer"
                onClick={handleSettingsClick}
              >
                <FaRegUser size={20} />
              </div>
            </div>
            {dropdownOpen && (
              <div className="absolute -left-16 md:-left-28 z-30 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg">
                <ul>
                  <li
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
                    onClick={() => setIsOpenModal((show) => !show)}
                  >
                    <RiLockPasswordLine /> Profile
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className="hidden md:block">
            <IconButton edge="end" sx={{ color: "#20B08E" }}>
              <NotificationsIcon />
            </IconButton>
          </div>

          {isOpenModal && (
            <Modal onClose={() => setIsOpenModal(false)}>
              <CurrentUserProfile onClose={() => setIsOpenModal(false)} />
            </Modal>
          )}
        </div>
      </div>
      <Divider />
      <ConfirmationModal
        text={"Are you sure you want to log out?"}
        isOpen={isModalOpen}
        onClose={handleLogoutClose}
        onConfirm={handleLogout}
      />
    </>
  );
}

export default ReferralHeader;
