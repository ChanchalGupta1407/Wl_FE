import React, { useState } from 'react';
import { useGetAllPlansQuery, useDeletePlanMutation } from '../../../store/services/planApi';
import { Box, Button, Typography, Modal, CircularProgress, Alert, Pagination } from '@mui/material';
import DataTable from '../../../components/DataTable';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { getFontAwesomeIcon } from '../../../utils/icons';
import { faPencilAlt, faPlus } from '@fortawesome/free-solid-svg-icons';
import PlanForm from './PlanForm';
import ConfirmationModal from '../../../components/ConfirmationModal';
import AdminPortalHeader from '../../../components/AdminPortalHeader';

const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 600,
  bgcolor: 'background.paper',
  border: '2px solid #000',
  boxShadow: 24,
  p: 4,
  maxHeight: '80vh', // Set maximum height to enable scrolling
  overflowY: 'auto', // Enable vertical scrolling
};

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
  const totalPages = plansData?.totalPages || 1;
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

  const handlePageChange = (event, value) => {
    setPage(value);
  };

  const columns = [
    { key: 'planId', label: 'Plan ID' },
    { key: 'name', label: 'Name' },
    { key: 'userType', label: 'User Type' },
    {
      key: 'planPrice',
      label: 'Plan Price',
      render: (value, row) => <span style={{ color: 'green' }}>₹{row.planPrice}</span>,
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
      icon: <FontAwesomeIcon icon={faPencilAlt} />,
      onClick: (row) => handleOpenModal(row),
    },
    {
      icon: <FontAwesomeIcon icon={getFontAwesomeIcon('trash')} />,
      onClick: (row) => handleDelete(row._id),
    },
  ];

  if (isLoading) return <CircularProgress />;
  if (error) return <Alert severity="error">Error loading plans: {error.message}</Alert>;

  return (
    <div className="w-full h-full min-h-screen">
      <AdminPortalHeader title="Plan Management" />
      <div className="px-6 py-6">
        <Button
          className="bg-primary"
          variant="contained"
          onClick={() => handleOpenModal()}
          sx={{ mb: 2 }}
          startIcon={<FontAwesomeIcon icon={faPlus} />}
        >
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

        <Modal
          open={openModal}
          onClose={handleCloseModal}
          aria-labelledby="plan-modal-title"
          aria-describedby="plan-modal-description"
        >
          <Box sx={style}>
            <Typography id="plan-modal-title" variant="h6" component="h2">
              {currentPlan ? 'Edit Plan' : 'Add New Plan'}
            </Typography>
            <PlanForm plan={currentPlan} onClose={handleCloseModal} refetchPlans={refetch} />
          </Box>
        </Modal>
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
