import React, { useState } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import {
  useGetEntityQuery,
  useApproveRejectEntityMutation,
  useDeleteEntityMutation,
} from '@services/adminApi';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';
import { IconButton } from '@mui/material';
import { LuEye } from 'react-icons/lu';
import { useNavigate } from 'react-router-dom';

function AdminPortalEntity() {
  const navigate = useNavigate();
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState('');
  const [page, setPage] = useState(1);

  const [approveRejectEntity] = useApproveRejectEntityMutation();
  const [deleteEntity] = useDeleteEntityMutation();

  const itemsPerPage = 10;

  const { data: entityData, isLoading } = useGetEntityQuery({
    page,
    limit: itemsPerPage,
    fromDate,
    toDate,
    entity_name: search,
    status,
  });

  const entityStatusData = entityData?.data || [];
  const totalCount = entityData?.pagination?.total || 0;

  if (isLoading) return <Loading />;

  const handleApproveReject = async (entityId, status) => {
    const newStatus = prompt('Enter new status (Approved, Rejected, Pending):', status);
    if (newStatus && ['Approved', 'Rejected', 'Pending'].includes(newStatus)) {
      await approveRejectEntity({ entityId, status: newStatus });
    }
  };

  const handleDeleteEntity = async (entityId) => {
    if (window.confirm('Are you sure you want to delete this entity?')) {
      await deleteEntity(entityId);
    }
  };

  const columns = [
    { label: 'Entity Name', field: 'name' },
    { label: 'Email', field: 'email' },
    { label: 'Contact NO.', field: 'contact_no' },
    { label: 'Location', field: 'address' },
    {
      label: 'Status',
      field: 'status',
      render: (status) => (
        <span className={`font-bold ${status === 'Approved' ? 'text-green-600' : 'text-red-600'}`}>
          {status}
        </span>
      ),
    },
    {
      label: 'Actions',
      field: 'action',
      render: (value, row) => (
        <div>
          <button onClick={() => handleApproveReject(row._id, row.status)}>Change Status</button>
          <button onClick={() => handleDeleteEntity(row._id)}>Delete</button>
        </div>
      ),
    },
  ];

  const statusOptions = [
    { value: 'Approved', label: 'Approved' },
    { value: 'Rejected', label: 'Rejected' },
    { value: 'Pending', label: 'Pending' },
  ];

  const filters = [
    {
      type: 'date',
      value: fromDate,
      onChange: setFromDate,
      placeholder: 'From',
    },
    {
      type: 'date',
      value: toDate,
      onChange: setToDate,
      placeholder: 'To',
    },
    {
      type: 'select',
      value: status,
      onChange: setStatus,
      placeholder: 'Filter by Status',
      options: statusOptions,
    },
    {
      type: 'text',
      value: search,
      onChange: setSearchValue,
      placeholder: 'Search by Name',
    },
  ];

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Entity Management" />
      <div className="lg:grid gap-6 px-2 py-4 md:p-6">
        <DataTable
          columns={columns}
          data={entityStatusData.data}
          keyField="id"
          filters={filters}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={totalCount}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}

export default AdminPortalEntity;
