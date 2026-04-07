import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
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

const NetworkingTab = ({ venueId, venueName }) => {
  const currentUserId = useSelector((s) => s.auth?.user?._id);
  const isAuthenticated = useSelector((s) => s.auth?.isAuthenticated);
  
  const { data: peopleData, isLoading, refetch } = useGetPeopleAtVenueQuery(venueId, {
    skip: !venueId,
  });
  
  const [checkIn] = useCheckInMutation();
  const [checkOut] = useCheckOutMutation();
  const [sendRequest] = useSendConnectionRequestMutation();
  const [getEntityGroupChat, { isLoading: isChatLoading }] = useLazyGetEntityGroupChatQuery();

  const [isOptedIn, setIsOptedIn] = useState(false);
  const [showChatOverlay, setShowChatOverlay] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [hasAutomaticallyCheckedIn, setHasAutomaticallyCheckedIn] = useState(false);
  const navigate = useNavigate();

  // Auto-fetch conversationId for the entity chat
  useEffect(() => {
    const fetchChatId = async () => {
      if (venueId && isAuthenticated && !activeConversationId) {
        try {
          const response = await getEntityGroupChat(venueId).unwrap();
          if (response.data?.conversationId) {
            setActiveConversationId(response.data.conversationId);
          }
        } catch (err) {
          console.error("Failed to pre-fetch group chat ID", err);
        }
      }
    };
    fetchChatId();
  }, [venueId, isAuthenticated, getEntityGroupChat, activeConversationId]);

  // Access control queries
  const { data: confirmedBookingsData, isLoading: isLoadingBookings } = useGetConfirmedBookingsForEntityQuery(venueId, {
    skip: !venueId || !isAuthenticated,
  });
  const { data: subscriptionData, isLoading: isLoadingSubscription } = useGetSubscriptionStatusQuery(undefined, {
    skip: !isAuthenticated,
  });

  const hasActiveBooking = confirmedBookingsData?.hasConfirmedBooking || false;
  const hasActiveSubscription = subscriptionData?.data?.status === 'active' || subscriptionData?.data?.active;
  const canAccessNetworking = hasActiveBooking || hasActiveSubscription;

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

  // Check if current user is in hereNow list and handle automatic check-in
  useEffect(() => {
    if (peopleData?.data && currentUserId) {
      // Check if backend tells us we are checked in, OR fallback to checking hereNow
      const isHere = peopleData.data.isCurrentUserActive || (peopleData.data.hereNow && peopleData.data.hereNow.some(u => u._id === currentUserId));
      setIsOptedIn(isHere);

      // Automatic check-in for active bookers/subscribers if not already in and not manually opted out
      if (canAccessNetworking && !isHere && !hasAutomaticallyCheckedIn) {
        handleCheckIn();
        setHasAutomaticallyCheckedIn(true);
      }
    }
  }, [peopleData, currentUserId, canAccessNetworking, hasAutomaticallyCheckedIn]);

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

    const isCheckingAccess = isAuthenticated && (isLoadingBookings || isLoadingSubscription);
    if (isLoading || isCheckingAccess) return <Loading />;

  const { hereNow = [], regulars = [] } = peopleData?.data || {};
  const isCurrentlyVisible = isOptedIn;

  return (
    <div className="space-y-12 pt-8">
      {/* Premium Networking Hub Section */}
      <div className="bg-white border border-slate-100 rounded-3xl p-10 shadow-2xl shadow-slate-200/50 relative overflow-hidden group transition-all hover:shadow-primary/5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary/5 rounded-full blur-[100px] -mr-40 -mt-40 transition-all group-hover:bg-primary/10"></div>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-10 relative z-10">
          <div className="flex-1 text-center lg:text-left">
            <div className="flex items-center justify-center lg:justify-start gap-4 mb-4">
              <div className="p-3 bg-primary/10 rounded-2xl shadow-sm border border-primary/10">
                <Icon name="UsersThemeColour" className="w-10 h-10 text-primary" />
              </div>
              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Networking Hub</h3>
                <div className="flex items-center justify-center lg:justify-start gap-2 mt-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-black text-emerald-500 uppercase tracking-widest">{hereNow.length} Active Professionals</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-2xl font-medium">
              Connect with fellow WorkLeisure members currently at {venueName || 'this venue'}. Your profile is only visible to others while you are checked in.
            </p>
          </div>
          <div className="flex-shrink-0 w-full lg:w-auto flex flex-col sm:flex-row items-center gap-4">
             {/* <Button
                onClick={handleOpenGroupChat}
                disabled={isChatLoading}
                className="w-full sm:w-auto bg-slate-900 text-white px-10 py-4 text-xs font-black uppercase tracking-widest rounded-2xl shadow-2xl shadow-slate-900/20 hover:bg-slate-800 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-3 border border-slate-800"
             >
                <Icon name="Comment" className="w-5 h-5" />
                {isChatLoading ? 'Opening...' : 'Join Group Chat'}
             </Button> */}
             
             {isCurrentlyVisible ? (
                <Button 
                  onClick={handleCheckOut} 
                  className="w-full sm:w-auto bg-white text-slate-400 border-2 border-slate-100 px-8 py-4 text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-slate-50 hover:border-slate-200 transition-all group/btn flex items-center justify-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-slate-300 group-hover/btn:bg-slate-400 transition-colors"></span>
                  Hide Profile
                </Button>
              ) : (
                <Button 
                 onClick={handleCheckIn} 
                 disabled={!canAccessNetworking}
                 className={`w-full sm:w-auto px-12 py-4 text-xs font-black uppercase tracking-widest rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 ${
                   canAccessNetworking 
                     ? 'bg-[#20B08E] text-white shadow-[#20B08E]/20 hover:scale-[1.02] active:scale-95 hover:shadow-[#20B08E]/40' 
                     : 'bg-slate-50 text-slate-300 cursor-not-allowed border border-slate-100 shadow-none'
                 }`}
                >
                  <Icon name="CheckmarkWhite" className={`w-8 h-8 ${canAccessNetworking ? 'text-white' : 'text-slate-200'}`} />
                  {canAccessNetworking ? "I'm Working Here" : "Booking Required"}
                </Button>
              )}
          </div>
        </div>
      </div>

      <Tabs defaultValue="hub" className="w-full">
        <TabsList className="flex justify-start sm:justify-center items-center gap-6 px-4 mb-10 overflow-x-auto no-scrollbar border-b-2 border-slate-50 pb-0">
          <TabsTrigger value="hub" className="text-xs px-2">Present Now</TabsTrigger>
          <TabsTrigger value="feed" className="text-xs px-2">Networking Feed</TabsTrigger>
          <TabsTrigger value="chat" className="text-xs px-2">Venue Chat</TabsTrigger>
        </TabsList>

        <TabsContent value="hub" className="animate-in fade-in duration-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Here Now */}
            <div className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight flex items-center gap-3">
                   People Here Now
                   <span className="flex items-center gap-1.5 text-[9px] bg-emerald-50 text-emerald-500 px-3 py-1 rounded-full border border-emerald-100 font-black tracking-widest shadow-sm">
                     <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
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
                      connectionStatus={user.connectionStatus}
                      isLocalPresence={true}
                    />
                  ))
                ) : (
                  <div className="bg-slate-50/50 rounded-3xl p-16 text-center border-2 border-dashed border-slate-100 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6">
                      <Icon name="GlobeICON" className="w-8 h-8 text-slate-200" />
                    </div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Be the first to check in!</p>
                    <p className="text-xs text-slate-300 mt-2 font-bold">Network with others working here today.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Regulars */}
            <div className="space-y-6">
              <div className="px-2">
                <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">Regular Visitors</h3>
              </div>
              <div className="space-y-4">
                {regulars.length > 0 ? (
                  regulars.map(user => (
                    <UserCard 
                      key={user._id} 
                      user={user} 
                      currentUserId={currentUserId} 
                      onConnect={handleConnect}
                      connectionStatus={user.connectionStatus}
                    />
                  ))
                ) : (
                  <div className="bg-slate-50/50 rounded-3xl p-16 text-center border-2 border-dashed border-slate-100 flex flex-col items-center justify-center">
                    <div className="w-16 h-16 bg-white rounded-2xl shadow-sm border border-slate-100 flex items-center justify-center mb-6">
                      <Icon name="StarFilled" className="w-8 h-8 text-amber-100" />
                    </div>
                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No regulars yet</p>
                    <p className="text-xs text-slate-300 mt-2 font-bold">Regular activity appears after multiple visits.</p>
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
            <div className="bg-white border border-slate-100 rounded-3xl p-4 sm:p-6 shadow-2xl shadow-slate-200/40">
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
