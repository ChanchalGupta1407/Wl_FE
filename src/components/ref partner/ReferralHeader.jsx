import { Divider, IconButton } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import React, { useEffect, useState } from "react";
import UserAvatar from "../UserAvatar";
import { useGetCurrentUserDetailsQuery } from "../../services/Current User/apiCurrentUser";
import CurrentUserProfile from "../../pages/CurrentUserProfile";
import Modal from "../../components/Modal";
import { FaPlus } from "react-icons/fa6";

function ReferralHeader({ title, onHandleClick, showButton }) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const { data: currentuser } = useGetCurrentUserDetailsQuery();
  const currentUserDataName =
    currentuser && currentuser.data ? currentuser.data.user : {};
  const { name } = currentUserDataName;

  useEffect(() => {
    if (currentuser) {
      window.localStorage.setItem("User_Data", JSON.stringify(currentuser)); // save in local storage
    }
  }, [currentuser]);

  return (
    <>
      <div className="bg-white py-4 px-4 flex items-center">
        <div className="flex justify-center gap-0  md:justify-end md:w-auto ">
          {showButton && (
            <button
              onClick={onHandleClick}
              className="border-2 button text-white px-3 py-2 rounded-xl bg-primary flex items-center gap-2"
            >
              <FaPlus /> Add Entity
            </button>
          )}
        </div>
        <h1 className="text-base md:text-2xl font-bold text-left md:text-center flex-grow ml-0 md:ml-11">
          {title}
        </h1>
        <div className="flex gap-1">
          <div className="cursor-pointer"
            onClick={() => setIsOpenModal((show) => !show)}
          >
            <UserAvatar fullName={name} />
          </div>
          <div className="hidden md:block">
            <IconButton edge="end" sx={{ color: "#20B08E" }}>
              <NotificationsIcon />
            </IconButton>
          </div>
          {isOpenModal && <Modal onClose={() => setIsOpenModal(false)}><CurrentUserProfile onClose={() => setIsOpenModal(false)} /></Modal>}
        </div>
      </div>
      <Divider />
    </>
  );
}

export default ReferralHeader;
