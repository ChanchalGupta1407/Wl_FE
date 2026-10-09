import React, { useState, useEffect } from 'react';

import { useSelector, useDispatch } from 'react-redux';
import Icon from './Icon/Icon';
import { useLocation, useNavigate } from 'react-router-dom';
import toastService from '../utils/toastService';
import { openGatingModal } from '@/store/slices/uiSlice';
import { updateUser } from '@/store/slices/authSlice';

import {
  useGetSubscriptionPlansQuery,
  useCreateSubscriptionMutation,
  useChangeSubscriptionMutation,
} from '@services/entityManagerApi';
import {
  useVerifySubscriptionPaymentMutation,
  useGetPastPaymentsQuery,
  useGetSubscriptionStatusQuery,
  useCancelSubscriptionMutation,
} from '../store/services/subscriptionApi';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import Loading from './Loading';
import Button from './common/Button';
import { stripAutoCreditsIncludedBenefits, stripMandatoryFoodOrderBenefits } from '../utils/planFeatureUtils';

/** Matches backend: explicit isFreeTrial wins over ₹0 price. */
export const isPricingOptionFreeTrial = (option) => {
  if (!option) return false;
  if (option.isFreeTrial === true) return true;
  if (option.isFreeTrial === false) return false;
  return Number(option.price) === 0;
};

const resolveOptionFeatures = (pricingOption, planFeatures = [], planUserType) => {
  const base = planFeatures || [];
  let list =
    pricingOption?.features?.length > 0
      ? stripAutoCreditsIncludedBenefits(pricingOption.features)
      : stripAutoCreditsIncludedBenefits(base);
  if (planUserType === 'entity') {
    list = stripMandatoryFoodOrderBenefits(list);
  }
  return list;
};

const resolvePricingOptionDescription = (plan, pricingOption, groupedOption) => {
  const fromGrouped = groupedOption?.description?.trim?.();
  if (fromGrouped) return fromGrouped;
  const fromOption = pricingOption?.description?.trim?.();
  if (fromOption) return fromOption;
  return (plan?.description || plan?.desc || '').trim();
};

/** Human-readable billing period from pricing option duration (avoids "NaN month"). */
const formatPricingOptionPeriod = (option, planPeriod, trialOffer) => {
  if (trialOffer?.durationDays != null && Number.isFinite(Number(trialOffer.durationDays))) {
    const days = Number(trialOffer.durationDays);
    return `${days} day${days === 1 ? '' : 's'}`;
  }
  if (option?.label) return option.label;
  const raw = option?.duration;
  if (!raw) return planPeriod || null;
  const durStr = String(raw).toLowerCase().trim();
  const numMatch = durStr.match(/(\d+)/);
  const num = numMatch ? parseInt(numMatch[0], 10) : null;
  if (!Number.isFinite(num)) {
    return String(raw).replace(/_/g, ' ');
  }
  if (durStr.includes('day')) return `${num} day${num === 1 ? '' : 's'}`;
  if (durStr.includes('week')) return `${num} week${num === 1 ? '' : 's'}`;
  if (durStr.includes('year') || durStr.includes('yr')) return `${num} year${num === 1 ? '' : 's'}`;
  if (durStr.includes('month')) return `${num} month${num === 1 ? '' : 's'}`;
  return `${num} month${num === 1 ? '' : 's'}`;
};

const formatOfferDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const formatPricingOptionExpiryPreview = (option) => {
  if (!option?.computedExpiryPreview) return null;
  return formatOfferDate(option.computedExpiryPreview);
};

const resolveFreeTrialIncludedHours = (pricingOption, plan) => {
  const fromOption = pricingOption?.computedIncludedHours;
  if (fromOption != null && Number.isFinite(Number(fromOption))) {
    return Number(fromOption);
  }
  if (plan?.userType === 'entity') {
    const configured = plan?.config?.maxHours;
    if (typeof configured === 'number' && configured > 0) return configured;
  }
  return null;
};

