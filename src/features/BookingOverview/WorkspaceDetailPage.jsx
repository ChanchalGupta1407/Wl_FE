import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import BookingModal from '../../features/BookingOverview/BookingModal';
import { useGetEntityDataByIdQuery } from '../../store/services/bookingApi';
import toastService from '../../utils/toastService';
import { setRedirectIntent, clearPostLoginBooking } from '@/store/slices/bookingSlice';
import SEO from '../../components/common/SEO';
import Footer from '../../components/Footer';
import Icon from '../../components/Icon/Icon';
import Button from '../../components/common/Button';
import StarRating from '../EntityManager/Feedback/StarRating';
import { formatTo12Hour, checkIsOpenNow } from '../../utils/timeUtils';
import { getEventDateStatus } from '../../pages/EventPage/eventPageUtils';
import { useGetEntityMenuQuery } from '@/store/services/foodOrderApi';
import { openFoodModal } from '@/store/slices/foodOrderSlice';
import { openGatingModal } from '@/store/slices/uiSlice';
import { useGetConfirmedBookingsForEntityQuery, useCallWaiterMutation } from '@/store/services/bookingApi';
import {
  MdRestaurantMenu,
  MdLock,
  MdDashboard,
  MdRoomService,
  MdAccessTime,
  MdGroups,
  MdStarRate,
  MdEvent,
} from 'react-icons/md';
import Loading from '../../components/Loading';
import UpcomingEventsSection from '../../pages/EventPage/UpcomingEventsSection';
import NetworkingTab from '../Community/NetworkingTab';
import WorkspaceDetailSkeleton from '../../components/skeletons/WorkspaceDetailSkeleton';
import {
  useCheckInMutation,
  useCheckOutMutation,
  useGetPeopleAtVenueQuery,
} from '@/store/services/communityApi';
import { getSocket } from '../../utils/socketService';
import { useGetSubscriptionStatusQuery } from '../../store/services/subscriptionApi';
import { useGetEventsQuery } from '../../store/services/eventApi';

const FOOD_TYPE_COLORS = {
  veg: '#22c55e',
  'non-veg': '#ef4444',
  egg: '#f59e0b',
  vegan: '#10b981',
};

