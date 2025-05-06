import React, { useEffect, useState, useMemo } from "react";
import HourPicker from "../../../components/HourPicker";
import BasicDatePicker from "../../../components/DatePicker";
import UsageCard from "./ReservationDataCard";
import BasicCard from "../../../components/BasicDataCard";
import SeatManagementCard from "./SeatManagementCard";
import { getCurrentDate } from "../../../utils/helperFunctions";
import OverlaySeatMap from "./OverlaySeatMap";
import { useFilterByDateForEntityQuery } from "../../../services/Entity Manager/Bookings/apiBooking";
import { useGetTablesForEntityQuery } from "../../../services/Entity Manager/Tables/apiTables";

const BookingsStats = ({
  handleSeeBookings,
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
    data: booking_data,
    error: bookingError,
    isLoading: isLoadingBookings,
  } = useFilterByDateForEntityQuery({ visiting_date, fromTime, toTime });

  const {
    data: seatMapData,
    error: tablesError,
    isLoading: isLoadingTables,
  } = useGetTablesForEntityQuery();

  const allTables = seatMapData?.data || [];
  const allBookings = booking_data?.data || [];

  const totalTables = useMemo(() => allTables.length, [allTables]);

  const { occupiedTables, vacantTables } = useMemo(() => {
    const reservedTableIds = new Set();
    allBookings.forEach((booking) => {
      if (booking.table && booking.status === "ACCEPTED") {
        reservedTableIds.add(booking.table._id);
      }
    });

    const occupied = reservedTableIds.size;
    const vacant = totalTables - occupied;

    return {
      occupiedTables: occupied,
      vacantTables: Math.max(vacant, 0), // Ensure we don't return negative values
    };
  }, [allBookings, totalTables, visiting_date]);

  const totalCustomers = useMemo(() => {
    return allBookings.reduce((acc, booking) => {
      return acc + (booking.customer?._id ? 1 : 0);
    }, 0);
  }, [allBookings]);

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

  // if (bookingError || tablesError)
  //   return (
  //     <div>Error: {bookingError?.message || tablesError?.message}</div>
  //   );

  if (isLoadingBookings || isLoadingTables) {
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
    <div className="flex justify-center">
      <div className="mb-5 mx-5 rounded-lg w-full m-2 bg-white ">
        <div className="flex flex-col items-end w-full p-4">
          <div
            className="float-right p-3 text-md font-[600] text-[#20B08E] hover:underline hover:cursor-pointer"
            onClick={handleSeeBookings}
          >
            See All Bookings &gt;
          </div>
          {/* <div className="md:flex md:justify-end justify-center md:mx-10 mb-16 align-middle mt-14">
          <div className=" flex justify-center mx-2 md:mt-8">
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
                className="button text-white font-semibold py-[2px] px-[10px] rounded-md mx-2 mt-[36px]"
                onClick={handleButtonClick}
              >
                Apply
              </button>
            </div>
          </div>
        </div> */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4 w-full">
            <div className="">
              <div className="rounded-lg border dark:border-white/10 bg-card text-card-foreground shadow-sm">
                <div className="pb-2 flex flex-col space-y-1.5 p-6">
                  <di className="text-sm font-medium text-gray-500 leading-none tracking-tight">
                    Date
                  </di>
                </div>
                <div className="p-6 pt-0">
                  <BasicDatePicker
                    date={visiting_date}
                    setDate={handleSetDate}
                  />
                </div>
              </div>
            </div>

            <div className="">
              <div className="rounded-lg border dark:border-white/10 bg-card text-card-foreground shadow-sm">
                {/* <div className="pb-2 flex flex-col space-y-1.5 p-6">
                <di className="text-sm font-medium text-gray-500 leading-none tracking-tight">From</di>
              </div> */}
                <div className="p-6 pt-0">
                  <HourPicker
                    label={"From"}
                    currentTime={fromHours}
                    timeSetter={handleSetFromTime}
                  />
                </div>
              </div>
            </div>

            <div className="">
              <div className="rounded-lg border dark:border-white/10 bg-card text-card-foreground shadow-sm">
                {/* <div className="pb-2 flex flex-col space-y-1.5 p-6">
                <di className="text-sm font-medium text-gray-500 leading-none tracking-tight">To</di>
              </div> */}
                <div className="p-6 pt-0">
                  <HourPicker
                    label={"To"}
                    currentTime={toHours}
                    timeSetter={handleSetToTime}
                  />
                </div>
              </div>
            </div>
           
          </div>
          <div className="lg:flex lg:justify-evenly ">
                <button
                  className="button text-white font-semibold py-[2px] px-[10px] rounded-md mx-2 bg-primary "
                  onClick={handleButtonClick}
                >
                  Apply
                </button>
              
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

export default BookingsStats;
