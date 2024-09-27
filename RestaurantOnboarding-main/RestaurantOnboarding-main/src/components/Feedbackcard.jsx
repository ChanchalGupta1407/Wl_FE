import React from 'react';
import { FaRegStar } from "react-icons/fa";

const Feedbackcard = ({ photo, name, bookingId, rating, suggestions }) => {
  return (
    <div className="w-64 h-60 bg-white rounded-lg shadow-lg p-4 m-2 flex flex-col">
      <img src={photo} className="w-16 h-16 object-cover rounded-full mb-2" />
      <h3 className="font-bold text-lg">{name}</h3>
      <div className='flex text-yellow-500 text-xl mb-3'>
      <p><FaRegStar /></p>
      <p><FaRegStar /></p>
      <p><FaRegStar /></p>
      <p><FaRegStar /></p>
      <p><FaRegStar /></p>
      </div>

      {/* <br></br>    */}
   <p className="text-sm ">{suggestions}</p>
   {/* <p className="text-sm border-2 rounded-2xl  ">Booking ID : {bookingId}</p> */}

   <div className="text-base border-2 rounded-2xl p-1 border-gray-300 mt-2">Booking ID: {bookingId}
      </div>
    </div>
  );
};

export default Feedbackcard;