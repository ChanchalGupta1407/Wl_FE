import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../../components/DataTable';
import Icon from '../../../components/Icon/Icon';
import Button from '../../../components/common/Button';
import ActionMenu from '../../../components/common/ActionMenu';

const OrganisationTable = ({
  organisations,
  onVerify,
  onDelete,
  onRestore,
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
      case 'restore':
        onRestore(selectedRow._id);
        break;
      default:
        break;
    }

    setOpenDialog(false);
    setSelectedRow(null);
    setActionType(null);
  };

  const renderStatusBadge = (status, row) => {
    if (row.isDeleted) {
      return (
        <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-200 text-gray-700">
          Deleted
        </span>
      );
    }
    const map = {
      Pending: 'bg-yellow-100 text-yellow-700',
      Verified: 'bg-green-100 text-green-700',
      Rejected: 'bg-red-100 text-red-700',
      Deleted: 'bg-gray-200 text-gray-700',
    };

    return (
      <span
        className={`px-3 py-1 rounded-full text-xs font-semibold ${
          map[status] || 'bg-gray-50 text-gray-600'
        }`}
      >
        {status}
      </span>
    );
  };

  const columns = [
    { label: 'Name', key: 'companyName' },
    { label: 'Email', key: 'email' },
    {
      label: 'Status',
      key: 'status',
      render: (value, row) => renderStatusBadge(value, row),
    },
    {
      label: 'Actions',
      key: 'actions',
      render: (_, row) => {
        const actions = [];
        if (!row.isDeleted) {
          actions.push(
            {
              label: 'View',
              icon: <Icon name="EyeVisible" className="w-10 h-10" />,
              onClick: (row) => handleView(row._id),
            },
            {
              label: 'Verify',
              icon: <Icon name="Checkmark" className="w-10 h-10" />,
              onClick: (row) => openPopup(row, 'verify'),
            },
            {
              label: 'Reject',
              icon: <Icon name="Close" className="w-10 h-10" />,
              onClick: (row) => openPopup(row, 'reject'),
            },
            {
              label: 'Delete',
              icon: <Icon name="Delete" className="w-10 h-10" />,
              onClick: (row) => openPopup(row, 'delete'),
            },
          );
        } else {
          actions.push({
            label: 'Restore',
            icon: <Icon name="Refresh" className="w-10 h-10" />,
            onClick: (row) => openPopup(row, 'restore'),
          });
        }
        return <ActionMenu row={row} actions={actions} />;
      },
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        data={organisations}
        keyField="_id"
        page={page}
        itemsPerPage={itemsPerPage}
        totalCount={totalCount}
        onPageChange={onPageChange}
      />

      {openDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6 md:px-0">
          <div className="w-full max-w-[420px] rounded-lg border border-primary bg-white p-6 shadow-xl">
            <h3 className="mb-2 text-center text-lg font-semibold capitalize">
              {actionType} Organisation
            </h3>

            <p className="mb-6 text-center">
              Are you sure you want to {actionType} this organisation?
            </p>

            <div className="flex justify-center gap-3">
              <Button
                className="border px-4 py-1 text-red-500 border-[var(--color-red)]"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </Button>
              <Button className="bg-[#0d9488] px-4 py-1" onClick={handleConfirm}>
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
