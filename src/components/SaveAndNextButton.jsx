import React from "react";
import { useNavigate } from "react-router-dom";

const SaveAndNextButton = ({ label, type, navigationHandler }) => {
  return (
    <div className="flex justify-end lg:mr-28 mt-4">
      <button
        type={type}
        onClick={navigationHandler}
        className="py-3 px-6 button text-white rounded-md font-semibold text-lg shadow-md  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#20B08E]  transition-all"
      >
        {label}
      </button>
    </div>
  );
};

export default SaveAndNextButton;
