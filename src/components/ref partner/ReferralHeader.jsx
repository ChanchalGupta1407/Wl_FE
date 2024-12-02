import { Divider, IconButton } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import React from "react";

function ReferralHeader({ title, onHandleClick }) {
  return (
    <>
      <div className="bg-white py-4 px-4 flex items-center justify-between">
        <div className="flex justify-center gap-0  md:justify-end md:w-auto ">
          <button
            onClick={onHandleClick}
            className="border-2 button text-white px-3 py-2 rounded-xl"
          >
            + Add Entity
          </button>
        </div>
        {/* Title */}
        <h1 className="text-2xl font-bold text-center flex-grow">{title}</h1>

        {/* Notification Icon on the right */}
        <IconButton edge="end" sx={{ color: "#20B08E"}}>
          <NotificationsIcon />
        </IconButton>
      </div>
      <Divider />
    </>
  );
}

export default ReferralHeader;
