import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { loginFulfilled } from '../../store/slices/authSlice';
import { Button } from '../../features/BookingOverview/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../features/BookingOverview/ui/select';
import Icon from '../../components/Icon/Icon';
import CommonDatePicker from '../../components/CommonDatePicker';
import CommonTimePicker from '../../components/CommonTimePicker';
import DashboardHeader from '../../components/DashboardHeader';
import toastService from '../../utils/toastService';
import { useUploadFileMutation } from '../../store/services/api';
import { useGetAllEntityDataMutation } from '../../store/services/bookingApi';
import EventAuthModal from './EventAuthModal';
import TierPerksList from './components/TierPerksList';
import { EVENT_FORM_CATEGORY_OPTIONS } from './eventConstants';
import {
  formatCategoryLabel,
  formatCurrency,
  formatPrice,
  formatDate,
  formatTimeRange,
  getCouponDiscountLabel,
  getCouponExpiryDateTime,
  getEventDateStatus,
  getEventSchedule,
  isCouponRedeemable,
  parseParticipantFaq,
} from './eventPageUtils';
import {
  useGetAdminEventByIdQuery,
  useGetEventByIdQuery,
  useRequestEventChangeMutation,
  useAddEventHighlightsMutation,
  useExportRegistrationsMutation,
  useBroadcastEventMutation,
  useSendEventInvitesMutation,
  useGetEventInvitesQuery,
  useRevokeEventInviteMutation,
  useAcceptEventInviteMutation,
  useRequestEventInviteMutation,
  useRejectEventInviteRequestMutation,
} from '../../store/services/eventApi';
import { useGetCurrentUserDetailsQuery } from '../../store/services/userApi';
import { getSocket } from '../../utils/socketService';
const statusClasses = {
  Approved: 'bg-emerald-100 text-emerald-700',
  Confirmed: 'bg-emerald-100 text-emerald-700',
  'Pending Approval': 'bg-amber-100 text-amber-700',
  Rejected: 'bg-red-100 text-red-700',
};

const isEditableHostedEvent = (event = {}) => {
  const normalizedStatus = String(event.status || '').toLowerCase();
  return (
    ['pending approval', 'pending'].includes(normalizedStatus) &&
    getEventDateStatus(event) !== 'past'
  );
};

const isAdminEventEditable = (event = {}) => {
  const normalizedStatus = String(event.status || '').toLowerCase();
  return (
    ['pending approval', 'pending', 'approved'].includes(normalizedStatus) &&
    getEventDateStatus(event) !== 'past'
  );
};

const formatCouponExpiryDate = (dateTimeStr) => {
  if (!dateTimeStr) return '-';
  const dt = new Date(dateTimeStr);
  if (isNaN(dt.getTime())) return dateTimeStr;

  const dateStr = dt.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const timeStr = dt.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  return `${dateStr} at ${timeStr}`;
};

const categoryOptions = EVENT_FORM_CATEGORY_OPTIONS.map((item) => ({
  label: item,
  value: item,
}));
const CATEGORY_OTHER_OPTION = 'Other';
const pickerWrapperClass =
  'w-full rounded-2xl border border-slate-200 bg-white px-3 py-3 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15';
const inputClass =
  'w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/10';
const cardClass = 'rounded-2xl border border-slate-200 bg-slate-50/70 p-4';
const DEFAULT_REQUEST_OFFER_TIERS = [{ people: '2', price: '' }];
const DEFAULT_REQUEST_COUPONS = [
  {
    code: '',
    discountType: 'Percentage',
    discountValue: '',
    maxTotalUses: '',
    maxUsesPerUser: '',
    expiryDate: '',
    expiryTime: '23:59',
    isActive: true,
  },
];

const CHANGE_REQUEST_SECTION_OPTIONS = [
  'Title',
  'Category',
  'Tagline',
  'Description',
  'Date & Time',
  'Venue',
  'Available Seats',
  'Price / Offers',
  'Rules',
  'FAQ',
  'Images',
];
const CHANGE_REQUEST_SECTION_FIELDS = {
  Title: [
    {
      key: 'title',
      label: 'Title',
      type: 'text',
      placeholder: 'Enter the updated event title',
    },
  ],
  Category: [
    {
      key: 'categorySelection',
      label: 'Category',
      type: 'category-select',
    },
    {
      key: 'customCategory',
      label: 'Other Category',
      type: 'text',
      placeholder: 'Enter your category',
    },
  ],
  Tagline: [
    {
      key: 'tagline',
      label: 'Tagline',
      type: 'text',
      placeholder: 'Enter the updated tagline',
    },
  ],
  Description: [
    {
      key: 'description',
      label: 'Description',
      type: 'textarea',
      placeholder: 'Enter the updated event description',
      rows: 4,
    },
  ],
  'Date & Time': [
    {
      key: 'date',
      label: 'Date',
      type: 'date-picker',
    },
    {
      key: 'startTime',
      label: 'Start Time',
      type: 'time-picker',
    },
    {
      key: 'endTime',
      label: 'End Time',
      type: 'time-picker',
    },
  ],
  Venue: [
    {
      key: 'venueName',
      label: 'Venue Name',
      type: 'text',
      placeholder: 'Enter the updated venue name',
    },
    {
      key: 'locationSearch',
      label: 'Location',
      type: 'text',
      placeholder: 'Enter the updated location',
    },
    {
      key: 'fullAddress',
      label: 'Full Address',
      type: 'textarea',
      placeholder: 'Enter the updated full address',
      rows: 3,
    },
    {
      key: 'city',
      label: 'City',
      type: 'text',
      placeholder: 'Enter the updated city',
    },
    {
      key: 'state',
      label: 'State',
      type: 'text',
      placeholder: 'Enter the updated state',
    },
    {
      key: 'postalCode',
      label: 'Postal Code',
      type: 'text',
      placeholder: 'Enter the updated postal code',
    },
  ],
  'Available Seats': [
    {
      key: 'capacity',
      label: 'Available Seats',
      type: 'number',
      placeholder: 'Enter the updated seat count',
    },
  ],
  'Price / Offers': [
    {
      key: 'pricingType',
      label: 'Pricing Type',
      type: 'select',
      options: ['Free', 'Paid'],
    },
    {
      key: 'price',
      label: 'Ticket Price',
      type: 'number',
      placeholder: 'Enter the updated ticket price',
    },
    {
      key: 'enableGroupingOffers',
      label: 'Grouping Offers',
      type: 'select',
      options: ['Yes', 'No'],
    },
    {
      key: 'groupingOffers',
      label: 'Grouping Offer Details',
      type: 'grouping-offers',
      placeholder: 'Describe the updated grouping offers',
      rows: 3,
    },
    {
      key: 'enableCoupons',
      label: 'Coupons',
      type: 'select',
      options: ['Yes', 'No'],
    },
    {
      key: 'coupons',
      label: 'Coupon Details',
      type: 'coupon-manager',
      placeholder: 'Describe the updated coupons',
      rows: 3,
    },
  ],
  Rules: [
    {
      key: 'rules',
      label: 'Rules',
      type: 'textarea',
      placeholder: 'Enter the updated event rules',
      rows: 3,
    },
  ],
  FAQ: [
    {
      key: 'questionnaire',
      label: 'Participant FAQ',
      type: 'textarea',
      placeholder: 'Enter the updated participant FAQ',
      rows: 4,
    },
  ],
  Images: [],
};
const INITIAL_FAQ_VISIBLE_COUNT = 4;
const MAX_EVENT_IMAGE_SIZE_BYTES = 1 * 1024 * 1024;

const createEmptyChangeRequestForm = () => ({
  sections: [],
  requestedFields: {
    categorySelection: [],
    offerTiers: DEFAULT_REQUEST_OFFER_TIERS,
    coupons: DEFAULT_REQUEST_COUPONS,
  },
  images: [],
});

const normalizeRequestedFieldRows = (requestedFields = []) =>
  Array.isArray(requestedFields)
    ? requestedFields
        .map((field) => ({
          key: String(field?.key || '').trim(),
          label: String(field?.label || '').trim(),
          value: String(field?.value || '').trim(),
        }))
        .filter((field) => field.key && field.label && field.value)
    : [];

const buildRequestedChangeDisplayRows = (changeRequest = {}) => {
  const normalizedFields = normalizeRequestedFieldRows(changeRequest?.requestedFields);
  if (normalizedFields.length) {
    return normalizedFields;
  }

  const detailLines = String(changeRequest?.details || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const detailRows = detailLines
    .map((line, index) => {
      const separatorIndex = line.indexOf(':');
      if (separatorIndex === -1) return null;

      const label = line.slice(0, separatorIndex).trim();
      const value = line.slice(separatorIndex + 1).trim();

      return label && value
        ? {
            key: `${label}-${index + 1}`,
            label,
            value,
          }
        : null;
    })
    .filter(Boolean);

  if (detailRows.length) {
    return detailRows;
  }

  const sectionRows = String(changeRequest?.sections || '')
    .split(',')
    .map((section, index) => section.trim())
    .filter(Boolean)
    .map((section, index) => ({
      key: `section-${index + 1}`,
      label: 'Requested Section',
      value: section,
    }));

  return sectionRows;
};

const getRequestedCategoryLabels = (requestedFields = {}) => {
  const selectedCategories = Array.isArray(requestedFields?.categorySelection)
    ? requestedFields.categorySelection
    : [];
  const customCategory = String(requestedFields?.customCategory || '').trim();

  return selectedCategories.map((item) =>
    item === CATEGORY_OTHER_OPTION ? customCategory || CATEGORY_OTHER_OPTION : item,
  );
};

const buildRequestedFieldPayload = (sections = [], requestedFields = {}) =>
  sections
    .flatMap((section) => CHANGE_REQUEST_SECTION_FIELDS[section] || [])
    .map((field) => {
      if (field.key === 'customCategory') {
        return null;
      }

      if (field.type === 'category-select') {
        const value = getRequestedCategoryLabels(requestedFields).join(', ').trim();
        return value
          ? {
              key: 'category',
              label: 'Category',
              value,
            }
          : null;
      }

      if (field.key === 'price' && requestedFields?.pricingType !== 'Paid') {
        return null;
      }

      if (field.key === 'groupingOffers') {
        if (requestedFields?.pricingType !== 'Paid') return null;
        if (String(requestedFields?.enableGroupingOffers || 'No') !== 'Yes') return null;
        const tiers = Array.isArray(requestedFields?.offerTiers) ? requestedFields.offerTiers : [];
        const value = tiers
          .map((tier) => {
            const people = String(tier?.people || '').trim();
            const price = String(tier?.price || '').trim();
            return people && price ? `${people} people - ₹ ${price} per person` : '';
          })
          .filter(Boolean)
          .join('\n')
          .trim();
        return value ? { key: field.key, label: field.label, value } : null;
      }

      if (field.key === 'coupons') {
        if (requestedFields?.pricingType !== 'Paid') return null;
        if (String(requestedFields?.enableCoupons || 'No') !== 'Yes') return null;
        const coupons = Array.isArray(requestedFields?.coupons) ? requestedFields.coupons : [];
        const value = coupons
          .map((coupon, index) => {
            const code = String(coupon?.code || '').trim();
            const discountType = String(coupon?.discountType || '').trim();
            const discountValue = String(coupon?.discountValue || '').trim();
            const maxTotalUses = String(coupon?.maxTotalUses || '').trim();
            const maxUsesPerUser = String(coupon?.maxUsesPerUser || '').trim();
            const expiryDate = String(coupon?.expiryDate || '').trim();
            const expiryTime = String(coupon?.expiryTime || '').trim();
            const formattedExpiry = formatCouponExpiryDate(expiryDate, expiryTime);
            const isActive = coupon?.isActive === false ? 'No' : 'Yes';
            const isHidden = coupon?.isHidden ? 'Yes' : 'No';
            if (!code && !discountValue) return '';
            return [
              `Coupon ${index + 1}`,
              code ? `Code: ${code}` : '',
              discountType ? `Discount Type: ${discountType}` : '',
              discountValue ? `Discount Value: ${discountValue}` : '',
              maxTotalUses ? `Max Total Uses: ${maxTotalUses}` : '',
              maxUsesPerUser ? `Max Uses Per User: ${maxUsesPerUser}` : '',
              expiryDate ? `Expiry: ${formattedExpiry}` : '',
              `Active: ${isActive}`,
              `Hidden: ${isHidden}`,
            ]
              .filter(Boolean)
              .join('\n');
          })
          .filter(Boolean)
          .join('\n\n')
          .trim();
        return value ? { key: field.key, label: field.label, value } : null;
      }

      const rawValue = requestedFields?.[field.key];
      const value = Array.isArray(rawValue)
        ? rawValue.filter(Boolean).join(', ').trim()
        : String(rawValue || '').trim();

      return value
        ? {
            key: field.key,
            label: field.label,
            value,
          }
        : null;
    })
    .filter(Boolean);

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
    postalCode: address.pincode || address.postalCode || address.zipCode || address.postcode || '',
  };
};

