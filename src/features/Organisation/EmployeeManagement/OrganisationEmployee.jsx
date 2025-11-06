import { useState, useEffect, useCallback, useRef } from 'react';
import OrganisationHeader from '../../../components/OrganisationHeader';
import { ChevronLeft, ChevronRight, Plus, UploadCloud, X } from 'lucide-react';
import { RiCoinsLine } from 'react-icons/ri';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { useCreateConversationMutation } from '../../../store/services/api';
import {
  useGetOrganisationEmployeesQuery,
  useUpdateOrganisationEmployeeMutation,
  useRemoveOrganisationEmployeeMutation,
  useResendEmployeeVerificationMutation,
  useUpdateEmployeeBlockStatusMutation,
} from '../../../store/services/organisationApi';

import { useDispatch, useSelector } from 'react-redux';
import { setActiveConversation, setWidgetOpen } from '../../../store/slices/chatSlice';
import toastService from '@/utils/toastService';
import { debounce } from '@/utils/helperFunctions';

const OrganisationEmployee = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editFormData, setEditFormData] = useState(null);
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [page, setPage] = useState(1);
  const itemsPerPage = 20;
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const organisationId = user?.organisation_id; // Assuming organisationId is in the user object
  const {
    data: employeesData,
    isLoading,
    isError,
  } = useGetOrganisationEmployeesQuery(
    { organisationId, page, limit: itemsPerPage, search: searchTerm, status: statusFilter },
    { skip: !organisationId },
  );

  const employeeData = employeesData?.employees || [];

  // Frontend filtering and pagination removed, now handled by backend

  const totalPages = employeesData?.totalPages || 1;
  const totalCount = employeesData?.totalCount || 0;
  const [createConversation] = useCreateConversationMutation();
  const [updateEmployee] = useUpdateOrganisationEmployeeMutation();
  const [removeEmployee] = useRemoveOrganisationEmployeeMutation();
  const [resendVerification] = useResendEmployeeVerificationMutation();
  const [updateBlockStatus] = useUpdateEmployeeBlockStatusMutation();
  const Search = useCallback(
    debounce((q) => {
      setSearchTerm(q);
    }, 1000),
    [],
  );

  useEffect(() => {
    Search(searchInput);
  }, [searchInput, Search]);

  const handleUpdateEmployee = async (employeeId, role) => {
    if (!organisationId) return;
    try {
      await updateEmployee({ organisationId, employeeId, body: { role } }).unwrap();
      toastService.success('Employee role updated!');
    } catch (error) {
      toastService.error(error.data?.message || 'Failed to update employee role.');
    }
  };

  const handleToggleBlockStatus = async (employee) => {
    if (!organisationId) return;
    try {
      await updateBlockStatus({
        organisationId,
        employeeId: employee._id,
        isBlocked: !employee.isBlocked,
      }).unwrap();
      toastService.success(
        `Employee ${!employee.isBlocked ? 'blocked' : 'unblocked'} successfully!`,
      );
      setShowPopup(false);
    } catch (error) {
      toastService.error(error.data?.message || 'Failed to update employee status.');
    }
  };
  const handleRemoveEmployee = async (employeeId) => {
    if (!organisationId) return;
    try {
      await removeEmployee({ organisationId, employeeId }).unwrap();
      toastService.success('Employee removed successfully!');
    } catch (error) {
      toastService.error(error.data?.message || 'Failed to remove employee.');
    }
  };

  const handleResendVerification = async (employeeId) => {
    if (!organisationId) return;
    try {
      await resendVerification({ organisationId, employeeId }).unwrap();
      toastService.success('Verification email resent successfully!');
    } catch (error) {
      toastService.error(error.data?.message || 'Failed to resend verification email.');
    }
  };

  const handleStartChat = async (employeeId) => {
    try {
      const response = await createConversation({
        participantIds: [employeeId],
        type: 'individual',
      }).unwrap();
      dispatch(setActiveConversation(response.body._id));
      dispatch(setWidgetOpen(true));
    } catch (err) {
      console.error('Failed to create conversation:', err);
      // Optionally show a toast error
      toastService.error(err.data?.message || 'Failed to start chat.');
    }
  };
  // Edit Employee
  const handleEditClick = (employee) => {
    setEditFormData({
      _id: employee._id,
      name: employee.name || '',
      contact_no: employee.contact_no || '',
      designation: employee.designation || '',
      workLocation:
        employee.workLocation && typeof employee.workLocation === 'object'
          ? employee.workLocation.name || employee.workLocation.city || ''
          : employee.workLocation || '',
      dob: employee.dob ? new Date(employee.dob).toISOString().slice(0, 10) : '',
      monthlyCreditPoints: employee.monthlyCreditPoints ?? 0,
      isBlocked: !!employee.isBlocked,
    });
    setShowEditModal(true);
    setSelectedEmployee(null);
  };

  // Edit form field change
  const handleEditFormChange = (field, value) => {
    setEditFormData((prev) => ({ ...prev, [field]: value }));
  };

  // Save edited employee
  const handleSaveEdit = async () => {
    if (!organisationId || !editFormData?._id) return;
    const {
      _id,
      name,
      contact_no,
      designation,
      workLocation,
      dob,
      monthlyCreditPoints,
      isBlocked,
    } = editFormData;

    const body = {
      name,
      contact_no,
      designation,
      workLocation,
      dob: dob || null,
      monthlyCreditPoints: Number.isFinite(Number(monthlyCreditPoints))
        ? Number(monthlyCreditPoints)
        : 0,
      isBlocked,
    };

    try {
      await updateEmployee({ organisationId, employeeId: _id, body }).unwrap();
      toastService.success('Employee updated successfully!');
      setShowEditModal(false);
      setEditFormData(null);
    } catch (error) {
      toastService.error(error.data?.message || 'Failed to update employee.');
    }
  };

  const fileInputRef = useRef(null);

  if (isLoading) {
    return <div>Loading employees...</div>;
  }

  if (isError) {
    return <div>Error loading employees.</div>;
  }

  return (
    <>
      <OrganisationHeader title="Employee Management" />
      <div className="p-3 md:p-4 mx-auto mt-0">
        <div className="py-2 px-3 border rounded-lg bg-white">
          <div className="mt-0 flex flex-col lg:flex-row gap-3 justify-between items-center">
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative w-full md:w-80 lg:w-72 xl:w-96">
                <span className="absolute inset-y-0 right-3 flex items-center text-gray-400">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M21 21l-4.35-4.35M10 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"
                    />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Search by Name or ID"
                  className="text-sm border border-gray-300 rounded-lg pl-3 pr-3 py-2 w-full"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                />
              </div>
              <div className="relative w-full md:w-64 xl:w-72">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none border border-gray-300 rounded-lg px-3 py-2 text-sm w-full pr-10"
                >
                  <option value="">Filter by Status</option>
                  <option value="Active">Active</option>
                  <option value="Blocked">Blocked</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                  <svg
                    className="w-4 h-4 text-gray-500 transform -translate-x-2"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              {/* Reset Button */}
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchTerm('');
                  setStatusFilter('');
                }}
                className="text-sm border border-gray-300 rounded-lg px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white hover:bg-gray-100 text-gray-700"
              >
                Reset
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => navigate('/organisation/employee/add')}
                className="text-sm lg:text-base bg-teal-600 hover:bg-teal-700 text-white lg:font-medium rounded-lg px-6 py-2 flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                Add Employee
                <Plus size={22} />
              </button>
              {/* Hidden file input for upload */}
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={() => {
                  /* handle file upload here if needed */
                }}
              />
              <button
                className="text-sm lg:text-base border border-teal-600 hover:bg-gray-100 rounded px-6 py-2 text-teal-600 flex items-center gap-2 lg:font-medium w-full sm:w-auto justify-center"
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
                type="button"
              >
                Upload
                <UploadCloud size={22} />
              </button>
            </div>
          </div>
        </div>
        <div className="mt-8 overflow-x-auto rounded-md border border-gray-300">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-100 text-nowrap">
              <tr>
                <th className="px-4 py-2 text-left">Employee Name</th>
                <th className="px-4 py-2 text-left">Employee ID</th>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Mobile Number</th>
                <th className="px-4 py-2 text-left">Designation</th>
                <th className="px-4 py-2 text-left">Work Location</th>
                <th className="px-4 py-2 text-left">Date of Birth</th>

                <th className="px-4 py-2 text-left">Monthly Credits</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Created At</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {employeeData.map((employe, index) => (
                <tr key={index} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap text-left">{employe.name}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-left">{employe.employeeId}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-left">{employe.email}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-left">{employe.contact_no}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-left">{employe.designation}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-left">
                    {(() => {
                      const workLocation = employe.workLocation;
                      if (!workLocation) return 'N/A';
                      if (typeof workLocation === 'object') {
                        return (
                          workLocation.name ||
                          workLocation.city ||
                          workLocation.addressLine1 ||
                          workLocation.code ||
                          workLocation._id ||
                          'N/A'
                        );
                      }
                      return workLocation;
                    })()}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-left">
                    {employe.dob ? new Date(employe.dob).toLocaleDateString() : 'N/A'}
                  </td>

                  <td className="px-4 py-3 text-teal-500 font-medium text-left whitespace-nowrap">
                    <RiCoinsLine size={16} className="text-teal-600 inline-block mr-1" />
                    {(employe.monthlyCreditPoints || 0).toString().padStart(3, '0')}
                  </td>
                  <td className="px-4 py-3 text-left">
                    <button
                      onClick={() => {
                        setSelectedEmployee(employe);
                        setShowPopup(true);
                      }}
                      className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap ${
                        !employe.isBlocked
                          ? 'bg-green-100 text-green-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {!employe.isBlocked ? 'Active' : 'Blocked'}
                    </button>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-left">
                    {employe.createdAt ? new Date(employe.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-left relative">
                    <button
                      onClick={() => setSelectedEmployee(employe)}
                      className="text-gray-600 hover:text-gray-900 focus:outline-none"
                      title="More Actions"
                    >
                      <FontAwesomeIcon icon={fas.faEllipsisV} />
                    </button>

                    {selectedEmployee?._id === employe._id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10">
                        <div className="py-1">
                          {/* Edit Employee */}
                          <button
                            onClick={() => handleEditClick(employe)}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <FontAwesomeIcon icon={fas.faEdit} className="mr-2" />
                            Edit Details
                          </button>

                          {/* Update Role */}
                          <div className="block px-4 py-2 text-sm text-gray-700">
                            <label htmlFor={`role-select-${employe._id}`} className="sr-only">
                              Update Role
                            </label>
                            <select
                              id={`role-select-${employe._id}`}
                              value={employe.role}
                              onChange={(e) => {
                                handleUpdateEmployee(employe._id, e.target.value);
                                setSelectedEmployee(null); // Close menu after action
                              }}
                              className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                            >
                              <option value="employee">Employee</option>
                              <option value="manager">Manager</option>
                            </select>
                          </div>

                          {/* Chat */}
                          {/* <button
                            onClick={() => {
                              handleStartChat(employe._id);
                                setSelectedEmployee(null); // Close menu after action
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <FontAwesomeIcon icon={fas.faComment} className="mr-2" />
                            Chat
                          </button> */}

                          {/* Resend Verification */}
                          <button
                            onClick={() => {
                              handleResendVerification(employe._id);
                              setSelectedEmployee(null); // Close menu after action
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <FontAwesomeIcon icon={fas.faEnvelope} className="mr-2" />
                            Resend Verification
                          </button>

                          {/* Remove */}
                          <button
                            onClick={() => {
                              setSelectedEmployee(employe);
                              setShowRemoveConfirm(true);
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm text-red-700 hover:bg-red-100"
                          >
                            <FontAwesomeIcon icon={fas.faTrash} className="mr-2" />
                            Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Block/Unblock Confirmation Popup */}
        {showPopup && selectedEmployee && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-transparent backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-teal-600 shadow-sm p-5 md:p-8 lg:p-8 w-11/12 max-w-sm lg:max-w-md text-center">
              <h2 className="lg:text-lg font-medium mb-4">
                Are you sure you want to {selectedEmployee.isBlocked ? 'unblock' : 'block'} this
                employee?
              </h2>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setShowPopup(false)}
                  className="px-6 py-2 text-gray-600 rounded-md border border-gray-300 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleToggleBlockStatus(selectedEmployee)}
                  className="px-6 py-2 border border-gray-300 rounded-md bg-teal-600 text-white hover:bg-teal-700"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Remove Employee Confirmation Popup */}
        {showRemoveConfirm && selectedEmployee && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-transparent backdrop-blur-sm">
            <div className="bg-white rounded-lg shadow-red-600 shadow-sm p-5 md:p-8 lg:p-8 w-11/12 max-w-sm lg:max-w-md text-center">
              <h2 className="lg:text-lg font-medium mb-4">
                Are you sure you want to remove this employee?
              </h2>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setShowRemoveConfirm(false)}
                  className="px-6 py-2 text-gray-600 rounded-md border border-gray-300 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    await handleRemoveEmployee(selectedEmployee._id);
                    setShowRemoveConfirm(false);
                    setSelectedEmployee(null);
                  }}
                  className="px-6 py-2 border border-gray-300 rounded-md bg-red-600 text-white hover:bg-red-700"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Employee Modal */}
        {showEditModal && editFormData && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-transparent backdrop-blur-sm p-4">
            <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Edit Employee Details</h2>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditFormData(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Employee Name
                  </label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) => handleEditFormChange('name', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    value={editFormData.contact_no}
                    onChange={(e) => handleEditFormChange('contact_no', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Designation
                  </label>
                  <input
                    type="text"
                    value={editFormData.designation}
                    onChange={(e) => handleEditFormChange('designation', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Work Location
                  </label>
                  <input
                    type="text"
                    value={editFormData.workLocation}
                    onChange={(e) => handleEditFormChange('workLocation', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    value={editFormData.dob}
                    onChange={(e) => handleEditFormChange('dob', e.target.value)}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Monthly Credit Points
                  </label>
                  <input
                    type="number"
                    value={editFormData.monthlyCreditPoints}
                    onChange={(e) =>
                      handleEditFormChange('monthlyCreditPoints', parseInt(e.target.value) || 0)
                    }
                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-teal-500 focus:border-teal-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditFormData(null);
                  }}
                  className="px-6 py-2 text-gray-600 rounded-md border border-gray-300 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  className="px-6 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="flex justify-center mt-4 gap-2">
          <button
            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
            className="border rounded w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200"
          >
            <ChevronLeft size={16} />
          </button>
          {[...Array(totalPages)].map((_, n) => (
            <button
              key={n + 1}
              onClick={() => setPage(n + 1)}
              className={`w-8 h-8 rounded text-sm ${
                page === n + 1
                  ? 'bg-teal-600 text-white'
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {n + 1}
            </button>
          ))}
          <button
            onClick={() => setPage((prev) => (prev < totalPages ? prev + 1 : prev))}
            className="border rounded w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </>
  );
};
export default OrganisationEmployee;
