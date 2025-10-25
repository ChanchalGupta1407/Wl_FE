import React, { useState } from 'react';
import DataTable from '../../../components/DataTable';
import { IconButton } from '@mui/material';
import { FaEdit, FaTrash, FaCommentDots, FaEnvelopeOpenText } from 'react-icons/fa';
import ConfirmationModal from '../../../components/ConfirmationModal';

const formatRole = (role) => {
  switch (role) {
    case 'employee':
      return 'Employee';
    case 'organisation':
      return 'Organisation';
    case 'org_admin':
      return 'Org Admin';
    default:
      return role;
  }
};

const EmployeeTable = ({ employees, onUpdate, onDelete, onChat, onResendVerification }) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [employeeToDeleteId, setEmployeeToDeleteId] = useState(null);

  const [showUpdateRoleModal, setShowUpdateRoleModal] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState(null);
  const [newRole, setNewRole] = useState('');

  const handleDeleteClick = (employeeId) => {
    setEmployeeToDeleteId(employeeId);
    setShowConfirmModal(true);
  };

  const handleConfirmDelete = () => {
    onDelete(employeeToDeleteId);
    setShowConfirmModal(false);
    setEmployeeToDeleteId(null);
  };

  const handleCancelDelete = () => {
    setShowConfirmModal(false);
    setEmployeeToDeleteId(null);
  };

  const handleEditClick = (employee) => {
    setEmployeeToEdit(employee);
    setNewRole(employee.role);
    setShowUpdateRoleModal(true);
  };

  const handleRoleChange = (e) => {
    setNewRole(e.target.value);
  };

  const handleConfirmUpdateRole = () => {
    onUpdate(employeeToEdit._id, newRole);
    setShowUpdateRoleModal(false);
    setEmployeeToEdit(null);
    setNewRole('');
  };

  const handleCancelUpdateRole = () => {
    setShowUpdateRoleModal(false);
    setEmployeeToEdit(null);
    setNewRole('');
  };

  const columns = [
    { label: 'Name', key: 'name' },
    { label: 'Email', key: 'email' },
    { label: 'Role', key: 'role', render: (role) => formatRole(role) },
    {
      label: 'Verification Status',
      key: 'isVerified',
      render: (isVerified) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            isVerified ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {isVerified ? 'Verified' : 'Unverified'}
        </span>
      ),
    },
    {
      label: 'Last Login',
      key: 'lastLogin',
      render: (lastLogin) => (lastLogin ? new Date(lastLogin).toLocaleString() : 'N/A'),
    },
  ];

  const actions = [
    {
      icon: <FaEdit />,
      onClick: (row) => handleEditClick(row),
      tooltip: 'Update Role',
    },
    {
      icon: <FaTrash />,
      onClick: (row) => handleDeleteClick(row._id),
      tooltip: 'Remove Employee',
    },
    {
      icon: <FaCommentDots />,
      onClick: (row) => onChat(row._id),
      tooltip: 'Chat with Employee',
    },
    {
      icon: <FaEnvelopeOpenText />,
      onClick: (row) => onResendVerification(row._id),
      tooltip: 'Resend Verification Email',
      hide: (row) => row.isVerified, // Hide if already verified
    },
  ];

  return (
    <>
      <DataTable columns={columns} data={employees} keyField="_id" actions={actions} />

      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        text="Are you sure you want to remove this employee? This action cannot be undone."
      />

      {showUpdateRoleModal && employeeToEdit && (
        <div className="fixed z-10 inset-0 overflow-y-auto">
          <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
              &#8203;
            </span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Update Role for {employeeToEdit.name}
                </h3>
                <div className="mt-2">
                  <select
                    name="role"
                    value={newRole}
                    onChange={handleRoleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    required
                  >
                    <option value="">Select Role</option>
                    <option value="employee">Employee</option>
                    <option value="organisation">Organisation</option>
                    <option value="org_admin">Org Admin</option>
                  </select>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleConfirmUpdateRole}
                >
                  Update
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleCancelUpdateRole}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default EmployeeTable;
