import React from 'react';

const UsageCard = ({ title, percentage, count, color }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bg-white shadow-md rounded-lg p-4 w-64 border-[2px] border-red-800">
      <h2 className="text-xl font-bold mb-2">{title}</h2>
      <div className="relative flex justify-center items-center">
        <svg className="w-24 h-24">
          <circle
            className="text-gray-300"
            strokeWidth="4"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="50%"
            cy="50%"
          />
          <circle
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            stroke={color}
            fill="transparent"
            r={radius}
            cx="50%"
            cy="50%"
            style={{ transition: 'stroke-dashoffset 0.35s' }}
          />
        </svg>
        <div className="absolute text-xl font-bold">{percentage}%</div>
      </div>
      <p className="text-gray-600 mt-2 font-semibold"><span className='text-lg font-bold'>Count:    </span>{count}</p>
    </div>
  );
};

export default UsageCard;
