import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getSocket } from '../utils/socketService';
import {
  setConversations,
  setActiveConversation,
  setMessages,
  addMessage,
  updateMessageStatus,
  setWidgetOpen,
} from '../store/slices/chatSlice';

import './ChatWidget.css';
import NewChatInterface from './NewChatInterface'; // Import NewChatInterface
import ParticipantManagement from './ParticipantManagement'; // Import ParticipantManagement
import { useGetConversationMessagesQuery } from '../store/services/api';
import { debounce } from 'lodash';
import toastService from '../utils/toastService';
import Icon from './Icon/Icon';
import Button from './common/Button';
import { MdChat } from 'react-icons/md';

const ChatWidget = () => {
  const dispatch = useDispatch();
  const { conversations, activeConversationId, messages, isWidgetOpen } = useSelector(
    (state) => state.chat,
  );
  const { user } = useSelector((state) => state.auth);
  const user_id = user?.id || user?._id;

  const [messageInput, setMessageInput] = useState('');
  const [isNewChatMode, setIsNewChatMode] = useState(false); // New state for new chat mode
  const [showParticipantManagement, setShowParticipantManagement] = useState(false); // State for participant management
  const messagesEndRef = useRef(null); // Ref for scrolling to bottom
  const messageDisplayRef = useRef(null); // Ref for message display scroll
  const [messagePage, setMessagePage] = useState(1);
  const [isTyping, setIsTyping] = useState(false); // Current user typing status
  const [typingUsers, setTypingUsers] = useState([]); // Other users typing
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 640);
  const [isDismissed, setIsDismissed] = useState(false); // State to dismiss the floating button

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const {
    data: conversationMessages,
    isLoading: isLoadingMessages,
    isFetching: isFetchingMessages,
    refetch,
  } = useGetConversationMessagesQuery(
    { conversationId: activeConversationId, page: messagePage },
    { skip: !activeConversationId },
  );

  useEffect(() => {
    if (activeConversationId && isWidgetOpen) {
      refetch(); // Force a re-fetch when activeConversationId changes and widget is open
    }
  }, [activeConversationId, isWidgetOpen, refetch]);

  // Scroll lock on mobile
  useEffect(() => {
    if (isWidgetOpen && isMobile) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
    return () => document.body.classList.remove('no-scroll');
  }, [isWidgetOpen, isMobile]);

  useEffect(() => {
    if (conversationMessages?.body) {
      const formattedMessages = conversationMessages.body.map((msg) => ({
        ...msg,
        timestamp: msg.createdAt, // Ensure timestamp property exists for rendering
      }));

      dispatch(
        setMessages({
          messages: formattedMessages,
          isInitialLoad: messagePage === 1,
        }),
      );
    }
  }, [conversationMessages, dispatch, messagePage]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (!isFetchingMessages) {
      scrollToBottom(); // Scroll to bottom on new messages or initial load
    }
  }, [messages, isFetchingMessages]);

  const handleScroll = useCallback(() => {
    if (messageDisplayRef.current) {
      const { scrollTop } = messageDisplayRef.current;
      if (
        scrollTop === 0 &&
        !isLoadingMessages &&
        !isFetchingMessages &&
        conversationMessages?.hasMore
      ) {
        setMessagePage((prevPage) => prevPage + 1);
      }
    }
  }, [isLoadingMessages, isFetchingMessages, conversationMessages]);

  useEffect(() => {
    const currentRef = messageDisplayRef.current;
    if (currentRef) {
      currentRef.addEventListener('scroll', handleScroll);
      return () => currentRef.removeEventListener('scroll', handleScroll);
    }
  }, [handleScroll]);

  // Debounced function to emit typing status
  const emitTyping = useCallback(
    debounce(() => {
      if (activeConversationId) {
        getSocket()?.emit('typing', { conversationId: activeConversationId, isTyping: true });
      }
    }, 300),
    [activeConversationId],
  );

  const emitStopTyping = useCallback(
    debounce(() => {
      if (activeConversationId) {
        getSocket()?.emit('typing', { conversationId: activeConversationId, isTyping: false });
      }
    }, 300),
    [activeConversationId],
  );

  useEffect(() => {
    const socket = getSocket();
    if (socket && user_id) {
      if (isWidgetOpen) {
        // Emit getUserConversations whenever widget is open
        socket.emit('getUserConversations');
      }
      const handleReceiveMessage = (message) => {
        const formattedMessage = {
          ...message,
          timestamp: message.createdAt || new Date().toISOString(),
        };

        // Check if this is a message sent by the current user that was previously pending
        // This is identified by the presence of clientId AND the sender being the current user
        if (formattedMessage.clientId && formattedMessage.sender._id === user_id) {
          dispatch(
            updateMessageStatus({
              clientId: formattedMessage.clientId,
              _id: formattedMessage._id,
              status: 'sent',
            }),
          );
        } else {
          // This is either a message from another user, or a message from the current user
          // that was not initially added as pending (e.g., if the app reloaded)
          dispatch(addMessage({ message: formattedMessage, currentUserId: user_id }));
        }
      };

      const handleUserConversations = (data) => {
        dispatch(setConversations(data));
      };

      const handleConversationHistory = (data) => {
        dispatch(setMessages(data.messages));
      };

      const handleTyping = ({ conversationId, userId, isTyping: typingStatus, userName }) => {
        if (conversationId === activeConversationId && userId !== user_id) {
          setTypingUsers((prev) => {
            if (typingStatus) {
              // Add user to typing list if not already there
              return prev.some((u) => u.userId === userId) ? prev : [...prev, { userId, userName }];
            } else {
              // Remove user from typing list
              return prev.filter((u) => u.userId !== userId);
            }
          });
        }
      };

      socket.on('receiveMessage', handleReceiveMessage);
      socket.on('userConversations', handleUserConversations);
      socket.on('conversationHistory', handleConversationHistory);
      socket.on('typing', handleTyping);

      return () => {
        socket.off('receiveMessage', handleReceiveMessage);
        socket.off('userConversations', handleUserConversations);
        socket.off('conversationHistory', handleConversationHistory);
        socket.off('typing', handleTyping);
        emitStopTyping.cancel(); // Cancel any pending debounced calls
      };
    }
  }, [isWidgetOpen, activeConversationId, user_id, dispatch, emitStopTyping]);

  useEffect(() => {
    if (activeConversationId && isWidgetOpen) {
      getSocket()?.emit('markMessagesAsRead', activeConversationId);
    }
  }, [activeConversationId, isWidgetOpen]);

  const toggleChat = () => {
    dispatch(setWidgetOpen(!isWidgetOpen));
    if (!isWidgetOpen && user_id && conversations.length === 0) {
      getSocket()?.emit('getUserConversations');
    }
    setIsNewChatMode(false);
  };

  const handleSelectConversation = (conversationId) => {
    dispatch(setActiveConversation(conversationId));
    setMessagePage(1); // Reset page when selecting new conversation
    setTypingUsers([]); // Clear typing users when changing conversation
    setIsNewChatMode(false); // Exit new chat mode
  };

  const handleMessageInputChange = (e) => {
    setMessageInput(e.target.value);
    if (!isTyping) {
      setIsTyping(true);
      emitTyping();
    }
    emitStopTyping(); // Reset the stop typing timer on each key press
  };

  const handleSendMessage = () => {
    if (messageInput.trim() && activeConversationId) {
      const clientId = Date.now().toString();
      const pendingMessage = {
        _id: clientId,
        clientId,
        conversation: activeConversationId,
        sender: { _id: user_id, name: user.name },
        content: messageInput.trim(),
        timestamp: new Date().toISOString(),
        status: 'pending',
      };

      dispatch(addMessage({ message: pendingMessage, currentUserId: user_id }));

      getSocket()?.emit('sendMessage', {
        conversationId: activeConversationId,
        content: messageInput.trim(),
        clientId,
      });
      setMessageInput('');
      setIsTyping(false); // Reset typing status after sending message
      emitStopTyping.cancel(); // Cancel any pending stop typing events
      getSocket()?.emit('typing', { conversationId: activeConversationId, isTyping: false }); // Ensure stop typing is sent immediately
    }
  };

  const activeConversation = conversations.find((conv) => conv._id === activeConversationId);

  const unreadCountTotal = conversations
    .filter((conv) => !(conv.type === 'group' && conv.name?.startsWith('EntityChat_')))
    .reduce((acc, conv) => acc + (conv.unreadCount || 0), 0);

  const prevUnreadCount = useRef(unreadCountTotal);
  useEffect(() => {
    if (unreadCountTotal > prevUnreadCount.current) {
      setIsDismissed(false); // Re-show the widget toggle button if there is a new unread message
    }
    prevUnreadCount.current = unreadCountTotal;
  }, [unreadCountTotal]);

  const getOtherParticipant = (conversation) => {
    if (!conversation || conversation.type === 'group') return null;
    return conversation.participants.find((p) => p._id !== user_id);
  };

  const getParticipantName = (conversation) => {
    if (!conversation) return 'Loading...';
    if (conversation.type === 'group') {
      return conversation.name || 'Group Chat';
    }
    const otherParticipant = getOtherParticipant(conversation);
    return otherParticipant?.name || 'Unknown User';
  };

  const renderAvatar = (userObj, size = 'w-10 h-10', textClassName = 'text-sm') => {
    if (!userObj) return null;
    return (
      <div
        className={`${size} rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center bg-[#0d9488] text-white font-bold shadow-sm border-2 border-white`}
      >
        {userObj.profile_img || userObj.photoURL ? (
          <img
            src={userObj.profile_img || userObj.photoURL}
            alt={userObj.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className={textClassName}>{userObj.name?.charAt(0) || 'U'}</span>
        )}
      </div>
    );
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isMessageRead = (message) => {
    // A message is considered read if all other participants have read it.
    // For simplicity, let's assume a message is read if its 'readBy' array
    // contains all participants of the conversation except the sender.
    if (!activeConversation || !message.readBy) return false;

    const otherParticipants = activeConversation.participants.filter(
      (p) => p._id !== message.sender._id,
    );
    return otherParticipants.every((p) => message.readBy.includes(p._id));
  };

  return (
    <div className="chat-widget-container group">
      {!isWidgetOpen && unreadCountTotal > 0 && !isDismissed && (
        <div className="relative inline-block">
          <button
            className="chat-toggle-button bg-teal-primary text-white p-4 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:bg-teal-600 transition-all flex items-center justify-center transform hover:scale-105 active:scale-95"
            onClick={toggleChat}
          >
            <MdChat className="w-8 h-8 text-white" />
            {unreadCountTotal > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-6 h-6 flex items-center justify-center rounded-full border-2 border-white shadow-sm">
                {unreadCountTotal > 9 ? '9+' : unreadCountTotal}
              </span>
            )}
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsDismissed(true);
            }}
            className="absolute -top-2 -left-2 bg-white text-gray-500 rounded-full w-5 h-5 flex items-center justify-center border border-gray-200 shadow-sm opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:bg-gray-100 hover:text-gray-800"
            title="Dismiss"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}
      {isWidgetOpen && (
        <div className="chat-window">
          {isNewChatMode ? (
            <NewChatInterface
              onBack={() => setIsNewChatMode(false)}
              onChatCreated={(conversationId) => {
                handleSelectConversation(conversationId);
                getSocket()?.emit('getUserConversations'); // Refresh conversation list after new chat
              }}
            />
          ) : !activeConversationId ? (
            <div className="conversation-list">
              <div className="flex justify-between items-center p-4 border-b border-slate-100 bg-white shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white flex items-center border border-[#0d9488] justify-center text-[#0d9488] shadow-lg">
                    <MdChat className="w-6 h-6 text-teal-600" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase tracking-widest">
                    Conversations
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsNewChatMode(true)}
                    className="bg-slate-50 text-slate-800 rounded-xl w-10 h-10 flex items-center justify-center hover:bg-slate-100 transition-all shadow-sm"
                    title="Start New Chat"
                  >
                    <Icon name="PlusThemeColour" className="w-8 h-8" />
                  </button>
                  <button
                    onClick={toggleChat}
                    className="bg-slate-50 text-slate-400 rounded-xl w-10 h-10 flex items-center justify-center hover:bg-slate-100 transition-all"
                    title="Close Chat"
                  >
                    <Icon name="Close" className="w-8 h-8" />
                  </button>
                </div>
              </div>
              {conversations.length === 0 ? (
                <p className="p-2 text-gray-500">No conversations yet. Start a new one!</p>
              ) : (
                <ul className="flex-1 overflow-y-auto">
                  {conversations
                    .filter(
                      (conv) => !(conv.type === 'group' && conv.name?.startsWith('EntityChat_')),
                    )
                    .map((conv) => (
                      <li
                        key={conv._id}
                        onClick={() => handleSelectConversation(conv._id)}
                        className="flex items-center p-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors"
                      >
                        <div className="mr-3">
                          {renderAvatar(
                            conv.type === 'group'
                              ? { name: conv.name || 'G' }
                              : getOtherParticipant(conv),
                            'w-11 h-11',
                            'text-base',
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-gray-800 truncate">
                            {getParticipantName(conv)}
                          </h4>
                          <p className="text-xs text-gray-500 truncate">
                            {conv.lastMessage?.content || 'No messages yet.'}
                          </p>
                        </div>
                        <div className="flex flex-col items-end ml-2">
                          {conv.lastMessage?.createdAt && (
                            <span className="text-[10px] text-gray-400 mb-1">
                              {formatTimestamp(conv.lastMessage.createdAt)}
                            </span>
                          )}
                          {conv.unreadCount > 0 && (
                            <span className="bg-[#0d9488] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                              {conv.unreadCount}
                            </span>
                          )}
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ) : showParticipantManagement ? (
            <ParticipantManagement
              conversation={activeConversation}
              onBack={() => setShowParticipantManagement(false)}
              onParticipantsUpdated={() => {
                // Refresh conversation data after participants are updated
                getSocket()?.emit('getUserConversations');
                getSocket()?.emit('getConversationHistory', activeConversationId);
              }}
            />
          ) : (
            <div className="active-conversation-view flex flex-col h-full bg-gray-50">
              <div className="chat-header flex items-center p-3 bg-white border-b border-gray-100 shadow-sm z-10">
                <button
                  onClick={() => dispatch(setActiveConversation(null))}
                  className="mr-3 p-2 rounded-xl hover:bg-slate-50 text-slate-800 transition-all active:scale-90"
                >
                  <Icon name="LeftArrow" className="w-6 h-6" />
                </button>
                <div className="flex-1 flex items-center gap-3">
                  {renderAvatar(
                    getOtherParticipant(activeConversation) || {
                      name: activeConversation?.name || 'G',
                    },
                    'w-10 h-10',
                    'text-sm',
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest truncate">
                      {getParticipantName(activeConversation)}
                    </h4>
                    {!activeConversation?.type === 'group' && (
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                          Online
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {activeConversation?.type === 'group' && (
                    <button
                      onClick={() => setShowParticipantManagement(true)}
                      className="p-2 rounded-xl hover:bg-slate-50 text-slate-400 transition-colors"
                      title="Manage Participants"
                    >
                      <Icon name="PlusThemeColour" className="w-5 h-5" />
                    </button>
                  )}
                  <button
                    onClick={toggleChat}
                    className="p-2 rounded-xl hover:bg-slate-50 text-slate-400 transition-colors"
                    title="Close Chat"
                  >
                    <Icon name="Close" className="w-8 h-8" />
                  </button>
                  <button
                    className="p-2 rounded-xl hover:bg-slate-50 text-slate-400 transition-colors"
                    title="Settings"
                  >
                    <Icon name="MoreOptions" className="w-8 h-8" />
                  </button>
                </div>
              </div>
              <div className="message-display flex-1 overflow-y-auto p-3" ref={messageDisplayRef}>
                {(isLoadingMessages || isFetchingMessages) && messagePage === 1 && (
                  <div className="text-center text-gray-500 py-2">
                    <Icon name="RefreshIcon" className="w-6 h-6 inline-block mr-2 animate-spin" />
                  </div>
                )}
                {isFetchingMessages && messagePage > 1 && (
                  <div className="text-center text-gray-500 py-2">
                    <Icon name="RefreshIcon" className="w-5 h-5 inline-block mr-2 animate-spin" />
                    Loading older messages...
                  </div>
                )}
                {messages.length === 0 && !isLoadingMessages && !isFetchingMessages && (
                  <div className="flex flex-col items-center justify-center h-full opacity-60">
                    <MdChat className="w-12 h-12 mb-2 text-gray-400 opacity-50" />
                    <p className="text-sm text-gray-500">No messages yet. Say hi!</p>
                  </div>
                )}
                {messages.map((msg, index) => {
                  const isOwn = msg.sender._id === user_id;
                  const showAvatar =
                    !isOwn && (index === 0 || messages[index - 1].sender._id !== msg.sender._id);

                  return (
                    <div
                      key={msg._id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3 gap-2`}
                    >
                      {!isOwn && (
                        <div className="w-8 flex-shrink-0 self-end">
                          {showAvatar && renderAvatar(msg.sender, 'w-8 h-8', 'text-[10px]')}
                        </div>
                      )}

                      <div
                        className={`message-bubble relative p-3 rounded-2xl max-w-[75%] shadow-sm ${
                          isOwn ? 'sent rounded-br-none' : 'received rounded-bl-none'
                        }`}
                      >
                        {activeConversation?.type === 'group' && !isOwn && (
                          <span className="block text-[10px] font-bold text-[#0d9488] mb-1">
                            {msg.sender.name}
                          </span>
                        )}
                        <p className="text-sm leading-relaxed">{msg.content}</p>
                        <div
                          className={`flex items-center justify-end mt-1 gap-1 opacity-70 ${isOwn ? 'text-white' : 'text-gray-400'}`}
                        >
                          <span className="text-[10px] timestamp">
                            {formatTimestamp(msg.timestamp)}
                          </span>
                          {isOwn && (
                            <div className="flex items-center checkmark">
                              {isMessageRead(msg) ? (
                                <Icon name="CheckmarkWhite" className="w-3 h-3" />
                              ) : msg.status === 'pending' ? (
                                <Icon name="Clock" className="w-3 h-3" />
                              ) : (
                                <Icon name="Checkmark" className="w-3 h-3 opacity-50" />
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} /> {/* Scroll anchor */}
              </div>
              {typingUsers.length > 0 && (
                <div className="typing-indicator p-2 text-sm text-gray-600">
                  {typingUsers.map((u) => u.userName).join(', ')} is typing
                  <Icon name="MoreOptions" className="ml-2" />
                </div>
              )}
              <div className="message-input p-3 bg-white border-t border-gray-100 flex items-center gap-2">
                <button className="p-2 rounded-full text-gray-400 hover:bg-gray-100 transition-colors">
                  <Icon name="PlusThemeColour" className="w-8 h-8" />
                </button>
                <input
                  type="text"
                  value={messageInput}
                  onChange={handleMessageInputChange}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 bg-gray-50 border-none rounded-xl py-2 px-4 text-sm focus:ring-1 focus:ring-teal-primary focus:bg-white transition-all outline-none"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                  className={`rounded-full w-10 h-10 flex items-center justify-center transition-all shadow-md ${
                    messageInput.trim()
                      ? 'bg-gradient-to-r from-teal-secondary to-teal-primary text-white hover:shadow-lg hover:scale-105 active:scale-95'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Icon name={messageInput.trim() ? 'SendWhite' : 'Send'} className="w-8 h-8" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ChatWidget;
