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
} from "../../store/services/bookingApi";

const BookingDashboardForUser = () => {
  const userId = useSelector((store) => store.auth.user?.id);

  // 🔹 Fetch user bookings
  const {
    data: bookingsData = [],
    isLoading: isBookingsLoading,
    isError: isBookingsError,
  } = useGetUserBookingsQuery(userId);

  // Fetch user credit points
  const {
    data: creditPointsData,
    isLoading: isCreditLoading,
    isError: isCreditError,
  } = useGetUserCreditPointsQuery(userId);

  // Extract booking data safely
  const totalBookings = bookingsData?.length || 0;

  // Count cancelled bookings
  const cancelledBookings = bookingsData?.filter(
    (b) => b.booking_status?.toUpperCase() === "CANCELLED"
  ).length || 0;

  // Total spent: sum of total_price for completed bookings
  const totalPrice = bookingsData?.filter(booking => 
    booking.booking_status !== "CANCELLED" && 
    booking.payment_status !== "PAID"
  )
  .reduce((sum, booking) => sum + booking.total_price, 0);
  // Credit points
  const totalCreditPoints = creditPointsData?.totalCreditPoints || 0;

  // Dashboard stats
  const stats = useMemo(
    () => [
      {
        icon: <FaClipboardList className="h-5 w-5 text-[#4361ee]" />,
        value: isBookingsLoading
          ? "Loading..."
          : isBookingsError
          ? "Error"
          : totalBookings,
        label: "My Bookings",
        accentColor: "bg-[#4361ee]",
      },
      {
        icon: <FaTimesCircle className="h-5 w-5 text-[#ef4444]" />,
        value: isBookingsLoading
          ? "Loading..."
          : isBookingsError
          ? "Error"
          : cancelledBookings,
        label: "Cancelled",
        accentColor: "bg-[#ef4444]",
      },
      {
        icon: <FaCoins className="h-5 w-5 text-[#f59e0b]" />,
        value: isCreditLoading
          ? "Loading..."
          : isCreditError
          ? "Error"
          : totalCreditPoints,
        label: "My Credit Points",
        accentColor: "bg-[#f59e0b]",
      },
      {
        icon: <FaMoneyBillWave className="h-5 w-5 text-[#10b981]" />,
        value: isBookingsLoading
          ? "Loading..."
          : isBookingsError
          ? "Error"
          : `₹${totalPrice}`,
        label: "Total Spent",
        accentColor: "bg-[#10b981]",
      },
    ],
    [
      totalBookings,
      cancelledBookings,
      totalCreditPoints,
      totalPrice,
      isBookingsLoading,
      isCreditLoading,
      isBookingsError,
      isCreditError,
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
