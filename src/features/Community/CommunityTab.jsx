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

const CommunityTab = ({ venueId }) => {
  const currentUserId = useSelector((s) => s.auth?.user?._id);
  const isAuthenticated = useSelector((s) => s.auth?.isAuthenticated);
  
  const { data: peopleData, isLoading, refetch } = useGetPeopleAtVenueQuery(venueId, {
    skip: !venueId,
  });
  
  const [checkIn] = useCheckInMutation();
  const [checkOut] = useCheckOutMutation();
  const [sendRequest] = useSendConnectionRequestMutation();

  const [isOptedIn, setIsOptedIn] = useState(false);

  // Listen for socket events
  useEffect(() => {
    const socket = getSocket();
    if (socket && venueId) {
      const room = `community:venue:${venueId}`;
      socket.emit('joinRoom', room);
      
      const handlePresenceUpdate = (data) => {
        console.log('Community Presence Update:', data);
        refetch(); // Simplest way to keep UI in sync; could be optimized later
      };

      socket.on('community:presenceUpdate', handlePresenceUpdate);

      return () => {
        socket.off('community:presenceUpdate', handlePresenceUpdate);
        socket.emit('leaveRoom', room);
      };
    }
  }, [venueId, refetch]);

  // Check if current user is in hereNow list
  useEffect(() => {
    if (peopleData?.data?.hereNow && currentUserId) {
      const isHere = peopleData.data.hereNow.some(u => u._id === currentUserId);
      // Wait, peopleData.data.hereNow filters current user out in backend for the "Discovery" list
      // So I should check if the user has an active presence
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

  if (isLoading) return <Loading />;

  const { hereNow = [], regulars = [] } = peopleData?.data || {};
  const isCurrentlyVisible = isOptedIn; // Ideally this should be server-driven

  return (
    <div className="space-y-8">
      {/* Visibility Toggle Section */}
      <div className="bg-primary/5 border border-primary/10 rounded-[2rem] p-6 lg:p-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white rounded-xl shadow-sm border border-primary/10">
                <Icon name="UsersThemeColour" className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-xl font-black text-slate-800">Community Visibility</h3>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed max-w-2xl font-medium">
              When active, other WorkLeisure members checked in here today can see your professional profile and express interest to connect.
            </p>
          </div>
          <div className="flex-shrink-0 w-full md:w-auto">
             {isCurrentlyVisible ? (
               <Button onClick={handleCheckOut} className="w-full bg-white text-red-500 border border-red-100 px-6 py-2.5 text-xs font-black uppercase tracking-widest rounded-xl shadow-sm hover:bg-red-50 transition-all">
                 Hide My Profile
               </Button>
             ) : (
               <Button onClick={handleCheckIn} className="w-full bg-primary white-text px-8 py-3 text-xs font-black uppercase tracking-widest rounded-xl shadow-lg transform hover:scale-[1.02] active:scale-95 transition-all">
                 I'm Working Here
               </Button>
             )}
          </div>
        </div>
      </div>

      {/* Discovery Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Here Now */}
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight flex items-center gap-2">
               People Here Now
               <span className="flex items-center gap-1.5 text-[10px] bg-green-50 text-green-500 px-2.5 py-1 rounded-full border border-green-100 font-black tracking-widest">
                 <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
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
              <div className="bg-gray-50 rounded-2xl p-8 text-center border border-dashed border-gray-200">
                <Icon name="Users" className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-400">Be the first to check in today!</p>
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
              <div className="bg-slate-50/50 rounded-[2rem] p-12 text-center border-2 border-dashed border-slate-100 flex flex-col items-center justify-center">
                <div className="p-4 bg-white rounded-2xl shadow-sm mb-4">
                  <Icon name="StarFilled" className="w-8 h-8 text-amber-400" />
                </div>
                <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No regulars identified yet</p>
                <p className="text-xs text-slate-300 mt-2">Activity patterns appear after multiple visits.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="h-20" /> {/* Bottom Spacing */}
    </div>
  );
};

export default CommunityTab;
