import React from 'react';
import { FaQuoteRight } from 'react-icons/fa';
import { FiMapPin } from 'react-icons/fi';

const TestimonialCard = ({ image, name, promocode, location }) => {
  return (
    <div className="white-bg rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 border border-gray h-full">
      <div className="relative ">
        <img src={image} alt={name} className="w-full h-48 object-cover" />
        <div className="absolute top-4 left-4 bg-teal-primary p-2 rounded-full white-text">
          <FaQuoteRight className="lg:h-6 lg:w-6" />
        </div>
      </div>
      <div className="p-6">
        <h3 className="text-base md:text-lg font-bold mb-3 text-teal-primary xl:text-nowrap">
          {name}
        </h3>
        {/* <p className="text-gray-600 mb-4 italic">"{review}"</p> */}
        <p className=" text-gray mb-4 shadow-sm text-base">{promocode}</p>

        <div className="flex items-center text-teal-primary">
          <FiMapPin className="h-4 w-4 mr-2" />
          <span className="text-sm">{location}</span>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCard;
