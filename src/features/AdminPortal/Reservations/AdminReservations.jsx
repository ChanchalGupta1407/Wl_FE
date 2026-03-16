import { useState } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import {
  useGetAllBookingsQuery,
  useUpdateBookingStatusMutation,
  useDeleteBookingMutation,
} from '@services/adminApi';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';
import BookingDetailsModal from './BookingDetailsModal';
import Icon from '../../../components/Icon/Icon';
import toastService from '../../../utils/toastService';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import Button from '../../../components/common/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

const AdminReservations = () => {
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Delete confirmation modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [bookingToDelete, setBookingToDelete] = useState(null);

  const { data: bookingsData, isLoading } = useGetAllBookingsQuery({
    page,
    limit: itemsPerPage,
    search,
    status,
    startDate,
    endDate,
  });

  const [updateBookingStatus] = useUpdateBookingStatusMutation();
  const [deleteBooking] = useDeleteBookingMutation();

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      await updateBookingStatus({ bookingId, status: newStatus }).unwrap();
      toastService.success(`Booking status updated to ${newStatus}`);
    } catch (error) {
      toastService.error('Failed to update booking status');
      console.error('Failed to update booking status:', error);
    }
  };

  const handleDeleteBooking = (booking) => {
    setBookingToDelete(booking);
    setShowDeleteModal(true);
  };

  const confirmDeleteBooking = async () => {
    if (!bookingToDelete) return;
    try {
      await deleteBooking(bookingToDelete._id).unwrap();
      toastService.success('Booking deleted successfully');
    } catch (error) {
      toastService.error('Failed to delete booking');
      console.error('Failed to delete booking:', error);
    } finally {
      setShowDeleteModal(false);
      setBookingToDelete(null);
    }
  };

  const statusOptions = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'CONFIRMED', label: 'Confirmed' },
    { value: 'CANCELLED', label: 'Cancelled' },
    { value: 'COMPLETED', label: 'Completed' },
  ];

  const columns = [
    {
      label: 'User',
      field: 'user',
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.user_id?.name || 'N/A'}</span>
          <span className="text-xs text-gray-500">{row.user_id?.email}</span>
        </div>
      ),
    },
    {
      label: 'Entity',
      field: 'entity',
      render: (_, row) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.entity_id?.name || 'N/A'}</span>
          <span className="text-xs text-gray-500 truncate max-w-[150px]">
            {row.entity_id?.address?.formattedAddress}
          </span>
        </div>
      ),
    },
    {
      label: 'Type',
      field: 'booking_type',
      render: (_, row) => (
        <span className="px-2 py-1 bg-blue-50 text-primary rounded text-xs font-medium">
          {row.booking_type}
        </span>
      ),
    },
    {
      label: 'Date',
      field: 'bookingDate',
      render: (_, row) => (
        <div className="flex flex-col text-sm">
          <span>{new Date(row.starts_at).toLocaleDateString()}</span>
          <span>
            {new Date(row.starts_at).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            })}{' '}
            -{' '}
            {new Date(row.ends_at).toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            })}
          </span>
        </div>
      ),
    },
    {
      label: 'Price',
      field: 'total_price',
      render: (_, row) => <span className="font-medium">₹{row.total_price}</span>,
    },
    {
      label: 'Status',
      field: 'status',
      render: (_, row) => (
        <Select
          variant="modern"
          value={row.booking_status || ''}
          onValueChange={(value) => handleStatusChange(row._id, value)}
        >
          <SelectTrigger
            className={`min-w-[120px] text-xs font-medium border-primary ${
              row.booking_status === 'CONFIRMED'
                ? 'bg-green-100 text-green-800'
                : row.booking_status === 'PENDING'
                  ? 'bg-yellow-100 text-yellow-800'
                  : row.booking_status === 'CANCELLED'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-100 text-gray-800'
            }`}
          >
            <SelectValue placeholder="Status" />
          </SelectTrigger>

          <SelectContent className="z-[60]">
            {statusOptions.map((opt) => (
              <SelectItem key={opt.value} value={opt.value}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ),
    },
    {
      label: 'Actions',
      field: 'action',
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <Button
            onClick={() => setSelectedBooking(row)}
            className="p-1.5 text-teal-600 hover:bg-teal-50 rounded transition-colors"
            title="View Details"
          >
            <Icon name="EyeOutlineThemeColour" className="w-8 h-8" />
          </Button>
          <Button
            onClick={() => handleDeleteBooking(row)}
            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete Booking"
          >
            <Icon name="Delete" className="w-7 h-7" />
          </Button>
        </div>
      ),
    },
  ];

  const setSearchAndReset = (v) => {
    setSearch(v);
    setPage(1);
  };
  const setStatusAndReset = (v) => {
    setStatus(v);
    setPage(1);
  };
  const setStartDateAndReset = (v) => {
    setStartDate(v);
    setPage(1);
  };
  const setEndDateAndReset = (v) => {
    setEndDate(v);
    setPage(1);
  };

  const filters = [
    {
      type: 'text',
      value: search,
      onChange: setSearchAndReset,
      placeholder: 'Search by Name / Email',
    },
    {
      type: 'select',
      value: status,
      onChange: setStatusAndReset,
      placeholder: 'All Statuses',
      options: statusOptions,
    },
    {
      type: 'date',
      value: startDate,
      onChange: setStartDateAndReset,
      placeholder: 'Start Date',
    },
    {
      type: 'date',
      value: endDate,
      onChange: setEndDateAndReset,
      placeholder: 'End Date',
    },
  ];

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  if (isLoading) return <Loading />;

  return (
    <>
      <AdminPortalHeader title="Booking Management" />
      <div className="lg:grid gap-6 px-2 py-4 md:p-6">
        <DataTable
          columns={columns}
          data={bookingsData?.data || []}
          keyField="_id"
          filters={filters}
          onResetFilters={handleResetFilters}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={bookingsData?.totalBookings || 0}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>

      {selectedBooking && (
        <BookingDetailsModal booking={selectedBooking} onClose={() => setSelectedBooking(null)} />
      )}

      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setBookingToDelete(null);
        }}
        onConfirm={confirmDeleteBooking}
        itemType="booking"
        itemName={
          bookingToDelete
            ? ` by ${bookingToDelete.user_id?.name || 'Unknown'} at ${bookingToDelete.entity_id?.name || 'Unknown'} `
            : ''
        }
      />
    </>
  );
};

export default AdminReservations;
