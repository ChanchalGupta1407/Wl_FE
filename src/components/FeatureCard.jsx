import React from 'react';

const FeatureCard = ({ icon, title, description }) => {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 text-center  hover:-translate-y-2 transition-all duration-300 ease-in-out hover:scale-[1.03] hover:shadow-[0_10px_25px_rgba(5,150,105,0.6)] h-full">
      <div className="flex justify-center mb-6">
        <div className="bg-[#ccfbf1] p-0 rounded-full">{icon}</div>
      </div>
      <h3 className="text-lg font-semibold mb-3 text-[#0d9488]">{title}</h3>
      <p className="text-gray-600 text-sm">{description}</p>
    </div>
  );
};

export default FeatureCard;
