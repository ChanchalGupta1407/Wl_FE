import React from "react";

const Feedbackcard = ({ photo, name, bookingId,rating,suggestions }) => {
  return (
    <div className="border rounded-lg p-4 shadow-lg m-2 w-52">
      <img src={photo} className="w-16 h-16 rounded-full mb-2 " />
      <h3 className="text-lg font-semibold">{name}</h3>
      <p className="text-gray-500">Booking ID: {bookingId}</p>
      <p className="text-gray-500">rating:{rating}</p>
      <p className="text-gray-500">Suggestions:{suggestions}</p>

    </div>
  );
};

export default Feedbackcard;
