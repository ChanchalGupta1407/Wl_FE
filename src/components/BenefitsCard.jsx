import React from 'react';
import Icon from './Icon/Icon';

/**
 * BenefitsCard — renders a single benefit item.
 * @param {string} icon - Icon name
 * @param {string} title - Card title
 * @param {string} description - Card description
 * @param {boolean} darkMode - When true, renders with white text optimized for dark/teal backgrounds
 */
const ProcessCard = ({ icon, title, description, darkMode = false }) => {
  return (
    <div
      className={`rounded-xl overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 h-full border ${
        darkMode
          ? 'bg-white/10 backdrop-blur-sm border-white/20 shadow-lg'
          : 'bg-white shadow-lg border-gray-100'
      }`}
    >
      <div className="p-8 text-center relative">
        <div
          className={`absolute top-0 right-0 w-24 h-24 rounded-bl-full -z-10 ${
            darkMode ? 'bg-white/10' : 'bg-[#ccfbf1]'
          }`}
        />
        <div
          className={`h-10 w-10 md:h-12 md:w-12 xl:w-20 xl:h-20 rounded-full flex items-center justify-center mx-auto mb-6 ${
            darkMode ? 'bg-white/15' : 'bg-[#ccfbf1]'
          }`}
        >
          <Icon
            name={icon}
            alt={title}
            className={`h-10 w-10 md:h-12 md:w-12 xl:h-20 xl:w-20 object-contain ${
              darkMode ? 'brightness-0 invert' : ''
            }`}
          />
        </div>
        <h3
          className={`text-base xl:text-xl font-bold mb-2 ${
            darkMode ? 'text-white' : 'text-[#0d9488]'
          }`}
        >
          {title}
        </h3>
        <p className={darkMode ? 'text-teal-100/80' : 'text-gray-600'}>{description}</p>
      </div>
    </div>
  );
};

export default ProcessCard;
