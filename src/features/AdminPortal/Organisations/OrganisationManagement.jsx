import React, { useState } from 'react';
import OrganisationTable from './OrganisationTable';
import AddOrganisationModal from './AddOrganisationModal';
import {
  useDeleteOrganisationMutation,
  useAdminCreateOrganisationMutation,
  useGetAllOrganisationsQuery,
  useVerifyOrganisationMutation,
  useRestoreOrganisationMutation,
} from '@/store/services/organisationApi';
import AdminPortalHeader from '@/components/AdminPortalHeader';
import Icon from '../../../components/Icon/Icon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

const OrganisationManagement = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all | Pending | Verified | Rejected | Deleted
  const [includeDeleted, setIncludeDeleted] = useState(false);
  const [onlyDeleted, setOnlyDeleted] = useState(false);
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(10); // Assuming a fixed number of items per page for now

  const { data: allOrganisations, isLoading: isLoadingAll } = useGetAllOrganisationsQuery({
    search: searchTerm,
    status: filterStatus === 'all' ? '' : filterStatus,
    page,
    limit: itemsPerPage,
    includeDeleted: includeDeleted ? 'true' : 'false',
    onlyDeleted: onlyDeleted ? 'true' : 'false',
  });

  const [verifyOrganisation] = useVerifyOrganisationMutation();
  const [deleteOrganisation] = useDeleteOrganisationMutation();
  const [restoreOrganisation] = useRestoreOrganisationMutation();
  const [adminCreateOrganisation] = useAdminCreateOrganisationMutation();

  const handleVerify = (organisationId, status) => {
    verifyOrganisation({ organisationId, status });
  };

  const handleDelete = (organisationId) => {
    deleteOrganisation(organisationId);
  };

  const handleRestore = (organisationId) => {
    restoreOrganisation(organisationId);
  };

  const handleAddOrganisation = (formData) => {
    adminCreateOrganisation(formData);
    setIsModalOpen(false);
  };

  // Removed client-side filtering for 'Deleted' organisations, as backend should handle this
  const organisationsToDisplay = allOrganisations?.body?.organisations || [];

  const totalCount = allOrganisations?.body?.pagination?.total || 0;

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  return (
    <>
      <AdminPortalHeader title="Organisation" />

      <div className="p-4 sm:p-6 lg:p-4 overflow-x-hidden">
        <div className="flex flex-col sm:flex-row sm:justify-end sm:items-center mb-4 space-y-4 sm:space-y-0 ">
          <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 w-full md:w-auto lg:w-full">
            <div className="relative w-full md:flex-grow lg:w-full">
              <Icon name="Search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search organisations..."
                className="form-input pl-10 pr-4 py-2 border rounded-md w-full"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <Select
              variant="modern"
              value={filterStatus || ''}
              onValueChange={(val) => setFilterStatus(val)}
            >
              <SelectTrigger className="form-select px-4 py-2 border rounded-md w-full sm:w-auto">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>

              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Verified">Verified</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <div className="flex items-center gap-4 px-2">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDeleted}
                  onChange={(e) => {
                    setIncludeDeleted(e.target.checked);
                    if (!e.target.checked) setOnlyDeleted(false);
                  }}
                  className="rounded text-[#0d9488] focus:ring-primary"
                />
                Include Deleted
              </label>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyDeleted}
                  onChange={(e) => {
                    setOnlyDeleted(e.target.checked);
                    if (e.target.checked) setIncludeDeleted(true);
                  }}
                  className="rounded text-[#0d9488] focus:ring-primary"
                />
                Only Deleted
              </label>
            </div>

            <button
              className="bg-[#0d9488] text-white  py-2 px-4 rounded w-full sm:w-auto"
              onClick={() => {
                setSearchTerm('');
                setFilterStatus('all');
                setIncludeDeleted(false);
                setOnlyDeleted(false);
              }}
            >
              Reset
            </button>

            <button
              className="bg-[#0d9488] flex gap-2 text-white py-1 px-6 rounded w-full sm:w-auto items-center justify-center text-nowrap"
              onClick={() => setIsModalOpen(true)}
            >
              <Icon name="PlusWhite" className="w-8 h-8" /> Add Organisation
            </button>
          </div>
        </div>

        <div className="mt-4">
          <OrganisationTable
            organisations={organisationsToDisplay}
            onDelete={handleDelete}
            onVerify={handleVerify}
            onRestore={handleRestore}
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
