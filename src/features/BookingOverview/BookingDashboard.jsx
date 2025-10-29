import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import {
  FaClipboardList,
  FaTimesCircle,
  FaCoins,
  FaMoneyBillWave,
} from "react-icons/fa";
import StatCardAdmin from "../../components/StatCardAdmin";
import BookingHeader from "../../components/BookingHeader";
import {
  useGetUserBookingsQuery,
  useGetUserCreditPointsQuery,
  useGetProfessionalDashboardQuery,
} from "../../store/services/bookingApi";

const BookingDashboardForUser = () => {
  const userId = useSelector((store) => store.auth.user?.id);

  // 🔹 Fetch professional dashboard data
  const {
    data: professionalDashboardData,
    isLoading: isProfessionalDashboardLoading,
    isError: isProfessionalDashboardError,
  } = useGetProfessionalDashboardQuery(userId, { skip: !userId });

  // Extract data safely
  const totalBookings = professionalDashboardData?.body?.total_bookings || 0;
  const upcomingBookings = professionalDashboardData?.body?.upcoming_bookings || 0;
  const completedBookings = professionalDashboardData?.body?.completed_bookings || 0;
  const cancelledBookings = professionalDashboardData?.body?.cancelled_bookings || 0;
  const totalCreditPoints = professionalDashboardData?.body?.total_credit_points || 0;
  const totalSpent = professionalDashboardData?.body?.total_spent || 0;

  // Dashboard stats
  const stats = useMemo(
    () => [
      {
        icon: <FaClipboardList className="h-5 w-5 text-[#4361ee]" />,
        value: isProfessionalDashboardLoading
          ? "Loading..."
          : isProfessionalDashboardError
          ? "Error"
          : totalBookings,
        label: "Total Bookings",
        accentColor: "bg-[#4361ee]",
      },
      {
        icon: <FaClipboardList className="h-5 w-5 text-[#4361ee]" />,
        value: isProfessionalDashboardLoading
          ? "Loading..."
          : isProfessionalDashboardError
          ? "Error"
          : upcomingBookings,
        label: "Upcoming Bookings",
        accentColor: "bg-[#4361ee]",
      },
      {
        icon: <FaClipboardList className="h-5 w-5 text-[#4361ee]" />,
        value: isProfessionalDashboardLoading
          ? "Loading..."
          : isProfessionalDashboardError
          ? "Error"
          : completedBookings,
        label: "Completed Bookings",
        accentColor: "bg-[#4361ee]",
      },
      {
        icon: <FaTimesCircle className="h-5 w-5 text-[#ef4444]" />,
        value: isProfessionalDashboardLoading
          ? "Loading..."
          : isProfessionalDashboardError
          ? "Error"
          : cancelledBookings,
        label: "Cancelled Bookings",
        accentColor: "bg-[#ef4444]",
      },
      {
        icon: <FaCoins className="h-5 w-5 text-[#f59e0b]" />,
        value: isProfessionalDashboardLoading
          ? "Loading..."
          : isProfessionalDashboardError
          ? "Error"
          : totalCreditPoints,
        label: "My Credit Points",
        accentColor: "bg-[#f59e0b]",
      },
      {
        icon: <FaMoneyBillWave className="h-5 w-5 text-[#10b981]" />,
        value: isProfessionalDashboardLoading
          ? "Loading..."
          : isProfessionalDashboardError
          ? "Error"
          : `₹${totalSpent}`,
        label: "Total Spent",
        accentColor: "bg-[#10b981]",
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
    ]
  );

  return (
    <>
      <BookingHeader title="Dashboard" />

      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <StatCardAdmin
              key={index}
              icon={stat.icon}
              value={stat.value}
              label={stat.label}
              accentColor={stat.accentColor}
              animation={index % 2 === 0 ? "fade" : "pulse"}
              className="transform transition-all duration-300 hover:-translate-y-1"
            />
          ))}
        </div>
      </div>
    </>
  );
};

export default BookingDashboardForUser;
