import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../features/BookingOverview/ui/select';
import {
  useGetAllEntityDataMutation,
  useGetEntityDataByIdQuery,
} from '../../store/services/bookingApi';
import { useGetCurrentUserDetailsQuery } from '../../store/services/userApi';
import { useUploadFileMutation } from '../../store/services/api';
import toastService from '../../utils/toastService';
import {
  useGetAdminEventByIdQuery,
  useGetEventByIdQuery,
  useAdminUpdateEventMutation,
  useCreateAdminEventMutation,
  useCreateEventMutation,
  useUpdateEventMutation,
} from '../../store/services/eventApi';
import { EVENT_FORM_CATEGORY_OPTIONS } from './eventConstants';
import { parseParticipantFaq, getTimeZoneParts } from './eventPageUtils';
import CouponManager from './components/CouponManager';
import EventScheduleFields from './components/EventScheduleFields';
import OfferTierManager from './components/OfferTierManager';
import PricingSection from './components/PricingSection';
import VenueSelector from './components/VenueSelector';
import AutofillPanel from '../../dev-tools/AutofillPanel';

const categoryOptions = EVENT_FORM_CATEGORY_OPTIONS.map((item) => ({
  label: item,
  value: item,
}));

const CATEGORY_OTHER_OPTION = 'Other';
const STANDARD_CATEGORY_VALUES = new Set(EVENT_FORM_CATEGORY_OPTIONS);
const INITIAL_FAQ_VISIBLE_COUNT = 4;

const getCategoryDisplayLabel = (category, customCategory) => {
  if (category === CATEGORY_OTHER_OPTION) {
    return customCategory.trim() || CATEGORY_OTHER_OPTION;
  }

  return category;
};

const clampNumericString = (value, { min = 0, max } = {}) => {
  if (value === '' || value === null || typeof value === 'undefined') {
    return '';
  }

  const numericValue = Number(value);

  if (Number.isNaN(numericValue)) {
    return '';
  }

  const boundedValue = Math.min(
    Math.max(numericValue, min),
    typeof max === 'number' ? max : numericValue,
  );

  return String(boundedValue);
};

const extractPostalCode = (value = '') => {
  const match = String(value).match(/\b\d{6}\b/);
  return match?.[0] || '';
};

const asValidDate = (value) => {
  if (!value) return null;
  const nextDate = value instanceof Date ? value : new Date(value);
  return Number.isNaN(nextDate.getTime()) ? null : nextDate;
};

const IST_OFFSET_MINUTES = 330;
const MAX_EVENT_IMAGE_SIZE_BYTES = 1 * 1024 * 1024;

