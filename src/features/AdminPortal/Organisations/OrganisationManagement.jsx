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
  const [filterStatus, setFilterStatus] = useState('all'); // all | Pending | Verified | Rejected | Deleted
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(10); // Assuming a fixed number of items per page for now

  const { data: allOrganisations, isLoading: isLoadingAll } = useGetAllOrganisationsQuery({
    search: searchTerm,
    status: filterStatus === 'all' ? '' : filterStatus,
    page,
    limit: itemsPerPage,
  });

  const { data: pendingOrganisations, isLoading: isLoadingPending } =
    useGetPendingOrganisationsQuery({
      search: searchTerm,
      status: filterStatus === 'all' ? '' : filterStatus,
      page,
      limit: itemsPerPage,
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
    (activeTab === 'all'
      ? allOrganisations?.body?.organisations || []
      : pendingOrganisations?.body?.organisations || []
    ).filter(org => org.status !== 'Deleted');

  const totalCount =
    activeTab === 'all'
      ? allOrganisations?.body?.pagination?.total || 0
      : pendingOrganisations?.body?.pagination?.total || 0;

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  return (
    <>
      <AdminPortalHeader title="Organisation" />

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 space-y-4 sm:space-y-0">
          <div className="flex border-b w-full sm:w-auto justify-around sm:justify-start">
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

          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
            <input
              type="text"
              placeholder="Search organisations..."
              className="form-input px-4 py-2 border rounded-md w-full sm:w-auto"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <select
              className="form-select px-4 py-2 border rounded-md w-full sm:w-auto"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
              <option value="Deleted">Deleted</option>
            </select>

            <button
              className="bg-primary hover:bg-blue-700 text-white font-bold py-2 px-4 rounded w-full sm:w-auto"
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
            page={page}
            itemsPerPage={itemsPerPage}
            totalCount={totalCount}
            onPageChange={handlePageChange}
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
