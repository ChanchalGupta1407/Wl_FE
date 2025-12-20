import * as React from 'react';

const AvailableCheckbox = ({ checked, checkHandler }) => {
  const handleChange = (event) => {
    checkHandler(event.target.checked);
  };

  return (
    <input
      type="checkbox"
      checked={checked}
      onChange={handleChange}
      aria-label="controlled"
      className="h-4 w-4 cursor-pointer text-teal-primary"
    />
  );
};

export default AvailableCheckbox;
