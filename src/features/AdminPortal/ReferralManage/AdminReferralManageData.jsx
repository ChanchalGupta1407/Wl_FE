import React, { useState } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import DataTable from '../../../components/DataTable';
import {
  useGetReferralsQuery,
  useUpdateReferralStatusMutation,
  useDeleteReferralMutation,
} from '@services/adminApi';
import Loading from '../../../components/Loading';
import Icon from '../../../components/Icon/Icon';
import { useNavigate } from 'react-router-dom';
import Modal from '../../../components/Modal';
import toastService from '../../../utils/toastService';
import DeleteConfirmationModal from '../../../components/common/DeleteConfirmationModal';
import { useEffect } from 'react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

function AdminReferralManageData() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const navigate = useNavigate();
  const [search, setSearchValue] = useState('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const [referrerId, setReferrerId] = useState('');
  const [entityAuditStatus, setEntityAuditStatus] = useState(null);

  const [showUpdateStatusModal, setShowUpdateStatusModal] = useState(false);
  const [selectedReferralForUpdate, setSelectedReferralForUpdate] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [newEarnings, setNewEarnings] = useState(0);
  const [newPayoutStatus, setNewPayoutStatus] = useState('');

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    id: null,
    itemType: 'referral',
    itemName: '',
  });

  const {
    data: referralsData,
    isLoading,
    refetch,
  } = useGetReferralsQuery({
    referrerId: String(referrerId),
    status,
    fromDate,
    toDate,
    entity_name: search,
    entity_audit_status: entityAuditStatus,
  });
  const [updateReferralStatus, { isLoading: isUpdating }] = useUpdateReferralStatusMutation();
  const [deleteReferral] = useDeleteReferralMutation();

  useEffect(() => {
    setPage(1);
  }, [status, referrerId, entityAuditStatus, search]);

  const handleUpdateStatus = (row) => {
    setSelectedReferralForUpdate(row);
    setNewStatus(row.status);
    setNewEarnings(row.earnings);
    setNewPayoutStatus(row.payoutStatus);
    setShowUpdateStatusModal(true);
  };

  const handleSaveUpdateStatus = async () => {
    if (!selectedReferralForUpdate) return;

    try {
      await updateReferralStatus({
        id: selectedReferralForUpdate._id,
        status: newStatus,
        earnings: newEarnings,
        payoutStatus: newPayoutStatus,
      }).unwrap();
      toastService.success('Referral status updated successfully!');
      setShowUpdateStatusModal(false);
      refetch(); // Refetch data to show updated status
    } catch (error) {
      toastService.error(error?.data?.msg || 'Failed to update referral status.');
    }
  };

  const handleDeleteReferral = (id, name = 'this referral') => {
    setDeleteModal({
      isOpen: true,
      id,
      itemType: 'referral',
      itemName: name,
    });
  };

  const confirmDeleteReferral = async () => {
    try {
      await deleteReferral(deleteModal.id).unwrap();
      toastService.success('Referral deleted successfully!');
      refetch();
      closeDeleteModal();
    } catch (error) {
      toastService.error(error?.data?.msg || 'Failed to delete referral.');
    }
  };

  const closeDeleteModal = () => {
    setDeleteModal({
      isOpen: false,
      id: null,
      itemType: 'referral',
      itemName: '',
    });
  };

  const columns = [
    {
      label: 'Referred Entity',
      field: 'referredEntity',
      render: (referredEntity) => referredEntity?.name || 'N/A',
    },
    {
      label: 'Referrer',
      field: 'referrer',
      render: (referrer) => referrer?.name || 'N/A',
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
        <div className="flex gap-3">
          <button onClick={() => handleUpdateStatus(row)}>
            <Icon name="Edit" className="w-9 h-9 lg:w-12 lg:h-12" />
          </button>

          <button
            onClick={() =>
              handleDeleteReferral(row._id, row?.referredEntity?.name || 'this referral')
            }
          >
            <Icon name="Delete" className="w-9 h-9 lg:w-12 lg:h-12" />
          </button>
        </div>
      ),
    },
  ];

  const statusOptions = [
    { value: 'Approved', label: 'Approved' },
    { value: 'Pending', label: 'Pending' },
    { value: 'Rejected', label: 'Rejected' },
    { value: 'Paid', label: 'Paid' }, // Added 'Paid' status
  ];

  const payoutStatusOptions = [
    { value: 'Pending', label: 'Pending' },
    { value: 'Paid', label: 'Paid' },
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
    {
      type: 'select',
      value: entityAuditStatus,
      onChange: setEntityAuditStatus,
      placeholder: 'Filter By Entity Audit Status',
      options: [
        { value: 'Pending', label: 'Pending' },
        { value: 'Approved', label: 'Approved' },
        { value: 'Rejected', label: 'Rejected' },
        { value: 'Accepted', label: 'Accepted' },
      ],
    },
  ];

  const handleResetFilters = () => {
    setFromDate(null);
    setToDate(null);
    setStatus(null);
    setSearchValue('');
    setReferrerId('');
    setEntityAuditStatus(null);
  };

  useEffect(() => {
    const totalPages = Math.ceil((referralsData?.data?.length || 0) / itemsPerPage);

    if (page > totalPages) {
      setPage(totalPages || 1);
    }
  }, [referralsData?.data?.length, itemsPerPage, page]);

  if (isLoading) return <Loading />;

  const paginatedData =
    referralsData?.data?.slice((page - 1) * itemsPerPage, page * itemsPerPage) || [];

  return (
    <div className="w-full">
      <AdminPortalHeader title="Referral" />

      <div className="lg:grid gap-6 px-2 py-4 md:p-6 h-full w-full ">
        <DataTable
          columns={columns}
          data={paginatedData}
          keyField="_id"
          filters={filters}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={referralsData?.data?.length || 0}
          onPageChange={(newPage) => setPage(newPage)}
          onResetFilters={handleResetFilters}
        />
      </div>

      {showUpdateStatusModal && (
        <Modal onClose={() => setShowUpdateStatusModal(false)}>
          <div className="px-4 py-1">
            <h2 className="text-xl font-bold mb-4">Update Referral Status</h2>
            <div className="mb-4">
              <label className="block text-gray-600 text-sm font-bold mb-2">Status:</label>
              <Select
                variant="modern"
                value={newStatus || ''}
                onValueChange={(val) => setNewStatus(val)}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>

                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="mb-4">
              <label className="block text-gray-600 text-sm font-bold mb-2">Earnings:</label>
              <input
                type="number"
                value={newEarnings}
                onChange={(e) => setNewEarnings(parseFloat(e.target.value))}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-600 leading-tight focus:outline-none focus:shadow-outline"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-600 text-sm font-bold mb-2">Payout Status:</label>
              <Select
                variant="modern"
                value={newPayoutStatus || ''}
                onValueChange={(val) => setNewPayoutStatus(val)}
              >
                <SelectTrigger className="bg-white">
                  <SelectValue placeholder="Select Payout Status" />
                </SelectTrigger>

                <SelectContent>
                  {payoutStatusOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {/* Buttons */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowUpdateStatusModal(false)}
                className="bg-gray-50 hover:bg-[var(--bg-hover)] text-gray-600 border font-semibold px-4 py-1 rounded-lg transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveUpdateStatus}
                className="bg-[#0d9488] text-white font-semibold px-6 py-1 rounded-lg transition"
                disabled={isUpdating}
              >
                {isUpdating ? 'Updating...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      <DeleteConfirmationModal
        isOpen={deleteModal.isOpen}
        itemType={deleteModal.itemType}
        itemName={deleteModal.itemName}
        onConfirm={confirmDeleteReferral}
        onClose={closeDeleteModal}
      />
    </div>
  );
}

export default AdminReferralManageData;
