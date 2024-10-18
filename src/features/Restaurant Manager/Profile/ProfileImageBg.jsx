import React from 'react'
import { TbCameraUp } from "react-icons/tb";

const ProfileImageBg = ({togglePopup}) => {
  return (
    <div className="flex justify-center items-center bg-gray-200 h-[306px] rounded-xl w-full">
              <div
                className="rounded-[50%] h-[170px] w-[170px] bg-gray-100 items-center text-[20px] flex justify-center font-semibold hover:cursor-pointer"
                style={{ color: "#808080" }}
                on onClick={togglePopup}
              >
                <div className="flex flex-col items-center justify-center h-full w-full relative">
                  <TbCameraUp size="30px" color="gray" />
                  <div className="mt-2">Add Images</div>
                  {/* <input
                    type="file"
                    onChange={handleFileUpload}
                    className="absolute opacity-0 h-full w-full cursor-pointer "
                  /> */}
                </div>
              </div>
            </div>
  )
}

export default ProfileImageBg
