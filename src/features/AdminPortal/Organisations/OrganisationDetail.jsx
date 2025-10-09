import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmployeeTable from './EmployeeTable';
import AddEmployeeModal from './AddEmployeeModal';
import {
  useGetOrganisationByIdQuery,
  useGetOrganisationEmployeesQuery,
  useUpdateOrganisationEmployeeMutation,
  useRemoveOrganisationEmployeeMutation,
  useAdminAddEmployeeToOrganisationMutation,
} from '@/store/services/organisationApi';
import { fas } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AdminPortalHeader from '@/components/AdminPortalHeader';

const OrganisationDetail = () => {
  const { organisationId } = useParams();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: organisationData, isLoading: isLoadingOrganisation } =
    useGetOrganisationByIdQuery(organisationId);
  const { data: employeesData, isLoading: isLoadingEmployees } = useGetOrganisationEmployeesQuery({
    organisationId,
  });

  const [updateOrganisationEmployee] = useUpdateOrganisationEmployeeMutation();
  const [removeOrganisationEmployee] = useRemoveOrganisationEmployeeMutation();
  const [adminAddEmployeeToOrganisation] = useAdminAddEmployeeToOrganisationMutation();

  const handleUpdateEmployee = (employeeId, role) => {
    if (role) {
      updateOrganisationEmployee({ organisationId, employeeId, role });
    }
  };

  const handleRemoveEmployee = (employeeId) => {
    removeOrganisationEmployee({ organisationId, employeeId });
  };

  const handleAddEmployee = (formData) => {
    adminAddEmployeeToOrganisation({ ...formData, organisationId });
    setIsModalOpen(false);
  };

  if (isLoadingOrganisation || isLoadingEmployees) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-lg font-semibold">Loading Organisation Details...</div>
      </div>
    );
  }

  if (!organisationData?.body) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-lg font-semibold">Organisation not found or data unavailable.</div>
      </div>
    );
  }

  const organisation = organisationData.body;

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-gray-100 min-h-screen">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Organisation Details</h1>
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-color hover:underline text-sm sm:text-lg font-bold"
      >
        &larr; Back
      </button>
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">{organisation.companyName}</h1>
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
              <FontAwesomeIcon icon={fas.faInfoCircle} className="text-purple-500" />
              <span>Status: {organisation.status}</span>
            </div>
          )}
          {organisation.owner && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faUser} className="text-indigo-500" />
              <span>
                Owner: {organisation.owner.name} ({organisation.owner.email})
              </span>
            </div>
          )}
          {organisation.companyType && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faBuilding} className="text-orange-500" />
              <span>Company Type: {organisation.companyType}</span>
            </div>
          )}
          {organisation.gstNumber && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faCheckCircle} className="text-teal-500" />
              <span>GST Number: {organisation.gstNumber}</span>
            </div>
          )}
          {organisation.website && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faGlobe} className="text-red-500" />
              <a
                href={organisation.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                {organisation.website}
              </a>
            </div>
          )}
          {organisation.linkedin && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faLinkedin} className="text-blue-700" />
              <a
                href={organisation.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                LinkedIn
              </a>
            </div>
          )}
          {organisation.instagram && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faInstagram} className="text-pink-600" />
              <a
                href={organisation.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Instagram
              </a>
            </div>
          )}
          {organisation.postalAddress && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faMapMarkerAlt} className="text-gray-500" />
              <span>Address: {organisation.postalAddress}</span>
            </div>
          )}
          {organisation.verificationRemarks && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faInfoCircle} className="text-yellow-500" />
              <span>Verification Remarks: {organisation.verificationRemarks}</span>
            </div>
          )}
          {organisation.verifiedAt && (
            <div className="flex items-center space-x-2">
              <FontAwesomeIcon icon={fas.faCalendarAlt} className="text-cyan-500" />
              <span>Verified At: {new Date(organisation.verifiedAt).toLocaleDateString()}</span>
            </div>
          )}
        </div>
      </div>
      <div className="flex justify-end items-center mb-4">
        <button
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
          onClick={() => setIsModalOpen(true)}
        >
          Add Employee
        </button>
      </div>
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">Employees</h2>
        <EmployeeTable
          employees={employeesData?.employees}
          onUpdate={handleUpdateEmployee}
          onDelete={handleRemoveEmployee}
        />
      </div>
      <AddEmployeeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddEmployee}
      />
    </div>
  );
};

export default OrganisationDetail;
