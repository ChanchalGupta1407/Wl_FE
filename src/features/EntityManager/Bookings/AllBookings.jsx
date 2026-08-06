import React, { useState } from 'react';
import BasicDatePicker from '../../../components/DatePicker';
import { toLocalISODate } from '../../../utils/helperFunctions';
import BookingCard from './BookingCard';
import { useFilterByDateForEntityQuery } from '@/store/services/entityManagerApi';
import DashboardHeader from '../../../components/DashboardHeader';
import Loading from '../../../components/Loading';
import TablePagination from '../../../components/Pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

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
        const startMs = new Date(booking.starts_at).getTime();
        const endMs = new Date(booking.ends_at).getTime();
        let diffMinutes = (endMs - startMs) / 60000;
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
    const formattedDate = toLocalISODate(date);
    setBookingStartDate(formattedDate);
    if (booking_end_date && new Date(booking_end_date) < date) {
      setBookingEndDate('');
    }
    setCurrentPage(1);
  };

  const handleToDate = (date) => {
    const formattedDate = toLocalISODate(date);
    setBookingEndDate(formattedDate);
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

      <div className="min-h-screen px-4 py-4 sm:px-6 lg:px-4">
        <div className="mx-auto max-w-7xl">
          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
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
            <span className="font-bold mb-0">Status</span>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
              <Select
                variant="modern"
                value={status || ''}
                onValueChange={(val) => {
                  setStatus(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:flex-1 h-[38px]">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>

                <SelectContent>
                  {resevationsDropdownOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <button
                className="px-4 py-2 bg-[#0d9488] text-white rounded w-full sm:w-auto"
                onClick={handleResetFilters}
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-3 text-sm text-gray-600">
          Showing {currentBookings.length} of {totalBookings} bookings
        </div>

        {/* Booking Cards */}
        <div className="bg-white rounded-xl border shadow-sm p-4 sm:p-6">
          {currentBookings.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {currentBookings.map((booking) => (
                <BookingCard key={booking._id} booking={booking} />
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-600 py-6">No bookings found</div>
          )}
        </div>

        {/* Pagination */}
        {totalBookings > bookingsPerPage && (
          <div className="my-8">
            <TablePagination
              page={currentPage}
              totalCount={totalBookings}
              itemsPerPage={bookingsPerPage}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default AllBookings;
