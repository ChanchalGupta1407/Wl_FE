const PLAN_ID_SUFFIX_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/** Standard: PLAN-YYYYMMDD-XXXXXX (uppercase alphanumeric suffix, no + or special chars). */
export const generateStandardPlanId = () => {
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  let randomSuffix = '';
  for (let i = 0; i < 6; i += 1) {
    randomSuffix += PLAN_ID_SUFFIX_CHARS[Math.floor(Math.random() * PLAN_ID_SUFFIX_CHARS.length)];
  }
  return `PLAN-${yyyy}${mm}${dd}-${randomSuffix}`;
};

/** Strip stray + characters and whitespace for display/storage. */
export const sanitizePlanId = (planId) => {
  if (planId == null) return '';
  return String(planId).replace(/\+/g, '').trim();
};
