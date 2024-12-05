import { Divider, IconButton } from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import React from "react";

function AdminPortalHeader({ title }) {
  return (
    <>
      <div className="sticky top-0 z-40 bg-white py-4 px-6 flex items-center justify-between">
        {/* Title */}
        <h1 className="text-3xl font-bold text-center flex-grow">{title}</h1>

        {/* Notification Icon on the right */}
        <IconButton edge="end" sx={{color:"#20B08E"}}>
          <NotificationsIcon />
        </IconButton>
      </div>
      <Divider />
    </>
  );
}

export default AdminPortalHeader;
