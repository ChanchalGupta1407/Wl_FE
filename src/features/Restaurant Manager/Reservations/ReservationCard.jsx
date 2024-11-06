import React from "react";
import { format } from "date-fns";

const ReservationCard = ({ reservation }) => {
  const {
    customer,
    reservation_date,
    seats_requested,
    table,
    duration,
    status,
  } = reservation;

  const customerName = customer?.name || "N/A";
  const tableNo = table?.table_no || "N/A";

  const parsedDate = new Date(reservation_date);
  const formattedDate = format(parsedDate, "dd");
  const formattedMonth = format(parsedDate, "MMM");

  return (
    <div className="bg-gray-100 shadow-md rounded-lg p-4 m-2 w-[320px] md:w-[350px] xl:w-[400px] 2xl:w-[400px] ">
      <div className=" flex justify-between">
        <div className="w-[40%]">
          <div className="flex justify-start">
            <div className=" rounded-[50%] w-8 h-auto mb-2">
              <img src="./../../public/profile-user.png" />
            </div>
            <div className="ml-4 font-semibold ">{customerName}</div>
          </div>
          <div>
            <div className="flex justify-center ml-[13px] xl:-mt-6 -mt-2 w-full ">
              <div className="flex items-center justify-start h-[4.5rem] xl:text-3xl text-xl font-semibold">
                {formattedDate}
              </div>
              <div className="flex items-center justify-center xl:text-3xl text-xl font-semibold ml-3">
                {formattedMonth}
              </div>
            </div>
            <div
              className={`flex justify-center -mt-2 font-bold lg:ml-[13px] ml-[30px] ${
                status === "PENDING"
                  ? "text-yellow-500"
                  : status === "ACCEPTED"
                  ? "text-green-500"
                  : "text-red-500"
              }`}
            >
              {status}
            </div>
          </div>
        </div>
        <div className="w-[10%]"></div>
        <div className="flex flex-col justify-around align-middle w-[50%]">
          <div className="text-gray-800">
            <span className="font-semibold text-black"> Table :</span> {tableNo}
          </div>
          <div className="text-gray-800">
            <span className="font-semibold text-black"> Persons :</span>{" "}
            {seats_requested}
          </div>
          <div className="text-gray-800">
            <span className="font-semibold text-black"> Time :</span> {duration}
            hrs
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationCard;