const buildEventDetailFallback = ({ role, eventType, locationState, isAdminView }) => {
  if (typeof locationState?.from === 'string' && locationState.from.trim()) {
    return locationState.from;
  }

  if (isAdminView || role === 'admin') {
    return '/admin/all-events';
  }

  if (role === 'entity_manager') {
    return '/entity-manager/entity-events';
  }

  if (role === 'public') {
    return '/events';
  }

  return '/booking/my-events';
};

const EventDetailPage = ({ role = 'professional' }) => {
  const { eventId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state?.auth?.user);
  const isAuthenticated = useSelector((state) => state?.auth?.isAuthenticated);
  const currentUserRole = String(currentUser?.role || '')
    .toLowerCase()
    .trim();
  const eventType = location.state?.eventType || 'public';
  const isAdminView = role === 'admin' || Boolean(location.state?.isAdminView);
  const stateSelectedEvent = location.state?.selectedEvent || null;
  const queryEventId = searchParams.get('eventId') || searchParams.get('id');
  const resolvedEventId =
    eventId || queryEventId || location.state?.eventId || stateSelectedEvent?._id;
  const fallbackBackPath = useMemo(
    () =>
      buildEventDetailFallback({
        role,
        eventType,
        locationState: location.state,
        isAdminView,
      }),
    [eventType, isAdminView, location.state, role],
  );

  const {
    data: fetchedEventResponse,
    isLoading: isFetchedEventLoading,
    refetch: refetchEvent,
  } = useGetEventByIdQuery(resolvedEventId, {
    skip: !resolvedEventId || isAdminView,
  });

  const {
    data: fetchedAdminEventResponse,
    isLoading: isFetchedAdminEventLoading,
    refetch: refetchAdminEvent,
  } = useGetAdminEventByIdQuery(resolvedEventId, {
    skip: !resolvedEventId || !isAdminView,
  });

  const { data: professionalProfileResponse } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated || currentUserRole !== 'professional',
  });
  const [getAllEntities, { data: allEntitiesResponse }] = useGetAllEntityDataMutation();
  const [exportRegistrations, { isLoading: isExporting }] = useExportRegistrationsMutation();
  const [broadcastEvent, { isLoading: isBroadcasting }] = useBroadcastEventMutation();

  const [exportStartDate, setExportStartDate] = useState('');
  const [exportEndDate, setExportEndDate] = useState('');
  const [inviteEmailsText, setInviteEmailsText] = useState('');
  const [showAttendees, setShowAttendees] = useState(false);

  const event = useMemo(() => {
    if (fetchedAdminEventResponse?._id) return fetchedAdminEventResponse;
    if (fetchedAdminEventResponse?.data) return fetchedAdminEventResponse.data;
    if (fetchedEventResponse?._id) return fetchedEventResponse;
    if (fetchedEventResponse?.data) return fetchedEventResponse.data;
    return stateSelectedEvent;
  }, [fetchedAdminEventResponse, fetchedEventResponse, stateSelectedEvent]);

  const userId = currentUser?.id || currentUser?._id;
  const isEventCreator = String(event?.hostId || '') === String(userId || '');
  const isHostedView = eventType === 'hosted' || (!isAdminView && isEventCreator);

  const [sendEventInvites, { isLoading: isSendingInvites }] = useSendEventInvitesMutation();
  const [revokeEventInvite] = useRevokeEventInviteMutation();
  const [acceptEventInvite] = useAcceptEventInviteMutation();
  const [requestEventInvite, { isLoading: isRequestingInvite }] = useRequestEventInviteMutation();
  const [rejectEventInviteRequest, { isLoading: isRejectingInvite }] =
    useRejectEventInviteRequestMutation();
  const { data: invitesResponse, refetch: refetchInvites } = useGetEventInvitesQuery(
    { eventId: resolvedEventId },
    {
      skip:
        !resolvedEventId || (!isAdminView && !isHostedView) || event?.visibility !== 'invite_only',
    },
  );

  const [rejectInviteModalId, setRejectInviteModalId] = useState(null);
  const [inviteAdminNote, setInviteAdminNote] = useState('');

  const inviteToken = searchParams.get('invite');

  useEffect(() => {
    if (inviteToken && resolvedEventId && !isAdminView) {
      acceptEventInvite({ eventId: resolvedEventId, token: inviteToken })
        .unwrap()
        .then((response) => {
          // Auto-login: the backend returns JWT tokens + user data
          if (response?.accessToken && response?.user) {
            dispatch(loginFulfilled(response));
          }

          // Show appropriate toast based on auto-registration result
          if (response?.data?.autoRegistered) {
            toastService.success(
              "🎉 You're registered! Check your email for your confirmation with QR pass.",
            );
          } else {
            toastService.success('Invitation accepted! You can now register for this event.');
          }

          // Remove token from URL to avoid re-triggering
          searchParams.delete('invite');
          navigate({ search: searchParams.toString() }, { replace: true });
        })
        .catch((error) => {
          // If already accepted, we might get an error, ignore it or show a subtle message
          if (error?.status !== 400 || !error?.data?.message?.includes('already accepted')) {
            toastService.error(error?.data?.message || 'Failed to accept invitation');
          }
        });
    }
  }, [
    inviteToken,
    resolvedEventId,
    acceptEventInvite,
    navigate,
    searchParams,
    isAdminView,
    dispatch,
  ]);

  const rolePaths = {
    create:
      role === 'admin'
        ? '/admin/events/edit'
        : role === 'entity_manager'
          ? '/entity-manager/events/create'
          : '/booking/events/create',
    booking: '/events/confirm-booking',
  };
  const [authModal, setAuthModal] = useState({ open: false, action: '', eventTitle: '' });
  const [showChangeRequestForm, setShowChangeRequestForm] = useState(false);
  const [changeRequestForm, setChangeRequestForm] = useState(() => createEmptyChangeRequestForm());
  const [requestEventChange, { isLoading: isRequestingChange }] = useRequestEventChangeMutation();
  const [uploadFile, { isLoading: isUploadingChangeImages }] = useUploadFileMutation();
  const [addEventHighlights, { isLoading: isAddingHighlights }] = useAddEventHighlightsMutation();
  const [highlightFiles, setHighlightFiles] = useState([]);

  const selectedChangeSections = Array.isArray(changeRequestForm.sections)
    ? changeRequestForm.sections
    : [];
  const isImageChangeSelected = selectedChangeSections.includes('Images');
  const today = useMemo(() => {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }, []);

  const schedule = useMemo(() => getEventSchedule(event || {}), [event]);
  const participantFaq = useMemo(
    () => parseParticipantFaq(event?.questionnaire),
    [event?.questionnaire],
  );
  const requestedChangeFields = useMemo(
    () => buildRequestedChangeDisplayRows(event?.changeRequest),
    [event?.changeRequest],
  );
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
        };
      });
  }, [allEntitiesResponse?.data]);
  const selectedRequestedCategoryLabels = useMemo(
    () => getRequestedCategoryLabels(changeRequestForm.requestedFields),
    [changeRequestForm.requestedFields],
  );
  const [visibleFaqCount, setVisibleFaqCount] = useState(INITIAL_FAQ_VISIBLE_COUNT);
  const isRequestDateToday = changeRequestForm.requestedFields?.date === today;
  const disabledPastHours = useMemo(() => {
    if (!isRequestDateToday) return new Set();
    const now = new Date();
    return new Set(Array.from({ length: now.getHours() }, (_, index) => index));
  }, [isRequestDateToday]);
  const disabledPastMinutes = useMemo(
    () => (hour24) => {
      if (!isRequestDateToday) return new Set();
      const now = new Date();
      if (hour24 !== now.getHours()) return new Set();
      return new Set(Array.from({ length: now.getMinutes() }, (_, index) => index));
    },
    [isRequestDateToday],
  );

  const eventImages = useMemo(() => {
    if (!event) return [];
    if (Array.isArray(event.images) && event.images.length > 0) return event.images.filter(Boolean);
    return event.image ? [event.image] : [];
  }, [event]);
  const [selectedImage, setSelectedImage] = useState('');

  useEffect(() => {
    setSelectedImage(eventImages[0] || '');
  }, [eventImages]);

  useEffect(() => {
    setVisibleFaqCount(INITIAL_FAQ_VISIBLE_COUNT);
  }, [event?.questionnaire]);

  useEffect(() => {
    getAllEntities({
      page: 1,
      limit: 100,
      search: '',
    }).catch(() => {});
  }, [getAllEntities]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const handleNotification = (data) => {
      if (data.type === 'INVITE_UPDATE' && data.data?.eventId === resolvedEventId) {
        if (refetchEvent) refetchEvent();
        if (refetchAdminEvent) refetchAdminEvent();
        if (refetchInvites) refetchInvites();
      }
    };

    socket.on('notification', handleNotification);
    return () => socket.off('notification', handleNotification);
  }, [resolvedEventId, refetchEvent, refetchAdminEvent, refetchInvites]);

  if (!event && (isFetchedEventLoading || isFetchedAdminEventLoading)) {
    return (
      <div className="min-h-screen bg-[#f8fffe] px-4 py-10">
        <div className="mx-auto max-w-4xl rounded-lg border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h1 className="md:text-2xl text-xl font-bold text-slate-900">Loading event...</h1>
          <p className="mt-2 text-sm text-slate-500">Please wait.</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-[#f8fffe] px-4 py-10">
        <div className="mx-auto max-w-4xl rounded-lg border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <h1 className="md:text-2xl text-xl font-bold text-slate-900">Event not found</h1>
          <p className="mt-2 text-sm text-slate-500">
            This event could not be loaded from the server.
          </p>
          <Button
            type="button"
            onClick={() => navigate('/events')}
            className="mt-5 rounded-2xl bg-[#0d9488] px-6 py-3 text-white hover:bg-[#0f766e]"
          >
            Go To Events
          </Button>
        </div>
      </div>
    );
  }

  const attendeeRecord = (event.attendees || []).find(
    (attendee) =>
      String(attendee.userId) === String(userId) || String(attendee.userId?._id) === String(userId),
  );
  const hasReservedEvent = Boolean(attendeeRecord);
  const isJoinedView =
    !isHostedView && (eventType === 'joined' || attendeeRecord?.joinedStatus === 'Confirmed');
  const isProfessionalUser = currentUserRole === 'professional';
  const shouldShowRegistrationCta = !isAdminView && !isHostedView;
  const shouldBlockCreatorJoin = isAuthenticated && isEventCreator && !isAdminView;
  const isPastEvent = getEventDateStatus(event) === 'past';
  const isFull = Number(event.remainingSeats || 0) <= 0;
  const eventStatus = isJoinedView
    ? attendeeRecord?.joinedStatus || 'Confirmed'
    : event.status || 'Approved';
  const canEditEvent = isAdminView
    ? isAdminEventEditable(event)
    : isEditableHostedEvent(event) && isHostedView;
  const canViewFullCouponDetails = isAdminView || isHostedView || isEventCreator;
  const visibleCoupons = (event.coupons || []).filter(
    (coupon) => canViewFullCouponDetails || isCouponRedeemable(coupon),
  );
  const canRequestChange =
    isHostedView &&
    String(event.status || '')
      .trim()
      .toLowerCase() === 'approved' &&
    !isPastEvent;
  const hasPendingChangeRequest = event.changeRequest?.status === 'pending';
  const hasVisibleChangeRequest =
    event.changeRequest?.status === 'pending' || event.changeRequest?.status === 'completed';
  const updateRequestedFieldValue = (key, value) =>
    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        [key]: value,
      },
    }));
  const updateRequestedOfferTier = (index, key, value) =>
    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        offerTiers: (Array.isArray(prev.requestedFields?.offerTiers)
          ? prev.requestedFields.offerTiers
          : DEFAULT_REQUEST_OFFER_TIERS
        ).map((tier, tierIndex) => (tierIndex === index ? { ...tier, [key]: value } : tier)),
      },
    }));
  const addRequestedOfferTier = () =>
    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        offerTiers: [
          ...(Array.isArray(prev.requestedFields?.offerTiers)
            ? prev.requestedFields.offerTiers
            : DEFAULT_REQUEST_OFFER_TIERS),
          { people: '2', price: '' },
        ],
      },
    }));
  const removeRequestedOfferTier = (index) =>
    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        offerTiers: (Array.isArray(prev.requestedFields?.offerTiers)
          ? prev.requestedFields.offerTiers
          : DEFAULT_REQUEST_OFFER_TIERS
        ).filter((_, tierIndex) => tierIndex !== index),
      },
    }));
  const updateRequestedCoupon = (index, key, value) =>
    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        coupons: (Array.isArray(prev.requestedFields?.coupons)
          ? prev.requestedFields.coupons
          : DEFAULT_REQUEST_COUPONS
        ).map((coupon, couponIndex) =>
          couponIndex === index ? { ...coupon, [key]: value } : coupon,
        ),
      },
    }));
  const addRequestedCoupon = () =>
    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        coupons: [
          ...(Array.isArray(prev.requestedFields?.coupons)
            ? prev.requestedFields.coupons
            : DEFAULT_REQUEST_COUPONS),
          { ...DEFAULT_REQUEST_COUPONS[0] },
        ],
      },
    }));
  const removeRequestedCoupon = (index) =>
    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        coupons: (Array.isArray(prev.requestedFields?.coupons)
          ? prev.requestedFields.coupons
          : DEFAULT_REQUEST_COUPONS
        ).filter((_, couponIndex) => couponIndex !== index),
      },
    }));

  const toggleRequestedCategory = (value) => {
    const currentCategories = Array.isArray(changeRequestForm.requestedFields?.categorySelection)
      ? changeRequestForm.requestedFields.categorySelection
      : [];

    const nextCategories = currentCategories.includes(value)
      ? currentCategories.filter((item) => item !== value)
      : [...currentCategories, value];

    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        categorySelection: nextCategories,
        ...(value === CATEGORY_OTHER_OPTION || nextCategories.includes(CATEGORY_OTHER_OPTION)
          ? {}
          : { customCategory: '' }),
      },
    }));
  };
  const handleRequestVenueSelectionChange = (value) => {
    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        venueSelection: value,
        venueId: '',
        venueName: value === 'direct-entry' ? prev.requestedFields?.venueName || '' : '',
        locationSearch: value === 'direct-entry' ? prev.requestedFields?.locationSearch || '' : '',
        fullAddress: value === 'direct-entry' ? prev.requestedFields?.fullAddress || '' : '',
        city: value === 'direct-entry' ? prev.requestedFields?.city || '' : '',
        state: value === 'direct-entry' ? prev.requestedFields?.state || '' : '',
        postalCode: value === 'direct-entry' ? prev.requestedFields?.postalCode || '' : '',
      },
    }));
  };
  const handleRequestPartnerVenuePick = (value) => {
    const selectedVenue = partnerVenues.find((venue) => venue.value === value);
    if (!selectedVenue) return;

    setChangeRequestForm((prev) => ({
      ...prev,
      requestedFields: {
        ...(prev.requestedFields || {}),
        venueSelection: 'partner-venue',
        venueId: selectedVenue.venueId,
        venueName: selectedVenue.venueName,
        locationSearch: selectedVenue.locationSearch,
        fullAddress: selectedVenue.fullAddress,
        city: selectedVenue.city,
        state: selectedVenue.state,
        postalCode: selectedVenue.postalCode,
      },
    }));
  };
  const primaryCtaLabel = (() => {
    if (hasReservedEvent) return 'Reserved';
    if (event?.visibility === 'invite_only') {
      if (event?.userInvite?.status === 'accepted') {
        return 'Register / Buy Ticket';
      }
      if (event?.userInvite?.status === 'requested') return 'Interest Under Review';
      if (event?.userInvite?.status === 'rejected') return 'Interest Rejected';
      return isRequestingInvite ? 'Submitting...' : 'Show Interest';
    }
    return isAuthenticated && currentUserRole === 'professional' ? 'Join Now' : 'Register / Book';
  })();

  const handleRegister = async () => {
    if (!isAuthenticated) {
      setAuthModal({ open: true, action: 'join', eventTitle: event.title });
      return;
    }

    if (isEventCreator) {
      toastService.error(
        'You cannot join your own event with the same account. Please use a different account.',
      );
      return;
    }

    if (event?.visibility === 'invite_only' && event?.userInvite?.status !== 'accepted') {
      if (event?.userInvite?.status === 'requested') {
        toastService.error('Your interest is already under review.');
        return;
      }
      if (event?.userInvite?.status === 'rejected') {
        toastService.error('Your interest has been rejected by the host.');
        return;
      }

      try {
        await requestEventInvite({ eventId: event._id, userNote: '' }).unwrap();
        toastService.success('Interest expressed successfully!');
      } catch (error) {
        toastService.error(error?.data?.message || 'Failed to express interest');
      }
      return;
    }

    navigate(`${rolePaths.booking}?eventId=${event._id}`, {
      state: {
        eventId: event._id,
      },
    });
  };

  const handleAuthVerified = (authResponse) => {
    navigate(`${rolePaths.booking}?eventId=${event._id}`, {
      state: {
        eventId: event._id,
      },
    });
  };

  const handleEdit = () => {
    navigate(`${rolePaths.create}?eventId=${event._id}`, {
      state: {
        editEvent: event,
        isEditMode: true,
        eventId: event._id,
      },
    });
  };

  const handleBack = () => {
    if (role === 'professional') {
      navigate(fallbackBackPath, {
        replace: true,
        state: {
          activeTab: location.state?.activeTab || (eventType === 'joined' ? 'joined' : 'hosted'),
          hostedFilter: location.state?.hostedFilter,
          joinedFilter: location.state?.joinedFilter,
        },
      });
      return;
    }

    navigate(fallbackBackPath, { replace: true });
  };

  const handleUploadHighlights = async () => {
    if (!highlightFiles || highlightFiles.length === 0) {
      toastService.error('Please select at least one image to upload.');
      return;
    }

    try {
      const uploadPromises = highlightFiles.map(async (fileObj) => {
        if (fileObj.url) return fileObj.url;
        const formData = new FormData();
        formData.append('file', fileObj.file);
        const response = await uploadFile(formData).unwrap();
        return response?.data?.fileUrl || response?.data?.imageUrl || response.data;
      });
      const uploadedImageUrls = await Promise.all(uploadPromises);

      await addEventHighlights({ eventId: event._id, highlights: uploadedImageUrls }).unwrap();
      toastService.success('Highlights added successfully.');
      setHighlightFiles([]);
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to add highlights.');
    }
  };

  const handleRemoveHighlightFile = (indexToRemove) => {
    setHighlightFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleExportRegistrations = async () => {
    try {
      const payload = { eventId: event._id };
      if (exportStartDate) payload.startDate = exportStartDate;
      if (exportEndDate) payload.endDate = exportEndDate;

      const blob = await exportRegistrations(payload).unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `event_${event._id}_registrations.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      toastService.success('Registrations exported successfully');
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to export registrations');
    }
  };

  const handleSendInvites = async () => {
    if (!inviteEmailsText.trim()) return;

    const emails = inviteEmailsText
      .split(/[,\n]/)
      .map((e) => e.trim())
      .filter(Boolean);
    if (!emails.length) return;

    try {
      await sendEventInvites({ eventId: event._id, emails }).unwrap();
      toastService.success('Invitations sent successfully');
      setInviteEmailsText('');
      refetchInvites();
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to send invitations');
    }
  };

  const handleRevokeInvite = async (inviteId) => {
    try {
      await revokeEventInvite({ eventId: event._id, inviteId }).unwrap();
      toastService.success('Invitation revoked successfully');
      refetchInvites();
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to revoke invitation');
    }
  };

  const handleBroadcastEvent = async () => {
    try {
      const response = await broadcastEvent({ eventId: event._id }).unwrap();
      toastService.success(response.message || 'Event broadcasted successfully');
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to broadcast event');
    }
  };

  const handleRejectInviteRequestSubmit = async () => {
    if (!rejectInviteModalId) return;
    try {
      await rejectEventInviteRequest({
        eventId: event._id,
        inviteId: rejectInviteModalId,
        adminNote: inviteAdminNote,
      }).unwrap();
      toastService.success('Invite request rejected');
      setRejectInviteModalId(null);
      setInviteAdminNote('');
      refetchInvites();
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to reject request');
    }
  };

  const handleHighlightFilesSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    const newFiles = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      name: file.name,
    }));

    setHighlightFiles((prev) => [...prev, ...newFiles]);
  };

  const handleSubmitChangeRequest = async () => {
    if (!selectedChangeSections.length) {
      toastService.error('Please select at least one section you want to change.');
      return;
    }

    const requestedFieldsPayload = buildRequestedFieldPayload(
      selectedChangeSections,
      changeRequestForm.requestedFields,
    );

    if (!requestedFieldsPayload.length && !changeRequestForm.images.length) {
      toastService.error('Please fill at least one requested field or upload images.');
      return;
    }

    try {
      await requestEventChange({
        eventId: event._id,
        sections: selectedChangeSections,
        requestedFields: requestedFieldsPayload,
        images: changeRequestForm.images,
      }).unwrap();

      toastService.success('Change request sent to admin successfully.');
      setShowChangeRequestForm(false);
      setChangeRequestForm(createEmptyChangeRequestForm());
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to send change request.');
    }
  };

  const handleChangeRequestImageUpload = async (e) => {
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

      setChangeRequestForm((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
      toastService.success('Request images uploaded successfully');
    } catch (error) {
      toastService.error(error?.data?.message || 'Failed to upload request images');
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveChangeRequestImage = (imageUrlToRemove) => {
    setChangeRequestForm((prev) => ({
      ...prev,
      images: prev.images.filter((imageUrl) => imageUrl !== imageUrlToRemove),
    }));
  };

  return (
    <div>
      {role === 'professional' && <DashboardHeader title="My Events" />}

      <div className="min-h-screen bg-gradient-to-br from-[#e6fffb] via-white to-[#f0fdfa] px-4 py-4">
        <div className="mx-auto max-w-7xl mt-2 md:mt-0 px-1">
          <div className="mb-4">
            <Button
              type="button"
              onClick={handleBack}
              className="rounded-2xl border border-[#0d9488]/20 bg-[#0d9488] px-5 py-2 text-white shadow-sm"
            >
              ← Back
            </Button>
          </div>

          <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
            <div className="grid gap-0 lg:grid-cols-[1.3fr_0.7fr]">
              <div className="relative h-[300px] overflow-hidden sm:h-[360px] lg:h-[480px]">
                <img
                  src={selectedImage || event.image}
                  alt={event.title}
                  className={`h-full w-full object-cover ${isPastEvent ? 'grayscale-[50%]' : ''}`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

                {isPastEvent && (
                  <div className="absolute left-0 top-0 w-full bg-slate-900/80 px-4 py-2 text-center text-sm font-semibold tracking-widest text-white backdrop-blur-sm">
                    THIS EVENT HAS ALREADY ENDED
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-900">
                      {formatCategoryLabel(event.category)}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        isPastEvent
                          ? 'bg-slate-200 text-slate-700'
                          : statusClasses[eventStatus] || 'bg-white/90 text-slate-900'
                      }`}
                    >
                      {isPastEvent ? 'Past Event' : eventStatus}
                    </span>
                  </div>
                  <h1 className="max-w-3xl text-xl font-bold md:text-3xl lg:text-4xl leading-tight">
                    {event.title}
                  </h1>
                  <p className="mt-2 max-w-2xl text-xs font-medium text-white/90 md:text-sm lg:text-base">
                    {event.tagline}
                  </p>
                </div>
                {eventImages.length > 1 && (
                  <div
                    className={`absolute inset-x-0 ${isPastEvent ? 'top-10' : 'top-0'} flex gap-2 overflow-x-auto p-4 no-scrollbar`}
                  >
                    {eventImages.map((imageUrl, index) => (
                      <button
                        key={`${event._id}-image-${index + 1}`}
                        type="button"
                        onClick={() => setSelectedImage(imageUrl)}
                        className={`h-12 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                          selectedImage === imageUrl
                            ? 'border-white shadow-lg scale-105'
                            : 'border-white/30 opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={imageUrl}
                          alt={`${event.title} ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <aside className="bg-[#f8fffe] p-5 lg:p-6">
                <div className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-5">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                          {' '}
                          Limited Seats Left
                        </p>
                        {/* <p className="mt-1 text-xl font-extrabold text-slate-900">
                          {event.remainingSeats} <span className="text-sm font-medium text-slate-600">/ {event.capacity}</span>
                        </p> */}
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
                          Ticket Price
                        </p>
                        <p className="mt-1 text-xl font-extrabold text-[#0d9488]">
                          {formatPrice(event)}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0fdfa]">
                          <Icon name="CalenderIcon" className="h-12 w-12 text-[#0d9488]" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Date
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {formatDate(schedule.date)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0fdfa]">
                          <Icon name="Clock" className="h-12 w-12 text-[#0d9488]" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Time
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {formatTimeRange(schedule.startTime, schedule.endTime)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f0fdfa]">
                          <Icon name="MapPin" className="h-14 w-14 text-[#0d9488]" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Venue
                          </p>
                          <p className="text-sm font-semibold text-slate-700 leading-tight">
                            {event.venueName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f0fdfa]">
                          <Icon name="User" className="h-12 w-12 text-[#0d9488]" />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Hosted By
                          </p>
                          {/* <p className="text-sm font-semibold text-slate-700">{event.hostName}</p> */}
                          <p className="text-sm font-semibold text-slate-700">WorkLeisure</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {isJoinedView && attendeeRecord && (
                    <div className="mt-5 rounded-2xl bg-[#f8fffe] p-4 text-sm text-slate-700">
                      <p className="font-semibold text-slate-900">Your registration</p>
                      <p className="mt-2">Seats: {attendeeRecord.bookedSeats}</p>
                      <p className="mt-1">
                        Payment: {attendeeRecord.paymentStatus || 'Free'}
                        {attendeeRecord.totalAmount > 0
                          ? ` (${formatCurrency(attendeeRecord.totalAmount)})`
                          : ''}
                      </p>
                    </div>
                  )}

                  {(isHostedView || isAdminView) && (
                    <div className="mt-5 rounded-2xl bg-[#fff8eb] p-4 text-sm text-slate-700">
                      <p className="font-semibold text-slate-900">Review status</p>
                      {/* <p className="mt-2">Current status: {event.status || 'Pending Approval'}</p> */}
                      <p className="mt-2">
                        Admin notes: {event.adminNotes?.trim() || 'No admin notes yet.'}
                      </p>
                      <p className="mt-2">
                        Venue notes: {event.venueNotes?.trim() || 'No venue notes yet.'}
                      </p>
                      {hasVisibleChangeRequest && (
                        <div className="mt-4 rounded-2xl border border-amber-200 bg-white p-4">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="font-semibold text-slate-900">
                                Requested Change Details
                              </p>
                              <p className="mt-1 text-xs uppercase tracking-[0.16em] text-slate-600">
                                User Updated Details
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                hasPendingChangeRequest
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-emerald-100 text-emerald-700'
                              }`}
                            >
                              {hasPendingChangeRequest ? 'Pending Admin Review' : 'Updated'}
                            </span>
                          </div>
                          {/* <p className="mt-4 text-xs font-medium uppercase tracking-[0.14em] text-slate-600">
                            Requested Fields
                          </p> */}
                          {requestedChangeFields.length ? (
                            <div className="mt-3 grid gap-3">
                              {requestedChangeFields.map((field) => (
                                <div
                                  key={`${event._id}-requested-field-${field.key}`}
                                  className="rounded-[22px] border border-[#d7e7e4] bg-[#f6fbfb] px-4 py-3 shadow-[0_8px_22px_rgba(15,23,42,0.04)]"
                                >
                                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#8aa3ad]">
                                    {field.label}
                                  </p>
                                  <p className="mt-1.5 whitespace-pre-line text-sm font-medium text-slate-800">
                                    {field.value}
                                  </p>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <>
                              <p className="mt-1 text-sm font-medium text-slate-700">
                                {event.changeRequest?.sections?.trim() || 'Not specified'}
                              </p>
                              <p className="mt-3 whitespace-pre-line text-sm text-slate-700">
                                {event.changeRequest?.details?.trim() || 'No details shared yet.'}
                              </p>
                            </>
                          )}
                          {Array.isArray(event.changeRequest?.images) &&
                            event.changeRequest.images.length > 0 && (
                              <>
                                <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-slate-600">
                                  Requested Images
                                </p>
                                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                                  {event.changeRequest.images.map((imageUrl, index) => (
                                    <a
                                      key={`${event._id}-change-request-image-${index + 1}`}
                                      href={imageUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="overflow-hidden rounded-2xl border border-slate-200 bg-[#f8fffe]"
                                    >
                                      <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                                        <img
                                          src={imageUrl}
                                          alt={`Requested change ${index + 1}`}
                                          className="h-full w-full object-cover"
                                        />
                                      </div>
                                    </a>
                                  ))}
                                </div>
                              </>
                            )}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="mt-5 space-y-3">
                    {canEditEvent && (
                      <Button
                        type="button"
                        onClick={handleEdit}
                        className="w-full rounded-2xl border border-[#0d9488] bg-white px-6 py-3 !text-[#0d9488] hover:bg-[#f0fdfa]"
                      >
                        Edit Event
                      </Button>
                    )}

                    {canRequestChange && (
                      <Button
                        type="button"
                        onClick={() => setShowChangeRequestForm((prev) => !prev)}
                        className="w-full rounded-2xl border border-[#0d9488] bg-white px-6 py-3 !text-[#0d9488] hover:bg-[#f0fdfa]"
                      >
                        {hasPendingChangeRequest ? 'View Request Change' : 'Request Change'}
                      </Button>
                    )}

                    {shouldShowRegistrationCta && !shouldBlockCreatorJoin && (
                      <Button
                        type="button"
                        onClick={handleRegister}
                        disabled={
                          hasReservedEvent ||
                          isFull ||
                          isPastEvent ||
                          event?.userInvite?.status === 'requested' ||
                          event?.userInvite?.status === 'rejected' ||
                          isRequestingInvite
                        }
                        className={`w-full rounded-2xl px-6 py-3 text-white ${
                          hasReservedEvent ||
                          isFull ||
                          isPastEvent ||
                          event?.userInvite?.status === 'requested' ||
                          event?.userInvite?.status === 'rejected' ||
                          isRequestingInvite
                            ? 'cursor-not-allowed bg-slate-300'
                            : 'bg-[#0d9488] hover:bg-[#0f766e]'
                        }`}
                      >
                        {isPastEvent ? 'Event Closed' : isFull ? 'Event Full' : primaryCtaLabel}
                      </Button>
                    )}

                    {!isAuthenticated && shouldShowRegistrationCta && !hasReservedEvent && (
                      <p className="text-center text-xs text-slate-500">
                        Sign in is required before registering for an event.
                      </p>
                    )}

                    {shouldBlockCreatorJoin && (
                      <p className="text-center text-xs font-medium text-black">
                        You cannot join your own event with the same account. Use a different
                        account if you want to join it.
                      </p>
                    )}

                    {/*
                      This whole form lives inside the 0.7fr sidebar of the hero row, so its usable
                      width is well under 300px even on a wide desktop. Do NOT reintroduce `md:`
                      grid columns anywhere below: those breakpoints key off the VIEWPORT, not this
                      container, so they fire at ~768px and force tracks wider than the card —
                      which spilled the coupon/offer fields out over the hero image.
                      Use container-independent single-column layouts here, or move the form into
                      the full-width section further down the page.
                    */}
                    {showChangeRequestForm && canRequestChange && (
                      <div className="min-w-0 rounded-3xl border border-[#0d9488]/15 bg-gradient-to-br from-[#f8fffe] to-white p-5 shadow-sm">
                        <p className="text-sm font-semibold text-slate-900">Request Event Change</p>
                        <p className="mt-1 text-xs leading-6 text-slate-500">
                          Choose the part you want to update, then fill only those fields. Admin
                          will receive only the requested fields you entered here.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {CHANGE_REQUEST_SECTION_OPTIONS.map((section) => {
                            const isSelected = selectedChangeSections.includes(section);
                            return (
                              <button
                                key={section}
                                type="button"
                                onClick={() =>
                                  setChangeRequestForm((prev) => {
                                    const currentSections = Array.isArray(prev.sections)
                                      ? prev.sections
                                      : [];
                                    if (currentSections.includes(section)) {
                                      const nextRequestedFields = {
                                        ...(prev.requestedFields || {}),
                                      };
                                      (CHANGE_REQUEST_SECTION_FIELDS[section] || []).forEach(
                                        (field) => {
                                          delete nextRequestedFields[field.key];
                                        },
                                      );
                                      return {
                                        ...prev,
                                        sections: currentSections.filter((s) => s !== section),
                                        requestedFields: nextRequestedFields,
                                        images: section === 'Images' ? [] : prev.images,
                                      };
                                    }

                                    return {
                                      ...prev,
                                      sections: [...currentSections, section],
                                    };
                                  })
                                }
                                className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                                  isSelected
                                    ? 'border-[#0d9488] bg-[#0d9488] text-white'
                                    : 'border-slate-200 bg-white text-slate-600 hover:border-[#0d9488] hover:text-[#0d9488]'
                                }`}
                              >
                                {section}
                              </button>
                            );
                          })}
                        </div>
                        {selectedChangeSections
                          .filter((section) => section !== 'Images')
                          .map((section) => (
                            <div
                              key={`change-section-fields-${section}`}
                              className="mt-4 rounded-2xl border border-slate-200 bg-white p-4"
                            >
                              <p className="text-sm font-semibold text-slate-900">{section}</p>
                              {section === 'Venue' && (
                                <div className="mt-3 grid gap-4">
                                  <div className="md:col-span-1">
                                    <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                      Venue
                                    </label>
                                    <Select
                                      value={
                                        changeRequestForm.requestedFields?.venueSelection ||
                                        'direct-entry'
                                      }
                                      onValueChange={handleRequestVenueSelectionChange}
                                      variant="modern"
                                    >
                                      <SelectTrigger className={inputClass}>
                                        <SelectValue placeholder="Select venue flow" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="partner-venue">
                                          Choose Partner Venue
                                        </SelectItem>
                                        <SelectItem value="direct-entry">Enter Manually</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  {(changeRequestForm.requestedFields?.venueSelection ||
                                    'direct-entry') === 'partner-venue' ? (
                                    <div className="md:col-span-1">
                                      <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                        Partner Venue
                                      </label>
                                      <Select
                                        value={
                                          changeRequestForm.requestedFields?.venueId || undefined
                                        }
                                        onValueChange={handleRequestPartnerVenuePick}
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
                                  ) : null}
                                </div>
                              )}
                              <div className="mt-3 grid gap-3">
                                {(CHANGE_REQUEST_SECTION_FIELDS[section] || []).map((field) => {
                                  const fieldValue =
                                    changeRequestForm.requestedFields?.[field.key] || '';
                                  const pricingType =
                                    changeRequestForm.requestedFields?.pricingType || '';
                                  const enableGroupingOffers =
                                    changeRequestForm.requestedFields?.enableGroupingOffers || 'No';
                                  const enableCoupons =
                                    changeRequestForm.requestedFields?.enableCoupons || 'No';
                                  if (
                                    field.key === 'customCategory' &&
                                    !(Array.isArray(
                                      changeRequestForm.requestedFields?.categorySelection,
                                    )
                                      ? changeRequestForm.requestedFields.categorySelection.includes(
                                          CATEGORY_OTHER_OPTION,
                                        )
                                      : false)
                                  ) {
                                    return null;
                                  }

                                  if (
                                    section === 'Price / Offers' &&
                                    field.key === 'price' &&
                                    pricingType !== 'Paid'
                                  ) {
                                    return null;
                                  }
                                  if (
                                    section === 'Price / Offers' &&
                                    field.key === 'groupingOffers'
                                  ) {
                                    return null;
                                  }
                                  if (section === 'Price / Offers' && field.key === 'coupons') {
                                    return null;
                                  }

                                  if (field.type === 'category-select') {
                                    return (
                                      <div key={field.key}>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                          {field.label}
                                        </label>
                                        <Select
                                          onValueChange={toggleRequestedCategory}
                                          closeOnSelect={false}
                                          variant="modern"
                                        >
                                          <SelectTrigger className="w-full rounded-2xl border !border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-[#0d9488] focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15">
                                            <SelectValue
                                              placeholder={
                                                selectedRequestedCategoryLabels.length
                                                  ? selectedRequestedCategoryLabels.join(', ')
                                                  : 'Select categories'
                                              }
                                            />
                                          </SelectTrigger>
                                          <SelectContent className="rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_12px_30px_rgba(15,23,42,0.12)]">
                                            {[
                                              ...categoryOptions,
                                              {
                                                label: CATEGORY_OTHER_OPTION,
                                                value: CATEGORY_OTHER_OPTION,
                                              },
                                            ].map((category) => {
                                              const isSelected = (
                                                Array.isArray(
                                                  changeRequestForm.requestedFields
                                                    ?.categorySelection,
                                                )
                                                  ? changeRequestForm.requestedFields
                                                      .categorySelection
                                                  : []
                                              ).includes(category.value);

                                              return (
                                                <SelectItem
                                                  key={category.value}
                                                  value={category.value}
                                                >
                                                  <div className="flex items-center gap-2">
                                                    <input
                                                      type="checkbox"
                                                      checked={isSelected}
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
                                        {selectedRequestedCategoryLabels.length > 0 && (
                                          <div className="mt-3 flex flex-wrap gap-2">
                                            {selectedRequestedCategoryLabels.map((item) => (
                                              <div
                                                key={item}
                                                className="flex items-center gap-2 rounded-full bg-[#e6fffb] px-3 py-1 text-[10px] font-medium text-[#0d9488]"
                                              >
                                                <span>{item}</span>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  }

                                  if (field.type === 'textarea') {
                                    return (
                                      <div key={field.key}>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                          {field.label}
                                        </label>
                                        <textarea
                                          value={fieldValue}
                                          onChange={(e) =>
                                            updateRequestedFieldValue(field.key, e.target.value)
                                          }
                                          placeholder={field.placeholder}
                                          rows={field.rows || 3}
                                          className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/10"
                                        />
                                      </div>
                                    );
                                  }

                                  if (field.type === 'date-picker') {
                                    return (
                                      <div key={field.key}>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                          {field.label}
                                        </label>
                                        <div className="w-full rounded-2xl border border-slate-200 bg-white px-2 py-1 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                                          <CommonDatePicker
                                            value={fieldValue}
                                            minDate={today}
                                            theme="light"
                                            onChange={(value) =>
                                              updateRequestedFieldValue(field.key, value)
                                            }
                                          />
                                        </div>
                                      </div>
                                    );
                                  }

                                  if (field.type === 'time-picker') {
                                    return (
                                      <div key={field.key}>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                          {field.label}
                                        </label>
                                        <div className={pickerWrapperClass}>
                                          <CommonTimePicker
                                            value={fieldValue}
                                            theme="light"
                                            placeholder="hh:mm"
                                            disabledHours={disabledPastHours}
                                            disabledMinutes={disabledPastMinutes}
                                            onChange={(value) =>
                                              updateRequestedFieldValue(field.key, value)
                                            }
                                          />
                                        </div>
                                      </div>
                                    );
                                  }

                                  if (field.type === 'select') {
                                    return (
                                      <div key={field.key}>
                                        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                          {field.label}
                                        </label>
                                        <Select
                                          value={fieldValue}
                                          onValueChange={(value) =>
                                            updateRequestedFieldValue(field.key, value)
                                          }
                                          variant="modern"
                                        >
                                          <SelectTrigger className="w-full rounded-2xl border !border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition hover:border-[#0d9488] focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/15">
                                            <SelectValue
                                              placeholder={`Select ${field.label.toLowerCase()}`}
                                            />
                                          </SelectTrigger>
                                          <SelectContent className="rounded-2xl border border-slate-200 bg-white p-1 shadow-[0_12px_30px_rgba(15,23,42,0.12)]">
                                            {field.options.map((option) => (
                                              <SelectItem key={option} value={option}>
                                                {option}
                                              </SelectItem>
                                            ))}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    );
                                  }

                                  if (field.type === 'grouping-offers') {
                                    const offerTiers = Array.isArray(
                                      changeRequestForm.requestedFields?.offerTiers,
                                    )
                                      ? changeRequestForm.requestedFields.offerTiers
                                      : DEFAULT_REQUEST_OFFER_TIERS;

                                    return (
                                      <div key={field.key} className={cardClass}>
                                        <div className="space-y-4">
                                          {offerTiers.map((tier, index) => (
                                            <div
                                              key={`request-offer-tier-${index + 1}`}
                                              className="grid gap-3"
                                            >
                                              <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                  Number of People
                                                </label>
                                                <input
                                                  type="number"
                                                  min="2"
                                                  step="1"
                                                  placeholder="Minimum 2"
                                                  value={tier.people}
                                                  onChange={(e) =>
                                                    updateRequestedOfferTier(
                                                      index,
                                                      'people',
                                                      e.target.value,
                                                    )
                                                  }
                                                  className={inputClass}
                                                />
                                              </div>
                                              <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                  Price Per Person
                                                </label>
                                                <input
                                                  type="number"
                                                  min="0"
                                                  placeholder="Enter price"
                                                  value={tier.price}
                                                  onChange={(e) =>
                                                    updateRequestedOfferTier(
                                                      index,
                                                      'price',
                                                      e.target.value,
                                                    )
                                                  }
                                                  className={inputClass}
                                                />
                                              </div>
                                              {index > 0 ? (
                                                <button
                                                  type="button"
                                                  onClick={() => removeRequestedOfferTier(index)}
                                                  className="rounded-2xl border border-red-200 bg-white px-4 py-3 text-sm text-red-500 hover:bg-red-50"
                                                >
                                                  Remove
                                                </button>
                                              ) : (
                                                <div />
                                              )}
                                            </div>
                                          ))}
                                        </div>
                                        <button
                                          type="button"
                                          onClick={addRequestedOfferTier}
                                          className="mt-4 rounded-2xl border border-[#0d9488]/20 bg-white px-4 py-2 text-sm text-[#0d9488] hover:bg-[#f0fdfa]"
                                        >
                                          + Add More
                                        </button>
                                      </div>
                                    );
                                  }

                                  if (field.type === 'coupon-manager') {
                                    const coupons = Array.isArray(
                                      changeRequestForm.requestedFields?.coupons,
                                    )
                                      ? changeRequestForm.requestedFields.coupons
                                      : DEFAULT_REQUEST_COUPONS;

                                    return (
                                      <div key={field.key} className="space-y-4">
                                        {coupons.map((coupon, index) => (
                                          <div
                                            key={`request-coupon-${index + 1}`}
                                            className={cardClass}
                                          >
                                            <div className="mb-4 flex items-center justify-between">
                                              <h3 className="text-sm font-semibold text-slate-800">
                                                Coupon {index + 1}
                                              </h3>
                                              {index > 0 && (
                                                <button
                                                  type="button"
                                                  onClick={() => removeRequestedCoupon(index)}
                                                  className="text-sm font-medium text-red-500"
                                                >
                                                  Remove
                                                </button>
                                              )}
                                            </div>
                                            <div className="grid gap-4">
                                              <div className="md:col-span-2">
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                  Coupon Code
                                                </label>
                                                <input
                                                  type="text"
                                                  value={coupon.code}
                                                  onChange={(e) =>
                                                    updateRequestedCoupon(
                                                      index,
                                                      'code',
                                                      e.target.value,
                                                    )
                                                  }
                                                  placeholder="E.g. INDULGE100"
                                                  className={inputClass}
                                                />
                                              </div>
                                              <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                  Discount Type
                                                </label>
                                                <Select
                                                  value={coupon.discountType}
                                                  onValueChange={(value) => {
                                                    updateRequestedCoupon(
                                                      index,
                                                      'discountType',
                                                      value,
                                                    );
                                                    if (
                                                      value === 'Percentage' &&
                                                      Number(coupon.discountValue || 0) > 100
                                                    ) {
                                                      updateRequestedCoupon(
                                                        index,
                                                        'discountValue',
                                                        '100',
                                                      );
                                                    }
                                                  }}
                                                  variant="modern"
                                                >
                                                  <SelectTrigger className={inputClass}>
                                                    <SelectValue placeholder="Select type" />
                                                  </SelectTrigger>
                                                  <SelectContent>
                                                    <SelectItem value="Percentage">
                                                      Percentage
                                                    </SelectItem>
                                                    <SelectItem value="Value">Value</SelectItem>
                                                  </SelectContent>
                                                </Select>
                                              </div>
                                              <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                  Discount Value
                                                </label>
                                                <input
                                                  type="number"
                                                  min="0"
                                                  max={
                                                    coupon.discountType === 'Value'
                                                      ? undefined
                                                      : 100
                                                  }
                                                  value={coupon.discountValue}
                                                  onChange={(e) => {
                                                    let val = e.target.value;
                                                    if (
                                                      coupon.discountType === 'Percentage' &&
                                                      Number(val) > 100
                                                    ) {
                                                      val = '100';
                                                    }
                                                    updateRequestedCoupon(
                                                      index,
                                                      'discountValue',
                                                      val,
                                                    );
                                                  }}
                                                  className={inputClass}
                                                />
                                                {coupon.discountType === 'Percentage' &&
                                                  Number(coupon.discountValue) > 100 && (
                                                    <p className="mt-1 text-xs text-red-500">
                                                      Cannot exceed 100%
                                                    </p>
                                                  )}
                                              </div>
                                              <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                  Max Total Uses
                                                </label>
                                                <input
                                                  type="number"
                                                  min="1"
                                                  value={coupon.maxTotalUses}
                                                  onChange={(e) =>
                                                    updateRequestedCoupon(
                                                      index,
                                                      'maxTotalUses',
                                                      e.target.value,
                                                    )
                                                  }
                                                  className={inputClass}
                                                />
                                              </div>
                                              <div>
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                  Max Uses Per User
                                                </label>
                                                <input
                                                  type="number"
                                                  min="1"
                                                  value={coupon.maxUsesPerUser}
                                                  onChange={(e) =>
                                                    updateRequestedCoupon(
                                                      index,
                                                      'maxUsesPerUser',
                                                      e.target.value,
                                                    )
                                                  }
                                                  className={inputClass}
                                                />
                                              </div>
                                              <div className="md:col-span-2">
                                                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                  Expiry Date & Time
                                                </label>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                  <div className="rounded-2xl border border-slate-200 bg-white px-2 py-1 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                                                    <CommonDatePicker
                                                      value={coupon.expiryDate || null}
                                                      minDate={today}
                                                      maxDate={
                                                        changeRequestForm.requestedFields?.date ||
                                                        null
                                                      }
                                                      theme="light"
                                                      onChange={(value) =>
                                                        updateRequestedCoupon(
                                                          index,
                                                          'expiryDate',
                                                          value,
                                                        )
                                                      }
                                                    />
                                                  </div>
                                                  <div className="rounded-2xl border border-slate-200 bg-white px-2 py-1 outline-none transition focus-within:border-[#0d9488] focus-within:ring-4 focus-within:ring-[#0d9488]/15">
                                                    <CommonTimePicker
                                                      variant="v2"
                                                      value={coupon.expiryTime || '23:59'}
                                                      theme="light"
                                                      onChange={(value) =>
                                                        updateRequestedCoupon(
                                                          index,
                                                          'expiryTime',
                                                          value,
                                                        )
                                                      }
                                                    />
                                                  </div>
                                                </div>
                                              </div>
                                              <div className="md:col-span-2">
                                                <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
                                                  <input
                                                    type="checkbox"
                                                    checked={coupon.isActive}
                                                    onChange={(e) =>
                                                      updateRequestedCoupon(
                                                        index,
                                                        'isActive',
                                                        e.target.checked,
                                                      )
                                                    }
                                                    className="h-4 w-4 accent-[#0d9488]"
                                                  />
                                                  Coupon is active
                                                </label>
                                              </div>
                                            </div>
                                          </div>
                                        ))}
                                        <button
                                          type="button"
                                          onClick={addRequestedCoupon}
                                          className="rounded-2xl border border-[#0d9488]/20 bg-white px-4 py-2 text-sm text-[#0d9488] hover:bg-[#f0fdfa]"
                                        >
                                          + Add Coupon Code
                                        </button>
                                      </div>
                                    );
                                  }

                                  return (
                                    <div key={field.key}>
                                      <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                        {field.label}
                                      </label>
                                      <input
                                        type={field.type}
                                        value={fieldValue}
                                        onChange={(e) =>
                                          updateRequestedFieldValue(field.key, e.target.value)
                                        }
                                        placeholder={field.placeholder}
                                        className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/10"
                                      />
                                    </div>
                                  );
                                })}
                              </div>
                              {section === 'Price / Offers' &&
                                changeRequestForm.requestedFields?.pricingType === 'Paid' &&
                                changeRequestForm.requestedFields?.enableGroupingOffers ===
                                  'Yes' && (
                                  <div className="mt-4">
                                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                      Grouping Offer Details
                                    </p>
                                    <div className={cardClass}>
                                      <div className="space-y-4">
                                        {(Array.isArray(
                                          changeRequestForm.requestedFields?.offerTiers,
                                        )
                                          ? changeRequestForm.requestedFields.offerTiers
                                          : DEFAULT_REQUEST_OFFER_TIERS
                                        ).map((tier, index) => (
                                          <div
                                            key={`request-offer-tier-extra-${index + 1}`}
                                            className="grid gap-3"
                                          >
                                            <div>
                                              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                Number of People
                                              </label>
                                              <input
                                                type="number"
                                                min="2"
                                                step="1"
                                                placeholder="Minimum 2"
                                                value={tier.people}
                                                onChange={(e) =>
                                                  updateRequestedOfferTier(
                                                    index,
                                                    'people',
                                                    e.target.value,
                                                  )
                                                }
                                                className={inputClass}
                                              />
                                            </div>
                                            <div>
                                              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                Price Per Person
                                              </label>
                                              <input
                                                type="number"
                                                min="0"
                                                placeholder="Enter price"
                                                value={tier.price}
                                                onChange={(e) =>
                                                  updateRequestedOfferTier(
                                                    index,
                                                    'price',
                                                    e.target.value,
                                                  )
                                                }
                                                className={inputClass}
                                              />
                                            </div>
                                            {index > 0 ? (
                                              <button
                                                type="button"
                                                onClick={() => removeRequestedOfferTier(index)}
                                                className="rounded-2xl border border-red-200 bg-white px-4 py-3 text-sm text-red-500 hover:bg-red-50"
                                              >
                                                Remove
                                              </button>
                                            ) : (
                                              <div />
                                            )}
                                          </div>
                                        ))}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={addRequestedOfferTier}
                                        className="mt-4 rounded-2xl border border-[#0d9488]/20 bg-white px-4 py-2 text-sm text-[#0d9488] hover:bg-[#f0fdfa]"
                                      >
                                        + Add More
                                      </button>
                                    </div>
                                  </div>
                                )}
                              {section === 'Price / Offers' &&
                                changeRequestForm.requestedFields?.pricingType === 'Paid' &&
                                changeRequestForm.requestedFields?.enableCoupons === 'Yes' && (
                                  <div className="mt-4">
                                    <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                      Coupon Details
                                    </p>
                                    <div className="space-y-4">
                                      {(Array.isArray(changeRequestForm.requestedFields?.coupons)
                                        ? changeRequestForm.requestedFields.coupons
                                        : DEFAULT_REQUEST_COUPONS
                                      ).map((coupon, index) => (
                                        <div
                                          key={`request-coupon-extra-${index + 1}`}
                                          className={cardClass}
                                        >
                                          <div className="mb-4 flex items-center justify-between">
                                            <h3 className="text-sm font-semibold text-slate-800">
                                              Coupon {index + 1}
                                            </h3>
                                            {index > 0 && (
                                              <button
                                                type="button"
                                                onClick={() => removeRequestedCoupon(index)}
                                                className="text-sm font-medium text-red-500"
                                              >
                                                Remove
                                              </button>
                                            )}
                                          </div>
                                          <div className="grid gap-4">
                                            <div className="md:col-span-2">
                                              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                Coupon Code
                                              </label>
                                              <input
                                                type="text"
                                                value={coupon.code}
                                                onChange={(e) =>
                                                  updateRequestedCoupon(
                                                    index,
                                                    'code',
                                                    e.target.value,
                                                  )
                                                }
                                                placeholder="E.g. INDULGE100"
                                                className={inputClass}
                                              />
                                            </div>
                                            <div>
                                              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                Discount Type
                                              </label>
                                              <Select
                                                value={coupon.discountType}
                                                onValueChange={(value) => {
                                                  updateRequestedCoupon(
                                                    index,
                                                    'discountType',
                                                    value,
                                                  );
                                                  if (
                                                    value === 'Percentage' &&
                                                    Number(coupon.discountValue || 0) > 100
                                                  ) {
                                                    updateRequestedCoupon(
                                                      index,
                                                      'discountValue',
                                                      '100',
                                                    );
                                                  }
                                                }}
                                                variant="modern"
                                              >
                                                <SelectTrigger className={inputClass}>
                                                  <SelectValue placeholder="Select type" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="Percentage">
                                                    Percentage
                                                  </SelectItem>
                                                  <SelectItem value="Value">Value</SelectItem>
                                                </SelectContent>
                                              </Select>
                                            </div>
                                            <div>
                                              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.14em] text-slate-600">
                                                Discount Value
                                              </label>
                                              <input
                                                type="number"
                                                min="0"
                                                max={
                                                  coupon.discountType === 'Value' ? undefined : 100
                                                }
                                                value={coupon.discountValue}
                                                onChange={(e) => {
                                                  let val = e.target.value;
                                                  if (
                                                    coupon.discountType === 'Percentage' &&
                                                    Number(val) > 100
                                                  ) {
                                                    val = '100';
                                                  }
                                                  updateRequestedCoupon(
                                                    index,
                                                    'discountValue',
                                                    val,
                                                  );
                                                }}
                                                className={inputClass}
                                              />
                                              {coupon.discountType === 'Percentage' &&
                                                Number(coupon.discountValue) > 100 && (
                                                  <p className="mt-1 text-xs text-red-500">
                                                    Cannot exceed 100%
                                                  </p>
                                                )}
                                            </div>
                                          </div>
                                        </div>
                                      ))}
                                      <button
                                        type="button"
                                        onClick={addRequestedCoupon}
                                        className="rounded-2xl border border-[#0d9488]/20 bg-white px-4 py-2 text-sm text-[#0d9488] hover:bg-[#f0fdfa]"
                                      >
                                        + Add Coupon Code
                                      </button>
                                    </div>
                                  </div>
                                )}
                            </div>
                          ))}
                        {isImageChangeSelected ? (
                          <div className="mt-3 rounded-2xl border border-dashed border-slate-300 bg-white p-4">
                            <div className="flex items-center justify-between gap-3">
                              <div>
                                <p className="text-sm font-medium text-slate-900">
                                  Upload reference images
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                  Upload the new or corrected event images here. Maximum 1 MB per
                                  image.
                                </p>
                              </div>
                              <label className="cursor-pointer rounded-2xl border border-[#0d9488] px-4 py-2 text-sm font-semibold text-[#0d9488] hover:bg-[#f0fdfa]">
                                {isUploadingChangeImages ? 'Uploading...' : 'Add Images'}
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  onChange={handleChangeRequestImageUpload}
                                  className="hidden"
                                />
                              </label>
                            </div>

                            {changeRequestForm.images.length > 0 && (
                              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                {changeRequestForm.images.map((imageUrl, index) => (
                                  <div
                                    key={`${event._id}-request-upload-${index + 1}`}
                                    className="overflow-hidden rounded-2xl border border-slate-200 bg-[#f8fffe]"
                                  >
                                    <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                                      <img
                                        src={imageUrl}
                                        alt={`Request upload ${index + 1}`}
                                        className="h-full w-full object-cover"
                                      />
                                    </div>
                                    <div className="p-3">
                                      <button
                                        type="button"
                                        onClick={() => handleRemoveChangeRequestImage(imageUrl)}
                                        className="text-xs font-semibold text-red-600 hover:text-red-700"
                                      >
                                        Remove Image
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="mt-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
                            Select `Images` above if you want to upload reference images for the
                            requested change.
                          </div>
                        )}
                        <div className="mt-3 flex gap-3">
                          <Button
                            type="button"
                            onClick={handleSubmitChangeRequest}
                            disabled={isRequestingChange || isUploadingChangeImages}
                            className="rounded-2xl bg-[#0d9488] px-5 py-2 text-white hover:bg-[#0f766e]"
                          >
                            {isRequestingChange ? 'Sending...' : 'Send Request'}
                          </Button>
                          <Button
                            type="button"
                            onClick={() => setShowChangeRequestForm(false)}
                            className="rounded-2xl border border-slate-300 bg-white px-5 py-2 text-slate-700 hover:bg-slate-50"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            </div>
            <div className="grid gap-5 p-5 lg:p-8 lg:grid-cols-3">
              {/* Left Column - Main Details (Span 2 on large screens) */}
              <div className="lg:col-span-2 space-y-6">
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-[#0d9488] rounded-full" />
                    Description
                  </h2>
                  <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {event.description}
                  </p>
                </section>

                {event.pricingType === 'Paid' && (
                  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-1.5 h-6 bg-[#0d9488] rounded-full" />
                      Ticketing & Offers
                    </h2>
                    <div className="mt-5 space-y-5">
                      {/* `ticketTiers` is the source of truth once a host uses the tier editor —
                          `groupingOffers` is always [] at that point (CreateEvent.jsx), so it must
                          be checked first or every tiered event falls through to "No grouping
                          offers added." even though it has real tiers/offers. */}
                      {event.ticketTiers?.length > 0 && event.visibility !== 'invite_only' ? (
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                            Ticket categories
                          </p>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {event.ticketTiers.map((tier) => {
                              const tierOffers = (
                                Array.isArray(tier.groupingOffers) ? tier.groupingOffers : []
                              )
                                .slice()
                                .sort((a, b) => Number(a.people || 0) - Number(b.people || 0));

                              return (
                                <div
                                  key={tier._id || tier.categoryName}
                                  className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition-hover hover:border-[#0d9488]/20"
                                >
                                  <div className="flex items-center justify-between">
                                    <span className="font-bold text-slate-900">
                                      {tier.categoryName}
                                    </span>
                                    <span className="text-[#0d9488] font-bold">
                                      {formatCurrency(tier.price)}
                                    </span>
                                  </div>
                                  {(tier.description || tier.perks?.length > 0) && (
                                    <div className="mt-2">
                                      <TierPerksList
                                        description={tier.description}
                                        perks={tier.perks}
                                      />
                                    </div>
                                  )}
                                  {tierOffers.length > 0 && (
                                    <ul className="mt-2 space-y-0.5">
                                      {tierOffers.map((offer, offerIndex) => (
                                        <li
                                          key={`${tier._id || tier.categoryName}-offer-${offerIndex}`}
                                          className="text-xs font-medium text-[#0d9488]"
                                        >
                                          {offer.people}+ people: {formatCurrency(offer.price)}
                                          /seat
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : event.groupingOffers?.length && event.visibility !== 'invite_only' ? (
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                            Grouping offers
                          </p>
                          <div className="grid gap-3 sm:grid-cols-2">
                            {event.groupingOffers.map((offer) => (
                              <div
                                key={offer.id || `${offer.people}-${offer.price}`}
                                className="rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition-hover hover:border-[#0d9488]/20"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-slate-900">
                                    {offer.people} Seats
                                  </span>
                                  <span className="text-[#0d9488] font-bold">
                                    {formatCurrency(offer.price)}{' '}
                                    <span className="text-[10px] text-slate-600">/pp</span>
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500 italic">No grouping offers added.</p>
                      )}

                      {visibleCoupons.length ? (
                        <div className="border-t border-slate-50 pt-5">
                          <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
                            Available coupons
                          </p>
                          <div className="grid gap-3">
                            {visibleCoupons.map((coupon) => {
                              const expiryDateTime = getCouponExpiryDateTime(coupon);
                              const isExpired = Boolean(
                                expiryDateTime && new Date(expiryDateTime) < new Date(),
                              );

                              return (
                                <div
                                  key={coupon.id || coupon.code}
                                  className={`group rounded-xl border transition-all ${!coupon.isActive || isExpired ? 'opacity-60 border-slate-100 bg-slate-50' : 'border-slate-100 bg-white hover:border-[#0d9488]/30 hover:shadow-md'} p-4`}
                                >
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <div className="rounded-lg bg-[#f0fdfa] px-3 py-1 font-mono text-sm font-bold text-[#0d9488]">
                                        {coupon.code}
                                      </div>
                                      <div className="flex gap-1">
                                        {isExpired && (
                                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-500">
                                            Expired
                                          </span>
                                        )}
                                        {!coupon.isActive && (
                                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                                            Inactive
                                          </span>
                                        )}
                                        {coupon.isHidden && (
                                          <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-600">
                                            Hidden
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                    <p className="text-sm font-bold text-slate-900">
                                      {getCouponDiscountLabel(coupon)}
                                    </p>
                                  </div>

                                  {canViewFullCouponDetails ? (
                                    <div className="mt-4 grid grid-cols-2 gap-y-3 border-t border-slate-50 pt-3 text-[11px]">
                                      <div>
                                        <p className="font-bold uppercase tracking-wider text-slate-600">
                                          Expiry
                                        </p>
                                        <p className="mt-0.5 font-semibold text-slate-600">
                                          {getCouponExpiryDateTime(coupon)
                                            ? formatCouponExpiryDate(
                                                getCouponExpiryDateTime(coupon),
                                              )
                                            : 'No expiry'}
                                        </p>
                                      </div>
                                      <div>
                                        <p className="font-bold uppercase tracking-wider text-slate-600">
                                          Max Uses
                                        </p>
                                        <p className="mt-0.5 font-semibold text-slate-600">
                                          {coupon.maxTotalUses ?? 'Unlimited'}
                                        </p>
                                      </div>
                                    </div>
                                  ) : getCouponExpiryDateTime(coupon) ? (
                                    <p className="mt-2 text-sm text-slate-500">
                                      Valid until{' '}
                                      {formatCouponExpiryDate(getCouponExpiryDateTime(coupon))}
                                    </p>
                                  ) : (
                                    <p className="mt-2 text-sm text-slate-500">No expiry</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </section>
                )}

                {eventImages.length > 1 && (
                  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-1.5 h-6 bg-[#0d9488] rounded-full" />
                      Event Gallery
                    </h2>
                    <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {eventImages.map((imageUrl, index) => (
                        <button
                          key={`${event._id}-gallery-${index + 1}`}
                          type="button"
                          onClick={() => setSelectedImage(imageUrl)}
                          className="group relative aspect-video overflow-hidden rounded-xl border border-slate-100 bg-slate-50"
                        >
                          <img
                            src={imageUrl}
                            alt={`${event.title} gallery ${index + 1}`}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10" />
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-[#0d9488] rounded-full" />
                    FAQ
                  </h2>
                  {participantFaq.length ? (
                    <div className="mt-4 space-y-4">
                      {participantFaq.slice(0, visibleFaqCount).map((item, index) => (
                        <div
                          key={`${event._id || 'faq'}-${index + 1}`}
                          className="rounded-xl border border-slate-50 bg-slate-50/30 p-4"
                        >
                          <p className="text-xs font-bold text-[#0d9488] uppercase tracking-wider mb-1">
                            Q{index + 1}
                          </p>
                          <p className="text-sm font-bold text-slate-900 mb-3">{item.question}</p>
                          <div className="h-px bg-slate-100 mb-3" />
                          <p className="text-xs leading-relaxed text-slate-600">{item.answer}</p>
                        </div>
                      ))}
                      {participantFaq.length > INITIAL_FAQ_VISIBLE_COUNT && (
                        <button
                          type="button"
                          onClick={() =>
                            setVisibleFaqCount((prev) =>
                              prev >= participantFaq.length
                                ? INITIAL_FAQ_VISIBLE_COUNT
                                : participantFaq.length,
                            )
                          }
                          className="w-full rounded-xl border border-slate-200 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-600 hover:bg-slate-50 hover:text-slate-600 transition-colors"
                        >
                          {visibleFaqCount >= participantFaq.length
                            ? 'Show Less'
                            : `+ ${participantFaq.length - visibleFaqCount} More Questions`}
                        </button>
                      )}
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-slate-500 italic">No FAQ added yet.</p>
                  )}
                </section>

                {(isHostedView || isAdminView) && (
                  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-5">
                      <div className="w-1.5 h-6 bg-[#0d9488] rounded-full" />
                      Admin Actions
                    </h2>
                    <div className="space-y-6">
                      {/* Attendees List Section */}
                      <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                        <button
                          onClick={() => setShowAttendees(!showAttendees)}
                          className="flex w-full items-center justify-between text-sm font-bold text-slate-800"
                        >
                          <div className="flex items-center gap-2">
                            <Icon name="User" className="h-4 w-4 text-[#0d9488]" />
                            Registered Attendees ({event.attendees?.length || 0})
                          </div>
                          <Icon
                            name={showAttendees ? 'ChevronUp' : 'ChevronDown'}
                            className="h-4 w-4 text-slate-500"
                          />
                        </button>

                        {showAttendees && (
                          <div className="mt-4 max-h-[300px] overflow-y-auto rounded-lg border border-slate-200 bg-white">
                            {event.attendees?.length > 0 ? (
                              <table className="w-full text-left text-xs">
                                <thead className="sticky top-0 bg-slate-50 text-slate-500">
                                  <tr>
                                    <th className="px-4 py-3 font-semibold">Attendee</th>
                                    <th className="px-4 py-3 font-semibold">Status</th>
                                    <th className="px-4 py-3 font-semibold text-right">Payment</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {event.attendees.map((attendee) => (
                                    <tr
                                      key={attendee._id}
                                      className="hover:bg-slate-50/50 transition-colors"
                                    >
                                      <td className="px-4 py-3">
                                        <p className="font-semibold text-slate-800">
                                          {attendee.userId?.name || 'Unknown User'}
                                        </p>
                                        <p className="text-[10px] text-slate-500">
                                          {attendee.userId?.email || '-'}
                                        </p>
                                      </td>
                                      <td className="px-4 py-3">
                                        <div className="flex flex-col gap-1">
                                          <span
                                            className={`inline-flex w-max rounded-full px-2 py-0.5 text-[10px] font-bold ${attendee.joinedStatus === 'Confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}
                                          >
                                            {attendee.joinedStatus}
                                          </span>
                                          {attendee.checkedIn && (
                                            <span className="inline-flex w-max rounded-full bg-[#0d9488]/10 px-2 py-0.5 text-[10px] font-bold text-[#0d9488]">
                                              Checked In
                                            </span>
                                          )}
                                        </div>
                                      </td>
                                      <td className="px-4 py-3 text-right">
                                        <p className="font-semibold text-slate-800">
                                          {attendee.totalAmount > 0
                                            ? formatCurrency(attendee.totalAmount)
                                            : 'Free'}
                                        </p>
                                        <p className="text-[10px] text-slate-500">
                                          {attendee.paymentStatus}
                                        </p>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <div className="p-6 text-center text-sm text-slate-500 italic">
                                No attendees registered yet.
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Export Section */}
                      <div className="space-y-3 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Icon name="Download" className="h-4 w-4 text-[#0d9488]" />
                          <h3 className="text-sm font-bold text-slate-800">Export Registrations</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mb-3">
                          <div>
                            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              From Date
                            </label>
                            <input
                              type="date"
                              value={exportStartDate}
                              onChange={(e) => setExportStartDate(e.target.value)}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#0d9488]"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              To Date
                            </label>
                            <input
                              type="date"
                              value={exportEndDate}
                              onChange={(e) => setExportEndDate(e.target.value)}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#0d9488]"
                            />
                          </div>
                        </div>
                        <Button
                          onClick={handleExportRegistrations}
                          disabled={isExporting}
                          className="w-full rounded-lg bg-white !text-[#0d9488] border border-[#0d9488] text-xs font-bold uppercase tracking-widest py-2.5 transition-colors hover:bg-[#0d9488]/5"
                        >
                          {isExporting ? 'Exporting...' : 'Download CSV'}
                        </Button>
                      </div>

                      {/* Invite Management Section */}
                      {event.visibility === 'invite_only' && (
                        <div className="space-y-4 rounded-xl border border-[#0d9488]/20 bg-[#f0fdfa]/50 p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Icon name="Mail" className="h-4 w-4 text-[#0d9488]" />
                              <h3 className="text-sm font-bold text-[#0f766e]">
                                Invite Management
                              </h3>
                            </div>
                            <span className="rounded-full bg-[#0d9488] px-2.5 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider">
                              Invite Only Event
                            </span>
                          </div>

                          <div className="space-y-3">
                            <div>
                              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                Send New Invites
                              </label>
                              <textarea
                                value={inviteEmailsText}
                                onChange={(e) => setInviteEmailsText(e.target.value)}
                                placeholder="Enter email addresses (separated by commas or new lines)"
                                className="w-full min-h-[80px] rounded-lg border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#0d9488]"
                              />
                            </div>
                            <Button
                              onClick={handleSendInvites}
                              disabled={isSendingInvites || !inviteEmailsText.trim()}
                              className="w-full rounded-lg bg-[#0d9488] text-white text-xs font-bold uppercase tracking-widest py-2.5 transition-colors hover:bg-[#0f766e] disabled:opacity-50"
                            >
                              {isSendingInvites ? 'Sending...' : 'Send Invitations'}
                            </Button>
                          </div>

                          {invitesResponse?.data?.filter((i) => i.status === 'requested').length >
                            0 && (
                            <div className="mt-4 pt-4 border-t border-[#0d9488]/10">
                              <h4 className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                Invite Requests (
                                {
                                  invitesResponse.data.filter((i) => i.status === 'requested')
                                    .length
                                }
                                )
                              </h4>
                              <div className="max-h-[250px] overflow-y-auto space-y-2">
                                {invitesResponse.data
                                  .filter((i) => i.status === 'requested')
                                  .map((invite) => (
                                    <div
                                      key={invite._id}
                                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-white p-2.5 shadow-sm"
                                    >
                                      <div className="min-w-0 flex-1 mr-3">
                                        <p className="truncate text-xs font-semibold text-slate-800">
                                          {invite.email}
                                        </p>
                                        {invite.userNote && (
                                          <p className="text-[10px] text-slate-500 italic mt-0.5 break-all">
                                            "{invite.userNote}"
                                          </p>
                                        )}
                                        <div className="mt-0.5 flex gap-2">
                                          <span className="inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700">
                                            Requested
                                          </span>
                                        </div>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <button
                                          onClick={() =>
                                            sendEventInvites({
                                              eventId: event._id,
                                              emails: [invite.email],
                                            })
                                              .unwrap()
                                              .then(() => {
                                                toastService.success('Invite approved and sent!');
                                                refetchInvites();
                                              })
                                              .catch((err) =>
                                                toastService.error(
                                                  err?.data?.message || 'Failed to approve invite',
                                                ),
                                              )
                                          }
                                          disabled={isSendingInvites}
                                          className="shrink-0 flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors disabled:opacity-50"
                                          title="Accept Request"
                                        >
                                          <Icon name="Checkmark" className="h-3.5 w-3.5" />
                                          Accept
                                        </button>
                                        <button
                                          onClick={() => setRejectInviteModalId(invite._id)}
                                          className="shrink-0 flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-white bg-red-500 hover:bg-red-600 transition-colors"
                                          title="Reject Request"
                                        >
                                          <Icon name="Close" className="h-3.5 w-3.5" />
                                          Reject
                                        </button>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}

                          {invitesResponse?.data?.filter((i) => i.status !== 'requested').length >
                            0 && (
                            <div className="mt-4 pt-4 border-t border-[#0d9488]/10">
                              <h4 className="mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                Sent Invitations (
                                {
                                  invitesResponse.data.filter((i) => i.status !== 'requested')
                                    .length
                                }
                                )
                              </h4>
                              <div className="max-h-[250px] overflow-y-auto space-y-2">
                                {invitesResponse.data
                                  .filter((i) => i.status !== 'requested')
                                  .map((invite) => (
                                    <div
                                      key={invite._id}
                                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-white p-2.5 shadow-sm"
                                    >
                                      <div className="min-w-0 flex-1 mr-3">
                                        <p className="truncate text-xs font-semibold text-slate-800">
                                          {invite.email}
                                        </p>
                                        {invite.adminNote && (
                                          <p className="text-[10px] text-slate-500 italic mt-0.5">
                                            Note: {invite.adminNote}
                                          </p>
                                        )}
                                        <div className="mt-0.5 flex gap-2">
                                          <span
                                            className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider
                                          ${
                                            invite.status === 'accepted'
                                              ? 'bg-emerald-100 text-emerald-700'
                                              : invite.status === 'pending'
                                                ? 'bg-amber-100 text-amber-700'
                                                : invite.status === 'revoked'
                                                  ? 'bg-slate-100 text-slate-600'
                                                  : 'bg-red-100 text-red-700'
                                          }`}
                                          >
                                            {invite.status}
                                          </span>
                                        </div>
                                      </div>
                                      {(invite.status === 'pending' ||
                                        invite.status === 'accepted') && (
                                        <button
                                          onClick={() => handleRevokeInvite(invite._id)}
                                          className="shrink-0 rounded p-1.5 text-slate-600 hover:bg-red-50 hover:text-red-500 transition-colors"
                                          title="Revoke Invite"
                                        >
                                          <Icon name="Close" className="h-3 w-3" />
                                        </button>
                                      )}
                                    </div>
                                  ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      {event.allowBroadcast && !isPastEvent && (
                        <Button
                          onClick={handleBroadcastEvent}
                          disabled={isBroadcasting}
                          className="w-full rounded-xl bg-slate-900 text-white text-sm font-bold uppercase tracking-widest py-3 flex items-center justify-center gap-2 transition-colors hover:bg-slate-800"
                        >
                          <Icon name="Megaphone" className="w-4 h-4" />
                          {isBroadcasting ? 'Broadcasting...' : 'Broadcast to Past Attendees'}
                        </Button>
                      )}
                    </div>
                  </section>
                )}
              </div>

              {/* Right Column - Rules, FAQ, and Info (Span 1) */}
              <div className="space-y-6">
                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-5">
                    <div className="w-1.5 h-6 bg-[#0d9488] rounded-full" />
                    Information
                  </h2>
                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex justify-between items-center rounded-xl bg-slate-50/50 p-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Status
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase ${statusClasses[event.status] || 'bg-slate-200 text-slate-700'}`}
                      >
                        {event.status || 'Pending'}
                      </span>
                    </div>
                    <div className="space-y-3 px-1">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Pricing Type
                        </p>
                        <p className="text-sm font-semibold text-slate-700">{event.pricingType}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                          Full Address
                        </p>
                        <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                          {event.location?.fullAddress || event.venueAddress || '-'}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            City
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {event.location?.city || '-'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            State
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {event.location?.state || '-'}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Postal Code
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {event.location?.postalCode || '-'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
                            Location
                          </p>
                          <p className="text-sm font-semibold text-slate-700">
                            {event.location?.search || '-'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-[#0d9488] rounded-full" />
                    Rules
                  </h2>
                  <div className="mt-4 p-4 rounded-xl bg-amber-50/30 border border-amber-100/50">
                    <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600 italic">
                      {event.rules || 'No specific rules provided for this event.'}
                    </p>
                  </div>
                </section>

                {((event.highlights && event.highlights.length > 0) ||
                  ((isHostedView || isAdminView) && getEventDateStatus(event) === 'past')) && (
                  <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-5">
                      <div className="w-1.5 h-6 bg-[#0d9488] rounded-full" />
                      Highlights
                    </h2>

                    {event.highlights && event.highlights.length > 0 && (
                      <div className="grid grid-cols-2 gap-3 mb-4">
                        {event.highlights.map((imageUrl, index) => (
                          <button
                            key={`highlight-${index}`}
                            type="button"
                            onClick={() => setSelectedImage(imageUrl)}
                            className="group relative aspect-square overflow-hidden rounded-xl border border-slate-100"
                          >
                            <img
                              src={imageUrl}
                              alt={`${event.title} highlight ${index + 1}`}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    {(isHostedView || isAdminView) && getEventDateStatus(event) === 'past' && (
                      <div
                        className={`mt-4 ${event.highlights?.length ? 'border-t border-slate-50 pt-4' : ''}`}
                      >
                        <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-slate-100 border-dashed rounded-xl cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-colors">
                          <div className="flex flex-col items-center justify-center">
                            <Icon name="Plus" className="w-5 h-5 text-slate-300 mb-1" />
                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-wider">
                              Add Highlights
                            </p>
                          </div>
                          <input
                            type="file"
                            className="hidden"
                            multiple
                            accept="image/*"
                            onChange={handleHighlightFilesSelect}
                          />
                        </label>

                        {highlightFiles.length > 0 && (
                          <div className="mt-4 space-y-3">
                            <div className="grid grid-cols-4 gap-2">
                              {highlightFiles.map((file, index) => (
                                <div
                                  key={index}
                                  className="relative group rounded-lg overflow-hidden aspect-square border border-slate-100"
                                >
                                  <img
                                    src={file.preview}
                                    alt="Preview"
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveHighlightFile(index)}
                                    className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Icon name="Cross" className="w-4 h-4 text-white" />
                                  </button>
                                </div>
                              ))}
                            </div>

                            <Button
                              onClick={handleUploadHighlights}
                              disabled={isAddingHighlights || isUploadingChangeImages}
                              className="w-full rounded-xl bg-[#0d9488] text-white text-[10px] font-bold uppercase tracking-widest py-2"
                            >
                              {isAddingHighlights ? 'Saving...' : 'Save Photos'}
                            </Button>
                          </div>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Reject Invite Request Modal */}
        {rejectInviteModalId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-red-600">Reject Invite Request</h3>
                <p className="text-sm text-slate-500 mt-1">
                  You are about to reject this invite request. You can optionally provide a reason.
                </p>
              </div>
              <div className="mb-6">
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Rejection Reason (Optional)
                </label>
                <textarea
                  value={inviteAdminNote}
                  onChange={(e) => setInviteAdminNote(e.target.value)}
                  placeholder="E.g. Event is at full capacity..."
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500 min-h-[100px] resize-y transition-all"
                  maxLength={500}
                />
                <div className="text-right mt-1 text-xs text-slate-600">
                  {inviteAdminNote.length}/500
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setRejectInviteModalId(null);
                    setInviteAdminNote('');
                  }}
                  className="rounded-xl px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRejectInviteRequestSubmit}
                  disabled={isRejectingInvite}
                  className="rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isRejectingInvite ? 'Rejecting...' : 'Reject Request'}
                </button>
              </div>
            </div>
          </div>
        )}

        <EventAuthModal
          open={authModal.open}
          action={authModal.action}
          eventTitle={authModal.eventTitle}
          eventId={event?._id}
          onClose={() => setAuthModal({ open: false, action: '', eventTitle: '' })}
          onVerified={handleAuthVerified}
        />
      </div>
    </div>
  );
};

export default EventDetailPage;
