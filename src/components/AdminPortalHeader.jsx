import { Divider, IconButton } from "@mui/material";
import { LuBell, LuLogOut } from "react-icons/lu";
import NotificationsIcon from "@mui/icons-material/Notifications";
import React, { useState } from "react";
import { FaRegUser } from "react-icons/fa6";
import UserAvatar from "./UserAvatar";
import { useGetCurrentUserDetailsQuery } from "../services/Current User/apiCurrentUser";
import CurrentUserProfile from "../pages/CurrentUserProfile";
import Modal from "./Modal";

function AdminPortalHeader({ title, onHandleClick, showButton }) {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const { data: currentuser } = useGetCurrentUserDetailsQuery();
  const currentUserDataName =
    currentuser && currentuser.data ? currentuser.data.user : {};
  const { name } = currentUserDataName;

  return (
    <>
      <div className="bg-white py-4 px-4 flex items-center">
        <div className="flex justify-center gap-0  md:justify-end md:w-auto ">
          {showButton && (
            <button
              onClick={onHandleClick}
              className="border-2 button text-white px-3 py-2 rounded-xl"
            >
              + Add Entity
            </button>
          )}
        </div>
        <h1 className="text-base md:text-2xl font-bold text-left md:text-center flex-grow ml-0 md:ml-11">
          {title}
        </h1>
        <div className="flex gap-3">
          <div className="relative flex shrink-0 overflow-hidden rounded-full h-10 w-10 border-2 border-emerald-500">
            <div
            className="flex h-full w-full items-center justify-center rounded-full bg-emerald-100 text-emerald-700 cursor-pointer"
              onClick={() => setIsOpenModal((show) => !show)}
            >
              <FaRegUser fullName={name} />
            </div>
          </div>
          <div className="hidden md:block">
            {/* <IconButton edge="end" sx={{ color: "#20B08E" }}>
              <NotificationsIcon />
            </IconButton> */}
            <button
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
              aria-label="Notifications"
            >
              <LuBell size={20} />
            </button>
          </div>
          {isOpenModal && (
            <Modal onClose={() => setIsOpenModal(false)}>
              <CurrentUserProfile onClose={() => setIsOpenModal(false)} />
            </Modal>
          )}
        </div>
      </div>
      <Divider />
    </>
  );
}

export default AdminPortalHeader;
