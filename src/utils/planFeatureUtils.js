/** Legacy/default marketing line — not shown as a plan benefit (credits are configured separately). */
const CREDITS_INCLUDED_BENEFIT = /^\d+\s*credits?\s*included$/i;

/** WP day-pass marketing lines — not applicable to entity master plans. */
const MANDATORY_FOOD_ORDER_BENEFIT =
  /food ordering is (?:not )?(?:mandatory|compulsory)/i;

export const isAutoCreditsIncludedBenefit = (feature) => {
  if (feature == null) return false;
  return CREDITS_INCLUDED_BENEFIT.test(String(feature).trim());
};

export const isMandatoryFoodOrderBenefit = (feature) => {
  if (feature == null) return false;
  return MANDATORY_FOOD_ORDER_BENEFIT.test(String(feature).trim());
};

export const stripAutoCreditsIncludedBenefits = (features) => {
  if (!Array.isArray(features)) return features;
  return features.filter((f) => !isAutoCreditsIncludedBenefit(f));
};

export const stripMandatoryFoodOrderBenefits = (features) => {
  if (!Array.isArray(features)) return features;
  return features.filter((f) => !isMandatoryFoodOrderBenefit(f));
};

export const stripEntityPlanMarketingBenefits = (features) =>
  stripMandatoryFoodOrderBenefits(stripAutoCreditsIncludedBenefits(features));
