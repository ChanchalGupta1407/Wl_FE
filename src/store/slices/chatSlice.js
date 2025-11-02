import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  conversations: [],
  activeConversationId: null,
  messages: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  isWidgetOpen: false, // New state for widget visibility
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // Action to set all conversations for the user
    setConversations: (state, action) => {
      // console.log('setConversations reducer: Payload received:', action.payload);
      state.conversations = action.payload;
      // console.log('setConversations reducer: Conversations updated to:', state.conversations);
    },
    // Action to add a new conversation (e.g., when a new one is created)
    addConversation: (state, action) => {
      state.conversations.unshift(action.payload); // Add to the beginning
    },
    // Action to set the active conversation
    setActiveConversation: (state, action) => {
      // console.log(
      //   'setActiveConversation reducer: Setting activeConversationId to:',
      //   action.payload,
      // );
      state.activeConversationId = action.payload;
      state.messages = []; // Clear messages when changing active conversation
    },
    // Action to add a message to the active conversation
    addMessage: (state, action) => {
      const newMessage = action.payload;

      // Always update the conversations list (lastMessage, unreadCount, order)
      const conversationIndex = state.conversations.findIndex(
        (conv) => conv._id === newMessage.conversation,
      );

      if (conversationIndex !== -1) {
        const conversationToUpdate = { ...state.conversations[conversationIndex] };
        conversationToUpdate.lastMessage = newMessage;
        conversationToUpdate.updatedAt = newMessage.timestamp;

        // Increment unreadCount if the message is not from the current user
        // and the conversation is not currently active
        if (
          state.activeConversationId !== newMessage.conversation &&
          newMessage.sender._id !== state.user?.id
        ) {
          conversationToUpdate.unreadCount = (conversationToUpdate.unreadCount || 0) + 1;
        }

        // Move conversation to the top
        state.conversations.splice(conversationIndex, 1);
        state.conversations.unshift(conversationToUpdate);
      } else {
        // If the conversation is not in the list, it might be a new one or not yet fetched.
        // For now, we'll just log, but in a full app, you might want to fetch it.
        console.warn(
          'addMessage reducer: Conversation not found in list for update.',
          newMessage.conversation,
        );
      }

      // Add message to the active conversation's messages array if it matches
      if (state.activeConversationId === newMessage.conversation) {
        const existingMessageIndex = state.messages.findIndex(
          (msg) => msg.clientId && msg.clientId === newMessage.clientId,
        );

        if (existingMessageIndex !== -1) {
          state.messages[existingMessageIndex] = { ...newMessage, status: 'sent' };
        } else {
          state.messages.push(newMessage);
        }
      }
    },
    updateMessageStatus: (state, action) => {
      const { clientId, _id, status, error } = action.payload;
      const messageToUpdate = state.messages.find((msg) => msg.clientId === clientId);
      if (messageToUpdate) {
        messageToUpdate._id = _id || messageToUpdate._id;
        messageToUpdate.status = status;
        messageToUpdate.error = error;
      }
    },
    // Action to set messages for the active conversation (e.g., history)
    setMessages: (state, action) => {
      const { messages: newMessages, isInitialLoad } = action.payload;
      const formattedNewMessages = Array.isArray(newMessages) ? newMessages : [];
      // Backend now returns latest first, so reverse for oldest first display
      const messagesToProcess = [...formattedNewMessages].reverse();

      if (isInitialLoad) {
        state.messages = messagesToProcess;
      } else {
        // Prepend older messages, ensuring no duplicates
        const existingMessageIds = new Set(state.messages.map((msg) => msg._id));
        const uniqueNewMessages = messagesToProcess.filter(
          (msg) => !existingMessageIds.has(msg._id),
        );
        state.messages = [...uniqueNewMessages, ...state.messages];
      }
      // console.log('setMessages reducer: state.messages AFTER', state.messages);
    },
    // Action to update conversation status (e.g., last message, unread count)
    updateConversation: (state, action) => {
      const index = state.conversations.findIndex((conv) => conv._id === action.payload._id);
      if (index !== -1) {
        state.conversations[index] = { ...state.conversations[index], ...action.payload };
      }
    },
    // Action to control widget visibility
    setWidgetOpen: (state, action) => {
      state.isWidgetOpen = action.payload;
    },
    // Reset chat state (e.g., on logout)
    resetChatState: (state) => {
      Object.assign(state, initialState);
    },
  },
});

export const {
  setConversations,
  addConversation,
  setActiveConversation,
  addMessage,
  updateMessageStatus,
  setMessages,
  updateConversation,
  setWidgetOpen,
  resetChatState,
} = chatSlice.actions;

export default chatSlice.reducer;
