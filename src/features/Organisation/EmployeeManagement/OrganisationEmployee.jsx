import { useState, useEffect, useCallback } from 'react';
import OrganisationHeader from '../../../components/OrganisationHeader';
import { ChevronLeft, ChevronRight, Plus, UploadCloud } from 'lucide-react';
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
      await updateEmployee({ organisationId, employeeId, role }).unwrap();
      toastService.success('Employee role updated!');
    } catch (error) {
      toastService.error(error.data?.message || 'Failed to update employee role.');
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
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto justify-end">
              <button
                onClick={() => navigate('/organisation/employee/add')}
                className="text-sm lg:text-base bg-teal-600 hover:bg-teal-700 text-white lg:font-medium rounded-lg px-6 py-2 flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                Add Employee
                <Plus size={22} />
              </button>
              <button className="text-sm lg:text-base border border-teal-600 hover:bg-gray-100 rounded px-6 py-2 text-teal-600 flex items-center gap-2 lg:font-medium w-full sm:w-auto justify-center">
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
                    <td className="px-4 py-3 whitespace-nowrap text-left">{employe.workLocation}</td>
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
                            <button
                              onClick={() => {
                                handleStartChat(employe._id);
                                setSelectedEmployee(null); // Close menu after action
                              }}
                              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            >
                              <FontAwesomeIcon icon={fas.faComment} className="mr-2" />
                              Chat
                            </button>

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
                                handleRemoveEmployee(employe._id);
                                setSelectedEmployee(null); // Close menu after action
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
        {showPopup && (
          <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-teal-600 shadow-sm p-5 md:p-8 lg:p-8 w-11/12 max-w-sm lg:max-w-md text-center">
              <h2 className="lg:text-lg font-medium mb-4">
                Are you sure want to Change your Mind?
              </h2>
              <div className="flex justify-center gap-4">
                <button
                  onClick={() => {
                    if (selectedEmployee) {
                      selectedEmployee.isBlocked = !selectedEmployee.isBlocked;
                    }
                    setShowPopup(false);
                  }}
                  className="px-6 py-1 text-red-600 rounded-md border border-gray-300"
                >
                  No
                </button>
                <button
                  onClick={() => setShowPopup(false)}
                  className="px-6 py-1 border border-gray-300 rounded-md bg-teal-600 text-white hover:bg-teal-700"
                >
                  Yes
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
