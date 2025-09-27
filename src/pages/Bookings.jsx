import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AllBookings from '../features/EntityManager/Bookings/AllBookings';
import BookingsStats from '../features/EntityManager/Bookings/BookingsStats';
import {
  useGetBookingsQuery,
  useGetBookingByIdQuery,
  useFilterByDateForEntityQuery,
  useGetBookingsByUserQuery,
  useGetPrevBookingsQuery,
  useGetUpcomingBookingsQuery,
} from '@/store/services/entityManagerApi';

const Bookings = () => {
  const notiCount = 4;

  const [showOverlay, setShowOverlay] = useState(false);
  const [seeBooking, setSeeBooking] = useState(false);
  const {entity_id} = useSelector((store)=>store.auth.user)
  const entityStoreData = useSelector((store) => store.entityData.user);

  const navigate = useNavigate();

  // Fetch bookings from API
  const {
    data: allBookingsData,
    isLoading,
    isError,
  } = useGetBookingsQuery({
    limit: 50, // You can adjust limit/page as needed
  });

  useEffect(() => {
    if (!entityStoreData || !entity_id) {
      navigate('/error'); // Redirect to error page if user is not signed in
    }
  }, [entityStoreData, navigate]);

  const handleDetailsClick = () => {
    setShowOverlay(true);
  };

  const handleCloseOverlay = () => {
    setShowOverlay(false);
  };

  const handleSeeBookings = () => {
    setSeeBooking(!seeBooking);
  };

  return (
    <div className="w-full h-full min-h-screen bg-gray-100 ">
      {seeBooking ? (
        <AllBookings
          handleSeeBookings={handleSeeBookings}
          allBookings={allBookingsData || []} // Pass API data to AllBookings
          isLoading={isLoading}
          isError={isError}
        />
      ) : (
        <BookingsStats
          handleSeeBookings={handleSeeBookings}
          handleDetailsClick={handleDetailsClick}
          showOverlay={showOverlay}
          handleCloseOverlay={handleCloseOverlay}
          allBookings={allBookingsData || []} // Pass API data to BookingsStats
          isLoading={isLoading}
          isError={isError}
        />
      )}
    </div>
  );
};

export default Bookings;
