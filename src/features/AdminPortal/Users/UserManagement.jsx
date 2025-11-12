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
import {
  IconButton,
  Modal,
  Box,
  Typography,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import EditIcon from '@mui/icons-material/Edit';
import BlockIcon from '@mui/icons-material/Block';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import SecurityIcon from '@mui/icons-material/Security';
import DeleteIcon from '@mui/icons-material/Delete';
import { LuEye } from 'react-icons/lu';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { getFontAwesomeIcon } from '../../../utils/icons';
import AdminUserEditForm from './AdminUserEditForm';
import ConfirmationModal from '../../../components/common/ConfirmationModal';
import toastService from '../../../utils/toastService';
import { getS3url } from '../../../utils/Constant';
const S3Url = getS3url();
const deleteImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/Delete.webp`;
const changeRoleImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/ChangeRolePNG.png`;
const editImg = `https://${S3Url}.s3.ap-south-1.amazonaws.com/Edit.webp`;
const unlockIcon = `https://${S3Url}.s3.ap-south-1.amazonaws.com/BlockPNG(1).png`;
const blockedIcon = `https://${S3Url}.s3.ap-south-1.amazonaws.com/UnblockPNG.png`;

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

const RowActionsMenu = ({ row, onEdit, onBlock, onChangeRole, onDelete }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleOpen = (e) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
  };

  const handleClose = (e) => {
    if (e) e.stopPropagation();
    setAnchorEl(null);
  };

  return (
    <>
      <IconButton aria-label="more actions" onClick={handleOpen}>
        <MoreVertIcon />
      </IconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem
          onClick={(e) => {
            e.stopPropagation();
            onEdit(row.id);
            handleClose(e);
          }}
        >
          <ListItemIcon>
            <img src={editImg} alt="edit" className="w-10 h-10" />
          </ListItemIcon>
          <ListItemText primary="Edit" />
        </MenuItem>

        <MenuItem
          onClick={(e) => {
            e.stopPropagation();
            onBlock(row.id, row.isBlocked);
            handleClose(e);
          }}
        >
          <ListItemIcon>
            {row.isBlocked ? (
              <img src={unlockIcon} alt="Unlocked" className="w-10 h-10" />
            ) : (
              <img src={blockedIcon} alt="Blocked" className="w-10 h-10" />
            )}
          </ListItemIcon>
          <ListItemText primary={row.isBlocked ? 'Unblock' : 'Block'} />
        </MenuItem>

        <MenuItem
          onClick={(e) => {
            e.stopPropagation();
            onChangeRole(row.id, row.role);
            handleClose(e);
          }}
        >
          <ListItemIcon>
            <img src={changeRoleImg} alt="edit" className="w-10 h-10" />
          </ListItemIcon>
          <ListItemText primary="Change Role" />
        </MenuItem>

        <MenuItem
          onClick={(e) => {
            e.stopPropagation();
            onDelete(row.id);
            handleClose(e);
          }}
        >
          <ListItemIcon>
            <img src={deleteImg} alt="delete" className="w-10 h-10" />
          </ListItemIcon>
          <ListItemText primary="Delete" />
        </MenuItem>
      </Menu>
    </>
  );
};

function AdminUserManagement() {
  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);
  const [status, setStatus] = useState(null);
  const [search, setSearchValue] = useState('');
  const [role, setRole] = useState(null);
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const [showEditModal, setShowEditModal] = useState(false);
  const [userToEditId, setUserToEditId] = useState(null);

  const handleEditUser = (userId) => {
    setUserToEditId(userId);
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setUserToEditId(null);
    refetch(); // Refetch users after closing the edit modal to show updated data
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
  const [newRoleSelection, setNewRoleSelection] = useState(''); // State for the selected new role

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
  });

  const userManagementData = userManagement && userManagement.data ? userManagement.data : [];
  const [blockUser] = useBlockUserMutation();
  const [changeUserRole] = useChangeUserRoleMutation();
  const [deleteUser] = useDeleteUserMutation();

  if (isLoading) return <Loading />;

  const handleConfirmAction = async () => {
    setShowConfirmationModal(false);
    try {
      if (modalContent.type === 'changeRole') {
        if (newRoleSelection && newRoleSelection !== actionUserCurrentRole) {
          await changeUserRole({ userId: actionUserId, role: newRoleSelection }).unwrap();
          toastService.success('User role updated successfully!');
        } else if (newRoleSelection === actionUserCurrentRole) {
          toastService.info('Role is already the same.');
        } else {
          toastService.info('Role change cancelled.');
        }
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
    setNewRoleSelection(currentRole); // Initialize with current role
    setModalContent({
      title: 'Change User Role',
      message: `Select a new role for the user (current role: ${currentRole}):`,
      confirmButtonText: 'Change Role',
      confirmButtonClass: 'bg-blue-600 hover:bg-blue-700',
      type: 'changeRole', // Add a type to identify the action
      action: () => {}, // Placeholder, actual action will be in handleConfirmAction
      customContent: (
        <select
          value={newRoleSelection}
          onChange={(e) => setNewRoleSelection(e.target.value)}
          className="w-full p-2 border border-gray-300 rounded-md mb-4"
        >
          {roleOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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

  const columns = [
    { label: 'User Name', field: 'name' },
    { label: 'Email', field: 'email' },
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
      render: (value, row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleBlockUser(row.id, value);
          }}
          className={`px-2 py-0.5 rounded-full text-sm font-semibold underline-offset-4 ${
            value ? 'text-red-600 hover:underline' : 'text-green-600 hover:underline'
          }`}
          title={value ? 'Click to Unblock' : 'Click to Block'}
          aria-label={value ? 'Unblock user' : 'Block user'}
        >
          {value ? 'Blocked' : 'Active'}
        </button>
      ),
    },
    {
      label: 'Actions',
      field: 'action',
      render: (value, row) => (
        <RowActionsMenu
          row={row}
          onEdit={handleEditUser}
          onBlock={handleBlockUser}
          onChangeRole={handleChangeUserRole}
          onDelete={handleDeleteUser}
        />
      ),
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
  ];

  /**
   * Resets all filter selections and re-fetches the user data.
   */
  const handleClearFilters = () => {
    setSearchValue('');
    setRole(null);
    setStatus(null);
    setFromDate(null); // Also clear unused date filters for completeness
    setToDate(null); // Also clear unused date filters for completeness
    setPage(1); // Reset to first page after clearing filters
    refetch();
  };

  const totalCount = userManagement?.totalUsers || 0;

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="User" />

      <div className="lg:grid gap-6 px-2 py-4 md:p-6 h-full w-full ">
        <DataTable
          columns={columns}
          data={userManagementData} // Now directly using the paginated data from backend
          keyField="id"
          filters={filters}
          onResetFilters={handleClearFilters} // Pass the clear filters function
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={userManagement?.totalUsers || 0} // Use totalUsers from backend response
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>

      <Modal
        open={showEditModal}
        onClose={handleCloseEditModal}
        aria-labelledby="user-edit-modal-title"
        aria-describedby="user-edit-modal-description"
      >
        <Box sx={style}>
          <Typography id="user-edit-modal-title" variant="h6" component="h2">
            Edit User
          </Typography>
          <AdminUserEditForm userId={userToEditId} onClose={handleCloseEditModal} />
        </Box>
      </Modal>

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
