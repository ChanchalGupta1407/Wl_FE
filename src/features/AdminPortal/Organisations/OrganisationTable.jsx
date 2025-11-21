import React from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../../components/DataTable';
import { IconButton } from '@mui/material';
import Icon from '../../../components/Icon/Icon';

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

  const handleView = (organisationId) => {
    navigate(`/admin/organisations/${organisationId}`);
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
            </IconButton>      ),
      onClick: (row) => handleView(row._id),
      tooltip: 'View Organisation',
    },
    onVerify && {
      icon: (
            <IconButton color="success">
              <Icon name="Checkmark" className="w-12 h-12" />
            </IconButton>      ),
      onClick: (row) => onVerify(row._id, 'Verified'),
      tooltip: 'Verify Organisation',
    },
    onVerify && {
      icon: (
            <IconButton color="error">
              <Icon name="Close" className="w-12 h-12" />
            </IconButton>      ),
      onClick: (row) => onVerify(row._id, 'Rejected'),
      tooltip: 'Reject Organisation',
    },
    onDelete && {
      icon: (
            <IconButton color="error">
              <Icon name="Delete" className="w-12 h-12" />
            </IconButton>      ),
      onClick: (row) => onDelete(row._id),
      tooltip: 'Delete Organisation',
    },
  ].filter(Boolean);

  return (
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
  );
};

export default OrganisationTable;
