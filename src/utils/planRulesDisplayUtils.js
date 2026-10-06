/** Labels aligned with Admin Plan Rules & Constraints (PlanForm). */
export const PLAN_CAPABILITY_LABELS = {
  isMultiCity: 'Multi-City Access',
  canAccessPremiumVenues: 'Access Premium Venues',
  canAccessVipVenues: 'Access VIP Venues',
  waiveMandatoryFood: 'Waive Mandatory F&B Orders (VIP)',
  canAccessNetworking: 'Networking Hub Access (Premium/VIP)',
  canUseCreditsForFnB: 'Use Credits for F&B Orders (Premium/VIP)',
  canAccessMenu: 'Venue Menu Access (Premium/VIP)',
  canAccessEvents: 'WorkLeisure Events Access (VIP)',
  canSeeAvailableHours: 'See Available Hours',
  personalizedMenuRecommendations: 'Personalized Menu Recommendations',
};

export const PLAN_CAPABILITY_ORDER = [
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

export const tierLabel = (tier) => {
  const t = Number(tier);
  if (t === 3) return 'VIP (Tier 3)';
  if (t === 2) return 'Premium (Tier 2)';
  return 'Economical (Tier 1)';
};

const TIER_1_CAPABILITIES = { canSeeAvailableHours: true };
const TIER_2_CAPABILITIES = {
  ...TIER_1_CAPABILITIES,
  canAccessNetworking: true,
  canUseCreditsForFnB: true,
  canAccessMenu: true,
  canAccessPremiumVenues: true,
};
const TIER_3_CAPABILITIES = {
  ...TIER_2_CAPABILITIES,
  canAccessVipVenues: true,
  canAccessEvents: true,
  waiveMandatoryFood: true,
  personalizedMenuRecommendations: true,
};

const PERIOD_QUOTA_DEFAULTS = {
  day: { maxHours: 6, maxCoveredGuests: 2 },
  week: { maxHours: 30, maxCoveredGuests: 2 },
  month: { maxHours: 120, maxCoveredGuests: 2 },
  year: { maxHours: 120, maxCoveredGuests: 2 },
};

/** Preview capabilities when API effectiveCapabilities is unavailable (e.g. admin form). */
export const resolveEffectiveCapabilitiesForDisplay = ({
  tier = 1,
  config = {},
  effectiveCapabilities,
}) => {
  if (effectiveCapabilities && typeof effectiveCapabilities === 'object') {
    return effectiveCapabilities;
  }
  const t = Math.min(3, Math.max(1, Number(tier) || 1));
  const inherited =
    t === 3 ? TIER_3_CAPABILITIES : t === 2 ? TIER_2_CAPABILITIES : TIER_1_CAPABILITIES;
  const out = { ...inherited };
  PLAN_CAPABILITY_ORDER.forEach((key) => {
    if (typeof config[key] === 'boolean') out[key] = config[key];
  });
  return out;
};

export const resolvePlanQuotaPreview = ({ tier = 1, period = 'month', config = {}, planQuota }) => {
  if (planQuota) return planQuota;
  const defaults = PERIOD_QUOTA_DEFAULTS[period] || PERIOD_QUOTA_DEFAULTS.month;
  let maxHours =
    typeof config.maxHours === 'number' ? config.maxHours : defaults.maxHours;
  let maxCoveredGuests =
    typeof config.maxCoveredGuests === 'number'
      ? config.maxCoveredGuests
      : defaults.maxCoveredGuests;
  if (Number(tier) >= 2 && typeof config.maxHours !== 'number') maxHours = 6;
  if (Number(tier) >= 2 && typeof config.maxCoveredGuests !== 'number') maxCoveredGuests = 1;
  if (maxHours == null || maxHours <= 0) {
    return maxCoveredGuests != null ? { maxCoveredGuests } : null;
  }
  return { maxHours, maxCoveredGuests };
};

export const buildEntityRulesPreviewPlan = ({
  tier,
  period,
  config,
  effectiveCapabilities,
  planQuota,
  computedPlanIncludedHours,
}) => ({
  userType: 'entity',
  tier: Number(tier) || 1,
  period: period || 'month',
  config: config || {},
  effectiveCapabilities: {
    ...resolveEffectiveCapabilitiesForDisplay({
      tier,
      config,
      effectiveCapabilities,
    }),
    waiveMandatoryFood: true,
  },
  planQuota: resolvePlanQuotaPreview({ tier, period, config, planQuota }),
  computedPlanIncludedHours,
});

/** Matches backend / Subscription.jsx free-trial detection. */
const isPricingOptionFreeTrial = (option) => {
  if (!option) return false;
  if (option.isFreeTrial === true) return true;
  if (option.isFreeTrial === false) return false;
  return Number(option.price) === 0;
};

/**
 * Build read-only rows for entity-facing Plan Rules & Constraints UI.
 * @param {object} plan - plan document from API (effectiveCapabilities, planQuota, tier, config)
 * @param {object|null} pricingOption - selected pricing row (for trial hours)
 */
export const buildPlanRulesDisplay = (plan, pricingOption = null) => {
  if (!plan || plan.userType !== 'entity') return null;

  const capabilities = plan.effectiveCapabilities || plan.planCapabilities || {};
  const quota = plan.planQuota || null;
  const isTrial = isPricingOptionFreeTrial(pricingOption);

  const maxHours = isTrial
    ? pricingOption.computedIncludedHours ?? plan.computedPlanIncludedHours ?? quota?.maxHours
    : null;

  return {
    tier: plan.tier,
    tierLabel: tierLabel(plan.tier),
    maxCoveredGuests: quota?.maxCoveredGuests ?? plan.config?.maxCoveredGuests ?? null,
    maxCoveredHours: maxHours != null && Number.isFinite(Number(maxHours)) ? Number(maxHours) : null,
    showHours: Boolean(isTrial),
    capabilities: PLAN_CAPABILITY_ORDER.filter((key) => key !== 'waiveMandatoryFood').map((key) => ({
      key,
      label: PLAN_CAPABILITY_LABELS[key] || key,
      enabled: capabilities[key] === true,
    })),
  };
};
