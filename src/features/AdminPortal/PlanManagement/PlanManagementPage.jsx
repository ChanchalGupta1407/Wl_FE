import React, { useState } from 'react';
import { useGetAllPlansQuery, useDeletePlanMutation } from '../../../store/services/planApi';
import {
  Box,
  Button,
  Typography,
  Modal,
  TextField,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  CircularProgress,
  Alert,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import PlanForm from './PlanForm';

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
};

const PlanManagementPage = () => {
  const { data: plans, error, isLoading, refetch } = useGetAllPlansQuery();
  const [deletePlan] = useDeletePlanMutation();

  const [openModal, setOpenModal] = useState(false);
  const [currentPlan, setCurrentPlan] = useState(null);

  const handleOpenModal = (plan = null) => {
    setCurrentPlan(plan);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setCurrentPlan(null);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this plan?')) {
      try {
        await deletePlan(id).unwrap();
        refetch();
      } catch (err) {
        console.error('Failed to delete plan:', err);
      }
    }
  };

  const columns = [
    { field: 'planId', headerName: 'Plan ID', width: 150 },
    { field: 'name', headerName: 'Name', width: 150 },
    { field: 'userType', headerName: 'User Type', width: 130 },
    { field: 'price', headerName: 'Price', type: 'number', width: 90 },
    { field: 'period', headerName: 'Period', width: 90 },
    { field: 'description', headerName: 'Description', width: 200 },
    {
      field: 'features',
      headerName: 'Features',
      width: 200,
      valueGetter: (params) =>
        params.row && Array.isArray(params.row.features) ? params.row.features.join(', ') : '',
    },
    { field: 'isActive', headerName: 'Active', type: 'boolean', width: 90 },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 150,
      renderCell: (params) => (
        <Box>
          <Button onClick={() => handleOpenModal(params.row)} size="small">
            Edit
          </Button>
          <Button onClick={() => handleDelete(params.row._id)} size="small" color="error">
            Delete
          </Button>
        </Box>
      ),
    },
  ];

  if (isLoading) return <CircularProgress />;
  if (error) return <Alert severity="error">Error loading plans: {error.message}</Alert>;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Plan Management
      </Typography>
      <Button variant="contained" onClick={() => handleOpenModal()} sx={{ mb: 2 }}>
        Add New Plan
      </Button>
      <Box sx={{ height: 600, width: '100%' }}>
        <DataGrid
          rows={plans.data || []}
          columns={columns}
          pageSize={10}
          rowsPerPageOptions={[10]}
          getRowId={(row) => row._id}
          checkboxSelection
          disableSelectionOnClick
        />
      </Box>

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
    </Box>
  );
};

export default PlanManagementPage;
