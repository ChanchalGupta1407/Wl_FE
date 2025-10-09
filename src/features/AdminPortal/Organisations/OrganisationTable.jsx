import React from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from '../../../components/DataTable';
import { IconButton } from '@mui/material';
import { FaEye, FaCheck, FaTimes, FaTrash } from 'react-icons/fa'; // Assuming these icons are available

const OrganisationTable = ({ organisations, onVerify, onDelete }) => {
  const navigate = useNavigate();

  const handleView = (organisationId) => {
    navigate(`/admin/organisations/${organisationId}`);
  };

  const columns = [
    { label: 'Name', key: 'companyName' },
    { label: 'Email', key: 'email' },
    { label: 'Status', key: 'status' },
  ];

  const actions = [
    {
      icon: (
        <IconButton color="primary">
          <FaEye />
        </IconButton>
      ),
      onClick: (row) => handleView(row._id),
      tooltip: 'View Organisation',
    },
    onVerify && {
      icon: (
        <IconButton color="success">
          <FaCheck />
        </IconButton>
      ),
      onClick: (row) => onVerify(row._id, 'Verified'),
      tooltip: 'Approve Organisation',
    },
    onVerify && {
      icon: (
        <IconButton color="error">
          <FaTimes />
        </IconButton>
      ),
      onClick: (row) => onVerify(row._id, 'Rejected'),
      tooltip: 'Reject Organisation',
    },
    onDelete && {
      icon: (
        <IconButton color="error">
          <FaTrash />
        </IconButton>
      ),
      onClick: (row) => onDelete(row._id),
      tooltip: 'Delete Organisation',
    },
  ].filter(Boolean); // Filter out null/undefined actions if onVerify or onDelete are not provided

  return <DataTable columns={columns} data={organisations} keyField="_id" actions={actions} />;
};

export default OrganisationTable;
