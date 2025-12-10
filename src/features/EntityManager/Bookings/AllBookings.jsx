import React, { useState } from 'react';
import { getCurrentDate, getOneWeekAgoDate } from '../../../utils/helperFunctions';
import BasicDatePicker from '../../../components/DatePicker';
import Select from 'react-select';
import { resevationsDropdownOptions } from '../../../../public/dummydata';
import BookingCard from './BookingCard';
import { useFilterByDateForEntityQuery } from '@/store/services/entityManagerApi';
import DashboardHeader from '../../../components/DashboardHeader';
import Loading from '../../../components/Loading';

const AllBookings = ({ handleSeeBookings }) => {
  const [booking_start_date, setBookingStartDate] = useState('');
  const [booking_end_date, setBookingEndDate] = useState('');
  const [status, setStatus] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const bookingsPerPage = 9;

  // ✅ FIX: Use correct parameter names that match backend expectations
  const {
    data: booking_Data,
    error,
    isLoading,
  } = useFilterByDateForEntityQuery({
    booking_start_date: booking_start_date || undefined,
    booking_end_date: booking_end_date || undefined,
    status: status || undefined,
  });

  // Calculate duration for each booking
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
  const bookings = processedBookings;
  const totalPages = Math.ceil(totalBookings / bookingsPerPage);

  // Handlers
  const handleFromDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;

    setBookingStartDate(formattedDate);
    if (booking_end_date && new Date(booking_end_date) < date) {
      setBookingEndDate('');
    }

    setCurrentPage(1);
  };

  const handleToDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const formattedDate = `${year}-${month}-${day}`;

    setBookingEndDate(formattedDate);
    setCurrentPage(1);
  };

  const handleStatusChange = (selectedOption) => {
    setStatus(selectedOption.value);
    setCurrentPage(1);
  };

  // Reset all filters
  const handleResetFilters = () => {
    setBookingStartDate('');
    setBookingEndDate('');
    setStatus('');
    setCurrentPage(1);
  };

  // Pagination
  const indexOfLastBooking = currentPage * bookingsPerPage;
  const indexOfFirstBooking = indexOfLastBooking - bookingsPerPage;
  const currentBookings = bookings.slice(indexOfFirstBooking, indexOfLastBooking);

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage((prev) => prev - 1);
      window.scrollTo(0, 0);
    }
  };

  const handlePageClick = (pageNumber) => {
    setCurrentPage(pageNumber);
    window.scrollTo(0, 0);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl"><Loading/></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-red-500">Error fetching bookings: {error.message}</div>
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="All Bookings" />

      <div className="min-h-screen">
        <div className="p-6 w-full animate-fade-in">
          {/* Filter Controls */}
          <div className="flex justify-between items-center mb-8 gap-4 md:flex-row flex-col">
            <div className="flex flex-col w-full">
              <span className="font-bold text-color">From</span>
              <BasicDatePicker
                date={booking_start_date ? new Date(booking_start_date) : null}
                setDate={handleFromDate}
                placeholderText="Select start date"
              />
            </div>
            <div className="flex flex-col w-full">
              <span className="font-bold text-color">To</span>
              <BasicDatePicker
                date={booking_end_date ? new Date(booking_end_date) : null}
                setDate={handleToDate}
                placeholderText="Select end date"
                minDate={booking_start_date ? new Date(booking_start_date) : null}
              />
            </div>
            <div className="flex flex-col w-full">
              <span className="font-bold text-color">Status</span>
              <div className="flex items-center gap-2">
                <Select
                  options={resevationsDropdownOptions}
                  onChange={handleStatusChange}
                  placeholder="Select status"
                  value={
                    status ? resevationsDropdownOptions.find((opt) => opt.value === status) : null
                  }
                />
                <button
                  className="ml-2 px-3 py-2 bg-gradient-to-b from-emerald-600 to-emerald-700 rounded text-sm font-medium border border-gray-300 white-text hover:from-emerald-700 hover:to-emerald-800"
                  onClick={handleResetFilters}
                  type="button"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-4">
            <p className="text-gray-600">
              Showing {currentBookings.length} of {totalBookings} bookings
            </p>
          </div>

          {/* Bookings Grid */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-lg p-8">
            {currentBookings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {currentBookings.map((booking) => (
                  <div key={booking._id} className="flex">
                    <BookingCard
                      booking={booking}
                      className="w-full bg-gradient-to-br from-teal-50 to-white border border-teal-100 rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 p-4"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex justify-center items-center h-32 text-gray-500">
                <div className="text-center">
                  <p className="text-lg font-semibold">No bookings found</p>
                  <p className="text-sm mt-1">Try adjusting your search criteria or date range.</p>
                </div>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center md:flex-row flex-col gap-2 my-6">
              <button
                className={`bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded ${
                  currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
              >
                Previous
              </button>

              <div className="flex space-x-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageClick(page)}
                    className={`w-8 h-8 rounded ${
                      currentPage === page
                        ? 'bg-blue-500 white-text'
                        : 'bg-gray-200 hover:bg-gray-300'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                className={`bg-gray-200 hover:bg-gray-300 px-4 py-2 rounded ${
                  currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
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
