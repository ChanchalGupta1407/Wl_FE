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
    status: status || undefined,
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
    setStatus(selectedOption.value);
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
      <div className="min-h-screen flex items-center justify-center text-danger">
        Error: {error.message}
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="All Bookings" />

      <div className="min-h-screen px-4 py-6">
        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {/* From Date */}
          <div className="flex flex-col">
            <span className="font-bold mb-1">From</span>
            <BasicDatePicker
              date={booking_start_date ? new Date(booking_start_date) : null}
              setDate={handleFromDate}
              placeholderText="Select start date"
            />
          </div>

          {/* To Date */}
          <div className="flex flex-col">
            <span className="font-bold mb-1">To</span>
            <BasicDatePicker
              date={booking_end_date ? new Date(booking_end_date) : null}
              setDate={handleToDate}
              placeholderText="Select end date"
              minDate={booking_start_date ? new Date(booking_start_date) : null}
            />
          </div>

          {/* Status */}
          <div className="flex flex-col lg:col-span-2">
            <span className="font-bold mb-1">Status</span>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Select
                options={resevationsDropdownOptions}
                onChange={handleStatusChange}
                placeholder="Select status"
                value={
                  status ? resevationsDropdownOptions.find((opt) => opt.value === status) : null
                }
                className="w-full sm:flex-1"
              />

              <button
                className="px-4 py-2 bg-primary white-text rounded w-full sm:w-auto"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-gray">
          Showing {currentBookings.length} of {totalBookings} bookings
        </div>

        {/* Booking Cards */}
        <div className="white-bg rounded-xl border shadow-lg p-6 sm:p-8">
          {currentBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {currentBookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          ) : (
            <div className="text-center text-gray py-6">No bookings found</div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 my-8">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((prev) => prev - 1)}
              className="px-4 py-2 bg-gray rounded disabled:opacity-50 w-full sm:w-auto"
            >
              Previous
            </button>

            <div className="flex flex-wrap justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-10 h-10 rounded ${
                    currentPage === page ? 'bg-primary white-text' : 'bg-gray'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((prev) => prev + 1)}
              className="px-4 py-2 bg-gray rounded disabled:opacity-50 w-full sm:w-auto"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </>
  );
};

export default AllBookings;
