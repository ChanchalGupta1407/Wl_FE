import React, { useState } from 'react';
import OrganisationTable from './OrganisationTable';
import AddOrganisationModal from './AddOrganisationModal';
import {
  useDeleteOrganisationMutation,
  useAdminCreateOrganisationMutation,
  useGetAllOrganisationsQuery,
  useGetPendingOrganisationsQuery,
  useVerifyOrganisationMutation,
} from '@/store/services/organisationApi';
import AdminPortalHeader from '@/components/AdminPortalHeader';

const OrganisationManagement = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // 'all', 'Open', 'Closed', 'Active', 'Deactive', 'Pending', 'Approved', 'Rejected'

  const { data: allOrganisations, isLoading: isLoadingAll } = useGetAllOrganisationsQuery({
    search: searchTerm,
    status: filterStatus === 'all' ? '' : filterStatus,
  });
  const { data: pendingOrganisations, isLoading: isLoadingPending } =
    useGetPendingOrganisationsQuery({
      search: searchTerm,
      status: filterStatus === 'all' ? '' : filterStatus,
    });

  const [verifyOrganisation] = useVerifyOrganisationMutation();
  const [deleteOrganisation] = useDeleteOrganisationMutation();
  const [adminCreateOrganisation] = useAdminCreateOrganisationMutation();

  const handleVerify = (organisationId, status) => {
    verifyOrganisation({ organisationId, status });
  };

  const handleDelete = (organisationId) => {
    deleteOrganisation(organisationId);
  };

  const handleAddOrganisation = (formData) => {
    adminCreateOrganisation(formData);
    setIsModalOpen(false);
  };

  const organisationsToDisplay =
    activeTab === 'all'
      ? allOrganisations?.body?.organisations || []
      : pendingOrganisations?.body || [];

  return (
    <>
      <AdminPortalHeader title="Organisation" />

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-4">
          <div className="flex border-b">
            <button
              className={`py-2 px-4 ${activeTab === 'all' ? 'border-b-2 border-blue-500' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              All Organisations
            </button>
            <button
              className={`py-2 px-4 ${activeTab === 'pending' ? 'border-b-2 border-blue-500' : ''}`}
              onClick={() => setActiveTab('pending')}
            >
              Pending Organisations
            </button>
          </div>
          <div className="flex items-center space-x-4">
            <input
              type="text"
              placeholder="Search organisations..."
              className="form-input px-4 py-2 border rounded-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="form-select px-4 py-2 border rounded-md"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
              <option value="Active">Active</option>
              <option value="Deactive">Deactive</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
            <button
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              onClick={() => setIsModalOpen(true)}
            >
              Add Organisation
            </button>
          </div>
        </div>
        <div className="mt-4">
          <OrganisationTable
            organisations={organisationsToDisplay}
            onDelete={handleDelete}
            onVerify={handleVerify}
          />
        </div>
        <AddOrganisationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSubmit={handleAddOrganisation}
        />
      </div>
    </>
  );
};

export default OrganisationManagement;
