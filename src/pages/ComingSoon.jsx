import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

const ComingSoon = () => {
  const navigate = useNavigate();
  const role = useSelector((store) => store.restaurantData.role);
  const handleClick = () => {
    // for testing; later to be modified
    // navigate("/"); 
    navigate("/register")
  };

  return (
    <div className="h-screen w-full flex justify-center items-center bg-teal-200">
      <div className="flex flex-col justify-center h-[80%] w-[60%]">
        <div className="h-[300px] flex justify-center z-30">
          {/* <h1 className='text-2xl text-black'>
                Page under Construction

                </h1> */}
          <img
            src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/comingSoon-new.png"
            className="h-[200px]"
          />
        </div>
        <div className="h-[350px] -mt-[100px] flex justify-center z-20">
          <img
            src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/giphy.gif"
            className="scale-150 h-[350px] object-cover overflow-hidden"
          />
        </div>
        <div className="flex justify-center z-20">
          <button
            className="relative inline-flex items-center justify-center p-0.5 mb-2 me-2  mt-4 overflow-hidden text-sm font-medium text-white hover:shadow-2xl rounded-lg group bg-gradient-to-br from-green-400 to-blue-600 group-hover:from-green-400 group-hover:to-blue-600 hover:text-white dark:text-white focus:ring-4 focus:outline-none focus:ring-green-200 dark:focus:ring-green-800"
            onClick={handleClick}
          >
            <span className="relative px-5 py-2.5 transition-all ease-in duration-75  dark:bg-gray-900 rounded-md group-hover:bg-opacity-0">
              GO TO Home
            </span>
          </button>
        </div>
      </div>
      <div className="z-10 hidden md:block">
        <img
          src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/tree.png"
          className=" h-screen object-cover overflow-hidden"
        />
      </div>
    </div>
  );
};

export default ComingSoon;