/** Shown when entity selects a pricing row marked as Free Trial. */
export const FreeTrialOfferDetails = ({ pricingOption, plan, className = '', compact = false }) => {
  if (!isPricingOptionFreeTrial(pricingOption)) return null;

  const offer = pricingOption.trialOffer || {};
  const offerName = (offer.name || pricingOption.label || 'Free Trial').trim();
  const durationLabel = formatPricingOptionPeriod(pricingOption, plan?.period, offer);
  const includedHours = resolveFreeTrialIncludedHours(pricingOption, plan);
  const features = resolveOptionFeatures(pricingOption, plan?.features, plan?.userType);
  const expiryPreview = formatPricingOptionExpiryPreview(pricingOption);

  return (
    <div
      className={`rounded-xl border text-left border-amber-200 bg-amber-50/95 ${compact ? 'p-3' : 'p-4'} ${className}`}
    >
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 bg-amber-100 px-2 py-0.5 rounded">
          Free trial
        </span>
      </div>
      <p className={`font-bold text-amber-950 ${compact ? 'text-sm' : 'text-base'} mb-1`}>{offerName}</p>
      <ul className={`space-y-1.5 text-amber-950/90 ${compact ? 'text-xs' : 'text-sm'} mb-3`}>
        {durationLabel && (
          <li>
            <span className="font-semibold">Duration:</span> {durationLabel}
          </li>
        )}
        {includedHours != null && Number.isFinite(Number(includedHours)) && (
          <li>
            <span className="font-semibold">Included hours:</span> {Number(includedHours)}
            {plan?.userType === 'entity' ? '' : ' (from plan rules)'}
          </li>
        )}
        {includedHours == null && (
          <li className="text-amber-900/80">
            {plan?.userType === 'entity' ? (
              <>
                Included hours are not configured yet. Set <strong>Included hours (free trial)</strong> on
                the master plan form.
              </>
            ) : (
              <>
                Included hours are not configured yet. Set <strong>Max Covered Hours</strong> in the master
                plan rules.
              </>
            )}
          </li>
        )}
        {expiryPreview && (
          <li>
            <span className="font-semibold">End date (preview):</span> {expiryPreview}
            <span className="block text-[11px] text-amber-900/70 mt-0.5 font-normal">
              Calculated from trial duration ({pricingOption.computedTrialDurationDays ?? offer.durationDays ?? '—'}{' '}
              days) if you activate today.
            </span>
          </li>
        )}
        {!expiryPreview && durationLabel && (
          <li>
            <span className="font-semibold">Trial length:</span> {durationLabel} (expiry set automatically at activation)
          </li>
        )}
        <li>
          <span className="font-semibold">Price:</span> ₹0 (no payment required)
        </li>
      </ul>
      {features.length > 0 && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800/80 mb-2">
            Features
          </p>
          <ul className={`space-y-1 ${compact ? 'text-xs' : 'text-sm'} text-amber-950/90`}>
            {features.map((feature, idx) => (
              <li key={idx} className="flex gap-2">
                <span className="text-amber-600 shrink-0">•</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const resolveActivePricingOption = ({
  plan,
  options,
  selectedOptionKey,
  showOptions,
  activeDuration,
}) => {
  if (plan?.pricingOption) return plan.pricingOption;
  if (options?.length && selectedOptionKey) {
    return options.find((o) => o.optionKey === selectedOptionKey)?.pricingOption || null;
  }
  if (showOptions && plan?.pricingOptions?.length && activeDuration != null) {
    return plan.pricingOptions[activeDuration] || null;
  }
  return null;
};

const resolveSelectedPlanPrice = ({ plan, options, selectedOptionKey, showOptions, activeDuration }) => {
  if (options?.length && selectedOptionKey) {
    const opt = options.find((o) => o.optionKey === selectedOptionKey);
    if (opt) return Number(opt.price) || 0;
  }
  if (showOptions && plan?.pricingOptions?.length && activeDuration != null) {
    const po = plan.pricingOptions[activeDuration];
    if (po) return Number(po.price) || 0;
  }
  return Number(plan?.planPrice) || 0;
};

/** Remaining credit from current plan when upgrading to a higher plan mid-cycle. */
const isPlanUpgrade = (oldPlan, newPlan) => {
  if (!oldPlan || !newPlan) return false;

  const oldPrice = Number(oldPlan.planPrice) || 0;
  const newPrice = Number(newPlan.planPrice) || 0;

  if (newPrice < oldPrice) return false;

  const oldTier = Number(oldPlan.tier) || 1;
  const newTier = Number(newPlan.tier) || 1;

  if (newTier !== oldTier) return newTier > oldTier;

  return newPrice > oldPrice;
};

const computeUpgradePricing = (currentSubscription, selectedPlan) => {
  if (
    !currentSubscription ||
    currentSubscription.status !== 'active' ||
    currentSubscription.cancelled ||
    !selectedPlan ||
    selectedPlan._id === currentSubscription.plan?._id
  ) {
    return {
      proratedCredit: 0,
      effectivePrice: selectedPlan?.planPrice ?? 0,
      hasProration: false,
      isUpgrade: false,
    };
  }

  const oldPlan = currentSubscription.plan;
  if (!isPlanUpgrade(oldPlan, selectedPlan)) {
    return {
      proratedCredit: 0,
      effectivePrice: selectedPlan.planPrice,
      hasProration: false,
      isUpgrade: false,
    };
  }

  // The user explicitly requested NO PRORATION for any plan switch.
  // "dont make it less for any plan"
  // Therefore, the effective price is always the full new plan price,
  // and no prorated credit is ever applied.
  return { 
    proratedCredit: 0, 
    effectivePrice: selectedPlan.planPrice, 
    hasProration: false, 
    isUpgrade: true 
  };
};

export const PlanCard = ({
  plan,
  options = null,
  selectedOptionKey = null,
  onOptionSelect = null,
  hoveredPlan,
  setHoveredPlan = () => { },
  showAllFeatures,
  setShowAllFeatures,
  isProfessional = false,
  isBasicPayAsYouGo = () => false,
  setSelectedPlan = () => { },
  setShowUpgradeModal = () => { },
  navigate = () => { },
  isPreview = false,
  isCurrentPlan = false,
  currentSubscription = null,
  selectedDuration = null,
  onDurationSelect = null,
  showOptions = false,
}) => {
  const [localShowAllFeatures, setLocalShowAllFeatures] = useState(false);
  const [localSelectedDuration, setLocalSelectedDuration] = useState(0);

  const activeDuration = selectedDuration !== null ? selectedDuration : localSelectedDuration;

  const activePricingOption = resolveActivePricingOption({
    plan,
    options,
    selectedOptionKey,
    showOptions,
    activeDuration,
  });

  const selectedGroupedOption =
    options?.length && selectedOptionKey
      ? options.find((o) => o.optionKey === selectedOptionKey)
      : null;
  const cardDescription = resolvePricingOptionDescription(
    plan,
    activePricingOption,
    selectedGroupedOption,
  );

  const handleDurationSelect = (idx) => {
    if (onDurationSelect) {
      onDurationSelect(idx);
    } else {
      setLocalSelectedDuration(idx);
    }
  };

  const isFeaturesExpanded = showAllFeatures ? showAllFeatures[plan.planId] : localShowAllFeatures;

  const hasSelectablePricing =
    (options && options.length > 0) ||
    (showOptions && plan.pricingOptions && plan.pricingOptions.length > 0);
  /** Quote-only plans without pricing rows — not entity plans that use custom pricing options. */
  const isContactUsOnly = Boolean(plan.isCustomPricing && !hasSelectablePricing);

  const toggleFeatures = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (setShowAllFeatures) {
      setShowAllFeatures((prev) => ({
        ...prev,
        [plan.planId]: !prev[plan.planId],
      }));
    } else {
      setLocalShowAllFeatures(!localShowAllFeatures);
    }
  };

  return (
    <div
      key={plan.planId}
      className={`relative group cursor-pointer transition-all duration-500 transform ${!isPreview && 'hover:scale-105'} ${hoveredPlan === plan.planId ? 'z-10' : ''
        }`}
      onMouseEnter={() => setHoveredPlan(plan.planId)}
      onMouseLeave={() => setHoveredPlan(null)}
      style={{
        minWidth: isPreview ? '300px' : 'auto',
        maxWidth: isPreview ? '350px' : 'auto',
        margin: isPreview ? '0 auto' : '0',
      }}
    >
      {/* Glowing background effect */}
      <div
        style={{ backgroundColor: plan.displayColor }}
        className={`absolute inset-0 rounded-3xl opacity-0 ${!isPreview && 'group-hover:opacity-20'} transition-opacity duration-500 blur-xl`}
      ></div>

      <div
        className={`relative rounded-3xl p-8 shadow-2xl border-2 transition-all duration-500 overflow-hidden group`}
        style={{
          background: plan.displayColor
            ? `linear-gradient(135deg, ${plan.displayColor}20 0%, ${plan.displayColor}05 100%)`
            : `linear-gradient(135deg, #f1f5f9 0%, #f8fafc 100%)`,
          borderColor: plan.displayColor || '#e2e8f0',
          backdropFilter: 'blur(12px)',
        }}
      >
        {/* Decorative mesh gradient */}
        <div
          className="absolute top-0 right-0 w-32 h-32 opacity-20 blur-3xl rounded-full"
          style={{ backgroundColor: plan.displayColor || '#14b8a6' }}
        ></div>
        <div
          className="absolute bottom-0 left-0 w-32 h-32 opacity-10 blur-3xl rounded-full"
          style={{ backgroundColor: plan.displayColor || '#14b8a6' }}
        ></div>

        {/* Badge */}
        {plan.badge && (
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-20">
            <div
              style={{ backgroundColor: plan.displayColor }}
              className={`text-white px-6 py-2 rounded-full text-xs font-bold shadow-lg`}
            >
              {plan.badge}
            </div>
          </div>
        )}

        {/* Popular indicator */}
        {plan.popular && (
          <div className="flex items-center gap-2 mb-6 relative z-10">
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
            <span className="text-[#0d9488] font-bold text-xs uppercase tracking-widest flex items-center gap-1.5 bg-emerald-50 px-3 py-1 rounded-full shadow-sm border border-emerald-100">
              <Icon name="Users" className="w-4 h-4 md:w-5 md:h-5" />
              Most Popular
            </span>
            <div className="flex-1 h-px bg-gradient-to-r from-transparent via-emerald-300 to-transparent"></div>
          </div>
        )}

        {/* Plan name & description */}
        <div className="text-center mb-6 relative z-10">
          <h3 className="text-lg md:text-xl font-bold mb-3 text-slate-800 tracking-tight">{plan.name}</h3>
          {cardDescription && (
            <div className="text-left px-2 rounded-xl bg-white/50 border border-slate-100/80 p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Description</p>
              <p className="text-slate-600 font-medium text-xs md:text-sm leading-relaxed text-center sm:text-left">
                {cardDescription}
              </p>
            </div>
          )}
        </div>

        {/* Pricing */}
        <div className="text-center mb-8 relative z-10">
          {isContactUsOnly ? (
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-xl md:text-2xl font-extrabold text-slate-800">Contact Us</span>
            </div>
          ) : options && options.length > 0 ? (
            <div className="space-y-3">
              {options.map((option) => {
                const isChecked = selectedOptionKey
                  ? selectedOptionKey === option.optionKey
                  : selectedDuration === option.duration;
                return (
                  <label
                    key={option.optionKey}
                    onClick={(e) => e.stopPropagation()}
                    className={`flex items-center justify-between p-3.5 rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
                      isChecked
                        ? 'bg-white shadow-md border-teal-600 ring-2 ring-teal-500/20'
                        : 'border-slate-200/80 bg-white/60 hover:bg-white/90'
                    }`}
                    style={{
                      borderColor: isChecked ? (plan.displayColor || '#14b8a6') : '#e2e8f0',
                      boxShadow: isChecked ? `0 4px 14px 0 ${(plan.displayColor || '#14b8a6')}20` : 'none',
                    }}
                  >
                    <div className="flex items-center gap-2.5 text-left">
                      <input
                        type="radio"
                        name={`duration-${plan.planId || plan._id || option.optionKey}`}
                        checked={isChecked}
                        onChange={() => {
                          if (onOptionSelect) onOptionSelect(option);
                          else if (onDurationSelect) onDurationSelect(option.duration);
                        }}
                        className="w-4 h-4 text-teal-600 focus:ring-teal-500 shrink-0 cursor-pointer"
                        style={{ accentColor: plan.displayColor || '#14b8a6' }}
                      />
                      <span className="font-bold text-xs md:text-sm text-slate-800 leading-tight flex flex-col">
                        {option.label}
                        {option.pricingOption && isPricingOptionFreeTrial(option.pricingOption) && (
                          <span className="text-[10px] font-bold text-amber-800 mt-0.5">Free trial option</span>
                        )}
                        {formatPricingOptionExpiryPreview(option) && (
                          <span className="text-[10px] text-slate-500 font-medium">
                            Expires {formatPricingOptionExpiryPreview(option)} (if activated today)
                          </span>
                        )}
                      </span>
                    </div>
                    <span className="font-extrabold text-slate-900 tracking-tight shrink-0 ml-2 text-xs md:text-sm">
                      {Number(option.price) === 0 ? (
                        <span className="text-emerald-700 bg-emerald-100/90 px-2.5 py-1 rounded-lg font-extrabold text-xs">FREE</span>
                      ) : (
                        `₹${Number(option.price).toLocaleString()}`
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          ) : showOptions && plan.pricingOptions && plan.pricingOptions.length > 0 ? (
          <div className="space-y-3">
              {plan.pricingOptions.map((option, idx) => (
                <label 
                  key={`${plan._id || plan.planId || 'plan'}-opt-${idx}`}
                  className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-300 ${
                    activeDuration === idx 
                      ? 'bg-white shadow-md' 
                      : 'border-slate-200 bg-white/60 hover:bg-white/90'
                  } cursor-pointer`}
                  style={{
                    borderColor: activeDuration === idx ? (plan.displayColor || '#14b8a6') : '#e2e8f0',
                    boxShadow: activeDuration === idx ? `0 4px 14px 0 ${(plan.displayColor || '#14b8a6')}20` : 'none'
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDurationSelect(idx);
                  }}
                >
                  <div className="flex items-center gap-2">
                    <input 
                      type="radio" 
                      name={`duration-${plan.planId || plan._id}`}
                      checked={activeDuration === idx}
                      onChange={() => handleDurationSelect(idx)}
                      className="w-4 h-4 shrink-0"
                      style={{ accentColor: plan.displayColor || '#14b8a6' }}
                    />
                    <span className="font-semibold text-sm text-slate-700 text-left leading-tight flex flex-col">
                      {option.label}
                      {isPricingOptionFreeTrial(option) && (
                        <span className="text-[10px] font-bold text-amber-800 mt-0.5">Free trial option</span>
                      )}
                      {formatPricingOptionExpiryPreview(option) && (
                        <span className="text-xs text-slate-500 font-medium">
                          Expires {formatPricingOptionExpiryPreview(option)} (if activated today)
                        </span>
                      )}
                    </span>
                  </div>
                  <span className="font-extrabold text-slate-900 tracking-tight shrink-0 ml-2">
                    {option.price === 0 ? 'FREE' : `₹${option.price.toLocaleString()}`}
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-center gap-1 mb-1">
                <span className="text-xs md:text-sm font-bold text-slate-400 self-start mt-1">₹</span>
                <span className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                  {plan.planPrice}
                </span>
                <span className="text-slate-500 font-bold self-end mb-1 text-xs md:text-sm">/{plan.period}</span>
              </div>
              {plan.originalPrice && (
                <div className="flex items-center justify-center gap-2">
                  <span className="text-xs md:text-sm text-slate-400 line-through font-medium">
                    {plan.originalPrice}
                  </span>
                </div>
              )}
            </>
          )}
          {activePricingOption && isPricingOptionFreeTrial(activePricingOption) && (
            <FreeTrialOfferDetails
              pricingOption={activePricingOption}
              plan={plan}
              className="mt-4 text-left"
              compact={isPreview}
            />
          )}
        </div>

        {/* Food Ordering Requirement Badge — WP day passes only (not entity master plans) */}
        {plan.userType !== 'entity' &&
          (() => {
          const isFoodWaived =
            plan.config?.waiveMandatoryFood === true ||
            plan.tier >= 3 ||
            Number(plan.planPrice) === 799;
          return isFoodWaived ? (
            <div className="mb-6 text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200 shadow-sm">
                <span>✨</span> Food ordering is not compulsory
              </span>
            </div>
          ) : (
            <div className="mb-6 text-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 bg-amber-50 px-3.5 py-1.5 rounded-full border border-amber-200 shadow-sm">
                <span>🍔</span> Food ordering is compulsory
              </span>
            </div>
          );
        })()}

        {/* Key features */}
        <div className="space-y-4 mb-10 relative z-10">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2">Features</p>
          {(() => {
            let activeFeatures = stripAutoCreditsIncludedBenefits(plan.features || []);
            // Grouped entity cards pass `options` + selectedOptionKey; prefer that over
            // plan.pricingOptions[activeDuration] (localSelectedDuration defaults to 0).
            if (options && options.length > 0 && selectedOptionKey) {
              const selectedOpt = options.find(o => o.optionKey === selectedOptionKey);
              const optionFeatures = selectedOpt
                ? resolveOptionFeatures(
                    selectedOpt.pricingOption,
                    selectedOpt.plan?.features,
                    selectedOpt.plan?.userType || plan.userType,
                  )
                : [];
              if (optionFeatures.length > 0) {
                activeFeatures = optionFeatures;
              }
            } else if (
              activeDuration !== null &&
              activeDuration !== undefined &&
              plan.pricingOptions &&
              plan.pricingOptions[activeDuration]
            ) {
              const optFeatures = stripAutoCreditsIncludedBenefits(
                plan.pricingOptions[activeDuration].features,
              );
              if (optFeatures && optFeatures.length > 0) {
                activeFeatures = optFeatures;
              }
            }
            
            if (!activeFeatures.length) {
              return (
                <p className="text-xs text-slate-500 italic px-2">No features listed for this option.</p>
              );
            }

            return (
              <>
                {((isFeaturesExpanded ? activeFeatures : activeFeatures.slice(0, 3)) || []).map(
                  (feature, idx) => (
                    <div key={`${plan.planId || plan._id || 'plan'}-feat-${idx}`} className="flex items-start gap-3 justify-start px-2">
                      <div
                        style={{ backgroundColor: plan.displayColor }}
                        className={`w-8 h-8 md:w-10 md:h-10 rounded-full flex-shrink-0 flex items-center justify-center shadow-sm mt-0.5`}
                      >
                        <Icon name="CheckmarkWhite" className="w-4 h-4 md:w-5 md:h-5" />
                      </div>
                      <span className="text-slate-700 text-xs md:text-sm font-medium leading-tight">{feature}</span>
                    </div>
                  ),
                )}
                {activeFeatures.length > 3 && (
                  <Button
                    onClick={toggleFeatures}
                    className="text-xs font-bold text-[#0d9488] hover:text-teal-700 transition-colors w-full flex items-center justify-center gap-1 mt-2"
                  >
                    {isFeaturesExpanded ? 'Show less ↑' : `+${activeFeatures.length - 3} more features ↓`}
                  </Button>
                )}
              </>
            );
          })()}
        </div>

        {/* CTA Button */}
        {(() => {
          const getPlanRank = (period) => {
            const lowerPeriod = period?.toLowerCase() || '';
            if (lowerPeriod.includes('day')) return 1;
            if (lowerPeriod.includes('week')) return 2;
            if (lowerPeriod.includes('month')) return 3;
            if (lowerPeriod.includes('year')) return 4;
            return 0;
          };

          const isUpgrade = currentSubscription?.status === 'active' && 
            !currentSubscription.cancelled && 
            !isCurrentPlan && 
            getPlanRank(plan.period) > getPlanRank(currentSubscription.plan?.period);

          const isChangePlan = currentSubscription?.status === 'active' && 
            !currentSubscription.cancelled && 
            !isCurrentPlan && 
            getPlanRank(plan.period) <= getPlanRank(currentSubscription.plan?.period);

          return (
            <Button
              onClick={() => {
                if (isPreview || isCurrentPlan) return;
                if (isContactUsOnly) {
                  navigate('/contact-us', { state: { planId: plan._id, planName: plan.name } });
                } else {
                  const pricingOption = resolveActivePricingOption({
                    plan,
                    options,
                    selectedOptionKey,
                    showOptions,
                    activeDuration,
                  });
                  const planPrice = resolveSelectedPlanPrice({
                    plan,
                    options,
                    selectedOptionKey,
                    showOptions,
                    activeDuration,
                  });
                  setSelectedPlan({
                    ...plan,
                    planPrice,
                    pricingOption: pricingOption || undefined,
                  });
                  setShowUpgradeModal(true);
                }
              }}
              disabled={isPreview || isCurrentPlan}
              className={`w-full py-3 md:py-3.5 rounded-2xl font-bold text-xs md:text-sm lg:text-base uppercase tracking-wider transition-all duration-300 transform ${!isPreview && !isCurrentPlan && 'hover:scale-[1.02] active:scale-95'} focus:outline-none focus:ring-4 ${isCurrentPlan
                ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none border-transparent'
                : plan.recommended
                  ? `text-white shadow-xl ${!isPreview && 'hover:shadow-2xl hover:brightness-110'} focus:ring-teal-200`
                  : `border-2 border-teal-600 text-[#0d9488] ${!isPreview && 'hover:border-teal-700'} bg-emerald-50/50 ${!isPreview && 'hover:bg-emerald-100'} focus:ring-teal-100`
                }`}
              style={plan.recommended && !isCurrentPlan ? { backgroundColor: plan.displayColor } : {}}
            >
              {isCurrentPlan
                ? 'Current Plan'
                : isContactUsOnly
                  ? 'Contact Us'
                  : isUpgrade
                    ? 'Upgrade Plan'
                    : isChangePlan
                      ? 'Change Plan'
                      : plan.recommended
                        ? 'Get Started Now'
                        : 'Choose Plan'}
            </Button>
          );
        })()}
      </div>
    </div>
  );
};

export default function Subscription({ userType, isLandingPage = false }) {
  const dispatch = useDispatch();
  const { isAuthenticated, token, user: authUser } = useSelector((state) => state.auth);

  const { data: userDetailsData } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated,
  });
  const currentUser = userDetailsData?.data?.user || authUser;

  const {
    data: plansData,
    isLoading: isLoadingPlans,
    isError: isErrorPlans,
  } = useGetSubscriptionPlansQuery(userType);

  // Fetch entity plans separately to show them on the WP landing page
  const { data: entityPlansData } = useGetSubscriptionPlansQuery('entity', {
    skip: userType !== 'individual' || !isLandingPage,
  });

  const {
    data: statusData,
    isLoading: isLoadingStatus,
    isError: isErrorStatus,
  } = useGetSubscriptionStatusQuery(undefined, { skip: !isAuthenticated });
  const [createSubscription, { isLoading: isCreatingSubscription }] =
    useCreateSubscriptionMutation();
  const [changeSubscription, { isLoading: isChangingSubscription }] =
    useChangeSubscriptionMutation();
  const [verifySubscriptionPayment, { isLoading: isVerifyingPayment }] = useVerifySubscriptionPaymentMutation();
  const { data: pastPaymentsData, isLoading: isLoadingPastPayments } = useGetPastPaymentsQuery(
    undefined,
    { skip: !isAuthenticated },
  );
  const [cancelSubscription, { isLoading: isCancellingSubscription }] =
    useCancelSubscriptionMutation();

  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [hoveredPlan, setHoveredPlan] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [showAllFeatures, setShowAllFeatures] = useState({});
  const [showAllReviewFeatures, setShowAllReviewFeatures] = useState(false);
  const [selectedCardOptions, setSelectedCardOptions] = useState({});
  const [selectedEntityCardOptions, setSelectedEntityCardOptions] = useState({});

  const plans = plansData?.data || [];

  const entityGroupedCards = React.useMemo(() => {
    if (userType !== 'entity' || !plans || plans.length === 0) return null;

    const groupsMap = {};

    plans.forEach((plan) => {
      const nameLower = (plan.name || '').toLowerCase().trim();
      const tier = Number(plan.tier);

      let groupKey = null;
      let groupTitle = plan.name;

      if (nameLower.includes('economical')) {
        groupKey = 'economical';
        groupTitle = 'Economical';
      } else if (nameLower.includes('premium')) {
        groupKey = 'premium';
        groupTitle = 'Premium';
      } else if (nameLower.includes('vip')) {
        groupKey = 'vip';
        groupTitle = 'VIP';
      } else if (tier === 3) {
        groupKey = 'vip';
        groupTitle = 'VIP';
      } else if (tier === 2) {
        groupKey = 'premium';
        groupTitle = 'Premium';
      } else {
        groupKey = plan._id || plan.planId || nameLower;
        groupTitle = plan.name;
      }

      if (!groupsMap[groupKey]) {
        groupsMap[groupKey] = {
          groupId: groupKey,
          title: groupTitle,
          plans: [],
        };
      }
      groupsMap[groupKey].plans.push(plan);
    });

    return Object.values(groupsMap).map((group) => {
      const options = [];

      group.plans.forEach((plan) => {
        if (plan.pricingOptions && plan.pricingOptions.length > 0) {
          plan.pricingOptions.forEach((opt, idx) => {
            options.push({
              optionKey: `${plan._id || plan.planId}-opt-${idx}`,
              label: opt.label || opt.duration || plan.name,
              price: Number(opt.price) || 0,
              duration: opt.duration || opt.label,
              computedExpiryPreview: opt.computedExpiryPreview,
              period: opt.duration || plan.period || 'custom',
              description: opt.description || '',
              plan: plan,
              pricingOption: opt,
              features: resolveOptionFeatures(opt, plan.features, plan.userType),
            });
          });
        } else {
          options.push({
            optionKey: plan._id || plan.planId,
            label: plan.name || `${plan.period || 'Month'} Plan`,
            price: Number(plan.planPrice) || 0,
            duration: plan.period,
            description: plan.description || '',
            expiryDate: null,
            period: plan.period || 'month',
            plan: plan,
            features: plan.features || [],
          });
        }
      });

      options.sort((a, b) => a.price - b.price);

      const primaryPlan = group.plans.find((p) => p.isRecommended) || group.plans[0];

      return {
        groupId: group.groupId,
        name: group.title,
        tier: primaryPlan.tier,
        displayColor: primaryPlan.displayColor || (group.groupId === 'economical' ? '#14b8a6' : group.groupId === 'premium' ? '#8b5cf6' : group.groupId === 'vip' ? '#f59e0b' : '#0d9488'),
        badge: primaryPlan.badge,
        popular: primaryPlan.popular || primaryPlan.isRecommended,
        recommended: primaryPlan.isRecommended,
        description: primaryPlan.description,
        features: primaryPlan.features,
        config: primaryPlan.config,
        options: options,
        primaryPlan: primaryPlan,
        plans: group.plans,
      };
    });
  }, [plans, userType]);

  // Build tiered entity plan cards for the WP landing page
  const entityPlansForLanding = entityPlansData?.data || [];
  const entityGroupedCardsForLanding = React.useMemo(() => {
    if (userType !== 'individual' || !entityPlansForLanding || entityPlansForLanding.length === 0) return null;

    const groupsMap = {};

    entityPlansForLanding.forEach((plan) => {
      const nameLower = (plan.name || '').toLowerCase().trim();
      const tier = Number(plan.tier);

      let groupKey = null;
      let groupTitle = plan.name;

      if (nameLower.includes('economical')) {
        groupKey = 'economical';
        groupTitle = 'Economical';
      } else if (nameLower.includes('premium')) {
        groupKey = 'premium';
        groupTitle = 'Premium';
      } else if (nameLower.includes('vip')) {
        groupKey = 'vip';
        groupTitle = 'VIP';
      } else if (tier === 3) {
        groupKey = 'vip';
        groupTitle = 'VIP';
      } else if (tier === 2) {
        groupKey = 'premium';
        groupTitle = 'Premium';
      } else {
        groupKey = plan._id || plan.planId || nameLower;
        groupTitle = plan.name;
      }

      if (!groupsMap[groupKey]) {
        groupsMap[groupKey] = { groupId: groupKey, title: groupTitle, plans: [] };
      }
      groupsMap[groupKey].plans.push(plan);
    });

    return Object.values(groupsMap).map((group) => {
      const options = [];

      group.plans.forEach((plan) => {
        if (plan.pricingOptions && plan.pricingOptions.length > 0) {
          plan.pricingOptions.forEach((opt, idx) => {
            options.push({
              optionKey: `entity-${plan._id || plan.planId}-opt-${idx}`,
              label: opt.label || opt.duration || plan.name,
              price: Number(opt.price) || 0,
              duration: opt.duration || opt.label,
              computedExpiryPreview: opt.computedExpiryPreview,
              period: opt.duration || plan.period || 'custom',
              description: opt.description || '',
              plan: plan,
              pricingOption: opt,
              features: resolveOptionFeatures(opt, plan.features, plan.userType),
            });
          });
        } else {
          options.push({
            optionKey: `entity-${plan._id || plan.planId}`,
            label: plan.name || `${plan.period || 'Month'} Plan`,
            price: Number(plan.planPrice) || 0,
            duration: plan.period,
            expiryDate: null,
            period: plan.period || 'month',
            plan: plan,
            features: plan.features || [],
          });
        }
      });

      options.sort((a, b) => a.price - b.price);

      const primaryPlan = group.plans.find((p) => p.isRecommended) || group.plans[0];

      return {
        groupId: `entity-landing-${group.groupId}`,
        name: group.title,
        tier: primaryPlan.tier,
        displayColor: primaryPlan.displayColor || (group.groupId === 'economical' ? '#14b8a6' : group.groupId === 'premium' ? '#8b5cf6' : group.groupId === 'vip' ? '#f59e0b' : '#0d9488'),
        badge: primaryPlan.badge,
        popular: primaryPlan.popular || primaryPlan.isRecommended,
        recommended: primaryPlan.isRecommended,
        description: primaryPlan.description,
        features: primaryPlan.features,
        config: primaryPlan.config,
        options: options,
        primaryPlan: primaryPlan,
        plans: group.plans,
      };
    });
  }, [entityPlansForLanding, userType]);

  const currentSubscription = statusData?.data;

  // Determine the actual price paid for the current subscription.
  // Priority: 1) lastPayment.amount (set on payment capture)
  //           2) price from the selected pricingOption (matched by pricingOptionId)
  //           3) plan's base planPrice as fallback
  const currentSubscriptionMatchedOption = React.useMemo(() => {
    if (!currentSubscription?.pricingOptionId || !currentSubscription?.plan?.pricingOptions?.length) {
      return null;
    }
    return currentSubscription.plan.pricingOptions.find(
      (opt) => String(opt._id) === String(currentSubscription.pricingOptionId),
    );
  }, [currentSubscription]);

  const currentSubscriptionDetails = React.useMemo(() => {
    if (!currentSubscription) {
      return { description: '', features: [] };
    }

    let features = currentSubscription.plan?.features || [];
    let description =
      (currentSubscriptionMatchedOption?.description || '').trim() ||
      (currentSubscription.plan?.description || '').trim();

    if (currentSubscription.isTrial && currentSubscription.trialOffer?.description?.trim()) {
      description = currentSubscription.trialOffer.description.trim();
    }

    if (!currentSubscription.isTrial && currentSubscriptionMatchedOption?.features?.length) {
      features = currentSubscriptionMatchedOption.features;
    } else if (currentSubscription.isTrial && currentSubscriptionMatchedOption?.features?.length) {
      features = currentSubscriptionMatchedOption.features;
    } else if (currentSubscription.isTrial && currentSubscription.trialOffer?.features?.length) {
      features = currentSubscription.trialOffer.features;
    }

    return {
      description,
      features:
        currentSubscription.plan?.userType === 'entity'
          ? stripMandatoryFoodOrderBenefits(stripAutoCreditsIncludedBenefits(features))
          : stripAutoCreditsIncludedBenefits(features),
    };
  }, [currentSubscription, currentSubscriptionMatchedOption]);

  const currentSubscriptionDisplayPrice = React.useMemo(() => {
    if (!currentSubscription) return null;
    if (currentSubscription.isTrial) return 0;
    if (currentSubscription.lastPayment?.amount != null) {
      return currentSubscription.lastPayment.amount;
    }
    if (currentSubscriptionMatchedOption?.price != null) {
      return Number(currentSubscriptionMatchedOption.price);
    }
    return currentSubscription.plan?.planPrice ?? null;
  }, [currentSubscription, currentSubscriptionMatchedOption]);

  const upgradePricing = computeUpgradePricing(currentSubscription, selectedPlan);
  const checkoutPrice =
    upgradePricing.hasProration && selectedPlan
      ? upgradePricing.effectivePrice
      : selectedPlan?.planPrice ?? 0;

  const location = useLocation();
  const pathname = location.pathname;

  const navigate = useNavigate();

  const showMinimal =
    pathname === '/working-professional' || pathname === '/entity' || pathname === '/organisation';

  const groupedPlans = React.useMemo(() => {
    if (!plans || plans.length === 0) return {};
    return plans.reduce((acc, plan) => {
      if (!acc[plan.userType]) {
        acc[plan.userType] = [];
      }
      acc[plan.userType].push(plan);
      return acc;
    }, {});
  }, [plans]);

  const handleUpgradeClick = async () => {
    if (!selectedPlan) return;

    if (!isAuthenticated) {
      dispatch(openGatingModal({ gatingType: 'auth', message: 'Please sign in to subscribe to a plan.' }));
      return;
    }

    try {
      let response;
      const payload = { planId: selectedPlan._id };
      if (selectedPlan.pricingOption?._id) {
        payload.pricingOptionId = selectedPlan.pricingOption._id;
      }

      const subscriptionIsChangeable =
        currentSubscription &&
        ['active', 'pending_cancellation'].includes(currentSubscription.status);

      const currentPlanId =
        currentSubscription?.plan?._id || currentSubscription?.plan || null;

      const isDifferentPlan =
        subscriptionIsChangeable &&
        currentPlanId &&
        String(selectedPlan._id) !== String(currentPlanId);

      const isDifferentPricingOption =
        subscriptionIsChangeable &&
        currentPlanId &&
        String(selectedPlan._id) === String(currentPlanId) &&
        payload.pricingOptionId &&
        String(payload.pricingOptionId) !== String(currentSubscription.pricingOptionId);

      if (isDifferentPlan || isDifferentPricingOption) {
        response = await changeSubscription({
          subscriptionId: currentSubscription._id,
          newPlanId: payload.planId,
          pricingOptionId: payload.pricingOptionId,
        }).unwrap();
      } else {
        response = await createSubscription(payload).unwrap();
      }

      if (response.data.razorpaySubscription || response.data.razorpayOrder) {
        const { razorpaySubscription, razorpayOrder, plan, subscription, proration } =
          response.data;
        const isOneTime = !!razorpayOrder;
        const payableAmount = isOneTime
          ? razorpayOrder.amount / 100
          : proration?.effectivePrice ?? plan.planPrice;

        const options = {
          key: import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: Math.round(payableAmount * 100),
          currency: 'INR',
          name: plan.name,
          description: isOneTime
            ? plan.description
            : `${plan.description || plan.name} — auto-renew; payment method is saved securely with Razorpay for future debits.`,
          ...(isOneTime ? {} : { subscription_id: razorpaySubscription?.id }),
          ...(isOneTime ? { order_id: razorpayOrder?.id } : {}),

          handler: async function (response) {
            try {
              const verifyResponse = await verifySubscriptionPayment({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                subscriptionId: subscription._id,
              }).unwrap();
              toastService.success('Subscription activated successfully!');
              dispatch(updateUser({ isNewUser: false }));
              resetModal();
            } catch (err) {
              console.error('Failed to verify payment:', err);
              toastService.error(err?.data?.message || 'Failed to verify payment.');
            }
          },
          prefill: {
            name: currentUser?.name,
            email: currentUser?.email,
            contact: currentUser?.contact_no,
          },
          notes: {
            subscriptionId: subscription._id,
            planId: plan._id,
          },
          theme: {
            color: selectedPlan.displayColor || '#3399CC',
          },
          modal: {
            ondismiss: function () {
              console.log('Razorpay payment modal dismissed by user');
              // We could also do toastService.info("Payment cancelled") or state resets here
              toastService.info('Payment was cancelled.');
            },
          },
        };
        console.log("Razorpay checkout options:", options);

        if (!window || !window.Razorpay) {
          toastService.error('Payment gateway blocked by browser privacy settings. Please disable Advanced Tracking Protection or your ad-blocker temporarily to pay.');
          console.error('Razorpay SDK not loaded. Cannot create Razorpay instance.');
          return;
        }

        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        toastService.success('Subscription activated successfully!');
        resetModal();
      }
    } catch (err) {
      console.error('Failed to process subscription:', err);
    }
  };

  const handleCancelSubscription = async () => {
    if (!currentSubscription) return;
    try {
      await cancelSubscription(currentSubscription._id).unwrap();
      toastService.success('Subscription cancelled successfully.');
      setShowCancelModal(false);
    } catch (error) {
      toastService.apiError(error, 'Failed to cancel subscription. Please try again.');
    }
  };

  const resetModal = () => {
    setShowUpgradeModal(false);
    setSelectedPlan(null);
    setShowAllReviewFeatures(false);
  };

  const getCurrentPlan = () => {
    return (
      plans.find((plan) => plan.planId === currentSubscription?.planId) ||
      plans[1] || { color: 'from-gray-400 to-gray-500', features: [] }
    );
  };

  const hasAutoRenewActive = () => {
    if (currentSubscription?.cancelled) return false;
    const period = currentSubscription?.plan?.period;
    // Razorpay does not allow daily auto-debit (min 7 days)
    if (period === 'day') return false;
    if (currentSubscription?.autoRenewEnabled === false) return false;
    const billingType =
      currentSubscription?.billingType ?? currentSubscription?.plan?.billingType;
    if (billingType !== 'recurring') return false;
    if (['past_due', 'failed_payment', 'pending_payment'].includes(currentSubscription?.status)) {
      return false;
    }
    return true;
  };

  const getDaysUntilExpiry = () => {
    if (!currentSubscription?.endDate) return 0;
    const expiryDate = new Date(currentSubscription?.endDate);
    const today = new Date();
    const diffTime = expiryDate - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  /** Warn before manual renewal — not for Razorpay auto-debit, and scaled to plan period (day plans aren't "due" at 7 days). */
  const isExpiryNear = () => {
    if (currentSubscription?.cancelled) return false;
    if (!currentSubscription?.endDate) return false;
    if (hasAutoRenewActive()) return false;

    const diffDays = getDaysUntilExpiry();
    const period = currentSubscription?.plan?.period;
    const warningDays =
      period === 'day' ? 0 : period === 'week' ? 2 : period === 'year' ? 30 : 7;

    return diffDays <= warningDays;
  };

  const isProfessional = userType === 'individual';
  const isBasicPayAsYouGo = (plan) => {
    const n = (plan?.name || '').toLowerCase();
    return n.includes('basic') && (n.includes('pay as you go') || n.includes('pay-as-you-go'));
  };

  useEffect(() => {
    if (isProfessional && plans?.length) {
      const def = plans.find((p) => p.userType === 'individual' && isBasicPayAsYouGo(p));
      if (def) setSelectedPlan(def);
    }
  }, [isProfessional, plans]);

  useEffect(() => {
    let appendedScript;

    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => console.log('Razorpay SDK loaded successfully.');
      script.onerror = (error) => console.error('Error loading Razorpay SDK:', error);
      try { document.body.appendChild(script); } catch (e) { console.warn('Script injection blocked by privacy settings', e); }
      appendedScript = script;
    }

    return () => {
      if (appendedScript?.parentNode) {
        appendedScript.parentNode.removeChild(appendedScript);
      }
    };
  }, []);

  if (showMinimal) {
    return null;
  }

  if (isLoadingPlans || (isAuthenticated && isLoadingStatus)) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loading />
      </div>
    );
  }

  if (isErrorPlans) {
    return <div>Error loading subscription data. Please try again later.</div>;
  }

  return (
    <div className="min-h-screen overflow-y-hidden bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      {/* Hero Section */}
      <div className="text-center md:mb-6 mb-2">
        <div className="inline-flex items-center gap-2 bg-teal-50-to-emerbeld px-4 py-1 rounded-full text-xs md:text-sm font-medium text-gray-600 mb-4 mt-2 md:mt-4">
          <Icon name="StarFilled" className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
          Your trust is our first milestone
        </div>
        <h2 className="text-xl md:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-gray-600 via-[#14b8a6] to-[#0d9488] bg-clip-text text-transparent mb-4">
          {currentSubscription?.cancelled ? 'Subscription Cancelled' : 'Choose Your Perfect Plan'}
        </h2>
        <p className="text-xs md:text-sm lg:text-base text-gray-600 max-w-2xl mx-auto">
          {currentSubscription?.cancelled
            ? `Your plan will remain active until ${new Date(
              currentSubscription?.endDate,
            ).toLocaleDateString()}. You can renew or upgrade after this date.`
            : 'Scale your business with our powerful tools and dedicated support'}
        </p>
      </div>
      <div className="text-center text-gray-600 text-xs md:text-sm">
        <div className="flex justify-center items-center md:gap-8 gap-0 flex-wrap">
          <div className="flex items-center gap-2">
            <Icon name="Lock" className="w-8 h-8 md:w-10 md:h-10" />
            <span>SSL secured payments</span>
          </div>
          <div className="flex items-center gap-2 text-left md:text-center">
            <div className="shrink-0">
              <Icon name="UsersThemeColour" className="w-8 h-8 md:w-10 md:h-10" />
            </div>
            <span>Join us at the beginning of something exciting</span>
          </div>
        </div>
      </div>

      {/* Current Subscription Card */}
      {currentSubscription && currentSubscription?.status === 'active' && (
        <div className="max-w-5xl mx-auto mb-16">
          <div className="flex items-center justify-between mb-6 px-4">
            <h2 className="text-lg md:text-xl font-bold text-gray-800">Your Current Subscription</h2>
            {!currentSubscription?.cancelled && (
              <div
                style={{ backgroundColor: currentSubscription?.plan?.displayColor || '#10b981' }}
                className="text-white px-4 py-1.5 rounded-full text-xs font-bold shadow-md flex items-center gap-2"
              >
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                {currentSubscription?.isTrial ? 'FREE TRIAL ACTIVE' : 'ACTIVE PLAN'}
              </div>
            )}
          </div>

          <div className="bg-slate-50/90 backdrop-blur-xl rounded-[2.5rem] p-6 md:p-12 shadow-2xl border border-slate-200/60 relative overflow-hidden">
            <div
              className="absolute top-0 right-0 w-[400px] h-[400px] opacity-20 rounded-full blur-[100px] transform translate-x-1/4 -translate-y-1/4 pointer-events-none animate-pulse"
              style={{ backgroundColor: currentSubscription?.plan?.displayColor || '#10b981' }}
            ></div>
            <div
              className="absolute bottom-0 left-0 w-[300px] h-[300px] opacity-10 rounded-full blur-[80px] transform -translate-x-1/4 translate-y-1/4 pointer-events-none"
              style={{ backgroundColor: currentSubscription?.plan?.displayColor || '#10b981' }}
            ></div>

            <div className="grid md:grid-cols-12 gap-12 relative z-10">
              {/* Left Column: Plan Details & Features */}
              <div className="md:col-span-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-emerald-100/80 text-emerald-700 text-xs font-extrabold uppercase tracking-wider border border-emerald-200/50">
                      {currentSubscription?.isTrial ? 'Free Trial' : 'Current Tier'}
                    </span>
                    {currentSubscription?.isTrial && (
                      <span className="px-3 py-1 rounded-full bg-amber-100/90 text-amber-800 text-xs font-extrabold uppercase tracking-wider border border-amber-200/50">
                        Trial
                      </span>
                    )}
                  </div>
                  <h3 className="text-2xl md:text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">
                    {currentSubscription?.isTrial && currentSubscription?.trialOffer?.name
                      ? currentSubscription.trialOffer.name
                      : currentSubscription?.plan?.name || currentSubscription?.planName || 'Plan'}
                  </h3>
                  {currentSubscription?.isTrial &&
                    currentSubscription?.trialOffer?.name &&
                    currentSubscription?.plan?.name &&
                    currentSubscription.trialOffer.name !== currentSubscription.plan.name && (
                      <p className="text-xs text-slate-500 mb-3 font-medium">
                        Plan: {currentSubscription.plan.name}
                      </p>
                    )}
                  {(currentSubscription?.startDate || currentSubscription?.endDate) && (
                    <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg">
                      <div className="rounded-xl bg-white/80 border border-slate-200/80 px-4 py-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Start date</p>
                        <p className="text-sm font-bold text-slate-800">
                          {currentSubscription.startDate
                            ? new Date(currentSubscription.startDate).toLocaleDateString('en-GB')
                            : '—'}
                        </p>
                      </div>
                      <div className="rounded-xl bg-white/80 border border-slate-200/80 px-4 py-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {currentSubscription?.isTrial ? 'Trial ends' : 'End date'}
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {(currentSubscription.trialEndDate || currentSubscription.endDate)
                            ? new Date(
                                currentSubscription.trialEndDate || currentSubscription.endDate,
                              ).toLocaleDateString('en-GB')
                            : '—'}
                        </p>
                      </div>
                    </div>
                  )}
                  {currentSubscription?.isTrial && currentSubscription?.trialOffer && (
                    <div className="mb-8 rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-amber-50/40 p-5 md:p-6 shadow-sm">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase">
                          Status:{' '}
                          {currentSubscription.trialStatus === 'active' ? 'Active' : currentSubscription.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase">
                          FREE
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-800">
                        {currentSubscription.trialOffer.durationDays != null && (
                          <p>
                            <span className="font-bold text-slate-600">Duration: </span>
                            {currentSubscription.trialOffer.durationDays} days
                          </p>
                        )}
                        {currentSubscription.trialOffer.includedHours != null && (
                          <p>
                            <span className="font-bold text-slate-600">Benefits: </span>
                            {currentSubscription.trialOffer.includedHours} hours included
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {currentSubscriptionDetails.description && (
                    <div className="mb-8 rounded-xl bg-white/90 border border-slate-200/80 p-4 md:p-5 max-w-2xl">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                        Description
                      </p>
                      <p className="text-slate-700 text-sm md:text-base leading-relaxed font-medium">
                        {currentSubscriptionDetails.description}
                      </p>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-10">
                    {!currentSubscription?.isTrial && (
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs md:text-sm font-bold text-slate-400 self-start mt-2">INR</span>
                      <span className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                        {currentSubscriptionDisplayPrice ?? currentSubscription?.plan?.planPrice}
                      </span>
                      {(() => {
                        const displayPeriod = formatPricingOptionPeriod(
                          currentSubscriptionMatchedOption,
                          currentSubscription?.plan?.period,
                          null,
                        );
                        return displayPeriod ? (
                          <span className="text-base md:text-xl font-bold text-slate-400">
                            /{displayPeriod}
                          </span>
                        ) : null;
                      })()}
                    </div>
                    )}

                    {/* Quota Progress Display — free trial / WP quota only (not entity paid plans) */}
                    {currentSubscription?.totalHours != null &&
                      currentSubscription?.totalHours > 0 &&
                      (currentSubscription?.isTrial ||
                        currentSubscription?.plan?.userType !== 'entity') && (
                      <div className="flex flex-col items-end gap-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-slate-500">QUOTA</span>
                          <span
                            className={`text-sm md:text-base font-bold ${currentSubscription.remainingHours === 0 ? 'text-red-500' : 'text-emerald-600'}`}
                          >
                            {currentSubscription.remainingHours} / {currentSubscription.totalHours}{' '}
                            hrs
                          </span>
                        </div>
                        <div className="w-32 h-2 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-1000 ${currentSubscription.remainingHours === 0 ? 'bg-red-500' : 'bg-emerald-500'}`}
                            style={{
                              width: `${Math.min(100, (currentSubscription.remainingHours / currentSubscription.totalHours) * 100)}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">
                          Hours Remaining
                        </span>

                        {currentSubscription?.plan?.period === 'day' &&
                          currentSubscription.remainingHours < 2 && (
                            <Button
                              onClick={() => {
                                setSelectedPlan(currentSubscription.plan);
                                setShowUpgradeModal(true);
                              }}
                              className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg hover:shadow-slate-200"
                            >
                              Rebuy Day Pass
                            </Button>
                          )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Current Features */}
                <div className="pt-10 border-t border-slate-200/70 mt-auto">
                  <h4 className="font-bold text-slate-800 mb-2 text-xs md:text-sm tracking-tight flex items-center gap-2">
                    <div className="p-1.5 bg-yellow-100 rounded-lg">
                      <Icon name="StarFilled" className="w-4 h-4 md:w-5 md:h-5 text-yellow-500" />
                    </div>
                    Features included
                  </h4>
                  <p className="text-xs text-slate-500 mb-6 max-w-lg">
                    Everything you get with your {currentSubscription?.isTrial ? 'free trial' : 'current plan'}.
                  </p>
                  <div className="grid gap-5">
                    {(() => {
                      const activeFeatures = currentSubscriptionDetails.features || [];

                      if (!activeFeatures.length) {
                        return (
                          <p className="text-sm text-slate-500 italic">
                            No features listed for this plan. Contact support if you need details.
                          </p>
                        );
                      }

                      const featuresToShow = showAllFeatures[currentSubscription?.plan?.planId]
                        ? activeFeatures
                        : activeFeatures.length > 6
                          ? activeFeatures.slice(0, 6)
                          : activeFeatures;

                      return featuresToShow.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-4 group">
                        <div
                          style={{
                            backgroundColor: currentSubscription?.plan?.displayColor || '#10b981',
                          }}
                          className="w-8 h-8 md:w-10 md:h-10 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5 shadow-lg shadow-emerald-200/50 group-hover:rotate-12 transition-all duration-300"
                        >
                          <Icon name="CheckmarkWhite" className="w-4 h-4 md:w-5 md:h-5" />
                        </div>
                        <span className="text-slate-700 font-semibold leading-snug text-xs md:text-sm">
                          {feature}
                        </span>
                      </div>
                    ))})()}
                    {(currentSubscriptionDetails.features?.length || 0) > 6 && (
                      <button
                        onClick={() =>
                          setShowAllFeatures((prev) => ({
                            ...prev,
                            [currentSubscription?.plan?.planId]:
                              !prev[currentSubscription?.plan?.planId],
                          }))
                        }
                        className="text-xs font-bold text-[#0d9488] hover:text-teal-700 mt-2 flex items-center gap-2 transition-all w-max px-4 py-2 bg-teal-50 rounded-xl border border-teal-100 hover:-translate-y-0.5 active:translate-y-0"
                      >
                        {showAllFeatures[currentSubscription?.plan?.planId]
                          ? 'Show less ↑'
                          : `Show all ${currentSubscriptionDetails.features.length} features ↓`}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Column: High contrast Sub-panel */}
              <div className="md:col-span-5 flex flex-col justify-between space-y-10 bg-slate-900/5 backdrop-blur-md rounded-[2rem] p-6 md:p-10 border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.6)]">
                <div className="space-y-8">
                  {/* Expiry Info Card */}
                  <div
                    className={`p-5 rounded-2xl shadow-xl border-2 ${isExpiryNear()
                      ? 'bg-amber-50 border-amber-300 shadow-amber-100/50'
                      : 'bg-emerald-50 border-emerald-300 shadow-emerald-100/50'
                      }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-extrabold tracking-wider uppercase ${isExpiryNear() ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white'}`}
                      >
                        Status
                      </span>
                      <div className="flex h-3 w-3 relative">
                        <span
                          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isExpiryNear() ? 'bg-amber-400' : 'bg-emerald-400'}`}
                        ></span>
                        <span
                          className={`relative inline-flex rounded-full h-3 w-3 ${isExpiryNear() ? 'bg-amber-500' : 'bg-emerald-500'}`}
                        ></span>
                      </div>
                    </div>
                    <h5 className="font-bold text-slate-800 text-xs md:text-sm mb-1 leading-none uppercase">
                      {currentSubscription?.cancelled
                        ? 'Cancelled'
                        : isExpiryNear()
                          ? 'Renewal Pending'
                          : hasAutoRenewActive()
                            ? 'Auto-renew active'
                            : 'Active Sub'}
                    </h5>
                    <p
                      className={`text-xs md:text-sm font-bold ${isExpiryNear() ? 'text-amber-700' : 'text-emerald-700'}`}
                    >
                      {currentSubscription?.cancelled
                        ? `Till ${new Date(currentSubscription?.endDate).toLocaleDateString()}`
                        : isExpiryNear()
                          ? `${getDaysUntilExpiry()} days remaining`
                          : `${hasAutoRenewActive() ? 'Auto-renews on' : currentSubscription?.plan?.billingType === 'one_time' ? 'Expires on' : 'Renews on'} ${new Date(currentSubscription?.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                    </p>
                  </div>

                  {/* Premium Actions */}
                  <div className="space-y-4">
                    {!currentSubscription?.cancelled &&
                      currentSubscription?.plan?.period !== 'day' && (
                        <Button
                          onClick={() => {
                            setSelectedPlan({
                              ...currentSubscription?.plan,
                              planPrice: currentSubscriptionDisplayPrice ?? currentSubscription?.plan?.planPrice,
                            });
                            setShowAllReviewFeatures(false);
                            setShowUpgradeModal(true);
                          }}
                          className={`w-full py-4 rounded-2xl font-bold text-xs md:text-sm lg:text-base transition-all duration-300 shadow-xl hover:shadow-2xl hover:-translate-y-1 active:translate-y-0 ${isExpiryNear()
                            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white border-b-4 border-orange-700'
                            : 'bg-gradient-to-br from-teal-400 to-teal-600 text-white border-b-4 border-teal-800'
                            }`}
                        >
                          {isExpiryNear() ? 'RENEW MEMBERSHIP' : 'MANAGE PLAN'}
                        </Button>
                      )}

                    {currentSubscription &&
                      currentSubscription.status === 'active' &&
                      !currentSubscription.cancelled &&
                      !currentSubscription?.plan?.isCustomPricing &&
                      currentSubscription?.plan?.period !== 'day' && (
                        <Button
                          onClick={() => setShowCancelModal(true)}
                          className="w-full py-4 bg-transparent border-2 border-slate-300 text-slate-500 rounded-2xl hover:border-red-400 hover:text-red-500 hover:bg-red-50/50 transition-all duration-300 font-bold text-xs tracking-wider uppercase shadow-sm"
                          disabled={isCancellingSubscription}
                        >
                          {isCancellingSubscription ? 'Processing...' : 'End Subscription'}
                        </Button>
                      )}
                  </div>
                </div>

                {/* Past Payments */}
                <div className="pt-8 border-t border-slate-200/50">
                  <div className="flex items-center justify-between mb-5">
                    <h4 className="font-bold text-slate-800 uppercase text-xs">
                      Billing History
                    </h4>
                    <div className="p-1 bg-slate-200/50 rounded-md">
                      <Icon name="Document" className="w-4 h-4 md:w-5 md:h-5 text-slate-500" />
                    </div>
                  </div>

                  {isLoadingPastPayments ? (
                    <div className="space-y-3">
                      <div className="h-10 bg-slate-200/50 rounded-xl animate-pulse"></div>
                      <div className="h-10 bg-slate-200/50 rounded-xl animate-pulse"></div>
                    </div>
                  ) : pastPaymentsData?.data?.length > 0 ? (
                    <div className="space-y-3 max-h-52 overflow-y-auto pr-2 custom-scrollbar">
                      {pastPaymentsData.data.map((payment, idx) => (
                        <div
                          key={idx}
                          className="flex justify-between items-center bg-white/60 p-4 rounded-2xl border border-white shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-xl bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-400">
                              {idx + 1}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm md:text-base font-bold text-slate-800 leading-none mb-1">
                                ₹{payment.finalAmount ?? payment.amount}
                              </span>
                              <span className="text-xs font-medium text-slate-500 uppercase">
                                {new Date(payment.createdAt).toLocaleDateString('en-IN', {
                                  day: '2-digit',
                                  month: 'short',
                                })}
                              </span>
                            </div>
                          </div>
                          <span
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${payment.status === 'captured'
                              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                              : 'bg-red-100 text-red-700 border border-red-200'
                              }`}
                          >
                            {payment.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-10 bg-slate-200/20 rounded-3xl border-2 border-dashed border-slate-300/50 shadow-inner">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        No transaction records
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Cards */}
      {userType === 'entity' && entityGroupedCards ? (
        <div className="max-w-7xl mx-auto mt-2 md:mt-4">
          <h2 className="text-lg md:text-xl font-bold mb-4 md:mb-8 text-center">Entity Subscription Plans</h2>
          <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 mb-12">
            {entityGroupedCards.map((groupCard) => {
              const cardOptions = groupCard.options;
              const selectedOptionKey = selectedCardOptions[groupCard.groupId] || cardOptions[0]?.optionKey;
              const activeOption = cardOptions.find((o) => o.optionKey === selectedOptionKey) || cardOptions[0];

              const displayPlan = {
                ...groupCard.primaryPlan,
                _id: activeOption?.plan?._id || groupCard.primaryPlan._id,
                planId: activeOption?.plan?.planId || groupCard.primaryPlan.planId,
                name: groupCard.name,
                userType: 'entity',
                description:
                  activeOption?.description ||
                  activeOption?.pricingOption?.description ||
                  '',
                features:
                  activeOption?.features?.length > 0
                    ? activeOption.features
                    : groupCard.features,
                displayColor: groupCard.displayColor,
                badge: groupCard.badge,
                popular: groupCard.popular,
                recommended: groupCard.recommended,
                config: activeOption?.plan?.config ?? groupCard.config,
                effectiveCapabilities:
                  activeOption?.plan?.effectiveCapabilities ?? groupCard.primaryPlan?.effectiveCapabilities,
                planQuota: activeOption?.plan?.planQuota ?? groupCard.primaryPlan?.planQuota,
                computedPlanIncludedHours:
                  activeOption?.plan?.computedPlanIncludedHours ??
                  groupCard.primaryPlan?.computedPlanIncludedHours,
                planPrice: activeOption ? activeOption.price : groupCard.primaryPlan.planPrice,
                period: activeOption ? activeOption.period : groupCard.primaryPlan.period,
                selectedOption: activeOption,
                  pricingOption: activeOption?.pricingOption,
                };

              return (
                <PlanCard
                  key={groupCard.groupId}
                  plan={displayPlan}
                  options={cardOptions}
                  selectedOptionKey={selectedOptionKey}
                  onOptionSelect={(option) => {
                    setSelectedCardOptions((prev) => ({
                      ...prev,
                      [groupCard.groupId]: option.optionKey,
                    }));
                  }}
                  hoveredPlan={hoveredPlan}
                  setHoveredPlan={setHoveredPlan}
                  showAllFeatures={showAllFeatures}
                  setShowAllFeatures={setShowAllFeatures}
                  isProfessional={isProfessional}
                  isBasicPayAsYouGo={isBasicPayAsYouGo}
                  setSelectedPlan={setSelectedPlan}
                  setShowUpgradeModal={setShowUpgradeModal}
                  navigate={navigate}
                  isCurrentPlan={
                    currentSubscription?.plan?._id === displayPlan._id &&
                    !currentSubscription.cancelled &&
                    currentSubscription?.status === 'active'
                  }
                  currentSubscription={currentSubscription}
                />
              );
            })}
          </div>
        </div>
      ) : userType ? (
        <div className="max-w-7xl mx-auto mt-2 md:mt-4">
          <h2 className="text-lg md:text-xl font-bold mb-4 md:mb-8 text-center">All Available Plans</h2>
          <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 mb-12">
            {[...plans]
              .sort((a, b) => {
                const pa = Number(a.planPrice);
                const pb = Number(b.planPrice);
                const valA = Number.isFinite(pa) ? pa : Infinity;
                const valB = Number.isFinite(pb) ? pb : Infinity;
                if (valA < valB) return -1;
                if (valA > valB) return 1;
                return 0;
              })
              .map((plan, index) => (
                <PlanCard
                  key={plan.planId}
                  plan={plan}
                  hoveredPlan={hoveredPlan}
                  setHoveredPlan={setHoveredPlan}
                  showAllFeatures={showAllFeatures}
                  setShowAllFeatures={setShowAllFeatures}
                  isProfessional={isProfessional}
                  isBasicPayAsYouGo={isBasicPayAsYouGo}
                  setSelectedPlan={setSelectedPlan}
                  setShowUpgradeModal={setShowUpgradeModal}
                  navigate={navigate}
                  isCurrentPlan={
                    currentSubscription?.plan?._id === plan._id &&
                    !currentSubscription.cancelled &&
                    currentSubscription?.status === 'active'
                  }
                  currentSubscription={currentSubscription}
                  showOptions={true}
                />
              ))}
          </div>

          {/* Entity Plans section on WP landing page */}
          {userType === 'individual' && isLandingPage && entityGroupedCardsForLanding && entityGroupedCardsForLanding.length > 0 && (
            <div className="mt-12 border-t border-slate-200 pt-10">
              <h2 className="text-lg md:text-xl font-bold mb-2 text-center">Entity Plans</h2>
              <p className="text-xs md:text-sm text-gray-500 text-center mb-8">Plans for cafés &amp; restaurants joining the WorkLeisure network</p>
              <div className="max-w-6xl mx-auto grid gap-8 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 mb-12">
                {entityGroupedCardsForLanding.map((groupCard) => {
                  const cardOptions = groupCard.options;
                  const selectedOptionKey = selectedEntityCardOptions[groupCard.groupId] || cardOptions[0]?.optionKey;
                  const activeOption = cardOptions.find((o) => o.optionKey === selectedOptionKey) || cardOptions[0];

                  const displayPlan = {
                    ...groupCard.primaryPlan,
                    _id: activeOption?.plan?._id || groupCard.primaryPlan._id,
                    planId: activeOption?.plan?.planId || groupCard.primaryPlan.planId,
                    name: groupCard.name,
                    description:
                  activeOption?.description ||
                  activeOption?.pricingOption?.description ||
                  '',
                    features:
                      activeOption?.features?.length > 0
                        ? activeOption.features
                        : groupCard.features,
                    displayColor: groupCard.displayColor,
                    badge: groupCard.badge,
                    popular: groupCard.popular,
                    recommended: groupCard.recommended,
                    config: activeOption?.plan?.config ?? groupCard.config,
                    userType: 'entity',
                    effectiveCapabilities:
                      activeOption?.plan?.effectiveCapabilities ?? groupCard.primaryPlan?.effectiveCapabilities,
                    planQuota: activeOption?.plan?.planQuota ?? groupCard.primaryPlan?.planQuota,
                    computedPlanIncludedHours:
                      activeOption?.plan?.computedPlanIncludedHours ??
                      groupCard.primaryPlan?.computedPlanIncludedHours,
                    planPrice: activeOption ? activeOption.price : groupCard.primaryPlan.planPrice,
                    period: activeOption ? activeOption.period : groupCard.primaryPlan.period,
                    selectedOption: activeOption,
                  pricingOption: activeOption?.pricingOption,
                };

                  return (
                    <PlanCard
                      key={groupCard.groupId}
                      plan={displayPlan}
                      options={cardOptions}
                      selectedOptionKey={selectedOptionKey}
                      onOptionSelect={(option) => {
                        setSelectedEntityCardOptions((prev) => ({
                          ...prev,
                          [groupCard.groupId]: option.optionKey,
                        }));
                      }}
                      hoveredPlan={hoveredPlan}
                      setHoveredPlan={setHoveredPlan}
                      showAllFeatures={showAllFeatures}
                      setShowAllFeatures={setShowAllFeatures}
                      isProfessional={false}
                      isBasicPayAsYouGo={() => false}
                      setSelectedPlan={setSelectedPlan}
                      setShowUpgradeModal={setShowUpgradeModal}
                      navigate={navigate}
                      isCurrentPlan={false}
                      currentSubscription={currentSubscription}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-6xl mx-auto mb-12">
          {Object.keys(groupedPlans).map((type) => (
            <div key={type} className="mb-12">
              <h2 className="text-lg md:text-xl font-bold mb-8 text-center capitalize">{type} Plans</h2>
              <div className="grid gap-8 md:grid-cols-3">
                {[...(groupedPlans[type] || [])]
                  .sort((a, b) => {
                    const pa = Number(a.planPrice);
                    const pb = Number(b.planPrice);
                    const valA = Number.isFinite(pa) ? pa : Infinity;
                    const valB = Number.isFinite(pb) ? pb : Infinity;
                    if (valA < valB) return -1;
                    if (valA > valB) return 1;
                    return 0;
                  })
                  .map((plan) => (
                    <PlanCard
                      key={plan.planId}
                      plan={plan}
                      hoveredPlan={hoveredPlan}
                      setHoveredPlan={setHoveredPlan}
                      showAllFeatures={showAllFeatures}
                      setShowAllFeatures={setShowAllFeatures}
                      isProfessional={isProfessional}
                      isBasicPayAsYouGo={isBasicPayAsYouGo}
                      setSelectedPlan={setSelectedPlan}
                      setShowUpgradeModal={setShowUpgradeModal}
                      navigate={navigate}
                      isCurrentPlan={
                        currentSubscription?.plan?._id === plan._id &&
                        !currentSubscription.cancelled &&
                        currentSubscription?.status === 'active'
                      }
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upgrade Modal */}
      {showUpgradeModal && selectedPlan && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 py-12 md:py-8 z-[60] animate-fadeIn">
          <div className="bg-slate-50 rounded-3xl max-w-md w-full max-h-[calc(100dvh-160px)] md:max-h-[90vh] overflow-y-auto shadow-2xl animate-slideUp relative overflow-hidden">
            <div
              className="absolute top-0 left-0 w-full h-40 opacity-10"
              style={{ backgroundColor: selectedPlan.displayColor || '#14b8a6' }}
            ></div>

            {currentStep === 1 && (
              <div className="p-6 relative">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg md:text-xl font-bold text-gray-800 tracking-tight">Review Plan</h3>
                  <button
                    onClick={resetModal}
                    className="w-10 h-10 inline-flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 transition-colors text-gray-600"
                  >
                    <Icon name="Close" className="w-4 h-4 md:w-5 md:h-5" />
                  </button>
                </div>

                {/* Plan Info Card */}
                <div
                  className="bg-white rounded-2xl shadow-lg border-2 border-transparent p-6 mb-6 text-center relative overflow-hidden group transition-all"
                  style={{ borderColor: `${selectedPlan.displayColor || '#14b8a6'}20` }}
                >
                  <div
                    className="absolute inset-0 opacity-5 transition-opacity group-hover:opacity-10"
                    style={{ backgroundColor: selectedPlan.displayColor || '#14b8a6' }}
                  ></div>

                  <div className="relative z-10">
                    <h2 className="text-xs md:text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2">
                      {selectedPlan.name}
                    </h2>
                    <div className="flex items-baseline justify-center gap-1 mb-2">
                      <span className="text-2xl md:text-3xl font-extrabold text-gray-900">
                        {selectedPlan.pricingOption && isPricingOptionFreeTrial(selectedPlan.pricingOption)
                          ? 'FREE'
                          : `₹${selectedPlan.planPrice}`}
                      </span>
                      {!(selectedPlan.pricingOption && isPricingOptionFreeTrial(selectedPlan.pricingOption)) && (
                      <span className="text-gray-500 font-medium text-xs md:text-sm">
                        {selectedPlan.billingType === 'one_time'
                          ? ' / One Time'
                          : `/${selectedPlan.period}`}
                      </span>
                      )}
                    </div>
                    {selectedPlan.savings && (
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700 mb-2">
                        {selectedPlan.savings}
                      </span>
                    )}
                    {selectedPlan.isCustomPricing && (
                      <p className="text-xs md:text-sm text-blue-600 font-medium">
                        Contact for custom pricing
                      </p>
                    )}
                    {selectedPlan.pricingOption && isPricingOptionFreeTrial(selectedPlan.pricingOption) && (
                      <p className="text-sm font-bold text-emerald-700 mt-2">FREE — no payment required</p>
                    )}
                  </div>
                </div>

                {selectedPlan.pricingOption && isPricingOptionFreeTrial(selectedPlan.pricingOption) && (
                  <FreeTrialOfferDetails
                    pricingOption={selectedPlan.pricingOption}
                    plan={selectedPlan}
                    className="mb-6"
                    compact
                  />
                )}

                {/* Proration Calculation */}
                {upgradePricing.hasProration && (
                    <div className="bg-blue-50 p-4 rounded-xl mb-6 border border-blue-100 text-xs md:text-sm">
                      <div className="space-y-1">
                        <div className="flex justify-between text-gray-600">
                          <span>New plan price:</span>
                          <span className="font-medium">₹{selectedPlan.planPrice}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Credit from current plan:</span>
                          <span className="font-medium">-₹{upgradePricing.proratedCredit}</span>
                        </div>
                        <div className="flex justify-between text-blue-900 font-bold pt-2 border-t border-blue-200 mt-2">
                          <span>Total to pay today:</span>
                          <span className="text-sm md:text-base">₹{upgradePricing.effectivePrice}</span>
                        </div>
                      </div>
                    </div>
                  )}

                {!upgradePricing.isUpgrade &&
                  currentSubscription &&
                  currentSubscription.status === 'active' &&
                  !currentSubscription.cancelled &&
                  selectedPlan._id !== currentSubscription.plan._id && (
                    <div className="bg-amber-50 p-4 rounded-xl mb-6 border border-amber-100 text-xs md:text-sm text-amber-900">
                      Switching to a lower plan is charged at the full plan price. Remaining value on
                      your current plan is not refunded.
                    </div>
                  )}

                {/* Features */}
                <div className="mb-8 space-y-3">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    Included Features
                  </p>

                  {(showAllReviewFeatures
                    ? stripAutoCreditsIncludedBenefits(selectedPlan.features)
                    : stripAutoCreditsIncludedBenefits(selectedPlan.features).slice(0, 5)
                  ).map((feature, index) => (
                    <div key={index} className="flex items-start gap-3 text-gray-700">
                      <div className="mt-0.5 min-w-[20px] flex items-center justify-center">
                        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-teal-50 flex items-center justify-center">
                          <Icon name="Checkmark" className="w-4 h-4 md:w-5 md:h-5 text-teal-600" />
                        </div>
                      </div>
                      <span className="font-medium text-xs md:text-sm">{feature}</span>
                    </div>
                  ))}

                  {stripAutoCreditsIncludedBenefits(selectedPlan.features).length > 5 && (
                    <button
                      type="button"
                      onClick={() => setShowAllReviewFeatures((prev) => !prev)}
                      className="text-xs font-bold text-[#0d9488] hover:text-teal-700 transition-colors w-full flex items-center justify-center gap-1 mt-2"
                    >
                      {showAllReviewFeatures
                        ? 'Show less ↑'
                        : `+${stripAutoCreditsIncludedBenefits(selectedPlan.features).length - 5} more features ↓`}
                    </button>
                  )}
                </div>

                {/* Action Button */}
                <button
                  onClick={handleUpgradeClick}
                  disabled={isCreatingSubscription || isChangingSubscription || isVerifyingPayment}
                  className={`w-full py-4 rounded-xl font-bold text-white shadow-lg shadow-teal-500/20 hover:shadow-teal-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-xs md:text-sm lg:text-base ${isCreatingSubscription || isChangingSubscription || isVerifyingPayment
                    ? 'opacity-70 cursor-not-allowed'
                    : 'hover:-translate-y-0.5'
                    }`}
                  style={{ backgroundColor: selectedPlan.displayColor || '#14b8a6' }}
                >
                  {isCreatingSubscription || isChangingSubscription || isVerifyingPayment ? (
                    <>
                      <Icon name="Loading" className="w-4 h-4 md:w-5 md:h-5 animate-spin" /> {isVerifyingPayment ? 'Verifying Payment...' : 'Processing...'}
                    </>
                  ) : checkoutPrice === 0 ? (
                    <>Confirm Upgrade <Icon name="RightArrow" className="w-4 h-4 md:w-5 md:h-5" /></>
                  ) : (
                    <>
                      Confirm & Pay ₹{checkoutPrice}{' '}
                      <Icon name="RightArrow" className="w-4 h-4 md:w-5 md:h-5" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
                  <Icon name="Lock" className="w-8 h-8 md:w-10 md:h-10" />
                  <span>Secured by Razorpay. 100% Safe.</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showCancelModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl animate-slideUp">
            <div className="p-8">
              <div className="text-center mb-2 md:mb-6">
                <h2 className="text-lg md:text-xl font-bold mb-2">Cancel Subscription</h2>
                <p className="text-gray-600 text-xs md:text-sm">
                  Are you sure you want to cancel your subscription? You will still have access to
                  all the benefits until your current plan expires on{' '}
                  {new Date(currentSubscription?.endDate).toLocaleDateString()}.
                </p>
              </div>
              <div className="flex justify-center gap-4">
                <Button
                  onClick={() => setShowCancelModal(false)}
                  className="py-3 px-6 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 transition-colors text-xs md:text-sm"
                >
                  Keep Plan
                </Button>
                <Button
                  onClick={handleCancelSubscription}
                  className="py-3 px-6 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors text-xs md:text-sm"
                  disabled={isCancellingSubscription}
                >
                  {isCancellingSubscription ? 'Cancelling...' : 'Confirm Cancel'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
@keyframes fadeIn {
from { opacity: 0; }
to { opacity: 1; }
}
@keyframes slideUp {
from { opacity: 0; transform: translateY(20px); }
to { opacity: 1; transform: translateY(0); }
}
.animate-fadeIn { animation: fadeIn 0.3s ease-out; }
.animate-slideUp { animation: slideUp 0.4s ease-out; }
`}</style>
    </div>
  );
}