import React from "react";
import { TbCameraUp } from "react-icons/tb";

const ProfileImageBg = ({ togglePopup }) => {
  return (
    <div className="flex justify-center items-center bg-gray-200 h-[200px] lg:h-[306px] rounded-xl w-full">
      <div
        className="rounded-[50%] h-[100px] w-[100px] xl:h-[170px] xl:w-[170px] bg-gray-100 items-center xl:text-[20px] flex justify-center font-semibold hover:cursor-pointer"
        style={{ color: "#808080" }}
        on
        onClick={togglePopup}
      >
        <div className="flex flex-col items-center justify-center h-full w-full relative">
          <TbCameraUp className="text-2xl xl:text-5xl" />

          <div className="mt-2 text-sm xl:text-base">Add Images</div>
        </div>
      </div>
    </div>
  );
};

export default ProfileImageBg;
