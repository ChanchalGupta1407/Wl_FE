import React, { useEffect, useState } from "react";
import NotificationIcon from "./NotificationIcon";
import UsageCard from "./ReservationDataCard";
import HourPicker from "./HourPicker";
import BasicDatePicker from "./DatePicker";
import OverlaySeatMap from "./OverlaySeatMap";
import BasicCard from "./BasicDataCard";
import SeatManagementCard from "./SeatManagementCard";
import Notifications from "./Notifications";

const allReservations = [
  {
    reservation_id: "1",
    restaurant_id: "1",
    table_id: "1",
    customer_id: "1",
    status: "ACCEPTED",
    reservation_date: "2024-08-12T12:00:00Z",
    visiting_date: "2024-08-17T15:00:00Z",
    duration: 1,
    seats_reserved: 4,
    seats_left: 6,
    total_seats: 10,
    created_at: "2024-08-12T12:00:00Z",
    updated_at: "2024-08-12T12:00:00Z",
  },
  {
    reservation_id: "2",
    restaurant_id: "1",
    table_id: "2",
    customer_id: "2",
    status: "PENDING",
    reservation_date: "2024-08-13T12:00:00Z",
    visiting_date: "2024-08-17T16:00:00Z",
    duration: 2,
    seats_reserved: 2,
    seats_left: 8,
    total_seats: 10,
    created_at: "2024-08-13T12:00:00Z",
    updated_at: "2024-08-13T06:00:00Z",
  },
  {
    reservation_id: "3",
    restaurant_id: "1",
    table_id: "3",
    customer_id: "3",
    status: "ACCEPTED",
    reservation_date: "2024-08-14T12:00:00Z",
    visiting_date: "2024-08-17T17:00:00Z",
    duration: 3,
    seats_reserved: 3,
    seats_left: 7,
    total_seats: 10,
    created_at: "2024-08-14T12:00:00Z",
    updated_at: "2024-08-14T12:00:00Z",
  },
  {
    reservation_id: "4",
    restaurant_id: "1",
    table_id: "4",
    customer_id: "4",
    status: "PENDING",
    reservation_date: "2024-08-15T12:00:00Z",
    visiting_date: "2024-08-17T18:00:00Z",
    duration: 1,
    seats_reserved: 5,
    seats_left: 5,
    total_seats: 10,
    created_at: "2024-08-15T12:00:00Z",
    updated_at: "2024-08-15T12:00:00Z",
  },
  {
    reservation_id: "5",
    restaurant_id: "1",
    table_id: "5",
    customer_id: "5",
    status: "ACCEPTED",
    reservation_date: "2024-08-16T12:00:00Z",
    visiting_date: "2024-08-17T19:00:00Z",
    duration: 2,
    seats_reserved: 6,
    seats_left: 4,
    total_seats: 10,
    created_at: "2024-08-16T12:00:00Z",
    updated_at: "2024-08-16T12:00:00Z",
  },
  {
    reservation_id: "6",
    restaurant_id: "1",
    table_id: "6",
    customer_id: "6",
    status: "ACCEPTED",
    reservation_date: "2024-08-17T12:00:00Z",
    visiting_date: "2024-08-17T20:00:00Z",
    duration: 3,
    seats_reserved: 7,
    seats_left: 3,
    total_seats: 10,
    created_at: "2024-08-17T12:00:00Z",
    updated_at: "2024-08-17T12:00:00Z",
  },
  {
    reservation_id: "7",
    restaurant_id: "1",
    table_id: "7",
    customer_id: "7",
    status: "ACCEPTED",
    reservation_date: "2024-08-18T12:00:00Z",
    visiting_date: "2024-08-17T21:00:00Z",
    duration: 1,
    seats_reserved: 8,
    seats_left: 2,
    total_seats: 10,
    created_at: "2024-08-18T12:00:00Z",
    updated_at: "2024-08-18T12:00:00Z",
  },
  {
    reservation_id: "8",
    restaurant_id: "1",
    table_id: "8",
    customer_id: "8",
    status: "PENDING",
    reservation_date: "2024-08-19T12:00:00Z",
    visiting_date: "2024-08-17T22:00:00Z",
    duration: 2,
    seats_reserved: 9,
    seats_left: 1,
    total_seats: 10,
    created_at: "2024-08-19T12:00:00Z",
    updated_at: "2024-08-19T12:00:00Z",
  },
  {
    reservation_id: "9",
    restaurant_id: "1",
    table_id: "9",
    customer_id: "9",
    status: "PENDING",
    reservation_date: "2024-08-20T12:00:00Z",
    visiting_date: "2024-08-17T23:00:00Z",
    duration: 3,
    seats_reserved: 10,
    seats_left: 0,
    total_seats: 10,
    created_at: "2024-08-20T12:00:00Z",
    updated_at: "2024-08-20T12:00:00Z",
  },
  {
    reservation_id: "10",
    restaurant_id: "1",
    table_id: "10",
    customer_id: "10",
    status: "ACCEPTED",
    reservation_date: "2024-08-21T12:00:00Z",
    visiting_date: "2024-08-17T24:00:00Z",
    duration: 1,
    seats_reserved: 1,
    seats_left: 9,
    total_seats: 10,
    created_at: "2024-08-21T12:00:00Z",
    updated_at: "2024-08-21T12:00:00Z",
  },
];

