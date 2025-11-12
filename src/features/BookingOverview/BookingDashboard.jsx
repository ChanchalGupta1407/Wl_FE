import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
// import { FaClipboardList, FaTimesCircle, FaCoins, FaMoneyBillWave } from 'react-icons/fa';
import StatCardAdmin from '../../components/StatCardAdmin';
import { useGetProfessionalDashboardQuery } from '../../store/services/bookingApi';
import { getS3url } from '../../utils/Constant';

const BookingDashboardForUser = () => {
  const userId = useSelector((store) => store.auth.user?.id);

  // 🔹 Fetch professional dashboard data
  const {
    data: professionalDashboardData,
    isLoading: isProfessionalDashboardLoading,
    isError: isProfessionalDashboardError,
  } = useGetProfessionalDashboardQuery(userId, { skip: !userId });

  const S3Url = getS3url() || 'https://dev-workleisure-fe';
  const imageBase = `${S3Url}.s3.ap-south-1.amazonaws.com`;

  const BookingCancelledImg = `${imageBase}/BookingCanclled.webp`;
  const BookingCompletedImg = `${imageBase}/BookingCompleted.webp`;
  const BookingUpcomingImg = `${imageBase}/UpcomingBooking.webp`;
  const BookingTotalImg = `${imageBase}/TotalBookings.webp`;
  const CreditPointsImg = `${imageBase}/MyCredits.webp`;
  const TotalSpentImg = `${imageBase}/TotalSpent.webp`;

  // Extract data safely
  const totalBookings = professionalDashboardData?.body?.total_bookings || '';
  const upcomingBookings = professionalDashboardData?.body?.upcoming_bookings || '';
  const completedBookings = professionalDashboardData?.body?.completed_bookings || '';
  const cancelledBookings = professionalDashboardData?.body?.cancelled_bookings || '';
  const totalCreditPoints = professionalDashboardData?.body?.total_credit_points || '';
  const totalSpent = professionalDashboardData?.body?.total_spent || '';

  // Dashboard stats
  const stats = useMemo(
    () => [
      {
        icon: <img src={BookingTotalImg} alt="Total Bookings" className="h-16 w-16" />,
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : totalBookings,
        label: 'Total Bookings',
        accentColor: 'bg-[#4361ee]',
      },
      {
        icon: <img src={BookingUpcomingImg} alt="Upcoming Bookings" className="h-16 w-16" />,
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : upcomingBookings,
        label: 'Upcoming Bookings',
        accentColor: 'bg-[#4361ee]',
      },
      {
        icon: <img src={BookingCompletedImg} alt="Completed Bookings" className="h-16 w-16" />,
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : completedBookings,
        label: 'Completed Bookings',
        accentColor: 'bg-[#4361ee]',
      },
      {
        icon: <img src={BookingCancelledImg} alt="Cancelled Bookings" className="h-16 w-16" />,
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : cancelledBookings,
        label: 'Cancelled Bookings',
        accentColor: 'bg-[#ef4444]',
      },
      {
        icon: <img src={CreditPointsImg} alt="Credit Points" className="h-16 w-16" />,
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : totalCreditPoints,
        label: 'My Credit Points',
        accentColor: 'bg-[#f59e0b]',
      },
      {
        icon: <img src={TotalSpentImg} alt="Total Spent" className="h-16 w-16" />,
        value: isProfessionalDashboardLoading
          ? 'Loading...'
          : isProfessionalDashboardError
            ? 'Error'
            : totalSpent
              ? `₹${totalSpent}`
              : '',
        label: 'Total Spent',
        accentColor: 'bg-[#10b981]',
      },
    ],
    [
      totalBookings,
      upcomingBookings,
      completedBookings,
      cancelledBookings,
      totalCreditPoints,
      totalSpent,
      isProfessionalDashboardLoading,
      isProfessionalDashboardError,
    ],
  );

  return (
    <>
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatCardAdmin
              key={index}
              icon={stat.icon}
              value={stat.value}
              label={stat.label}
              accentColor={stat.accentColor}
              animation={index % 2 === 0 ? 'fade' : 'pulse'}
              className="transform transition-all duration-300 hover:-translate-y-1"
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default BookingDashboardForUser;
