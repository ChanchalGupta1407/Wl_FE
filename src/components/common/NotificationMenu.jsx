import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addNotification,
  setNotifications,
  markAsRead,
  markAllAsRead,
  clearNotifications,
} from '../../store/slices/notificationSlice';
import { setWidgetOpen, setActiveConversation } from '../../store/slices/chatSlice'; // Import chat actions
import {
  useClearUserNotificationsMutation,
  useGetUserNotificationsQuery,
} from '../../store/services/api'; // Import the new hook
import { useMarkNotificationAsOpenedMutation } from '../../store/services/api';

import Icon from '../Icon/Icon';
import Button from './Button';

const NotificationMenu = () => {
  const dispatch = useDispatch();
  const { items: notifications, unreadCount } = useSelector((state) => state.notifications);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);

  // Fetch historical notifications
  const {
    data: historicalNotifications,
    isLoading,
    isSuccess,
    isError,
    error,
  } = useGetUserNotificationsQuery();

  const [clearUserNotificationsApi] = useClearUserNotificationsMutation();

  const [markNotificationAsOpened] = useMarkNotificationAsOpenedMutation();

  useEffect(() => {
    if (isSuccess && historicalNotifications?.body?.notifications) {
      const normalized = historicalNotifications.body.notifications.map((n) => ({
        ...n,
        read: n.opened,
      }));

      dispatch(setNotifications(normalized));
    }
  }, [isSuccess, historicalNotifications, dispatch]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleNotificationClick = async (notification) => {
    try {
      if (!notification.read) {
        await markNotificationAsOpened(notification._id).unwrap();
        dispatch(markAsRead(notification._id));
      }

      if (notification.type === 'message' && notification.conversationId) {
        dispatch(setWidgetOpen(true));
        dispatch(setActiveConversation(notification.conversationId));
      }

      setIsOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unread = notifications.filter((n) => !n.read);

      await Promise.all(unread.map((n) => markNotificationAsOpened(n._id).unwrap()));

      dispatch(markAllAsRead());
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  const handleClearNotifications = async () => {
    try {
      await clearUserNotificationsApi().unwrap();
      dispatch(clearNotifications());
    } catch (err) {
      console.error('Failed to clear notifications', err);
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuRef]);

  return (
    <div className="relative" ref={menuRef}>
      <div
        onClick={toggleMenu}
        className="relative text-gray hover:opacity-80 focus:outline-none cursor-pointer"
        role="button"
        tabIndex="0"
      >
        <div className="flex justify-around relative ">
          <Icon name="BellGrey" className="w-10 h-10" />
          {/* w-7 h-7 */}
          {unreadCount > 0 && (
            <span className="absolute m-4 flex left-0.5 items-center justify-center w-5 h-5 text-xs font-bold leading-none white-text bg-danger rounded-full z-10">
              {unreadCount}
            </span>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 white-bg rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
          <div className="p-4 border-b border-gray flex justify-between items-center">
            <h2 className="text-lg font-medium ">Notifications</h2>
            <div className="flex space-x-2 relative left-3">
              <Button
                onClick={handleMarkAllAsRead}
                className="gray-button p-1 hover:bg-gray-100 rounded-full transition-colors"
                title="Mark all as read"
              >
                <Icon name="Checkmark" className="w-10 h-10" />
              </Button>
              <Button
                disabled={notifications.length === 0}
                onClick={() => setShowConfirmPopup(true)}
                className={`gray-button p-1 rounded-full transition-colors ${
                  notifications.length === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
                }`}
                title="Clear all notifications"
              >
                <Icon name="Delete" className="w-10 h-10" />
              </Button>

              <Button
                onClick={() => setIsOpen(false)}
                className="gray-button p-1 hover:bg-gray-100 rounded-full transition-colors"
                title="Close"
              >
                <Icon name="Close" className="w-10 h-10" />
              </Button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-gray text-center">No new notifications</p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-4 border-b border-gray ${!notification.read ? 'bg-[var(--bg-blue)]' : 'white-bg'} hover:bg-[var(--bg-hover)] cursor-pointer`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <p
                    className={`text-sm ${!notification.read ? 'font-medium text-gray' : 'text-gray'}`}
                  >
                    {notification.message}
                  </p>
                  {/* You can add more details here, e.g., timestamp, sender */}
                </div>
              ))
            )}
          </div>
        </div>
      )}
      {showConfirmPopup && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black/50 z-50"
          onClick={() => setShowConfirmPopup(false)}
        >
          <div
            className="white-bg w-96 rounded-lg shadow-lg p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold mb-2">Clear Notifications</h2>
            <p className="text-sm text-gray mb-4">
              Are you sure you want to clear all notifications?
            </p>

            <div className="flex justify-end gap-3">
              <Button
                onClick={() => setShowConfirmPopup(false)}
                className="px-4 py-1 rounded-md border border-gray text-gray hover:bg-gray-100"
              >
                Cancel
              </Button>

              <Button
                onClick={async () => {
                  try {
                    await clearUserNotificationsApi().unwrap();
                    dispatch(clearNotifications());
                    setShowConfirmPopup(false);
                    setIsOpen(false);
                  } catch (err) {
                    console.error('Failed to clear notifications', err);
                  }
                }}
                className="px-4 py-1 rounded-md bg-primary white-text hover:opacity-90"
              >
                Yes, Clear
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationMenu;
