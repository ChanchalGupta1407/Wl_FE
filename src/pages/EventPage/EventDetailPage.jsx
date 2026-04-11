import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Button } from '../../features/BookingOverview/ui/button';
import Icon from '../../components/Icon/Icon';
import DashboardHeader from '../../components/DashboardHeader';
import toastService from '../../utils/toastService';
import { useUploadFileMutation } from '../../store/services/api';
import EventAuthModal from './EventAuthModal';
import {
  formatCategoryLabel,
  formatCurrency,
  formatDate,
  formatTimeRange,
  getEventDateStatus,
  getEventSchedule,
} from './eventPageUtils';
import {
  useGetAdminEventByIdQuery,
  useGetEventByIdQuery,
  useRequestEventChangeMutation,
} from '../../store/services/eventApi';
import { useGetCurrentUserDetailsQuery } from '../../store/services/userApi';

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

const parseParticipantFaq = (rawFaq = '') => {
  const content = String(rawFaq || '').trim();
  if (!content) return [];

  const blocks = content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  const parsedBlocks = blocks
    .map((block) => {
      const lines = block
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      if (!lines.length) return null;

      const questionLine = lines.find((line) => /^q(uestion)?\s*:/i.test(line));
      const answerLines = lines.filter((line) => /^a(nswer)?\s*:/i.test(line));

      if (questionLine || answerLines.length) {
        const question = (questionLine || lines[0]).replace(/^q(uestion)?\s*:/i, '').trim();
        const answer = answerLines
          .map((line) => line.replace(/^a(nswer)?\s*:/i, '').trim())
          .join('\n')
          .trim();

        return question && answer ? { question, answer } : null;
      }

      if (lines.length >= 2) {
        return {
          question: lines[0],
          answer: lines.slice(1).join('\n'),
        };
      }

      return null;
    })
    .filter(Boolean);

  if (parsedBlocks.length) {
    return parsedBlocks;
  }

  const lines = content
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const alternatingPairs = [];
  for (let index = 0; index < lines.length; index += 2) {
    const question = lines[index];
    const answer = lines[index + 1];

    if (question && answer) {
      alternatingPairs.push({ question, answer });
    }
  }

  if (alternatingPairs.length) {
    return alternatingPairs;
  }

  const inlinePairs = content
    .split(/\?\s+/)
    .map((item) => item.trim())
    .filter(Boolean);

  if (inlinePairs.length >= 2) {
    return inlinePairs
      .map((item, index, source) => {
        if (index % 2 !== 0) return null;
        const question = `${item}?`;
        const answer = source[index + 1];
        return answer ? { question, answer } : null;
      })
      .filter(Boolean);
  }

  return [];
};

const formatCouponExpiryDate = (value) => {
  if (!value) return '-';
  return formatDate(value);
};

