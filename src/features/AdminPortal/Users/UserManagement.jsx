import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { getBaseurl } from '../../../utils/Constant';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import Icon from '../../../components/Icon/Icon';
import {
  useGetAllUsersQuery,
  useBlockUserMutation,
  useChangeUserRoleMutation,
  useDeleteUserMutation,
  useRestoreUserMutation,
  useGenerateMagicLinkMutation,
} from '@services/adminApi';
import DataTable from '../../../components/DataTable';
import Loading from '../../../components/Loading';


import ConfirmationModal from '../../../components/common/ConfirmationModal';
import toastService from '../../../utils/toastService';

import ChangeRoleForm from './ChangeRoleForm'; // Import the new component
import ActionMenu from '../../../components/common/ActionMenu';
import { useNavigate } from 'react-router-dom';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
  maxHeight: '80vh',
  overflowY: 'auto',
};

function AdminUserManagement() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState('');
  const [role, setRole] = useState(null);
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [onlyDeleted, setOnlyDeleted] = useState(false);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;
  const navigate = useNavigate();
  const token = useSelector((state) => state.auth?.token);

  const handleBulkExport = async () => {
    try {
      toastService.info('Preparing export...');
      const queryParams = new URLSearchParams({
        ...(role && { role }),
        ...(search && { search }),
        ...(status && { status }),
        ...(includeDeleted && { includeDeleted: 'true' }),
        ...(onlyDeleted && { onlyDeleted: 'true' }),
      });
      const url = `${getBaseurl()}/admin/users/export?${queryParams.toString()}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Export failed');

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'users_export.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      toastService.success('Export completed!');
    } catch (error) {
      console.error('Export error:', error);
      toastService.error('Failed to export users');
    }
  };

  const handleViewUser = (user) => {
    navigate(`/admin/users-management/${user.id}`);
  };

  // State for confirmation modal
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [modalContent, setModalContent] = useState({
    title: '',
    message: '',
    confirmButtonText: '',
    confirmButtonClass: '',
    action: () => {},
  });

  const [actionUserId, setActionUserId] = useState(null);
  const [actionUserIsBlocked, setActionUserIsBlocked] = useState(null);
  const [actionUserCurrentRole, setActionUserCurrentRole] = useState(null);
  const [selectedRoleFromForm, setSelectedRoleFromForm] = useState(''); // New state to hold selected role from form

  const {
    data: userManagement,
    isLoading,
    refetch,
  } = useGetAllUsersQuery({
    page,
    limit: itemsPerPage,
    role,
    search,
    status, // Added status filter
    includeDeleted: includeDeleted ? 'true' : 'false',
    onlyDeleted: onlyDeleted ? 'true' : 'false',
  });

  const userManagementData = userManagement && userManagement.data ? userManagement.data : [];
  const [blockUser] = useBlockUserMutation();
  const [changeUserRole] = useChangeUserRoleMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [restoreUser] = useRestoreUserMutation();
  const [generateMagicLink] = useGenerateMagicLinkMutation();

  if (isLoading) return <Loading />;

  const handleMagicLogin = async (userId) => {
    try {
      const result = await generateMagicLink(userId).unwrap();
      if (result?.token) {
        const magicLink = window.location.origin + '/magic-login?token=' + result.token;
        setModalContent({
          title: 'Magic Login Link',
          message: 'You are about to login as this user. This will log you out of your admin account in the target tab.',
          confirmButtonText: 'Open & Login',
          confirmButtonClass: 'bg-[#0d9488] hover:bg-[#0f766e]',
          type: 'magicLogin',
          action: () => {
            window.open(magicLink, '_blank');
          },
          customContent: (
            <div className="mt-4 text-left">
              <p className="text-sm text-gray-600 mb-2">This link expires in 10 minutes. You can copy it to share or use it in another browser.</p>
              <div className="flex items-center gap-2">
                <input type="text" readOnly value={magicLink} className="flex-1 p-2 border border-gray-300 rounded text-sm bg-gray-50 focus:outline-none" />
                <button 
                  type="button"
                  onClick={() => { 
                    navigator.clipboard.writeText(magicLink); 
                    toastService.success("Copied to clipboard!"); 
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-700 font-medium rounded hover:bg-gray-300 transition-colors"
                >
                  Copy
                </button>
              </div>
            </div>
          ),
        });
        setShowConfirmationModal(true);
      } else {
        toastService.error('Failed to get magic link token');
      }
    } catch (error) {
      console.error('Error generating magic link:', error);
      toastService.error(`Error: ${error.data?.message || 'Failed to generate magic link'}`);
    }
  };

  const handleConfirmAction = async () => {
    setShowConfirmationModal(false);
    try {
      if (modalContent.type === 'changeRole') {
        if (selectedRoleFromForm && selectedRoleFromForm !== actionUserCurrentRole) {
          await changeUserRole({ userId: actionUserId, role: selectedRoleFromForm }).unwrap();
          toastService.success('User role updated successfully!');
        } else if (selectedRoleFromForm === actionUserCurrentRole) {
          toastService.info('Role is already the same.');
        } else {
          toastService.info('Role change cancelled.');
        }
      } else if (modalContent.type === 'magicLogin') {
        modalContent.action();
        return; // skip toast and refetch
      } else {
        await modalContent.action();
        toastService.success('Action completed successfully!');
      }
      refetch(); // Refetch users after any action
    } catch (error) {
      console.error('Error performing action:', error);
      toastService.error(`Error: ${error.data?.message || 'Something went wrong.'}`);
    }
  };

  const handleBlockUser = (userId, isBlocked) => {
    setActionUserId(userId);
    setActionUserIsBlocked(isBlocked);
    setModalContent({
      title: isBlocked ? 'Unblock User' : 'Block User',
      message: `Are you sure you want to ${isBlocked ? 'unblock' : 'block'} this user?`,
      confirmButtonText: isBlocked ? 'Unblock' : 'Block',
      confirmButtonClass: isBlocked
        ? 'bg-green-600 hover:bg-green-700'
        : 'bg-red-600 hover:bg-red-700',
      action: async () => {
        await blockUser({ userId, isBlocked: !isBlocked }).unwrap(); // Toggle the blocked status.
      },
    });
    setShowConfirmationModal(true);
  };

  const handleChangeUserRole = (userId, currentRole) => {
    setActionUserId(userId);
    setActionUserCurrentRole(currentRole);
    setSelectedRoleFromForm(currentRole); // Initialize with current role
    setModalContent({
      title: 'Change User Role',
      message: `Select a new role for the user (current role: ${currentRole}):`,
      confirmButtonText: 'Change Role',
      confirmButtonClass: 'bg-[#0d9488]',
      type: 'changeRole', // Add a type to identify the action
      action: () => {}, // Placeholder, actual action will be in handleConfirmAction
      customContent: (
        <ChangeRoleForm
          currentRole={currentRole}
          onRoleChange={setSelectedRoleFromForm} // Callback to update selectedRoleFromForm
        />
      ),
    });
    setShowConfirmationModal(true);
  };

  const handleDeleteUser = (userId) => {
    setActionUserId(userId);
    setModalContent({
      title: 'Delete User',
      message: 'Are you sure you want to delete this user? This action cannot be undone.',
      confirmButtonText: 'Delete',
      confirmButtonClass: 'bg-red-600 hover:bg-red-700',
      action: async () => {
        await deleteUser(userId);
      },
    });
    setShowConfirmationModal(true);
  };

  const handleRestoreUser = (userId) => {
    setActionUserId(userId);
    setModalContent({
      title: 'Restore User',
      message: 'Are you sure you want to restore this user?',
      confirmButtonText: 'Restore',
      confirmButtonClass: 'bg-green-600 hover:bg-green-700',
      action: async () => {
        await restoreUser(userId).unwrap();
      },
    });
    setShowConfirmationModal(true);
  };

  const columns = [
    { label: 'User Name', field: 'name' },
    {
      label: 'Email',
      field: 'email',
      render: (value) => (
        <span className="block max-w-[220px] truncate" title={value}>
          {value}
        </span>
      ),
    },
    {
      label: 'Mobile Number',
      field: 'contact_no',
      render: (value) => (
        <span className="whitespace-nowrap">{value?.trim() ? value : 'N/A'}</span>
      ),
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
          <span className={`px-2 py-1 rounded-full text-sm font-semibold whitespace-nowrap ${badgeStyles}`}>
            {formattedRole}
          </span>
        );
      },
    },
    {
      label: 'Status',
      field: 'isBlocked',
      render: (value, row) => {
        if (row.isDeleted) {
          return <span className="font-bold px-3 text-red-600">Deleted</span>;
        }
        return (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleBlockUser(row.id, value);
            }}
            className={`px-2 py-0.5 rounded-full text-sm font-semibold underline-offset-4 ${
              value ? 'text-red-500 hover:underline' : 'text-green-500 hover:underline'
            }`}
            title={value ? 'Click to Unblock' : 'Click to Block'}
            aria-label={value ? 'Unblock user' : 'Block user'}
          >
            {value ? 'Blocked' : 'Active'}
          </button>
        );
      },
    },
    {
      label: 'Actions',
      field: 'action',
      render: (_, row) => {
        const actions = [];
        if (!row.isDeleted) {
          actions.push(
            {
              label: 'View Details',
              icon: <Icon name="EyeVisible" className="w-10 h-10" />,
              onClick: () => handleViewUser(row),
            },
            {
              label: 'Login as User',
              icon: <Icon name="Incognito" className="w-10 h-10" />,
              onClick: () => handleMagicLogin(row.id),
            },

            {
              label: row.isBlocked ? 'Unblock' : 'Block',
              icon: row.isBlocked ? (
                <Icon name="User" className="w-10 h-10" />
              ) : (
                <Icon name="Lock" className="w-10 h-10" />
              ),
              onClick: () => handleBlockUser(row.id, row.isBlocked),
            },
            {
              label: 'Change Role',
              icon: <Icon name="UserGroup" className="w-10 h-10" />,
              onClick: () => handleChangeUserRole(row.id, row.role),
            },
            {
              label: 'Delete',
              icon: <Icon name="Delete" className="w-10 h-10" />,
              onClick: () => handleDeleteUser(row.id),
            },
          );
        } else {
          actions.push({
            label: 'Restore',
            icon: <Icon name="Refresh" className="w-10 h-10" />,
            onClick: () => handleRestoreUser(row.id),
          });
        }
        return <ActionMenu row={row} actions={actions} />;
      },
    },
  ];

  // Predefined options for the user role filter and role change dropdown.
  // The 'admin' role is intentionally excluded from this list for security reasons,
  // preventing accidental or unauthorized role changes to or from 'admin' via this UI.
  const roleOptions = [
    { value: 'professional', label: 'Professional' }, // Corrected label from 'User' to 'Professional'
    { value: 'entity_manager', label: 'Entity Manager' },
    { value: 'referral_partner', label: 'Referral Partner' },
    { value: 'organisation', label: 'Organisation' }, // Added missing role
    { value: 'employee', label: 'Employee' }, // Added missing role
  ];

  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'blocked', label: 'Blocked' },
  ];

  const setRoleAndReset = (v) => {
    setRole(v);
    setPage(1);
  };
  const setStatusAndReset = (v) => {
    setStatus(v);
    setPage(1);
  };
  const setSearchAndReset = (v) => {
    setSearchValue(v);
    setPage(1);
  };

  const filters = [
    {
      type: 'text',
      value: search,
      onChange: setSearchAndReset,
      placeholder: 'Search Name or Email',
    },
    {
      type: 'select',
      value: role,
      onChange: setRoleAndReset,
      placeholder: 'Filter By Role',
      options: roleOptions,
    },
    {
      type: 'select',
      value: status,
      onChange: setStatusAndReset,
      placeholder: 'Filter By Status',
      options: statusOptions,
    },
    {
      type: 'checkbox',
      label: 'Include Deleted',
      value: includeDeleted,
      onChange: (val) => {
        setIncludeDeleted(val);
        if (!val) setOnlyDeleted(false);
      },
    },
    {
      type: 'checkbox',
      label: 'Only Deleted',
      value: onlyDeleted,
      onChange: (val) => {
        setOnlyDeleted(val);
        if (val) setIncludeDeleted(true);
      },
    },
  ];

  /**
   * Resets all filter selections and re-fetches the user data.
   */
  const hasActiveFilters =
    search.trim() !== '' ||
    Boolean(role) ||
    Boolean(status) ||
    includeDeleted ||
    onlyDeleted;

  const handleClearFilters = () => {
    setSearchValue('');
    setRole(null);
    setStatus(null);
    setFromDate(null); // Also clear unused date filters for completeness
    setToDate(null); // Also clear unused date filters for completeness
    setIncludeDeleted(false);
    setOnlyDeleted(false);
    setPage(1); // Reset to first page after clearing filters
    // No explicit refetch needed; RTK Query will update automatically when state changes.
  };

  return (
    <div className="w-full h-full relative">
      <AdminPortalHeader title="Users" />
      <div className="lg:grid gap-6 px-2 py-4 pb-24 md:p-6 md:pb-6 relative">
        <div className="mb-4 flex justify-end w-full">
          <button
            onClick={handleBulkExport}
            className="flex items-center justify-center w-full md:w-auto gap-2 px-4 py-2 bg-[#0d9488] text-white rounded hover:bg-[#0d9488] transition-colors text-sm font-medium"
          >
            {/* <Icon name="Download" className="w-4 h-4" /> */}
            Bulk Export All Users
          </button>
        </div>
        <DataTable
          columns={columns}
          data={userManagementData} // Now directly using the paginated data from backend
          keyField="id"
          filters={filters}
          onResetFilters={hasActiveFilters ? handleClearFilters : undefined}
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={userManagement?.totalUsers || 0} // Use totalUsers from backend response
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>


      {showConfirmationModal && (
        <ConfirmationModal
          isOpen={showConfirmationModal}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={handleConfirmAction}
          title={modalContent.title}
          message={modalContent.message}
          confirmButtonText={modalContent.confirmButtonText}
          confirmButtonClass={modalContent.confirmButtonClass}
        >
          {modalContent.customContent}
        </ConfirmationModal>
      )}
    </div>
  );
}

export default AdminUserManagement;
