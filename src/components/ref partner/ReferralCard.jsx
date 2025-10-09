import React from 'react';

const ReferralCard = ({ Icon, title, description }) => {
  return (
    <div>
      <div className="flex items-center justify-center mb-2">
        <Icon className="text-color" size="30px" />
        <h3 className="text-base font-semibold ml-2">{title}</h3>
      </div>

      <div className="w-64 h-56 p-10  leading-relaxed bg-white border-2 shadow-2xl border-emerald-600 rounded-xl ">
        <p className="text-base">{description}</p>
      </div>
    </div>
  );
};

export default ReferralCard;
