import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../../components/DataTable';
import Icon from '../../../components/Icon/Icon';
import ActionMenu from '../../../components/common/ActionMenu';
import ConfirmationModal from '../../../components/ConfirmationModal';
import AdminLeadFormModal from './AdminLeadFormModal';
import toastService from '../../../utils/toastService';
import {
  useDeleteAdminLeadMutation,
  useUpdateAdminLeadMutation,
} from '../../../store/services/adminApi';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

const AdminLeadsTable = ({
  leads,
  isLoading,
  onDelete,
  onUpdateStatus,
  page,
  itemsPerPage,
  totalCount,
  onPageChange,
  refreshData,
}) => {
  const navigate = useNavigate();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [leadToDelete, setLeadToDelete] = useState(null);
  const [updateAdminLead, { isLoading: isSavingLead }] = useUpdateAdminLeadMutation();
  const [deleteAdminLead, { isLoading: isDeletingLead }] = useDeleteAdminLeadMutation();

  const formatLeadDateTime = (value) => {
    if (!value) return 'N/A';

    const date = new Date(value);

    return (
      <div className="leading-tight">
        <div className="">
          {new Intl.DateTimeFormat('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }).format(date)}
        </div>
        <div className="text-xs text-slate-500">
          {new Intl.DateTimeFormat('en-GB', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true,
          }).format(date)}
        </div>
      </div>
    );
  };

  const handleView = (leadId) => {
    navigate(`/admin/leads/${leadId}`);
  };

  const handleEdit = (lead) => {
    setSelectedLead(lead);
    setIsEditModalOpen(true);
  };

  const handleDelete = (lead) => {
    setLeadToDelete(lead);
  };

  const handleModalClose = () => {
    setIsEditModalOpen(false);
    setSelectedLead(null);
  };

  const handleSaveLead = async (payload) => {
    if (!selectedLead?._id) return;

    try {
      await updateAdminLead({
        leadId: selectedLead._id,
        ...payload,
      }).unwrap();
      toastService.success('Lead updated successfully.');
      handleModalClose();
      refreshData?.();
    } catch (err) {
      toastService.error(err?.data?.message || 'Unable to update lead.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!leadToDelete?._id) return;

    try {
      await deleteAdminLead(leadToDelete._id).unwrap();
      toastService.success('Lead deleted successfully.');
      onDelete(leadToDelete._id);
      setLeadToDelete(null);
      refreshData?.();
    } catch (err) {
      toastService.error(err?.data?.message || 'Unable to delete lead.');
    }
  };

  const STATUS_COLORS = {
    New: 'bg-blue-100 text-[#0d9488]',
    Contacted: 'bg-yellow-100 text-yellow-700',
    'Meeting/Demo': 'bg-purple-100 text-purple-700',
    Negotiation: 'bg-orange-100 text-orange-700',
    Converted: 'bg-green-100 text-green-700',
    Lost: 'bg-gray-200 text-gray-700',
  };

  const STATUS_OPTIONS = ['New', 'Contacted', 'Meeting/Demo', 'Negotiation', 'Converted', 'Lost'];

  const handleStatusChange = async (leadId, newStatus) => {
    try {
      await updateAdminLead({ leadId, status: newStatus }).unwrap();
      toastService.success('Lead status updated successfully.');
      if (onUpdateStatus) onUpdateStatus(leadId, newStatus);
      refreshData?.();
    } catch (err) {
      toastService.error(err?.data?.message || 'Unable to update lead status.');
    }
  };

  const renderStatusSelect = (status, row) => (
    <Select
      variant="modern"
      value={status}
      onValueChange={(newStatus) => handleStatusChange(row._id, newStatus)}
    >
      <SelectTrigger
        className={`px-5 py-1 text-xs font-semibold rounded-lg border border-transparent h-7 hover:border-gray-200 ${
          STATUS_COLORS[status] || 'bg-gray-100 text-gray-700'
        }`}
      >
        <SelectValue placeholder="Status" />
      </SelectTrigger>
      <SelectContent>
        {STATUS_OPTIONS.map((s) => (
          <SelectItem key={s} value={s}>
            {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );

  const actionItems = [
    {
      label: 'View',
      icon: <Icon name="EyeVisible" className="w-10 h-10" />,
      onClick: (row) => handleView(row._id),
    },
    {
      label: 'Edit',
      icon: <Icon name="Edit" className="w-10 h-10" />,
      onClick: (row) => handleEdit(row),
    },
    {
      label: 'Delete',
      icon: <Icon name="Delete" className="w-10 h-10" />,
      onClick: (row) => handleDelete(row),
    },
  ];

  const columns = [
    {
      label: 'Name',
      key: 'name',
      render: (value) => value || 'N/A',
    },
    {
      label: 'Email',
      key: 'email',
      render: (value) => value || 'N/A',
    },
    {
      label: 'Type',
      key: 'type',
      render: () => 'Lead',
    },
    // {
    //   label: 'City',
    //   key: 'city',
    //   render: (value) => value || 'N/A',
    // },
    {
      label: 'Created On',
      key: 'createdAt',
      render: (value) => formatLeadDateTime(value),
    },
    {
      label: 'Status',
      key: 'status',
      render: (value, row) => renderStatusSelect(value || 'New', row),
    },
    // {
    //   label: 'Next Follow Up',
    //   key: 'nextFollowUp',
    //   render: (value) => (value ? new Date(value).toLocaleDateString() : 'N/A'),
    // },
    {
      label: 'Actions',
      key: 'actions',
      render: (_, row) => <ActionMenu row={row} actions={actionItems} />,
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={isLoading ? [] : leads}
        keyField="_id"
        page={page}
        itemsPerPage={itemsPerPage}
        totalCount={totalCount}
        onPageChange={onPageChange}
      />
      {isEditModalOpen && (
        <AdminLeadFormModal
          isOpen={isEditModalOpen}
          initialData={selectedLead}
          onClose={handleModalClose}
          onSuccess={handleSaveLead}
          isSubmitting={isSavingLead}
        />
      )}
      <ConfirmationModal
        isOpen={Boolean(leadToDelete)}
        onClose={() => setLeadToDelete(null)}
        onConfirm={handleConfirmDelete}
        text={`Are you sure you want to delete ${leadToDelete?.name || 'this lead'}?`}
        confirmText={isDeletingLead ? 'Deleting...' : 'Yes'}
        disableConfirm={isDeletingLead}
      />
    </>
  );
};

export default AdminLeadsTable;
