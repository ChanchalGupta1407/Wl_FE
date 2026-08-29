import React from 'react';
import { useGetUserCreditHistoryQuery } from '@/store/services/bookingApi';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';

const UserCreditHistory = ({ userId }) => {
  const { data, isLoading } = useGetUserCreditHistoryQuery(userId, { skip: !userId });

  const history = data?.data || [];

  const columns = [
    {
      key: 'createdAt',
      label: 'Date',
      render: (date) =>
        new Date(date).toLocaleDateString() + ' ' + new Date(date).toLocaleTimeString(),
    },
    {
      key: 'points',
      label: 'Points',
      render: (points) => (
        <span className={`font-bold ${points > 0 ? 'text-green-600' : 'text-red-600'}`}>
          {points > 0 ? '+' : ''}
          {points}
        </span>
      ),
    },
    {
      key: 'source',
      label: 'Source',
      render: (source) => source || 'N/A',
    },
    {
      key: 'status',
      label: 'Status',
      render: (status) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-semibold ${
            status === 'ACTIVE' || status === 'RESTORED'
              ? 'bg-green-100 text-green-800'
              : status === 'REVOKED' || status === 'EXPIRED'
                ? 'bg-red-100 text-red-800'
                : status === 'REVERTED'
                  ? 'bg-orange-100 text-orange-800'
                  : 'bg-gray-100 text-gray-800'
          }`}
        >
          {status}
        </span>
      ),
    },
    {
      key: 'expiryDate',
      label: 'Expiry',
      render: (date, row) => {
        if (!date) return '-';
        const isExpired = new Date(date) < new Date() && row.status !== 'REDEEMED';
        return (
          <span className={isExpired ? 'text-red-600 font-semibold' : ''}>
            {new Date(date).toLocaleDateString()}
          </span>
        );
      },
    },
    {
      key: 'remarks',
      label: 'Remarks',
      render: (text) => text || '-',
    },
  ];

  if (isLoading) return <Loading />;

  return (
    <div className="mt-6 border-t pt-4">
      <h3 className="text-lg font-bold mb-2 text-gray-800">Credit Point History</h3>
      {history.length === 0 ? (
        <p className="text-gray-500">No credit history available.</p>
      ) : (
        <DataTable
          columns={columns}
          data={history}
          keyField="_id"
          itemsPerPage={5}
          emptyMessage="No credit history found."
        />
      )}
    </div>
  );
};

export default UserCreditHistory;
