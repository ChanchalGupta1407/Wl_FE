import React from "react";

const Header = ({
  title,
  sticky = true,
  zIndex = 20,
  className = "font-extrabold",
}) => {
  return (
    <div
      className={`${
        sticky ? "sticky top-0" : ""
      } z-${zIndex} bg-white  pb-4 ${className}`}
    >
      <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
        {title}
      </h2>
    </div>
  );
};

export default Header;
