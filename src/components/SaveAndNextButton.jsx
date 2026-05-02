import React from 'react';
import Button from './common/Button';

const SaveAndNextButton = ({ label, type, navigationHandler }) => {
  return (
    <div className="flex justify-end mt-4">
      <Button
        type={type}
        onClick={navigationHandler}
        className="py-1.5 mb-4 lg:mb-4 xl:mb-4 xl:py-1.5 px-6 button text-white rounded-md lg:font-semibold text-sm md:text-base lg:text-lg shadow-md  focus:outline-none bg-[#0d9488] focus:ring-2 focus:ring-offset-2 focus:ring-[var(--focus-color)] transition-all"
      >
        {label}
      </Button>
    </div>
  );
};

export default SaveAndNextButton;
