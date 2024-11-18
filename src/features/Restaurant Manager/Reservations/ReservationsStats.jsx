import React, { useEffect, useState, useMemo } from "react";
import HourPicker from "../../../components/HourPicker";
import BasicDatePicker from "../../../components/DatePicker";
import UsageCard from "./ReservationDataCard";
import BasicCard from "../../../components/BasicDataCard";
import SeatManagementCard from "./SeatManagementCard";
import { getCurrentDate } from "../../../utils/helperFunctions";
import OverlaySeatMap from "./OverlaySeatMap";
import { useFilterByDateForRestaurantQuery } from "../../../services/Restaurant Manager/Reservations/apiReservation";
import { useGetTablesForRestaurantQuery } from "../../../services/Restaurant Manager/Tables/apiTables";

const ReservationsStats = ({
  handleSeeReservations,
  handleDetailsClick,
  showOverlay,
  handleCloseOverlay,
}) => {
  const [fromHours, setFromHours] = useState("00:00");
  const [toHours, setToHours] = useState("00:00");
  const [visiting_date, setVisiting_date] = useState(getCurrentDate());
  const [fromTime, setFromTime] = useState("");
  const [toTime, setToTime] = useState("");
  const [triggerEffect, setTriggerEffect] = useState(false);

  const {
    data: reservation_data,
    error: reservationError,
    isLoading: isLoadingReservations,
  } = useFilterByDateForRestaurantQuery({ visiting_date, fromTime, toTime });

  const {
    data: seatMapData,
    error: tablesError,
    isLoading: isLoadingTables,
  } = useGetTablesForRestaurantQuery();

  const allTables = seatMapData?.data || [];
  const allReservations = reservation_data?.data || [];

  const totalTables = useMemo(() => allTables.length, [allTables]);

  const { occupiedTables, vacantTables } = useMemo(() => {
    const reservedTableIds = new Set();
    allReservations.forEach((reservation) => {
      if (reservation.table && reservation.status === "ACCEPTED") {
        reservedTableIds.add(reservation.table._id);
      }
    });

    const occupied = reservedTableIds.size;
    const vacant = totalTables - occupied;

    return {
      occupiedTables: occupied,
      vacantTables: Math.max(vacant, 0), // Ensure we don't return negative values
    };
  }, [allReservations, totalTables, visiting_date]);

  const totalCustomers = useMemo(() => {
    return allReservations.reduce((acc, reservation) => {
      return acc + (reservation.customer?._id ? 1 : 0);
    }, 0);
  }, [allReservations]);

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

  useEffect(() => {
    setFromTime(fromHours);
    setToTime(toHours);
  }, [triggerEffect]);

  if (reservationError || tablesError)
    return (
      <div>Error: {reservationError?.message || tablesError?.message}</div>
    );

  if (isLoadingReservations || isLoadingTables) {
    const loading = (
      <div className="h-screen w-full flex justify-center items-center">
        <div>
          <img src="https://res.cloudinary.com/dpifecav9/image/upload/v1730179401/loading_eiuxlx.gif" />
        </div>
      </div>
    );

    return loading;
  }

  return (
    <div className="flex justify-center mt-10">
      <div className="mb-5 mx-5 rounded-lg md:w-[75%] w-auto sm:w-[90%] m-2 bg-white ">
        <div
          className="float-right p-3 text-md font-[600] text-[#20B08E] hover:underline hover:cursor-pointer"
          onClick={handleSeeReservations}
        >
          See All Reservations &gt;
        </div>
        <div className="md:flex md:justify-end justify-center md:mx-10 mb-16 align-middle mt-14">
          {/* <div className="lg:flex lg:justify-evenly"> */}
          <div className=" flex justify-center mx-2 md:mt-8">
            <BasicDatePicker date={visiting_date} setDate={handleSetDate} />
          </div>
          {/* </div> */}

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
                className="bg-[#20B08E] hover:bg-teal-400 text-white font-semibold py-[2px] px-[10px] rounded-md mx-2 mt-[36px]"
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
              percentage={(occupiedTables / totalTables) * 100}
              count={occupiedTables}
              color={"#94a3b8"}
            />
          </div>
          <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
            <UsageCard
              title={"Vacant Tables"}
              percentage={(vacantTables / totalTables) * 100}
              count={vacantTables}
              color={"#84cc16"}
              className="lg"
            />
          </div>
          <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
            <BasicCard
              title={"Total Customers Visited"}
              count={totalCustomers}
            />
          </div>
          <div className="mx-4 my-4 flex lg:w-[256px] sm:w-[225px] w-[256px] md:w-[200px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
            <SeatManagementCard clickHandler={handleDetailsClick} />
          </div>
        </div>
      </div>
      <div className="">
        {showOverlay && <OverlaySeatMap onClose={handleCloseOverlay} />}
      </div>
    </div>
  );
};

export default ReservationsStats;
