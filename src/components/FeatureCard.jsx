import React from "react";

const FeatureCard = ({ icon, title, description }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 text-center transition-all duration-300 hover:shadow-xl hover:-translate-y-2 hover:shadow-teal-100 h-full">
      <div className="flex justify-center mb-6">
        <div className="bg-teal-50 p-4 rounded-full">
          {icon}
        </div>
      </div>
      <h3 className="text-lg font-semibold mb-3 text-teal-800">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
};

export default FeatureCard;