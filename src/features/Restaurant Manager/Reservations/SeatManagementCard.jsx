import React from "react";

const SeatManagementCard = ({ clickHandler }) => {
  return (
    <div className="bg-white shadow-md rounded-lg p-4 w-64 ">
      <h2 className="text-xl font-bold mb-2 text-center">Seat Management</h2>
      <div className="relative flex justify-center items-center">
        <img src="https://workleisure-restaurant-fe.s3.ap-south-1.amazonaws.com/new.png" className="h-24 md:h-20 lg:h-24" />
      </div>
      <p
        className="text-gray-600 mt-2 font-bold hover:cursor-pointer hover:text-[#20B08E] text-center"
        onClick={clickHandler}
      >
        See Details
      </p>
    </div>
  );
};

export default SeatManagementCard;
