import React from 'react';

const FeatureCard = ({ icon, title, description }) => {
  return (
    <div className="white-bg rounded-xl shadow-md p-6 text-center  hover:-translate-y-2 hover-scale-shadow h-full">
      <div className="flex justify-center mb-6">
        <div className="bg-teal-light p-0 rounded-full">{icon}</div>
      </div>
      <h3 className="text-lg font-semibold mb-3 text-teal-primary">{title}</h3>
      <p className="text-gray text-sm">{description}</p>
    </div>
  );
};

export default FeatureCard;
