import React from 'react';
import Icon from './Icon/Icon';
const ProcessCard = ({ icon, title, description }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 h-full border border-gray-100">
      <div className="p-8 text-center relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-[#ccfbf1] rounded-bl-full -z-10"></div>
        <div className="bg-[#ccfbf1] h-10 w-10 md:h-12 md:w-12 xl:w-20 xl:h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Icon
            name={icon}
            alt={title}
            className="h-10 w-10 md:h-12 md:w-12 xl:h-20 xl:w-20 object-contain"
          />
        </div>
        <h3 className="text-base xl:text-xl font-bold mb-2 text-[#0d9488]">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );
};

export default ProcessCard;