const MenuTabContent = ({ entityId, entityName }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const { data: menuData, isLoading } = useGetEntityMenuQuery({ entityId }, { skip: !entityId });
  const { data: confirmedBookingsData } = useGetConfirmedBookingsForEntityQuery(entityId, {
    skip: !entityId || !isAuthenticated,
  });
  const hasConfirmedBooking = confirmedBookingsData?.hasConfirmedBooking || false;

  if (isLoading)
    return (
      <div className="py-8 text-center">
        <Loading />
      </div>
    );

  const categories = menuData?.categories || [];
  if (categories.length === 0) {
    return (
      <Card className="py-6 mt-0 md:mt-10 border-0 shadow-lg bg-white/50 backdrop-blur-xl">
        <CardContent>
          <div className="text-center py-12 text-gray-400">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <MdRestaurantMenu className="text-4xl opacity-50" />
            </div>
            <p className="text-lg font-medium text-gray-600">No menu available for this workspace</p>
            <p className="text-sm mt-1">Please check back later.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const displayedCategories = activeCategory === 'All'
    ? categories
    : categories.filter(c => c.category === activeCategory);

  return (
    <Card className="py-6 mt-0 md:mt-10 border-0 shadow-xl bg-white/60 backdrop-blur-2xl rounded-3xl overflow-hidden">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">Food Menu</CardTitle>
            <p className="text-sm text-gray-500 mt-1">Explore our delicious offerings</p>
          </div>
          {isAuthenticated && hasConfirmedBooking ? (
            <Button
              onClick={() => dispatch(openFoodModal({ entityId, entityName }))}
              className="bg-gradient-to-r from-[#0d9488] to-[#128a6d] hover:from-[#0f766e] hover:to-[#0d9488] text-white px-5 py-2 text-sm font-semibold rounded-xl shadow-lg shadow-[#0d9488]/20 transition-all hover:scale-105"
            >
              🛒 Order Food
            </Button>
          ) : (
            <div className="relative group">
              <Button
                onClick={() => {
                  if (!isAuthenticated) {
                    toastService.info('Please sign in to order food');
                    navigate('/signin');
                  } else {
                    dispatch(openFoodModal({ entityId, entityName }));
                  }
                }}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-5 py-2 text-sm font-semibold rounded-xl cursor-pointer transition-colors"
              >
                📋 Book to Order
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {/* Category Pills */}
        <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide px-6 pt-2">
          <button
            onClick={() => setActiveCategory('All')}
            className={`px-5 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300 ${
              activeCategory === 'All'
                ? 'bg-[#0d9488] text-white shadow-lg shadow-[#0d9488]/30 scale-105'
                : 'bg-white text-gray-600 border border-gray-100 hover:border-[#0d9488]/30 hover:bg-[#0d9488]/5'
            }`}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat.category}
              onClick={() => setActiveCategory(cat.category)}
              className={`px-5 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all duration-300 flex items-center gap-2 ${
                activeCategory === cat.category
                  ? 'bg-[#0d9488] text-white shadow-lg shadow-[#0d9488]/30 scale-105'
                  : 'bg-white text-gray-600 border border-gray-100 hover:border-[#0d9488]/30 hover:bg-[#0d9488]/5'
              }`}
            >
              {cat.category}
              <span className={`px-2 py-0.5 rounded-md text-[10px] ${activeCategory === cat.category ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-500'}`}>
                {cat.items.length}
              </span>
            </button>
          ))}
        </div>

        <div className="space-y-10 px-4 sm:px-6 pb-6">
          {displayedCategories.map((cat) => (
            <div key={cat.category} className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-4 mb-5">
                <h3 className="text-xl font-bold text-gray-800">{cat.category}</h3>
                <div className="h-px bg-gradient-to-r from-gray-200 to-transparent flex-1"></div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                {cat.items?.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-4 p-4 rounded-2xl bg-white/70 backdrop-blur-xl border border-white hover:border-[#0d9488]/30 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_-10px_rgba(13,148,136,0.2)] hover:-translate-y-1 transition-all duration-300 group"
                  >
                    {/* Image Container */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-gray-50 flex-shrink-0 shadow-inner">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <MdRestaurantMenu className="text-3xl text-gray-300 group-hover:text-gray-400 transition-colors" />
                        </div>
                      )}
                      
                      {/* Standard Indian Veg/Non-veg Indicator */}
                      <div className="absolute top-2 left-2 w-4 h-4 rounded-sm bg-white shadow-sm border border-gray-200 flex items-center justify-center">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: FOOD_TYPE_COLORS[item.foodType] || '#22c55e' }}
                        />
                      </div>
                    </div>

                    {/* Content Container */}
                    <div className="flex flex-col flex-1 min-w-0 justify-between py-1">
                      <div>
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h4 className="font-bold text-gray-800 text-base leading-tight group-hover:text-[#0d9488] transition-colors">{item.name}</h4>
                          <span className="font-extrabold text-[#0d9488] whitespace-nowrap text-base">₹{item.price}</span>
                        </div>
                        {item.description && (
                          <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed mt-1">{item.description}</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 mt-3 flex-wrap">
                        {item.isRecommended && (
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200/50 rounded-md shadow-sm">
                            ⭐ Bestseller
                          </span>
                        )}
                        {item.customizations?.length > 0 && (
                          <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-200/50 rounded-md shadow-sm">
                            🛠 Customizable
                          </span>
                        )}
                        {item.preparationTime && (
                          <span className="text-[10px] font-medium text-gray-400 flex items-center gap-1">
                            ⏱ {item.preparationTime} min
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

const WorkspaceDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  const [prefilledData, setPrefilledData] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const isAuthenticated = useSelector((s) => s?.auth?.isAuthenticated);
  const userRole = useSelector((s) => s?.auth?.user?.role?.toLowerCase()?.trim());
  const postLoginBooking = useSelector((s) => s?.booking?.postLoginBooking);

  // ─── Sidebar check-in state ──────────────────────────────────────────────────
  const [checkIn] = useCheckInMutation();
  const [checkOut] = useCheckOutMutation();
  const [sidebarCheckedIn, setSidebarCheckedIn] = useState(false);

  const { data: peopleData } = useGetPeopleAtVenueQuery(id, {
    skip: !id || !isAuthenticated,
  });

  useEffect(() => {
    if (peopleData?.data?.isCurrentUserActive !== undefined) {
      setSidebarCheckedIn(peopleData.data.isCurrentUserActive);
    }
  }, [peopleData]);

  // Polled: `isActive` is stamped by the server at fetch time, so without this the Call Waiter
  // card never appears for the normal "arrive early, sit down, wait for the slot" path.
  const { data: confirmedBookingsData } = useGetConfirmedBookingsForEntityQuery(id, {
    skip: !id || !isAuthenticated,
    pollingInterval: 60000,
    refetchOnMountOrArgChange: true,
  });
  const { data: subscriptionData } = useGetSubscriptionStatusQuery(undefined, {
    skip: !isAuthenticated,
  });

  const hasActiveBooking = confirmedBookingsData?.hasConfirmedBooking || false;
  
  // Check if there is an active (ongoing) booking
  const activeBooking = confirmedBookingsData?.bookings?.find(b => b.isActive);
  
  const hasActiveSubscription = subscriptionData?.data?.status === 'active';
  const activeSubPlan = subscriptionData?.data?.plan;
  const isSubFoodWaived = Boolean(
    subscriptionData?.data?.planCapabilities?.waiveMandatoryFood ||
    activeSubPlan?.config?.waiveMandatoryFood ||
    activeSubPlan?.tier >= 3 ||
    Number(activeSubPlan?.planPrice) === 799
  );
  const canAccessNetworking = hasActiveBooking || hasActiveSubscription;
  
  const [callWaiterMutation, { isLoading: isCallingWaiter }] = useCallWaiterMutation();

  const handleCallWaiter = async () => {
    if (!activeBooking || isCallingWaiter) return;
    try {
      await callWaiterMutation(activeBooking._id).unwrap();
      toastService.success('Waiter notified — someone will be with you shortly.');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to call waiter. Please try again.');
    }
  };

  const { data: response, isLoading, isError, error } = useGetEntityDataByIdQuery(id);
  const workspace = response?.data;
  
  const isCurrentlyOpen = useMemo(() => {
    return checkIsOpenNow(workspace);
  }, [workspace]);

  const { data: venueEventsResponse } = useGetEventsQuery({ venueId: id, limit: 1000 }, { skip: !id });

  const approvedEvents = useMemo(() => {
    return (venueEventsResponse?.data || []).filter((event) => {
      const dateStatus = getEventDateStatus(event);
      return (event.status || 'Pending Approval') === 'Approved' && dateStatus !== 'past';
    });
  }, [venueEventsResponse]);

  const canHostEvents = workspace?.allowEventHosting !== false;

  const hostPhone = workspace?.contact_no || workspace?.owner?.contact_no || null;
  // Prefer labeled fields from API; fall back to GeoJSON coordinates[lng, lat]
  const lat = Number(workspace?.latitude ?? workspace?.location?.coordinates?.[1]);
  const lng = Number(workspace?.longitude ?? workspace?.location?.coordinates?.[0]);

  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  const averageRating = workspace?.mockReview?.rating || 5;
  const totalReviews = workspace?.mockReview?.totalReviews || 0;
  const workspaceReviews = workspace?.mockReview?.reviews || [];

  const totalAvailableSeats = workspace?.totalAvailableSeats || 0;
  const totalSeats = workspace?.totalSeats || 0;

  const workspaceAddress = workspace?.address
    ? [
        workspace.address.street,
        workspace.address.city,
        workspace.address.state,
        workspace.address.pincode,
        workspace.address.country,
      ]
        .filter(Boolean)
        .join(', ')
    : 'Address not available';

  const isAddressAvailable = workspaceAddress !== 'Address not available';

  useEffect(() => {
    if (isError) {
      toastService.error('Failed to load workspace details');
    }
  }, [isError, error]);

  // Extract prefilled data from navigation state (when reboking)
  useEffect(() => {
    if (location.state?.prefilledData) {
      setPrefilledData(location.state.prefilledData);
    }
  }, [location.state]);

  useEffect(() => {
    if (
      isAuthenticated &&
      userRole === 'professional' &&
      postLoginBooking?.openBooking &&
      postLoginBooking?.workspaceId &&
      workspace?._id &&
      String(postLoginBooking.workspaceId) === String(workspace._id)
    ) {
      setShowBookingModal(true);
      dispatch(clearPostLoginBooking());
    }
  }, [isAuthenticated, userRole, workspace?._id, postLoginBooking, dispatch]);

  // Sidebar check-in: confirmedBookingsData is declared in the state block above
  useEffect(() => {
    if (confirmedBookingsData?.hasConfirmedBooking && isAuthenticated) {
      // Visibility is now managed via sidebar check-in button
    }
  }, [confirmedBookingsData, id, isAuthenticated]);

  const handleSidebarCheckIn = async () => {
    if (!isAuthenticated) {
      dispatch(openGatingModal({ gatingType: 'auth', venueId: id }));
      return;
    }

    if (!canAccessNetworking) {
      dispatch(openGatingModal({ gatingType: 'upgrade', venueId: id }));
      return;
    }

    try {
      await checkIn({ entityId: id }).unwrap();
      setSidebarCheckedIn(true);
      setActiveTab('networking');
      toastService.success("You're now visible in the Networking Hub!");
      // Emit presence event via socket
      const socket = getSocket();
      if (socket) socket.emit('presenceUpdate', { entityId: id, action: 'checkedIn' });
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to check in');
    }
  };

  const handleSidebarCheckOut = async () => {
    try {
      await checkOut({ entityId: id }).unwrap();
      setSidebarCheckedIn(false);
      toastService.success('Your visibility is now hidden');
      const socket = getSocket();
      if (socket) socket.emit('presenceUpdate', { entityId: id, action: 'checkedOut' });
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to check out');
    }
  };

  if (isLoading) return <WorkspaceDetailSkeleton />;

  if (isError || !workspace) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-gray-600">
            {error?.data?.message || 'Failed to load workspace details'}
          </div>
          <div className="mt-4 space-x-3">
            <Button
              onClick={() => navigate(0)}
              className="bg-[#0d9488] text-white border-0 transition-all duration-200 hover:bg-[#13c2b3]"
            >
              Try Again
            </Button>
            <Button variant="outline" onClick={() => navigate('/')} className="ml-2">
              Back to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const renderStars = (rating) => {
    const rounded = Math.round(rating || 0);
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Icon
            key={star}
            name="StarFilled"
            className={`w-7 h-7 ${
              star <= rounded ? 'fill-[var(--color-yellow)] text-yellow-500' : 'text-gray-600'
            }`}
          />
        ))}
      </div>
    );
  };

  const workspaceImages = Array.isArray(workspace.images) ? workspace.images : [];
  const optimizedImages = Array.isArray(workspace.optimizedImages) ? workspace.optimizedImages : [];
  const workspaceAmenities = Array.isArray(workspace.amenities) ? workspace.amenities : [];

  const handleBookClick = () => {
    if (!isAuthenticated) {
      dispatch(
        setRedirectIntent({
          path: `/booking/dashboard`,
          openBooking: true,
          workspaceId: workspace._id,
          fallback: `/booking/dashboard`,
        }),
      );
      navigate('/signin');
      return;
    }

    if (userRole !== 'professional') {
      toastService.error('Booking is only available for Professional accounts.');
      return;
    }

    setShowBookingModal(true);
  };

  const openGoogleMapsByCoords = (lat, lng) => {
    let destination = '';
    if (isAddressAvailable && workspaceAddress) {
      destination = encodeURIComponent(workspaceAddress);
    } else if (lat && lng) {
      destination = `${lat},${lng}`;
    } else {
      return;
    }

    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
    window.open(url, '_blank');
  };

  const handleHostEventClick = () => {
    if (!canHostEvents) {
      toastService.info('This venue is not accepting event hosting requests right now.');
      return;
    }

    if (!isAuthenticated) {
      const redirectPath = encodeURIComponent(`/events/create?workspaceId=${workspace._id}`);
      navigate(`/signin?redirect=${redirectPath}`);
      return;
    }

    navigate(`/events/create?workspaceId=${workspace._id}`);
  };

  const handleJoinEventClick = (event) => {
    if (!isAuthenticated) {
      const redirectPath = encodeURIComponent(`/events/${event?._id}`);
      navigate(`/signin?redirect=${redirectPath}`);
      return;
    }

    navigate(`/events/${event._id}`, {
      state: {
        eventType: 'public',
        action: 'join',
        eventId: event._id,
      },
    });
  };

  return (
    <div className="overflow-x-hidden">
      <SEO
        title="WorkLeisure | Redefining Remote Work Experience"
        description="WorkLeisure transforms cafes & spaces into work-friendly venues."
        keywords="coworking Jaipur, cafe workspace, WorkLeisure"
        canonical="https://workleisure.in/workspace/:id"
      />

      <div className="">
        <div className="max-w-7xl flex mx-auto px-4 py-3">
          <Button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-xs sm:text-base font-medium px-4 sm:px-3 md:px-33 py-1 md:py-0 rounded-lg bg-[#0d9488] shadow-sm transition border border-gray-100"
            variant="ghost"
          >
            <span className="flex items-center justify-center p-1">
              <Icon name="LeftArrowWhite" className="w-4 h-4 md:w-7 md:h-7" />
            </span>
            <span className="bg-[#0d9488] text-white text-xs sm:text-base">Back</span>
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-1 space-y-6">
        <Card>
          <CardContent className="p-0 relative">
            <div className="w-full h-[26rem] sm:h-96 rounded-[20px] flex items-center justify-center bg-gray-50 overflow-hidden">
              {optimizedImages[selectedImageIndex] || workspaceImages[selectedImageIndex] ? (
                <img
                  src={optimizedImages[selectedImageIndex] || workspaceImages[selectedImageIndex]}
                  alt={workspace.name}
                  className="w-full h-[26rem] sm:h-96 object-cover rounded-[20px]"
                />
              ) : (
                <Icon name="ImageGallery" className="w-40 h-40 opacity-40" />
              )}
            </div>

            <div className="relative p-0">
              <div className="absolute left-0 right-4 sm:left-0 sm:right-auto w-full sm:w-auto max-w-[calc(100%-2rem)] sm:max-w-[24rem] px-4 md:px-8 py-2 rounded-tr-xl rounded-bl-2xl rounded-br-sm bottom-0 sm:bottom-0 shadow-2xl backdrop-blur-sm bg-white/70 border border-[#0d9488] ">
                <h1 className="text-xl sm:text-2xl font-bold text-black mb-1">{workspace.name}</h1>
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold ${
                      isCurrentlyOpen ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {isCurrentlyOpen ? 'Open Now' : 'Closed Now'}
                  </span>
                  {!isCurrentlyOpen && workspace.nextOpeningTime && (
                    <span className="text-[10px] text-gray-600 font-medium bg-gray-100 px-2 py-0.5 rounded-full">
                      Opens {workspace.nextOpeningTime}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1 ">
                  <StarRating rating={averageRating} size={16} />
                  {totalReviews > 0 && (
                    <span className="ml-1 text-black font-semibold">({totalReviews} reviews)</span>
                  )}
                </div>
              </div>

              {/* <div className="flex items-center gap-1 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{workspaceAddress}</span>
              </div> */}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList variant="solid">
                <TabsTrigger variant="solid" value="overview" className="min-w-max">
                  <MdDashboard className="w-4 h-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger variant="solid" value="amenities" className="min-w-max">
                  <MdRoomService className="w-4 h-4" />
                  Amenities
                </TabsTrigger>
                <TabsTrigger variant="solid" value="hours" className="min-w-max">
                  <MdAccessTime className="w-4 h-4" />
                  Hours
                </TabsTrigger>
                <TabsTrigger variant="solid" value="menu" className="min-w-max">
                  <MdRestaurantMenu className="w-4 h-4" />
                  Menu
                </TabsTrigger>
                <TabsTrigger variant="solid" value="networking" className="min-w-max">
                  <MdGroups className="w-4 h-4" />
                  Networking
                </TabsTrigger>
                <TabsTrigger variant="solid" value="reviews" className="min-w-max">
                  <MdStarRate className="w-4 h-4" />
                  Reviews
                </TabsTrigger>
                <TabsTrigger variant="solid" value="events" className="min-w-max">
                  <MdEvent className="w-4 h-4" />
                  Events
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-3 space-y-6">
                {workspace?.description && (
                  <Card className="py-6">
                    <CardHeader>
                      <CardTitle className="text-xl">About Workspace</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="px-6 text-gray-700 whitespace-pre-wrap leading-relaxed">
                        {workspace.description}
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card className="py-6">
                  <CardHeader>
                    <CardTitle className="text-xl">KeyHighlights</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-3 px-6 py-2">
                      {workspace.keyHighlights?.length > 0 ? (
                        workspace.keyHighlights.map((highlight, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#0f766e]/30 text-[#0d9488] bg-white shadow-sm hover:shadow-md transition-shadow"
                          >
                            {highlight.image ? (
                              <img
                                src={highlight.image}
                                alt={highlight.name}
                                className="w-8 h-8 rounded-full object-cover border border-[#0f766e]/10 cursor-pointer hover:scale-110 transition"
                                onClick={() => setPreviewImage(highlight.image)}
                              />
                            ) : (
                              <Icon name="StarFilled" className="w-5 h-5 text-[#0d9488]" />
                            )}
                            <span className="text-sm font-semibold">
                              {highlight.name || highlight.title || `Highlight ${index + 1}`}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-600 italic">No highlights available</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="amenities" className="mt-6">
                <Card className="py-6 mt-0 md:mt-10">
                  <CardHeader>
                    <CardTitle>Available Amenities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-6 px-6">
                      {workspaceAmenities.length ? (
                        workspaceAmenities.map((amenity, index) => {
                          // Prefer icon if present, otherwise fallback to image or default
                          const iconName = amenity.icon;
                          const imageUrl =
                            amenity?.imageUrl ||
                            amenity?.image ||
                            'https://cdn-icons-png.flaticon.com/512/565/565547.png';

                          return (
                            <div key={index} className="flex flex-col items-center text-center">
                              <div className="h-8 w-8 md:w-16 md:h-16 flex items-center justify-center rounded-xl border border-[#1DBA8E] shadow-sm">
                                {iconName ? (
                                  <Icon
                                    name={iconName}
                                    className="h-8 w-8 md:w-16 md:h-16 text-white"
                                  />
                                ) : (
                                  <img
                                    src={imageUrl}
                                    alt={amenity?.value || amenity?.name || 'Amenity'}
                                    className="w-6 h-6 object-contain filter brightness-0 invert"
                                    onError={(e) =>
                                      (e.currentTarget.src =
                                        'https://cdn-icons-png.flaticon.com/512/565/565547.png')
                                    }
                                  />
                                )}
                              </div>
                              <p className="mt-2 text-sm font-medium text-gray-600">
                                {amenity?.value || amenity?.name || `Amenity ${index + 1}`}
                              </p>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-gray-600 text-center py-4 col-span-4">
                          No amenities listed.
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="hours" className="mt-6">
                <Card className="py-6 mt-0 md:mt-10">
                  <CardHeader>
                    <CardTitle>Opening Hours</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {hasActiveSubscription ? (
                      <div className="space-y-6 px-6">
                        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => {
                          const hours = workspace.weeklyAvailability?.[day];
                          if (!hours) return null;

                          const shifts =
                            (hours.shifts && hours.shifts.length > 0
                              ? hours.shifts
                              : hours.open && hours.close
                              ? [{ open: hours.open, close: hours.close }]
                              : []
                            ).filter((s) => s.open && s.close);

                          return (
                            <div
                              key={day}
                              className="flex justify-between items-start py-2 border-b border-primary last:border-0"
                            >
                              <span className="font-semibold capitalize">{day}</span>
                              <div className="flex flex-col items-end text-sm">
                                {hours.status === 'Closed' || shifts.length === 0 ? (
                                  <span className="text-red-500">Closed</span>
                                ) : (
                                  shifts.map((shift, idx) => (
                                    <span key={idx} className="text-[#0d9488] font-medium">
                                      {formatTo12Hour(shift.open)} - {formatTo12Hour(shift.close)}
                                    </span>
                                  ))
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                        <div className="bg-gray-100 p-5 rounded-full mb-4">
                          <MdLock className="w-10 h-10 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-800 mb-2">Hours Locked</h3>
                        <p className="text-gray-500 mb-6 max-w-sm">
                          Subscribe to view working hours and select a time slot.
                        </p>
                        <Button
                          onClick={() => {
                            if (!isAuthenticated) {
                               navigate('/signin');
                            } else {
                               navigate('/booking/subscription');
                            }
                          }}
                          className="bg-[#0d9488] text-white px-8 py-2.5 rounded-xl font-semibold shadow-md hover:bg-[#0f766e] transition-all duration-300"
                        >
                          Subscribe Now
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="menu" className="mt-6">
                <MenuTabContent entityId={id} entityName={workspace?.name} />
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <Card className="py-6 mt-0 md:mt-10">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Reviews ({totalReviews})</span>
                      {/* <div className="flex items-center gap-2">
                         {renderStars(averageRating)}
                         <span className="text-lg font-bold">{averageRating}</span>
                       </div> */}
                      <div className="flex items-center gap-2">
                        <StarRating rating={averageRating} size={16} />
                        <span className="text-lg font-bold">{averageRating}</span>
                      </div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="px-6">
                      {workspaceReviews.length ? (
                        workspaceReviews.map((review) => (
                          <div key={review.id} className="border-b pb-4 last:border-0">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[#0d9488] rounded-full flex items-center justify-center text-white font-bold">
                                  {review.userId?.name?.charAt(0) || 'A'}
                                </div>
                                <div>
                                  <div className="font-medium">
                                    {review.userId?.name || 'Anonymous'}
                                  </div>
                                  <div className="text-sm text-gray-600">
                                    {new Date(review.createdAt).toLocaleDateString()}
                                  </div>
                                </div>
                              </div>
                              <div className="relative">
                                <StarRating rating={review.ratings?.overallExperience} size={18} />
                              </div>
                            </div>
                            <p className="mt-4 text-lg">{review.feedbackText}</p>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-600">No reviews yet. Be the first to review!</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="networking" className="mt-6">
                <Card className="py-6 mt-0 md:mt-10">
                  <CardContent className="px-6">
                    <NetworkingTab venueId={id} venueName={workspace?.name} />
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="events" className="mt-6">
                <UpcomingEventsSection
                  events={approvedEvents}
                  canHostEvent={canHostEvents}
                  onHostEvent={handleHostEventClick}
                  onViewAllEvents={() =>
                    navigate('/workspace-events', {
                      state: {
                        workspace,
                      },
                    })
                  }
                  onViewEvent={(event) =>
                    navigate(`/events/${event._id}`, {
                      state: { eventType: 'public', action: 'view', eventId: event._id },
                    })
                  }
                  onJoinEvent={handleJoinEventClick}
                />
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6 sticky top-4 h-fit">
            {/* ─── Sidebar Check-In Card ─────────────────────────────── */}
            {(userRole === 'professional' || !isAuthenticated) && (
              <Card
                className="overflow-hidden border-0 shadow-2xl transition-all duration-300"
                style={{
                  borderRadius: '24px',
                  background: sidebarCheckedIn
                    ? 'linear-gradient(145deg, #ffffff 0%, #f0fdfa 100%)'
                    : 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                  border: '1px solid',
                  borderColor: sidebarCheckedIn
                    ? 'rgba(32, 176, 142, 0.2)'
                    : 'rgba(226, 232, 240, 0.8)',
                }}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mt-6 mb-6">
                    <div
                      className={`p-3 rounded-lg transition-all duration-500 flex-shrink-0 ${sidebarCheckedIn ? 'bg-[#20B08E] shadow-lg shadow-[#20B08E]/20' : 'bg-slate-100'}`}
                    >
                      <Icon
                        name={sidebarCheckedIn ? 'CheckmarkWhite' : 'UsersThemeColour'}
                        className={`w-6 h-6 ${sidebarCheckedIn ? 'text-white' : 'text-slate-400'}`}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4
                          className={`text-sm font-bold uppercase tracking-wider ${sidebarCheckedIn ? 'text-[#20B08E]' : 'text-slate-800'}`}
                        >
                          {sidebarCheckedIn ? 'Checked In' : 'Networking'}
                        </h4>
                        {sidebarCheckedIn && (
                          <span className="flex items-center gap-1.5 text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 animate-in fade-in zoom-in duration-500">
                            <span className="w-1.5 h-1.5 rounded-lg bg-emerald-500 animate-pulse" />
                            LIVE NOW
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 font-medium leading-relaxed">
                        {sidebarCheckedIn
                          ? 'Your profile is now visible to others in the hub. Happy networking!'
                          : "Check in to let others know you're working here and join the community."}
                      </p>
                    </div>
                  </div>

                  {!canAccessNetworking && (
                    <div className="flex items-center gap-2 text-[10px] text-amber-700 bg-amber-50/50 border border-amber-100 rounded-lg px-3 py-2.5 font-bold mb-4">
                      <Icon name="Information" className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      <span>Active booking or subscription required to check in</span>
                    </div>
                  )}

                  <div className="relative group">
                    {sidebarCheckedIn ? (
                      <Button
                        onClick={handleSidebarCheckOut}
                        className="w-full bg-white text-slate-500 border-2 border-slate-100 py-3 text-xs font-bold uppercase tracking-[0.1em] rounded-lg hover:bg-slate-50 hover:border-slate-200 hover:text-slate-700 transition-all duration-300 flex items-center justify-center gap-2 group-hover:shadow-md"
                      >
                        <span className="w-2 h-2 rounded-lg bg-slate-200 group-hover:bg-slate-300 transition-colors" />
                        Go Invisible
                      </Button>
                    ) : (
                      <Button
                        onClick={handleSidebarCheckIn}
                        className={`w-full py-3.5 text-xs font-bold uppercase tracking-[0.15em] rounded-lg transition-all duration-500 flex items-center justify-center gap-3 ${
                          canAccessNetworking
                            ? 'bg-[#0d9488] text-white shadow-[0_10px_20px_-5px_rgba(32,176,142,0.3)] hover:shadow-[0_15px_25px_-5px_rgba(32,176,142,0.4)] hover:scale-[1.02] active:scale-[0.98]'
                            : 'bg-slate-100 text-slate-400 border border-slate-200 shadow-sm'
                        }`}
                      >
                        <Icon
                          name={canAccessNetworking ? "CheckmarkWhite" : "UsersThemeColour"}
                          className={`w-5 h-5 transition-transform duration-500 ${canAccessNetworking ? 'text-white group-hover:scale-110' : 'text-slate-300'}`}
                        />
                        {canAccessNetworking ? 'Check In Now' : isAuthenticated ? 'Upgrade to Access' : 'Login to Join'}
                      </Button>
                    )}
                    {canAccessNetworking && !sidebarCheckedIn && (
                      <div className="absolute -inset-0.5 bg-gradient-to-r from-teal-400 to-emerald-400 rounded-lg blur opacity-0 group-hover:opacity-20 transition duration-500 pointer-events-none" />
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
            
            {/* ─── Call Waiter Card ────────────────────────────────── */}
            {activeBooking && (
              <Card className="py-2 mt-6" style={{ border: '1.5px solid #0d9488', borderRadius: '20px' }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl text-[#0d9488]">Need Assistance?</CardTitle>
                </CardHeader>
                <CardContent className="px-4 sm:px-6 mb-2">
                  <p className="text-sm text-gray-600 mb-4">
                    If you are currently at the venue and need help, you can call a waiter to your table.
                  </p>
                  <Button
                    onClick={handleCallWaiter}
                    disabled={isCallingWaiter}
                    className="w-full min-h-[44px] bg-[#0d9488] text-white py-2 text-sm sm:text-base font-semibold rounded-lg shadow hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isCallingWaiter ? 'Calling…' : '🙋 Call Waiter'}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* ─── Book This Space Card ────────────────────────────────── */}
            <Card className="py-2 md:mt-16 mt-0">
              <CardHeader>
                <CardTitle className="mb-1 text-xl">Book This Space</CardTitle>
                <div className="">
                  <div className="text-xl sm:text-2xl font-bold mb-2">
                    {Number(workspace?.pricePerHour) === 0 ? 'Free' : `₹${workspace?.pricePerHour}/hour`}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-6 px-4 sm:px-6 mb-2">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span>Available Seats:</span>
                    <span
                      className={
                        totalAvailableSeats ? 'text-[#0d9488] font-bold' : 'text-red-500 font-bold'
                      }
                    >
                      {totalAvailableSeats} / {totalSeats}
                    </span>
                  </div>
                </div>

                {/* Subscription Food Order Requirement Notice */}
                {hasActiveSubscription && (
                  isSubFoodWaived ? (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs flex items-center gap-2 text-emerald-800 font-medium shadow-sm">
                      <span>✨</span>
                      <span>Food ordering is <strong>not compulsory</strong> for your VIP plan.</span>
                    </div>
                  ) : (
                    <div className="p-3.5 bg-amber-50 border border-amber-300 rounded-2xl text-xs space-y-2 shadow-sm">
                      <div className="flex items-center justify-between font-bold text-amber-950">
                        <span className="flex items-center gap-1.5 text-xs">
                          <span>🍔</span> Food Order Compulsory
                        </span>
                        <span className="text-[10px] font-extrabold uppercase bg-amber-200 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                          Required
                        </span>
                      </div>
                      <p className="text-amber-900 text-[11px] leading-relaxed">
                        Food ordering is compulsory with your <strong>{activeSubPlan?.name || 'current'}</strong> subscription.
                      </p>
                      <button
                        type="button"
                        onClick={() => dispatch(openFoodModal({ entityId: id, entityName: workspace?.name }))}
                        className="w-full mt-1 bg-[#0d9488] hover:bg-[#0f766e] text-white font-bold py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow transition-all transform hover:scale-[1.01]"
                      >
                        <Icon name="MdRestaurantMenu" className="w-4 h-4" />
                        Browse Food Menu & Pre-Order
                      </button>
                    </div>
                  )
                )}

                {/* <div className="space-y-2">
                  <label className="text-[#0d9488] font-medium">Promo Code</label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder='Enter the promo Code'
                      className="flex-1 lg:p-3 p-2 border-2 outline-none rounded-lg bg-gray-100"
                    />

                    <button
                      type="button"
                      className="px-4 lg:py-2 py-1 rounded-lg bg-[#0d9488] text-white font-medium"
                    >
                      Apply
                    </button>
                  </div>

                </div> */}

                <Button
                  onClick={handleBookClick}
                  className="w-full bg-[#0d9488] text-white py-2 text-sm sm:text-base font-semibold rounded-lg shadow"
                  disabled={!totalAvailableSeats}
                >
                  {totalAvailableSeats ? 'Book Now' : 'Fully Booked'}
                </Button>

                <div className="text-xs text-gray-600 text-center">
                  Free cancellation up to 24 hours before booking
                </div>
              </CardContent>
            </Card>

            <Card
              className="mt-16"
              style={{
                border: '1.5px solid #20B08E',
                borderRadius: '20px',
                boxShadow: 'none',
              }}
            >
              <CardHeader>
                <CardTitle className="text-[#0d9488] text-xl sm:text-2xl font-semibold mb-2">
                  Contact Host
                </CardTitle>
              </CardHeader>
              <div className="rounded-lg bg-slate-50 md:px-2 md:py-4 px-4 py-2 sm:px-6 mb-4">
                <div className="flex flex-col gap-3 mb-3 sm:flex-row sm:items-start">
                  <Icon name="MapPin" className="w-9 h-9 text-[#0d9488]" />
                  <span className="text-sm sm:text-base text-gray-600 break-words min-w-0">
                    {workspaceAddress}
                  </span>
                </div>
                {hasCoords && isAddressAvailable && (
                  <button
                    type="button"
                    onClick={() => openGoogleMapsByCoords(lat, lng)}
                    className="text-xs sm:text-sm text-[#0d9488] underline whitespace-nowrap cursor-pointer self-start"
                  >
                    Get Directions
                  </button>
                )}
              </div>

              <CardContent className="flex flex-col items-center px-4 sm:px-6 pb-8">
                <a
                  href={hostPhone ? `tel:${hostPhone}` : undefined}
                  className={`flex items-center justify-center rounded-lg py-1 md:py-2 px-4 w-full bg-[#0d9488] text-white text-sm sm:text-base font-semibold shadow-none ${!hostPhone ? 'opacity-50 cursor-not-allowed' : ''}`}
                  onClick={(e) => {
                    if (!isAuthenticated) {
                      e.preventDefault();
                      toastService.info('Please login to contact the host');
                    }
                  }}
                >
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-white/20 mr-2">
                    <Icon name="PhoneNumberWhite" className="w-5 h-5" />
                  </span>
                  <span className="font-medium">
                    {hostPhone ? 'Call Host' : 'Contact Not Available'}
                  </span>
                </a>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      <div className="mt-4">
        <Footer />
      </div>

      {showBookingModal && (
        <BookingModal
          workspace={workspace}
          onClose={() => setShowBookingModal(false)}
          prefilledData={prefilledData}
        />
      )}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[999999] bg-black/60 backdrop-blur-md flex items-center justify-center cursor-pointer"
          onClick={() => setPreviewImage(null)}
        >
          <div  className="relative max-w-[90vw] max-h-[90vh] cursor-pointer" onClick={(e) => e.stopPropagation()}>
            {/* IMAGE – NO BORDER / NO CARD */}
            <img
              src={previewImage}
              alt="Preview"
              className="max-w-full max-h-[80vh] object-contain"
            />

            {/* CLOSE BUTTON – SAME AS BEFORE */}
            <div className="text-center mt-4">
              <Button
                className="bg-[#0d9488] text-white px-6 py-1.5 rounded-lg"
                onClick={() => setPreviewImage(null)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkspaceDetailPage;