const formatLocalDate = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const formatLocalTime = (date) =>
  `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;

const parseDateTimeInIST = (date, time) => {
  if (!date || !time) return null;

  const [year, month, day] = String(date).split('-').map(Number);
  const [hour = 0, minute = 0] = String(time).split(':').map(Number);
  const utcMillis = Date.UTC(year, month - 1, day, hour, minute) - IST_OFFSET_MINUTES * 60 * 1000;
  return new Date(utcMillis);
};

const buildEventSchedule = ({ startDateTime, endDateTime, date, startTime, endTime } = {}) => {
  const normalizedStart = asValidDate(startDateTime);
  const normalizedEnd = asValidDate(endDateTime);
  const derivedStart = parseDateTimeInIST(date, startTime);
  let derivedEnd = parseDateTimeInIST(date, endTime);

  if (derivedStart && derivedEnd && derivedEnd <= derivedStart) {
    derivedEnd = new Date(derivedEnd.getTime() + 24 * 60 * 60 * 1000);
  }

  if (date && startTime && endTime) {
    return {
      startDateTime: normalizedStart || derivedStart,
      endDateTime: normalizedEnd || derivedEnd,
      date,
      startTime,
      endTime,
    };
  }

  if (normalizedStart && normalizedEnd) {
    return {
      startDateTime: normalizedStart,
      endDateTime: normalizedEnd,
      date: formatLocalDate(normalizedStart),
      startTime: `${String(normalizedStart.getHours()).padStart(2, '0')}:${String(normalizedStart.getMinutes()).padStart(2, '0')}`,
      endTime: `${String(normalizedEnd.getHours()).padStart(2, '0')}:${String(normalizedEnd.getMinutes()).padStart(2, '0')}`,
    };
  }

  return {
    startDateTime: derivedStart,
    endDateTime: derivedEnd,
    date: date || '',
    startTime: startTime || '',
    endTime: endTime || '',
  };
};

const getAddressDetails = (source = {}) => {
  const address = source?.address || source || {};
  const fullAddress =
    address.formattedAddress ||
    [
      address.street,
      address.area,
      address.locality,
      address.city,
      address.state,
      address.pincode || address.postalCode || address.zipCode || address.postcode,
      address.country,
    ]
      .filter(Boolean)
      .join(', ');

  return {
    fullAddress,
    city: address.city || '',
    state: address.state || '',
    country: address.country || 'India',
    postalCode:
      address.pincode ||
      address.postalCode ||
      address.zipCode ||
      address.postcode ||
      extractPostalCode(fullAddress),
  };
};

const buildWorkspacePrefill = (workspace) => {
  if (!workspace) {
    return null;
  }

  const addressDetails = getAddressDetails(workspace);
  const capacity = Number(workspace?.totalSeats || workspace?.capacity || 0);

  return {
    venueId: workspace?._id || '',
    venueName: workspace?.name || '',
    locationSearch: addressDetails.city || workspace?.name || '',
    fullAddress: addressDetails.fullAddress,
    city: addressDetails.city,
    state: addressDetails.state,
    country: addressDetails.country,
    postalCode: addressDetails.postalCode,
    capacity: capacity > 0 ? String(capacity) : '',
  };
};

const getCustomCategoryFromEvent = (event) => {
  const eventCategories = Array.isArray(event?.category)
    ? event.category
    : event?.category
      ? [event.category]
      : [];

  return eventCategories.find((item) => !STANDARD_CATEGORY_VALUES.has(item)) || '';
};

const buildEventFormState = ({
  editEvent,
  isEntityRole,
  isEditMode,
  entityPrefill,
  workspaceId,
  currentUser,
}) => ({
  title: editEvent?.title || '',
  tagline: editEvent?.tagline || '',
  description: editEvent?.description || '',
  highlights: Array.isArray(editEvent?.highlights) ? editEvent.highlights : [],
  images: Array.isArray(editEvent?.images)
    ? editEvent.images.filter(Boolean)
    : editEvent?.image
      ? [editEvent.image]
      : [],
  date: buildEventSchedule(editEvent || {}).date || '',
  startTime: buildEventSchedule(editEvent || {}).startTime || '',
  endTime: buildEventSchedule(editEvent || {}).endTime || '',
  capacity:
    typeof editEvent?.capacity !== 'undefined' && editEvent?.capacity !== null
      ? String(editEvent.capacity)
      : '',
  category: (() => {
    const categories = Array.isArray(editEvent?.category)
      ? editEvent.category
      : editEvent?.category
        ? [editEvent.category]
        : [];

    const normalizedCategories = categories.filter((item) => STANDARD_CATEGORY_VALUES.has(item));
    const hasCustomCategory = categories.some((item) => !STANDARD_CATEGORY_VALUES.has(item));

    return hasCustomCategory
      ? [...normalizedCategories, CATEGORY_OTHER_OPTION]
      : normalizedCategories;
  })(),
  rules: editEvent?.rules || '',
  locationSearch:
    editEvent?.location?.search ||
    (isEntityRole && !isEditMode ? entityPrefill?.locationSearch : '') ||
    '',
  fullAddress:
    editEvent?.location?.fullAddress ||
    editEvent?.venueAddress ||
    (isEntityRole && !isEditMode ? entityPrefill?.fullAddress : '') ||
    '',
  city: editEvent?.location?.city || (isEntityRole && !isEditMode ? entityPrefill?.city : '') || '',
  state:
    editEvent?.location?.state || (isEntityRole && !isEditMode ? entityPrefill?.state : '') || '',
  country:
    editEvent?.location?.country || (isEntityRole && !isEditMode ? entityPrefill?.country : '') || 'India',
  postalCode:
    editEvent?.location?.postalCode ||
    (isEntityRole && !isEditMode ? entityPrefill?.postalCode : '') ||
    '',
  price: editEvent?.price ?? '',
  pricingType: editEvent?.pricingType || (editEvent?.price > 0 ? 'Paid' : 'Free'),
  enableGroupingOffers: !!editEvent?.groupingOffers?.length,
  offerTiers: editEvent?.groupingOffers?.length
    ? editEvent.groupingOffers.map((offer) => ({
        people: String(Math.max(Number(offer.people ?? 2), 2)),
        price: String(
          Math.min(Number(offer.price ?? 0), Number(editEvent?.price ?? offer.price ?? 0)),
        ),
      }))
    : [{ people: '2', price: '' }],
  enableQuestionnaire: !!editEvent?.questionnaire,
  questionnaire: editEvent?.questionnaire || '',
  enableCoupons: !!editEvent?.coupons?.length,
  coupons: editEvent?.coupons?.length
    ? editEvent.coupons.map((coupon) => ({
        code: coupon.code || '',
        discountType: coupon.discountType || 'Percentage',
        discountValue: String(
          Math.min(
            Number(coupon.discountValue ?? 0),
            Number(editEvent?.price ?? coupon.discountValue ?? 0),
          ),
        ),
        maxTotalUses: String(coupon.maxTotalUses ?? ''),
        maxUsesPerUser: String(coupon.maxUsesPerUser ?? ''),
        expiryDate: (() => {
          const raw = coupon.expiryDate || coupon.expiryDateTime || coupon.valid_until;
          if (!raw) return '';
          const d = new Date(raw);
          if (Number.isNaN(d.getTime())) return raw.split('T')[0];
          const parts = getTimeZoneParts(d);
          return `${parts.year}-${parts.month}-${parts.day}`;
        })(),
        expiryTime: (() => {
          const raw = coupon.expiryDate || coupon.expiryDateTime || coupon.valid_until;
          if (!raw) return '23:59';
          const d = new Date(raw);
          if (Number.isNaN(d.getTime())) return coupon.expiryTime || (raw.split('T')[1] || '').substring(0, 5) || '23:59';
          const parts = getTimeZoneParts(d);
          return `${parts.hour}:${parts.minute}`;
        })(),
        isActive: Boolean(coupon.isActive),
        isHidden: Boolean(coupon.isHidden),
      }))
    : [
        {
          code: '',
          discountType: 'Percentage',
          discountValue: '',
          maxTotalUses: '',
          maxUsesPerUser: '',
          expiryDate: '',
          expiryTime: '23:59',
          isActive: true,
          isHidden: false,
        },
      ],
  venueName: editEvent?.venueName || (isEntityRole ? entityPrefill?.venueName : '') || '',
  venueId: editEvent?.venueId || workspaceId || (isEntityRole ? currentUser?.entity_id : '') || '',
  visibility: editEvent?.visibility || 'public',
  allowBroadcast: editEvent?.allowBroadcast ?? true,
});

const CreateEvent = ({ role = 'professional' }) => {
  const isEntityRole = role === 'entity_manager';
  const isAdminRole = role === 'admin';

  const rolePaths = {
    create: isAdminRole
      ? '/admin/events/create'
      : isEntityRole
        ? '/entity-manager/events/create'
        : '/booking/events/create',
    detail: isAdminRole
      ? '/admin/all-events'
      : isEntityRole
        ? '/entity-manager/events/detail'
        : '/booking/events/detail',
    myEvents: isAdminRole
      ? '/admin/all-events'
      : isEntityRole
        ? '/entity-manager/entity-events'
        : '/booking/my-events',
    profile: isAdminRole
      ? '/admin/dashboard'
      : isEntityRole
        ? '/entity-manager/profile'
        : '/booking/profile',
    submitted: isAdminRole
      ? '/admin/all-events'
      : isEntityRole
        ? '/entity-manager/events/submitted'
        : '/booking/events/submitted',
  };

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const workspaceId = searchParams.get('workspaceId');
  const location = useLocation();
  const routeEditEvent = location.state?.editEvent;
  const isEditMode = location.state?.isEditMode;
  const routeEditEventId =
    searchParams.get('eventId') || location.state?.eventId || routeEditEvent?._id;

  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const userRole = useSelector((s) => s?.auth?.user?.role?.toLowerCase()?.trim());
  const currentUser = useSelector((s) => s?.auth?.user);

  const [createEvent, { isLoading: isCreating }] = useCreateEventMutation();
  const [createAdminEvent, { isLoading: isAdminCreating }] = useCreateAdminEventMutation();
  const [updateEvent, { isLoading: isUpdating }] = useUpdateEventMutation();
  const [adminUpdateEvent, { isLoading: isAdminUpdating }] = useAdminUpdateEventMutation();
  const [uploadFile, { isLoading: isUploadingImages }] = useUploadFileMutation();
  const { data: editEventResponse, isLoading: isEditEventLoading } = useGetEventByIdQuery(
    routeEditEventId,
    {
      skip: !isEditMode || !routeEditEventId || isAdminRole,
    },
  );
  const { data: adminEditEventResponse, isLoading: isAdminEditEventLoading } =
    useGetAdminEventByIdQuery(routeEditEventId, {
      skip: !isEditMode || !routeEditEventId || !isAdminRole,
    });

  const shouldShowWorkspaceVenueSelector =
    !isAdminRole && role === 'professional' && Boolean(workspaceId);
  const [getAllEntities, { data: allEntitiesResponse }] = useGetAllEntityDataMutation();

  const { data: workspaceResponse } = useGetEntityDataByIdQuery(workspaceId, {
    skip: !shouldShowWorkspaceVenueSelector,
  });
  const selectedWorkspace = workspaceResponse?.data;
  const selectedWorkspacePrefill = useMemo(
    () => buildWorkspacePrefill(selectedWorkspace),
    [selectedWorkspace],
  );

  // Fetch entity data for entity users to prefill venue information
  const { data: entityResponse } = useGetEntityDataByIdQuery(currentUser?.entity_id, {
    skip: !isEntityRole || !currentUser?.entity_id,
  });
  const { data: professionalProfileResponse, isLoading: isProfessionalProfileLoading } =
    useGetCurrentUserDetailsQuery(undefined, {
      skip: !isAuthenticated || userRole !== 'professional',
    });
  const userEntity = entityResponse?.data;
  const entityPrefill = useMemo(() => buildWorkspacePrefill(userEntity), [userEntity]);
  const editEvent = useMemo(() => {
    if (adminEditEventResponse?._id) return adminEditEventResponse;
    if (adminEditEventResponse?.data) return adminEditEventResponse.data;
    if (editEventResponse?._id) return editEventResponse;
    if (editEventResponse?.data) return editEventResponse.data;
    return routeEditEvent || null;
  }, [adminEditEventResponse, editEventResponse, routeEditEvent]);

  const today = useMemo(() => formatLocalDate(new Date()), []);
  const currentTime = useMemo(() => formatLocalTime(new Date()), []);
  const [venueSelection, setVenueSelection] = useState(
    shouldShowWorkspaceVenueSelector ? 'selected-workspace' : 'direct-entry',
  );

  useEffect(() => {
    if (shouldShowWorkspaceVenueSelector) {
      return;
    }

    getAllEntities({
      page: 1,
      limit: 100,
      search: '',
    }).catch(() => {});
  }, [getAllEntities, shouldShowWorkspaceVenueSelector]);

  const partnerVenues = useMemo(() => {
    const venues = Array.isArray(allEntitiesResponse?.data) ? allEntitiesResponse.data : [];

    return venues
      .filter((venue) => venue?._id && venue?.name)
      .map((venue) => {
        const addressDetails = getAddressDetails(venue);

        return {
          value: venue._id,
          label: venue.name,
          venueId: venue._id,
          venueName: venue.name,
          locationSearch: addressDetails.city || venue.name,
          fullAddress: addressDetails.fullAddress,
          city: addressDetails.city,
          state: addressDetails.state,
          postalCode: addressDetails.postalCode,
          // Event capacity is initialized from venue capacity but remains separate from booking capacity (workspace tables / time-slot booking capacity).
          capacity: Number(venue?.totalSeats || venue?.capacity || 0),
          allowEventHosting: venue?.allowEventHosting !== false,
        };
      })
      .filter((venue) => venue.allowEventHosting !== false);
  }, [allEntitiesResponse?.data]);

  const [formData, setFormData] = useState(() =>
    buildEventFormState({
      editEvent,
      isEntityRole,
      isEditMode,
      entityPrefill,
      workspaceId,
      currentUser,
    }),
  );
  const participantFaq = useMemo(
    () => parseParticipantFaq(formData.questionnaire),
    [formData.questionnaire],
  );
  const [visibleFaqCount, setVisibleFaqCount] = useState(INITIAL_FAQ_VISIBLE_COUNT);
  const [customCategory, setCustomCategory] = useState(() => getCustomCategoryFromEvent(editEvent));
  const [hasManualEdits, setHasManualEdits] = useState(false);
  const isEventToday = formData.date === today;
  const fallbackBackPath = useMemo(() => {
    if (isEditMode && routeEditEventId) {
      return `${rolePaths.detail}?eventId=${routeEditEventId}`;
    }

    if (shouldShowWorkspaceVenueSelector && selectedWorkspace?._id) {
      return '/workspace-events';
    }

    return rolePaths.myEvents;
  }, [
    isEditMode,
    routeEditEventId,
    rolePaths.detail,
    rolePaths.myEvents,
    selectedWorkspace?._id,
    shouldShowWorkspaceVenueSelector,
  ]);
  const fallbackBackState = useMemo(() => {
    if (isEditMode && routeEditEventId) {
      return {
        eventId: routeEditEventId,
        selectedEvent: editEvent || routeEditEvent || null,
        ...(isAdminRole ? {} : { eventType: 'hosted', activeTab: 'hosted' }),
      };
    }

    if (shouldShowWorkspaceVenueSelector && selectedWorkspace) {
      return { workspace: selectedWorkspace };
    }

    if (isAdminRole) {
      return undefined;
    }

    return {
      activeTab: 'hosted',
    };
  }, [
    editEvent,
    isAdminRole,
    isEditMode,
    routeEditEvent,
    routeEditEventId,
    selectedWorkspace,
    shouldShowWorkspaceVenueSelector,
  ]);
  const handleBackNavigation = useCallback(() => {
    navigate(fallbackBackPath, {
      replace: true,
      ...(fallbackBackState ? { state: fallbackBackState } : {}),
    });
  }, [fallbackBackPath, fallbackBackState, navigate]);
  const disabledPastHours = useMemo(() => {
    if (!isEventToday) return new Set();

    const now = new Date();
    return new Set(Array.from({ length: now.getHours() }, (_, index) => index));
  }, [isEventToday]);
  const disabledPastMinutes = useMemo(
    () => (hour24) => {
      if (!isEventToday) return new Set();

      const now = new Date();
      if (hour24 !== now.getHours()) return new Set();

      return new Set(Array.from({ length: now.getMinutes() }, (_, index) => index));
    },
    [isEventToday],
  );

  useEffect(() => {
    if (hasManualEdits) {
      return;
    }

    setFormData(
      buildEventFormState({
        editEvent,
        isEntityRole,
        isEditMode,
        entityPrefill,
        workspaceId,
        currentUser,
      }),
    );
    setCustomCategory(getCustomCategoryFromEvent(editEvent));
  }, [
    editEvent,
    isEntityRole,
    isEditMode,
    entityPrefill,
    workspaceId,
    currentUser,
    hasManualEdits,
  ]);

  useEffect(() => {
    setVisibleFaqCount(INITIAL_FAQ_VISIBLE_COUNT);
  }, [formData.questionnaire]);

  useEffect(() => {
    if (!shouldShowWorkspaceVenueSelector || !selectedWorkspacePrefill || isEditMode) {
      return;
    }

    if (venueSelection !== 'selected-workspace') {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      venueName: prev.venueName || selectedWorkspacePrefill.venueName,
      venueId: selectedWorkspacePrefill.venueId,
      locationSearch: selectedWorkspacePrefill.locationSearch,
      fullAddress: selectedWorkspacePrefill.fullAddress,
      city: selectedWorkspacePrefill.city,
      state: selectedWorkspacePrefill.state,
      postalCode: selectedWorkspacePrefill.postalCode,
    }));
  }, [shouldShowWorkspaceVenueSelector, selectedWorkspacePrefill, venueSelection, isEditMode]);

  useEffect(() => {
    if (!isAuthenticated) {
      const redirectPath = encodeURIComponent(
        `${rolePaths.create}${workspaceId ? `?workspaceId=${workspaceId}` : ''}`,
      );
      navigate(`/signin?redirect=${redirectPath}`, { replace: true });
      return;
    }

    if (userRole && userRole !== role) {
      toastService.error(
        isAdminRole
          ? 'Only admins can access this event moderation flow.'
          : isEntityRole
            ? 'Only entities can host events.'
            : 'Only working professionals can host events.',
      );
      navigate(rolePaths.profile, { replace: true });
    }
  }, [
    isAuthenticated,
    userRole,
    navigate,
    workspaceId,
    role,
    rolePaths.create,
    rolePaths.profile,
    isEntityRole,
  ]);

  useEffect(() => {
    if (!isAuthenticated || userRole !== 'professional' || isProfessionalProfileLoading) {
      return;
    }

    const profileUser = professionalProfileResponse?.data?.user;
    const isProfileComplete =
      profileUser?.profileComplete === true ||
      currentUser?.profileComplete === true ||
      Boolean(currentUser?.name && currentUser?.email && currentUser?.contact_no);

    if (!isProfileComplete) {
      const fromPath = workspaceId
        ? `/booking/events/create?workspaceId=${workspaceId}`
        : '/booking/events/create';
      toastService.info('Please complete your profile before creating an event.');
      navigate('/booking/profile', {
        replace: true,
        state: { from: fromPath },
      });
    }
  }, [
    isAuthenticated,
    userRole,
    isProfessionalProfileLoading,
    professionalProfileResponse,
    workspaceId,
    navigate,
  ]);

  useEffect(() => {
    if (!isEditMode || !editEvent) return;

    const normalizedStatus = String(editEvent.status || '').toLowerCase();
    const schedule = buildEventSchedule(editEvent);
    if (schedule.endDateTime && schedule.endDateTime.getTime() < Date.now()) {
      toastService.error('Past events are not editable.');
      handleBackNavigation();
      return;
    }

    if (
      (isAdminRole && !['pending approval', 'pending', 'approved'].includes(normalizedStatus)) ||
      (!isAdminRole && !['pending approval', 'pending'].includes(normalizedStatus))
    ) {
      toastService.error(
        isAdminRole
          ? 'Only pending or approved upcoming events are editable for admin.'
          : 'Only pending events are editable.',
      );
      handleBackNavigation();
    }
  }, [editEvent, isEditMode, isAdminRole, handleBackNavigation]);

  if (isEditMode && !editEvent && (isEditEventLoading || isAdminEditEventLoading)) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-10">
        <div className="mx-auto max-w-3xl rounded-[28px] border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h1 className="text-2xl font-bold text-slate-900">Loading event...</h1>
          <p className="mt-2 text-sm text-slate-500">Fetching the latest event data for editing.</p>
        </div>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setHasManualEdits(true);

    if (name === 'price') {
      const nextPrice = clampNumericString(value, { min: 0 });

      setFormData((prev) => ({
        ...prev,
        price: nextPrice,
        offerTiers: prev.offerTiers.map((tier) => ({
          ...tier,
          price: clampNumericString(tier.price, {
            min: 0,
            max: nextPrice === '' ? undefined : Number(nextPrice),
          }),
        })),
        coupons: prev.coupons.map((coupon) => ({
          ...coupon,
          discountValue: clampNumericString(coupon.discountValue, {
            min: 0,
            // Percentage: cap at 100; Flat (rupees): cap at event price
            max: coupon.discountType === 'Value'
              ? (nextPrice === '' ? undefined : Number(nextPrice))
              : 100,
          }),
        })),
      }));
      return;
    }

    if (name === 'postalCode') {
      setFormData((prev) => ({
        ...prev,
        postalCode: String(value || '')
          .replace(/\D/g, '')
          .slice(0, 6),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleLocationChange = useCallback((name, value) => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === 'country' ? { state: '', city: '' } : {}),
      ...(name === 'state' ? { city: '' } : {}),
    }));
  }, []);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    try {
      const oversizeFile = files.find(
        (file) => Number(file.size || 0) > MAX_EVENT_IMAGE_SIZE_BYTES,
      );
      if (oversizeFile) {
        toastService.error(
          `"${oversizeFile.name}" is larger than 1 MB. Please upload images up to 1 MB only.`,
        );
        return;
      }

      const uploadedUrls = [];

      for (const file of files) {
        const uploadFormData = new FormData();
        uploadFormData.append('file', file);
        const uploadResult = await uploadFile(uploadFormData).unwrap();
        const imageUrl = uploadResult?.data?.fileUrl || uploadResult?.data?.imageUrl;

        if (imageUrl) {
          uploadedUrls.push(imageUrl);
        }
      }

      if (!uploadedUrls.length) {
        toastService.error('Image upload failed');
        return;
      }

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
      setHasManualEdits(true);
      toastService.success('Event images uploaded successfully');
    } catch (err) {
      toastService.apiError(err, 'Failed to upload event images');
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveImage = (imageUrlToRemove) => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((imageUrl) => imageUrl !== imageUrlToRemove),
    }));
  };

  const updateOfferTier = (index, field, value) => {
    const basePrice = Number(formData.price);
    setHasManualEdits(true);

    setFormData((prev) => ({
      ...prev,
      offerTiers: prev.offerTiers.map((tier, i) =>
        i === index
          ? {
              ...tier,
              [field]:
                field === 'people'
                  ? clampNumericString(value, { min: 2 })
                  : clampNumericString(value, {
                      min: 0,
                      max: Number.isFinite(basePrice) && basePrice > 0 ? basePrice : undefined,
                    }),
            }
          : tier,
      ),
    }));
  };

  const addOfferTier = () => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      offerTiers: [...prev.offerTiers, { people: '2', price: '' }],
    }));
  };

  const removeOfferTier = (index) => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      offerTiers: prev.offerTiers.filter((_, i) => i !== index),
    }));
  };

  const updateCoupon = (index, field, value) => {
    const basePrice = Number(formData.price);
    setHasManualEdits(true);

    setFormData((prev) => ({
      ...prev,
      coupons: prev.coupons.map((coupon, i) => {
        if (i !== index) return coupon;

        // Determine the effective discountType after this update
        const effectiveType = field === 'discountType' ? value : coupon.discountType;
        const maxForType =
          effectiveType === 'Value'
            ? (Number.isFinite(basePrice) && basePrice > 0 ? basePrice : undefined)
            : 100; // Percentage max is always 100

        const updatedCoupon = { ...coupon, [field]: value };

        // When discountValue changes, clamp to the type's boundary
        if (field === 'discountValue') {
          updatedCoupon.discountValue = clampNumericString(value, { min: 0, max: maxForType });
        }

        // When discountType changes, re-clamp the existing discountValue
        if (field === 'discountType') {
          updatedCoupon.discountValue = clampNumericString(coupon.discountValue, {
            min: 0,
            max: maxForType,
          });
        }

        return updatedCoupon;
      }),
    }));
  };

  const addCoupon = () => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      coupons: [
        ...prev.coupons,
        {
          code: '',
          discountType: 'Percentage',
          discountValue: '',
          maxTotalUses: '',
          maxUsesPerUser: '',
          expiryDate: '',
          isActive: true,
        },
      ],
    }));
  };

  const removeCoupon = (index) => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((_, i) => i !== index),
    }));
  };

  const updateHighlight = (index, value) => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.map((item, i) => (i === index ? value : item)),
    }));
  };

  const addHighlight = () => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      highlights: [...prev.highlights, ''],
    }));
  };

  const removeHighlight = (index) => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      highlights: prev.highlights.filter((_, i) => i !== index),
    }));
  };

  const handlePricingTypeChange = (value) => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      pricingType: value,
      price: value === 'Free' ? 0 : prev.price,
      enableGroupingOffers: value === 'Free' ? false : prev.enableGroupingOffers,
      enableCoupons: value === 'Free' ? false : prev.enableCoupons,
    }));
  };

  const resetOfferTiers = () => {
    setHasManualEdits(true);
    setFormData((prev) => ({
      ...prev,
      offerTiers: [{ people: '2', price: '' }],
    }));
  };

  const handleCategorySelect = (value) => {
    setHasManualEdits(true);
    setFormData((prev) => {
      if (prev.category.includes(value)) {
        if (value === CATEGORY_OTHER_OPTION) {
          setCustomCategory('');
        }
        return {
          ...prev,
          category: prev.category.filter((item) => item !== value),
        };
      }

      return {
        ...prev,
        category: [...prev.category, value],
      };
    });
  };

  const handleCustomCategoryChange = (e) => {
    setHasManualEdits(true);
    setCustomCategory(e.target.value);
  };

  const handleCustomCategoryCommit = () => {
    setCustomCategory((prev) => prev.trim());
  };

  const handleCustomCategoryKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleCustomCategoryCommit();
      e.currentTarget.blur();
    }
  };

  const selectedCategoryLabels = formData.category.map((item) =>
    getCategoryDisplayLabel(item, customCategory),
  );

  const handleVenueSelectionChange = (value) => {
    setHasManualEdits(true);
    setVenueSelection(value);

    if (value === 'selected-workspace' && selectedWorkspacePrefill) {
      setFormData((prev) => ({
        ...prev,
        venueName: selectedWorkspacePrefill.venueName,
        venueId: selectedWorkspacePrefill.venueId,
        locationSearch: selectedWorkspacePrefill.locationSearch,
        fullAddress: selectedWorkspacePrefill.fullAddress,
        city: selectedWorkspacePrefill.city,
        state: selectedWorkspacePrefill.state,
        postalCode: selectedWorkspacePrefill.postalCode,
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      venueName: '',
      venueId: '',
      locationSearch: '',
      fullAddress: '',
      city: '',
      state: '',
      postalCode: '',
      capacity: '',
    }));
  };

  const handlePartnerVenuePick = (value) => {
    const selectedVenue = partnerVenues.find((venue) => venue.value === value);

    if (!selectedVenue) return;

    setHasManualEdits(true);
    setVenueSelection('partner-venue');
    setFormData((prev) => ({
      ...prev,
      venueId: selectedVenue.venueId,
      venueName: selectedVenue.venueName,
      locationSearch: selectedVenue.locationSearch,
      fullAddress: selectedVenue.fullAddress,
      city: selectedVenue.city,
      state: selectedVenue.state,
      postalCode: selectedVenue.postalCode,
      capacity: '',
    }));
  };

  const isSelectedWorkspaceVenueLocked =
    (shouldShowWorkspaceVenueSelector && venueSelection === 'selected-workspace') ||
    (!shouldShowWorkspaceVenueSelector && venueSelection === 'partner-venue');
  const isAutoVenueMode =
    venueSelection === 'selected-workspace' || venueSelection === 'partner-venue';
  const requiresPartnerVenueSelection = venueSelection === 'partner-venue';
  const isFieldLocked = (value) => isAutoVenueMode && Boolean(String(value || '').trim());

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toastService.error('Event title is required');
      return;
    }

    if (!formData.tagline.trim()) {
      toastService.error('Tagline is required');
      return;
    }

    if (!formData.description.trim()) {
      toastService.error('Description is required');
      return;
    }

    if (!formData.images || formData.images.length === 0) {
      toastService.error('At least one event image is required');
      return;
    }

    if (!formData.date) {
      toastService.error('Event date is required');
      return;
    }

    if (!formData.startTime) {
      toastService.error('Start time is required');
      return;
    }

    if (!formData.endTime) {
      toastService.error('End time is required');
      return;
    }

    if (!formData.locationSearch.trim()) {
      toastService.error('Location is required');
      return;
    }

    if (!formData.fullAddress.trim()) {
      toastService.error('Complete address is required');
      return;
    }

    if (!formData.city.trim()) {
      toastService.error('City is required');
      return;
    }

    if (!formData.state.trim()) {
      toastService.error('State is required');
      return;
    }

    if (!formData.postalCode.trim()) {
      toastService.error('Zip/Postal Code is required');
      return;
    }

    if (!/^\d{6}$/.test(formData.postalCode.trim())) {
      toastService.error('Zip/Postal Code must be exactly 6 digits');
      return;
    }

    if (
      requiresPartnerVenueSelection &&
      !formData.venueId &&
      !(venueSelection === 'selected-workspace' && selectedWorkspacePrefill?.venueId)
    ) {
      toastService.error('Please select a partner venue before submitting the event');
      return;
    }

    if (!formData.capacity || Number(formData.capacity) <= 0) {
      toastService.error('Valid capacity is required');
      return;
    }

    if (formData.pricingType === 'Paid' && (!formData.price || Number(formData.price) <= 0)) {
      toastService.error('Valid price is required for paid events');
      return;
    }

    if (!formData.category) {
      toastService.error('Category is required');
      return;
    }

    if (!formData.category.length) {
      toastService.error('At least one category is required');
      return;
    }

    if (formData.category.includes(CATEGORY_OTHER_OPTION) && !customCategory.trim()) {
      toastService.error('Please add your custom category');
      return;
    }

    const normalizedCategories = formData.category
      .filter((item) => item !== CATEGORY_OTHER_OPTION)
      .concat(customCategory.trim() ? [customCategory.trim()] : []);

    if (formData.enableGroupingOffers) {
      const hasInvalidTier = formData.offerTiers.some(
        (tier) =>
          !tier.people ||
          !tier.price ||
          Number(tier.people) < 2 ||
          Number(tier.price) <= 0 ||
          Number(tier.price) > Number(formData.price),
      );

      const peopleSet = new Set();

      for (const tier of formData.offerTiers) {
        if (peopleSet.has(tier.people)) {
          toastService.error('Duplicate group size not allowed');
          return;
        }
        peopleSet.add(tier.people);
      }

      for (let i = 1; i < formData.offerTiers.length; i++) {
        const prev = formData.offerTiers[i - 1];
        const curr = formData.offerTiers[i];

        if (Number(curr.price) > Number(prev.price)) {
          toastService.error('Higher group size should not have higher price');
          return;
        }
      }

      if (hasInvalidTier) {
        toastService.error(
          'Grouping offer must start from 2 people and price must be ≤ base price',
        );
        return;
      }
    }

    // if (formData.enableQuestionnaire && !formData.questionnaire.trim()) {
    //   toastService.error('Participant FAQ is required');
    //   return;
    // }

    if (formData.enableCoupons) {
      const hasInvalidCouponValue = formData.coupons.some((coupon) => {
        const val = Number(coupon.discountValue || 0);
        if (coupon.discountType === 'Value') {
          return val > Number(formData.price);
        }
        // Percentage: must be 1–100
        return val > 100;
      });
      const hasCouponExpiryAfterEventDate = formData.coupons.some(
        (coupon) => coupon.expiryDate && formData.date && coupon.expiryDate > formData.date,
      );

      if (hasInvalidCouponValue) {
        toastService.error('Discount value invalid: Flat discount cannot exceed the base price, Percentage discount cannot exceed 100%');
        return;
      }

      if (hasCouponExpiryAfterEventDate) {
        toastService.error('Coupon expiry date cannot be later than the event date');
        return;
      }
    }

    const normalizedSchedule = buildEventSchedule(formData);
    if (!normalizedSchedule.startDateTime || !normalizedSchedule.endDateTime) {
      toastService.error('Valid event schedule is required');
      return;
    }

    if (normalizedSchedule.endDateTime.getTime() === normalizedSchedule.startDateTime.getTime()) {
      toastService.error('End time must be later than start time');
      return;
    }

    if (formData.date === today && formData.startTime < currentTime) {
      toastService.error('Start time cannot be earlier than the current time');
      return;
    }

    const normalizedCapacity = Number(formData.capacity);
    const normalizedPrice = Number(formData.price);

    const normalizedGroupingOffers = formData.enableGroupingOffers
      ? formData.offerTiers.map((tier, index) => ({
          id: `tier-${index + 1}`,
          people: Number(tier.people),
          price: Number(tier.price),
        }))
      : [];

    const normalizedCoupons = formData.enableCoupons
      ? formData.coupons.map((coupon, index) => ({
          id: `coupon-${index + 1}`,
          code: coupon.code.trim(),
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          maxTotalUses: Number(coupon.maxTotalUses),
          maxUsesPerUser: Number(coupon.maxUsesPerUser),
          expiryDateTime: coupon.expiryDate
            ? `${coupon.expiryDate}T${coupon.expiryTime || '23:59'}:00`
            : '',
          isActive: Boolean(coupon.isActive),
          isHidden: Boolean(coupon.isHidden),
        }))
      : [];

    const resolvedVenueId =
      venueSelection === 'partner-venue'
        ? formData.venueId || ''
        : venueSelection === 'selected-workspace'
          ? selectedWorkspacePrefill?.venueId || formData.venueId || ''
          : '';

    const eventData = {
      _id: isEditMode ? editEvent._id : `event-${Date.now()}`,
      title: formData.title.trim(),
      tagline: formData.tagline.trim(),
      description: formData.description.trim(),
      images: formData.images,
      category: normalizedCategories,
      startDateTime: normalizedSchedule.startDateTime.toISOString(),
      endDateTime: normalizedSchedule.endDateTime.toISOString(),
      capacity: normalizedCapacity,
      remainingSeats: isEditMode ? editEvent.remainingSeats : normalizedCapacity,

      pricingType: formData.pricingType,
      price: formData.pricingType === 'Free' ? 0 : normalizedPrice,

      status: isEditMode
        ? editEvent.status || 'Pending Approval'
        : currentUser?.role === 'admin'
          ? 'Approved'
          : 'Pending Approval',
      joinedStatus: editEvent?.joinedStatus || '',
      rules: formData.rules.trim(),
      venueName:
        formData.venueName.trim() ||
        (venueSelection === 'selected-workspace' ? selectedWorkspacePrefill?.venueName : '') ||
        formData.locationSearch.trim() ||
        'Selected Workspace',
      venueAddress: formData.fullAddress.trim(),
      hostId: editEvent?.hostId || currentUser?.id || currentUser?._id || 'host-temp',
      hostName:
        currentUser?.role === 'admin' &&
        (!isEditMode || editEvent?.hostId === (currentUser?.id || currentUser?._id))
          ? 'Flagship Event'
          : editEvent?.hostName || currentUser?.name || 'Current User',
      location: {
        search: formData.locationSearch.trim(),
        fullAddress: formData.fullAddress.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        postalCode: formData.postalCode.trim(),
      },
      groupingOffers: normalizedGroupingOffers,
      questionnaire: formData.enableQuestionnaire ? formData.questionnaire.trim() : '',
      coupons: normalizedCoupons,
      highlights: formData.highlights.map((h) => h.trim()).filter(Boolean),
      createdBy: currentUser?.id || currentUser?._id || editEvent?.createdBy || '',
      visibility: formData.visibility || 'public',
      allowBroadcast: Boolean(formData.allowBroadcast),
    };

    if (resolvedVenueId) {
      eventData.venueId = resolvedVenueId;
    }

    eventData.image = formData.images[0] || null;

    const eventPayload = { ...eventData };
    if (venueSelection === 'direct-entry') {
      eventPayload.venueId = null;
    }

    try {
      if (isEditMode) {
        if (!editEvent?._id) {
          toastService.error('Missing event id for update');
          return;
        }

        const updateMutation = isAdminRole ? adminUpdateEvent : updateEvent;
        const res = await updateMutation({ eventId: editEvent._id, ...eventPayload }).unwrap();
        const updatedEvent = res?.data || res;

        setHasManualEdits(false);
        toastService.success(
          isAdminRole
            ? 'Event updated successfully. Open View All Events to review it.'
            : 'Event updated successfully',
        );
        if (isAdminRole) {
          navigate(rolePaths.detail, { replace: true });
        } else if (isEntityRole && location.state?.activeMode === 'approvals') {
          navigate(rolePaths.myEvents, {
            replace: true,
            state: {
              activeMode: 'approvals',
              approvalFilter: location.state?.approvalFilter || 'pending',
            },
          });
        } else {
          const updatedEventId = updatedEvent?._id || editEvent?._id;
          navigate(`${rolePaths.detail}?eventId=${updatedEventId}`, {
            state: {
              eventId: updatedEventId,
              selectedEvent: updatedEvent,
              eventType: 'hosted',
              activeTab: 'hosted',
            },
          });
        }
        return;
      }

      const createMutation = isAdminRole ? createAdminEvent : createEvent;
      const res = await createMutation(eventPayload).unwrap();
      const createdEvent = res?.data || res;
      const createdEventId = createdEvent?._id || eventData?._id;

      setHasManualEdits(false);
      if (isAdminRole) {
        toastService.success('Event created successfully');
        navigate(rolePaths.myEvents, { replace: true });
      } else {
        navigate(`${rolePaths.submitted}?eventId=${createdEventId}`, {
          state: {
            role,
          },
        });
      }
    } catch (err) {
      toastService.apiError(err, 'Failed to submit event');
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm sm:text-base text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15';

  const cardClass = 'rounded-2xl border border-slate-200 bg-slate-50/70 p-4';

  const handlePriceInputChange = (e) => {
    let val = e.target.value;

    if (val === '') {
      setFormData((prev) => ({ ...prev, price: '' }));
      return;
    }

    if (Number(val) < 0) val = 0;

    handleChange({
      target: { name: 'price', value: val },
    });
  };

  const preventNumberFieldWheelChange = (e) => {
    if (e.target instanceof HTMLInputElement && e.target.type === 'number') {
      e.target.blur();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4 sm:px-2 sm:py-4">
      <div className="mx-auto max-w-7xl px-2 sm:px-4">
        <div className="mb-4">
          <button
            type="button"
            onClick={handleBackNavigation}
            className="rounded-lg border border-[#0d9488]/20 px-4 py-2 md:py-2 text-sm sm:px-5 sm:py-2.5 sm:text-sm bg-[#0d9488] text-white shadow-sm hover:bg-[#0d9488]/90 focus:outline-none focus:ring-2 focus:ring-[#0d9488]/50 focus:ring-offset-2 transition"
          >
            ← Back
          </button>
        </div>

        <div className="mb-4 overflow-hidden rounded-lg bg-[#0d9488] text-white shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
          <div className="grid gap-5 px-4 py-6 sm:px-6 sm:py-8 md:grid-cols-[1.3fr_0.7fr] md:px-10">
            <div>
              <p className="mb-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                WorkLeisure Events
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold md:text-4xl">
                {isEditMode ? 'Edit Event' : isAdminRole ? 'Create Event' : 'Host an Event'}
              </h1>
              <p className="mt-3 max-w-2xl text-xs sm:text-sm text-white/85 md:text-base">
                {isEditMode
                  ? isAdminRole
                    ? 'Update pending event details, schedule, offers, and pricing before final approval.'
                    : 'Update your event details, schedule, offers, and pricing.'
                  : isAdminRole
                    ? 'Create a live admin-managed event listing with venue, timing, pricing, offers, and participant details.'
                    : 'Create a beautiful event listing for your community. Once submitted, it will go for approval before getting published.'}
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-4 sm:p-5 backdrop-blur-sm">
              <p className="text-xs sm:text-sm font-medium text-white/80">Quick checklist</p>
              <ul className="mt-3 space-y-2 text-xs sm:text-sm text-white">
                <li>Event title and tagline</li>
                <li>Date, timing and location</li>
                <li>Capacity, price and category</li>
                <li>Rules, offers and coupons</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#99f6e4] bg-white shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
          <form
            onSubmit={handleSubmit}
            onWheelCapture={preventNumberFieldWheelChange}
            className="p-6 md:px-8 md:py-6"
          >
            <div className="mb-8">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">Event Details</h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-500">
                {isAdminRole
                  ? 'Fill the details below to publish an admin-created event.'
                  : 'Fill the details below to submit your event for approval.'}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="md:col-span-1">
                <label
                  htmlFor="event-title"
                  className="mb-2 block text-sm sm:text-base font-semibold text-slate-700"
                >
                  Event Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="event-title"
                  type="text"
                  name="title"
                  required
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="e.g. Friday Founder Mixer"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-1">
                <label
                  htmlFor="event-tagline"
                  className="mb-2 block text-sm sm:text-base font-semibold text-slate-700"
                >
                  Tagline <span className="text-red-500">*</span>
                </label>
                <input
                  id="event-tagline"
                  type="text"
                  name="tagline"
                  required
                  value={formData.tagline}
                  onChange={handleChange}
                  placeholder="A fun evening for founders, builders and creators"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="event-description"
                  className="mb-2 block text-sm sm:text-base font-semibold text-slate-700"
                >
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="event-description"
                  name="description"
                  rows="5"
                  required
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell attendees what the event is about, who should join, and what they can expect."
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <span className="mb-2 block text-sm sm:text-base font-semibold text-slate-700">
                  Event Images
                </span>
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center rounded-2xl bg-[#0d9488] px-4 py-2 text-sm sm:text-sm font-semibold text-white hover:bg-[#0f766e]">
                      {isUploadingImages ? 'Uploading...' : 'Add Images'}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-sm sm:text-base text-slate-500">
                      Upload one or more event photos. The first image will be used as the cover.
                    </p>
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-600">
                    Only image files up to 1 MB are allowed. Recommended aspect ratio is 16:9 for best visibility on the event detail page.
                  </p>

                  {formData.images.length > 0 && (
                    <div className="mt-6">
                      <div className="mb-4">
                        <p className="text-sm font-semibold text-slate-700">Cover Image Preview (Event Detail Page)</p>
                        <p className="text-xs text-slate-500 mb-2">This is exactly how your cover image will be cropped on the event page (16:9 ratio).</p>
                        <div className="relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 aspect-video max-h-[400px]">
                          <img
                            src={formData.images[0]}
                            alt="Cover Preview"
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </div>
                      
                      <p className="text-sm font-semibold text-slate-700 mb-2">All Uploaded Images</p>
                      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {formData.images.map((imageUrl, index) => (
                          <div
                            key={`${imageUrl}-${index + 1}`}
                            className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white"
                          >
                            <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100 relative group">
                              <img
                                src={imageUrl}
                                alt={`Event upload ${index + 1}`}
                                className="h-full w-full object-cover"
                              />
                            </div>
                            <div className="flex items-center justify-between px-3 py-2 text-xs">
                              <span className="font-semibold text-slate-600">
                                {index === 0 ? 'Cover image' : `Image ${index + 1}`}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleRemoveImage(imageUrl)}
                                className="font-semibold text-red-500"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <EventScheduleFields
                date={formData.date}
                startTime={formData.startTime}
                endTime={formData.endTime}
                minDate={today}
                disabledHours={disabledPastHours}
                disabledMinutes={disabledPastMinutes}
                onDateChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    date: value,
                  }))
                }
                onStartTimeChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    startTime: value,
                  }))
                }
                onEndTimeChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    endTime: value,
                  }))
                }
              />

              <VenueSelector
                venueSelection={venueSelection}
                onVenueSelectionChange={handleVenueSelectionChange}
                shouldShowWorkspaceVenueSelector={shouldShowWorkspaceVenueSelector}
                selectedWorkspacePrefill={selectedWorkspacePrefill}
                partnerVenues={partnerVenues}
                formData={formData}
                onPartnerVenuePick={handlePartnerVenuePick}
                onFieldChange={handleChange}
                inputClass={inputClass}
                isSelectedWorkspaceVenueLocked={isSelectedWorkspaceVenueLocked}
                isFieldLocked={isFieldLocked}
                onLocationChange={handleLocationChange}
              />

              <PricingSection
                pricingType={formData.pricingType}
                price={formData.price}
                onPricingTypeChange={handlePricingTypeChange}
                onPriceChange={handlePriceInputChange}
                inputClass={inputClass}
              />

              <div>
                <span className="mb-2 block text-sm sm:text-base font-semibold text-slate-700">
                  Event Category <span className="text-red-500">*</span>
                </span>

                <Select value={formData.category.length > 0 ? "has-values" : ""} onValueChange={handleCategorySelect} closeOnSelect={false} variant="modern">
                  <SelectTrigger className="w-full rounded-2xl border !border-slate-200 bg-white px-4 py-3 text-sm sm:text-base text-slate-900 outline-none transition hover:border-[#0d9488] focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15">
                    <SelectValue
                      placeholder={
                        selectedCategoryLabels.length
                          ? selectedCategoryLabels.join(', ')
                          : 'Select categories (multi-select)'
                      }
                    />
                  </SelectTrigger>

                  <SelectContent className="rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_12px_30px_rgba(15,23,42,0.12)]">
                    {[
                      ...categoryOptions,
                      { label: CATEGORY_OTHER_OPTION, value: CATEGORY_OTHER_OPTION },
                    ].map((category) => {
                      const selected = formData.category.includes(category.value);

                      return (
                        <SelectItem key={category.value} value={category.value}>
                          <div className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={selected}
                              readOnly
                              className="h-4 w-4 accent-[#0d9488] pointer-events-none"
                            />
                            <span>{category.label}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>

                {formData.category.includes(CATEGORY_OTHER_OPTION) && (
                  <div className="mt-3">
                    <label
                      htmlFor="event-custom-category"
                      className="mb-2 block text-sm sm:text-base font-medium text-slate-700"
                    >
                      Other Category <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="event-custom-category"
                      type="text"
                      value={customCategory}
                      onChange={handleCustomCategoryChange}
                      onBlur={handleCustomCategoryCommit}
                      onKeyDown={handleCustomCategoryKeyDown}
                      placeholder="Enter your category"
                      className={inputClass}
                    />
                  </div>
                )}

                {formData.category.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {formData.category.map((item) => (
                      <div
                        key={item}
                        className="flex items-center gap-2 rounded-full bg-[#e6fffb] px-3 py-1 text-[10px] sm:text-xs font-medium text-[#0d9488]"
                      >
                        <span>{getCategoryDisplayLabel(item, customCategory)}</span>
                        <button
                          type="button"
                          onClick={() => handleCategorySelect(item)}
                          className="text-[10px] sm:text-xs font-bold"
                        >
                          x
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="event-rules"
                  className="mb-2 block text-sm sm:text-base font-semibold text-slate-700"
                >
                  Event Rules
                </label>
                <textarea
                  id="event-rules"
                  name="rules"
                  rows="4"
                  value={formData.rules}
                  onChange={handleChange}
                  placeholder="Example: Be on time, respect the venue, no outside food, limited seats."
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-1">
                <span className="mb-2 block text-sm sm:text-base font-semibold text-slate-700">
                  Event Visibility
                </span>
                <Select
                  value={formData.visibility}
                  onValueChange={(value) => setFormData((prev) => ({ 
                    ...prev, 
                    visibility: value,
                    ...(value === 'invite_only' && { enableGroupingOffers: false })
                  }))}
                  variant="modern"
                >
                  <SelectTrigger className={inputClass}>
                    <SelectValue placeholder="Select visibility" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public (Visible to everyone)</SelectItem>
                    <SelectItem value="private">Private (Hidden from public feed)</SelectItem>
                    <SelectItem value="invite_only">Invite Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="md:col-span-1 flex items-center">
                <label className="flex items-center gap-3 text-sm sm:text-base font-semibold text-slate-700 mt-6">
                  <input
                    type="checkbox"
                    checked={formData.allowBroadcast}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, allowBroadcast: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#0d9488]"
                  />
                  Broadcast Event to Past Attendees
                </label>
              </div>

              <OfferTierManager
                pricingType={formData.pricingType}
                price={formData.price}
                enableGroupingOffers={formData.enableGroupingOffers}
                disabled={formData.visibility === 'invite_only'}
                onToggle={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    enableGroupingOffers: checked,
                  }))
                }
                offerTiers={formData.offerTiers}
                onUpdateOfferTier={updateOfferTier}
                onAddOfferTier={addOfferTier}
                onRemoveOfferTier={removeOfferTier}
                onResetOfferTiers={resetOfferTiers}
                inputClass={inputClass}
                cardClass={cardClass}
              />

              <div className="md:col-span-2 space-y-4">
                <label className="flex items-center gap-3 text-sm sm:text-base font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.enableQuestionnaire}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        enableQuestionnaire: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#0d9488]"
                  />
                  FAQ For Participants
                </label>

                {formData.enableQuestionnaire && (
                  <div className="space-y-3">
                    <textarea
                      name="questionnaire"
                      rows="6"
                      value={formData.questionnaire}
                      onChange={handleChange}
                      placeholder={
                        'Question: 1. Do I need to bring anything?\nAnswer: Just yourself, your creativity, and maybe a phone for content creation.\n\nQuestion: 2. Is food included?\nAnswer: Yes, light refreshments will be available.'
                      }
                      className={inputClass}
                    />
                    <p className="text-xs text-slate-500">
                      Add each FAQ with <span className="font-semibold">Question:</span> and{' '}
                      <span className="font-semibold">Answer:</span>. Questions will display with
                      numbering automatically.
                    </p>
                    {participantFaq.length > 0 && (
                      <>
                        <div className="grid gap-3 md:grid-cols-2">
                          {participantFaq.slice(0, visibleFaqCount).map((item, index) => (
                            <div
                              key={`faq-preview-${index + 1}`}
                              className="h-full rounded-2xl border border-slate-200 bg-[#f8fffe] p-4"
                            >
                              <p className="text-sm font-semibold text-slate-900">Question</p>
                              <p className="mt-1 text-sm leading-7 text-slate-700">
                                {index + 1}. {item.question}
                              </p>
                              <p className="mt-4 text-sm font-semibold text-slate-900">Answer</p>
                              <p className="mt-1 whitespace-pre-line text-sm leading-7 text-slate-600">
                                {item.answer}
                              </p>
                            </div>
                          ))}
                        </div>
                        {participantFaq.length > INITIAL_FAQ_VISIBLE_COUNT && (
                          <div className="flex justify-center">
                            <button
                              type="button"
                              onClick={() =>
                                setVisibleFaqCount((prev) =>
                                  prev >= participantFaq.length
                                    ? INITIAL_FAQ_VISIBLE_COUNT
                                    : participantFaq.length,
                                )
                              }
                              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                              {visibleFaqCount >= participantFaq.length ? 'Show less' : 'Load more'}
                            </button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
              <CouponManager
                pricingType={formData.pricingType}
                enableCoupons={formData.enableCoupons}
                onToggle={(checked) =>
                  setFormData((prev) => ({
                    ...prev,
                    enableCoupons: checked,
                  }))
                }
                coupons={formData.coupons}
                price={formData.price}
                eventDate={formData.date}
                onUpdateCoupon={updateCoupon}
                onAddCoupon={addCoupon}
                onRemoveCoupon={removeCoupon}
                today={today}
                inputClass={inputClass}
                cardClass={cardClass}
              />
            </div>

            <div className="mt-3 flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                onClick={handleBackNavigation}
                className="w-full rounded-lg border border-slate-300 px-5 py-2.5 text-sm sm:text-base text-slate-700 shadow-none sm:w-auto"
              >
                Cancel
              </Button>

              <Button
                type="submit"
                disabled={
                  isCreating ||
                  isAdminCreating ||
                  isUpdating ||
                  isAdminUpdating ||
                  isUploadingImages
                }
                className="w-full rounded-lg bg-[#0d9488] px-5 py-2.5 text-sm sm:text-base font-semibold text-white shadow-[0_10px_25px_rgba(13,148,136,0.28)] hover:bg-[#0f766e] sm:w-auto"
              >
                {isEditMode ? 'Update Event' : isAdminRole ? 'Create Event' : 'Submit For Approval'}
              </Button>
            </div>
          </form>
        </div>
      </div>
      {import.meta.env.DEV && (
        <AutofillPanel
          formId="createEvent"
          formData={formData}
          setFormData={setFormData}
          devEmail={currentUser?.email}
          initialFormData={buildEventFormState({
            editEvent,
            isEntityRole,
            isEditMode,
            entityPrefill,
            workspaceId,
            currentUser,
          })}
        />
      )}
    </div>
  );
};

export default CreateEvent;
