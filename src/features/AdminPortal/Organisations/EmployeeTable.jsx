import React, { useState } from 'react';
import DataTable from '../../../components/DataTable';
import { FaEdit, FaTrash, FaCommentDots, FaEnvelopeOpenText } from 'react-icons/fa';
import ConfirmationModal from '../../../components/ConfirmationModal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';
import toastService from '../../../utils/toastService';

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
    if (!newRole) {
      toastService.error('Role is required');
      return;
    }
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
            isVerified ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'
          }`}
        >
          {isVerified ? 'Verified' : 'Unverified'}
        </span>
      ),
    },
    {
      label: 'Last Login',
      key: 'lastLogin',
      render: (lastLogin, row) => {
        const date = lastLogin || row?.createdAt;
        return date ? new Date(date).toLocaleString() : 'N/A';
      },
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
              <div className="absolute inset-0 bg-gray-50 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
              &#8203;
            </span>
            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <h3 className="text-lg leading-6 font-medium ">
                  Update Role for {employeeToEdit.name}
                </h3>
                <div className="mt-2">
                  <Select
                    variant="modern"
                    value={newRole || ''}
                    onValueChange={(val) => setNewRole(val)}
                  >
                    <SelectTrigger
                      className="
        w-full px-3 py-2 text-sm
        border border-gray-100 rounded-md
        focus:ring-1
        focus:ring-[var(--focus-color)]
        focus:border-[var(--focus-color)]
      "
                    >
                      <SelectValue placeholder="Select Role" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="employee">Employee</SelectItem>
                      <SelectItem value="organisation">Organisation</SelectItem>
                      <SelectItem value="org_admin">Org Admin</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Required Validation UI */}
                  {!newRole && <p className="text-xs text-red-500 mt-1">Role is required</p>}
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  disabled={!newRole}
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-[#0d9488] text-base font-medium text-white  sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleConfirmUpdateRole}
                >
                  Update
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-100 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-600 hover:bg-gray-50 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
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
