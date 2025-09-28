import React, { useState } from 'react';
import { FaClipboardList, FaTimesCircle, FaCoins, FaMoneyBillWave } from 'react-icons/fa';
import StatCardAdmin from '../../components/StatCardAdmin';
import BookingHeader from '../../components/BookingHeader';

const BookingDashboardForUser = () => {
  const [bookings] = useState([
    { id: 1, status: 'Confirmed' },
    { id: 2, status: 'Pending' },
    { id: 3, status: 'Cancelled' },
  ]);

  const stats = [
    {
      icon: <FaClipboardList className="h-5 w-5 text-[#4361ee]" />,
      value: bookings.length,
      label: 'My Bookings',
      accentColor: 'bg-[#4361ee]',
    },
    {
      icon: <FaTimesCircle className="h-5 w-5 text-[#ef4444]" />,
      value: bookings.filter((b) => b.status === 'Cancelled').length,
      label: 'Cancelled',
      accentColor: 'bg-[#ef4444]',
    },
    {
      icon: <FaCoins className="h-5 w-5 text-[#f59e0b]" />,
      value: 450,
      label: 'My Credit Points',
      accentColor: 'bg-[#f59e0b]',
    },
    {
      icon: <FaMoneyBillWave className="h-5 w-5 text-[#10b981]" />,
      value: 1200,
      label: 'Total Spent',
      accentColor: 'bg-[#10b981]',
    },
  ];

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
