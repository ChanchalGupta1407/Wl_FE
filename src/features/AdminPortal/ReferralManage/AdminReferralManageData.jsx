import React, { useState } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import {
  useGetReferralsQuery,
  useUpdateReferralStatusMutation,
  useDeleteReferralMutation,
} from '@services/adminApi';
import Loading from '../../../components/Loading';
import { useNavigate } from 'react-router-dom';

function AdminReferralManageData() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const navigate = useNavigate();
  const [search, setSearchValue] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const [referrerId, setReferrerId] = useState('');

  const { data: referralsData, isLoading } = useGetReferralsQuery(referrerId);
  const [updateReferralStatus] = useUpdateReferralStatusMutation();
  const [deleteReferral] = useDeleteReferralMutation();

  const handleUpdateStatus = async (id, currentStatus) => {
    const newStatus = prompt(
      'Enter new status (e.g., Approved, Rejected, Pending):',
      currentStatus,
    );
    if (newStatus) {
      await updateReferralStatus({ id, status: newStatus });
    }
  };

  const handleDeleteReferral = async (id) => {
    if (window.confirm('Are you sure you want to delete this referral?')) {
      await deleteReferral(id);
    }
  };

  const columns = [
    {
      label: 'Referred Entity',
      field: 'referredEntity',
      render: (referredEntity) => referredEntity.name,
    },
    {
      label: 'Referrer',
      field: 'referrer',
      render: (referrer) => referrer.name,
    },
    {
      label: 'Status',
      field: 'status',
    },
    {
      label: 'Earnings',
      field: 'earnings',
    },
    {
      label: 'Payout Status',
      field: 'payoutStatus',
    },
    {
      label: 'Actions',
      field: 'action',
      render: (value, row) => (
        <div>
          <button onClick={() => handleUpdateStatus(row._id, row.status)}>Update Status</button>
          <button onClick={() => handleDeleteReferral(row._id)}>Delete</button>
        </div>
      ),
    },
  ];

  const statusOptions = [
    { value: 'Approved', label: 'Approved' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Rejected', label: 'Rejected' },
  ];

  const filters = [
    {
      type: 'text',
      value: referrerId,
      onChange: setReferrerId,
      placeholder: 'Referrer ID',
    },
    {
      type: 'select',
      value: status,
      onChange: setStatus,
      placeholder: 'Filter By Status',
      options: statusOptions,
    },
  ];

  const handleResetFilters = () => {
    setFromDate(null);
    setToDate(null);
    setStatus(null);
    setSearchValue('');
    setReferrerId('');
  };

  if (isLoading) return <Loading />;

  const paginatedData =
    referralsData?.referrals.slice((page - 1) * itemsPerPage, page * itemsPerPage) || [];

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Referral" />

      <div className="lg:grid gap-6 px-2 py-4 md:p-6 h-full w-full ">
        <DataTable
          columns={columns}
          data={paginatedData}
          keyField="_id"
          filters={filters}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={referralsData?.referrals.length || 0}
          onPageChange={(newPage) => setPage(newPage)}
          onResetFilters={handleResetFilters}
        />
      </div>
    </div>
  );
}

export default AdminReferralManageData;
