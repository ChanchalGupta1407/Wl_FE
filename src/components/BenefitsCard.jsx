import React from 'react';
import Icon from './Icon/Icon';
const ProcessCard = ({ icon, title, description }) => {
  return (
    <div className="white-bg rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 h-full border border-gray">
      <div className="p-8 text-center relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-teal-light rounded-bl-full -z-10"></div>
        <div className="bg-teal-light h-10 w-10 md:h-12 md:w-12 xl:w-20 xl:h-20 rounded-full flex items-center justify-center mx-auto mb-6">
          <Icon
            name={icon}
            alt={title}
            className="h-10 w-10 md:h-12 md:w-12 xl:h-20 xl:w-20 object-contain"
          />
        </div>
        <h3 className="text-base xl:text-xl font-bold mb-2 text-teal-primary">{title}</h3>
        <p className="text-gray">{description}</p>
      </div>
    </div>
  );
};

export default ProcessCard;
