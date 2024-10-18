
import { Divider, IconButton } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import React from "react";

function AdminPortalHeader({ title }) {
  return (
    <>
      <div className="bg-white py-4 px-6 flex items-center justify-between">
        {/* Title */}
        <h1 className="text-2xl font-bold text-center flex-grow">{title}</h1>

        {/* Notification Icon on the right */}
        <IconButton edge="end" sx={{color:"#c60e0e"}}>
          <NotificationsIcon />
        </IconButton>
      </div>
      <Divider />
    </>
  );
}

export default AdminPortalHeader;