// const [allReservations, setAllReservations] = useState([]);

const getCurrentDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

// const fetchRestaurantData = async () => {
//   try {
//       const response = await axios.get('/api/reservations');
//       setAllReservations(response.data);
//   } catch (err) {
//       console.log(err.message);
//   }
// };

// useEffect(() => {
//   fetchRestaurantData();
// },[])

const Reservations = () => {
  const notiCount = 4;

  const [showOverlay, setShowOverlay] = useState(false);

  const [date, setDate] = useState(getCurrentDate());
  const [fromTime, setFromTime] = useState("2024-08-17T16:00:00Z");
  const [toTime, setToTime] = useState("2024-08-17T23:00:00Z");

  const [fromHours, setFromHours] = useState("00:00");
  const [toHours, setToHours] = useState("00:00");
  const [triggerEffect, setTriggerEffect] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);
  const [status, setStatus] = useState(null);

  const filteredReservations = allReservations.filter((reservation) => {
    const fromTimeStamp = new Date(reservation.visiting_date).getTime();
    const toTimeStamp =
      new Date(reservation.visiting_date).getTime() +
      reservation.duration * 60 * 60 * 1000;
    console.log(fromTime);
    return (
      reservation.status === "ACCEPTED" &&
      fromTimeStamp >= new Date(fromTime).getTime() &&
      toTimeStamp <= new Date(toTime).getTime()
    );
  });

  const handleAccept = () => {
    setStatus("Booking is accepted");
  };

  const handleReject = () => {
    setStatus("Booking is rejected");
  };

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
  };

  const handleButtonClick = () => {
    setTriggerEffect((prev) => !prev); // Toggle the state to trigger useEffect
  };

  const handleSetFromTime = (hours) => {
    setFromHours(hours);
  };

  const handleSetToTime = (hours) => {
    setToHours(hours);
  };

  const handleDetailsClick = () => {
    setShowOverlay(true);
  };

  const handleCloseOverlay = () => {
    setShowOverlay(false);
  };

  const handleSetDate = (date) => {
    const dateObj = new Date(date);
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0"); // Months are zero-based
    const day = String(dateObj.getDate()).padStart(2, "0");

    const formattedDate = `${year}-${month}-${day}`;
    setDate(formattedDate);
  };

  const totalSeats = allReservations[0].total_seats;
  const occupiedSeats = filteredReservations.length;
  const vacantSeats = totalSeats - occupiedSeats;

  useEffect(() => {
    const fromIsoString = `${date}T${fromHours}:00Z`;
    const toIsoString = `${date}T${toHours}:00Z`;

    setFromTime(fromIsoString);
    setToTime(toIsoString);
  }, [triggerEffect]);

  return (
    <div className="w-full h-full bg-gray-100 ">
      <div className="sticky top-0 z-50 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4 ">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
          Reservation Management
        </h2>
      </div>
      <div className="flex justify-end bg-gray-100 ">
        <button onClick={handleNotificationClick}>
          <NotificationIcon notificationCount={notiCount} />
        </button>
        {showNotifications && (
          <Notifications
            status={status}
            rejectHandler={handleReject}
            acceptHandler={handleAccept}
          />
        )}
      </div>
      <div className="flex justify-center ">
        <div className="mb-5 mx-5 rounded-lg md:w-[75%] w-auto sm:w-[90%] m-2 bg-white ">
          <div className="md:flex md:justify-evenly mb-16 bg-white rounded-lg align-middle mt-6">
            <div className="lg:flex lg:justify-evenly">
              <div className="mx-2 flex justify-center">
                <HourPicker
                  label={"From"}
                  currentTime={fromHours}
                  timeSetter={handleSetFromTime}
                />
              </div>
              <div className="mx-2 flex justify-center">
                <HourPicker
                  label={"To"}
                  currentTime={toHours}
                  timeSetter={handleSetToTime}
                />
              </div>
            </div>
            <div className="lg:flex lg:justify-evenly">
              <div className="mx-2 flex justify-center">
                <BasicDatePicker date={date} setDate={handleSetDate} />
              </div>
              <div className="mx-2 flex justify-center">
                <button
                  className="bg-red-800 hover:bg-red-700 text-white font-semibold py-[2px] px-[10px] rounded-md mx-2 mt-[36px] "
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
                title={"Occupied"}
                percentage={(occupiedSeats / totalSeats) * 100}
                count={occupiedSeats}
                color={"#94a3b8"}
              />
            </div>
            <div className="mx-4 my-4 flex justify-center lg:w-[256px] sm:w-[225px] md:w-[200px] w-[256px] shadow-2xl transition-transform transform hover:scale-105 h-[200px]">
              <UsageCard
                title={"Vacant"}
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
      </div>
      <div>
        {showOverlay && <OverlaySeatMap onClose={handleCloseOverlay} />}
      </div>
    </div>
  );
};

export default Reservations;
