import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { 
  useGetConnectionsQuery, 
  useRespondToConnectionMutation,
  useBlockConnectionMutation
} from '../../store/services/communityApi';
import { setActiveConversation, setWidgetOpen } from '../../store/slices/chatSlice';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/features/BookingOverview/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/features/BookingOverview/ui/card';
import Loading from '../../components/Loading';
import UserCard from './UserCard';
import toastService from '../../utils/toastService';
import Icon from '../../components/Icon/Icon';
import Button from '@/components/common/Button';
import BookingHeader from '@/components/BookingHeader';

// Re-using Tabs from the UI directory

const CommunityDashboard = () => {
  const dispatch = useDispatch();
  const { data: acceptedData, isLoading: loadingAccepted } = useGetConnectionsQuery('accepted');
  const { data: receivedData, isLoading: loadingReceived } = useGetConnectionsQuery('received');
  const { data: sentData, isLoading: loadingSent } = useGetConnectionsQuery('sent');
  
  const [respond] = useRespondToConnectionMutation();
  const [blockUser] = useBlockConnectionMutation();

  const handleChat = (conversationId) => {
    if (conversationId) {
      dispatch(setActiveConversation(conversationId));
      dispatch(setWidgetOpen(true));
    } else {
      toastService.info('Starting conversation...');
      // If conversationId is missing, ChatWidget will auto-fetch or show list
      dispatch(setWidgetOpen(true));
    }
  };

  const handleRespond = async (connectionId, action) => {
    try {
      await respond({ connectionId, action }).unwrap();
      toastService.success(action === 'accept' ? 'Connection accepted!' : 'Request ignored');
    } catch (err) {
      toastService.error(err?.data?.message || 'Failed to respond');
    }
  };

  const handleBlock = async (connectionId) => {
    if (window.confirm('Are you sure you want to block this user?')) {
      try {
        await blockUser(connectionId).unwrap();
        toastService.success('User blocked');
      } catch (err) {
        toastService.error(err?.data?.message || 'Failed to block user');
      }
    }
  };

  if (loadingAccepted || loadingReceived || loadingSent) return <Loading />;

  const connections = acceptedData?.data || [];
  const receivedRequests = receivedData?.data || [];
  const sentRequests = sentData?.data || [];

  return (
    <div className="flex flex-col h-full">
      <BookingHeader title="Networking Hub" />
      
      <div className="flex-1 overflow-y-auto max-w-5xl mx-auto px-4 py-8 w-full">
        <div className="mb-8">
          <p className="text-gray-500">Manage your professional relationships and connection interests.</p>
        </div>

      <Tabs defaultValue="connections" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8 bg-gray-100 p-1 rounded-2xl">
          <TabsTrigger value="connections" className="rounded-xl py-3 font-bold">
            Connections ({connections.length})
          </TabsTrigger>
          <TabsTrigger value="received" className="rounded-xl py-3 font-bold">
            Received ({receivedRequests.length})
          </TabsTrigger>
          <TabsTrigger value="sent" className="rounded-xl py-3 font-bold">
            Sent ({sentRequests.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="connections">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {connections.length > 0 ? (
              connections.map(conn => {
                const otherUser = conn.fromUser?._id === undefined ? conn.toUser : conn.fromUser; 
                return (
                  <UserCard 
                    key={conn._id} 
                    user={otherUser} 
                    connectionStatus="accepted"
                    onChat={() => handleChat(conn.conversationId)}
                  />
                );
              })
            ) : (
              <div className="col-span-2 py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                <Icon name="UsersThemeColour" className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-400">No active connections yet</h3>
                <p className="text-sm text-gray-300 mt-1">Check in at venues to discover and connect with others.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="received">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {receivedRequests.length > 0 ? (
              receivedRequests.map(conn => (
                <div key={conn._id} className="relative group">
                   <UserCard 
                      user={conn.fromUser} 
                      connectionStatus="pending"
                      hideActionButton={true}
                   />
                   <div className="absolute top-4 right-4 flex gap-2">
                     <Button 
                        onClick={() => handleRespond(conn._id, 'accept')}
                        className="bg-primary white-text px-4 py-1.5 text-xs font-bold rounded-lg shadow-sm hover:scale-105 transition"
                     >
                        Accept
                     </Button>
                     <Button 
                        onClick={() => handleRespond(conn._id, 'ignore')}
                        variant="outline"
                        className="bg-white text-gray-400 border-gray-200 px-4 py-1.5 text-xs font-bold rounded-lg hover:bg-gray-50 transition"
                     >
                        Ignore
                     </Button>
                   </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                <Icon name="Bell" className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-400">No pending interests</h3>
                <p className="text-sm text-gray-300 mt-1">New connection requests will appear here.</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="sent">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sentRequests.length > 0 ? (
              sentRequests.map(conn => (
                <UserCard 
                  key={conn._id}
                  user={conn.toUser} 
                  connectionStatus="pending"
                />
              ))
            ) : (
              <div className="col-span-2 py-20 text-center bg-white rounded-3xl border border-dashed border-gray-200">
                <Icon name="Search" className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-gray-400">No interests sent</h3>
                <p className="text-sm text-gray-300 mt-1">Explore community members at venues to start connecting.</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Spam/Blocking Info */}
      <div className="mt-12 p-6 bg-gray-50 rounded-3xl border border-gray-100 flex items-center justify-between">
         <div className="flex items-center gap-4">
           <div className="p-3 bg-white rounded-2xl shadow-sm">
             <Icon name="SecuredPayment" className="w-10 h-10 text-primary" />
           </div>
           <div>
             <h4 className="font-bold text-gray-800">Privacy & Safety</h4>
             <p className="text-xs text-gray-500">Only people you accept can see your contact links and start a chat.</p>
           </div>
         </div>
         <Button variant="ghost" className="text-primary text-xs font-bold">
           Learn More
         </Button>
      </div>
      </div>
    </div>
  );
};

export default CommunityDashboard;
