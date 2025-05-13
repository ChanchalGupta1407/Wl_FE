import { useState } from "react";
import AdminPortalHeader from "../../../components/AdminPortalHeader";
import BasicDatePicker from "../../../components/DatePicker";
import HourPicker from "../../../components/HourPicker";
import UsageCard from "../../Restaurant Manager/Bookings/ReservationDataCard";
import SeatManagementCard from "../../Restaurant Manager/Bookings/SeatManagementCard";
import BasicCard from "../../../components/BasicDataCard";

function AdminReservations() {
  const [fromHours, setFromHours] = useState("00:00");
  const [toHours, setToHours] = useState("00:00");
  const [visiting_date, setVisiting_date] = useState();
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  return (
    <>
      <AdminPortalHeader title="Admin Bookings " />
      <div className="min-h-screen pb-12">
        <div className="bg-white p-6 rounded shadow-lg w-full  mt-8 animate-fade-in">
          <div className="float-right p-3 text-md font-[600] text-[#20B08E] hover:underline hover:cursor-pointer">
            See All Bookings &gt;
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4 w-full">
            {/* <div className=" flex justify-center mx-2 md:mt-8">
              <BasicDatePicker date={visiting_date} />
            </div> */}
             <div className="rounded-lg border dark:border-white/10 bg-card text-card-foreground shadow-sm p-6 ">
              <span className="font-medium text-sm text-[#1b2b41b0] ">Date</span>
              <div className="">
                <BasicDatePicker date={visiting_date} placeholderText={"Date"} />
              </div>
            </div>
            {/* <div className="lg:flex lg:justify-evenly">
              <div className="flex justify-center mx-2">
                <HourPicker label={"From"} currentTime={fromHours} />
              </div>
              <div className="flex justify-center mx-2">
                <HourPicker label={"To"} currentTime={toHours} />
              </div>
            </div> */}
             <div className="rounded-lg border dark:border-white/10 bg-card text-card-foreground shadow-sm p-6 pt-0">
              {/* <span className="font-bold text-color">From</span> */}
              <div className="">
                <HourPicker label={"From"} currentTime={fromHours} />
              </div>
            </div>
             <div className="rounded-lg border dark:border-white/10 bg-card text-card-foreground shadow-sm p-6 pt-0">
              {/* <span className="font-bold text-color">To</span> */}
              <div>
                <HourPicker label={"To"} currentTime={toHours} />
              </div>
            </div>
         
          </div>
             <div className="lg:flex lg:justify-evenly ">
              <div className="mx-2 flex justify-center">
                <button className="button bg-primary text-white font-semibold py-[6px] px-[16px] rounded-md mx-2 mt-4">
                  Apply
                </button>
              </div>
            </div>

             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 p-4">
          <div className="rounded-lg p-6 border dark:border-white/10 bg-card text-card-foreground shadow-sm transition-transform transform hover:scale-105">
              <UsageCard title={"Occupied Tables"} color={"#94a3b8"} />
            </div>
          <div className="rounded-lg p-6 border dark:border-white/10 bg-card text-card-foreground shadow-sm transition-transform transform hover:scale-105">
              <UsageCard
                title={"Vacant Tables"}
                color={"#84cc16"}
                className="lg"
              />
            </div>
          <div className="rounded-lg p-6 border dark:border-white/10 bg-card text-card-foreground shadow-sm transition-transform transform hover:scale-105">
              <BasicCard title={"Total Customers Visited"} count="300" />
            </div>
          <div className="rounded-lg p-6 border dark:border-white/10 bg-card text-card-foreground shadow-sm transition-transform transform hover:scale-105">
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
