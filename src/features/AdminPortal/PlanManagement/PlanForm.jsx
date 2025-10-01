import React, { useState, useEffect } from 'react';
import { useCreatePlanMutation, useUpdatePlanMutation } from '../../../store/services/planApi';
import {
  Box,
  TextField,
  Button,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Checkbox,
  FormControlLabel,
  CircularProgress,
  Alert,
} from '@mui/material';

const PlanForm = ({ plan, onClose, refetchPlans }) => {
  const [formData, setFormData] = useState({
    planId: '',
    name: '',
    userType: '',
    price: '',
    period: 'month',
    description: '',
    features: [],
    isRecommended: false,
    displayColor: '#FFFFFF',
    isActive: true,
  });

  const [createPlan, { isLoading: isCreating, error: createError }] = useCreatePlanMutation();
  const [updatePlan, { isLoading: isUpdating, error: updateError }] = useUpdatePlanMutation();

  useEffect(() => {
    if (plan) {
      setFormData({
        planId: plan.planId || '',
        name: plan.name || '',
        userType: plan.userType || '',
        price: plan.price || '',
        period: plan.period || 'month',
        description: plan.description || '',
        features: plan.features || [],
        isRecommended: plan.isRecommended || false,
        displayColor: plan.displayColor || '#FFFFFF',
        isActive: plan.isActive || true,
      });
    }
  }, [plan]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleAddFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, ''],
    }));
  };

  const handleRemoveFeature = (index) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleFeatureChange = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.map((feature, i) => (i === index ? value : feature)),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const planData = {
      ...formData,
      price: parseFloat(formData.price),
      features: formData.features.filter((f) => f.trim() !== ''), // Ensure empty features are not sent
    };

    try {
      if (plan) {
        await updatePlan({ id: plan._id, ...planData }).unwrap();
      } else {
        await createPlan(planData).unwrap();
      }
      refetchPlans();
      onClose();
    } catch (err) {
      console.error('Failed to save plan:', err);
    }
  };

  const isLoading = isCreating || isUpdating;
  const error = createError || updateError;

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      {error && <Alert severity="error">Error: {error.message}</Alert>}
      <TextField
        label="Plan ID"
        name="planId"
        value={formData.planId}
        onChange={handleChange}
        fullWidth
        margin="normal"
        required
        disabled={!!plan} // Disable planId editing for existing plans
      />
      <TextField
        label="Name"
        name="name"
        value={formData.name}
        onChange={handleChange}
        fullWidth
        margin="normal"
        required
      />
      <FormControl fullWidth margin="normal" required>
        <InputLabel>User Type</InputLabel>
        <Select name="userType" value={formData.userType} label="User Type" onChange={handleChange}>
          <MenuItem value="individual">Individual</MenuItem>
          <MenuItem value="venue">Venue</MenuItem>
          <MenuItem value="corporate">Corporate</MenuItem>
        </Select>
      </FormControl>
      <TextField
        label="Price"
        name="price"
        value={formData.price}
        onChange={handleChange}
        type="number"
        fullWidth
        margin="normal"
        required
      />
      <FormControl fullWidth margin="normal" required>
        <InputLabel>Period</InputLabel>
        <Select name="period" value={formData.period} label="Period" onChange={handleChange}>
          <MenuItem value="day">Day</MenuItem>
          <MenuItem value="week">Week</MenuItem>
          <MenuItem value="month">Month</MenuItem>
          <MenuItem value="year">Year</MenuItem>
        </Select>
      </FormControl>
      <TextField
        label="Description"
        name="description"
        value={formData.description}
        onChange={handleChange}
        fullWidth
        margin="normal"
        multiline
        rows={3}
      />
      <Box sx={{ mt: 2, mb: 2 }}>
        <InputLabel shrink>Features</InputLabel>
        {formData.features.map((feature, index) => (
          <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
            <TextField
              label={`Feature ${index + 1}`}
              value={feature}
              onChange={(e) => handleFeatureChange(index, e.target.value)}
              fullWidth
              size="small"
            />
            <Button
              onClick={() => handleRemoveFeature(index)}
              color="error"
              sx={{ ml: 1, flexShrink: 0 }}
            >
              Remove
            </Button>
          </Box>
        ))}
        <Button variant="outlined" onClick={handleAddFeature} sx={{ mt: 1 }}>
          Add Feature
        </Button>
      </Box>
      <FormControlLabel
        control={
          <Checkbox checked={formData.isRecommended} onChange={handleChange} name="isRecommended" />
        }
        label="Is Recommended"
      />
      <TextField
        label="Display Color"
        name="displayColor"
        value={formData.displayColor}
        onChange={handleChange}
        fullWidth
        margin="normal"
      />
      <FormControlLabel
        control={<Checkbox checked={formData.isActive} onChange={handleChange} name="isActive" />}
        label="Is Active"
      />
      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
        <Button onClick={onClose} sx={{ mr: 2 }}>
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={isLoading}>
          {isLoading ? <CircularProgress size={24} /> : plan ? 'Update Plan' : 'Create Plan'}
        </Button>
      </Box>
    </Box>
  );
};

export default PlanForm;
