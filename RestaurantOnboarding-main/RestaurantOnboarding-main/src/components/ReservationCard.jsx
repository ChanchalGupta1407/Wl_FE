import React from "react";

const ReservationCard = () => {
  return (
    <div className="bg-gray-100 shadow-md rounded-lg p-4 m-2 w-[320px] md:w-[350px] xl:w-[450px] 2xl:w-[450px] ">
      <div className=" flex justify-between">
        <div className="w-[40%]">
          <div className="flex justify-start">
            <div className=" rounded-[50%] w-8 h-auto mb-2">
              <img src="./../../public/profile-user.png" />
            </div>
            <div className="ml-4 font-semibold ">Joey Tribanni</div>
          </div>
          <div className="flex justify-center ml-[13px] xl:-mt-6 -mt-2 w-full ">
            
              <div className="flex items-center justify-start h-[4.5rem] xl:text-3xl text-xl font-semibold">
                26
              </div>
              <div className="flex items-center justify-center xl:text-3xl text-xl font-semibold ml-3">
                mar
              </div>
            
          </div>
        </div>
        <div className="w-[20%]">
        </div>
        <div className="flex flex-col justify-around align-middle w-[40%]">
              <div className="text-gray-800">
                <span className="font-semibold text-black"> Table :</span> 21
              </div>
              <div className="text-gray-800">
                <span className="font-semibold text-black"> Persons :</span> 6
              </div>
              <div className="text-gray-800">
                <span className="font-semibold text-black"> Time :</span> 11:00 am -
                03:00 pm
              </div>
            </div>
      </div>
    </div>
  );
};

export default ReservationCard;
