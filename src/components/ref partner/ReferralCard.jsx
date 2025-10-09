import React from 'react';

const ReferralCard = ({ number, title, description }) => {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3 min-h-[48px]">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-base">
          {number}
        </div>
        <h3 className="text-base font-semibold ml-1 leading-snug">{title}</h3>
      </div>

      <div className="w-64 h-56 p-10 leading-relaxed bg-white border-2 shadow-2xl border-emerald-600 rounded-xl">
        <p className="text-base">{description}</p>
      </div>
    </div>
  );
};

export default ReferralCard;
