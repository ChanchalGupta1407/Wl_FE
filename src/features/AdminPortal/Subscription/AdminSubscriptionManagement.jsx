import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';

import { useGetAllAdminSubscriptionsQuery } from '../../../store/services/adminApi.js';

function AdminSubscriptionManagement({ isEmbedded = false }) {
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const navigate = useNavigate();

  const { data, isLoading } = useGetAllAdminSubscriptionsQuery({
    page,
    limit: itemsPerPage,
  });

  if (isLoading) return <Loading />;

  const subscriptions = data?.data || [];

  const columns = [
    {
      label: 'Subscriber',
      field: 'subscriber',
      render: (v) => v?.name || v?.companyName || 'N/A',
    },
    {
      label: 'Type',
      field: 'subscriberType',
      render: (v) => (
        <span className="px-2 py-1 rounded-full bg-gray-100 text-gray-700 text-sm">{v}</span>
      ),
    },
    {
      label: 'Plan',
      field: 'plan',
      render: (v) => v?.name || '—',
    },
    {
      label: 'Amount',
      field: 'plan',
      render: (v) => `₹${v?.planPrice ?? '—'}`,
    },
    {
      label: 'Status',
      field: 'status',
      render: (v) => (
        <span
          className={`px-2 py-1 rounded-full text-sm font-semibold ${v === 'active' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
            }`}
        >
          {v}
        </span>
      ),
    },
    {
      label: 'Start Date',
      field: 'startDate',
      render: (v) => (v ? new Date(v).toLocaleDateString() : '—'),
    },
    {
      label: 'End Date',
      field: 'endDate',
      render: (v) => (v ? new Date(v).toLocaleDateString() : '—'),
    },
    {
      label: 'Actions',
      field: 'action',
      render: (_, row) => (
        <button
          className="px-4 py-1.5 rounded-lg bg-[#0d9488]/10 text-[#0d9488] transition-all text-xs font-bold"
          onClick={() => navigate(`/admin/subscriptions/${row._id}`)}
        >
          View Details
        </button>
      ),
    },
  ];
  return (
    <div className="w-full">
      {!isEmbedded && <AdminPortalHeader title="Subscriptions" />}

      <div className={isEmbedded ? "py-4" : "px-4 py-6"}>
        <DataTable
          columns={columns}
          data={subscriptions}
          keyField="_id"
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={data?.totalSubscriptions || 0}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}

export default AdminSubscriptionManagement;
