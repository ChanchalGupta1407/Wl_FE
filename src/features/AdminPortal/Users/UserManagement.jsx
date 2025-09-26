import React, { useState } from 'react';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import {
  useGetAllUsersQuery,
  useBlockUserMutation,
  useChangeUserRoleMutation,
  useDeleteUserMutation,
} from '@services/adminApi';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';
import { IconButton } from '@mui/material';
import { LuEye } from 'react-icons/lu';
// import { useNavigate } from "react-router-dom";

function AdminUserManagement() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState('');
  // const navigate = useNavigate();
  const [role, setRole] = useState(null);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const { data: userManagement, isLoading } = useGetAllUsersQuery({
    page,
    limit: itemsPerPage,
    role,
    search,
  });

  const userManagementData = userManagement && userManagement.data ? userManagement.data : [];
  const paginatedData = userManagementData.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  const [blockUser] = useBlockUserMutation();
  const [changeUserRole] = useChangeUserRoleMutation();
  const [deleteUser] = useDeleteUserMutation();

  if (isLoading) return <Loading />;

  const handleBlockUser = async (userId, isBlocked) => {
    if (window.confirm(`Are you sure you want to ${isBlocked ? 'unblock' : 'block'} this user?`)) {
      await blockUser({ userId, isBlocked: !isBlocked });
    }
  };

  const handleChangeUserRole = async (userId, currentRole) => {
    const newRole = prompt(
      'Enter new role (e.g., entity_manager, referral_partner, user):',
      currentRole,
    );
    if (newRole && newRole !== currentRole) {
      await changeUserRole({ userId, role: newRole });
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      await deleteUser(userId);
    }
  };

  const columns = [
    {
      label: 'User Name',
      field: 'name',
    },
    {
      label: 'Email',
      field: 'email',
    },
    {
      label: 'Referred By',
      field: 'referredBy',
      render: (value) => (value ? value.name : 'N/A'),
    },
    {
      label: 'Role',
      field: 'role',
      render: (value) => {
        const formattedRole = value
          .replace(/_/g, ' ')
          .toLowerCase()
          .replace(/(^\w|\s\w)/g, (m) => m.toUpperCase());

        const badgeStyles =
          value === 'entity_manager'
            ? 'bg-orange-100 text-orange-600'
            : value === 'referral_partner'
              ? 'bg-green-100 text-green-600'
              : 'bg-gray-100 text-gray-600';
        return (
          <span className={`px-0 py-1 rounded-full text-sm font-semibold ${badgeStyles}`}>
            {formattedRole}
          </span>
        );
      },
    },
    {
      label: 'Status',
      field: 'isBlocked',
      render: (value) => (
        <span className={`${value ? 'text-red-500' : 'text-green-500'}`}>
          {value ? 'Blocked' : 'Active'}
        </span>
      ),
    },
    {
      label: 'Actions',
      field: 'action',
      render: (value, row) => (
        <div>
          <button onClick={() => handleBlockUser(row.id, row.isBlocked)}>
            {row.isBlocked ? 'Unblock' : 'Block'}
          </button>
          <button onClick={() => handleChangeUserRole(row.id, row.role)}>Change Role</button>
          <button onClick={() => handleDeleteUser(row.id)}>Delete</button>
        </div>
      ),
    },
  ];

  const roleOptions = [
    { value: 'user', label: 'User' },
    { value: 'entity_manager', label: 'Entity Manager' },
    { value: 'referral_partner', label: 'Referral Partner' },
  ];

  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'blocked', label: 'Blocked' },
  ];

  const filters = [
    {
      type: 'text',
      value: search,
      onChange: setSearchValue,
      placeholder: 'Search Name or Email',
    },
    {
      type: 'select',
      value: role,
      onChange: setRole,
      placeholder: 'Filter By Role',
      options: roleOptions,
    },
    {
      type: 'select',
      value: status,
      onChange: setStatus,
      placeholder: 'Filter By Status',
      options: statusOptions,
    },
  ];

  const handleApply = () => {
    refetch();
  };

  const totalCount = userManagement?.totalUsers || 0;

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="User Management" />
      <div className="lg:grid gap-6 px-2 py-4 md:p-6 h-full w-full ">
        <DataTable
          columns={columns}
          data={userManagementData}
          keyField="id"
          filters={filters}
          onApplyFilters={handleApply}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={totalCount}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>
    </div>
  );
}

export default AdminUserManagement;
