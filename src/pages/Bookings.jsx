import React, { useEffect, useState } from "react";
import NotificationIcon from "../components/NotificationIcon";
import UsageCard from "../features/Restaurant Manager/Bookings/ReservationDataCard";
import HourPicker from "../components/HourPicker";
import BasicDatePicker from "../components/DatePicker";
import OverlaySeatMap from "../features/Restaurant Manager/Bookings/OverlaySeatMap";
import BasicCard from "../components/BasicDataCard";
import SeatManagementCard from "../features/Restaurant Manager/Bookings/SeatManagementCard";
import Notifications from "../components/Notifications";
import BookingsStats from "../features/Restaurant Manager/Bookings/BookingsStats";
import AllBookings from "../features/Restaurant Manager/Bookings/AllBookings";
import { allBookings, notifications } from "../../public/dummydata";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";

// const [allBookings, setAllBookings] = useState([]);

// const fetchEntityData = async () => {
//   try {
//       const response = await axios.get('bookings');
//       setAllBookings(response.data);
//   } catch (err) {
//       console.log(err.message);
//   }
// };

// useEffect(() => {
//   fetchEntityData();
// },[])

const Bookings = () => {
  const notiCount = 4;

  const [showOverlay, setShowOverlay] = useState(false);
  const [seeBooking, setSeeBooking] = useState(false);

  const [showNotifications, setShowNotifications] = useState(false);

  const entityStoreData = useSelector((store) => store.entityData.user);
  const navigate = useNavigate();

  useEffect(() => {
    if (!entityStoreData || !window.localStorage.getItem("auth")) {
      navigate("/error"); // Redirect to home page if user is not signed in
    }
  }, [entityStoreData, navigate]);

  const handleDetailsClick = () => {
    setShowOverlay(true);
  };

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
  };

  const handleCloseOverlay = () => {
    setShowOverlay(false);
  };

  const handleSeeBookings = () => {
    setSeeBooking(!seeBooking);
  };

  return (
    <div className="w-full h-full min-h-screen bg-gray-100 ">
      <div>
        {/* <Header
          title="Booking Management"
          zIndex={40}
          className="shadow-xl border-b-1s border-t-2 border-r-2"
        /> */}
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
      {seeBooking ? (
        <AllBookings handleSeeBookings={handleSeeBookings} />
      ) : (
        <BookingsStats
          handleSeeBookings={handleSeeBookings}
          handleDetailsClick={handleDetailsClick}
          showOverlay={showOverlay}
          handleCloseOverlay={handleCloseOverlay}
        />
      )}
    </div>
  );
};

export default Bookings;
