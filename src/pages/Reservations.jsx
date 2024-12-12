import React, { useEffect, useState } from "react";
import NotificationIcon from "../components/NotificationIcon";
import UsageCard from "../features/Restaurant Manager/Reservations/ReservationDataCard";
import HourPicker from "../components/HourPicker";
import BasicDatePicker from "../components/DatePicker";
import OverlaySeatMap from "../features/Restaurant Manager/Reservations/OverlaySeatMap";
import BasicCard from "../components/BasicDataCard";
import SeatManagementCard from "../features/Restaurant Manager/Reservations/SeatManagementCard";
import Notifications from "../components/Notifications";
import ReservationsStats from "../features/Restaurant Manager/Reservations/ReservationsStats";
import AllReservations from "../features/Restaurant Manager/Reservations/AllReservations";
import { allReservations, notifications } from "../../public/dummydata";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";

// const [allReservations, setAllReservations] = useState([]);

// const fetchRestaurantData = async () => {
//   try {
//       const response = await axios.get('reservations');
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

  const restaurantStoreData = useSelector((store) => store.restaurantData.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (!restaurantStoreData || !window.localStorage.getItem("auth")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [restaurantStoreData, navigate]);

  const handleDetailsClick = () => {
    setShowOverlay(true);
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
      <div>
        <Header
          title="Reservation Management"
          zIndex={40}
          className="shadow-xl border-b-1s border-t-2 border-r-2"
        />
      </div>

      {/* <div className="flex justify-end">
        <button onClick={handleNotificationClick} className="float-right">
          <NotificationIcon notificationCount={notiCount} />
        </button>
        {showNotifications && (
          <Notifications
          notificationList={notifications}
          />
        )}
      </div> */}
      {seeReservation ? (
        <AllReservations handleSeeReservations={handleSeeReservations} />
      ) : (
        <ReservationsStats
          handleSeeReservations={handleSeeReservations}
          handleDetailsClick={handleDetailsClick}
          showOverlay={showOverlay}
          handleCloseOverlay={handleCloseOverlay}
        />
      )}
    </div>
  );
};

export default Reservations;
