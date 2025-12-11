import React, { useState } from 'react';
import BasicDatePicker from '../../../components/DatePicker';
import Select from 'react-select';
import BookingCard from './BookingCard';
import { useFilterByDateForEntityQuery } from '@/store/services/entityManagerApi';
import DashboardHeader from '../../../components/DashboardHeader';
import Loading from '../../../components/Loading';

// UPDATED: Filter “Confirmed” actually sends “ACCEPTED”
const resevationsDropdownOptions = [
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const AllBookings = ({ handleSeeBookings }) => {
  const [booking_start_date, setBookingStartDate] = useState('');
  const [booking_end_date, setBookingEndDate] = useState('');
  const [status, setStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const bookingsPerPage = 9;

  const {
    data: booking_Data,
    error,
    isLoading,
  } = useFilterByDateForEntityQuery({
    booking_start_date: booking_start_date || undefined,
    booking_end_date: booking_end_date || undefined,
    status: status || undefined, // sends ACCEPTED
  });

  const processedBookings = booking_Data?.data
    ? booking_Data.data.map((booking) => {
        const [startH, startM] = booking.booking_start_time
          ? booking.booking_start_time.split(':').map(Number)
          : [0, 0];
        const [endH, endM] = booking.booking_end_time
          ? booking.booking_end_time.split(':').map(Number)
          : [0, 0];

        const startMinutes = startH * 60 + startM;
        const endMinutes = endH * 60 + endM;
        let diffMinutes = endMinutes - startMinutes;
        if (diffMinutes < 0) diffMinutes += 24 * 60;

        const duration = (diffMinutes / 60).toFixed(1);

        return {
          ...booking,
          duration,
          customer: booking.user_id || { name: 'Unknown Customer' },
          table: {
            table_no: Array.isArray(booking.table_no)
              ? booking.table_no.join(', ')
              : booking.table_no,
          },
          seats_requested: booking.no_of_guests,
        };
      })
    : [];

  const totalBookings = processedBookings.length;
  const totalPages = Math.ceil(totalBookings / bookingsPerPage);

  const handleFromDate = (date) => {
    const formattedDate = date.toISOString().split('T')[0];
    setBookingStartDate(formattedDate);
    if (booking_end_date && new Date(booking_end_date) < date) {
      setBookingEndDate('');
    }
    setCurrentPage(1);
  };

  const handleToDate = (date) => {
    const formattedDate = date.toISOString().split('T')[0];
    setBookingEndDate(formattedDate);
    setCurrentPage(1);
  };

  const handleStatusChange = (selectedOption) => {
    setStatus(selectedOption.value); // this will be ACCEPTED
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    setBookingStartDate('');
    setBookingEndDate('');
    setStatus('');
    setCurrentPage(1);
  };

  const indexOfLastBooking = currentPage * bookingsPerPage;
  const indexOfFirstBooking = indexOfLastBooking - bookingsPerPage;
  const currentBookings = processedBookings.slice(indexOfFirstBooking, indexOfLastBooking);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-500">
        Error: {error.message}
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="All Bookings" />

      <div className="min-h-screen">
        <div className="p-6 w-full">

          {/* Filters */}
          <div className="flex flex-col md:flex-row md:items-center md:gap-4 gap-4 mb-8">
            <div className="flex flex-col w-full md:w-1/4">
              <span className="font-bold">From</span>
              <BasicDatePicker
                date={booking_start_date ? new Date(booking_start_date) : null}
                setDate={handleFromDate}
                placeholderText="Select start date"
              />
            </div>

            <div className="flex flex-col w-full md:w-1/4">
              <span className="font-bold">To</span>
              <BasicDatePicker
                date={booking_end_date ? new Date(booking_end_date) : null}
                setDate={handleToDate}
                placeholderText="Select end date"
                minDate={booking_start_date ? new Date(booking_start_date) : null}
              />
            </div>

            <div className="flex flex-col w-full md:w-1/4">
              <span className="font-bold">Status</span>
              <div className="flex items-center gap-2">
                <Select
                  options={resevationsDropdownOptions}
                  onChange={handleStatusChange}
                  placeholder="Select status"
                  value={
                    status ? resevationsDropdownOptions.find((opt) => opt.value === status) : null
                  }
                  className="w-full"
                />
                <button
                  className="px-3 py-2 bg-emerald-600 text-white rounded"
                  onClick={handleResetFilters}
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="mb-4 text-gray-600">
            Showing {currentBookings.length} of {totalBookings} bookings
          </div>

          <div className="bg-white rounded-xl border shadow-lg p-8">
            {currentBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentBookings.map((booking) => (
                  <BookingCard key={booking._id} booking={booking} />
                ))}
              </div>
            ) : (
              <div className="text-center text-gray-500">No bookings found</div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between my-6">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
                className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
              >
                Previous
              </button>

              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded ${
                      currentPage === page ? 'bg-blue-500 text-white' : 'bg-gray-200'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
                className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AllBookings;
