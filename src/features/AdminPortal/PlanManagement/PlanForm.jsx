import React, { useState, useEffect } from 'react';
import { useCreatePlanMutation, useUpdatePlanMutation, useGetDayPassPlanTemplatesQuery } from '../../../store/services/planApi';
import Icon from '../../../components/Icon/Icon';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../BookingOverview/ui/select';

const PlanForm = ({ plan, onClose, refetchPlans }) => {
  const [formData, setFormData] = useState({
    planId: '',
    name: '',
    userType: '',
    planPrice: '', // Replaced minPrice and maxPrice
    period: 'month',
    billingType: 'recurring',
    description: '',
    features: [],
    isRecommended: false,
    displayColor: '#FFFFFF',
    isActive: true,
    isCustomPricing: false,
    pricingOptions: [],
    hasFreeTrial: false,
    freeTrialUntil: '',
    tier: 1,
    config: {
      isMultiCity: false,
      canAccessPremiumVenues: false,
      canAccessVipVenues: false,
      waiveMandatoryFood: false,
      includedCredits: '',
      maxHours: '',
      maxCoveredGuests: '',
      canAccessNetworking: false,
      canUseCreditsForFnB: false,
      canAccessMenu: false,
      canAccessEvents: false,
      canSeeAvailableHours: false,
      personalizedMenuRecommendations: false,
    },
  });

  const { data: templateData } = useGetDayPassPlanTemplatesQuery();
  const dayPassTemplates = templateData?.templates || [];

  const [createPlan, { isLoading: isCreating, error: createError }] = useCreatePlanMutation();
  const [updatePlan, { isLoading: isUpdating, error: updateError }] = useUpdatePlanMutation();

  const generateNewPlanId = () => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const randomSuffix = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `PLAN-${yyyy}${mm}${dd}-${randomSuffix}`;
  };

  useEffect(() => {
    if (plan) {
      setFormData({
        planId: plan.planId || '',
        name: plan.name || '',
        userType: plan.userType || '',
        planPrice: plan.planPrice || '', // Replaced minPrice and maxPrice
        period: plan.period || 'month',
        billingType: plan.billingType || 'recurring',
        description: plan.description || '',
        features: plan.features || [],
        isRecommended: plan.isRecommended || false,
        displayColor: plan.displayColor || '#FFFFFF',
        isCustomPricing: plan.isCustomPricing || false,
        pricingOptions: plan.pricingOptions || [],
        hasFreeTrial: plan.hasFreeTrial || false,
        freeTrialUntil: plan.freeTrialUntil ? new Date(plan.freeTrialUntil).toISOString().slice(0, 10) : '',
        tier: plan.tier || 1,
        config: {
          isMultiCity: plan.config?.isMultiCity || false,
          canAccessPremiumVenues: plan.config?.canAccessPremiumVenues || false,
          canAccessVipVenues: plan.config?.canAccessVipVenues || false,
          waiveMandatoryFood: plan.config?.waiveMandatoryFood || false,
          includedCredits:
            plan.config?.includedCredits === 0 || plan.config?.includedCredits
              ? plan.config.includedCredits
              : '',
          maxHours:
            plan.config?.maxHours === 0 || plan.config?.maxHours ? plan.config.maxHours : '',
          maxCoveredGuests:
            plan.config?.maxCoveredGuests === 0 || plan.config?.maxCoveredGuests
              ? plan.config.maxCoveredGuests
              : '',
          canAccessNetworking: plan.config?.canAccessNetworking || false,
          canUseCreditsForFnB: plan.config?.canUseCreditsForFnB || false,
          canAccessMenu: plan.config?.canAccessMenu || false,
          canAccessEvents: plan.config?.canAccessEvents || false,
          canSeeAvailableHours: plan.config?.canSeeAvailableHours || false,
          personalizedMenuRecommendations: plan.config?.personalizedMenuRecommendations || false,
        },
        razorpay_plan_id: plan.razorpay_plan_id || '',
      });
    } else {
      setFormData((prev) => ({
        ...prev,
        planId: generateNewPlanId(),
      }));
    }
  }, [plan]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleConfigChange = (e) => {
    const { name, type, checked, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      config: {
        ...prev.config,
        [name]: type === 'checkbox' ? checked : value,
      },
    }));
  };

  const handleAddPricingOption = () => {
    setFormData((prev) => ({
      ...prev,
      pricingOptions: [...prev.pricingOptions, { label: '', duration: '', price: 0, expiryDate: '' }],
    }));
  };

  const handleRemovePricingOption = (index) => {
    setFormData((prev) => ({
      ...prev,
      pricingOptions: prev.pricingOptions.filter((_, i) => i !== index),
    }));
  };

  const handlePricingOptionChange = (index, field, value) => {
    setFormData((prev) => ({
      ...prev,
      pricingOptions: prev.pricingOptions.map((option, i) => 
        i === index ? { ...option, [field]: field === 'price' ? Number(value) : value } : option
      ),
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

  const applyDayPassTemplate = (templateId) => {
    if (!templateId) return;
    const template = dayPassTemplates.find((t) => t.id === templateId);
    if (!template) return;

    setFormData((prev) => ({
      ...prev,
      name: template.name,
      period: template.period || 'day',
      billingType: template.billingType || 'one_time',
      userType: template.userType || 'individual',
      tier: template.tier || 1,
      description: template.description || '',
      features: [...(template.features || [])],
      config: {
        isMultiCity: false,
        canAccessPremiumVenues: false,
        canAccessVipVenues: false,
        waiveMandatoryFood: false,
        canAccessNetworking: false,
        canUseCreditsForFnB: false,
        canAccessMenu: false,
        canAccessEvents: false,
        canSeeAvailableHours: false,
        personalizedMenuRecommendations: false,
        ...(template.config || {}),
        includedCredits:
          template.config?.includedCredits === 0 || template.config?.includedCredits
            ? template.config.includedCredits
            : '',
        maxHours:
          template.config?.maxHours === 0 || template.config?.maxHours
            ? template.config.maxHours
            : '',
        maxCoveredGuests:
          template.config?.maxCoveredGuests === 0 || template.config?.maxCoveredGuests
            ? template.config.maxCoveredGuests
            : '',
      },
    }));
  };

  const normalizeConfig = (config, isUpdate = false) => {
    const toOptionalNumber = (value) => {
      if (value === '') return null;
      if (value == null) return null;
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    };

    const capabilityKeys = [
      'isMultiCity',
      'canAccessPremiumVenues',
      'canAccessVipVenues',
      'waiveMandatoryFood',
      'canAccessNetworking',
      'canUseCreditsForFnB',
      'canAccessMenu',
      'canAccessEvents',
      'canSeeAvailableHours',
      'personalizedMenuRecommendations',
    ];

    const normalized = {
      includedCredits: toOptionalNumber(config.includedCredits),
      maxHours: toOptionalNumber(config.maxHours),
      maxCoveredGuests: toOptionalNumber(config.maxCoveredGuests),
    };

    for (const key of capabilityKeys) {
      if (config[key] === true) normalized[key] = true;
      else if (isUpdate && config[key] === false) normalized[key] = null;
    }

    return normalized;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const planData = {
      ...formData,
      freeTrialUntil: formData.hasFreeTrial && formData.freeTrialUntil ? formData.freeTrialUntil : null,
      pricingOptions: formData.userType === 'entity' ? formData.pricingOptions.filter(o => o.label.trim()).map(o => ({
        ...o,
        duration: o.duration || o.label.toLowerCase().replace(/\s+/g, '_'),
        expiryDate: o.expiryDate ? o.expiryDate : null
      })) : [],
      tier: parseInt(formData.tier, 10),
      planPrice: parseFloat(formData.planPrice), // Replaced minPrice and maxPrice
      features: formData.features.filter((f) => f.trim() !== ''), // Ensure empty features are not sent
      config: normalizeConfig(formData.config, !!plan),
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
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      {error && (
        <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-500">
          Error: {error.message}
        </div>
      )}

      <div>
        <label htmlFor="planId" className="block text-sm font-medium text-gray-600">
          Plan ID
        </label>
        <div className="flex items-center mt-1">
          <input
            type="text"
            id="planId"
            name="planId"
            value={formData.planId}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-gray-300 rounded-l-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            required
            disabled={!!plan}
          />
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, planId: generateNewPlanId() }))}
            className="px-3 py-2 border border-l-0 border-gray-300 rounded-r-md shadow-sm text-sm font-medium text-gray-700 bg-gray-50 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            disabled={!!plan} // Disable button if editing an existing plan
          >
            <Icon className="h-5 w-5" name="PlusThemeColour" />
          </button>
        </div>
      </div>
      {plan && ( // Only show razorpay_plan_id in edit mode
        <div>
          <label htmlFor="razorpay_plan_id" className="block text-sm font-medium text-gray-700">
            Razorpay Plan ID
          </label>
          <input
            type="text"
            id="razorpay_plan_id"
            name="razorpay_plan_id"
            value={formData.razorpay_plan_id}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            readOnly
          />
        </div>
      )}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
          required
        />
      </div>
      <div>
        <label htmlFor="userType" className="block text-sm font-medium text-gray-700">
          User Type
        </label>
        <Select
          variant="modern"
          value={formData.userType}
          onValueChange={(val) => setFormData((prev) => ({ ...prev, userType: val }))}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Select User Type" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="individual">Individual</SelectItem>
            <SelectItem value="entity">Entity</SelectItem>
            <SelectItem value="corporate">Corporate</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {formData.userType === 'entity' && (
        <div className="space-y-4">
          <div className="mt-4 mb-2 p-4 bg-gray-50 border border-gray-200 rounded-md">
            <label className="block text-sm font-medium text-gray-700 mb-2">Custom Pricing Options</label>
            <p className="text-xs text-gray-500 mb-4">Add specific duration options (e.g., "3 Months Trial"). This is used for entity onboarding payments instead of the main Plan Price.</p>
            {formData.pricingOptions.map((option, index) => (
              <div key={index} className="flex flex-col sm:flex-row gap-2 mb-3 items-end bg-white p-3 border border-gray-200 rounded">
                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-600">Label/Month (e.g. 1 Month)</label>
                  <input
                    type="text"
                    value={option.label}
                    onChange={(e) => handlePricingOptionChange(index, 'label', e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                    placeholder="e.g. 1 Month"
                  />
                </div>
                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-600">Price (Rupees)</label>
                  <input
                    type="number"
                    min="0"
                    value={option.price}
                    onChange={(e) => handlePricingOptionChange(index, 'price', e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                  />
                </div>
                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-600">Exact Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={option.expiryDate ? new Date(option.expiryDate).toISOString().slice(0, 10) : ''}
                    onChange={(e) => handlePricingOptionChange(index, 'expiryDate', e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleRemovePricingOption(index)}
                  className="mb-1 p-2 text-red-600 hover:text-red-800 shrink-0 h-10 flex items-center"
                >
                  <Icon name="Delete" className="h-5 w-5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={handleAddPricingOption}
              className="mt-2 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
            >
              <Icon name="PlusWhite" className="mr-2 h-5 w-5" />
              Add Option
            </button>
          </div>
          <div className="flex items-center">
            <input
              id="hasFreeTrial"
              name="hasFreeTrial"
              type="checkbox"
              checked={formData.hasFreeTrial}
              onChange={handleChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="hasFreeTrial" className="ml-2 block text-sm font-medium text-gray-700">
              Offer Free Trial
            </label>
          </div>
          {formData.hasFreeTrial && (
            <div>
              <label htmlFor="freeTrialUntil" className="block text-sm font-medium text-gray-700">
                Free Trial Valid Until
              </label>
              <input
                type="date"
                id="freeTrialUntil"
                name="freeTrialUntil"
                value={formData.freeTrialUntil}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
              />
            </div>
          )}
        </div>
      )}

      {formData.userType !== 'entity' && (
        <div>
          <label htmlFor="planPrice" className="block text-sm font-medium text-gray-700">
            Plan Price
          </label>
          <input
            type="number"
            id="planPrice"
            name="planPrice"
            value={formData.planPrice}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            required={formData.userType !== 'entity'}
          />
        </div>
      )}
      <div>
        <label htmlFor="period" className="block text-sm font-medium text-gray-700">
          Period
        </label>
        <Select
          variant="modern"
          value={formData.period}
          onValueChange={(val) => setFormData((prev) => ({ ...prev, period: val }))}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Select Period" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="day">Day</SelectItem>
            <SelectItem value="week">Week</SelectItem>
            <SelectItem value="month">Month</SelectItem>
            <SelectItem value="year">Year</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label htmlFor="billingType" className="block text-sm font-medium text-gray-700">
          Billing Type
        </label>
        <Select
          variant="modern"
          value={formData.billingType}
          onValueChange={(val) => setFormData((prev) => ({ ...prev, billingType: val }))}
        >
          <SelectTrigger className="bg-white">
            <SelectValue placeholder="Select Billing Type" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="recurring">Recurring (Subscription)</SelectItem>

            <SelectItem value="one_time">One Time</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
        />
      </div>
      <div className="mt-2 mb-2">
        <label className="block text-sm font-medium text-gray-700">Features</label>
        {formData.features.map((feature, index) => (
          <div key={index} className="flex items-center mb-1">
            <input
              type="text"
              value={feature}
              onChange={(e) => handleFeatureChange(index, e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            />
            <button
              type="button"
              onClick={() => handleRemoveFeature(index)}
              className="ml-2 p-2 text-red-600 hover:text-red-800"
            >
              <Icon name="Delete" className="h-10 w-10" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={handleAddFeature}
          className="mt-2 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
        >
          <Icon name="PlusWhite" className="mr-2 h-5 w-5" />
          Add Feature
        </button>
      </div>
      <div className="flex items-center">
        <input
          id="isRecommended"
          name="isRecommended"
          type="checkbox"
          checked={formData.isRecommended}
          onChange={handleChange}
          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
        />
        <label htmlFor="isRecommended" className="ml-2 block text-sm ">
          Is Recommended
        </label>
      </div>
      <div>
        <label htmlFor="displayColor" className="block text-sm font-medium text-gray-700">
          Display Color
        </label>
        <div className="flex items-center mt-1">
          <input
            type="color"
            id="displayColor"
            name="displayColor"
            value={formData.displayColor}
            onChange={handleChange}
            className="w-10 h-10 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500"
          />
          <div
            className="ml-3 w-10 h-10 rounded-md border border-gray-300"
            style={{ backgroundColor: formData.displayColor }}
          ></div>
        </div>
      </div>
      <div className="flex items-center">
        <input
          id="isActive"
          name="isActive"
          type="checkbox"
          checked={formData.isActive}
          onChange={handleChange}
          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
        />
        <label htmlFor="isActive" className="ml-2 block text-sm ">
          Is Active
        </label>
      </div>
      <div className="flex items-center">
        <input
          id="isCustomPricing"
          name="isCustomPricing"
          type="checkbox"
          checked={formData.isCustomPricing}
          onChange={handleChange}
          className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
        />
        <label htmlFor="isCustomPricing" className="ml-2 block text-sm ">
          Is Custom Pricing (Quote Based)
        </label>
      </div>

      <div className="border-t border-gray-200 pt-4 mt-4">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Plan Rules & Constraints</h3>
        {dayPassTemplates.length > 0 && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Load Day Pass template
            </label>
            <Select variant="modern" onValueChange={applyDayPassTemplate}>
              <SelectTrigger className="bg-white">
                <SelectValue placeholder="Choose Economical / Premium / VIP template" />
              </SelectTrigger>
              <SelectContent>
                {dayPassTemplates.map((template) => (
                  <SelectItem key={template.id} value={template.id}>
                    {template.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-1 text-xs text-gray-500">
              Loads your exact feature list + backend rules. Premium inherits Economical access;
              VIP inherits Premium access. Edit price before saving.
            </p>
          </div>
        )}
        
        <div className="mb-4">
          <label htmlFor="includedCredits" className="block text-sm font-medium text-gray-700">
            Included Credits (on subscription activation)
          </label>
          <input
            type="number"
            id="includedCredits"
            name="includedCredits"
            min="0"
            value={formData.config.includedCredits}
            onChange={handleConfigChange}
            placeholder="e.g. 150 for Day Pass, 0 for none"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
          />
          <p className="mt-1 text-xs text-gray-500">
            Leave empty to use the default for this period. Set <strong>0</strong> for plans with no
            signup credits.
          </p>
        </div>

        <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="maxHours" className="block text-sm font-medium text-gray-700">
              Max Covered Hours (per cycle)
            </label>
            <input
              type="number"
              id="maxHours"
              name="maxHours"
              min="0"
              value={formData.config.maxHours}
              onChange={handleConfigChange}
              placeholder="Day=6, Week=30, Month=120"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="maxCoveredGuests" className="block text-sm font-medium text-gray-700">
              Max Covered Guests
            </label>
            <input
              type="number"
              id="maxCoveredGuests"
              name="maxCoveredGuests"
              min="0"
              value={formData.config.maxCoveredGuests}
              onChange={handleConfigChange}
              placeholder="Default: 2"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            />
          </div>
        </div>

        <div className="mb-4">
          <label htmlFor="tier" className="block text-sm font-medium text-gray-700">
            Plan Tier
          </label>
          <input
            type="number"
            id="tier"
            name="tier"
            min="1"
            max="3"
            value={formData.tier}
            onChange={handleChange}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            required
          />
          <p className="mt-1 text-xs text-gray-500">
            Day Pass: <strong>1</strong> = Economical, <strong>2</strong> = Premium (includes all
            Economical access), <strong>3</strong> = VIP (includes all Premium access).
          </p>
        </div>

        <div className="flex flex-col space-y-3">
          <div className="flex items-center">
            <input
              id="isMultiCity"
              name="isMultiCity"
              type="checkbox"
              checked={formData.config.isMultiCity}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="isMultiCity" className="ml-2 block text-sm font-medium text-gray-700">
              Multi-City Access
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="canAccessPremiumVenues"
              name="canAccessPremiumVenues"
              type="checkbox"
              checked={formData.config.canAccessPremiumVenues}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="canAccessPremiumVenues" className="ml-2 block text-sm font-medium text-gray-700">
              Access Premium Venues
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="canAccessVipVenues"
              name="canAccessVipVenues"
              type="checkbox"
              checked={formData.config.canAccessVipVenues}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="canAccessVipVenues" className="ml-2 block text-sm font-medium text-gray-700">
              Access VIP Venues
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="waiveMandatoryFood"
              name="waiveMandatoryFood"
              type="checkbox"
              checked={formData.config.waiveMandatoryFood}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="waiveMandatoryFood" className="ml-2 block text-sm font-medium text-gray-700">
              Waive Mandatory F&B Orders (VIP)
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="canAccessNetworking"
              name="canAccessNetworking"
              type="checkbox"
              checked={formData.config.canAccessNetworking}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="canAccessNetworking" className="ml-2 block text-sm font-medium text-gray-700">
              Networking Hub Access (Premium/VIP)
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="canUseCreditsForFnB"
              name="canUseCreditsForFnB"
              type="checkbox"
              checked={formData.config.canUseCreditsForFnB}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="canUseCreditsForFnB" className="ml-2 block text-sm font-medium text-gray-700">
              Use Credits for F&B Orders (Premium/VIP)
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="canAccessMenu"
              name="canAccessMenu"
              type="checkbox"
              checked={formData.config.canAccessMenu}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="canAccessMenu" className="ml-2 block text-sm font-medium text-gray-700">
              Venue Menu Access (Premium/VIP)
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="canAccessEvents"
              name="canAccessEvents"
              type="checkbox"
              checked={formData.config.canAccessEvents}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="canAccessEvents" className="ml-2 block text-sm font-medium text-gray-700">
              WorkLeisure Events Access (VIP)
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="canSeeAvailableHours"
              name="canSeeAvailableHours"
              type="checkbox"
              checked={formData.config.canSeeAvailableHours}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="canSeeAvailableHours" className="ml-2 block text-sm font-medium text-gray-700">
              Show Available Hours (Economical+)
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="personalizedMenuRecommendations"
              name="personalizedMenuRecommendations"
              type="checkbox"
              checked={formData.config.personalizedMenuRecommendations}
              onChange={handleConfigChange}
              className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-gray-300 rounded"
            />
            <label htmlFor="personalizedMenuRecommendations" className="ml-2 block text-sm font-medium text-gray-700">
              Personalized Menu Recommendations (VIP)
            </label>
          </div>
        </div>
      </div>

      <div className="mt-6 flex justify-end space-x-3">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="inline-flex justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500"
          disabled={isLoading}
        >
          {isLoading ? (
            <span className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : plan ? (
            'Update Plan'
          ) : (
            'Create Plan'
          )}
        </button>
      </div>
    </form>
  );
};

export default PlanForm;
