import React, { useEffect, useState } from "react";
import HourPicker from "../../../components/HourPicker";
import BasicDatePicker from "../../../components/DatePicker";
import UsageCard from "./ReservationDataCard";
import BasicCard from "../../../components/BasicDataCard";
import SeatManagementCard from "./SeatManagementCard";
import { allReservations } from "../../../../public/dummydata";
import { getCurrentDate } from "../../../utils/helperFunctions";
import OverlaySeatMap from "./OverlaySeatMap";
import { useFilterByDateForRestaurantQuery } from "../../../services/Restaurant Manager/Reservations/apiReservation";


const ReservationsStats = ({ handleSeeReservations, handleDetailsClick, showOverlay, handleCloseOverlay }) => {
  const [fromHours, setFromHours] = useState("00:00");
  const [toHours, setToHours] = useState("00:00");
  const [visiting_date, setVisiting_date] = useState(getCurrentDate());
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  const [triggerEffect, setTriggerEffect] = useState(false);

  const {data: reservation_data, error, isLoading } = useFilterByDateForRestaurantQuery({ visiting_date, fromTime, toTime});
  console.log(reservation_data);
  console.log(visiting_date ,fromTime, toTime);
  const allReservations = reservation_data && reservation_data.data ? reservation_data.data : [];

  const handleSetFromTime = (hours) => {
    setFromHours(hours);
  };
  const handleSetToTime = (hours) => {
    setToHours(hours);
  };
  const handleButtonClick = () => {
    setTriggerEffect((prev) => !prev); // Toggle the state to trigger useEffect
  };
  const handleSetDate = (date) => {
    const dateObj = new Date(date);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0"); // Months are zero-based
    const day = String(dateObj.getDate()).padStart(2, "0");

    const formattedDate = `${year}-${month}-${day}`;
    setVisiting_date(formattedDate);
  };
  const filteredReservations = allReservations.filter((reservation) => {
    const fromTimeStamp = new Date(reservation.visiting_date).getTime();
    const toTimeStamp =
      new Date(reservation.visiting_date).getTime() +
      reservation.duration * 60 * 60 * 1000;
    // console.log(fromTime);
    return (
      reservation.status === "ACCEPTED" &&
      fromTimeStamp >= new Date(fromTime).getTime() &&
      toTimeStamp <= new Date(toTime).getTime()
    );
  });

  const totalSeats = allReservations.total_seats;
  const occupiedSeats = filteredReservations.length;
  const vacantSeats = totalSeats - occupiedSeats;

  useEffect(() => {
    // const fromIsoString = `${date}T${fromHours}:00Z`;
    // const toIsoString = `${date}T${toHours}:00Z`;
    const fromIsoString = fromHours;
    const toIsoString = toHours;

    setFromTime(fromIsoString);
    setToTime(toIsoString);
  }, [triggerEffect]);

  if (isLoading) {
    <h1>is loading</h1>
  }

  if (error) {
    return <h1>Error fetching reservations</h1>;
  }
  // if (reservation_data?.data.length === 0) {
  //   return <h1>No reservations found for the selected date and time range</h1>;
  // }
  return (
    <div className="flex justify-center mt-10">
      <div className="mb-5 mx-5 rounded-lg md:w-[75%] w-auto sm:w-[90%] m-2 bg-white ">
        <div
          className="float-right p-3 text-md font-[600] text-red-800 hover:underline hover:cursor-pointer"
          onClick={handleSeeReservations}
        >
          See All Reservations &gt;
        </div>
        <div className="md:flex md:justify-end justify-center md:mx-10 mb-16 align-middle mt-14">
        <div className="mx-2 flex justify-center">
              <BasicDatePicker date={visiting_date} setDate={handleSetDate} />
            </div>
          <div className="lg:flex lg:justify-evenly">
            <div className="flex justify-center mx-2">
              <HourPicker
                label={"From"}
                currentTime={fromHours}
                timeSetter={handleSetFromTime}
              />
            </div>
            <div className="flex justify-center mx-2">
              <HourPicker
                label={"To"}
                currentTime={toHours}
                timeSetter={handleSetToTime}
              />
            </div>
          </div>
          
          <div className="lg:flex lg:justify-evenly ">
            
            <div className="mx-2 flex justify-center">
              <button
                className="bg-red-800 hover:bg-red-700 text-white font-semibold py-[2px] px-[10px] rounded-md mx-2 mt-[36px]"
                onClick={handleButtonClick}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
        <div className="sm:flex sm:justify-evenly flex-wrap my-4 mx-10 mb-7">
          <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105">
            <UsageCard
              title={"Occupied Tables"}
              percentage={(occupiedSeats / totalSeats) * 100}
              count={occupiedSeats}
              color={"#94a3b8"}
            />
          </div>
          <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
            <UsageCard
              title={"Vacant Tables"}
              percentage={(vacantSeats / totalSeats) * 100}
              count={vacantSeats}
              color={"#84cc16"}
              className="lg"
            />
          </div>
          <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
            <BasicCard count={17} />
          </div>
          <div className="mx-4 my-4 flex lg:w-[256px] sm:w-[225px] w-[256px] md:w-[200px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
            <SeatManagementCard clickHandler={handleDetailsClick} />
          </div>
        </div>
      </div>
      <div className=""> 
        {showOverlay && (
          <OverlaySeatMap
            onClose={handleCloseOverlay}
            
          />
        )}
      </div>
    </div>
  );
};

export default ReservationsStats;
