import { useState } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import {
  useGetAllBookingsQuery,
  useUpdateBookingStatusMutation,
  useDeleteBookingMutation,
} from '@services/adminApi';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';

const AdminReservations = () => {
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const [userId, setUserId] = useState(null);
  const [entityId, setEntityId] = useState(null);
  const [status, setStatus] = useState(null);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);

  const { data: bookingsData, isLoading } = useGetAllBookingsQuery({
    page,
    limit: itemsPerPage,
    userId,
    entityId,
    status,
    startDate,
    endDate,
  });

  const [updateBookingStatus] = useUpdateBookingStatusMutation();
  const [deleteBooking] = useDeleteBookingMutation();

  const handleUpdateStatus = async (bookingId, currentStatus) => {
    const newStatus = prompt(
      'Enter new status (Pending, Confirmed, Cancelled, Completed):',
      currentStatus,
    );
    if (newStatus && ['Pending', 'Confirmed', 'Cancelled', 'Completed'].includes(newStatus)) {
      await updateBookingStatus({ bookingId, status: newStatus });
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to delete this booking?')) {
      await deleteBooking(bookingId);
    }
  };

  const columns = [
    { label: 'User', field: 'user', render: (user) => user.name },
    { label: 'Entity', field: 'entity', render: (entity) => entity.name },
    {
      label: 'Booking Date',
      field: 'bookingDate',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    { label: 'Status', field: 'status' },
    {
      label: 'Actions',
      field: 'action',
      render: (value, row) => (
        <div>
          <button onClick={() => handleUpdateStatus(row._id, row.status)}>Update Status</button>
          <button onClick={() => handleDeleteBooking(row._id)}>Delete</button>
        </div>
      ),
    },
  ];

  const statusOptions = [
    { value: 'Pending', label: 'Pending' },
    { value: 'Confirmed', label: 'Confirmed' },
    { value: 'Cancelled', label: 'Cancelled' },
    { value: 'Completed', label: 'Completed' },
  ];

  const filters = [
    {
      type: 'text',
      value: userId,
      onChange: setUserId,
      placeholder: 'User ID',
    },
    {
      type: 'text',
      value: entityId,
      onChange: setEntityId,
      placeholder: 'Entity ID',
    },
    {
      type: 'select',
      value: status,
      onChange: setStatus,
      placeholder: 'Filter by Status',
      options: statusOptions,
    },
    {
      type: 'date',
      value: startDate,
      onChange: setStartDate,
      placeholder: 'Start Date',
    },
    {
      type: 'date',
      value: endDate,
      onChange: setEndDate,
      placeholder: 'End Date',
    },
  ];

  if (isLoading) return <Loading />;

  return (
    <>
      <AdminPortalHeader title="Admin Bookings" />
      <div className="w-full h-full px-2 py-4 md:p-6">
        <DataTable
          columns={columns}
          data={bookingsData?.data || []}
          keyField="_id"
          filters={filters}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={bookingsData?.totalBookings || 0}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </>
  );
};

export default AdminReservations;
