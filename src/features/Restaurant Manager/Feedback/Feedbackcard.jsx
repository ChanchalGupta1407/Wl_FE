import { Typography } from "@mui/material";
import React from "react";
import StarRating from "../Feedback/StarRating"; // Import the StarRating component

const Feedbackcard = ({ photo, name, rating, bookingId, suggestions }) => {
  return (
    <div className="w-72 h-auto bg-white rounded-lg shadow-lg ml-3 flex flex-col">
      <div className="p-2 mb-0 ml-2 mr-2">
        <img src={photo} className="w-16 h-16 object-cover rounded-full mb-1" />
        <h3 className="font-bold text-lg">{name}</h3>

        {/* Use StarRating component to show the stars */}
        <StarRating rating={rating} />

        <p className="text-sm">{suggestions}</p>
      </div>

      <div className="text-base border-t-2 rounded-t-2xl p-1 border-gray-300 text-white bg-[#20B08E] h-auto mt-3">
        <Typography sx={{ padding: "3px", marginLeft: "10px" }}>
          Booking Id: {bookingId}
        </Typography>
      </div>
    </div>
  );
};

export default Feedbackcard;
