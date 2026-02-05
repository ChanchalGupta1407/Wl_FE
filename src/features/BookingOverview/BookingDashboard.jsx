import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import StatCardAdmin from '../../components/StatCardAdmin';
import { useGetProfessionalDashboardQuery } from '../../store/services/bookingApi';

import DashboardHeader from '../../components/DashboardHeader';

const BookingDashboardForUser = () => {
  const userId = useSelector((store) => store.auth.user?.id);

  // 🔹 Fetch professional dashboard data
  const {
    data: professionalDashboardData,
    isLoading: isProfessionalDashboardLoading,
    isError: isProfessionalDashboardError,
  } = useGetProfessionalDashboardQuery(userId, { skip: !userId });

  // Extract data safely
  const totalBookings = professionalDashboardData?.body?.total_bookings || '0';
  const upcomingBookings = professionalDashboardData?.body?.upcoming_bookings || '0';
  const completedBookings = professionalDashboardData?.body?.completed_bookings || '0';
  const cancelledBookings = professionalDashboardData?.body?.cancelled_bookings || '0';
  const creditBalance = professionalDashboardData?.body?.total_credit_points || '0'; // Renamed from totalCreditPoints
  const totalSpent = professionalDashboardData?.body?.total_spent || '0';

  // Dashboard stats
  const stats = useMemo(
    () => [
      {
        iconName: 'TotalBookings',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : totalBookings,
        label: 'Total Bookings',
        accentColor: 'bg-[#4361ee]',
      },
      {
        iconName: 'UpcomingBooking',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : upcomingBookings,
        label: 'Upcoming Bookings',
        accentColor: 'bg-[#4361ee]',
      },
      {
        iconName: 'BookingCompleted',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : completedBookings,
        label: 'Completed Bookings',
        accentColor: 'bg-[#4361ee]',
      },
      {
        iconName: 'BookingCancelled',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : cancelledBookings,
        label: 'Cancelled Bookings',
        accentColor: 'bg-[#ef4444]',
      },
      {
        iconName: 'MyCredits',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : creditBalance, // Use creditBalance
        label: 'My Credit Balance', // Updated label
        accentColor: 'bg-[#f59e0b]',
      },
      {
        iconName: 'TotalSpent',
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : totalSpent
              ? `₹${totalSpent}`
              : '',
        label: 'Total Spent',
        accentColor: 'bg-[#0d9488]',
      },
    ],
    [
      totalBookings,
      upcomingBookings,
      completedBookings,
      cancelledBookings,
      totalSpent,
      isProfessionalDashboardLoading,
      isProfessionalDashboardError,
    ],
  );

  return (
    <>
      <DashboardHeader title="Dashboard" />
      <div className="p-2 sm:p-3 md:px-4 md:py-4 bg-gray min-h-screen">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6">
          {stats.map((stat, index) => (
            <StatCardAdmin
              key={index}
              iconName={stat.iconName}
              value={stat.value}
              label={stat.label}
              accentColor={stat.accentColor}
              animation={index % 2 === 0 ? 'fade' : 'pulse'}
              className="transform transition-all duration-300 hover:-translate-y-1 w-full"
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default BookingDashboardForUser;
