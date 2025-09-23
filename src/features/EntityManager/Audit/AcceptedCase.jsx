import React from 'react';
import { TiTick } from 'react-icons/ti';

const AcceptedCase = () => {
  return (
    <div>
      <div className=" rounded md:mr-4 w-40 text-green-600 font-bold text-xl flex justify-center ">
        <div className="mx-2">Accepted</div>
        <div className="flex justify-center items-center">
          <TiTick color="#16a34a" size="25px" />
        </div>
      </div>
    </div>
  );
};

export default AcceptedCase;
