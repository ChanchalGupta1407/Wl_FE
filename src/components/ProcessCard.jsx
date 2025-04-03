import React from "react";

const ProcessCard = ({ icon, title, subtitle, description }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 h-full border border-gray-100">
      <div className="p-8 text-center relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-teal-50 rounded-bl-full -z-10"></div>
        <img
          src={icon}
          alt={title}
          className="w-24 h-24 object-contain mx-auto mb-6 transition-transform duration-500 hover:scale-110"
        />
        <h3 className="text-xl font-bold mb-2 text-teal-800">{title}</h3>
        {subtitle && (
          <p className="text-teal-600 text-sm mb-3 font-medium">{subtitle}</p>
        )}
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );
};

export default ProcessCard;
