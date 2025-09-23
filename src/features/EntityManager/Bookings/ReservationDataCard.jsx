import React from 'react';

const UsageCard = ({ title, percentage, count, color }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const roundedPercentage = Math.round(percentage); // Rounding the percentage
  const offset = circumference - (roundedPercentage / 100) * circumference; // Using rounded percentage

  return (
    <div className="">
      <h2 className="text-center text-lg font-semibold">{title}</h2>
      <div className="relative flex justify-center items-center my-3">
        <svg className="w-24 h-24">
          <circle
            className="text-gray-300"
            strokeWidth="15"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx="50%"
            cy="50%"
          />
          <circle
            strokeWidth="15"
            size={160}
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
      <p className="mt-6 text-sm text-gray-600 text-center">
        <span className="font-semibold">Count: </span>
        {count}
      </p>
    </div>
  );
};

export default UsageCard;
