import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Icon from '../../components/Icon/Icon';
import toastService from '../../utils/toastService';
import {
  bookingApi,
  useCreateBookingMutation,
  useCreatePaymentOrderMutation,
  useVerifyPaymentAndCreateBookingMutation,
  useGetUserCreditBalanceQuery,
  useExtendBookingHoursMutation,
  useCalculateBookingPriceMutation,
  useRescheduleBookingMutation,
} from '../../store/services/bookingApi';
import { useGetPromoCodesByEntityQuery } from '../../store/services/promoCodeApi';
import {
  useGetAvailableTablesQuery,
  useGetEntityDetailsQuery,
} from '@/store/services/entityManagerApi';
import { useGetSubscriptionStatusQuery } from '../../store/services/subscriptionApi';
import { useGetCurrentUserDetailsQuery } from '../../store/services/userApi';
import { useCheckInMutation } from '../../store/services/communityApi';
import { useSelector, useDispatch } from 'react-redux';
import {
  setBookingDraft,
  clearBookingDraft,
  setPendingFoodOrderBooking,
} from '../../store/slices/bookingSlice';
import { openFoodModal } from '@/store/slices/foodOrderSlice';
import Button from '../../components/common/Button';
import PromoCodeInput from '../../components/common/promo/PromoCodeInput';
import { useGetCreditConfigQuery } from '../../store/services/creditConfigApi';
import VoucherCard from '../../components/common/promo/VoucherCard';
import { formatTo12Hour } from '../../utils/timeUtils';
import { getTimeConstraints } from '../../utils/timeConstraints';
import CommonDatePicker from '../../components/CommonDatePicker';
import CommonTimePicker from '../../components/CommonTimePicker';
import { MdLock, MdArrowBack, MdLocalOffer, MdClose } from 'react-icons/md';

// Reusable InputCard component for consistent styling
// eslint-disable-next-line react/display-name
const InputCard = React.memo(({ label, children }) => (
  <div className="flex flex-col space-y-2 p-4 bg-gray-50 rounded-xl border h-28 justify-between shadow-sm">
    <label className="font-medium">{label}</label>
    {children}
  </div>
));

// Load Razorpay script dynamically (skips if already loaded globally from index.html)
const loadRazorpayScript = (src) => {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    if (document.querySelector(`script[src="${src}"]`)) return resolve(true);
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    try {
      document.body.appendChild(script);
    } catch (e) {
      console.warn('Script injection blocked by privacy settings', e);
    }
  });
};

