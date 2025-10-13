
import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { fas } from '@fortawesome/free-solid-svg-icons';
import OrganisationHeader from '../../../components/OrganisationHeader';
import EmployeeTable from '@/features/AdminPortal/Organisations/EmployeeTable';
import AddEmployeeModal from '@/features/AdminPortal/Organisations/AddEmployeeModal';
import Loading from '@/components/Loading';
import toastService from '@/utils/toastService';
import {
  useGetMyOrganisationQuery,
  useGetOrganisationEmployeesQuery,
  useInviteEmployeeMutation,
  useUpdateOrganisationEmployeeMutation,
  useRemoveOrganisationEmployeeMutation,
} from '@/store/services/organisationApi';

const OrganisationPage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: orgData, isLoading: isLoadingOrganisation } = useGetMyOrganisationQuery();
  const organisation = orgData?.body;
  const organisationId = organisation?._id;

  const { data: employeesData, isLoading: isLoadingEmployees } = useGetOrganisationEmployeesQuery(
    { organisationId },
    { skip: !organisationId },
  );

  const [inviteEmployee, { isLoading: isAddingEmployee }] = useInviteEmployeeMutation();

  const handleAddEmployee = async (formData) => {
    if (!organisationId) return;
    try {
      // The inviteEmployee mutation expects email and role directly
      const result = await inviteEmployee({ organisationId, email: formData.email, role: formData.role }).unwrap();
      toastService.success('Invitation sent successfully!');
      setIsModalOpen(false);
    } catch (error) {
      toastService.error(error.data?.message || 'Failed to send invitation.');
    }
  };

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

  if (isLoadingOrganisation) {
    return <Loading />;
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-100 min-h-screen">
      <OrganisationHeader title="My Organisation" />

      {organisation && (
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">{organisation.companyName}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-700">
            {organisation.email && (
              <div className="flex items-center space-x-2">
                <FontAwesomeIcon icon={fas.faEnvelope} className="text-blue-500" />
                <span>{organisation.email}</span>
              </div>
            )}
            {organisation.contact_no && (
              <div className="flex items-center space-x-2">
                <FontAwesomeIcon icon={fas.faPhone} className="text-green-500" />
                <span>{organisation.contact_no}</span>
              </div>
            )}
            {organisation.status && (
              <div className="flex items-center space-x-2">
                <FontAwesomeIcon icon={fas.faCheckCircle} className="text-emerald-500" />
                <span className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold">
                  {organisation.status}
                </span>
              </div>
            )}
            {organisation.owner && (
              <div className="flex items-center space-x-2">
                <FontAwesomeIcon icon={fas.faUserTie} className="text-indigo-500" />
                <span>
                  Owner: {organisation.owner.name}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Employees</h2>
          <button
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            onClick={() => setIsModalOpen(true)}
          >
            <FontAwesomeIcon icon={fas.faPlus} className="mr-2" />
            Add Employee
          </button>
        </div>
        {isLoadingEmployees ? (
          <Loading />
        ) : (
          <EmployeeTable
            employees={employeesData?.employees}
            onUpdate={handleUpdateEmployee}
            onDelete={handleRemoveEmployee}
          />
        )}
      </div>

      <AddEmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddEmployee}
      />
    </div>
  );
};

export default OrganisationPage;
