import React, { useEffect, useState } from "react";
import NotificationIcon from "../components/NotificationIcon";
import UsageCard from "../components/ReservationDataCard";
import HourPicker from "../components/HourPicker";
import BasicDatePicker from "../components/DatePicker";
import OverlaySeatMap from "../components/OverlaySeatMap";
import BasicCard from "../components/BasicDataCard";
import SeatManagementCard from "../components/SeatManagementCard";
import Notifications from "../components/Notifications";
import ReservationsStats from "../components/ReservationsStats";
import AllReservations from "../components/AllReservations";
import { allReservations } from "../../public/dummydata";

// const [allReservations, setAllReservations] = useState([]);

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
  const [seeReservation, setSeeReservation] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);
  const [status, setStatus] = useState(null);

  const handleDetailsClick = () => {
    setShowOverlay(true);
  };

  const handleAccept = () => {
    setStatus("Booking is accepted");
  };

  const handleReject = () => {
    setStatus("Booking is rejected");
  };

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
  };

  const handleCloseOverlay = () => {
    setShowOverlay(false);
  };

  const handleSeeReservations = () => {
    setSeeReservation(!seeReservation);
  };

  return (
    <div className="w-full h-full min-h-screen bg-gray-100 ">
      <div className="sticky top-0 z-40 bg-white shadow-xl border-b-1s border-t-2 border-r-2 pb-4 z-">
        <h2 className="text-3xl text-black text-center font-bold pt-3 mb-4">
          Reservation Management
        </h2>
      </div>
      <div className="flex justify-end">
        <button onClick={handleNotificationClick} className="float-right">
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
      {seeReservation ? (
        <AllReservations handleSeeReservations={handleSeeReservations} />
      ) : (
        <ReservationsStats handleSeeReservations={handleSeeReservations} handleDetailsClick={handleDetailsClick}/>
      )}
      <div>
        {showOverlay && (
          <OverlaySeatMap
            onClose={handleCloseOverlay}
            
          />
        )}
      </div>
    </div>
  );
};

export default Reservations;
