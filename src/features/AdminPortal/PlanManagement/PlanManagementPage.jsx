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

const PlanManagementPage = () => {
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

  // Client-side filtering for search (Name or PlanID)
  const plans = allPlans.filter(
    (plan) =>
      (plan.name && plan.name.toLowerCase().includes(search.toLowerCase())) ||
      (plan.planId && plan.planId.toLowerCase().includes(search.toLowerCase())),
  );

  const [openModal, setOpenModal] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [planToDeleteId, setPlanToDeleteId] = useState(null);

  // View Details Modal State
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

  const columns = [
    { key: 'planId', label: 'Plan ID' },
    { key: 'name', label: 'Name' },
    { key: 'userType', label: 'User Type' },
    {
      key: 'planPrice',
      label: 'Plan Price',
      render: (value, row) => <span style={{ color: '#0d9488' }}>₹{row.planPrice}</span>,
    },
    { key: 'period', label: 'Period' },
    // Removed direct rendering of Description and Features to declutter
    {
      key: 'displayColor',
      label: 'Color',
      render: (displayColor) => (
        <div
          style={{
            width: '20px',
            height: '20px',
            backgroundColor: displayColor,
            border: '1px solid #ccc',
            borderRadius: '3px',
          }}
        ></div>
      ),
    },
    { key: 'isActive', label: 'Active', render: (isActive) => (isActive ? 'Yes' : 'No') },
  ];

  const actions = [
    {
      icon: <Icon name="EyeVisible" className="w-7 h-7" />,
      onClick: (row) => handleViewDetails(row),
    },
    {
      icon: <Icon name="Edit" className="w-7 h-7" />,
      onClick: (row) => handleOpenModal(row),
    },
    {
      icon: <Icon name="Delete" className="w-7 h-7" />,
      onClick: (row) => handleDelete(row._id),
    },
  ];

  if (isLoading) return <Loading />;
  if (error)
    return (
      <div className="m-4 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-danger">
        Error loading plans: {error.message}
      </div>
    );

  return (
    <div className="w-full">
      <AdminPortalHeader title="Plan Management" />
      <div className="px-6 py-6">
        {/* Filters Section */}
        <div className="flex flex-col md:flex-row gap-4 mb-6 justify-between items-center bg-white p-4 rounded-lg shadow-sm">
          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto flex-1">
            <div className="relative w-full md:w-full">
              <input
                type="text"
                placeholder="Search by Name or ID..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <div className="absolute left-3 top-2.5 text-gray-400">
                <Icon name="Search" className="w-5 h-5" />
              </div>
            </div>
            <Select
              variant="modern"
              value={userTypeFilter || ''}
              onValueChange={(value) => {
                setUserTypeFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full md:w-48">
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
          {(search || userTypeFilter) && (
            <button
              onClick={() => { setSearch(''); setUserTypeFilter(''); setPage(1); }}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-primary bg-gray-100 hover:bg-gray-200 rounded-lg border border-gray-300 transition whitespace-nowrap"
            >
              Reset Filters
            </button>
          )}
          <Button
            textColor="white-text"
            className="flex items-center bg-teal-primary whitespace-nowrap px-4"
            onClick={() => handleOpenModal()}
          >
            <Icon name="PlusWhite" className="w-6 h-6 mr-2" />
            Add New Plan
          </Button>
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
