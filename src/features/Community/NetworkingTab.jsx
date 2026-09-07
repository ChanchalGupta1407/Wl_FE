import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  useGetPeopleAtVenueQuery, 
  useCheckInMutation, 
  useCheckOutMutation, 
  useSendConnectionRequestMutation 
} from '../../store/services/communityApi';
import { getSocket } from '../../utils/socketService';
import { Card, CardContent, CardHeader, CardTitle } from '../BookingOverview/ui/card';
import Loading from '../../components/Loading';
import UserCard from './UserCard';
import Button from '../../components/common/Button';
import toastService from '../../utils/toastService';
import Icon from '../../components/Icon/Icon';
import CommunityFeed from './CommunityFeed';
import { useLazyGetEntityGroupChatQuery } from '../../store/services/communityApi';
import { useGetConfirmedBookingsForEntityQuery } from '../../store/services/bookingApi';
import { useGetSubscriptionStatusQuery } from '../../store/services/subscriptionApi';
import { useNavigate } from 'react-router-dom';
import NetworkingChatOverlay from './NetworkingChatOverlay';

import { Tabs, TabsList, TabsTrigger, TabsContent } from '../BookingOverview/ui/tabs';
import { setActiveConversation, setWidgetOpen } from '../../store/slices/chatSlice';

