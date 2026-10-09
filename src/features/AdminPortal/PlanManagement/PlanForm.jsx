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
import { generateStandardPlanId, sanitizePlanId } from '../../../utils/planIdUtils';
import { stripAutoCreditsIncludedBenefits } from '../../../utils/planFeatureUtils';
import PlanRulesAndConstraintsReadOnly from '../../../components/PlanRulesAndConstraintsReadOnly';
import {
  buildEntityRulesPreviewPlan,
  resolvePlanQuotaPreview,
} from '../../../utils/planRulesDisplayUtils';
import toastService from '../../../utils/toastService';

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
    razorpay_plan_id: '',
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

  const generateNewPlanId = () => generateStandardPlanId();

  const emptyTrialOffer = () => ({
    name: '',
    durationDays: '',
  });

  /** Explicit isFreeTrial wins; infer from ₹0 only for legacy rows missing the flag. */
  const resolveIsFreeTrialFromServer = (option) => {
    if (option.isFreeTrial === true) return true;
    if (option.isFreeTrial === false) return false;
    return Number(option.price) === 0;
  };

  const resolveIsFreeTrialForSubmit = (option) => Boolean(option.isFreeTrial);

  const serializePricingOptionForSubmit = (o) => {
    const isFreeTrial = resolveIsFreeTrialForSubmit(o);
    const trial = o.trialOffer || emptyTrialOffer();
    const payload = {
      ...(o._id ? { _id: o._id } : {}),
      label: o.label.trim(),
      duration: isFreeTrial
        ? o.duration || o.label.toLowerCase().replace(/\s+/g, '_')
        : formData.period || o.duration || 'month',
      price: isFreeTrial ? 0 : Number(o.price) || 0,
      expiryDate: null,
      description: (o.description || '').trim(),
      isFreeTrial,
    };

    payload.features = stripAutoCreditsIncludedBenefits(
      (o.features || []).filter((f) => f.trim() !== ''),
    );

    if (isFreeTrial) {
      payload.trialOffer = {
        name: (trial.name || o.label || 'Free Trial').trim(),
        durationDays:
          trial.durationDays !== '' && trial.durationDays != null
            ? Number(trial.durationDays)
            : undefined,
      };
    } else {
      payload.trialOffer = null;
    }

    return payload;
  };

  useEffect(() => {
    if (plan) {
      setFormData({
        planId: sanitizePlanId(plan.planId) || '',
        name: plan.name || '',
        userType: plan.userType || '',
        planPrice: plan.planPrice || '', // Replaced minPrice and maxPrice
        period: plan.period || 'month',
        billingType: plan.billingType || 'recurring',
        description: plan.description || '',
        features: stripAutoCreditsIncludedBenefits(plan.features || []),
        isRecommended: plan.isRecommended || false,
        displayColor: plan.displayColor || '#FFFFFF',
        isCustomPricing: plan.isCustomPricing || false,
        pricingOptions: (plan.pricingOptions || []).map((o) => {
          const isFreeTrial = resolveIsFreeTrialFromServer(o);
          return {
          ...o,
          label: o.label || '',
          isFreeTrial,
          description: o.description || '',
          price: isFreeTrial ? 0 : o.price === 0 || o.price === '0' ? '' : o.price ?? '',
          features: Array.isArray(o.features) ? o.features.map((f) => f ?? '') : [],
          trialOffer: isFreeTrial
            ? {
            name: o.trialOffer?.name || '',
            durationDays: o.trialOffer?.durationDays ?? '',
          }
            : emptyTrialOffer(),
        };
        }),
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
      [name]:
        name === 'planId' && type !== 'checkbox'
          ? sanitizePlanId(value)
          : type === 'checkbox'
            ? checked
            : value,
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

  const handleAddPricingOption = (asFreeTrial = false) => {
    setFormData((prev) => ({
      ...prev,
      pricingOptions: [
        ...prev.pricingOptions,
        {
          label: asFreeTrial ? 'Free Trial' : '',
          duration: '',
          price: asFreeTrial ? 0 : '',
          description: '',
          expiryDate: '',
          features: [],
          isFreeTrial: asFreeTrial,
          trialOffer: emptyTrialOffer(),
        },
      ],
    }));
  };

  const handleTrialOfferChange = (optionIndex, field, value) => {
    setFormData((prev) => ({
      ...prev,
      pricingOptions: prev.pricingOptions.map((option, i) =>
        i === optionIndex
          ? {
              ...option,
              trialOffer: {
                ...(option.trialOffer || emptyTrialOffer()),
                [field]: field === 'isActive' ? value : value,
              },
            }
          : option,
      ),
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
      pricingOptions: prev.pricingOptions.map((option, i) => {
        if (i !== index) return option;
        const next = {
          ...option,
          [field]: field === 'price' ? (value === '' || value == null ? '' : value) : value,
          trialOffer: option.trialOffer || emptyTrialOffer(),
        };
        if (field === 'isFreeTrial' && value) {
          next.isFreeTrial = true;
          next.price = 0;
          if (!next.trialOffer.name) next.trialOffer = { ...next.trialOffer, name: next.label || 'Free Trial' };
        }
        if (field === 'isFreeTrial' && !value) {
          next.isFreeTrial = false;
          next.trialOffer = emptyTrialOffer();
          if (Number(next.price) === 0) {
            next.price = '';
          }
        }
        return next;
      }),
    }));
  };

  const handleAddPricingOptionFeature = (optionIndex) => {
    setFormData((prev) => ({
      ...prev,
      pricingOptions: prev.pricingOptions.map((option, i) =>
        i === optionIndex ? { ...option, features: [...(option.features || []), ''] } : option
      ),
    }));
  };

  const handleRemovePricingOptionFeature = (optionIndex, featureIndex) => {
    setFormData((prev) => ({
      ...prev,
      pricingOptions: prev.pricingOptions.map((option, i) =>
        i === optionIndex
          ? { ...option, features: (option.features || []).filter((_, fi) => fi !== featureIndex) }
          : option
      ),
    }));
  };

  const handlePricingOptionFeatureChange = (optionIndex, featureIndex, value) => {
    setFormData((prev) => ({
      ...prev,
      pricingOptions: prev.pricingOptions.map((option, i) =>
        i === optionIndex
          ? {
              ...option,
              features: (option.features || []).map((feature, fi) => (fi === featureIndex ? value : feature)),
            }
          : option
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

  const hasEntityFreeTrialOption =
    formData.userType === 'entity' &&
    formData.pricingOptions.some((o) => Boolean(o.isFreeTrial));

  const isEntityCustomPlanSubmit =
    formData.userType === 'entity' &&
    formData.pricingOptions.some((o) => String(o.label || '').trim());

  const formatTrialEndPreviewFromDays = (durationDays) => {
    const days = Number(durationDays);
    if (!Number.isFinite(days) || days <= 0) return null;
    const end = new Date();
    end.setDate(end.getDate() + days);
    return end.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const isEntityMasterPlan = formData.userType === 'entity';

  /** Free trial hours: only when admin fills Max Covered Hours — no tier/period auto-default in UI. */
  const resolveEntityFreeTrialHoursFromForm = (config = formData.config) => {
    const raw = config?.maxHours;
    if (raw === '' || raw == null) return null;
    const n = Number(raw);
    return Number.isFinite(n) && n > 0 ? n : null;
  };

  const entityFreeTrialIncludedHoursPreview = isEntityMasterPlan
    ? resolveEntityFreeTrialHoursFromForm()
    : null;

  const entityRulesPreviewPlan = isEntityMasterPlan
    ? buildEntityRulesPreviewPlan({
        tier: formData.tier,
        period: formData.period,
        config: formData.config,
        effectiveCapabilities: plan?.effectiveCapabilities,
        planQuota: plan?.planQuota,
        computedPlanIncludedHours: plan?.computedPlanIncludedHours,
      })
    : null;

  const entityFreeTrialPricingOption = isEntityMasterPlan && hasEntityFreeTrialOption
    ? (() => {
        const row = formData.pricingOptions.find((o) => o.isFreeTrial);
        if (!row) return null;
        const hours = resolveEntityFreeTrialHoursFromForm();
        return {
          isFreeTrial: true,
          price: 0,
          computedIncludedHours: hours,
        };
      })()
    : null;

  const buildEntityMasterPlanConfigForSubmit = (isUpdate) => {
    const hours = resolveEntityFreeTrialHoursFromForm();
    const payload = { waiveMandatoryFood: true };
    if (hours != null) {
      payload.maxHours = hours;
    }
    return normalizeConfig(payload, isUpdate);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (hasEntityFreeTrialOption) {
      const maxHours = resolveEntityFreeTrialHoursFromForm();
      if (maxHours == null) {
        toastService.error(
          'Free trial pricing requires Included hours (free trial) — enter how many hours the entity will receive.',
        );
        return;
      }
    }

    if (
      formData.billingType === 'recurring' &&
      formData.userType === 'entity' &&
      formData.period === 'day'
    ) {
      toastService.error(
        'Recurring auto-debit cannot be daily (Razorpay minimum is 7 days). Use Period Week / Month / Year, or set Billing Type to One Time for a 1-day plan.',
      );
      return;
    }

    const planData = {
      ...formData,
      planId: sanitizePlanId(formData.planId),
      hasFreeTrial: isEntityCustomPlanSubmit ? false : formData.hasFreeTrial,
      freeTrialUntil: isEntityCustomPlanSubmit
        ? null
        : formData.hasFreeTrial && formData.freeTrialUntil
          ? formData.freeTrialUntil
          : null,
      pricingOptions:
        formData.userType === 'entity'
          ? formData.pricingOptions
              .filter((o) => o.label.trim())
              .map((o) => serializePricingOptionForSubmit(o))
          : [],
      planPrice:
        formData.userType === 'entity' && formData.pricingOptions.length > 0
          ? 0
          : parseFloat(formData.planPrice) || 0,
      billingType: formData.billingType,
      isCustomPricing:
        formData.userType === 'entity' && formData.pricingOptions.length > 0
          ? false
          : formData.isCustomPricing,
      description: isEntityMasterPlan ? (plan ? undefined : '') : formData.description,
      period: formData.period || 'month',
      features: isEntityMasterPlan
        ? plan
          ? undefined
          : []
        : stripAutoCreditsIncludedBenefits(formData.features.filter((f) => f.trim() !== '')),
      tier:
        isEntityMasterPlan && plan
          ? undefined
          : parseInt(formData.tier, 10),
      config: isEntityMasterPlan
        ? buildEntityMasterPlanConfigForSubmit(!!plan)
        : normalizeConfig(formData.config, !!plan),
    };

    try {
      if (plan) {
        await updatePlan({ id: plan._id, ...planData }).unwrap();
      } else {
        await createPlan(planData).unwrap();
      }
      toastService.success(plan ? 'Plan updated successfully.' : 'Plan created successfully.');
      refetchPlans();
      onClose();
    } catch (err) {
      console.error('Failed to save plan:', err);
      toastService.error(
        err?.data?.message || err?.message || 'Failed to save plan. Please try again.',
      );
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
        <div className="mt-1">
          <input
            type="text"
            id="planId"
            name="planId"
            value={formData.planId ?? ''}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            required
            disabled={!!plan}
            placeholder="PLAN-YYYYMMDD-XXXXXX"
          />
          {!plan && (
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, planId: generateNewPlanId() }))}
              className="mt-2 text-sm font-medium text-teal-700 hover:text-teal-800 underline-offset-2 hover:underline"
            >
              Generate new Plan ID
            </button>
          )}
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
            value={formData.razorpay_plan_id ?? ''}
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
          value={formData.name ?? ''}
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
            <label className="block text-sm font-medium text-gray-700 mb-2">Entity custom pricing options</label>
            <p className="text-xs text-gray-600 mb-3 leading-relaxed">
              Add one row per choice the entity manager will see. Use <strong>Paid plan</strong> for normal
              subscriptions (price &gt; 0). Use <strong>Free trial</strong> for a ₹0 trial — fill the trial
              offer fields so users see trial name, duration, and benefits after they apply.
            </p>
            {formData.pricingOptions.map((option, index) => (
              <div
                key={index}
                className={`flex flex-col gap-2 mb-3 bg-white p-3 border rounded ${
                  option.isFreeTrial ? 'border-amber-300 ring-1 ring-amber-200' : 'border-gray-200'
                }`}
              >
                <div className="flex flex-wrap items-center gap-3 pb-2 border-b border-gray-100">
                  <span
                    className={`text-xs font-bold uppercase px-2 py-1 rounded ${
                      option.isFreeTrial
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {option.isFreeTrial ? 'Free trial option' : 'Paid plan option'}
                  </span>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 items-end">
                  <div className="w-full">
                    <label className="block text-xs font-medium text-gray-600">
                      {option.isFreeTrial ? 'Trial label (shown in plan picker)' : 'Plan label (e.g. 1 Month)'}
                    </label>
                    <input
                      type="text"
                      value={option.label ?? ''}
                      onChange={(e) => handlePricingOptionChange(index, 'label', e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
                      placeholder={option.isFreeTrial ? 'e.g. Free Trial – 7 Days' : 'e.g. 1 Month'}
                    />
                  </div>
                  <div className="w-full">
                    <label className="block text-xs font-medium text-gray-600">Price (₹)</label>
                    <input
                      type="number"
                      min="0"
                      value={option.isFreeTrial ? 0 : option.price ?? ''}
                      disabled={option.isFreeTrial}
                      onChange={(e) => handlePricingOptionChange(index, 'price', e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm disabled:bg-gray-100"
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
                <div>
                  <label className="block text-xs font-medium text-gray-600">
                    {option.isFreeTrial ? 'Description (free trial option)' : 'Description (paid option)'}
                  </label>
                  <textarea
                    rows={2}
                    value={option.description || ''}
                    onChange={(e) => handlePricingOptionChange(index, 'description', e.target.value)}
                    className="mt-1 block w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm"
                    placeholder={
                      option.isFreeTrial
                        ? 'What entities see when they select this free trial…'
                        : 'What entities see when they select this paid plan…'
                    }
                  />
                </div>
                {option.isFreeTrial && (
                  <div className="mt-2 p-3 bg-amber-50/80 border border-amber-100 rounded-md space-y-3">
                    <p className="text-xs font-semibold text-amber-900">Free trial offer (shown when entity selects this option)</p>
                    <p className="text-xs text-amber-800/90 leading-relaxed">
                      Trial <strong>end date</strong> is calculated automatically from trial duration (days) when
                      the entity activates — do not set dates manually. Set the <strong>description</strong> on
                      this row for what entities see when they pick this free trial.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-600">Trial / offer name</label>
                        <input
                          type="text"
                          value={option.trialOffer?.name || ''}
                          onChange={(e) => handleTrialOfferChange(index, 'name', e.target.value)}
                          className="mt-1 block w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm"
                          placeholder="Free Trial – 7 Days"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-600">Trial duration (days)</label>
                        <input
                          type="number"
                          min="1"
                          value={option.trialOffer?.durationDays ?? ''}
                          onChange={(e) => handleTrialOfferChange(index, 'durationDays', e.target.value)}
                          className="mt-1 block w-full px-2 py-1.5 border border-gray-300 rounded-md text-sm"
                          placeholder="7"
                        />
                        {formatTrialEndPreviewFromDays(option.trialOffer?.durationDays) && (
                          <p className="mt-1 text-[11px] text-amber-900/80">
                            If an entity activates today, trial would end on{' '}
                            <strong>{formatTrialEndPreviewFromDays(option.trialOffer?.durationDays)}</strong>{' '}
                            (start and end dates are set automatically at activation).
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="pt-3 mt-1 border-t border-amber-200/80">
                      <label
                        htmlFor={`entityFreeTrialMaxHours-${index}`}
                        className="block text-xs font-semibold text-amber-950"
                      >
                        Included hours (free trial)
                      </label>
                      <p className="text-[11px] text-amber-900/90 mt-1 mb-2 leading-relaxed">
                        How many covered hours the entity gets when they choose this free trial option.
                      </p>
                      <input
                        type="number"
                        id={`entityFreeTrialMaxHours-${index}`}
                        name="maxHours"
                        min="1"
                        value={formData.config.maxHours ?? ''}
                        onChange={handleConfigChange}
                        placeholder="e.g. 120"
                        className="block w-full max-w-xs px-3 py-2 border border-amber-200 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm bg-white"
                      />
                      <p className="mt-2 text-sm font-bold text-amber-950">
                        Entity will receive:{' '}
                        {entityFreeTrialIncludedHoursPreview != null
                          ? `${entityFreeTrialIncludedHoursPreview} hours`
                          : '— enter included hours above'}
                      </p>
                    </div>
                  </div>
                )}
                <div className="mt-2 border-t pt-2">
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    {option.isFreeTrial
                      ? 'Features for this free trial option'
                      : 'Features for this paid option'}
                  </label>
                  <p className="text-[11px] text-gray-500 mb-2 leading-relaxed">
                    {option.isFreeTrial
                      ? 'Shown when an entity selects this free trial row.'
                      : 'Shown when an entity selects this paid row.'}
                  </p>
                  {(option.features || []).map((feature, fIndex) => (
                    <div key={fIndex} className="flex items-center mb-1">
                      <input
                        type="text"
                        value={feature ?? ''}
                        onChange={(e) => handlePricingOptionFeatureChange(index, fIndex, e.target.value)}
                        className="block w-full px-2 py-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePricingOptionFeature(index, fIndex)}
                        className="ml-1 p-1 text-red-600 hover:text-red-800"
                      >
                        <Icon name="Delete" className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => handleAddPricingOptionFeature(index)}
                    className="mt-1 inline-flex items-center px-2 py-1 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-teal-600 hover:bg-teal-700"
                  >
                    <Icon name="PlusWhite" className="mr-1 h-3 w-3" />
                    Add Feature
                  </button>
                </div>
              </div>
            ))}
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleAddPricingOption(false)}
                className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md shadow-sm text-white bg-teal-600 hover:bg-teal-700"
              >
                <Icon name="PlusWhite" className="mr-2 h-5 w-5" />
                Add paid option
              </button>
              <button
                type="button"
                onClick={() => handleAddPricingOption(true)}
                className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-md shadow-sm text-amber-900 bg-amber-100 border border-amber-200 hover:bg-amber-200"
              >
                <Icon name="PlusWhite" className="mr-2 h-5 w-5" />
                Add free trial option
              </button>
            </div>
          </div>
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
        {formData.userType === 'entity' && formData.pricingOptions.some((o) => String(o.label || '').trim()) && (
          <p className="mt-1 text-xs text-gray-600">
            Recurring auto-debit follows Period (week / month / year). A 1-day plan must use One Time — Razorpay does not allow daily auto-debit.
          </p>
        )}
      </div>

      {formData.userType !== 'entity' && (
      <>
      <div>
        <label htmlFor="planPrice" className="block text-sm font-medium text-gray-700">
          Plan Price
        </label>
        <input
          type="number"
          id="planPrice"
          name="planPrice"
          value={formData.planPrice ?? ''}
          onChange={handleChange}
          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
          required
        />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description ?? ''}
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
              value={feature ?? ''}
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
      </>
      )}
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
            value={formData.displayColor ?? '#FFFFFF'}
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
        {isEntityMasterPlan ? (
          <>
            <p className="text-xs text-amber-900 bg-amber-50 border border-amber-100 rounded-md p-3 mb-4 leading-relaxed">
              For <strong>Entity</strong> master plans, rules and constraints are fixed and{' '}
              <strong>cannot be edited</strong> here. Entities see the same values as read-only when
              choosing a plan.
            </p>
            {entityRulesPreviewPlan && (
              <PlanRulesAndConstraintsReadOnly
                plan={entityRulesPreviewPlan}
                pricingOption={entityFreeTrialPricingOption}
                defaultExpanded
              />
            )}
          </>
        ) : (
          <>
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
        
        {formData.userType !== 'entity' && (
          <div className="mb-4">
            <label htmlFor="includedCredits" className="block text-sm font-medium text-gray-700">
              Included Credits (on subscription activation)
            </label>
            <input
              type="number"
              id="includedCredits"
              name="includedCredits"
              min="0"
              value={formData.config.includedCredits ?? ''}
              onChange={handleConfigChange}
              placeholder="e.g. 150 for Day Pass, 0 for none"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">
              Leave empty to use the default for this period. Set <strong>0</strong> for plans with no
              signup credits.
            </p>
          </div>
        )}

        <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {(!formData.userType || formData.userType !== 'entity' || hasEntityFreeTrialOption) && (
          <div>
            <label htmlFor="maxHours" className="block text-sm font-medium text-gray-700">
              Max Covered Hours (per cycle)
              {formData.userType === 'entity' && hasEntityFreeTrialOption && (
                <span className="text-amber-700 font-semibold"> — required for free trial</span>
              )}
            </label>
            <input
              type="number"
              id="maxHours"
              name="maxHours"
              min="0"
              value={formData.config.maxHours ?? ''}
              onChange={handleConfigChange}
              placeholder="Day=6, Week=30, Month=120"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm"
            />
            <p className="mt-1 text-xs text-gray-500">
              {formData.userType === 'entity' ? (
                hasEntityFreeTrialOption ? (
                  <>
                    Shown to entities as <strong>included hours</strong> on free trial options only. Paid
                    pricing rows do not include hours.
                  </>
                ) : (
                  <>
                    Not used for paid-only entity plans. Add a free trial pricing row to configure trial
                    hours here.
                  </>
                )
              ) : (
                <>
                  Leave empty to use the default for this period. Day=6, Week=30, Month=120.
                </>
              )}
            </p>
          </div>
          )}
          <div>
            <label htmlFor="maxCoveredGuests" className="block text-sm font-medium text-gray-700">
              Max Covered Guests
            </label>
            <input
              type="number"
              id="maxCoveredGuests"
              name="maxCoveredGuests"
              min="0"
              value={formData.config.maxCoveredGuests ?? ''}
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
            value={formData.tier ?? 1}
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
          </>
        )}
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
