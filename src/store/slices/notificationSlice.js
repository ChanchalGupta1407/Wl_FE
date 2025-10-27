import { createSlice } from '@reduxjs/toolkit';

const notificationSlice = createSlice({
  name: 'notifications',
  initialState: {
    items: [],
    unreadCount: 0,
  },
  reducers: {
    addNotification: (state, action) => {
      const newNotification = { ...action.payload, read: action.payload.read || false };
      // Prevent adding duplicates if notification with the same ID already exists
      if (!state.items.some((item) => item.id === newNotification.id)) {
        state.items.unshift(newNotification);
        if (!newNotification.read) {
          state.unreadCount++;
        }
      }
    },
    setNotifications: (state, action) => {
      state.items = action.payload.map((notif) => ({
        ...notif,
        id: notif._id,
        read: notif.read || false,
      }));
      state.unreadCount = state.items.filter((notif) => !notif.read).length;
    },
    markAsRead: (state, action) => {
      const notification = state.items.find((item) => item.id === action.payload);
      if (notification && !notification.read) {
        notification.read = true;
        state.unreadCount--;
      }
    },
    markAllAsRead: (state) => {
      state.items.forEach((item) => {
        item.read = true;
      });
      state.unreadCount = 0;
    },
    clearNotifications: (state) => {
      state.items = [];
      state.unreadCount = 0;
    },
  },
});

export const { addNotification, setNotifications, markAsRead, markAllAsRead, clearNotifications } =
  notificationSlice.actions;
export default notificationSlice.reducer;