const CHANGE_REQUEST_SECTION_OPTIONS = [
  'Title',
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
const MAX_EVENT_IMAGE_SIZE_BYTES = 1 * 1024 * 1024;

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

  const { data: fetchedEventResponse, isLoading: isFetchedEventLoading } = useGetEventByIdQuery(
    resolvedEventId,
    {
      skip: !resolvedEventId || isAdminView,
    },
  );

  const { data: fetchedAdminEventResponse, isLoading: isFetchedAdminEventLoading } =
    useGetAdminEventByIdQuery(resolvedEventId, {
      skip: !resolvedEventId || !isAdminView,
    });

  const { data: professionalProfileResponse } = useGetCurrentUserDetailsQuery(undefined, {
    skip: !isAuthenticated || currentUserRole !== 'professional',
  });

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
  const [changeRequestForm, setChangeRequestForm] = useState({
    sections: '',
    details: '',
    images: [],
  });
  const [requestEventChange, { isLoading: isRequestingChange }] = useRequestEventChangeMutation();
  const [uploadFile, { isLoading: isUploadingChangeImages }] = useUploadFileMutation();
  const isImageChangeSelected = String(changeRequestForm.sections || '')
    .toLowerCase()
    .includes('image');

  const event = useMemo(() => {
    if (fetchedAdminEventResponse?.data) return fetchedAdminEventResponse.data;
    if (fetchedEventResponse?.data) return fetchedEventResponse.data;
    if (stateSelectedEvent) return stateSelectedEvent;
    return null;
  }, [fetchedAdminEventResponse, fetchedEventResponse, stateSelectedEvent]);
  const schedule = useMemo(() => getEventSchedule(event || {}), [event]);
  const participantFaq = useMemo(
    () => parseParticipantFaq(event?.questionnaire),
    [event?.questionnaire],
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

  const userId = currentUser?.id || currentUser?._id;
  const attendeeRecord = (event.attendees || []).find(
    (attendee) => String(attendee.userId) === String(userId),
  );
  const hasReservedEvent = Boolean(attendeeRecord);
  const isEventCreator = String(event.hostId || '') === String(userId || '');
  const isHostedView =
    eventType === 'hosted' || (!isAdminView && role !== 'public' && isEventCreator);
  const isJoinedView =
    !isHostedView &&
    (eventType === 'joined' || attendeeRecord?.joinedStatus === 'Confirmed');
  const isProfessionalUser = currentUserRole === 'professional';
  const canAccessRegistrationFlow = !isAuthenticated || isProfessionalUser;
  const shouldShowRegistrationCta = !isAdminView && !isHostedView && canAccessRegistrationFlow;
  const isPastEvent = getEventDateStatus(event) === 'past';
  const isFull = Number(event.remainingSeats || 0) <= 0;
  const eventStatus = isJoinedView
    ? attendeeRecord?.joinedStatus || 'Confirmed'
    : event.status || 'Approved';
  const canEditEvent = isAdminView
    ? isAdminEventEditable(event)
    : isEditableHostedEvent(event) && isHostedView;
  const canViewFullCouponDetails = isAdminView || isHostedView || isEventCreator;
  const canRequestChange =
    isHostedView && String(event.status || '').trim().toLowerCase() === 'approved' && !isPastEvent;
  const hasPendingChangeRequest = event.changeRequest?.status === 'pending';
  const hasVisibleChangeRequest =
    event.changeRequest?.status === 'pending' || event.changeRequest?.status === 'completed';
  const professionalProfile = professionalProfileResponse?.data?.user;
  const isProfessionalProfileComplete =
    currentUserRole !== 'professional' ||
    professionalProfile?.profileComplete === true ||
    currentUser?.profileComplete === true ||
    Boolean(currentUser?.name && currentUser?.email && currentUser?.contact_no);
  const primaryCtaLabel = hasReservedEvent
    ? 'Reserved'
    : isAuthenticated && currentUserRole === 'professional' && isProfessionalProfileComplete
      ? 'Join Now'
      : 'Register / Book';

  const handleRegister = () => {
    if (!isAuthenticated) {
      setAuthModal({ open: true, action: 'join', eventTitle: event.title });
      return;
    }

    if (!isProfessionalUser) {
      toastService.error('Only working professionals can join events.');
      return;
    }

    if (!isProfessionalProfileComplete) {
      navigate('/booking/profile', {
        state: { from: `/events/${event._id}` },
      });
      return;
    }

    navigate(`${rolePaths.booking}?eventId=${event._id}`, {
      state: {
        eventId: event._id,
      },
    });
  };

  const handleAuthVerified = (authResponse) => {
    const isProfileComplete =
      authResponse?.data?.user?.profileComplete ?? authResponse?.user?.profileComplete;

    if (isProfileComplete === false) {
      navigate('/booking/profile', {
        state: { from: `/events/${event._id}` },
      });
      return;
    }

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
    const historyIndex = window.history?.state?.idx;

    if (typeof historyIndex === 'number' && historyIndex > 0) {
      navigate(-1);
      return;
    }

    if (role === 'professional') {
      navigate(fallbackBackPath, {
        replace: true,
        state: {
          activeTab:
            location.state?.activeTab || (eventType === 'joined' ? 'joined' : 'hosted'),
          hostedFilter: location.state?.hostedFilter,
          joinedFilter: location.state?.joinedFilter,
        },
      });
      return;
    }

    navigate(fallbackBackPath, { replace: true });
  };

  const handleSubmitChangeRequest = async () => {
    if (!String(changeRequestForm.sections || '').trim()) {
      toastService.error('Please select or enter which section you want to change.');
      return;
    }

    if (!String(changeRequestForm.details || '').trim()) {
      toastService.error('Please describe what you want to change.');
      return;
    }

    try {
      await requestEventChange({
        eventId: event._id,
        sections: changeRequestForm.sections,
        details: changeRequestForm.details,
        images: changeRequestForm.images,
      }).unwrap();

      toastService.success('Change request sent to admin successfully.');
      setShowChangeRequestForm(false);
      setChangeRequestForm({ sections: '', details: '', images: [] });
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
              className="rounded-2xl border border-[#0d9488]/20 bg-white px-5 py-2 text-[#0d9488] shadow-sm hover:bg-[#f0fdfa]"
            >
              ← Back
            </Button>
          </div>

          <section className="overflow-hidden rounded-[30px] border border-slate-200 bg-white shadow-[0_24px_70px_rgba(15,23,42,0.08)]">
            <div className="grid gap-0 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="relative h-[320px] overflow-hidden sm:h-[380px] lg:h-[520px]">
                <img
                  src={selectedImage || event.image}
                  alt={event.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-900">
                      {formatCategoryLabel(event.category)}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusClasses[eventStatus] || 'bg-white/90 text-slate-900'
                      }`}
                    >
                      {eventStatus}
                    </span>
                  </div>
                  <h1 className="max-w-3xl text-xl font-bold md:text-4xl">{event.title}</h1>
                  <p className="mt-3 max-w-2xl text-sm text-white/85 md:text-base">
                    {event.tagline}
                  </p>
                </div>
                {eventImages.length > 1 && (
                  <div className="absolute inset-x-0 top-0 flex gap-2 overflow-x-auto p-4">
                    {eventImages.map((imageUrl, index) => (
                      <button
                        key={`${event._id}-image-${index + 1}`}
                        type="button"
                        onClick={() => setSelectedImage(imageUrl)}
                        className={`h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${
                          selectedImage === imageUrl
                            ? 'border-white shadow-lg'
                            : 'border-white/30 opacity-85'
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

              <aside className="bg-[#f8fffe] p-6">
                <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Seats</p>
                      <p className="mt-1 md:text-2xl text-xl font-bold text-slate-900">
                        {event.remainingSeats}/{event.capacity}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Price</p>
                      <p className="mt-1 md:text-2xl text-xl font-bold text-slate-900">
                        {event.pricingType === 'Free' ? 'Free' : formatCurrency(event.price)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 space-y-3 text-sm text-slate-600">
                    <div className="flex items-center gap-3">
                      <Icon name="CalenderIcon" className="h-7 w-7 text-[#0d9488]" />
                      <span>{formatDate(schedule.date)}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Icon name="Clock" className="h-7 w-7 text-[#0d9488]" />
                      <span>{formatTimeRange(schedule.startTime, schedule.endTime)}</span>
                    </div>
                    <div className="flex items-center gap-3 relative bottom-2">
                      <Icon name="MapPin" className="h-12 w-12 text-[#0d9488] relative right-2" />
                      <span className="relative -left-[18px]">{event.venueName}</span>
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
                            <p className="font-semibold text-slate-900">Requested change</p>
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
                          <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                            Section
                          </p>
                          <p className="mt-1 text-sm font-medium text-slate-700">
                            {event.changeRequest?.sections?.trim() || 'Not specified'}
                          </p>
                          <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                            Details
                          </p>
                          <p className="mt-1 whitespace-pre-line text-sm text-slate-700">
                            {event.changeRequest?.details?.trim() || 'No details shared yet.'}
                          </p>
                          {Array.isArray(event.changeRequest?.images) &&
                            event.changeRequest.images.length > 0 && (
                              <>
                                <p className="mt-3 text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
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
                        className="w-full rounded-2xl border border-[#0d9488] bg-white px-6 py-3 text-[#0d9488] hover:bg-[#f0fdfa]"
                      >
                        Edit Event
                      </Button>
                    )}

                    {canRequestChange && (
                      <Button
                        type="button"
                        onClick={() => setShowChangeRequestForm((prev) => !prev)}
                        className="w-full rounded-2xl border border-[#0d9488] bg-white px-6 py-3 text-[#0d9488] hover:bg-[#f0fdfa]"
                      >
                        {hasPendingChangeRequest ? 'View Request Change' : 'Request Change'}
                      </Button>
                    )}

                    {shouldShowRegistrationCta && (
                      <Button
                        type="button"
                        onClick={handleRegister}
                        disabled={hasReservedEvent || isFull || isPastEvent}
                        className={`w-full rounded-2xl px-6 py-3 text-white ${
                          hasReservedEvent || isFull || isPastEvent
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

                    {isAuthenticated && !isProfessionalUser && !isAdminView && !isHostedView && (
                      <p className="text-center text-xs font-medium text-black">
                        Only working professionals can join events from this page.
                      </p>
                    )}

                    {showChangeRequestForm && canRequestChange && (
                      <div className="rounded-3xl border border-[#0d9488]/15 bg-gradient-to-br from-[#f8fffe] to-white p-5 shadow-sm">
                        <p className="text-sm font-semibold text-slate-900">Request Event Change</p>
                        <p className="mt-1 text-xs leading-6 text-slate-500">
                          Choose the part you want to update, including images, then tell admin
                          exactly what should be changed.
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2">
                          {CHANGE_REQUEST_SECTION_OPTIONS.map((section) => {
                            const isSelected = String(changeRequestForm.sections || '')
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                              .includes(section);
                            return (
                              <button
                                key={section}
                                type="button"
                                onClick={() =>
                                  setChangeRequestForm((prev) => {
                                    const currentSections = String(prev.sections || '')
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean);
                                    if (currentSections.includes(section)) {
                                      // Toggle off
                                      return {
                                        ...prev,
                                        sections: currentSections.filter((s) => s !== section).join(', '),
                                      };
                                    } else {
                                      // Toggle on
                                      return {
                                        ...prev,
                                        sections: [...currentSections, section].join(', '),
                                      };
                                    }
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
                        <input
                          type="text"
                          value={changeRequestForm.sections}
                          onChange={(e) =>
                            setChangeRequestForm((prev) => ({
                              ...prev,
                              sections: e.target.value,
                            }))
                          }
                          placeholder="Or type another section / part to update"
                          className="mt-4 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/10"
                        />
                        <textarea
                          value={changeRequestForm.details}
                          onChange={(e) =>
                            setChangeRequestForm((prev) => ({
                              ...prev,
                              details: e.target.value,
                            }))
                          }
                          placeholder="Example: Please replace the cover image and update the date from 18 April to 20 April."
                          rows={4}
                          className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0d9488] focus:ring-4 focus:ring-[#0d9488]/10"
                        />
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

            <div className="grid gap-6 p-6 lg:grid-cols-[1fr_1fr]">
              <div className="space-y-6">
                <section className="rounded-lg border border-slate-200 bg-white p-6">
                  <h2 className="text-xl font-bold text-slate-900">Description</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                    {event.description}
                  </p>
                </section>

                {eventImages.length > 1 && (
                  <section className="rounded-lg border border-slate-200 bg-white p-6">
                    <h2 className="text-xl font-bold text-slate-900">Event Gallery</h2>
                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {eventImages.map((imageUrl, index) => (
                        <button
                          key={`${event._id}-gallery-${index + 1}`}
                          type="button"
                          onClick={() => setSelectedImage(imageUrl)}
                          className="overflow-hidden rounded-2xl border border-slate-200"
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                            <img
                              src={imageUrl}
                              alt={`${event.title} gallery ${index + 1}`}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                <section className="rounded-lg border border-slate-200 bg-white p-6">
                  <h2 className="text-xl font-bold text-slate-900">Event Rules</h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                    {event.rules || 'No rules added yet.'}
                  </p>
                </section>

                <section className="rounded-lg border border-slate-200 bg-white p-6">
                  <h2 className="text-xl font-bold text-slate-900">Participant FAQ</h2>
                  {participantFaq.length ? (
                    <div className="mt-4 space-y-4">
                      {participantFaq.map((item, index) => (
                        <div
                          key={`${event._id || 'faq'}-${index + 1}`}
                          className="rounded-2xl border border-slate-200 bg-[#f8fffe] p-4"
                        >
                          <p className="text-sm font-semibold text-slate-900">Question</p>
                          <p className="mt-1 text-sm leading-7 text-slate-700">{item.question}</p>
                          <p className="mt-4 text-sm font-semibold text-slate-900">Answer</p>
                          <p className="mt-1 whitespace-pre-line text-sm leading-7 text-slate-600">
                            {item.answer}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                      {event.questionnaire || 'No participant FAQ added yet.'}
                    </p>
                  )}
                </section>
              </div>

              <div className="space-y-6">
                <section className="rounded-lg border border-slate-200 bg-white p-6">
                  <h2 className="text-xl font-bold text-slate-900">Event Information</h2>
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-slate-500">Status</p>
                      <p className="mt-1 font-semibold text-slate-900">{event.status || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Host name</p>
                      <p className="mt-1 font-semibold text-slate-900">{event.hostName}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Pricing type</p>
                      <p className="mt-1 font-semibold text-slate-900">{event.pricingType}</p>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-slate-500">Address</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {event.location?.fullAddress || event.venueAddress || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Location</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {event.location?.search || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">City</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {event.location?.city || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">State</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {event.location?.state || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-500">Postal code</p>
                      <p className="mt-1 font-semibold text-slate-900">
                        {event.location?.postalCode || '-'}
                      </p>
                    </div>
                  </div>
                </section>

                {event.pricingType === 'Paid' && (
                  <section className="rounded-lg border border-slate-200 bg-white p-6">
                    <h2 className="text-xl font-bold text-slate-900">Ticketing And Offers</h2>
                    <div className="mt-5 space-y-4">
                      {event.groupingOffers?.length ? (
                        <div>
                          <p className="text-sm font-medium text-slate-500">Grouping offers</p>
                          <div className="mt-3 grid gap-3">
                            {event.groupingOffers.map((offer) => (
                              <div
                                key={offer.id || `${offer.people}-${offer.price}`}
                                className="rounded-2xl border border-slate-200 bg-[#f8fffe] p-4 text-sm"
                              >
                                <span className="font-semibold text-slate-900">
                                  {offer.people} seats
                                </span>
                                <span className="ml-2 text-slate-600">
                                  at {formatCurrency(offer.price)} per person
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-600">No grouping offers added.</p>
                      )}

                      {event.coupons?.length ? (
                        <div>
                          <p className="text-sm font-medium text-slate-500">Available coupons</p>
                          <div className="mt-3 grid gap-3">
                            {event.coupons.map((coupon) => (
                              <div
                                key={coupon.id || coupon.code}
                                className="rounded-2xl border border-slate-200 bg-white px-4 py-4 text-sm"
                              >
                                <p className="font-semibold text-slate-900">{coupon.code}</p>
                                <p className="mt-1 text-slate-600">
                                  {coupon.discountType === 'Percentage'
                                    ? `${coupon.discountValue}% off`
                                    : `${formatCurrency(coupon.discountValue)} off`}
                                </p>
                                {canViewFullCouponDetails ? (
                                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                    <div>
                                      <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                                        Discount Type
                                      </p>
                                      <p className="mt-1 text-slate-700">
                                        {coupon.discountType || '-'}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                                        Expiry Date
                                      </p>
                                      <p className="mt-1 text-slate-700">
                                        {formatCouponExpiryDate(coupon.expiryDate)}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                                        Max Total Uses
                                      </p>
                                      <p className="mt-1 text-slate-700">
                                        {coupon.maxTotalUses ?? '-'}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                                        Max Uses Per User
                                      </p>
                                      <p className="mt-1 text-slate-700">
                                        {coupon.maxUsesPerUser ?? '-'}
                                      </p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-medium uppercase tracking-[0.12em] text-slate-400">
                                        Active
                                      </p>
                                      <p className="mt-1 text-slate-700">
                                        {coupon.isActive ? 'Yes' : 'No'}
                                      </p>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="mt-3 text-xs text-slate-500">
                                    Apply this coupon during booking to check availability.
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm text-slate-600">No coupon codes added.</p>
                      )}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </section>
        </div>

        <EventAuthModal
          open={authModal.open}
          action={authModal.action}
          eventTitle={authModal.eventTitle}
          onClose={() => setAuthModal({ open: false, action: '', eventTitle: '' })}
          onVerified={handleAuthVerified}
        />
      </div>
    </div>
  );
};

export default EventDetailPage;
