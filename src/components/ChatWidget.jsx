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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCommentDots,
  faTimes,
  faPaperPlane,
  faPlus,
  faClock,
  faArrowLeft,
  faSpinner,
  faEllipsisH,
  faCheckDouble,
  faUserPlus,
  faUserMinus,
} from '@fortawesome/free-solid-svg-icons';
import './ChatWidget.scss'; // Assuming a SCSS file for styling
import NewChatInterface from './NewChatInterface'; // Import NewChatInterface
import ParticipantManagement from './ParticipantManagement'; // Import ParticipantManagement
import { useGetConversationMessagesQuery } from '../store/services/api';
import { debounce } from 'lodash';
import toastService from '../utils/toastService'; // Corrected: Import default export

const ChatWidget = () => {
  const dispatch = useDispatch();
  const { conversations, activeConversationId, messages, isWidgetOpen } = useSelector(
    (state) => state.chat,
  );
  const { user } = useSelector((state) => state.auth);
  const user_id = user?.id;

  const [messageInput, setMessageInput] = useState('');
  const [isNewChatMode, setIsNewChatMode] = useState(false); // New state for new chat mode
  const [showParticipantManagement, setShowParticipantManagement] = useState(false); // State for participant management
  const messagesEndRef = useRef(null); // Ref for scrolling to bottom
  const messageDisplayRef = useRef(null); // Ref for message display scroll
  const [messagePage, setMessagePage] = useState(1);
  const [isTyping, setIsTyping] = useState(false); // Current user typing status
  const [typingUsers, setTypingUsers] = useState([]); // Other users typing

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

      socket.on('receiveMessage', (message) => {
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
          dispatch(addMessage(formattedMessage));
        }
      });

      socket.on('userConversations', (data) => {
        dispatch(setConversations(data));
      });

      socket.on('conversationHistory', (data) => {
        dispatch(setMessages(data.messages));
      });

      socket.on('typing', ({ conversationId, userId, isTyping: typingStatus, userName }) => {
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
      });

      // Listen for generic notifications from the backend
      socket.on('notification', ({ type, message, data }) => {
        // Display a toast notification
        toastService.info(message, { type: type.toLowerCase() }); // Corrected usage
      });

      return () => {
        socket.off('receiveMessage');
        socket.off('userConversations');
        socket.off('conversationHistory');
        socket.off('typing');
        socket.off('notification'); // Clean up the new listener
        emitStopTyping.cancel(); // Cancel any pending debounced calls
      };
    }
  }, [isWidgetOpen, user_id, dispatch, emitStopTyping]);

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

      dispatch(addMessage(pendingMessage));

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

  const getParticipantName = (conversation) => {
    if (conversation.type === 'group') {
      return conversation.name || 'Group Chat';
    }
    const otherParticipant = conversation.participants.find((p) => p._id !== user_id);
    return otherParticipant?.name || 'Unknown User';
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
    <div className="chat-widget-container">
      {/* <button className="chat-toggle-button" onClick={toggleChat}>
        <FontAwesomeIcon icon={isWidgetOpen ? faTimes : faCommentDots} />
      </button> */}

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
              <div className="flex justify-between items-center p-2 border-b border-gray-200">
                <h3 className="text-lg font-semibold">Conversations</h3>
                <button
                  onClick={() => setIsNewChatMode(true)}
                  className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-blue-600"
                  title="Start New Chat"
                >
                  <FontAwesomeIcon icon={faPlus} />
                </button>
              </div>
              {conversations.length === 0 ? (
                <p className="p-2 text-gray-500">No conversations yet. Start a new one!</p>
              ) : (
                <ul className="flex-1 overflow-y-auto">
                  {conversations.map((conv) => (
                    <li
                      key={conv._id}
                      onClick={() => handleSelectConversation(conv._id)}
                      className="flex items-center p-3 border-b border-gray-100 cursor-pointer hover:bg-gray-50"
                    >
                      <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-white font-bold mr-3">
                        {getParticipantName(conv)[0]}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-semibold">{getParticipantName(conv)}</h4>
                        <p className="text-xs text-gray-600 truncate">
                          {conv.lastMessage?.content || 'No messages yet.'}
                        </p>
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                          {conv.unreadCount}
                        </span>
                      )}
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
            <div className="active-conversation-view flex flex-col h-full">
              <div className="chat-header flex items-center p-2 border-b border-gray-200">
                <button
                  onClick={() => dispatch(setActiveConversation(null))}
                  className="mr-2 p-1 rounded-full hover:bg-blue-100"
                >
                  <FontAwesomeIcon icon={faArrowLeft} />
                </button>
                <h4 className="text-lg font-semibold flex-1">
                  {activeConversation ? getParticipantName(activeConversation) : 'Loading...'}
                </h4>
                {activeConversation?.type === 'group' && (
                  <button
                    onClick={() => setShowParticipantManagement(true)}
                    className="ml-2 p-1 rounded-full hover:bg-blue-100"
                    title="Manage Participants"
                  >
                    <FontAwesomeIcon icon={faUserPlus} />
                  </button>
                )}
              </div>
              <div className="message-display flex-1 overflow-y-auto p-3" ref={messageDisplayRef}>
                {(isLoadingMessages || isFetchingMessages) && messagePage === 1 && (
                  <div className="text-center text-gray-500 py-2">
                    <FontAwesomeIcon icon={faSpinner} spin className="mr-2" />
                    Loading messages...
                  </div>
                )}
                {isFetchingMessages && messagePage > 1 && (
                  <div className="text-center text-gray-500 py-2">
                    <FontAwesomeIcon icon={faSpinner} spin className="mr-2" />
                    Loading older messages...
                  </div>
                )}
                {messages.length === 0 && !isLoadingMessages && !isFetchingMessages && (
                  <div className="text-center text-gray-500 py-2">No messages yet.</div>
                )}
                {messages.map((msg) => (
                  <div
                    key={msg._id}
                    className={`message-bubble p-2 rounded-lg max-w-[80%] mb-2 ${
                      msg.sender._id === user_id
                        ? 'self-end bg-blue-500 text-white'
                        : 'self-start bg-gray-200 text-gray-800'
                    }`}
                  >
                    <strong className="block text-xs font-bold mb-1">
                      {msg.sender._id === user_id ? 'You' : msg.sender.name}:
                    </strong>
                    {msg.content}
                    <span className="block text-right text-xs mt-1 opacity-75">
                      {formatTimestamp(msg.timestamp)}
                      {msg.sender._id === user_id && isMessageRead(msg) && (
                        <FontAwesomeIcon icon={faCheckDouble} className="ml-1" title="Read" />
                      )}
                      {msg.status === 'pending' && (
                        <FontAwesomeIcon icon={faClock} className="ml-1" title="Pending" />
                      )}
                    </span>
                  </div>
                ))}
                <div ref={messagesEndRef} /> {/* Scroll anchor */}
              </div>
              {typingUsers.length > 0 && (
                <div className="typing-indicator p-2 text-sm text-gray-600">
                  {typingUsers.map((u) => u.userName).join(', ')} is typing
                  <FontAwesomeIcon icon={faEllipsisH} className="ml-2" />
                </div>
              )}
              <div className="message-input flex p-3 border-t border-gray-200">
                <input
                  type="text"
                  value={messageInput}
                  onChange={handleMessageInputChange}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 border border-gray-300 rounded-full py-2 px-4 mr-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSendMessage}
                  className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-blue-600"
                >
                  <FontAwesomeIcon icon={faPaperPlane} />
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
