import { Typography } from "@mui/material";
import React from "react";
import { FaRegStar } from "react-icons/fa";

const Feedbackcard = ({ photo, name, bookingId, suggestions }) => {
  return (
    <div className="w-64 h-auto bg-white rounded-lg shadow-lg ml-3  flex flex-col">
      <div className="p-2 mb-0 mt-2 ml-2 mr-2">
        <img src={photo} className="w-16 h-16 object-cover rounded-full mb-2" />
        <h3 className="font-bold text-lg">{name}</h3>
        <div className="flex text-yellow-500 text-xl mb-3 ">
          <p>
            <FaRegStar className="mr-1" />
          </p>
          <p>
            <FaRegStar className="mr-1"  />
          </p>
          <p>
            <FaRegStar className="mr-1" />
          </p>
          <p>
            <FaRegStar className="mr-1"/>
          </p>
          <p>
            <FaRegStar className="mr-1" />
          </p>
        </div>

        {/* <br></br>    */}
        <p className="text-sm ">{suggestions}</p>
        {/* <p className="text-sm border-2 rounded-2xl  ">Booking ID : {bookingId}</p> */}
      </div>

      <div className="text-base border-t-2 rounded-t-2xl p-1 border-gray-300 text-white bg-red-800 h-auto">
        <Typography sx={{ padding: "3px",marginLeft:"10px"}}>Booking ID: {bookingId}</Typography>
      </div>
    </div>
  );
};

export default Feedbackcard;
