import React, { useState } from 'react';
import { useGetAllPlansQuery, useDeletePlanMutation } from '../../../store/services/planApi';
import Button from '../../../components/common/Button';
import DataTable from '../../../components/DataTable';
import Icon from '../../../components/Icon/Icon';

import PlanForm from './PlanForm';
import ConfirmationModal from '../../../components/ConfirmationModal';
import AdminPortalHeader from '../../../components/AdminPortalHeader';
import Loading from '../../../components/Loading';
import Modal from '../../../components/Modal';

const PlanManagementPage = () => {
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const {
    data: plansData,
    error,
    isLoading,
    refetch,
  } = useGetAllPlansQuery({ page, limit: itemsPerPage });
  const [deletePlan] = useDeletePlanMutation();

  const plans = plansData?.data || [];
  const totalPlans = plansData?.totalPlans || 0;

  const [openModal, setOpenModal] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [planToDeleteId, setPlanToDeleteId] = useState(null);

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
    { key: 'description', label: 'Description' },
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
    {
      key: 'features',
      label: 'Features',
      render: (features) => (Array.isArray(features) ? features.join(', ') : ''),
    },
    { key: 'isActive', label: 'Active', render: (isActive) => (isActive ? 'Yes' : 'No') },
  ];

  const actions = [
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
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Plan Management" />
      <div className="px-6 py-6">
        <Button
          textColor="white-text"
          className="flex items-center mb-6 bg-teal-primary"
          onClick={() => handleOpenModal()}
        >
          <Icon name="PlusWhite" className="w-6 h-6" />
          Add New Plan
        </Button>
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

        {openModal && (
          <Modal onClose={handleCloseModal}>
            <div className="w-full max-w-xl max-h-[80vh] overflow-y-auto">
              <h2 className="text-lg font-semibold mb-4">
                {currentPlan ? 'Edit Plan' : 'Add New Plan'}
              </h2>

              <PlanForm plan={currentPlan} onClose={handleCloseModal} refetchPlans={refetch} />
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
