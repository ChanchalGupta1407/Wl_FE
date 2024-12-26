import { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import BasicDatePicker from "../../../components/DatePicker";
import HourPicker from "../../../components/HourPicker";
import UsageCard from "../../Restaurant Manager/Reservations/ReservationDataCard";
import SeatManagementCard from "../../Restaurant Manager/Reservations/SeatManagementCard";
import BasicCard from "../../../components/BasicDataCard";

function AdminReservations() {
  const [fromHours, setFromHours] = useState("00:00");
  const [toHours, setToHours] = useState("00:00");
  const [visiting_date, setVisiting_date] = useState();
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  return (
    <>
    <AdminPortalHeader title="Admin Reservations "/>
      <div className="flex justify-center mt-10">
        
        <div className="mb-5 mx-5 rounded-lg md:w-[75%] w-auto sm:w- m-2 bg-white ">
          <div className="float-right p-3 text-md font-[600] text-[#20B08E] hover:underline hover:cursor-pointer">
            See All Reservations &gt;
          </div>
          <div className="md:flex md:justify-end justify-center md:mx-10 mb-16 align-middle mt-14">
            <div className=" flex justify-center mx-2 md:mt-8">
              <BasicDatePicker date={visiting_date} />
            </div>
            <div className="lg:flex lg:justify-evenly">
              <div className="flex justify-center mx-2">
                <HourPicker label={"From"} currentTime={fromHours} />
              </div>
              <div className="flex justify-center mx-2">
                <HourPicker label={"To"} currentTime={toHours} />
              </div>
            </div>
            <div className="lg:flex lg:justify-evenly ">
              <div className="mx-2 flex justify-center">
                <button className="button text-white font-semibold py-[2px] px-[10px] rounded-md mx-2 mt-[36px]">
                  Apply
                </button>
              </div>
            </div>
          </div>

          <div className="sm:flex sm:justify-evenly flex-wrap my-4 mx-10 mb-7">
            <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105">
              <UsageCard title={"Occupied Tables"} color={"#94a3b8"} />
            </div>
            <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
              <UsageCard
                title={"Vacant Tables"}
                color={"#84cc16"}
                className="lg"
              />
            </div>
            <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
              <BasicCard title={"Total Customers Visited"} count="300"/>
            </div>
            <div className="mx-4 my-4 flex lg:w-[256px] sm:w-[225px] w-[256px] md:w-[200px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
              <SeatManagementCard />
            </div>
          </div>
        </div>
        {/* <div className="">
        {showOverlay && <OverlaySeatMap />}
      </div> */}
      </div>
    </>
  );
}
export default AdminReservations;
