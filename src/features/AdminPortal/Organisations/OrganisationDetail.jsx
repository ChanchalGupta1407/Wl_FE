import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmployeeTable from './EmployeeTable';
import {
  useGetOrganisationByIdQuery,
  useGetOrganisationEmployeesQuery,
  useUpdateOrganisationEmployeeMutation,
  useRemoveOrganisationEmployeeMutation,
} from '@/store/services/organisationApi';
import Icon from '../../../components/Icon/Icon';
import Loading from '../../../components/Loading';
import Button from '../../../components/common/Button';
import AdminPortalHeader from '@/components/AdminPortalHeader';

const OrganisationDetail = () => {
  const { organisationId } = useParams();
  const navigate = useNavigate();

  const { data: organisationData, isLoading: isLoadingOrganisation } =
    useGetOrganisationByIdQuery(organisationId);
  const { data: employeesData, isLoading: isLoadingEmployees } = useGetOrganisationEmployeesQuery({
    organisationId,
  });

  const [updateOrganisationEmployee] = useUpdateOrganisationEmployeeMutation();
  const [removeOrganisationEmployee] = useRemoveOrganisationEmployeeMutation();

  const handleUpdateEmployee = (employeeId, role) => {
    if (role) {
      updateOrganisationEmployee({ organisationId, employeeId, role });
    }
  };

  const handleRemoveEmployee = (employeeId) => {
    removeOrganisationEmployee({ organisationId, employeeId });
  };

  if (isLoadingOrganisation || isLoadingEmployees) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-lg font-semibold">
          <Loading />
        </div>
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
    <>
      <AdminPortalHeader title="Organisation Details" />
      <div className="p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
        <h1 className="text-3xl font-bold text-gray-600 mb-6">Organisation Details</h1>
        <Button
          onClick={() => navigate(-1)}
          className="mb-4 bg-[#0d9488] px-4 py-1 hover:underline text-sm sm:text-lg font-bold"
          title="Back"
        >
          &larr; Back
        </Button>
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-3xl font-bold text-gray-600 mb-4">{organisation.companyName}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-gray-600">
            {organisation.email && (
              <div className="flex items-center space-x-2">
                <Icon name="Email" alt="Email" className="text-[#0d9488] h-10 w-10" />
                <span>{organisation.email}</span>
              </div>
            )}
            {organisation.contact_no && (
              <div className="flex items-center space-x-2">
                <Icon name="Phone" alt="Phone" className="text-green-500 h-10 w-10" />
                <span>{organisation.contact_no}</span>
              </div>
            )}
            {organisation.status && (
              <div className="flex items-center space-x-2">
                <Icon name="Information" alt="Status" className="text-[#0d9488] h-10 w-10" />
                <span>Status: {organisation.status}</span>
              </div>
            )}
            {organisation.owner && (
              <div className="flex items-center space-x-2">
                <Icon name="User" alt="Owner" className="text-[#0d9488] h-10 w-10" />
                <span>Owner: {organisation.owner.name}</span>
              </div>
            )}
            {organisation.companyType && (
              <div className="flex items-center space-x-2">
                <Icon
                  name="OrganisationStartup"
                  alt="Company Type"
                  className="text-[var(--color-orange)] h-10 w-10"
                />
                <span>Company Type: {organisation.companyType}</span>
              </div>
            )}
            {organisation.gstNumber && (
              <div className="flex items-center space-x-2">
                <Icon name="Checkmark" alt="GST Number" className="text-[#0d9488] h-10 w-10" />
                <span>GST Number: {organisation.gstNumber}</span>
              </div>
            )}
            {organisation.website && (
              <div className="flex items-center space-x-2">
                <Icon name="GlobeICON" alt="Website" className="text-red-500 h-10 w-10" />
                <a
                  href={organisation.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0d9488] hover:underline"
                >
                  {organisation.website}
                </a>
              </div>
            )}
            {organisation.linkedin && (
              <div className="flex items-center space-x-2">
                <Icon name="Linkedin" alt="LinkedIn" className="text-[#0d9488] h-10 w-10" />
                <a
                  href={organisation.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0d9488] hover:underline"
                >
                  LinkedIn
                </a>
              </div>
            )}
            {organisation.instagram && (
              <div className="flex items-center space-x-2">
                <Icon name="Instagram" alt="Instagram" className="text-pink-600 h-10 w-10" />
                <a
                  href={organisation.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0d9488] hover:underline"
                >
                  Instagram
                </a>
              </div>
            )}
            {organisation.postalAddress && (
              <div className="flex items-center space-x-2">
                <Icon name="MapPin" alt="Address" className="text-gray-600 h-10 w-10" />
                <span>Address: {organisation.postalAddress}</span>
              </div>
            )}
            {organisation.verificationRemarks && (
              <div className="flex items-center space-x-2">
                <Icon
                  name="Information"
                  alt="Verification Remarks"
                  className="text-yellow-500 h-10 w-10"
                />
                <span>Verification Remarks: {organisation.verificationRemarks}</span>
              </div>
            )}
            {organisation.verifiedAt && (
              <div className="flex items-center space-x-2">
                <Icon
                  name="CalenderIcon"
                  alt="Verified At"
                  className="text-[#0d9488] h-10 w-10"
                />
                <span>Verified At: {new Date(organisation.verifiedAt).toLocaleDateString()}</span>
              </div>
            )}
          </div>
        </div>
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Employees</h2>
          <EmployeeTable
            employees={employeesData?.employees}
            onUpdate={handleUpdateEmployee}
            onDelete={handleRemoveEmployee}
          />
        </div>
      </div>
    </>
  );
};

export default OrganisationDetail;
