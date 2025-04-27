import React from "react";

const SaveAndNextButton = ({ label, type, navigationHandler }) => {
  return (
    <div className="flex justify-end mt-4">
      <button
        type={type}
        onClick={navigationHandler}
        className="py-3 px-6 button text-white rounded-md font-semibold text-lg shadow-md  focus:outline-none bg-emerald-600 hover:bg-emerald-700 focus:ring-2 focus:ring-offset-2 focus:ring-[#20B08E]  transition-all"
      >
        {label}
      </button>
    </div>
  );
};

export default SaveAndNextButton;
