import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../../components/DataTable';
import Icon from '../../../components/Icon/Icon';
import { IconButton } from '@mui/material';
import Button from '../../../components/common/Button';

const OrganisationTable = ({
  organisations,
  onVerify,
  onDelete,
  page,
  itemsPerPage,
  totalCount,
  onPageChange,
}) => {
  const navigate = useNavigate();

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [actionType, setActionType] = useState(null);

  const handleView = (organisationId) => {
    navigate(`/admin/organisations/${organisationId}`);
  };

  const openPopup = (row, type) => {
    setSelectedRow(row);
    setActionType(type);
    setOpenDialog(true);
  };

  const handleConfirm = () => {
    if (!selectedRow) return;

    switch (actionType) {
      case 'view':
        handleView(selectedRow._id);
        break;
      case 'verify':
        onVerify(selectedRow._id, 'Verified');
        break;
      case 'reject':
        onVerify(selectedRow._id, 'Rejected');
        break;
      case 'delete':
        onDelete(selectedRow._id);
        break;
      default:
        break;
    }

    setOpenDialog(false);
    setSelectedRow(null);
    setActionType(null);
  };

  const renderStatusBadge = (status) => {
    let badgeClass = '';
    let text = status;

    switch (status) {
      case 'Pending':
        badgeClass = 'bg-yellow-100 text-yellow-700';
        break;
      case 'Verified':
        badgeClass = 'bg-green-100 text-green-700';
        break;
      case 'Rejected':
        badgeClass = 'bg-red-100 text-red-700';
        break;
      case 'Deleted':
        badgeClass = 'bg-gray-200 text-gray-700';
        break;
      default:
        badgeClass = 'bg-gray-100 text-gray-600';
        break;
    }

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeClass}`}>{text}</span>
    );
  };

  const columns = [
    { label: 'Name', key: 'companyName' },
    { label: 'Email', key: 'email' },
    {
      label: 'Status',
      key: 'status',
      render: (value) => renderStatusBadge(value),
    },
  ];

  const actions = [
    {
      icon: (
        <IconButton className="text-primary">
          <Icon name="EyeVisible" className="w-12 h-12" />
        </IconButton>
      ),
      onClick: (row) => handleView(row._id),
      tooltip: 'View',
    },
    onVerify && {
      icon: (
        <IconButton color="success">
          <Icon name="Checkmark" className="w-9 h-9" />
        </IconButton>
      ),
      onClick: (row) => openPopup(row, 'verify'),
      tooltip: 'Verify',
    },
    onVerify && {
      icon: (
        <IconButton color="error">
          <Icon name="Close" className="w-9 h-9" />
        </IconButton>
      ),
      onClick: (row) => openPopup(row, 'reject'),
      tooltip: 'Reject',
    },
    onDelete && {
      icon: (
        <IconButton color="error">
          <Icon name="Delete" className="w-9 h-9" />
        </IconButton>
      ),
      onClick: (row) => openPopup(row, 'delete'),
      tooltip: 'Delete',
    },
  ].filter(Boolean);

  return (
    <>
      <DataTable
        columns={columns}
        data={organisations}
        keyField="_id"
        actions={actions}
        actionsMenu
        page={page}
        itemsPerPage={itemsPerPage}
        totalCount={totalCount}
        onPageChange={onPageChange}
      />

      {openDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-[420px] rounded-lg border border-primary white-bg p-6 shadow-xl animate-scaleIn">
            <h3 className="mb-2 text-center text-lg font-semibold">
              {actionType === 'view' && 'View Organisation'}
              {actionType === 'verify' && 'Verify Organisation'}
              {actionType === 'reject' && 'Reject Organisation'}
              {actionType === 'delete' && 'Delete Organisation'}
            </h3>

            <p className="mb-6 text-center text-base black-text">
              Are you sure you want to{' '}
              <span className="font-medium hover:text-[var(--color-red)] capitalize">
                {actionType}
              </span>{' '}
              this organisation?
            </p>

            <div className="flex justify-center gap-3">
              <Button
                onClick={() => setOpenDialog(false)}
                className="min-w-[100px] rounded-lg border border-gray px-4 py-1.5 text-sm font-medium gray-button transition"
              >
                Cancel
              </Button>

              <Button
                onClick={handleConfirm}
                className={`min-w-[100px] rounded-lg px-4 py-1.5 text-sm font-medium white-text transition ${
                  actionType === 'delete' || actionType === 'reject' ? 'bg-primary' : 'bg-primary'
                }`}
              >
                Confirm
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OrganisationTable;
