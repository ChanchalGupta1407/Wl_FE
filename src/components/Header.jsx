import React, { useState } from "react";
import UserAvatar from "./UserAvatar";

import { useNavigate } from "react-router-dom";

const Header = ({
  title,
  sticky = true,
  zIndex = 20,
  className = "font-extrabold",
}) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/change-profile-password");
  };

  return (
    <div
      className={`${
        sticky ? "sticky top-0" : ""
      } z-${zIndex} bg-white pb-4 ${className}`}
    >
      <div className="flex items-center justify-between">
        <h2 className="text-3xl text-black font-bold pt-3 mb-4 flex-grow text-center">
          {title}
        </h2>
        <div className="cursor-pointer mr-4" onClick={handleClick}>
          <UserAvatar />
        </div>
      </div>
    </div>
  );
};

export default Header;
