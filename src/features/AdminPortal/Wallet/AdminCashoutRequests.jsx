import React, { useState } from 'react';
import {
  useGetAllCashoutRequestsQuery,
  useCompleteCashoutMutation,
  useRejectCashoutMutation,
} from '../../../store/services/walletApi';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import Icon from '../../../components/Icon/Icon';
import ConfirmationModal from '../../../components/ConfirmationModal';
import toastService from '../../../utils/toastService';
import Loading from '../../../components/Loading';

const AdminCashoutRequests = () => {
  const { data: requestsData, isLoading, refetch } = useGetAllCashoutRequestsQuery();
  const [completeCashout] = useCompleteCashoutMutation();
  const [rejectCashout] = useRejectCashoutMutation();

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: null, // 'approve' or 'reject'
    requestId: null,
  });

  const requests = requestsData?.data || [];

  const handleAction = (type, id) => {
    setConfirmModal({
      isOpen: true,
      type,
      requestId: id,
    });
  };

  const handleConfirm = async () => {
    const { type, requestId } = confirmModal;
    try {
      if (type === 'approve') {
        await completeCashout(requestId).unwrap();
        toastService.success('Cashout request approved successfully');
      } else if (type === 'reject') {
        await rejectCashout(requestId).unwrap();
        toastService.success('Cashout request rejected');
      }
      refetch();
    } catch (error) {
      console.error(`Failed to ${type} cashout request:`, error);
      toastService.error(error?.data?.message || `Failed to ${type} request`);
    } finally {
      setConfirmModal({ isOpen: false, type: null, requestId: null });
    }
  };

  const columns = [
    {
      key: 'entityId',
      label: 'Entity Name',
      render: (entity) => (entity ? entity.name : 'Unknown Entity'),
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (amount) => (
        <span className="font-semibold text-teal-600">₹{(amount / 100).toFixed(2)}</span>
      ),
    },
    {
      key: 'user',
      label: 'User',
      render: (_, row) => (row.entityId?.owner?.name || 'N/A'),
    },
    {
      key: 'status',
      label: 'Status',
      render: (status) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            status === 'pending'
              ? 'bg-yellow-100 text-yellow-800'
              : status === 'completed'
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
          }`}
        >
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date Requested',
      render: (date) => new Date(date).toLocaleDateString(),
    },
  ];

  const actions = [
    {
      icon: <Icon name="Checkmark" className="w-6 h-6 text-green-600" />,
      onClick: (row) => handleAction('approve', row._id),
      disabled: (row) => row.status !== 'pending',
      tooltip: 'Approve Cashout',
    },
    {
      icon: <Icon name="Close" className="w-6 h-6 text-red-600" />,
      onClick: (row) => handleAction('reject', row._id),
      disabled: (row) => row.status !== 'pending',
      tooltip: 'Reject Cashout',
    },
  ];

  if (isLoading) return <Loading />;

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Cashout Requests" />
      <div className="px-6 py-6">
        <DataTable
          columns={columns}
          data={requests}
          actions={actions}
          keyField="_id"
          itemsPerPage={10}
          emptyMessage="No cashout requests found."
        />
      </div>

      <ConfirmationModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
        onConfirm={handleConfirm}
        title={confirmModal.type === 'approve' ? 'Approve Cashout' : 'Reject Cashout'}
        text={`Are you sure you want to ${confirmModal.type} this cashout request?`}
      />
    </div>
  );
};

export default AdminCashoutRequests;
