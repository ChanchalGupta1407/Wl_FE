import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import CommonDatePicker from '../../components/CommonDatePicker';
import CommonTimePicker from '../../components/CommonTimePicker';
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
  useAdminUpdateEventMutation,
  useCreateAdminEventMutation,
  useCreateEventMutation,
  useUpdateEventMutation,
} from '../../store/services/eventApi';
import { EVENT_FORM_CATEGORY_OPTIONS } from './eventMockData';

const categoryOptions = EVENT_FORM_CATEGORY_OPTIONS.map((item) => ({
  label: item,
  value: item,
}));

const CATEGORY_OTHER_OPTION = 'Other';
const STANDARD_CATEGORY_VALUES = new Set(EVENT_FORM_CATEGORY_OPTIONS);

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

const buildEventSchedule = ({ startDateTime, endDateTime, date, startTime, endTime } = {}) => {
  const normalizedStart = asValidDate(startDateTime);
  const normalizedEnd = asValidDate(endDateTime);
  const derivedStart = asValidDate(date && startTime ? `${date}T${startTime}` : null);
  let derivedEnd = asValidDate(date && endTime ? `${date}T${endTime}` : null);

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
      date: normalizedStart.toISOString().slice(0, 10),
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

  return {
    venueId: workspace?._id || '',
    venueName: workspace?.name || '',
    locationSearch: addressDetails.city || workspace?.name || '',
    fullAddress: addressDetails.fullAddress,
    city: addressDetails.city,
    state: addressDetails.state,
    postalCode: addressDetails.postalCode,
  };
};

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
  const editEvent = location.state?.editEvent;
  const isEditMode = location.state?.isEditMode;

  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const userRole = useSelector((s) => s?.auth?.user?.role?.toLowerCase()?.trim());
  const currentUser = useSelector((s) => s?.auth?.user);

  const [createEvent, { isLoading: isCreating }] = useCreateEventMutation();
  const [createAdminEvent, { isLoading: isAdminCreating }] = useCreateAdminEventMutation();
  const [updateEvent, { isLoading: isUpdating }] = useUpdateEventMutation();
  const [adminUpdateEvent, { isLoading: isAdminUpdating }] = useAdminUpdateEventMutation();
  const [uploadFile, { isLoading: isUploadingImages }] = useUploadFileMutation();

  const shouldShowWorkspaceVenueSelector = !isAdminRole && role === 'professional' && Boolean(workspaceId);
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

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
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

  const [formData, setFormData] = useState({
    title: editEvent?.title || '',
    tagline: editEvent?.tagline || '',
    description: editEvent?.description || '',
    images: Array.isArray(editEvent?.images)
      ? editEvent.images.filter(Boolean)
      : editEvent?.image
        ? [editEvent.image]
        : [],
    date: buildEventSchedule(editEvent || {}).date || '',
    startTime: buildEventSchedule(editEvent || {}).startTime || '',
    endTime: buildEventSchedule(editEvent || {}).endTime || '',
    capacity: editEvent?.capacity || (isEntityRole && !isEditMode ? String(entityPrefill?.capacity || '') : '') || '',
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
    locationSearch: editEvent?.location?.search || (isEntityRole && !isEditMode ? entityPrefill?.locationSearch : '') || '',
    fullAddress: editEvent?.location?.fullAddress || editEvent?.venueAddress || (isEntityRole && !isEditMode ? entityPrefill?.fullAddress : '') || '',
    city: editEvent?.location?.city || (isEntityRole && !isEditMode ? entityPrefill?.city : '') || '',
    state: editEvent?.location?.state || (isEntityRole && !isEditMode ? entityPrefill?.state : '') || '',
    postalCode: editEvent?.location?.postalCode || (isEntityRole && !isEditMode ? entityPrefill?.postalCode : '') || '',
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
          expiryDate: coupon.expiryDate || '',
          isActive: Boolean(coupon.isActive),
        }))
      : [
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
    venueName: editEvent?.venueName || (isEntityRole ? entityPrefill?.venueName : '') || '',
    venueId: editEvent?.venueId || workspaceId || (isEntityRole ? currentUser?.entity_id : '') || '',
  });
  const [customCategory, setCustomCategory] = useState(() => {
    const eventCategories = Array.isArray(editEvent?.category)
      ? editEvent.category
      : editEvent?.category
        ? [editEvent.category]
        : [];

    const customValue = eventCategories.find((item) => !STANDARD_CATEGORY_VALUES.has(item));
    return customValue || '';
  });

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
    const isProfileComplete = Boolean(
      profileUser?.name &&
        profileUser?.email &&
        profileUser?.contact_no &&
        (profileUser?.address?.city || profileUser?.address?.street),
    );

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
      navigate(-1);
      return;
    }

    if (
      (isAdminRole && !['pending approval', 'pending'].includes(normalizedStatus)) ||
      (!isAdminRole && !['pending approval', 'pending'].includes(normalizedStatus))
    ) {
      toastService.error(
        isAdminRole ? 'Only pending upcoming events are editable for admin.' : 'Only pending events are editable.',
      );
      navigate(-1);
    }
  }, [editEvent, isEditMode, navigate, isAdminRole]);

  const handleChange = (e) => {
    const { name, value } = e.target;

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
            max: nextPrice === '' ? undefined : Number(nextPrice),
          }),
        })),
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    try {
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
      toastService.success('Event images uploaded successfully');
    } catch (error) {
      toastService.error('Failed to upload event images');
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveImage = (imageUrlToRemove) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((imageUrl) => imageUrl !== imageUrlToRemove),
    }));
  };

  const updateOfferTier = (index, field, value) => {
    const basePrice = Number(formData.price);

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
    setFormData((prev) => ({
      ...prev,
      offerTiers: [...prev.offerTiers, { people: '2', price: '' }],
    }));
  };

  const removeOfferTier = (index) => {
    setFormData((prev) => ({
      ...prev,
      offerTiers: prev.offerTiers.filter((_, i) => i !== index),
    }));
  };

  const updateCoupon = (index, field, value) => {
    const basePrice = Number(formData.price);

    setFormData((prev) => ({
      ...prev,
      coupons: prev.coupons.map((coupon, i) =>
        i === index
          ? {
              ...coupon,
              [field]:
                field === 'discountValue'
                  ? clampNumericString(value, {
                      min: 0,
                      max: Number.isFinite(basePrice) && basePrice > 0 ? basePrice : undefined,
                    })
                  : value,
            }
          : coupon,
      ),
    }));
  };

  const addCoupon = () => {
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
    setFormData((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((_, i) => i !== index),
    }));
  };

  const handlePricingTypeChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      pricingType: value,
      price: value === 'Free' ? 0 : prev.price,
      enableGroupingOffers: value === 'Free' ? false : prev.enableGroupingOffers,
      enableCoupons: value === 'Free' ? false : prev.enableCoupons,
    }));
  };

  const resetOfferTiers = () => {
    setFormData((prev) => ({
      ...prev,
      offerTiers: [{ people: '2', price: '' }],
    }));
  };

  const handleCategorySelect = (value) => {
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
    }));
  };

  const handlePartnerVenuePick = (value) => {
    const selectedVenue = partnerVenues.find((venue) => venue.value === value);

    if (!selectedVenue) return;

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
      capacity:
        Number(prev.capacity || 0) > 0
          ? prev.capacity
          : selectedVenue.capacity
            ? String(selectedVenue.capacity)
            : prev.capacity,
    }));
  };

  const isSelectedWorkspaceVenueLocked =
    (shouldShowWorkspaceVenueSelector && venueSelection === 'selected-workspace') ||
    (!shouldShowWorkspaceVenueSelector && venueSelection === 'partner-venue');
  const isAutoVenueMode = venueSelection === 'selected-workspace' || venueSelection === 'partner-venue';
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

    if (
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

    if (formData.enableQuestionnaire && !formData.questionnaire.trim()) {
      toastService.error('Questionnaire is required');
      return;
    }

    if (formData.enableCoupons) {
      const hasInvalidCouponValue = formData.coupons.some(
        (coupon) => Number(coupon.discountValue || 0) > Number(formData.price),
      );

      if (hasInvalidCouponValue) {
        toastService.error('Discount value cannot be more than base price');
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
          expiryDate: coupon.expiryDate,
          isActive: Boolean(coupon.isActive),
        }))
      : [];

    const eventData = {
      _id: isEditMode ? editEvent._id : `event-${Date.now()}`,
      title: formData.title.trim(),
      tagline: formData.tagline.trim(),
      description: formData.description.trim(),
      images: formData.images,
      category: normalizedCategories,
      startDateTime: normalizedSchedule.startDateTime.toISOString(),
      endDateTime: normalizedSchedule.endDateTime.toISOString(),
      date: normalizedSchedule.date,
      startTime: normalizedSchedule.startTime,
      endTime: normalizedSchedule.endTime,
      capacity: normalizedCapacity,
      remainingSeats: isEditMode ? editEvent.remainingSeats : normalizedCapacity,

      pricingType: formData.pricingType,
      price: formData.pricingType === 'Free' ? 0 : normalizedPrice,

      status: isEditMode ? editEvent.status || 'Pending Approval' : 'Pending Approval',
      joinedStatus: editEvent?.joinedStatus || '',
      rules: formData.rules.trim(),
      venueId:
        formData.venueId ||
        (venueSelection === 'selected-workspace' ? selectedWorkspacePrefill?.venueId : '') ||
        'workspace-temp',
      venueName:
        formData.venueName.trim() ||
        (venueSelection === 'selected-workspace' ? selectedWorkspacePrefill?.venueName : '') ||
        formData.locationSearch.trim() ||
        'Selected Workspace',
      venueAddress: formData.fullAddress.trim(),
      hostId: editEvent?.hostId || currentUser?.id || currentUser?._id || 'host-temp',
      hostName: editEvent?.hostName || currentUser?.name || 'Current User',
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
      createdBy: currentUser?.id || currentUser?._id || editEvent?.createdBy || '',
      visibility: 'public',
      source: 'frontend',
    };

    eventData.image = formData.images[0] || null;

    const eventPayload = eventData;

    try {
      if (isEditMode) {
        if (!editEvent?._id) {
          toastService.error('Missing event id for update');
          return;
        }

        const updateMutation = isAdminRole ? adminUpdateEvent : updateEvent;
        const res = await updateMutation({ eventId: editEvent._id, ...eventPayload }).unwrap();
        const updatedEvent = res?.data;

        toastService.success('Event updated successfully');
        if (isAdminRole) {
          navigate(rolePaths.detail, { replace: true });
        } else {
          navigate(rolePaths.detail, {
            state: {
              selectedEvent: updatedEvent,
              eventType: 'hosted',
            },
          });
        }
        return;
      }

      const createMutation = isAdminRole ? createAdminEvent : createEvent;
      const res = await createMutation(eventPayload).unwrap();
      const createdEvent = res?.data;

      if (isAdminRole) {
        toastService.success('Event created successfully');
        navigate(rolePaths.myEvents, { replace: true });
      } else {
        navigate(rolePaths.submitted, {
          state: {
            eventData: createdEvent,
            role,
          },
        });
      }
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to submit event');
    }
  };

  const inputClass =
    'w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15';

  const cardClass = 'rounded-2xl border border-slate-200 bg-slate-50/70 p-4';

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4">
      <div className="mx-auto max-w-7xl px-1">
        <div className="mb-4">
          <Button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-2xl border border-[#0d9488]/20 bg-white px-5 py-2 text-[#0d9488] shadow-sm hover:bg-[#f0fdfa]"
          >
            ← Back
          </Button>
        </div>

        <div className="mb-4 overflow-hidden rounded-lg bg-[#0d9488] text-white shadow-[0_20px_60px_rgba(13,148,136,0.25)]">
          <div className="grid gap-6 px-6 py-8 md:grid-cols-[1.3fr_0.7fr] md:px-10">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-white/80">
                WorkLeisure Events
              </p>
              <h1 className="text-3xl font-bold md:text-4xl">
                {isEditMode ? 'Edit Event' : isAdminRole ? 'Create Event' : 'Host an Event'}
              </h1>
              <p className="mt-3 max-w-2xl text-sm text-white/85 md:text-base">
                {isEditMode
                  ? isAdminRole
                    ? 'Update pending event details, schedule, offers, and pricing before final approval.'
                    : 'Update your event details, schedule, offers, and pricing.'
                  : isAdminRole
                    ? 'Create a live admin-managed event listing with venue, timing, pricing, offers, and participant details.'
                    : 'Create a beautiful event listing for your community. Once submitted, it will go for approval before getting published.'}
              </p>
            </div>

            <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-sm">
              <p className="text-sm font-medium text-white/80">Quick checklist</p>
              <ul className="mt-3 space-y-2 text-sm text-white">
                <li>Event title and tagline</li>
                <li>Date, timing and location</li>
                <li>Capacity, price and category</li>
                <li>Rules, offers and coupons</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg border border-[#99f6e4] bg-white shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
          <form onSubmit={handleSubmit} className="p-6 md:px-8 md:py-6">
            <div className="mb-8">
              <h2 className="text-xl font-bold text-slate-900">Event Details</h2>
              <p className="mt-1 text-sm text-slate-500">
                {isAdminRole
                  ? 'Fill the details below to publish an admin-created event.'
                  : 'Fill the details below to submit your event for approval.'}
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="md:col-span-1">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Event Title <span className="text-red-500">*</span>
                </label>
                <input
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
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Tagline <span className="text-red-500">*</span>
                </label>
                <input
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
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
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
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Event Images
                </label>
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center rounded-2xl bg-[#0d9488] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0f766e]">
                      {isUploadingImages ? 'Uploading...' : 'Add Images'}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-sm text-slate-500">
                      Upload one or more event photos. The first image will be used as the cover.
                    </p>
                  </div>

                  {formData.images.length > 0 && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {formData.images.map((imageUrl, index) => (
                        <div
                          key={`${imageUrl}-${index + 1}`}
                          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                        >
                          <img
                            src={imageUrl}
                            alt={`Event upload ${index + 1}`}
                            className="h-36 w-full object-cover"
                          />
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
                  )}
                </div>
              </div>

              <div className="md:col-span-2">
                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Event Date <span className="text-red-500">*</span>
                    </label>
                    <div className="w-full rounded-2xl border border-slate-200 bg-white px-2 py-1 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                      <CommonDatePicker
                        value={formData.date}
                        minDate={today}
                        theme="light"
                        onChange={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            date: value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Start Time <span className="text-red-500">*</span>
                    </label>
                    <div className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                      <CommonTimePicker
                        value={formData.startTime}
                        theme="light"
                        placeholder="hh:mm"
                        onChange={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            startTime: value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      End Time <span className="text-red-500">*</span>
                    </label>
                    <div className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                      <CommonTimePicker
                        value={formData.endTime}
                        theme="light"
                        placeholder="hh:mm"
                        onChange={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            endTime: value,
                          }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-1">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Venue <span className="text-red-500">*</span>
                </label>
                <Select
                  value={venueSelection}
                  onValueChange={handleVenueSelectionChange}
                  variant="modern"
                >
                  <SelectTrigger className={inputClass}>
                    <SelectValue placeholder="Select venue flow" />
                  </SelectTrigger>
                  <SelectContent>
                    {shouldShowWorkspaceVenueSelector && (
                      <SelectItem value="selected-workspace">
                        {selectedWorkspacePrefill?.venueName || 'Selected Workspace'}
                      </SelectItem>
                    )}
                    {!shouldShowWorkspaceVenueSelector && partnerVenues.length > 0 && (
                      <SelectItem value="partner-venue">Choose Partner Venue</SelectItem>
                    )}
                    <SelectItem value="direct-entry">Enter Manually</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {!shouldShowWorkspaceVenueSelector && venueSelection === 'partner-venue' ? (
                <div className="md:col-span-1">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Partner Venue <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={formData.venueId || undefined}
                    onValueChange={handlePartnerVenuePick}
                    variant="modern"
                  >
                    <SelectTrigger className={inputClass}>
                      <SelectValue placeholder="Search and select a venue" />
                    </SelectTrigger>
                    <SelectContent>
                      {partnerVenues.map((venue) => (
                        <SelectItem key={venue.value} value={venue.value}>
                          {venue.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <div className="md:col-span-1">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Venue Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="venueName"
                    required
                    value={
                      venueSelection === 'selected-workspace'
                        ? selectedWorkspacePrefill?.venueName || formData.venueName
                        : formData.venueName
                    }
                    onChange={handleChange}
                    disabled={isSelectedWorkspaceVenueLocked}
                    placeholder="Enter venue name"
                    className={`${inputClass} ${
                      isSelectedWorkspaceVenueLocked
                        ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                        : ''
                    }`}
                  />
                </div>
              )}

              <div className="md:col-span-1">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="locationSearch"
                  required
                  value={formData.locationSearch}
                  onChange={handleChange}
                  disabled={isFieldLocked(formData.locationSearch)}
                  placeholder="Search cafe, venue, or area"
                  className={`${inputClass} ${
                    isFieldLocked(formData.locationSearch)
                      ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                      : ''
                  }`}
                />
              </div>

              <div className="md:col-span-1">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Complete Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="fullAddress"
                  required
                  value={formData.fullAddress}
                  onChange={handleChange}
                  disabled={isFieldLocked(formData.fullAddress)}
                  placeholder="Complete address (Street, Area, Landmark)"
                  className={`${inputClass} ${
                    isFieldLocked(formData.fullAddress)
                      ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                      : ''
                  }`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  City <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleChange}
                  disabled={isFieldLocked(formData.city)}
                  placeholder="City"
                  className={`${inputClass} ${
                    isFieldLocked(formData.city)
                      ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                      : ''
                  }`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  State <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleChange}
                  disabled={isFieldLocked(formData.state)}
                  placeholder="State"
                  className={`${inputClass} ${
                    isFieldLocked(formData.state)
                      ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                      : ''
                  }`}
                />
              </div>

              <div className="md:col-span-1">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Zip/Postal Code <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="postalCode"
                  required
                  value={formData.postalCode}
                  onChange={handleChange}
                  disabled={isFieldLocked(formData.postalCode)}
                  placeholder="Zip/Postal Code"
                  className={`${inputClass} ${
                    isFieldLocked(formData.postalCode)
                      ? 'cursor-not-allowed bg-slate-100 text-slate-500'
                      : ''
                  }`}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Capacity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="capacity"
                  min="1"
                  required
                  value={formData.capacity}
                  onChange={handleChange}
                  placeholder="e.g. 30"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Pricing Type <span className="text-red-500">*</span>
                </label>
                <Select
                  value={formData.pricingType}
                  onValueChange={handlePricingTypeChange}
                  variant="modern"
                >
                  <SelectTrigger className="w-full rounded-2xl border !border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition hover:border-[#0d9488] focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15">
                    <SelectValue placeholder="Select pricing type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Free">Free</SelectItem>
                    <SelectItem value="Paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Price {formData.pricingType === 'Paid' && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="number"
                  name="price"
                  min="0"
                  disabled={formData.pricingType === 'Free'} // ✅ ADD THIS
                  value={formData.pricingType === 'Free' ? 0 : formData.price}
                  onChange={(e) => {
                    let val = e.target.value;

                    if (val === '') {
                      setFormData((prev) => ({ ...prev, price: '' }));
                      return;
                    }

                    if (Number(val) < 0) val = 0;

                    handleChange({
                      target: { name: 'price', value: val },
                    });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === '-' || e.key === 'e') e.preventDefault();
                  }}
                  className={`${inputClass} ${
                    formData.pricingType === 'Free' ? 'bg-slate-100 cursor-not-allowed' : ''
                  }`}
                />
                {formData.price > 0 && (
                  <p className="text-xs text-slate-500 mt-1">
                    All offers & discounts must be ≤ ₹{formData.price}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Event Category <span className="text-red-500">*</span>
                </label>

                <Select onValueChange={handleCategorySelect} closeOnSelect={false} variant="modern">
                    <SelectTrigger className="w-full rounded-2xl border !border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition hover:border-[#0d9488] focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15">
                      <SelectValue
                        placeholder={
                          selectedCategoryLabels.length
                            ? selectedCategoryLabels.join(', ')
                            : 'Select categories (multi-select)'
                        }
                      />
                    </SelectTrigger>

                  <SelectContent className="rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_12px_30px_rgba(15,23,42,0.12)]">
                    {[...categoryOptions, { label: CATEGORY_OTHER_OPTION, value: CATEGORY_OTHER_OPTION }].map((category) => {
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
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Other Category <span className="text-red-500">*</span>
                    </label>
                      <input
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
                        className="flex items-center gap-2 rounded-full bg-[#e6fffb] px-3 py-1 text-sm font-medium text-[#0d9488]"
                      >
                        <span>{getCategoryDisplayLabel(item, customCategory)}</span>
                        <button
                          type="button"
                          onClick={() => handleCategorySelect(item)}
                          className="text-xs font-bold"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Event Rules
                </label>
                <textarea
                  name="rules"
                  rows="4"
                  value={formData.rules}
                  onChange={handleChange}
                  placeholder="Example: Be on time, respect the venue, no outside food, limited seats."
                  className={inputClass}
                />
              </div>
              {formData.pricingType === 'Paid' && (
                <div className="md:col-span-2 space-y-4">
                  <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      disabled={!formData.price}
                      checked={formData.enableGroupingOffers}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          enableGroupingOffers: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#0d9488]"
                    />
                    Grouping Offers
                  </label>

                  {formData.enableGroupingOffers && (
                    <div className={cardClass}>
                      <div className="space-y-4">
                        {formData.offerTiers.map((tier, index) => (
                          <div key={index} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                            <div>
                              <input
                                type="number"
                                min="2"
                                step="1"
                                placeholder="Number of people (min 2)"
                                value={tier.people}
                                onChange={(e) => {
                                  let val = e.target.value;

                                  if (val === '') {
                                    updateOfferTier(index, 'people', '');
                                    return;
                                  }

                                  if (Number(val) < 2) val = 2;

                                  updateOfferTier(index, 'people', val);
                                }}
                                onBlur={(e) => {
                                  if (Number(e.target.value) < 2) {
                                    updateOfferTier(index, 'people', '2');
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === '-' || e.key === 'e') {
                                    e.preventDefault();
                                  }

                                  if (
                                    e.key === '1' &&
                                    (e.target.value === '' || e.target.value === '0')
                                  ) {
                                    e.preventDefault();
                                  }
                                }}
                                onPaste={(e) => {
                                  const paste = e.clipboardData.getData('text');

                                  if (Number(paste) < 2) {
                                    e.preventDefault();
                                  }
                                }}
                                className={inputClass}
                              />
                              <p className="text-xs text-slate-500">Minimum 2 people required</p>
                            </div>

                            <div>
                              <input
                                type="number"
                                min="0"
                                max={formData.price || undefined}
                                placeholder={`Price per group (≤ ₹${formData.price})`}
                                value={tier.price}
                                onKeyDown={(e) => {
                                  if (e.key === '-' || e.key === 'e') e.preventDefault();
                                }}
                                onChange={(e) => {
                                  const basePrice = Number(formData.price);
                                  let val = e.target.value;

                                  if (val === '') {
                                    updateOfferTier(index, 'price', '');
                                    return;
                                  }

                                  if (Number(val) > basePrice) {
                                    updateOfferTier(index, 'price', basePrice.toString());
                                    return;
                                  }

                                  updateOfferTier(index, 'price', val);
                                }}
                                className={inputClass}
                              />

                              {formData.price && Number(tier.price) === Number(formData.price) && (
                                <p className="text-xs text-slate-400">Max allowed price</p>
                              )}
                            </div>

                            {index > 0 ? (
                              <Button
                                type="button"
                                onClick={() => removeOfferTier(index)}
                                className="rounded-2xl border border-red-200 bg-white px-4 py-3 text-red-500 hover:bg-red-50"
                              >
                                Remove
                              </Button>
                            ) : (
                              <div />
                            )}
                          </div>
                        ))}
                      </div>
                      {/* {peopleError && <p className="text-sm text-red-500 mt-2">{peopleError}</p>} */}
                      {/* 
                      {groupPriceError && (
                        <p className="text-sm text-red-500 mt-2">{groupPriceError}</p>
                      )} */}
                      <div className="mt-4 flex gap-3">
                        <Button
                          type="button"
                          onClick={addOfferTier}
                          className="rounded-2xl border border-[#0d9488]/20 bg-white px-4 py-2 text-[#0d9488] hover:bg-[#f0fdfa]"
                        >
                          + Add More
                        </Button>

                        <Button
                          type="button"
                          onClick={resetOfferTiers}
                          className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50"
                        >
                          Reset
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="md:col-span-2 space-y-4">
                <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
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
                  <textarea
                    name="questionnaire"
                    rows="4"
                    value={formData.questionnaire}
                    onChange={handleChange}
                    placeholder="Enter your question here..."
                    className={inputClass}
                  />
                )}
              </div>
              {formData.pricingType === 'Paid' && (
                <div className="md:col-span-2 space-y-4">
                  <label className="flex items-center gap-3 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.enableCoupons}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          enableCoupons: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-[#0d9488]"
                    />
                    Create Coupon Codes
                  </label>

                  {formData.enableCoupons && (
                    <div className="space-y-4">
                      {formData.coupons.map((coupon, index) => (
                        <div key={index} className={cardClass}>
                          <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-800">
                              Coupon {index + 1}
                            </h3>
                            {index > 0 && (
                              <button
                                type="button"
                                onClick={() => removeCoupon(index)}
                                className="text-sm font-medium text-red-500"
                              >
                                Remove
                              </button>
                            )}
                          </div>

                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="md:col-span-2">
                              <label className="mb-2 block text-sm font-medium text-slate-700">
                                Coupon Code
                              </label>
                              <input
                                type="text"
                                value={coupon.code}
                                onChange={(e) => updateCoupon(index, 'code', e.target.value)}
                                placeholder="E.g. INDULGE100"
                                className={inputClass}
                              />
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-medium text-slate-700">
                                Discount Type
                              </label>
                              <Select
                                value={coupon.discountType}
                                onValueChange={(value) =>
                                  updateCoupon(index, 'discountType', value)
                                }
                                variant="modern"
                              >
                                <SelectTrigger className={inputClass}>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Percentage">Percentage</SelectItem>
                                  <SelectItem value="Flat">Flat</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-medium text-slate-700">
                                Discount Value
                              </label>
                              <input
                                type="number"
                                min="0"
                                max={formData.price || undefined}
                                value={coupon.discountValue}
                                onChange={(e) => {
                                  const basePrice = Number(formData.price);
                                  let val = e.target.value;

                                  if (Number(val) > basePrice) {
                                    val = basePrice;
                                  }

                                  updateCoupon(index, 'discountValue', val);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === '-' || e.key === 'e') e.preventDefault();
                                }}
                                className={inputClass}
                              />
                              {Number(coupon.discountValue) > Number(formData.price) && (
                                <p className="text-xs text-red-500 mt-1">
                                  Cannot exceed ₹{formData.price}
                                </p>
                              )}
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-medium text-slate-700">
                                Max Total Uses
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={coupon.maxTotalUses}
                                onChange={(e) =>
                                  updateCoupon(index, 'maxTotalUses', e.target.value)
                                }
                                placeholder="Leave empty for unlimited"
                                className={inputClass}
                              />
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-medium text-slate-700">
                                Max Uses Per User
                              </label>
                              <input
                                type="number"
                                min="1"
                                value={coupon.maxUsesPerUser}
                                onChange={(e) =>
                                  updateCoupon(index, 'maxUsesPerUser', e.target.value)
                                }
                                placeholder="1"
                                className={inputClass}
                              />
                            </div>

                            <div className="md:col-span-2">
                              <label className="mb-2 block text-sm font-medium text-slate-700">
                                Expiry Date (Optional)
                              </label>
                              <div className="flex items-center gap-3">
                                <div className="flex-1 rounded-2xl border border-slate-200 bg-white px-2 py-1 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                                  <CommonDatePicker
                                    key={coupon.expiryDate || `empty-${index}`}
                                    value={coupon.expiryDate || null}
                                    minDate={today}
                                    theme="light"
                                    onChange={(value) => updateCoupon(index, 'expiryDate', value)}
                                  />
                                </div>

                                {coupon.expiryDate && (
                                  <Button
                                    type="button"
                                    onClick={() => updateCoupon(index, 'expiryDate', null)}
                                    className="whitespace-nowrap rounded-xl border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 hover:bg-slate-50"
                                  >
                                    Reset
                                  </Button>
                                )}
                              </div>
                            </div>

                            <div className="md:col-span-2">
                              <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                <input
                                  type="checkbox"
                                  checked={coupon.isActive}
                                  onChange={(e) =>
                                    updateCoupon(index, 'isActive', e.target.checked)
                                  }
                                  className="h-4 w-4 accent-[#0d9488]"
                                />
                                Coupon is active
                              </label>
                            </div>
                          </div>
                        </div>
                      ))}

                      <Button
                        type="button"
                        onClick={addCoupon}
                        className="rounded-2xl border border-[#0d9488]/20 bg-white px-4 py-2 text-[#0d9488] hover:bg-[#f0fdfa]"
                      >
                        + Add Coupon Code
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                onClick={() => navigate(-1)}
                className="w-full rounded-lg border border-slate-300 px-6 !py-1 text-slate-700 shadow-none hover:bg-slate-50 sm:w-auto"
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
                className="w-full rounded-lg bg-[#0d9488] px-6 !py-1 font-semibold text-white shadow-[0_10px_25px_rgba(13,148,136,0.28)] hover:bg-[#0f766e] sm:w-auto"
              >
                {isEditMode
                  ? 'Update Event'
                  : isAdminRole
                    ? 'Create Event'
                    : 'Submit For Approval'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