const NetworkingTab = ({ venueId, venueName }) => {
  const currentUserId = useSelector((s) => s.auth?.user?.id || s.auth?.user?._id);
  const isAuthenticated = useSelector((s) => s.auth?.isAuthenticated);
  
  const { data: confirmedBookingsData, isLoading: isLoadingBookings } = useGetConfirmedBookingsForEntityQuery(venueId, {
    skip: !venueId || !isAuthenticated,
  });
  const { data: subscriptionData, isLoading: isLoadingSubscription } = useGetSubscriptionStatusQuery(undefined, {
    skip: !isAuthenticated,
  });

  const hasActiveBooking = confirmedBookingsData?.hasConfirmedBooking || false;
  const hasActiveSubscription = subscriptionData?.data?.status === 'active' || subscriptionData?.data?.active;
  const canAccessNetworking = hasActiveBooking || hasActiveSubscription;

  const { data: peopleData, isLoading, refetch, error: peopleError } = useGetPeopleAtVenueQuery(venueId, {
    skip: !venueId || !isAuthenticated || !canAccessNetworking,
  });
  
  const isGated = peopleError?.status === 403 || !isAuthenticated || !canAccessNetworking;
  
  const [checkIn] = useCheckInMutation();
  const [checkOut] = useCheckOutMutation();
  const [sendRequest] = useSendConnectionRequestMutation();
  const [getEntityGroupChat, { isLoading: isChatLoading }] = useLazyGetEntityGroupChatQuery();

  const [isOptedIn, setIsOptedIn] = useState(false);
  const [showChatOverlay, setShowChatOverlay] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleChat = (user) => {
    if (user.conversationId) {
      dispatch(setActiveConversation(user.conversationId));
      dispatch(setWidgetOpen(true));
    } else {
      dispatch(setWidgetOpen(true));
    }
  };

  const unreadCount = useSelector(state => {
    if (!activeConversationId) return 0;
    const conv = state.chat?.conversations?.find(c => c._id === activeConversationId);
    return conv ? (conv.unreadCount || 0) : 0;
  });

  // Auto-fetch conversationId for the entity chat
  useEffect(() => {
    const fetchChatId = async () => {
      if (venueId && isAuthenticated && canAccessNetworking && !activeConversationId) {
        try {
          const response = await getEntityGroupChat(venueId).unwrap();
          if (response.data?.conversationId) {
            setActiveConversationId(response.data.conversationId);
          }
        } catch (err) {
          if (err?.status !== 403) {
            console.error("Failed to pre-fetch group chat ID", err);
          }
        }
      }
    };
    
    // Only attempt fetch after access data is loaded
    if (!isLoadingBookings && !isLoadingSubscription) {
      fetchChatId();
    }
  }, [venueId, isAuthenticated, getEntityGroupChat, activeConversationId, canAccessNetworking, isLoadingBookings, isLoadingSubscription]);

  // Listen for socket events
  useEffect(() => {
    const socket = getSocket();
    if (socket && venueId && isAuthenticated) {
      const room = `community:venue:${venueId}`;
      socket.emit('joinRoom', room);
      
      const handlePresenceUpdate = (data) => {
        console.log('Networking Presence Update:', data);
        refetch(); 
      };

      socket.on('community:presenceUpdate', handlePresenceUpdate);

      return () => {
        socket.off('community:presenceUpdate', handlePresenceUpdate);
        socket.emit('leaveRoom', room);
      };
    }
  }, [venueId, refetch, isAuthenticated]);

  // Check if current user is in hereNow list
  useEffect(() => {
    if (peopleData?.data && currentUserId) {
      // Check if backend tells us we are checked in, OR fallback to checking hereNow
      const isHere = peopleData.data.isCurrentUserActive || (peopleData.data.hereNow && peopleData.data.hereNow.some(u => String(u._id) === String(currentUserId)));
      setIsOptedIn(isHere);
    }
  }, [peopleData, currentUserId]);

  const handleCheckIn = async () => {
    try {
      await checkIn({ entityId: venueId }).unwrap();
      setIsOptedIn(true);
      toastService.success('You are now visible to others at this venue today');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to check in');
    }
  };

  const handleCheckOut = async () => {
    try {
      await checkOut({ entityId: venueId }).unwrap();
      setIsOptedIn(false);
      toastService.success('Your visibility is now hidden');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to check out');
    }
  };

  const handleConnect = async (toUserId) => {
    if (!isAuthenticated) {
      toastService.info('Please sign in to connect with others');
      return;
    }
    try {
      await sendRequest({ toUserId, venueId }).unwrap();
      toastService.success('Connection request sent!');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to send request');
    }
  };

  const handleOpenGroupChat = async () => {
    if (!isAuthenticated) {
      toastService.info('Please sign in to join the group chat');
      return;
    }
    try {
      const response = await getEntityGroupChat(venueId).unwrap();
      const conversationId = response.data?.conversationId;
      if (conversationId) {
        setActiveConversationId(conversationId);
        setShowChatOverlay(true);
      }
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to open group chat');
    }
  };

  if (isLoading || isLoadingBookings || isLoadingSubscription) return <Loading />;

  if (isGated) {
    const upcomingBooking = confirmedBookingsData?.bookings?.find(b => b.isUpcoming);
    
    if (upcomingBooking) {
      const startTime = new Date(upcomingBooking.starts_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      return (
        <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-fadeIn">
          <div className="w-24 h-24 bg-emerald-50 text-[#0d9488] rounded-3xl flex items-center justify-center mb-8 shadow-inner border border-emerald-100">
            <Icon name="TimeClock" className="w-12 h-12" fallback={<span className="text-3xl">⏳</span>} />
          </div>
          <h3 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">
            Access Pending
          </h3>
          <p className="text-slate-500 max-w-md mb-10 font-medium leading-relaxed">
            You're all set! Your networking access will unlock automatically 30 minutes before your booking starts at <span className="text-[#0d9488] font-bold">{startTime}</span>.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm mx-auto">
            <Button 
              onClick={() => refetch()}
              className="flex-1 bg-[#0d9488] text-white py-4 rounded-xl font-bold shadow-xl shadow-teal-500/20 hover:shadow-2xl hover:-translate-y-0.5 transition-all"
            >
              Refresh Status
            </Button>
          </div>
        </div>
      );
    }

    const neededTier = peopleError?.data?.neededTier || 'Premium';
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-fadeIn">
        <div className="w-24 h-24 bg-amber-50 text-amber-500 rounded-3xl flex items-center justify-center mb-8 shadow-inner border border-amber-100">
          <Icon name="SecuredPayment" className="w-12 h-12" />
        </div>
        <h3 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">
          Exclusive Feature
        </h3>
        <p className="text-slate-500 max-w-md mb-10 font-medium leading-relaxed">
          Networking and community features are reserved for members with <span className="text-[#0d9488] font-bold">{neededTier}</span> plans or an active booking at this venue.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full max-w-sm">
          {!isAuthenticated ? (
            <Button 
              onClick={() => navigate('/signin')}
              className="flex-1 bg-[#0d9488] text-white py-4 rounded-xl font-bold shadow-xl shadow-teal-500/20 hover:shadow-2xl hover:-translate-y-0.5 transition-all"
            >
              Login / Register
            </Button>
          ) : (
            <Button 
              onClick={() => navigate('/working-professional/subscription-plans')}
              className="flex-1 bg-[#0d9488] text-white py-2 rounded-lg font-bold shadow-xl shadow-teal-500/20 hover:shadow-2xl hover:-translate-y-0.5 transition-all"
            >
              Upgrade to {neededTier}
            </Button>
          )}
          <Button 
            onClick={() => navigate(`/workspace/${venueId}`)}
            className="flex-1 bg-white text-slate-700 border-2 border-[#0d9488] py-2 rounded-lg font-bold hover:bg-slate-50 transition-all"
          >
            Book a Seat
          </Button>
        </div>
        <p className="mt-8 text-xs text-slate-400 font-bold uppercase tracking-widest">
          Join the community of 500+ professionals
        </p>
      </div>
    );
  }

  const { hereNow = [], regulars = [] } = peopleData?.data || {};
  const isCurrentlyVisible = isOptedIn;

  return (
    <div className="space-y-12 pt-8">
      {/* Premium Networking Hub Section */}
      <div className="bg-white border border-gray-400 rounded-lg p-10 shadow-2xl shadow-slate-200/50 relative overflow-hidden group transition-all hover:shadow-primary/5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-[#0d9488]/5 rounded-full blur-[100px] -mr-40 -mt-40 transition-all group-hover:bg-[#0d9488]/10"></div>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10 relative z-10">
          <div className="flex-1 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-4 mb-4">
              <div className="p-3 bg-[#0d9488]/10 rounded-lg shadow-sm border border-primary/10">
                <Icon name="UsersThemeColour" className="w-10 h-10 text-[#0d9488]" />
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Networking Hub</h3>
                <div className="flex items-center justify-center lg:justify-start gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-emerald-500 uppercase tracking-widest">{hereNow.length} Active Professionals</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-2xl font-medium">
              Connect with fellow WorkLeisure members currently at {venueName || 'this venue'}. Your profile is only visible to others while you are checked in.
            </p>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 tracking-tight">Networking Hub</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                {hereNow.length} Active {hereNow.length === 1 ? 'Professional' : 'Professionals'}
              </span>
            </div>
          </div>
        </div>
        {isCurrentlyVisible && (
          <span className="flex items-center gap-1.5 text-[9px] text-emerald-500 font-bold bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 tracking-widest uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            You&apos;re Visible
          </span>
        )}
      </div>

      <Tabs defaultValue="hub" className="w-full">
        <TabsList className="flex justify-start sm:justify-center items-center gap-4 px-4 mb-8 border-b-2 border-slate-50 pb-0 bg-transparent">
          <TabsTrigger value="hub" className="group text-xs px-3 flex items-center gap-2">
            Present Now
            <span className="flex items-center gap-1 text-[9px] bg-emerald-50 text-emerald-600 group-data-[state=active]:bg-white/30 group-data-[state=active]:text-white group-data-[state=active]:border-transparent px-2 py-0.5 rounded-full border border-emerald-100 font-bold transition-all">
              {hereNow.length > 0 ? (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 group-data-[state=active]:bg-white animate-pulse" />
              ) : (
                <span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-data-[state=active]:bg-white/50" />
              )}
              {hereNow.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="feed" className="text-xs px-3">Networking Feed</TabsTrigger>
          <TabsTrigger value="chat" className="text-xs px-3 relative flex items-center gap-2">
            Venue Chat
            {unreadCount > 0 && (
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hub" className="animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Here Now */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100/60 mb-2">
                <h3 className="text-[13px] font-bold text-slate-800 uppercase tracking-wider flex items-center gap-3">
                   People Here Now
                   <span className="flex items-center gap-1.5 text-[9px] bg-emerald-50 text-emerald-600 px-2.5 py-1 rounded-md border border-emerald-100 font-bold tracking-widest shadow-sm">
                     <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                     LIVE
                   </span>
                </h3>
              </div>
              <div className="space-y-4">
                {hereNow.length > 0 ? (
                  hereNow.map(user => (
                    <UserCard 
                      key={user._id} 
                      user={user} 
                      currentUserId={currentUserId} 
                      onConnect={handleConnect}
                      onChat={() => handleChat(user)}
                      connectionStatus={user.connectionStatus}
                      isLocalPresence={true}
                    />
                  ))
                ) : (
                  <div className="bg-gradient-to-b from-slate-50 to-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center transition-all hover:shadow-md">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-teal-500/5 group-hover:bg-teal-500/10 transition-colors"></div>
                      <Icon name="GlobeICON" className="w-8 h-8 text-teal-600 relative z-10" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Be the first to check in</p>
                    <p className="text-sm text-slate-500 mt-2 font-medium">Network with others working here today.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Regulars */}
            <div className="space-y-6">
              <div className="px-2 pb-2 border-b border-slate-100/60 mb-2">
                <h3 className="text-[13px] font-bold text-slate-800 uppercase tracking-wider">Regular Visitors</h3>
              </div>
              <div className="space-y-4">
                {regulars.length > 0 ? (
                  regulars.map(user => (
                    <UserCard 
                      key={user._id} 
                      user={user} 
                      currentUserId={currentUserId} 
                      onConnect={handleConnect}
                      onChat={() => handleChat(user)}
                      connectionStatus={user.connectionStatus}
                    />
                  ))
                ) : (
                  <div className="bg-gradient-to-b from-slate-50 to-white rounded-3xl p-16 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center transition-all hover:shadow-md">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6 relative overflow-hidden group">
                      <div className="absolute inset-0 bg-amber-500/5 group-hover:bg-amber-500/10 transition-colors"></div>
                      <Icon name="StarFilled" className="w-8 h-8 text-amber-400 relative z-10" />
                    </div>
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">No regulars yet</p>
                    <p className="text-sm text-slate-500 mt-2 font-medium">Regular activity appears after multiple visits.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="feed" className="animate-in fade-in duration-500">
          <CommunityFeed venueId={venueId} canPost={canAccessNetworking} mode="venue" />
        </TabsContent>

        <TabsContent value="chat" className="animate-in fade-in duration-500">
          <div className="max-w-4xl mx-auto px-2 sm:px-0">
            <div className="bg-white border border-slate-400 rounded-lg p-4 sm:p-6 shadow-2xl shadow-slate-200/40">
              <NetworkingChatOverlay 
                conversationId={activeConversationId}
                venueId={venueId}
                venueName={venueName}
                isEmbedded={true}
              />
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="h-20" /> {/* Bottom Spacing */}

      {showChatOverlay && activeConversationId && (
        <NetworkingChatOverlay 
          conversationId={activeConversationId}
          venueId={venueId}
          venueName={venueName || 'Networking'}
          onClose={() => setShowChatOverlay(false)}
        />
      )}
    </div>
  );
};

export default NetworkingTab;
