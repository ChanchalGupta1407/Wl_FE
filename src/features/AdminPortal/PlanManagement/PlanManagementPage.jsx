import React, { useState } from 'react';
import { useGetAllPlansQuery, useDeletePlanMutation } from '../../../store/services/planApi';
import Button from '../../../components/common/Button';
import DataTable from '../../../components/DataTable';
import Icon from '../../../components/Icon/Icon';
import { PlanCard } from '../../../components/Subscription';

import PlanForm from './PlanForm';
import ConfirmationModal from '../../../components/ConfirmationModal';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import Loading from '../../../components/Loading';
import Modal from '../../../components/Modal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

const PlanManagementPage = ({ isEmbedded = false }) => {
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [userTypeFilter, setUserTypeFilter] = useState('');

  const {
    data: plansData,
    error,
    isLoading,
    refetch,
  } = useGetAllPlansQuery({ page, limit: itemsPerPage, userType: userTypeFilter });
  const [deletePlan] = useDeletePlanMutation();

  const allPlans = plansData?.data || [];
  const totalPlans = plansData?.totalPlans || 0;

  const plans = allPlans.filter(
    (plan) =>
      (plan.name && plan.name.toLowerCase().includes(search.toLowerCase())) ||
      (plan.planId && plan.planId.toLowerCase().includes(search.toLowerCase())),
  );

  const [openModal, setOpenModal] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [planToDeleteId, setPlanToDeleteId] = useState(null);
  const [viewDetailsModal, setViewDetailsModal] = useState(false);
  const [detailsContent, setDetailsContent] = useState(null);

  const handleOpenModal = (plan = null) => {
    setCurrentPlan(plan);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCurrentPlan(null);
  };

  const handleDelete = (id) => {
    setPlanToDeleteId(id);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (planToDeleteId) {
      try {
        await deletePlan(planToDeleteId).unwrap();
        refetch();
      } catch (err) {
        console.error('Failed to delete plan:', err);
      }
    }
    setIsDeleteModalOpen(false);
    setPlanToDeleteId(null);
  };

  const handleCancelDelete = () => {
    setIsDeleteModalOpen(false);
    setPlanToDeleteId(null);
  };

  const handleViewDetails = (plan) => {
    setDetailsContent(plan);
    setViewDetailsModal(true);
  };

  const closeViewDetails = () => {
    setViewDetailsModal(false);
    setDetailsContent(null);
  };

  const isFilterActive = search || userTypeFilter;

  const columns = [
    {
      key: 'name',
      label: 'Plan',
      render: (name, row) => (
        <div className="flex flex-col">
          <span className="font-semibold text-gray-800 text-sm">{name || 'Unnamed Plan'}</span>
          <span className="text-xs text-gray-400 mt-0.5">{row.planId || 'N/A'}</span>
        </div>
      ),
    },
    {
      key: 'userType',
      label: 'User Type',
      render: (userType) => {
        const types = {
          entity: 'bg-green-100 text-green-700',
          corporate: 'bg-blue-100 text-blue-700',
          individual: 'bg-purple-100 text-purple-700',
        };
        const colorClass = types[userType?.toLowerCase()] || 'bg-gray-100 text-gray-700';
        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold capitalize tracking-wide ${colorClass}`}>
            {userType || 'N/A'}
          </span>
        );
      },
    },
    {
      key: 'planPrice',
      label: 'Price',
      render: (value, row) => (
        <span className="font-bold text-teal-600 text-[15px]">₹{row.planPrice}</span>
      ),
    },
    {
      key: 'period',
      label: 'Period',
      render: (period) => (
        <span className="px-2 py-0.5 bg-gray-50 border border-gray-200 text-gray-600 rounded text-xs capitalize tracking-wide">
          {period || 'N/A'}
        </span>
      ),
    },
    {
      key: 'displayColor',
      label: 'Color',
      render: (displayColor) => (
        <div className="flex items-center">
          <div
            className="w-5 h-5 rounded-full shadow-sm ring-1 ring-black/10"
            style={{ backgroundColor: displayColor || '#ccc' }}
            title={displayColor}
          />
        </div>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      render: (isActive) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide flex items-center gap-1.5 w-fit ${
            isActive ? 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/20' : 'bg-gray-50 text-gray-500 ring-1 ring-gray-400/20'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-500' : 'bg-gray-400'}`} />
          {isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
  ];

  const actions = [
    {
      icon: <Icon name="EyeVisible" />,
      onClick: (row) => handleViewDetails(row),
      tooltip: 'View Preview',
    },
    {
      icon: <Icon name="Edit" />,
      onClick: (row) => handleOpenModal(row),
      tooltip: 'Edit Plan',
    },
    {
      icon: <Icon name="Delete" />,
      onClick: (row) => handleDelete(row._id),
      tooltip: 'Delete Plan',
    },
  ];

  if (isLoading) return <Loading />;
  if (error)
    return (
      <div className="m-4 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-500">
        Error loading plans: {error.message}
      </div>
    );

  return (
    <div className="w-full">
      {!isEmbedded && <AdminPortalHeader title="Plan Management" />}
      <div className={isEmbedded ? "py-4" : "px-6 py-6"}>

        {/* Single row: all filters + actions */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-6 bg-white p-4 rounded-lg shadow-sm">

          {/* Searchbar - takes remaining space */}
          <div className="relative w-full md:flex-1 min-w-0">
            <Icon name="Search" className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by Name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* User Type Filter */}
            <div className="flex-1 sm:flex-none">
              <Select
                variant="modern"
                value={userTypeFilter || ''}
                onValueChange={(value) => {
                  setUserTypeFilter(value);
                  setPage(1);
                }}
              >
                <SelectTrigger className="w-full sm:w-44">
                  <SelectValue placeholder="All User Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All User Types</SelectItem>
                  <SelectItem value="individual">Individual</SelectItem>
                  <SelectItem value="entity">Entity</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Reset Button - only when filter is active */}
            {isFilterActive && (
              <button
                onClick={() => { setSearch(''); setUserTypeFilter(''); setPage(1); }}
                className="flex-shrink-0 px-4 py-2 text-sm bg-[#0d9488] text-white rounded-lg whitespace-nowrap"
              >
                Reset
              </button>
            )}

            {/* Add New Plan Button */}
            <Button
              textColor="text-white"
              className="flex-shrink-0 flex items-center bg-[#0d9488] whitespace-nowrap px-4"
              onClick={() => handleOpenModal()}
            >
              <Icon name="PlusWhite" className="w-6 h-6 mr-2" />
              Add New Plan
            </Button>
          </div>

        </div>

        <DataTable
          columns={columns}
          data={plans}
          actions={actions}
          keyField="_id"
          page={page}
          itemsPerPage={itemsPerPage}
          totalCount={totalPlans}
          onPageChange={(newPage) => setPage(newPage)}
        />

        {/* Create/Edit Modal */}
        {openModal && (
          <Modal onClose={handleCloseModal}>
            <div className="w-full max-w-xl max-h-[80vh] overflow-y-auto px-4">
              <h2 className="text-lg font-semibold mb-4">
                {currentPlan ? 'Edit Plan' : 'Add New Plan'}
              </h2>
              <PlanForm plan={currentPlan} onClose={handleCloseModal} refetchPlans={refetch} />
            </div>
          </Modal>
        )}

        {/* View Details Modal */}
        {viewDetailsModal && detailsContent && (
          <Modal onClose={closeViewDetails}>
            <div className="w-full p-0 flex flex-col items-center">
              <h2 className="text-xl font-bold mb-6 text-gray-800">Plan Preview</h2>
              <div className="w-full flex justify-center bg-gray-50 p-6 rounded-xl border border-dashed border-gray-300">
                <PlanCard plan={detailsContent} isPreview={true} />
              </div>
              <div className="flex justify-end mt-6 w-full">
                <button
                  onClick={closeViewDetails}
                  className="px-4 py-1 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none"
                >
                  Close
                </button>
              </div>
            </div>
          </Modal>
        )}
      </div>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Confirm Deletion"
        text="Are you sure you want to delete this plan? This action cannot be undone."
      />
    </div>
  );
};

export default PlanManagementPage;