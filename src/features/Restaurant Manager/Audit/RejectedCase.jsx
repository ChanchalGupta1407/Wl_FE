import React from "react";

const RejectedCase = ({reason}) => {
  return (
    <>
      <div>
        {/* No file upload logic attached to Rejected button */}
        <button className=" py-2 px-6 rounded md:mr-4 text-red-700 font-bold w-40 text-xl ">
          Rejected !
        </button>
      </div>
      <div className=" py-2 px-6 rounded md:mr-4  w-96 text-wrap text-red-700 text-base">
        {reason}
      </div>
    </>
  );
};

export default RejectedCase;