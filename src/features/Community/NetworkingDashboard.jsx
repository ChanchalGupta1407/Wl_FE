import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  useGetConnectionsQuery,
  useRespondToConnectionMutation,
  useBlockConnectionMutation,
  useDiscoverPeopleQuery,
  useSendConnectionRequestMutation,
} from '../../store/services/communityApi';
import DashboardHeader from '../../components/DashboardHeader';
import { setActiveConversation, setWidgetOpen } from '../../store/slices/chatSlice';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/features/BookingOverview/ui/tabs';
import Loading from '../../components/Loading';
import UserCard from './UserCard';
import UserCardSkeleton from './UserCardSkeleton';
import toastService from '../../utils/toastService';
import Icon from '../../components/Icon/Icon';
import Button from '@/components/common/Button';
import BookingHeader from '@/components/BookingHeader';
import CommunityFeed from './CommunityFeed';
import { useGetSubscriptionStatusQuery } from '../../store/services/subscriptionApi';
import { useGetUserBookingsQuery } from '../../store/services/bookingApi';
import PrivacyPolicy from '../../pages/PrivacyPolicy';

const NetworkingDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const currentUserId = user?.id || user?._id;
  const [searchQuery, setSearchQuery] = useState('');
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  // Fetch all non-blocked connections
  const { data: allConnectionsData, isLoading: loadingAll } = useGetConnectionsQuery('all');
  const { data: discoverData, isLoading: loadingDiscover } = useDiscoverPeopleQuery(undefined, {
    skip: !currentUserId,
  });

  const counts = allConnectionsData?.counts || {};
  const acceptedCount = counts.accepted ?? 0;
  const pendingCount = counts.pending ?? 0;
  const sentCount = counts.sent ?? 0;

  const [respond] = useRespondToConnectionMutation();
  const [blockUser] = useBlockConnectionMutation();
  const [sendConnection] = useSendConnectionRequestMutation();
  const { data: subscriptionData } = useGetSubscriptionStatusQuery();
  const planCapabilities = subscriptionData?.data?.planCapabilities || {};
  const subscriptionTier = subscriptionData?.data?.plan?.tier ?? 0;
  const hasActiveSubscription = subscriptionData?.data?.status === 'active';
  const hasNetworkingAccess =
    planCapabilities.canAccessNetworking || (hasActiveSubscription && subscriptionTier >= 2);
  
  // Fetch bookings to find a venue for global posts
  const { data: userBookings } = useGetUserBookingsQuery({
    userId: currentUserId,
    status: 'CONFIRMED'
  }, { skip: !currentUserId });

  const hasAnyActiveBooking = (userBookings?.data && userBookings.data.length > 0) || false;

  // Get a venue ID to associate with posts made from this dashboard
  const activeVenueId = userBookings?.data?.[0]?.entity_id?._id || userBookings?.data?.[0]?.entity_id;

  const handleChat = (conversationId) => {
    if (conversationId) {
      dispatch(setActiveConversation(conversationId));
      dispatch(setWidgetOpen(true));
    } else {
      toastService.info('Opening chat widget...');
      dispatch(setWidgetOpen(true));
    }
  };

  const handleRespond = async (connectionId, action) => {
    try {
      await respond({ connectionId, action }).unwrap();
      toastService.success(action === 'accept' ? 'Connection established!' : 'Intrerest ignored');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to respond');
    }
  };

  const handleConnect = async (userId) => {
    try {
      await sendConnection({ toUserId: userId }).unwrap();
      toastService.success('Connection interest sent!');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to send interest');
    }
  };

  if (loadingAll) return <Loading />;

  const allConnections = allConnectionsData?.data || [];
  const discoverUsers = discoverData?.data || [];

  const getOtherUser = (conn) => {
    if (!conn) return null;
    const fromId = conn.fromUser?._id || conn.fromUser;
    return String(fromId) === String(currentUserId) ? conn.toUser : conn.fromUser;
  };

  const filterUsers = (list) => {
    if (!searchQuery) return list;
    return list.filter(conn => {
      const otherUser = getOtherUser(conn);
      return otherUser?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        otherUser?.designation?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        otherUser?.company?.toLowerCase().includes(searchQuery.toLowerCase());
    });
  };

  const sortedConnections = [...filterUsers(allConnections)].sort((a, b) => {
    // Priority 1: Received pending (Needs user action)
    const aReceivedPending = a.status === 'pending' && a.toUser?._id === currentUserId;
    const bReceivedPending = b.status === 'pending' && b.toUser?._id === currentUserId;
    if (aReceivedPending && !bReceivedPending) return -1;
    if (!aReceivedPending && bReceivedPending) return 1;

    // Priority 2: Sent pending (Awaiting action from others)
    const aSentPending = a.status === 'pending' && a.fromUser?._id === currentUserId;
    const bSentPending = b.status === 'pending' && b.fromUser?._id === currentUserId;
    if (aSentPending && !bSentPending) return -1;
    if (!aSentPending && bSentPending) return 1;

    // Priority 3: Accepted connections
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fafc]">
      <div className="sticky top-0 !pt-0 z-40 w-full">
        <DashboardHeader title="Networking Hub" />
      </div>

      <div className="flex-1 overflow-y-auto w-full">
        {/* Luminous Hero Section */}
        {acceptedCount > 0 ? (
          <div className="bg-[#0d9488] text-white pt-6 pb-12 px-6 overflow-hidden relative shadow-[inset_0_-10px_20px_rgba(0,0,0,0.1)]">
            <div className="max-w-6xl mx-auto relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex-1 transform transition-all hover:scale-[1.01] duration-500">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-semibold tracking-tight">Your Professional Hub</h1>
                <p className="text-emerald-50 text-sm font-medium mt-1">Connect with fellow professionals in real-time.</p>
              </div>
              <div className="flex gap-3">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 p-3 sm:p-4 rounded-lg min-w-[80px] text-center shadow-lg">
                  <div className="text-xl sm:text-2xl font-bold text-white">{acceptedCount}</div>
                  <div className="text-[9px] text-emerald-100 uppercase font-bold tracking-wider mt-1">Connections</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md border border-white/20 p-3 sm:p-4 rounded-lg min-w-[80px] text-center shadow-lg">
                  <div className="text-xl sm:text-2xl font-bold text-emerald-100">{pendingCount}</div>
                  <div className="text-[9px] text-emerald-100 uppercase font-bold tracking-wider mt-1">Interests</div>
                </div>
              </div>
            </div>
            {/* Luminous Decorative Elements */}
            <div className="absolute top-0 right-0 w-[300px] h-[300px] bg-white opacity-10 rounded-full blur-[80px] -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-300/20 rounded-full blur-2xl -ml-12 -mb-12"></div>
          </div>
        ) : (
          <div className="bg-[#0d9488] text-white pt-12 pb-24 px-6 overflow-hidden relative shadow-[inset_0_-20px_40px_rgba(0,0,0,0.1)]">
            <div className="max-w-6xl mx-auto relative z-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                <div className="max-w-2xl transform transition-all hover:scale-[1.01] duration-500">
                  <span className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md text-white rounded-full text-[10px] font-semibold uppercase tracking-widest mb-4 border border-white/20">
                    <Icon name="SecuredPayment" className="w-3 h-3" />
                    Verified Professional Network
                  </span>
                  <h1 className="text-2xl sm:text-3xl md:text-6xl mb-6 tracking-tight leading-[1.1]">
                    Building <span className="text-emerald-100">Better</span> <br />
                    Professional <span className="underline decoration-emerald-200/40 underline-offset-8">Hub</span>
                  </h1>
                  <p className="text-emerald-50/90 text-sm sm:text-base md:text-lg max-w-xl font-medium leading-relaxed">
                    Connect with fellow entrepreneurs, digital nomads, and remote workers visiting WorkLeisure spaces in real-time.
                  </p>
                </div>

                <div className="flex gap-4">
                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 sm:p-7 rounded-lg w-32 sm:w-36 text-center transform transition-all hover:translate-y-[-4px] hover:shadow-2xl duration-300">
                    <div className="text-3xl sm:text-4xl font-bold text-white">{acceptedCount}</div>
                    <div className="text-[9px] sm:text-[10px] text-emerald-100 uppercase tracking-widest mt-2 font-bold">Connections</div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 sm:p-7 rounded-lg w-32 sm:w-36 text-center transform transition-all hover:translate-y-[-4px] hover:shadow-2xl duration-300">
                    <div className="text-3xl sm:text-4xl font-bold text-emerald-100">{pendingCount}</div>
                    <div className="text-[9px] sm:text-[10px] text-emerald-100 uppercase tracking-widest mt-2 font-bold">Interests</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Luminous Decorative Elements */}
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white opacity-10 rounded-full blur-[120px] -mr-48 -mt-48"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-300/20 rounded-full blur-3xl -ml-24 -mb-24"></div>
          </div>
        )}

        {/* Search & Tabs Container */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 mb-20 relative z-20">
          <div className="bg-white rounded-lg shadow-xl shadow-slate-200/50 p-4 sm:p-6 md:p-8 border border-slate-100">
            <Tabs defaultValue="connections" className="w-full">
              {/* Sticky Search & Tabs Container */}
              <div className="sticky top-[56px] md:top-[64px] z-50 bg-white/90 backdrop-blur-xl pt-4 pb-4 mb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 md:-mx-8 md:px-8 border-b border-slate-100 shadow-sm rounded-t-lg">
                <div className="mb-4">
                  <div className="relative w-full">
                    <Icon name="Search" className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search connections by name, designation or company..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-14 pr-6 py-3.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/50 transition-all shadow-sm hover:border-slate-300"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 transition-colors text-slate-500"
                      >
                        <Icon name="Close" className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                <TabsList className="max-w-max mx-auto sm:mx-0">
                  <TabsTrigger value="connections" className="group flex items-center gap-1.5">
                    Connections
                    {(pendingCount > 0 || acceptedCount > 0) && (
                      <span className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${pendingCount > 0 ? 'bg-teal-50 text-teal-600 animate-pulse' : 'bg-slate-100 text-slate-600'} group-data-[state=active]:bg-teal-600/20 group-data-[state=active]:text-teal-800`}>
                        {pendingCount > 0 ? pendingCount : acceptedCount}
                      </span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="discover">
                    Discover
                  </TabsTrigger>
                  <TabsTrigger value="feed">
                    Community Feed
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="connections">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-1">
                  {loadingAll ? (
                    Array.from({ length: 6 }).map((_, i) => <UserCardSkeleton key={i} />)
                  ) : sortedConnections.length > 0 ? (
                    sortedConnections.map(conn => {
                      const otherUser = getOtherUser(conn);
                      const isReceivedPending = conn.status === 'pending' && conn.toUser?._id === currentUserId;
                      const isSentPending = conn.status === 'pending' && conn.fromUser?._id === currentUserId;
                      
                      return (
                        <div key={conn._id} className="relative">
                          {isReceivedPending && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-teal-100 text-teal-800 text-[10px] font-bold px-3 py-1 rounded-full z-10 whitespace-nowrap shadow-sm border border-teal-200">
                              Wants to connect with you
                            </div>
                          )}
                          {isSentPending && (
                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-50 text-amber-600 text-[10px] font-bold px-3 py-1 rounded-full z-10 whitespace-nowrap shadow-sm border border-amber-200">
                              Awaiting their response
                            </div>
                          )}
                          <UserCard
                            user={otherUser}
                            currentUserId={currentUserId}
                            connectionStatus={conn.status}
                            connectionMessage={conn.message}
                            venueContext={conn.venueId?.name}
                            onConnect={handleConnect}
                            onChat={conn.status === 'accepted' ? () => handleChat(conn.conversationId) : undefined}
                            hideActionButton={isReceivedPending}
                          />
                          {isReceivedPending && (
                            <div className="absolute bottom-4 right-5 flex gap-2">
                              <button
                                onClick={() => handleRespond(conn._id, 'accept')}
                                className="bg-[#0d9488] text-white px-3 py-1.5 text-[10px] font-bold rounded-lg shadow-lg shadow-teal-500/20 hover:scale-105 transition-all"
                              >
                                APPROVE
                              </button>
                              <button
                                onClick={() => handleRespond(conn._id, 'ignore')}
                                className="bg-white text-slate-400 border border-slate-100 px-3 py-1.5 text-[10px] font-bold rounded-lg hover:bg-slate-50 transition-all"
                              >
                                IGNORE
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="col-span-full md:py-24 py-4 px-2 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Icon name="UsersThemeColour" className="w-8 h-8 text-teal-400" />
                      </div>
                      <h3 className="md:text-xl text-lg font-semibold text-slate-800">Start Building Your Network</h3>
                      <p className="text-slate-400 mt-2 max-w-xs mx-auto">Visit venues and check-in to discover other professionals working there.</p>
                      <Button 
                        onClick={() => navigate('/workspace')}
                        className="mt-6 bg-[#0d9488] pb-2 text-white px-6 rounded-lg font-semibold transition-all"
                      >
                        Explore Venues
                      </Button>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="discover">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-1">
                  {loadingDiscover ? (
                    Array.from({ length: 6 }).map((_, i) => <UserCardSkeleton key={i} />)
                  ) : discoverUsers.length > 0 ? (
                    discoverUsers.map(user => (
                      <div key={user._id} className="relative">
                        <UserCard
                          user={user}
                          currentUserId={currentUserId}
                          connectionStatus="none"
                          onConnect={handleConnect}
                        />
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full md:py-24 py-4 px-2 text-center bg-slate-50 rounded-lg border border-dashed border-slate-200">
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Icon name="Search" className="w-8 h-8 text-teal-400" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800">No Discoveries Yet</h3>
                      <p className="text-slate-400 mt-2 max-w-xs mx-auto">Check into a venue to discover other professionals.</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="feed">
                <div className="mt-4">
                  <CommunityFeed
                    canPost={hasNetworkingAccess || hasAnyActiveBooking}
                    mode="global"
                    venueId={activeVenueId}
                  />
                  {!activeVenueId && hasNetworkingAccess && (
                    <p className="text-[11px] text-slate-400 mt-4 text-center px-6">
                      You are posting to the Global Network. Check-in at a venue to tag your location!
                    </p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Privacy Security Banner */}
          <div className="mt-8 relative overflow-hidden bg-white rounded-lg border border-slate-200 shadow-sm transition-all duration-300 hover:shadow-lg hover:border-emerald-200 group">
            {/* Background Effects */}
            <div className="absolute top-0 right-0 h-full w-1/2 bg-gradient-to-l from-emerald-50/50 to-transparent pointer-events-none" />
            <div className="absolute -top-24 -right-12 w-48 h-48 bg-emerald-400/10 rounded-full blur-3xl transition-transform duration-700 group-hover:scale-150 pointer-events-none" />
            
            <div className="relative z-10 flex flex-col sm:flex-row items-center gap-5 sm:gap-6 p-6 sm:p-8">
              {/* Icon Container */}
              <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg flex items-center justify-center border border-emerald-100/50 shadow-inner group-hover:scale-105 transition-transform duration-500">
                <Icon name="SecuredPayment" className="w-7 h-7 sm:w-8 sm:h-8 text-emerald-600" />
              </div>

              {/* Text Content */}
              <div className="flex-1 text-center sm:text-left">
                <h4 className="text-lg font-bold text-slate-800 tracking-tight flex items-center justify-center sm:justify-start gap-2">
                  Your Privacy is Protected
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </h4>
                <p className="text-slate-500 text-sm mt-1 sm:mt-1.5 leading-relaxed max-w-2xl">
                  Your professional details are only shared with connections you've explicitly approved. WorkLeisure ensures secure encrypted networking.
                </p>
              </div>

              {/* Action Button */}
              <div className="flex-shrink-0 w-full sm:w-auto pt-4 sm:pt-0 border-t sm:border-t-0 border-slate-100 sm:ml-4">
                <button 
                  onClick={() => setShowPrivacyModal(true)}
                  className="w-full sm:w-auto px-6 py-3 bg-[#0d9488] text-white rounded-lg font-bold shadow-md hover:shadow-xl hover:shadow-emerald-600/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-sm"
                >
                  Privacy Portal
                  <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center ml-1">
                    <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showPrivacyModal && (
        <div className="fixed inset-0 z-[100] bg-white overflow-y-auto">
          <PrivacyPolicy onClose={() => setShowPrivacyModal(false)} />
        </div>
      )}
    </div>
  );
};

export default NetworkingDashboard;
