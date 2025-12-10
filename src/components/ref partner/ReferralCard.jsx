import React from 'react';

const ReferralCard = ({
  number,
  title,
  description,
  containerClass = '',
  descriptionClass = '',
}) => {
  return (
    <div>
      <div className="flex items-center gap-2 mb-3 min-h-[48px]">
        <div className="flex items-center justify-center h-6 w-6 lg:w-8 lg:h-8 rounded-full bg-emerald-600 white-text lg:font-bold lg:text-base">
          {number}
        </div>
        <h3 className="lg:text-base lg:font-semibold ml-1 leading-snug text-left">{title}</h3>
      </div>

      <div
        className={`w-64 h-56 p-10 leading-relaxed bg-white border-2 shadow-2xl border-emerald-600 rounded-xl ${containerClass}`}
      >
        <p className={`text-base ${descriptionClass}`}>{description}</p>
      </div>
    </div>
  );
};

export default ReferralCard;
