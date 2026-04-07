import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  useGetConnectionsQuery,
  useRespondToConnectionMutation,
  useBlockConnectionMutation
} from '../../store/services/communityApi';
import DashboardHeader from '../../components/DashboardHeader';
import { setActiveConversation, setWidgetOpen } from '../../store/slices/chatSlice';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/features/BookingOverview/ui/tabs';
import Loading from '../../components/Loading';
import UserCard from './UserCard';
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

  const { data: acceptedData, isLoading: loadingAccepted } = useGetConnectionsQuery('accepted');
  const { data: receivedData, isLoading: loadingReceived } = useGetConnectionsQuery('received');
  const { data: sentData, isLoading: loadingSent } = useGetConnectionsQuery('sent');

  const [respond] = useRespondToConnectionMutation();
  const [blockUser] = useBlockConnectionMutation();
  const { data: subscriptionData } = useGetSubscriptionStatusQuery();
  const hasActiveSubscription = subscriptionData?.data?.status === 'active';
  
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

  if (loadingAccepted || loadingReceived || loadingSent) return <Loading />;

  const connections = acceptedData?.data || [];
  const receivedRequests = receivedData?.data || [];
  const sentRequests = sentData?.data || [];

  const getOtherUser = (conn) => {
    if (!conn) return null;
    return conn.fromUser?._id === currentUserId ? conn.toUser : conn.fromUser;
  };

  const filterUsers = (list) => {
    if (!searchQuery) return list;
    return list.filter(conn => {
      const otherUser = getOtherUser(conn);
      return otherUser?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        otherUser?.designation?.toLowerCase().includes(searchQuery.toLowerCase());
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#f8fafc]">
      <div className="sticky top-0 !pt-0 z-40 w-full">
        <DashboardHeader title="Networking Hub" />
      </div>

      <div className="flex-1 overflow-y-auto w-full">
        {/* Luminous Hero Section */}
        <div className="bg-primary text-white pt-12 pb-24 px-6 overflow-hidden relative shadow-[inset_0_-20px_40px_rgba(0,0,0,0.1)]">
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
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 sm:p-7 rounded-xl w-32 sm:w-36 text-center transform transition-all hover:translate-y-[-4px] hover:shadow-2xl duration-300">
                  <div className="text-3xl sm:text-4xl font-black text-white">{connections.length}</div>
                  <div className="text-[9px] sm:text-[10px] text-emerald-100 uppercase tracking-widest mt-2 font-black">Connections</div>
                </div>
                <div className="bg-white/10 backdrop-blur-xl border border-white/20 p-6 sm:p-7 rounded-xl w-32 sm:w-36 text-center transform transition-all hover:translate-y-[-4px] hover:shadow-2xl duration-300">
                  <div className="text-3xl sm:text-4xl font-black text-emerald-100">{receivedRequests.length}</div>
                  <div className="text-[9px] sm:text-[10px] text-emerald-100 uppercase tracking-widest mt-2 font-black">Interests</div>
                </div>
              </div>
            </div>
          </div>

          {/* Luminous Decorative Elements */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-white opacity-10 rounded-full blur-[120px] -mr-48 -mt-48"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-300/20 rounded-full blur-3xl -ml-24 -mb-24"></div>
        </div>

        {/* Search & Tabs Container */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-10 mb-20 relative z-20">
          <div className="bg-white rounded-xl shadow-xl shadow-slate-200/50 p-4 sm:p-6 md:p-8 border border-slate-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-6 mb-6">
              <div className="relative flex-1 max-w-full md:max-w-md">
                <Icon name="Search" className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name or designation..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-2.5 md:py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-all"
                />
              </div>
            </div>

            <Tabs defaultValue="connections" className="w-full">
              <div className="sticky top-[83px] md:top-[88px] z-30 bg-white py-2 sm:py-3 mb-4 border-b border-slate-100">
                <TabsList className="flex flex-wrap justify-center gap-2 p-1 bg-slate-100 rounded-2xl overflow-x-auto no-scrollbar whitespace-nowrap">
                  <TabsTrigger value="connections" className="flex-shrink-0 rounded-xl px-4 sm:px-6 py-2 font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all md:text-sm text-xs">
                    Active Connections
                  </TabsTrigger>
                  <TabsTrigger value="received" className="flex-shrink-0 rounded-xl px-4 sm:px-6 py-2 font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all md:text-sm text-xs">
                    Interest Received {receivedRequests.length > 0 && <span className="ml-2 bg-teal-500 text-white px-1.5 rounded-md text-[10px]">{receivedRequests.length}</span>}
                  </TabsTrigger>
                  <TabsTrigger value="sent" className="flex-shrink-0 rounded-xl px-4 sm:px-6 py-2 font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all md:text-sm text-xs">
                    Interests Sent
                  </TabsTrigger>
                  <TabsTrigger value="feed" className="flex-shrink-0 rounded-xl px-4 sm:px-6 py-2 font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm transition-all md:text-sm  text-xs">
                    Community Feed
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="connections">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filterUsers(connections).length > 0 ? (
                    filterUsers(connections).map(conn => {
                      const otherUser = getOtherUser(conn);
                      return (
                        <UserCard
                          key={conn._id}
                          user={otherUser}
                          currentUserId={currentUserId}
                          connectionStatus="accepted"
                          onChat={() => handleChat(conn.conversationId)}
                        />
                      );
                    })
                  ) : (
                    <div className="col-span-full md:py-24 py-4 px-2 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Icon name="UsersThemeColour" className="w-8 h-8 text-teal-400" />
                      </div>
                      <h3 className="md:text-xl text-lg font-semibold text-slate-800">Start Building Your Network</h3>
                      <p className="text-slate-400 mt-2 max-w-xs mx-auto">Visit venues and check-in to discover other professionals working there.</p>
                      <Button className="mt-6 bg-primary pb-2 text-white px-6 rounded-xl font-semibold transition-all">Explore Venues</Button>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="received">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filterUsers(receivedRequests).length > 0 ? (
                    filterUsers(receivedRequests).map(conn => (
                      <div key={conn._id} className="relative">
                        <UserCard
                          user={conn.fromUser}
                          currentUserId={currentUserId}
                          connectionStatus="pending"
                          hideActionButton={true}
                        />
                        <div className="absolute top-4 right-4 flex gap-2">
                          <button
                            onClick={() => handleRespond(conn._id, 'accept')}
                            className="bg-teal-500 text-white px-3 py-1.5 text-[10px] font-black rounded-lg shadow-lg shadow-teal-500/20 hover:scale-105 transition-all"
                          >
                            APPROVE
                          </button>
                          <button
                            onClick={() => handleRespond(conn._id, 'ignore')}
                            className="bg-white text-slate-400 border border-slate-100 px-3 py-1.5 text-[10px] font-black rounded-lg hover:bg-slate-50 transition-all"
                          >
                            IGNORE
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full md:py-24 py-4 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Icon name="Bell" className="w-8 h-8 text-teal-400" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800">No New Interests</h3>
                      <p className="text-slate-400 mt-2 max-w-xs mx-auto">When other professionals want to connect with you, they'll appear here.</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="sent">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filterUsers(sentRequests).length > 0 ? (
                    filterUsers(sentRequests).map(conn => (
                      <UserCard
                        key={conn._id}
                        user={conn.toUser}
                        currentUserId={currentUserId}
                        connectionStatus="pending"
                      />
                    ))
                  ) : (
                    <div className="col-span-full md:py-24 py-4 px-2 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-slate-100">
                        <Icon name="Search" className="w-8 h-8 text-teal-400" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800">Expand Your Reach</h3>
                      <p className="text-slate-400 mt-2 max-w-xs mx-auto">Found someone interesting? Send them a connection interest from the venue networking tab.</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="feed">
                <div className="mt-4">
                  <CommunityFeed
                    canPost={hasActiveSubscription || hasAnyActiveBooking}
                    mode="global"
                    venueId={activeVenueId}
                  />
                  {!activeVenueId && hasActiveSubscription && (
                    <p className="text-[11px] text-slate-400 mt-4 text-center px-6">
                      You are posting to the Global Network. Check-in at a venue to tag your location!
                    </p>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Luminous Bottom Banner */}
          <div className="mt-8 p-6 sm:p-10 bg-gradient-to-r from-slate-50 to-white rounded-xl border border-slate-200 shadow-xl shadow-slate-200/40 flex flex-col md:flex-row items-center md:items-center justify-between gap-6 md:gap-8 overflow-hidden relative group text-center md:text-left">

            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-[80px] -mr-32 -mt-32 transition-all group-hover:bg-teal-500/10"></div>

            {/* Content */}
            <div className="flex flex-col items-center md:items-start gap-4 relative z-10 w-full">

              {/* Icon */}
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#20B08E]/10 rounded-xl flex items-center justify-center border border-[#20B08E]/20 shadow-inner">
                <Icon name="SecuredPayment" className="w-6 h-6 sm:w-8 sm:h-8 text-[#20B08E]" />
              </div>

              {/* Text */}
              <div>
                <h4 className="text-slate-800 font-semibold text-lg sm:text-xl tracking-tight">
                  Your Privacy is Protected
                </h4>
                <p className="text-slate-500 mt-1 text-sm sm:text-base font-medium leading-relaxed">
                  Your professional details are only shared with connections you've explicitly approved. WorkLeisure ensures secure encrypted networking.
                </p>
              </div>

            </div>

            {/* Button */}
            <button 
              onClick={() => setShowPrivacyModal(true)}
              className="w-full md:w-auto relative z-10 px-4 md:px-8 py-2 md:py-3.5 bg-primary text-white rounded-lg font-bold hover:shadow-xl hover:shadow-slate-900/20 active:scale-95 transition-all text-sm"
            >
              Privacy Portal
            </button>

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
