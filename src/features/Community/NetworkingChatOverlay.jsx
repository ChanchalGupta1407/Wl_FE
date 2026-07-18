import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { getSocket } from '../../utils/socketService';
import { useGetConversationMessagesQuery } from '../../store/services/api';
import { useGetConfirmedBookingsForEntityQuery } from '../../store/services/bookingApi';
import { useGetSubscriptionStatusQuery } from '../../store/services/subscriptionApi';
import Icon from '../../components/Icon/Icon';
import Loading from '../../components/Loading';
import toastService from '../../utils/toastService';

const NetworkingChatOverlay = ({ conversationId, venueName, venueId, onClose, isEmbedded = false }) => {
  const [message, setMessage] = useState('');
  const [localMessages, setLocalMessages] = useState([]);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 640);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  const messagesEndRef = useRef(null);
  const { user } = useSelector((state) => state.auth);
  const isAuthenticated = useSelector((s) => s.auth?.isAuthenticated);
  const currentUserId = user?._id || user?.id;

  // Access control queries
  const { data: confirmedBookingsData, isLoading: isLoadingBookings } = useGetConfirmedBookingsForEntityQuery(venueId, {
    skip: !venueId || !isAuthenticated,
  });
  const { data: subscriptionData, isLoading: isLoadingSubscription } = useGetSubscriptionStatusQuery(undefined, {
    skip: !isAuthenticated,
  });

  const hasActiveBooking = confirmedBookingsData?.hasConfirmedBooking || false;
  const hasActiveSubscription = subscriptionData?.data?.status === 'active' || subscriptionData?.data?.active;
  const canChat = hasActiveBooking || hasActiveSubscription;

  const { data: history, isLoading, refetch } = useGetConversationMessagesQuery(
    { conversationId },
    { skip: !conversationId, refetchOnMountOrArgChange: true }
  );

  useEffect(() => {
    if (history?.body) {
      setLocalMessages(history.body);
    }
  }, [history]);

  useEffect(() => {
    const socket = getSocket();
    if (socket && conversationId) {
      socket.emit('joinConversation', conversationId);

      const handleNewMessage = (msg) => {
        if (msg.conversation === conversationId || msg.conversation?._id === conversationId) {
          setLocalMessages((prev) => [...prev, msg]);
        }
      };

      socket.on('receiveMessage', handleNewMessage);
      return () => {
        socket.off('receiveMessage', handleNewMessage);
      };
    }
  }, [conversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [localMessages]);

  // Scroll lock on mobile when not embedded
  useEffect(() => {
    if (!isEmbedded && isMobile) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => document.body.classList.remove('no-scroll');
  }, [isEmbedded, isMobile]);

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!message.trim()) return;

    if (!canChat) {
      toastService.info(
        'You need an active booking at this venue or a WorkLeisure subscription plan to send messages.'
      );
      return;
    }

    const socket = getSocket();
    if (socket) {
      socket.emit('sendMessage', {
        conversationId,
        content: message.trim(),
        clientId: Date.now().toString(),
      });
      setMessage('');
    }
  };

  const handleInputFocus = () => {
    if (!canChat) {
      toastService.info(
        'Book a seat at this venue or get a WorkLeisure subscription to chat with the community!'
      );
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderAvatar = (name) => {
    return (
      <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center bg-[#0d9488] text-white font-bold text-[10px] shadow-sm border-2 border-white">
        {name?.charAt(0)?.toUpperCase() || 'U'}
      </div>
    );
  };

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-[100] bg-black/20 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 shadow-2xl">
          <Loading />
        </div>
      </div>
    );
  }

  if (isLoading) {
    if (isEmbedded) return <div className="h-96 flex items-center justify-center bg-white rounded-3xl shadow-sm border border-slate-100"><Loading /></div>;
    return (
      <div className="fixed inset-0 z-[100] bg-black/20 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 shadow-2xl">
          <Loading />
        </div>
      </div>
    );
  }

  const chatContent = (
    <div 
      className={`flex flex-col overflow-hidden relative ${
        isEmbedded 
          ? 'w-full h-full min-h-[500px] sm:min-h-[600px] border border-slate-100 shadow-sm rounded-3xl bg-white' 
          : 'w-full max-w-lg h-full sm:h-[85vh] bg-white shadow-2xl sm:rounded-[2rem]'
      }`}
      style={!isEmbedded ? { animation: 'slideInUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)' } : {}}
    >
      {/* WL-Themed Header - Simple but Premium */}
      <div className="flex items-center p-4 bg-white border-b border-gray-100 shadow-sm z-10">
        {!isEmbedded && (
          <button
            onClick={onClose}
            className="mr-3 p-2 rounded-xl hover:bg-gray-50 text-slate-800 transition-colors"
          >
            <Icon name="LeftArrow" className="w-6 h-6" />
          </button>
        )}
        
        <div className="flex-1 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center bg-[#0d9488]/10 text-white shadow-lg">
            <Icon name="Comment" className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest truncate">
              {venueName || 'Community'}
            </h4>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                {localMessages.length} Messages • Group Chat
              </span>
            </div>
          </div>
        </div>
        
        {( !isEmbedded || isMobile ) && (
          <button 
            onClick={onClose} 
            className="p-2 rounded-xl hover:bg-gray-50 text-slate-400 transition-all active:scale-90"
            title="Close Chat"
          >
             <Icon name="Close" className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Access Control Notice - Clean Integrated Design */}
      {!canChat && (
        <div className="px-4 py-2.5 bg-gradient-to-r from-slate-800 to-slate-700 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
             <Icon name="StarFilled" className="w-4 h-4 text-amber-400" />
             <p className="text-[10px] font-bold uppercase tracking-widest opacity-90">Read-Only Mode</p>
          </div>
          <p className="text-[9px] font-bold text-slate-400">Book a seat to unlock chat</p>
        </div>
      )}

      {/* Messages Area — matches ChatWidget's #f9fafb + Subtle Contrast */}
      <div className="flex-1 overflow-y-auto p-4 bg-[#f9fafb]" style={{
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(13, 148, 136, 0.2) transparent',
      }}>
        {localMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-40">
            <div className="p-6 bg-white rounded-3xl shadow-sm mb-4">
              <Icon name="Comment" className="w-12 h-12 text-slate-200" />
            </div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Digital Atrium Open</p>
            <p className="text-[10px] text-slate-300 mt-1">Start the conversation</p>
          </div>
        ) : (
          <div className="space-y-4">
            {localMessages.map((msg, idx) => {
              const isMe = (msg.sender?._id || msg.sender) === currentUserId;
              const senderName = msg.sender?.name || 'Member';
              const showAvatar = !isMe && (idx === 0 || (localMessages[idx - 1]?.sender?._id || localMessages[idx - 1]?.sender) !== (msg.sender?._id || msg.sender));

              return (
                <div
                  key={msg._id || idx}
                  className={`flex ${isMe ? 'justify-end' : 'justify-start'} items-end gap-2`}
                >
                  {!isMe && (
                    <div className="w-8 flex-shrink-0">
                      {showAvatar ? renderAvatar(senderName) : <div className="w-8" />}
                    </div>
                  )}

                  <div
                    className={`message-bubble relative p-3 rounded-2xl max-w-[80%] shadow-sm transition-all ${
                      isMe
                        ? 'rounded-br-none text-white'
                        : 'bg-white text-slate-800 border border-slate-100 rounded-bl-none'
                    }`}
                    style={isMe ? {
                      background: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
                      boxShadow: '0 4px 15px rgba(13, 148, 136, 0.2)',
                    } : {
                      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.03)',
                    }}
                  >
                    {!isMe && showAvatar && (
                      <span className="block text-[10px] font-bold text-[#0d9488] uppercase tracking-tighter mb-1">
                        {senderName}
                      </span>
                    )}
                    <p className="text-sm leading-relaxed m-0 font-medium">{msg.content}</p>
                    <div className={`flex items-center justify-end mt-1 gap-1 ${isMe ? 'opacity-60' : 'opacity-40 text-slate-400'}`}>
                      <span className="text-[9px] font-bold">
                        {msg.createdAt ? formatTimestamp(msg.createdAt) : ''}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* WL-Themed Input Area */}
      <div className="p-4 sm:p-6 bg-white border-t border-gray-400 flex items-center gap-3">
        <div className={`flex-1 flex items-center bg-slate-50 border border-slate-100 rounded-lg px-4 py-1.5 transition-all focus-within:bg-white focus-within:border-[#0f766e]/30 focus-within:shadow-md ${
          !canChat ? 'opacity-60 grayscale' : ''
        }`}>
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(e)}
            onFocus={handleInputFocus}
            placeholder={canChat ? 'Write something...' : 'Booking required to chat'}
            disabled={!canChat}
            className="flex-1 bg-transparent border-none py-2.5 sm:py-3 text-sm font-semibold text-slate-700 outline-none placeholder:text-slate-300"
          />
          {!canChat && <Icon name="Lock" className="w-7 h-7 text-slate-300 ml-2" />}
        </div>
        
        <button
          onClick={handleSendMessage}
          disabled={!message.trim() || !canChat}
          className={`rounded-lg w-12 h-12 sm:w-14 sm:h-14 flex items-center justify-center transition-all shadow-lg ${
            message.trim() && canChat
              ? 'bg-gradient-to-r from-teal-400 to-teal-600 text-white hover:shadow-lg hover:scale-105 active:scale-95 shadow-teal-500/20'
              : 'bg-slate-100 text-slate-300 cursor-not-allowed shadow-none'
          }`}
        >
          <Icon name={message.trim() && canChat ? "SendWhite" : "Send"} className="w-5 h-5 sm:w-6 sm:h-6 translate-x-0.5" />
        </button>
      </div>
    </div>
  );

  if (isEmbedded) return chatContent;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-0 sm:p-4 bg-black/40 backdrop-blur-sm">
      {chatContent}
    </div>
  );
};

export default NetworkingChatOverlay;
