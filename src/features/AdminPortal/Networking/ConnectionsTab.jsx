import React, { useState } from 'react';
import { useGetAdminConnectionsQuery, useSeverAdminConnectionMutation } from '@/store/services/adminApi';
import { format } from 'date-fns';
import toastService from '@/utils/toastService';

const ConnectionsTab = () => {
  const [page, setPage] = useState(1);
  const { data, isLoading } = useGetAdminConnectionsQuery({ page, limit: 10 });
  const [severConnection] = useSeverAdminConnectionMutation();

  const handleSever = async (record) => {
    if (!window.confirm('Are you sure you want to sever this connection?')) return;
    const reason = window.prompt('Reason for severing (optional):', '');
    try {
      await severConnection({ id: record._id, reason }).unwrap();
      toastService.success('Connection severed successfully');
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to sever connection');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'ignored': return 'bg-gray-100 text-gray-800';
      case 'blocked': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) return <div className="p-4">Loading connections...</div>;

  const connections = data?.data || [];

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th className="px-4 py-3">From User</th>
              <th className="px-4 py-3">To User</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created At</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {connections.length === 0 ? (
              <tr><td colSpan="5" className="text-center py-4">No connections found</td></tr>
            ) : connections.map((record) => (
              <tr key={record._id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{record.fromUser?.name || 'Unknown'}</div>
                  <div className="text-xs text-gray-500">{record.fromUser?.email}</div>
                </td>
                <td className="px-4 py-3">
                  <div className="font-medium text-gray-900">{record.toUser?.name || 'Unknown'}</div>
                  <div className="text-xs text-gray-500">{record.toUser?.email}</div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                    {record.status?.toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {format(new Date(record.createdAt), 'MMM d, yyyy HH:mm')}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => handleSever(record)}
                    disabled={record.status === 'blocked'}
                    className="text-red-600 hover:text-red-900 font-medium text-sm disabled:opacity-50"
                  >
                    Sever
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
        <div>
          Page {page} of {Math.ceil((data?.pagination?.total || 0) / 10) || 1}
        </div>
        <div className="flex gap-2">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1 bg-gray-100 rounded disabled:opacity-50"
          >
            Prev
          </button>
          <button
            disabled={page >= Math.ceil((data?.pagination?.total || 0) / 10)}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1 bg-gray-100 rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConnectionsTab;