const toISODate = (date) => {
  if (!date) return '';

  //If Date object
  if (date instanceof Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  //If ISO string with time
  if (typeof date === 'string' && date.includes('T')) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  //If already YYYY-MM-DD
  if (typeof date === 'string' && date.match(/^\d{4}-\d{2}-\d{2}$/)) {
    return date;
  }

  //If DD-MM-YYYY
  if (typeof date === 'string' && date.match(/^\d{2}-\d{2}-\d{4}$/)) {
    const [dd, mm, yyyy] = date.split('-');
    return `${yyyy}-${mm}-${dd}`;
  }

  return '';
};

const formatToDDMMYY = (date) => {
  if (!date) return '';
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year.slice(-2)}`;
};

const calculateDurationInHours = (
  startDate,
  endDate,
  startTime,
  endTime,
  bookingType,
  weeklyAvailability,
) => {
  if (!startDate || !endDate || !startTime || !endTime || !bookingType || !weeklyAvailability) {
    return 0;
  }

  const start = new Date(`${startDate}T${startTime}`);
  const end = new Date(`${endDate}T${endTime}`);

  if (bookingType === 'Day') {
    if (end <= start) return 0;
    const duration = Math.ceil((end - start) / (1000 * 60 * 60));
    return duration > 0 ? duration : 0;
  }

  if (bookingType === 'Weekly' || bookingType === 'Monthly') {
    let totalHours = 0;
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDate = new Date(startDate);
    const finalEndDate = new Date(endDate);

    const userStartTime = new Date(`1970-01-01T${startTime}`);
    const userEndTime = new Date(`1970-01-01T${endTime}`);

    if (userEndTime <= userStartTime) return 0;

    const dailyHours = (userEndTime - userStartTime) / (1000 * 60 * 60);

    while (currentDate <= finalEndDate) {
      const dayOfWeek = dayNames[currentDate.getDay()];
      const availability = weeklyAvailability?.[dayOfWeek];

      const shifts = (
        availability?.shifts && availability.shifts.length > 0
          ? availability.shifts
          : availability?.open && availability?.close
            ? [{ open: availability.open, close: availability.close }]
            : []
      ).filter((s) => s.open && s.close);

      if (availability && availability.status === 'Open' && shifts.length > 0) {
        // Ideally we should check if [userStartTime, userEndTime] fits in shifts
        // but for now, simple status check is preserved to maintain existing behavior
        totalHours += dailyHours;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return Math.ceil(totalHours);
  }

  // Default for hourly or other types
  if (end <= start) return 0;
  const duration = Math.ceil((end - start) / (1000 * 60 * 60));
  return duration > 0 ? duration : 0;
};

const BookingPopup = ({ onClose, workspace, prefilledData }) => {
  const isExtension = Boolean(prefilledData?.isExtension);
  const isReschedule = Boolean(prefilledData?.isReschedule);
  const bookingId = prefilledData?.bookingId;
  const navigate = useNavigate();
  const location = useLocation();
  // User data fetching
  const user = useSelector((store) => store.auth.user);
  const isAuthenticated = useSelector((store) => store.auth.isAuthenticated);
  const userId = user?.id || user?._id;
  const dispatch = useDispatch();
  const bookingDraft = useSelector((state) => state.booking.bookingDraft);

  // Fetch fresh user details so Razorpay prefill has name, email, and contact_no
  const { data: userDetailsData } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated,
  });
  const currentUser = userDetailsData?.data?.user || user;
  const [isVisibilityEnabled, setIsVisibilityEnabled] = useState(true);

  useEffect(() => {
    setIsVisibilityEnabled(currentUser?.communitySettings?.defaultVisibility ?? true);
  }, [currentUser]);

  // State management
  const [step, setStep] = useState(1);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [transactionHistory, setTransactionHistory] = useState([]);
  const [useCreditPoints, setUseCreditPoints] = useState(false);
  const [creditPointsToUse, setCreditPointsToUse] = useState(0);
  const [promoCode, setPromoCode] = useState('');
  const [draftPromoCode, setDraftPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [promoManuallyRemoved, setPromoManuallyRemoved] = useState(false);
  const [showAllPromosScreen, setShowAllPromosScreen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPaymentInProgress, setIsPaymentInProgress] = useState(false);
  const [formData, setFormData] = useState({
    booking_type: prefilledData?.booking_type || 'Day',
    booking_name: prefilledData?.booking_name || 'Individual',
    booking_start_date: toISODate(prefilledData?.booking_start_date) || '',
    booking_end_date: toISODate(prefilledData?.booking_end_date) || '',
    booking_start_time: prefilledData?.booking_start_time || '',
    booking_end_time: prefilledData?.booking_end_time || '',
    table_no: prefilledData?.table_no || [], // Changed to an empty array for multiple selections
    no_of_guests: prefilledData?.no_of_guests || '1',
    booking_purpose: prefilledData?.booking_purpose || '',
    specialRequest: prefilledData?.specialRequest || '',
    payment_method: 'razorpay',
    entity_id: workspace?.entity_id || '',
    durationType: prefilledData?.durationType || 'hourly',
  });

  // Initialize from draft if it exists for this entity
  useEffect(() => {
    if (
      bookingDraft &&
      bookingDraft.entityId === workspace?.entity_id &&
      !isExtension &&
      !isReschedule &&
      step === 1
    ) {
      setFormData(bookingDraft.formData);
      setStep(bookingDraft.step);
    }
  }, [bookingDraft, workspace?.entity_id, isExtension, isReschedule]);

  // Save to draft on change
  useEffect(() => {
    if (!isExtension && !isReschedule && step < 3 && !bookingConfirmed) {
      const timer = setTimeout(() => {
        dispatch(setBookingDraft({ formData, step, entityId: workspace?.entity_id }));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [formData, step, workspace?.entity_id, dispatch, isExtension, isReschedule, bookingConfirmed]);
  useEffect(() => {
    if ((!isExtension && !isReschedule) || !prefilledData) return;

    setFormData((prev) => ({
      ...prev,
      booking_start_date: toISODate(prefilledData.booking_start_date),
      booking_end_date: toISODate(prefilledData.booking_end_date),
      booking_start_time: prefilledData.booking_start_time,
      booking_end_time: prefilledData.booking_end_time,
      booking_type: prefilledData.booking_type || prev.booking_type,
      booking_name: prefilledData.booking_name || prev.booking_name,
      no_of_guests: prefilledData.no_of_guests || prev.no_of_guests,
      booking_purpose: prefilledData.booking_purpose || prev.booking_purpose,
    }));
  }, [isExtension, isReschedule, prefilledData]);

  const scrollRef = useRef(null);
  const [errors, setErrors] = useState({});

  // API mutations and queries
  const [createBooking, { isLoading, isError, error }] = useCreateBookingMutation();
  const [createPaymentOrder] = useCreatePaymentOrderMutation();
  const [verifyPaymentAndCreateBooking] = useVerifyPaymentAndCreateBookingMutation();

  const [extendBookingHours] = useExtendBookingHoursMutation();
  const [rescheduleBooking] = useRescheduleBookingMutation();
  const [checkIn] = useCheckInMutation();

  // Fetch user credit points
  const { data: creditPointsData } = useGetUserCreditBalanceQuery(userId, {
    skip: !userId,
  });

  const { data: subscriptionData } = useGetSubscriptionStatusQuery(undefined, {
    skip: !userId,
  });
  const activeSubscription = subscriptionData?.data;
  const hasActiveSubscription =
    subscriptionData?.data?.status === 'active' || subscriptionData?.data?.active;
  const isSubscribed = activeSubscription?.status === 'active';
  const isFoodWaived = Boolean(
    activeSubscription?.planCapabilities?.waiveMandatoryFood ||
    activeSubscription?.plan?.config?.waiveMandatoryFood ||
    activeSubscription?.plan?.tier >= 3 ||
    Number(activeSubscription?.plan?.planPrice) === 799
  );

  const { data: entityData } = useGetEntityDetailsQuery(
    { id: formData.entity_id },
    {
      skip: !isReschedule,
    },
  );

  const { data: promoCodesData } = useGetPromoCodesByEntityQuery(
    { entityId: formData.entity_id, is_active: true },
    { skip: !formData.entity_id || isReschedule },
  );

  const displayWorkspace = isReschedule ? entityData?.data || workspace : workspace;

  const userCreditPoints = creditPointsData?.creditBalance || 0;
  const userCreditBalanceInInr = creditPointsData?.creditBalanceInINR;

  const [calculateBookingPrice, { data: priceData, isLoading: isCalculatingPrice }] =
    useCalculateBookingPriceMutation();

  const { data: creditConfigData } = useGetCreditConfigQuery();
  const creditConfig = priceData?.creditConfig || creditConfigData || {};
  const creditValueInr = creditConfig.creditValueInINR;
  const spendCashbackPercent = creditConfig.spendCashbackPercent;

  const availablePromos = useMemo(() => {
    if (!promoCodesData?.data) return [];
    return promoCodesData.data.filter((promo) => {
      const isExpired =
        promo.valid_until || promo.validUntil
          ? new Date(promo.valid_until || promo.validUntil) < new Date()
          : false;

      if (priceData?.subscriptionInfo?.isActive && promo.special_promo_config?.is_special) {
        return false; // Skip this promo as it cannot be used with active subscription
      }

      if (promo.special_promo_config?.first_booking_only && priceData?.firstBookingEligible === false) {
        return false;
      }

      return promo.apply_to_bookings && !promo.is_hidden && !isExpired;
    });
  }, [promoCodesData, priceData]);

  const applyPromo = (code) => {
    const next = String(code || '').toUpperCase().trim();
    if (!next) return;
    setPromoManuallyRemoved(false);
    setPromoCode(next);
    setDraftPromoCode(next);
    setPromoError('');
  };

  const removePromo = () => {
    setPromoManuallyRemoved(true);
    setPromoCode('');
    setDraftPromoCode('');
    setPromoApplied(null);
    setPromoError('');
  };

  // Auto-apply first-booking-free promo once; user can remove it like any other coupon
  useEffect(() => {
    if (isExtension || isReschedule || promoCode || promoManuallyRemoved) return;
    if (!priceData?.firstBookingEligible) return;

    const fromVisible = availablePromos.find((p) => p.special_promo_config?.first_booking_only);
    const fromAll = (promoCodesData?.data || []).find(
      (p) =>
        p.special_promo_config?.first_booking_only &&
        p.apply_to_bookings &&
        p.is_active !== false &&
        !(p.valid_until && new Date(p.valid_until) < new Date()),
    );
    const firstBookingPromo = fromVisible || fromAll;
    if (firstBookingPromo?.code) {
      applyPromo(firstBookingPromo.code);
    }
  }, [
    priceData?.firstBookingEligible,
    availablePromos,
    promoCodesData,
    isExtension,
    isReschedule,
    promoCode,
    promoManuallyRemoved,
  ]);

  useEffect(() => {
    // --- Reschedule Duration Logic ---
    if (isReschedule && formData.booking_start_time) {
      // Calculate original duration from prefilledData ONLY once or if it changes?
      // We know duration needs to be fixed.
      // prefilledData has original start/end time.
      const pStart = prefilledData.booking_start_time.split(':').map(Number);
      const pEnd = prefilledData.booking_end_time.split(':').map(Number);
      const pStartMin = pStart[0] * 60 + pStart[1];
      const pEndMin = pEnd[0] * 60 + pEnd[1];
      const durationMin = pEndMin - pStartMin;

      // Current start
      const cStart = formData.booking_start_time.split(':').map(Number);
      const cStartMin = cStart[0] * 60 + cStart[1];

      // New End
      const newEndMin = cStartMin + durationMin;
      const newEndH = Math.floor(newEndMin / 60) % 24; // Handle overflow if needed, though day booking assumes same day usually
      const newEndM = newEndMin % 60;

      const newEndTime = `${String(newEndH).padStart(2, '0')}:${String(newEndM).padStart(2, '0')}`;

      if (newEndTime !== formData.booking_end_time) {
        setFormData((prev) => ({ ...prev, booking_end_time: newEndTime }));
      }
    }

    const {
      booking_type,
      booking_start_date,
      booking_end_date,
      booking_start_time,
      booking_end_time,
      entity_id,
    } = formData;

    if (
      !booking_type ||
      !booking_start_date ||
      !booking_end_date ||
      !booking_start_time ||
      !booking_end_time ||
      !entity_id ||
      !userId
    ) {
      return;
    }

    const start = new Date(`${booking_start_date}T${booking_start_time}`);
    const end = new Date(`${booking_end_date}T${booking_end_time}`);
    if (end <= start && booking_type !== 'Weekly' && booking_type !== 'Monthly') return;

    let durationInHours;

    if (isExtension) {
      // For extensions, calculate the additional hours being extended
      const originalEnd = new Date(
        `${toISODate(prefilledData.booking_end_date)}T${prefilledData.booking_end_time}`,
      );
      const newEnd = new Date(`${booking_end_date}T${booking_end_time}`);
      durationInHours = Math.max(0, Math.ceil((newEnd - originalEnd) / (1000 * 60 * 60)));
      if (durationInHours <= 0) return; // No extension yet, skip price calculation
    } else {
      durationInHours = calculateDurationInHours(
        booking_start_date,
        booking_end_date,
        booking_start_time,
        booking_end_time,
        booking_type,
        displayWorkspace?.weeklyAvailability,
      );
    }

    calculateBookingPrice({
      entityId: entity_id,
      bookingType: booking_type,
      duration: durationInHours,
      userId,
      isExtension,
      starts_at: start.toISOString(),
      ends_at: end.toISOString(),
      promo_code: promoCode || undefined,
      no_of_guests: Number(formData.no_of_guests),
      pointsToRedeem: useCreditPoints ? creditPointsToUse : 0,
    });
  }, [
    formData,
    userId,
    calculateBookingPrice,
    isExtension,
    promoCode,
    displayWorkspace,
    useCreditPoints,
    creditPointsToUse,
  ]);

  const baseAmount = useMemo(() => {
    if (!priceData) return 0;
    return priceData.payableAmountBeforeCredits ?? priceData.payableAmount ?? 0;
  }, [priceData]);

  const payableAmount = useMemo(() => {
    if (!priceData) return 0;
    return priceData.payableAmount ?? 0;
  }, [priceData]);

  const bestPromo = useMemo(() => {
    if (!availablePromos || availablePromos.length === 0) return null;
    return [...availablePromos].sort((a, b) => {
      const calculateSavings = (promo) => {
        if (promo.discount_type === 'percentage') {
          return (baseAmount * promo.discount_value) / 100;
        } else if (promo.discount_type === 'fixed_amount') {
          return Math.min(baseAmount, promo.discount_value);
        } else if (promo.discount_type === 'free_hours') {
          const hourlyRate =
            priceData?.payableHours > 0
              ? (priceData.originalAmount || baseAmount) / priceData.payableHours
              : priceData?.payableAmount && priceData?.payableHours
                ? priceData.payableAmount / priceData.payableHours
                : null;
          // Preview-only estimate for sorting promos; actual discount is applied by backend
          const rate = hourlyRate || (baseAmount > 0 ? baseAmount : 149);
          return (promo.free_hours_value || promo.discount_value || 1) * rate;
        }
        return 0;
      };
      return calculateSavings(b) - calculateSavings(a);
    })[0];
  }, [availablePromos, baseAmount, priceData]);

  const calculatedPointsEarned = useMemo(() => priceData?.pointsEarned ?? 0, [priceData]);
  const earnedCashbackInr = priceData?.cashbackInr;

  const redeemPointsValueInr = priceData?.redeemPointsValueInINR ?? 0;

  // Extract promo info from price calculation
  useEffect(() => {
    if (priceData) {
      if (priceData.promoApplied) {
        setPromoApplied(priceData.promoApplied);
        setPromoError('');
      } else if (priceData.promoError) {
        setPromoError(priceData.promoError);
        setPromoApplied(null);
      } else {
        setPromoApplied(null);
        setPromoError('');
      }
    }
  }, [priceData]);

  const startIso =
    formData.booking_start_date && formData.booking_start_time
      ? new Date(`${formData.booking_start_date}T${formData.booking_start_time}`).toISOString()
      : undefined;

  const endIso =
    (formData.booking_end_date || formData.booking_start_date) && formData.booking_end_time
      ? new Date(
          `${formData.booking_end_date || formData.booking_start_date}T${formData.booking_end_time}`,
        ).toISOString()
      : undefined;

  const {
    data: availableData,
    isFetching: isFetchingTables,
    refetch: refetchAvailableTables,
  } = useGetAvailableTablesQuery(
    {
      entityId: formData.entity_id,
      date: formData.booking_start_date,
      startTime: formData.booking_start_time,
      endTime: formData.booking_end_time,
      startDateIso: startIso,
      endDateIso: endIso,
      excludeBookingId: isExtension || isReschedule ? prefilledData?.bookingId : undefined,
    },
    {
      skip:
        !formData.entity_id ||
        !formData.booking_start_date ||
        !formData.booking_start_time ||
        !formData.booking_end_time ||
        !startIso ||
        !endIso,
    },
  );

  const tables = availableData?.availableTables || availableData?.data?.availableTables || [];

  // Filter available tables based on number of guests
  const suitableTables = tables.filter((table) => table.occupancy >= Number(formData.no_of_guests));

  // Auto-select best fit table
  useEffect(() => {
    if (suitableTables.length > 0) {
      const currentSelectedTableIds = Array.isArray(formData.table_no)
        ? formData.table_no
        : [formData.table_no];

      // Check if current selection is valid and available in the newly fetched suitable tables
      const currentTableValid = suitableTables.some((table) =>
        currentSelectedTableIds.includes(table._id),
      );

      if (!currentTableValid && currentSelectedTableIds.length === 0) {
        // Find best fit that is available
        const sortedTables = [...suitableTables].sort((a, b) => a.occupancy - b.occupancy);
        const bestFitTable = sortedTables[0]; // the first one is the best fit

        if (bestFitTable) {
          setFormData((prev) => ({
            ...prev,
            table_no: [bestFitTable._id],
          }));
        }
      } else if (!currentTableValid && currentSelectedTableIds.length > 0) {
        // currently selected table is no longer available/suitable, unselect it
        setFormData((prev) => ({
          ...prev,
          table_no: [],
        }));
      }
    } else if (Array.isArray(formData.table_no) && formData.table_no.length > 0) {
      // no suitable tables, unselect currently selected
      setFormData((prev) => ({
        ...prev,
        table_no: [],
      }));
    }
  }, [formData.no_of_guests, suitableTables]);

  // Set entity_id from workspace prop
  useEffect(() => {
    if (!workspace?.entity_id) {
      toastService.error('Workspace info missing');
      return onClose?.();
    }
    setFormData((prev) => ({ ...prev, entity_id: workspace.entity_id }));
  }, [workspace, onClose]);

  // Auto-calculate end date based on booking type
  useEffect(() => {
    if (isExtension) return;

    const today = new Date();
    const formattedToday = toISODate(today);

    if (formData.booking_type === 'Day') {
      const startDate = formData.booking_start_date || formattedToday;
      let endDate = startDate;

      if (formData.booking_start_time && formData.booking_end_time) {
        const [sh, sm] = formData.booking_start_time.split(':').map(Number);
        const [eh, em] = formData.booking_end_time.split(':').map(Number);

        let isOvernightAllowed = false;
        if (displayWorkspace?.weeklyAvailability) {
          const days = [
            'Sunday',
            'Monday',
            'Tuesday',
            'Wednesday',
            'Thursday',
            'Friday',
            'Saturday',
          ];
          const dayOfWeek = days[new Date(startDate).getDay()];
          const availability = displayWorkspace.weeklyAvailability[dayOfWeek];

          const shifts = (
            availability?.shifts && availability.shifts.length > 0
              ? availability.shifts
              : availability?.open && availability?.close
                ? [{ open: availability.open, close: availability.close }]
                : []
          ).filter((s) => s.open && s.close);

          if (availability && availability.status !== 'Closed') {
            const hasOvernightShift = shifts.some((shift) => {
              const [oh, om] = (shift.open || '00:00').split(':').map(Number);
              const [ch, cm] = (shift.close || '00:00').split(':').map(Number);
              return ch * 60 + cm < oh * 60 + om;
            });
            if (hasOvernightShift) {
              isOvernightAllowed = true;
            }
          }
        }

        if (sh * 60 + sm > eh * 60 + em && isOvernightAllowed) {
          const d = new Date(startDate);
          d.setDate(d.getDate() + 1);
          endDate = toISODate(d);
        }
      }

      setFormData((prev) => {
        if (prev.booking_start_date === startDate && prev.booking_end_date === endDate) return prev;
        return {
          ...prev,
          booking_start_date: startDate,
          booking_end_date: endDate,
        };
      });
    } else if (formData.booking_type === 'Weekly') {
      const startDate = formData.booking_start_date ? new Date(formData.booking_start_date) : today;

      if (startDate < today) startDate.setDate(today.getDate());

      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);

      setFormData((prev) => ({
        ...prev,
        booking_start_date: toISODate(startDate),
        booking_end_date: toISODate(endDate),
      }));
    } else if (formData.booking_type === 'Monthly') {
      const startDate = formData.booking_start_date ? new Date(formData.booking_start_date) : today;

      if (startDate < today) startDate.setDate(today.getDate());

      const endDate = new Date(startDate);
      endDate.setMonth(startDate.getMonth() + 1);

      setFormData((prev) => ({
        ...prev,
        booking_start_date: toISODate(startDate),
        booking_end_date: toISODate(endDate),
      }));
    }
  }, [
    formData.booking_type,
    formData.booking_start_date,
    isExtension,
    formData.booking_start_time,
    formData.booking_end_time,
    displayWorkspace,
  ]);

  const isWithinBookingCutoff = useCallback((startDate, startTime, cutoffMinutes = 15) => {
    if (!startDate || !startTime) return false;

    const now = new Date();
    const bookingStart = new Date(`${startDate}T${startTime}`);
    const cutoffTime = new Date(bookingStart.getTime() - cutoffMinutes * 60 * 1000);

    return now >= cutoffTime;
  }, []);

  // --- Smart Time Constraints ---
  const startTimeConstraints = useMemo(
    () =>
      getTimeConstraints({
        selectedDate: formData.booking_start_date,
        weeklyAvailability: displayWorkspace?.weeklyAvailability,
        role: 'start',
        pairedTime: formData.booking_end_time || undefined,
        cutoffMinutes: 15,
      }),
    [formData.booking_start_date, formData.booking_end_time, displayWorkspace],
  );

  const endTimeConstraints = useMemo(
    () =>
      getTimeConstraints({
        selectedDate: formData.booking_end_date || formData.booking_start_date,
        weeklyAvailability: displayWorkspace?.weeklyAvailability,
        role: 'end',
        pairedTime: formData.booking_start_time || undefined,
      }),
    [
      formData.booking_end_date,
      formData.booking_start_date,
      formData.booking_start_time,
      displayWorkspace,
    ],
  );

  // Auto-set default start time when date is picked and time is empty
  useEffect(() => {
    if (
      formData.booking_start_date &&
      !formData.booking_start_time &&
      !isExtension &&
      !isReschedule &&
      startTimeConstraints.defaultTime &&
      !startTimeConstraints.closedDay
    ) {
      const defaultStart = startTimeConstraints.defaultTime;
      const [h, m] = defaultStart.split(':').map(Number);
      const newH = (h + 1) % 24;
      const defaultEnd = `${String(newH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

      setFormData((prev) => ({
        ...prev,
        booking_start_time: defaultStart,
        booking_end_time: prev.booking_end_time || defaultEnd,
      }));
    }
  }, [
    formData.booking_start_date,
    startTimeConstraints.defaultTime,
    startTimeConstraints.closedDay,
    isExtension,
    isReschedule,
  ]);

  // Auto-clear time if the selected day becomes closed
  useEffect(() => {
    if (startTimeConstraints.closedDay && formData.booking_start_time) {
      setFormData((prev) => ({ ...prev, booking_start_time: '', booking_end_time: '' }));
    }
  }, [startTimeConstraints.closedDay]);

  // Form validation function
  const validateForm = () => {
    const newErrors = {};
    if (!formData.booking_type) newErrors.booking_type = 'Booking type is required.';
    if (!formData.booking_name) newErrors.booking_name = 'Booking name is required.';
    if (!formData.booking_start_date) newErrors.booking_start_date = 'Start date is required.';
    if (formData.booking_type === 'Day' && !formData.booking_end_date) {
      newErrors.booking_end_date = 'End date is required for Day bookings.';
    }
    if (!formData.booking_start_time) newErrors.booking_start_time = 'Start time is required.';
    if (!formData.booking_end_time) newErrors.booking_end_time = 'End time is required.';
    if (formData.booking_start_time && formData.booking_end_time) {
      let startDateTime = new Date(
        `${formData.booking_start_date || ''}T${formData.booking_start_time}`,
      );
      let endDateTime = new Date(
        `${formData.booking_end_date || formData.booking_start_date || ''}T${formData.booking_end_time}`,
      );

      if (
        formData.booking_type === 'Day' &&
        endDateTime.getTime() &&
        startDateTime.getTime() &&
        endDateTime <= startDateTime
      ) {
        const [sh, sm] = formData.booking_start_time.split(':').map(Number);
        const [eh, em] = formData.booking_end_time.split(':').map(Number);
        if (sh * 60 + sm > eh * 60 + em) {
          endDateTime.setDate(endDateTime.getDate() + 1);
        }
      }

      if (endDateTime.getTime() && startDateTime.getTime() && endDateTime <= startDateTime) {
        const message = 'End time must be greater than start time.';
        newErrors.booking_end_time = message;
        toastService.error(message);
      }
    }

    if (!formData.durationType) newErrors.durationType = 'Duration type is required.';
    if (!formData.no_of_guests || formData.no_of_guests < 1) {
      newErrors.no_of_guests = 'Please enter a valid number of seats.';
    }
    if (!formData.table_no || formData.table_no.length === 0) {
      newErrors.table_no = 'Please select an available table.';
    }
    if (formData.specialRequest?.length > 200) {
      newErrors.specialRequest = 'Special requests cannot exceed 200 characters.';
    }
    // booking_purpose is optional — no validation required

    const getDayOfWeek = (date) => {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return days[new Date(date).getDay()];
    };

    const dayOfWeek = getDayOfWeek(formData.booking_start_date);
    const availability = displayWorkspace?.weeklyAvailability?.[dayOfWeek];

    const shifts = (
      availability?.shifts && availability.shifts.length > 0
        ? availability.shifts
        : availability?.open && availability?.close
          ? [{ open: availability.open, close: availability.close }]
          : []
    ).filter((s) => s.open && s.close);

    if (availability && availability.status === 'Closed') {
      newErrors.booking_start_date = 'The workspace is closed on the selected day.';
    } else if (availability && shifts.length > 0) {
      // Use toMinutes from timeConstraints if possible, but here we can just do it manually
      const tToM = (t) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
      };

      const startMin = tToM(formData.booking_start_time);
      const endMin = tToM(formData.booking_end_time);

      const isStartValid = shifts.some((s) => {
        const oM = tToM(s.open);
        const cM = tToM(s.close);
        const overnight = cM < oM;
        if (overnight) return startMin >= oM || startMin <= cM;
        return startMin >= oM && startMin <= cM;
      });

      const isEndValid = shifts.some((s) => {
        const oM = tToM(s.open);
        const cM = tToM(s.close);
        const overnight = cM < oM;
        if (overnight) return endMin >= oM || endMin <= cM;
        return endMin >= oM && endMin <= cM;
      });

      if (!isStartValid && !isExtension) {
        newErrors.booking_start_time = 'Selected start time is outside operating hours.';
      }
      if (!isEndValid && !isExtension) {
        // For extensions, the end-time operating hours check is done separately below
        newErrors.booking_end_time = 'Selected end time is outside operating hours.';
      }
    }

    const todayStr = toISODate(new Date());
    if (!isExtension && formData.booking_start_date === todayStr) {
      const now = new Date();
      const bookingStart = new Date(
        `${formData.booking_start_date}T${formData.booking_start_time}`,
      );

      if (bookingStart <= now) {
        newErrors.booking_start_time = 'Start time must be in the future.';
        toastService.error('Start time must be in the future.');
      } else if (
        isWithinBookingCutoff(formData.booking_start_date, formData.booking_start_time, 15)
      ) {
        const message = 'Booking must be made at least 15 minutes before the start time';
        newErrors.booking_start_time = message;
        toastService.error(message);
      }
    }

    if (isExtension) {
      const originalEndDate = new Date(
        `${toISODate(prefilledData.booking_end_date)}T${prefilledData.booking_end_time}`,
      );
      const newEndDate = new Date(`${formData.booking_end_date}T${formData.booking_end_time}`);

      if (newEndDate <= originalEndDate) {
        newErrors.booking_end_time = 'Extended end time must be later than current end time.';
      }

      // Check if extended end time exceeds workspace closing hours
      const endDay = new Date(formData.booking_end_date);
      const dayNames = [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ];
      const daySchedule = displayWorkspace?.weeklyAvailability?.[dayNames[endDay.getDay()]];
      if (daySchedule) {
        const dShifts = (
          daySchedule.shifts && daySchedule.shifts.length > 0
            ? daySchedule.shifts
            : daySchedule.open && daySchedule.close
              ? [{ open: daySchedule.open, close: daySchedule.close }]
              : []
        ).filter((s) => s.open && s.close);

        if (daySchedule.status === 'Closed' || dShifts.length === 0) {
          newErrors.booking_end_time = `Workspace is closed on ${dayNames[endDay.getDay()]}`;
        } else {
          const tToM = (t) => {
            const [h, m] = t.split(':').map(Number);
            return h * 60 + m;
          };
          const endMin = tToM(formData.booking_end_time);
          const isEndValid = dShifts.some((s) => {
            const oM = tToM(s.open);
            const cM = tToM(s.close);
            const overnight = cM < oM;
            if (overnight) return endMin >= oM || endMin <= cM;
            return endMin >= oM && endMin <= cM;
          });

          if (!isEndValid) {
            newErrors.booking_end_time = 'Extended end time is outside operating hours.';
          }
        }
      }
    }

    if (!isExtension && !newErrors.booking_start_time && formData.booking_start_time && startTimeConstraints) {
      const [hStr, mStr] = formData.booking_start_time.split(':');
      const h = Number(hStr);
      const m = Number(mStr);
      if (
        startTimeConstraints.disabledHours?.has(h) ||
        startTimeConstraints.disabledMinutes?.(h)?.has(m)
      ) {
        newErrors.booking_start_time = 'This time slot is unavailable. Please select another time.';
      }
    }

    if (!newErrors.booking_end_time && formData.booking_end_time && endTimeConstraints) {
      const [hStr, mStr] = formData.booking_end_time.split(':');
      const h = Number(hStr);
      const m = Number(mStr);
      if (
        endTimeConstraints.disabledHours?.has(h) ||
        endTimeConstraints.disabledMinutes?.(h)?.has(m)
      ) {
        newErrors.booking_end_time = 'This time slot is unavailable. Please select another time.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const maxCreditsUsable = Math.min(
    userCreditPoints,
    priceData?.maxCreditsRedeemable ?? userCreditPoints,
  );

  // Handle credit points input change
  const handleCreditPointsChange = (e) => {
    const value = Math.max(0, Math.min(maxCreditsUsable, parseInt(e.target.value) || 0));
    setCreditPointsToUse(value);
  };

  // Handle use all credit points
  const handleUseAllCreditPoints = () => {
    setCreditPointsToUse(maxCreditsUsable);
  };
  const handleChange = useCallback((e) => {
    const { name, value, options } = e.target;
    const container = scrollRef.current;
    const prevTop = container?.scrollTop;

    setFormData((prev) => {
      let newValue = value;
      if (name === 'table_no' && options) {
        newValue = Array.from(options)
          .filter((option) => option.selected)
          .map((option) => option.value);
      }

      // Deep compare for arrays to prevent unnecessary re-renders
      if (name === 'table_no') {
        if (JSON.stringify(prev[name]) === JSON.stringify(newValue)) return prev;
      } else if (prev[name] === newValue) return prev;

      return { ...prev, [name]: newValue };
    });

    // Clear error for this field if it exists
    setErrors((prev) => {
      if (!prev[name]) return prev;
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });

    // Maintain scroll position after state update
    if (prevTop != null) {
      requestAnimationFrame(() => {
        if (container) container.scrollTop = prevTop;
      });
    }
  }, []);

  // Navigation between steps
  const nextStep = async () => {
    if (!validateForm()) return;
    if (!userId) {
      toastService.info('Please sign in to proceed with booking.');
      navigate('/signin', { state: { from: location.pathname, prefilledData: formData } });
      return;
    }

    // Validate table availability before moving to step 2
    if (step === 1 && !isExtension && !isReschedule) {
      try {
        const latestData = await refetchAvailableTables().unwrap();
        const tables = latestData?.availableTables || latestData?.data?.availableTables || [];
        const currentSelectedTableIds = Array.isArray(formData.table_no)
          ? formData.table_no
          : [formData.table_no];

        const areTablesAvailable = currentSelectedTableIds.every((id) =>
          tables.some((t) => t._id === id),
        );

        if (!areTablesAvailable && currentSelectedTableIds.length > 0) {
          toastService.error(
            'The selected table was just booked by someone else. Please choose another table.',
          );
          setFormData((prev) => ({ ...prev, table_no: [] }));
          return;
        }
      } catch (err) {
        console.warn('Could not verify table availability', err);
      }
    }

    if (step === 2) handleSubmit();
    else setStep(step + 1);
  };

  const prevStep = () => setStep((s) => Math.max(1, s - 1));

  // Payment processing with Razorpay
  const handlePayment = async () => {
    try {
      if (!formData.entity_id || !userId) {
        throw new Error('Booking info missing or user not authenticated.');
      }

      const pointsToRedeem = useCreditPoints ? creditPointsToUse : 0;
      const amountToPay = payableAmount;

      const start = new Date(`${formData.booking_start_date}T${formData.booking_start_time}`);
      const end = new Date(`${formData.booking_end_date}T${formData.booking_end_time}`);

      const enrichedFormData = {
        ...formData,
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
        promo_code: promoCode, // Include promo code
      };

      const diffMs = isExtension
        ? new Date(`${formData.booking_end_date}T${formData.booking_end_time}`) -
          new Date(`${toISODate(prefilledData.booking_end_date)}T${prefilledData.booking_end_time}`)
        : 0;
      const extendedHours = isExtension ? Math.ceil(diffMs / (1000 * 60 * 60)) : 0;

      const { order, transactionId, finalAmount } = await createPaymentOrder({
        amount: amountToPay,
        originalAmount: baseAmount,
        workspace: workspace?.name,
        bookingType: formData.booking_type,
        durationType: formData.durationType,
        bookingData: enrichedFormData,
        pointsToRedeem,
        isExtension,
        bookingId: isExtension ? bookingId : undefined,
        extendedHours: isExtension ? extendedHours : undefined,
        newEndTime: isExtension ? formData.booking_end_time : undefined,
        newEndDate: isExtension ? formData.booking_end_date : undefined,
      }).unwrap();

      if (finalAmount === 0) {
        if (isExtension) {
          const originalEndDate = new Date(
            `${toISODate(prefilledData.booking_end_date)}T${prefilledData.booking_end_time}`,
          );
          const newEndDate = new Date(`${formData.booking_end_date}T${formData.booking_end_time}`);
          const diffMs = newEndDate - originalEndDate;
          const extendedHours = Math.ceil(diffMs / (1000 * 60 * 60));

          await extendBookingHours({
            bookingId,
            extendedHours,
            newEndTime: formData.booking_end_time,
            newEndDate: formData.booking_end_date,
            paid_amount: 0,
            payment_method: 'CREDIT_ONLY',
            points_redeemed: pointsToRedeem,
          }).unwrap();

          // toastService.success('Booking extended using credits');
          onClose?.();
          return;
        }

        const isPromoFree = !!(promoApplied && finalAmount === 0);
        const paymentId = isPromoFree ? 'PROMO_FREE' : 'CREDIT_ONLY';
        const paymentStatus = isPromoFree ? 'waiver_by_promo' : 'paid_with_credits';

        const payload = {
          ...enrichedFormData,
          payment_id: paymentId,
          payment_status: paymentStatus,
          points_redeemed: pointsToRedeem,
          paid_amount: 0,
          total_price: baseAmount,
        };

        const result = await verifyPaymentAndCreateBooking({
          orderId: order.id,
          paymentId,
          signature: 'N/A',
          transactionId,
          bookingData: payload,
        }).unwrap();

        if (result.success) {
          // Call check-in with the selected visibility status
          try {
            await checkIn({
              entityId: formData.entity_id,
              bookingId: result.booking?._id || result.bookingId,
              isActive: isVisibilityEnabled,
            }).unwrap();
          } catch (checkInErr) {
            console.error('Failed to auto check-in:', checkInErr);
          }

          setBookingConfirmed(true);
          setTransactionHistory((prev) => [result.transaction, ...prev]);
          dispatch(clearBookingDraft());

          if (result.booking?.requires_food_order || result.requires_food_order) {
            setStep(3);
            dispatch(
              setPendingFoodOrderBooking({
                bookingId: result.booking?._id || result.bookingId,
                entityId: formData.entity_id,
              }),
            );
            toastService.success('Booking confirmed! Please proceed to menu.');
          } else {
            toastService.success(
              isPromoFree ? 'Booking confirmed — first booking offer applied!' : 'Booking confirmed with credits!',
            );
            navigate('/booking/my-bookings');
            onClose?.();
          }
        }
        return;
      }
      const scriptLoaded = await loadRazorpayScript('https://checkout.razorpay.com/v1/checkout.js');
      if (!scriptLoaded) {
        return toastService.error(
          'Payment gateway blocked by browser privacy settings. Please disable Advanced Tracking Protection or your ad-blocker temporarily to pay.',
        );
      }

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: workspace?.name || 'Workspace Booking',
        description: isExtension ? 'Extend Booking' : `Booking ${formData.booking_type}`,
        order_id: order.id,
        prefill: {
          name: currentUser?.name,
          email: currentUser?.email,
          contact: currentUser?.contact_no,
        },
        handler: async function (response) {
          try {
            if (isExtension) {
              const callbackRes = await fetch(`${import.meta.env.VITE_API_BASE_URL}/payment/razorpay-callback?redirect_url=${encodeURIComponent(window.location.origin + '/booking/my-bookings')}`, {
                method: 'POST',
                headers: { 
                  'Content-Type': 'application/x-www-form-urlencoded',
                  'Accept': 'application/json'
                },
                body: new URLSearchParams({
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_signature: response.razorpay_signature,
                })
              });
              if (callbackRes.ok || callbackRes.redirected) {
                toastService.success('Booking extended successfully!');
                dispatch(bookingApi.util.invalidateTags(['Transactions', 'Bookings', 'UserBookings', 'ProfessionalDashboard']));
                onClose?.();
                return;
              } else {
                toastService.error('Failed to verify extension payment.');
                return;
              }
            }

            const payload = {
              ...enrichedFormData,
              payment_id: response.razorpay_payment_id,
              payment_status: 'PAID',
              points_redeemed: pointsToRedeem,
              paid_amount: amountToPay,
              total_price: baseAmount,
            };

            const result = await verifyPaymentAndCreateBooking({
              orderId: order.id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              transactionId,
              bookingData: payload,
            }).unwrap();

            if (result.success) {
              try {
                await checkIn({
                  entityId: formData.entity_id,
                  bookingId: result.booking?._id || result.bookingId,
                  isActive: isVisibilityEnabled,
                }).unwrap();
              } catch (checkInErr) {
                console.error('Failed to auto check-in:', checkInErr);
              }

              setBookingConfirmed(true);
              setTransactionHistory((prev) => [result.transaction, ...prev]);
              dispatch(clearBookingDraft());

              if (result.booking?.requires_food_order || result.requires_food_order) {
                setStep(3);
                dispatch(
                  setPendingFoodOrderBooking({
                    bookingId: result.booking?._id || result.bookingId,
                    entityId: formData.entity_id,
                  }),
                );
                toastService.success('Booking confirmed! Please proceed to menu.');
              } else {
                toastService.success('Booking confirmed successfully!');
                navigate('/booking/my-bookings');
                onClose?.();
              }
            }
          } catch (err) {
            console.error('Payment verification error:', err);
            toastService.error('Payment verification failed.');
          } finally {
            setIsPaymentInProgress(false);
            setIsSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
            setIsPaymentInProgress(false);
            toastService.info('Payment cancelled. Booking not confirmed.');
          },
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', (err) => {
        setIsSubmitting(false);
        setIsPaymentInProgress(false);
        toastService.error(`Payment failed: ${err.error.description}`);
      });
      setIsPaymentInProgress(true);
      paymentObject.open();
    } catch (err) {
      setIsSubmitting(false);
      toastService.error(err?.data?.message || err.message || 'Payment initiation failed.');
    }
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (isSubmitting) return;
    if (!validateForm()) return;

    if (!isExtension && !isReschedule) {
      try {
        const latestData = await refetchAvailableTables().unwrap();
        const tables = latestData?.availableTables || latestData?.data?.availableTables || [];
        const currentSelectedTableIds = Array.isArray(formData.table_no)
          ? formData.table_no
          : [formData.table_no];

        const areTablesAvailable = currentSelectedTableIds.every((id) =>
          tables.some((t) => t._id === id),
        );

        if (!areTablesAvailable && currentSelectedTableIds.length > 0) {
          toastService.error(
            'The selected table was just booked by someone else. Please choose another table.',
          );
          setFormData((prev) => ({ ...prev, table_no: [] }));
          return;
        }
      } catch (err) {
        console.warn('Could not verify table availability', err);
      }
    }

    setIsSubmitting(true);

    try {
      if (!formData.entity_id || !userId) {
        throw new Error('Booking info missing or user not authenticated.');
      }
      if (isReschedule) {
        const starts_at = `${formData.booking_start_date}T${formData.booking_start_time}:00.000Z`;
        const ends_at = `${formData.booking_end_date}T${formData.booking_end_time}:00.000Z`;

        await rescheduleBooking({
          bookingId: prefilledData.bookingId,
          bookingData: {
            ...formData,
            starts_at,
            ends_at,
          },
        }).unwrap();
        // toastService.success('Rescheduled successfully!');
        onClose?.();
        return;
      }

      if (isExtension) {
        const originalEnd = new Date(
          `${toISODate(prefilledData.booking_end_date)}T${prefilledData.booking_end_time}`,
        );
        const newEnd = new Date(`${formData.booking_end_date}T${formData.booking_end_time}`);
        if (newEnd <= originalEnd) {
          toastService.error('Please select a valid extended end time');
          return;
        }

        // If amount is 0 (subscription-covered), directly call extend API without payment
        if (baseAmount === 0) {
          const diffMs = newEnd - originalEnd;
          const extendedHours = Math.ceil(diffMs / (1000 * 60 * 60));
          await extendBookingHours({
            bookingId,
            extendedHours,
            newEndTime: formData.booking_end_time,
            newEndDate: formData.booking_end_date,
            paid_amount: 0,
            payment_method: 'SUBSCRIPTION',
          }).unwrap();
          // toastService.success('Booking extended (covered by subscription)');
          onClose?.();
          return;
        }

        await handlePayment({
          isExtension: true,
          bookingId: prefilledData.bookingId,
        });

        return;
      }

      const amountToPay = payableAmount;

      // Fully paid by credits
      if (useCreditPoints && amountToPay === 0) {
        await handlePayment();
        return;
      }

      const bookingData = {
        ...formData,
        user_id: userId,
        booking_end_date: formData.booking_end_date || formData.booking_start_date,
        booking_end_time: formData.booking_end_time,
        status: 'pending_payment',
        ...(useCreditPoints && {
          credit_points_used: creditPointsToUse,
          pointsToRedeem: creditPointsToUse,
        }),
      };

      if (formData.payment_method === 'razorpay') {
        await handlePayment();
      } else {
        const confirmedBookingData = {
          ...formData,
          user_id: userId,
          booking_end_date: formData.booking_end_date || formData.booking_start_date,
          booking_end_time: formData.booking_end_time,
          status: 'confirmed',
          payment_status: amountToPay === 0 ? 'paid_with_credits' : 'PAID',
          paid_amount: amountToPay,
          points_redeemed: useCreditPoints ? creditPointsToUse : 0,
          total_price: amountToPay,
        };
        await handlePayment();
      }
    } catch (err) {
      toastService.error(err?.data?.message || err.message || 'Booking failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Close popup and reset state
  const handleClose = () => {
    setStep(1);
    setBookingConfirmed(false);
    setUseCreditPoints(false);
    setCreditPointsToUse(0);
    setPromoCode('');
    setDraftPromoCode('');
    setPromoApplied(null);
    setPromoManuallyRemoved(false);
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-center justify-center p-4 sm:backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full md:max-w-4xl max-w-md max-h-[90vh] flex flex-col relative">
        {/* Header with close button */}
        <div className="flex items-center justify-between p-4 border-b">
          <Button
            type="button"
            onClick={prevStep}
            className="text-sm bg-[#0d9488] text-white px-4 py-1.5 rounded-lg flex items-center gap-2"
            title="Previous"
          >
            <Icon name="LeftArrowWhite" className="w-5 h-5" />
            Back
          </Button>

          <h1 className="md:text-xl text-lg font-semibold text-center flex-1">
            {isReschedule
              ? 'Reschedule Booking'
              : isExtension
                ? 'Extend Booking'
                : 'Book Workspace'}
          </h1>

          <Button onClick={handleClose} className="text-[#0d9488]">
            <Icon name="HiMarkRed" className="h-8 w-8" />
          </Button>
        </div>

        {/* Scrollable form content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 md:mb-0 mb-10">
          {!bookingConfirmed ? (
            <div className="flex flex-col md:flex-row gap-8">
              {/* Step 1: Booking Details Form */}
              <div className={`flex-1 space-y-4 ${step === 1 ? 'block' : 'hidden md:block'}`}>
                {isReschedule && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-700">
                    <p className="font-medium">📅 Rescheduling</p>
                    <p className="text-xs mt-1">
                      You can change the date and start time. Duration, seats, and table will remain
                      the same.
                    </p>
                  </div>
                )}
                {/* Booking Name Selection - Removed as per requirement */}
                {/* <div className="flex gap-3">
                    {['Individual', 'Team'].map((name) => (
                      <Button
                        key={name}
                        type="button"
                        onClick={() => setFormData((d) => ({ ...d, booking_name: name }))}
                        className={`flex-1 py-1.5 rounded-lg font-medium transition ${
                          formData.booking_name === name
                            ? 'bg-[#0d9488] text-white'
                            : 'bg-white border-2 border-gray-100 text-gray-600'
                        }`}
                        title={name}
                      >
                        {name}
                      </Button>
                    ))}
                    {errors.booking_name && (
                      <p className="text-red-500 text-sm">{errors.booking_name}</p>
                    )}
                  </div> */}

                {/* Date Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[#0d9488] font-medium">Start Date</label>
                    <div
                      className={`border-2 rounded-lg ${
                        errors.booking_start_date ? 'border-[var(--color-red)]' : 'border-gray-100'
                      }`}
                    >
                      <CommonDatePicker
                        value={formData.booking_start_date || ''}
                        onChange={(val) => {
                          setFormData((prev) => ({ ...prev, booking_start_date: val }));
                          setErrors((prev) => ({ ...prev, booking_start_date: undefined }));
                        }}
                        disabled={isExtension}
                        minDate={toISODate(new Date())}
                        className="w-full"
                        theme="light"
                      />
                    </div>
                    {errors.booking_start_date && (
                      <p className="text-red-500 text-sm">{errors.booking_start_date}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="text-[#0d9488] font-medium">End Date</label>
                    <div
                      className={`border-2 rounded-lg ${
                        errors.booking_end_date ? 'border-[var(--color-red)]' : 'border-gray-100'
                      }`}
                    >
                      <CommonDatePicker
                        value={formData.booking_end_date || ''}
                        onChange={(val) => {
                          setFormData((prev) => ({ ...prev, booking_end_date: val }));
                          setErrors((prev) => ({ ...prev, booking_end_date: undefined }));
                        }}
                        disabled={isExtension}
                        minDate={
                          formData.booking_start_date || toISODate(new Date())
                        }
                        className="w-full"
                        theme="light"
                      />
                    </div>
                  </div>
                </div>

                {/* Time Selection */}

                <div className="space-y-3">
                  {isSubscribed ? (
                    <details className="group border border-gray-100 rounded-lg">
                      <summary className="flex items-center justify-between p-2 cursor-pointer text-[#0d9488] font-medium hover:bg-gray-50 rounded-lg select-none list-none [&::-webkit-details-marker]:hidden">
                        <span className="text-sm">View Working Hours</span>
                        <span className="text-lg leading-none transition-transform group-open:rotate-180">
                          ▾
                        </span>
                      </summary>
                      <div className="text-sm text-gray-500 p-3 pt-2 border-t border-gray-100 space-y-1">
                        {[
                          'Monday',
                          'Tuesday',
                          'Wednesday',
                          'Thursday',
                          'Friday',
                          'Saturday',
                          'Sunday',
                        ].map((day) => {
                          const availability = displayWorkspace?.weeklyAvailability?.[day];
                          if (!availability) return null;

                          const shifts = (
                            availability.shifts && availability.shifts.length > 0
                              ? availability.shifts
                              : availability.open && availability.close
                                ? [{ open: availability.open, close: availability.close }]
                                : []
                          ).filter((s) => s.open && s.close);

                          return (
                            <div key={day} className="flex justify-between items-start">
                              <span>{day}</span>
                              <div className="flex flex-col items-end">
                                {availability.status === 'Closed' || shifts.length === 0 ? (
                                  <span className="text-red-400">Closed</span>
                                ) : (
                                  shifts.map((shift, idx) => (
                                    <span key={idx}>
                                      {formatTo12Hour(shift.open)} - {formatTo12Hour(shift.close)}
                                    </span>
                                  ))
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center justify-between p-4 border-2 border-dashed border-gray-200 rounded-xl bg-gray-50 text-left gap-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-white p-2 rounded-full shadow-sm border border-gray-100">
                          <MdLock className="w-5 h-5 text-gray-400" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-800 text-sm mb-0">
                            Working Hours Locked{' '}
                            <span className="hidden sm:inline text-gray-400 mx-1">–</span>{' '}
                            <span className="text-gray-500 font-normal text-xs sm:text-sm">
                              Subscribe to view venue working hours.
                            </span>
                          </h4>
                        </div>
                      </div>
                      <Button
                        onClick={() => {
                          onClose?.();
                          navigate('/booking/subscription');
                        }}
                        className="bg-[#0d9488] text-white px-4 py-1.5 rounded-lg font-medium text-xs whitespace-nowrap"
                      >
                        View Plans
                      </Button>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Start Time */}
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">Start Time</label>
                      <div
                        className={`border-2 rounded-lg px-3 py-2 ${
                          errors.booking_start_time
                            ? 'border-[var(--color-red)]'
                            : 'border-gray-100'
                        }`}
                      >
                        <CommonTimePicker
                          variant="v2"
                          value={formData.booking_start_time}
                          onChange={(val) => {
                            setFormData((prev) => {
                              const updates = { ...prev, booking_start_time: val };
                              if (val && !prev.booking_end_time && !isReschedule) {
                                const [h, m] = val.split(':').map(Number);
                                const newH = (h + 1) % 24;
                                updates.booking_end_time = `${String(newH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
                              }
                              return updates;
                            });
                            setErrors((prev) => ({
                              ...prev,
                              booking_start_time: undefined,
                              booking_end_time: undefined,
                            }));
                          }}
                          disabled={isExtension}
                          className="w-full"
                          theme="light"
                          placeholder="Start time"
                          closedDay={startTimeConstraints.closedDay}
                          availabilityHint={startTimeConstraints.availabilityHint}
                          defaultTime={startTimeConstraints.defaultTime}
                        />
                      </div>
                      {startTimeConstraints.closedDay && (
                        <p className="text-red-500 text-xs mt-1 font-medium bg-red-50 p-1.5 rounded-md border border-red-100">
                          No available time slots for the selected date. Please choose a different
                          date.
                        </p>
                      )}
                      {errors.booking_start_time && (
                        <p className="text-red-500 text-xs">{errors.booking_start_time}</p>
                      )}
                      {!isExtension && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {[-60, -30, 30, 60].map((offset) => (
                            <Button
                              key={offset}
                              type="button"
                              size="xs"
                              onClick={() => {
                                if (!formData.booking_start_time) return;
                                const [h, m] = formData.booking_start_time.split(':').map(Number);
                                let newMin = h * 60 + m + offset;
                                if (newMin < 0) newMin += 24 * 60;
                                if (newMin >= 24 * 60) newMin -= 24 * 60;
                                const newH = Math.floor(newMin / 60) % 24;
                                const newM = newMin % 60;
                                const newTime = `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;

                                setFormData((prev) => {
                                  const updates = { ...prev, booking_start_time: newTime };
                                  if (!prev.booking_end_time && !isReschedule) {
                                    const newEndH = (newH + 1) % 24;
                                    updates.booking_end_time = `${String(newEndH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`;
                                  }
                                  return updates;
                                });
                              }}
                              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs font-medium transition-colors"
                            >
                              {offset > 0 ? '+' : '-'}
                              {Math.abs(offset) === 60 ? '1h' : '30m'}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* End Time */}
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-gray-700">End Time</label>
                      <div
                        className={`border-2 rounded-lg px-3 py-2 ${
                          errors.booking_end_time ? 'border-[var(--color-red)]' : 'border-gray-100'
                        }`}
                      >
                        <CommonTimePicker
                          variant="v2"
                          value={formData.booking_end_time}
                          onChange={(val) => {
                            setFormData((prev) => ({ ...prev, booking_end_time: val }));
                            setErrors((prev) => ({ ...prev, booking_end_time: undefined }));
                          }}
                          disabled={isReschedule}
                          className="w-full"
                          theme="light"
                          placeholder="End time"
                          closedDay={endTimeConstraints.closedDay}
                          availabilityHint={endTimeConstraints.availabilityHint}
                          defaultTime={endTimeConstraints.defaultTime}
                        />
                      </div>
                      {endTimeConstraints.closedDay && (
                        <p className="text-red-500 text-xs mt-1 font-medium bg-red-50 p-1.5 rounded-md border border-red-100">
                          No available time slots for the selected date. Please choose a different
                          date.
                        </p>
                      )}
                      {errors.booking_end_time && (
                        <p className="text-red-500 text-xs">{errors.booking_end_time}</p>
                      )}
                      {!isReschedule && !isExtension && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {[-60, -30, 30, 60].map((offset) => (
                            <Button
                              key={offset}
                              type="button"
                              size="xs"
                              onClick={() => {
                                if (!formData.booking_end_time) return;
                                const [h, m] = formData.booking_end_time.split(':').map(Number);
                                let newMin = h * 60 + m + offset;
                                if (newMin < 0) newMin += 24 * 60;
                                if (newMin >= 24 * 60) newMin -= 24 * 60;
                                const newH = Math.floor(newMin / 60) % 24;
                                const newM = newMin % 60;
                                setFormData((prev) => ({
                                  ...prev,
                                  booking_end_time: `${String(newH).padStart(2, '0')}:${String(newM).padStart(2, '0')}`,
                                }));
                              }}
                              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-1 rounded text-xs font-medium transition-colors"
                            >
                              {offset > 0 ? '+' : '-'}
                              {Math.abs(offset) === 60 ? '1h' : '30m'}
                            </Button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Extend Buttons (Only for Extension) */}
                {isExtension && (
                  <div className="space-y-2">
                    <label className="text-[#0d9488] font-medium">Quick Extend</label>
                    <div className="flex gap-2">
                      {[30, 60, 120].map((minutes) => (
                        <Button
                          key={minutes}
                          type="button"
                          onClick={() => {
                            const currentEnd = new Date(
                              `${formData.booking_end_date}T${formData.booking_end_time}`,
                            );
                            const newEnd = new Date(currentEnd.getTime() + minutes * 60000);

                            // Format new date and time using local time components to avoid timezone shifts
                            const year = newEnd.getFullYear();
                            const month = String(newEnd.getMonth() + 1).padStart(2, '0');
                            const day = String(newEnd.getDate()).padStart(2, '0');
                            const newDateStr = `${year}-${month}-${day}`;

                            const newTimeStr = newEnd.toTimeString().slice(0, 5);

                            setFormData((prev) => ({
                              ...prev,
                              booking_end_date: newDateStr,
                              booking_end_time: newTimeStr,
                            }));
                          }}
                          className="flex-1 bg-teal-50 text-[#0d9488] border border-teal-200 py-2 rounded-lg text-sm hover:bg-teal-100 transition"
                        >
                          +{minutes >= 60 ? `${minutes / 60}h` : `${minutes}m`}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Duration Type Selection */}
                {/* <div className="space-y-2">
                    <label className="text-[#0d9488] font-medium">Duration Type</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['hourly', 'daily', 'monthly'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setFormData((d) => ({ ...d, durationType: type }))}
                          className={`py-2.5 rounded-lg font-medium transition capitalize ${
                            formData.durationType === type
                              ? 'bg-emerald-500 text-white'
                              : 'bg-white border-2 border-gray-100 text-gray-600'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                    {errors.durationType && (
                      <p className="text-red-500 text-sm">{errors.durationType}</p>
                    )}
                  </div> */}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Number of Guests Input */}
                  <div className={`space-y-2 ${isReschedule ? 'opacity-60' : ''}`}>
                    <label className="text-[#0d9488] font-medium">Number of Seats</label>
                    <input
                      type="number"
                      name="no_of_guests"
                      value={formData.no_of_guests}
                      onChange={handleChange}
                      min="1"
                      disabled={isReschedule || isExtension}
                      className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                        errors.no_of_guests ? 'border-[var(--color-red)]' : 'border-gray-100'
                      } ${isReschedule || isExtension ? 'cursor-not-allowed bg-gray-50' : ''}`}
                    />
                    {isReschedule && (
                      <p className="text-xs text-gray-400">Cannot change seats during reschedule</p>
                    )}
                    {isExtension && (
                      <p className="text-xs text-gray-400">Cannot change seats during extension</p>
                    )}
                    {errors.no_of_guests && (
                      <p className="text-red-500 text-sm">{errors.no_of_guests}</p>
                    )}
                  </div>

                  {/* Table Selection */}
                  <div className={`space-y-2 ${isReschedule ? 'opacity-60' : ''}`}>
                    <label className="text-[#0d9488] font-medium">Select Table</label>
                    {isReschedule && (
                      <p className="text-xs text-gray-400">
                        Table cannot be changed during reschedule
                      </p>
                    )}
                    {isExtension && (
                      <p className="text-xs text-gray-400">
                        Table cannot be changed during extension
                      </p>
                    )}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto p-1">
                      {suitableTables.length > 0 ? (
                        suitableTables.map((table) => {
                          const isSelected =
                            Array.isArray(formData.table_no) &&
                            formData.table_no.includes(table._id);
                          const isDisabled = isReschedule || !table.isAvailable;

                          return (
                            <button
                              key={table._id}
                              type="button"
                              disabled={isDisabled || isExtension}
                              onClick={() =>
                                setFormData((prev) => ({
                                  ...prev,
                                  table_no: [table._id], // Single select for now
                                }))
                              }
                              className={`p-2 rounded-lg border text-sm font-medium transition relative flex flex-col items-center justify-center ${
                                isSelected
                                  ? 'bg-[#0d9488] text-white border-[#0f766e] py-1.5'
                                  : isDisabled
                                    ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                    : 'bg-white border-gray-100 text-gray-600 hover:border-[#0f766e] py-1.5'
                              }`}
                            >
                              <span>
                                Table {table.table_no} ({table.occupancy})
                              </span>
                              {table.spaceType?.name && (
                                <span
                                  className={`text-[10px] ${isSelected ? 'text-teal-50' : 'text-gray-400'}`}
                                >
                                  {table.spaceType.name}
                                </span>
                              )}
                              {!table.isAvailable && (
                                <span className="block text-[10px] text-red-400">Unavailable</span>
                              )}
                            </button>
                          );
                        })
                      ) : (
                        <div className="col-span-full text-gray-600 text-sm p-2 border rounded bg-gray-50">
                          {isFetchingTables
                            ? 'Loading tables...'
                            : !formData.booking_start_date ||
                                !formData.booking_start_time ||
                                !formData.booking_end_time
                              ? 'Please select date and time to view available tables'
                              : 'No suitable tables for the selected number of guests'}
                        </div>
                      )}
                    </div>
                    {!isReschedule && suitableTables.length > 0 && (
                      <p className="text-sm text-gray-600">
                        {suitableTables.filter((t) => t.isAvailable).length} table(s) available
                      </p>
                    )}
                    {errors.table_no && <p className="text-red-500 text-sm">{errors.table_no}</p>}
                  </div>
                </div>

                {/* Advanced Options */}
                <details className="group border border-gray-100 rounded-lg">
                  <summary className="flex items-center justify-between p-3 cursor-pointer text-gray-700 font-medium hover:bg-gray-50 rounded-lg select-none list-none [&::-webkit-details-marker]:hidden">
                    <span className="text-sm">Advanced Options (Optional)</span>
                    <span className="text-lg leading-none transition-transform group-open:rotate-180">
                      ▾
                    </span>
                  </summary>
                  <div className="p-4 border-t border-gray-100 space-y-4">
                    {/* Booking Purpose Input */}
                    <div className={`space-y-2 ${isReschedule ? 'opacity-60' : ''}`}>
                      <label className="text-[#0d9488] font-medium">
                        Booking Purpose{' '}
                        <span className="text-gray-400 font-normal text-sm">(Optional)</span>
                      </label>
                      <textarea
                        name="booking_purpose"
                        value={formData.booking_purpose}
                        onChange={handleChange}
                        rows="3"
                        disabled={isReschedule || isExtension}
                        placeholder="e.g., Team meeting, client presentation, individual work"
                        className={`w-full p-3 border-2 rounded-lg focus:outline-none ${
                          errors.booking_purpose ? 'border-[var(--color-red)]' : 'border-gray-100'
                        } ${isReschedule || isExtension ? 'cursor-not-allowed bg-gray-50' : ''}`}
                      ></textarea>
                      {errors.booking_purpose && (
                        <p className="text-red-500 text-sm">{errors.booking_purpose}</p>
                      )}
                    </div>

                    {/* Community Visibility Toggle */}
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-center justify-between shadow-sm">
                      <div className="flex-1 pr-4">
                        <p className="text-sm font-semibold text-gray-800">Community Visibility</p>
                        <p className="text-xs text-gray-500 mt-1">
                          Show me to other professionals at this venue today.
                        </p>
                      </div>
                      <div
                        className="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary"
                        onClick={() => setIsVisibilityEnabled(!isVisibilityEnabled)}
                      >
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={isVisibilityEnabled}
                          readOnly
                        />
                        <span
                          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                            isVisibilityEnabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                          style={{ backgroundColor: isVisibilityEnabled ? '#10B981' : '#ccc' }}
                        ></span>
                      </div>
                    </div>
                  </div>
                </details>

                {/* Subscription Info Banner — Step 1 */}
                {priceData?.subscriptionInfo?.isActive && (
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-3">
                    <div className="flex items-start gap-2">
                      <span className="text-lg mt-0.5">☀️</span>
                      <div className="text-sm w-full">
                        <p>
                          Your <strong>{priceData.subscriptionInfo.planName}</strong> includes{' '}
                          {priceData.subscriptionInfo.totalQuotaHours} free hours.
                          {priceData.subscriptionInfo.endDate && (
                            <span className="text-gray-500">
                              {' '}
                              Valid until{' '}
                              {new Date(priceData.subscriptionInfo.endDate).toLocaleDateString(
                                'en-IN',
                                { day: '2-digit', month: 'short', year: 'numeric' },
                              )}
                              .
                            </span>
                          )}
                        </p>
                        <div className="mt-2 font-medium text-emerald-800 flex flex-col gap-0.5 bg-white/50 p-2 rounded-lg border border-emerald-100">
                          <div className="flex justify-between">
                            <span>Available Quota:</span>
                            <span>{priceData.subscriptionInfo.remainingHours} hrs</span>
                          </div>
                          {priceData.subscriptionInfo.hoursToDebit > 0 && (
                            <div className="flex justify-between text-emerald-700">
                              <span>This Booking Uses:</span>
                              <span>-{priceData.subscriptionInfo.hoursToDebit} hrs</span>
                            </div>
                          )}
                        </div>
                        {priceData.subscriptionInfo.excessHoursCharged > 0 && (
                          <p className="text-amber-600 mt-1.5 text-xs">
                            {priceData.subscriptionInfo.excessHoursCharged} hours beyond your
                            remaining quota are charged. (Limit:{' '}
                            {priceData.subscriptionInfo.coveredGuests} guests)
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Food Order Requirement Section for Subscriptions */}
                {(priceData?.subscriptionInfo?.isActive || hasActiveSubscription) && (
                  isFoodWaived ? (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 mt-3 flex items-center gap-2.5 text-xs font-semibold text-emerald-800">
                      <span className="text-base">✨</span>
                      <span>Food ordering is <strong>not compulsory</strong> for your VIP subscription.</span>
                    </div>
                  ) : (
                    <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 mt-3 shadow-sm">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-amber-100 text-amber-800 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-xl">
                          🍔
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-bold text-amber-950 text-sm">Food Order Compulsory</h4>
                            <span className="text-[10px] font-extrabold uppercase bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full border border-amber-300">
                              Required
                            </span>
                          </div>
                          <p className="text-xs text-amber-900 mt-1 leading-relaxed">
                            Food ordering is <strong>compulsory</strong> for your current subscription plan (
                            <strong>{priceData?.subscriptionInfo?.planName || activeSubscription?.plan?.name || 'Economical / Premium'}</strong>
                            ). You must place a food order for your workspace visit.
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              dispatch(
                                openFoodModal({
                                  entityId: formData.entity_id,
                                  entityName: workspace?.name,
                                }),
                              )
                            }
                            className="mt-3 inline-flex items-center gap-2 bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md transition-all transform hover:scale-[1.02]"
                          >
                            <Icon name="MdRestaurantMenu" className="w-4 h-4" />
                            Browse Menu & Order Food
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                )}

                {/* Booking Policies & Nuances */}
                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 text-xs space-y-3 mt-4 mb-4">
                  <h4 className="font-semibold text-blue-800 text-sm flex items-center gap-1.5">
                    <Icon name="MdInfoOutline" className="w-4 h-4" /> Good to Know
                  </h4>
                  <ul className="list-disc pl-4 space-y-2 text-blue-900/80">
                    {Number(workspace?.pricePerHour) === 0 ? (
                      <li>
                        <strong>Pricing:</strong> Free.
                      </li>
                    ) : workspace?.pricePerHour === 150 || workspace?.pricePerHour === 149 ? (
                      <li>
                        <strong>Dynamic Pricing:</strong> Under 3 hours = ₹149/hr. 3-5 hours = ₹49/hr.
                        Flat 6 hours = ₹250!
                      </li>
                    ) : (
                      <li>
                        <strong>Pricing:</strong> ₹{workspace?.pricePerHour}/hour.
                      </li>
                    )}
                    <li>
                      <strong>Cashback Rules:</strong> Earn up to{' '}
                      <strong>{spendCashbackPercent ?? '—'}%</strong> of your cash spend as credits after your booking is successfully completed. Free bookings, failed payments, and
                      cancelled bookings do not earn credits. (
                      {creditConfig.creditRateLabel ||
                        (creditValueInr != null
                          ? `1 credit = ₹${Number(creditValueInr).toFixed(2)}`
                          : 'Loading credit rate…')}
                      )
                    </li>
                    <li>
                      <strong>Guest Limits:</strong> Subscriptions cover up to 2 guests. Extra
                      guests are charged standard rates.
                    </li>
                    <li>
                      <strong>Food Ordering Policy:</strong>{' '}
                      {isFoodWaived
                        ? 'Food ordering is not compulsory for your VIP plan.'
                        : 'Food ordering is compulsory with your current subscription plan.'}
                    </li>
                  </ul>
                </div>

                {/* Next Step Button */}
                <div className="flex justify-center pt-2 md:hidden">
                  <Button
                    type="button"
                    onClick={nextStep}
                    disabled={isLoading}
                    className="bg-[#0d9488] text-white font-semibold py-1.5 rounded-lg w-full transition disabled:opacity-60 shadow-lg"
                    title="Next"
                  >
                    {isLoading ? 'Processing...' : userId ? 'Next' : 'Sign In to Book'}
                  </Button>
                </div>
              </div>

              {/* Step 2: Booking Summary & Payment with Credit Points */}
              <div
                className={`flex-1 ${step === 2 ? 'block' : 'hidden md:block'} overflow-y-auto pr-1`}
              >
                {showAllPromosScreen ? (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
                      <button
                        onClick={() => setShowAllPromosScreen(false)}
                        className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <MdArrowBack className="w-5 h-5 text-gray-700" />
                      </button>
                      <h3 className="font-semibold text-lg text-gray-800">Available Offers</h3>
                    </div>

                    <div className="space-y-3">
                      {availablePromos.map((promo) => (
                        <VoucherCard
                          key={promo._id}
                          promo={promo}
                          compact={true}
                          showActions={true}
                          onClaim={(p) => {
                            applyPromo(p.code);
                            setShowAllPromosScreen(false);
                          }}
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg text-center">Booking Summary & Payment</h3>

                    <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_2px_12px_rgba(0,0,0,0.04)] relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-teal-400 to-emerald-500 rounded-l-2xl"></div>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 text-sm pl-2">
                        {[
                          ['Seats', formData.no_of_guests],
                          [
                            'Duration',
                            `${calculateDurationInHours(
                              formData.booking_start_date,
                              formData.booking_end_date,
                              formData.booking_start_time,
                              formData.booking_end_time,
                              formData.booking_type,
                              displayWorkspace?.weeklyAvailability,
                            )} Hours`,
                          ],
                          [
                            'Chargeable Duration',
                            formData.booking_type === 'Day'
                              ? `${Math.ceil((new Date(formData.booking_end_date) - new Date(formData.booking_start_date)) / (1000 * 60 * 60 * 24) + 1)} Day(s)`
                              : formData.booking_type === 'Weekly'
                                ? '1 Week'
                                : formData.booking_type === 'Monthly'
                                  ? '1 Month'
                                  : `${Math.ceil((new Date(`${formData.booking_end_date}T${formData.booking_end_time}`) - new Date(`${formData.booking_start_date}T${formData.booking_start_time}`)) / (1000 * 60 * 60))} Hours`,
                          ],
                          [
                            'Date & Time',
                            formData.booking_start_date === formData.booking_end_date
                              ? `${formatToDDMMYY(formData.booking_start_date)} | ${formatTo12Hour(formData.booking_start_time)} - ${formatTo12Hour(formData.booking_end_time)}`
                              : `${formatToDDMMYY(formData.booking_start_date)} ${formatTo12Hour(formData.booking_start_time)} - ${formatToDDMMYY(formData.booking_end_date)} ${formatTo12Hour(formData.booking_end_time)}`,
                          ],
                        ].map(([label, value]) => (
                          <div key={label} className="flex flex-col">
                            <dt className="text-gray-400 text-[11px] uppercase tracking-wider font-bold mb-1">
                              {label}
                            </dt>
                            <dd className="font-bold text-gray-800 text-[15px] leading-tight">
                              {value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    {/* Promo Code Section */}
                    {!isReschedule && (
                      <div className="border border-gray-100 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-[#0d9488]">Promo Code</h4>
                        </div>

                        <PromoCodeInput
                          value={draftPromoCode}
                          onChange={(val) => {
                            setDraftPromoCode(val);
                            if (promoError) setPromoError('');
                          }}
                          onApply={() => applyPromo(draftPromoCode)}
                          onRemove={removePromo}
                          error={promoError}
                          appliedPromo={promoApplied}
                          isLoading={isCalculatingPrice}
                        />

                        {!promoApplied && availablePromos.length > 0 && bestPromo && (
                          <div className="mt-4">
                            <p className="text-sm font-semibold text-gray-700 mb-2">
                              Best Offer For You
                            </p>
                            <VoucherCard
                              promo={bestPromo}
                              compact={true}
                              showActions={true}
                              showImageToggle={true}
                              onClaim={(p) => applyPromo(p.code)}
                            />

                            <button
                              type="button"
                              onClick={() => {
                                setShowAllPromosScreen(true);
                                if (scrollRef.current) {
                                  scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
                                }
                              }}
                              className="mt-3 text-[#0d9488] text-sm font-semibold hover:underline flex items-center gap-1"
                            >
                              View more offers
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Credit Points Redemption Section */}
                    {userCreditPoints > 0 && baseAmount > 0 && (
                      <div className="bg-blue-50 border border-primary rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h4 className="font-semibold text-[#0d9488]">
                              Credit Points Available
                            </h4>
                            <p className="text-[#0d9488] text-sm">
                              You have {userCreditPoints} points (₹
                              {userCreditBalanceInInr != null
                                ? Number(userCreditBalanceInInr).toFixed(2)
                                : '…'})
                              )
                            </p>
                          </div>
                          <Button
                            type="button"
                            onClick={() => {
                              setUseCreditPoints(!useCreditPoints);
                              if (!useCreditPoints) {
                                setCreditPointsToUse(maxCreditsUsable);
                              } else {
                                setCreditPointsToUse(0);
                              }
                            }}
                            className={`px-4 py-2 rounded-lg font-medium transition ${
                              useCreditPoints
                                ? 'bg-[#0d9488] text-white'
                                : 'bg-white border border-primary text-[#0d9488]'
                            }`}
                            title={useCreditPoints ? 'Using Credits' : 'Use Credits'}
                          >
                            {useCreditPoints ? 'Using Credits' : 'Use Credits'}
                          </Button>
                        </div>

                        {useCreditPoints && (
                          <div className="mt-3 space-y-3">
                            <div className="flex items-center justify-between">
                              <label className="text-sm font-medium text-gray-600">
                                Points to use:
                              </label>
                              <Button
                                type="button"
                                onClick={handleUseAllCreditPoints}
                                className="text-xs bg-blue-100 text-[#0d9488] px-2 py-1 rounded hover:bg-blue-200 transition"
                                title="Use Max"
                              >
                                Use Max
                              </Button>
                            </div>

                            <div className="flex items-center space-x-3">
                              <input
                                type="range"
                                min="0"
                                max={maxCreditsUsable}
                                value={creditPointsToUse}
                                onChange={handleCreditPointsChange}
                                className="flex-1 h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer"
                              />
                              <div className="w-20">
                                <input
                                  type="number"
                                  min="0"
                                  max={maxCreditsUsable}
                                  value={creditPointsToUse}
                                  onChange={handleCreditPointsChange}
                                  className="w-full p-2 border border-gray-100 rounded text-center text-sm"
                                />
                              </div>
                            </div>

                            <div className="flex justify-between text-sm pt-2 border-t border-blue-200">
                              <span className="text-gray-600">Points value:</span>
                              <span className="font-semibold">
                                ₹{redeemPointsValueInr.toFixed(2)}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bill Details (Receipt Style) */}
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden mt-6">
                      <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                        <h4 className="font-semibold text-gray-800">Bill Details</h4>
                        <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-md font-medium">
                          Receipt
                        </span>
                      </div>

                      <div className="p-4 space-y-3 text-sm">
                        <div className="flex justify-between items-start">
                          <div className="text-gray-600">
                            Base Booking Fare
                            {priceData?.payableHours > 0 && formData.booking_type === 'Day' && (
                              <div className="text-xs text-gray-400 mt-0.5">
                                {Number(workspace?.pricePerHour) === 0 ? (
                                  'Free'
                                ) : (
                                  <>
                                    {priceData.payableHours} hours × ₹
                                    {Math.round(
                                      (priceData.originalAmount || baseAmount) / priceData.payableHours,
                                    )}
                                    /hr avg
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                          <span className="font-medium text-gray-800">
                            ₹{isReschedule ? 0 : priceData?.originalAmount || baseAmount}
                          </span>
                        </div>

                        {promoApplied && (
                          <div className="flex justify-between items-center text-emerald-600">
                            <span className="flex items-center gap-1">
                              <Icon name="MdLocalOffer" className="w-4 h-4" /> Promo Discount
                            </span>
                            <span>-₹{promoApplied.discount_amount}</span>
                          </div>
                        )}

                        {priceData?.subscriptionInfo?.savedAmount > 0 && (
                          <div className="flex justify-between items-center text-emerald-600">
                            <span className="flex items-center gap-1">
                              <Icon name="MdCardMembership" className="w-4 h-4" /> Subscription
                              Savings
                            </span>
                            <span>-₹{priceData.subscriptionInfo.savedAmount}</span>
                          </div>
                        )}

                        {useCreditPoints && creditPointsToUse > 0 && (
                          <div className="flex justify-between items-center text-blue-600">
                            <span className="flex items-center gap-1">
                              <Icon name="MdGeneratingTokens" className="w-4 h-4" /> Credit Points (
                              {creditPointsToUse})
                            </span>
                            <span>
                              -₹{redeemPointsValueInr.toFixed(2)}
                            </span>
                          </div>
                        )}

                        {/* Dashed line */}
                        <div className="border-t border-dashed border-gray-200 my-2"></div>

                        <div className="flex justify-between items-center font-bold text-gray-900 text-lg">
                          <span>To Pay</span>
                          <span>₹{isReschedule ? 0 : payableAmount}</span>
                        </div>
                      </div>

                      {/* Swiggy/Zomato style Total Savings Banner */}
                      {(promoApplied ||
                        priceData?.subscriptionInfo?.savedAmount > 0 ||
                        (useCreditPoints && creditPointsToUse > 0)) &&
                        !isReschedule && (
                          <div className="bg-emerald-50 px-4 py-2.5 border-t border-emerald-100 flex items-center justify-center gap-2">
                            <span className="text-emerald-700 font-semibold text-sm">
                              🎉 You saved ₹
                              {(
                                (promoApplied?.discount_amount || 0) +
                                (priceData?.subscriptionInfo?.savedAmount || 0) +
                                (useCreditPoints
                                  ? redeemPointsValueInr
                                  : 0)
                              ).toFixed(2)}{' '}
                              on this booking!
                            </span>
                          </div>
                        )}
                    </div>

                    {/* Points Earned Banner */}
                    {calculatedPointsEarned > 0 && payableAmount > 0 && !isReschedule && (
                      <div className="bg-gradient-to-r from-teal-50 to-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between shadow-sm mt-2">
                        <div className="flex items-start gap-3">
                          <div className="bg-white p-2 rounded-full shadow-sm">
                            <span className="text-xl">💰</span>
                          </div>
                          <div>
                            <p className="font-semibold text-emerald-800 text-sm">Earn Cashback!</p>
                            <p className="text-xs text-emerald-600 mt-1">
                              You can earn up to{' '}
                              <span className="font-bold">
                                {calculatedPointsEarned} credit points
                              </span>{' '}
                              (worth ₹{earnedCashbackInr != null ? Number(earnedCashbackInr).toFixed(2) : '…'}) —
                              actual cashback is a random of your cash spend
                              after your booking is successfully completed.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    {/* Payment Method */}
                    <div className="mt-4">
                      <InputCard label="Payment Method">
                        <div className="w-full border rounded p-2 bg-gray-50">
                          {isCalculatingPrice
                            ? 'Calculating...'
                            : payableAmount === 0
                              ? promoApplied
                                ? 'Promotional Offer'
                                : baseAmount === 0
                                  ? 'Covered by Subscription'
                                  : 'Paid with Credit Points'
                              : 'Razorpay'}
                        </div>
                      </InputCard>
                    </div>

                    {/* Navigation Buttons */}
                    <div className="flex justify-end mt-4">
                      <Button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isSubmitting || isLoading || isPaymentInProgress || !!promoError}
                        className="bg-[#0d9488] text-white py-1.5 px-4 rounded-lg transition disabled:opacity-60 w-full"
                        title={payableAmount === 0 ? 'Confirm Booking' : 'Pay Now'}
                      >
                        {isPaymentInProgress
                          ? 'Processing Payment...'
                          : isSubmitting || isLoading
                            ? 'Processing...'
                            : isReschedule
                              ? 'Confirm Reschedule'
                              : payableAmount === 0
                                ? 'Confirm Booking'
                                : 'Pay Now'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : step === 3 ? (
            <div className="space-y-6 p-6 text-center animate-fadeIn">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <Icon name="HiCheckCircle" className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-extrabold text-gray-800">Booking Confirmed!</h2>
              <p className="text-gray-600">
                Your seat at <span className="font-semibold">{workspace?.name}</span> is reserved.
              </p>

              <div className="p-6 bg-amber-50 rounded-2xl border border-amber-200 shadow-sm">
                <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icon name="MdRestaurantMenu" className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-amber-900">Mandatory F&B Order Required</h3>
                <p className="text-sm text-amber-700 mt-2">
                  This venue requires a minimum food and beverage spend of{' '}
                  <span className="font-bold text-lg">₹{workspace?.minimumFoodSpend || 0}</span> to
                  validate your booking.
                </p>
              </div>

              <div className="space-y-3 pt-4">
                <Button
                  type="button"
                  onClick={() => {
                    dispatch(
                      openFoodModal({
                        bookingId: transactionHistory[0]?.bookingId || prefilledData?.bookingId,
                        entityId: formData.entity_id,
                        entityName: workspace?.name,
                      }),
                    );
                    onClose?.();
                  }}
                  className="w-full bg-[#0d9488] text-white py-4 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2"
                >
                  <Icon name="MdRestaurantMenu" className="w-5 h-5" />
                  Browse Menu & Order Now
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    navigate('/booking/my-bookings');
                    onClose?.();
                  }}
                  className="text-gray-500 hover:text-gray-700 text-sm font-medium transition"
                >
                  Order Later (Booking stays pending check-in)
                </button>
              </div>
            </div>
          ) : (
            /* Booking Confirmation Screen (remains the same) */
            <div className="space-y-6 p-4">
              <div className="text-center space-y-2">
                <h2 className="text-2xl font-bold text-[#0d9488]">Booking Confirmed!</h2>
                <p className="text-gray-600">Your booking has been successfully confirmed.</p>
                <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-700 font-medium">
                    WiFi details will be shared via email 10–15 minutes before your booking start
                    time.
                  </p>
                </div>

                {/* Payment Details */}
                {transactionHistory[0] && (
                  <div className="mt-4 p-4 bg-green-50 rounded-lg border border-green-100">
                    <h3 className="font-semibold mb-2">Payment Details</h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-gray-600">Transaction ID:</span>
                      <span className="font-mono">{transactionHistory[0].paymentId}</span>
                      {/* Show original amount and final amount for transparency */}
                      <span className="text-gray-600">Original Amount:</span>
                      <span>₹{Math.round(transactionHistory[0].amount)}</span>
                      <span className="text-gray-600">Amount Paid:</span>
                      <span className="font-semibold text-green-500">
                        ₹
                        {transactionHistory[0].finalAmount?.toFixed(2) ||
                          transactionHistory[0].amount.toFixed(2)}
                      </span>
                      {/* Show points discount if applicable */}
                      {transactionHistory[0].points && (
                        <>
                          <span className="text-gray-600">Points Used:</span>
                          <span>{transactionHistory[0].points.redeemed} points</span>
                          <span className="text-gray-600">Points Discount:</span>
                          <span className="text-green-500">
                            -₹{Math.round(transactionHistory[0].points.discount)}
                          </span>
                          <span className="text-gray-600">Points Earned:</span>
                          <span className="text-[#0d9488]">
                            +{transactionHistory[0].points.earned} points
                          </span>
                        </>
                      )}

                      <span className="text-gray-600">Date:</span>
                      <span>{new Date(transactionHistory[0].timestamp).toLocaleString()}</span>
                      <span className="text-gray-600">Status:</span>
                      <span className="text-green-500 font-medium">
                        {transactionHistory[0].status === 'completed' ? 'Completed' : 'Pending'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="mt-6">
                  <Button
                    type="button"
                    onClick={handleClose}
                    className="bg-[#0d9488] text-white py-2 px-6 rounded-xl  transition w-full"
                    title="Close"
                  >
                    Close
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {}}
                    className="mt-2 text-[#0d9488] hover:underline text-sm"
                    title="View Transaction History"
                  >
                    View Transaction History
                  </Button>
                </div>
              </div>

              {/* Transaction History Section */}
              {transactionHistory.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-semibold text-lg mb-3">Recent Transactions</h3>
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                    {transactionHistory.map((txn, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg border">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">{txn.workspace}</p>
                            <p className="text-sm text-gray-600">
                              {new Date(txn.timestamp).toLocaleString()}
                            </p>
                          </div>
                          <div className="text-right">
                            {/* Show final amount instead of original amount */}
                            <p className="font-semibold">
                              ₹{Math.round(txn.finalAmount || txn.amount)}
                            </p>
                            {txn.finalAmount && txn.finalAmount !== txn.amount && (
                              <p className="text-xs text-gray-600 line-through">
                                ₹{Math.round(txn.amount)}
                              </p>
                            )}
                            {txn.points && (
                              <p className="text-xs text-[#0d9488]">
                                {txn.points.redeemed} pts used
                              </p>
                            )}
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                txn.status === 'completed'
                                  ? 'bg-green-100 text-green-500'
                                  : txn.status === 'failed'
                                    ? 'bg-red-100 text-red-500'
                                    : 'bg-yellow-100 text-yellow-500'
                              }`}
                            >
                              {txn.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Error Display */}
          {isError && (
            <p className="text-red-500 text-center font-medium mt-2">
              {error?.data?.message || 'Something went wrong'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingPopup;
