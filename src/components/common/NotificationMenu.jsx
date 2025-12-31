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
import { useGetUserNotificationsQuery } from '../../store/services/api'; // Import the new hook

import Icon from '../Icon/Icon';

const NotificationMenu = () => {
  const dispatch = useDispatch();
  const { items: notifications, unreadCount } = useSelector((state) => state.notifications);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Fetch historical notifications
  const {
    data: historicalNotifications,
    isLoading,
    isSuccess,
    isError,
    error,
  } = useGetUserNotificationsQuery();

  useEffect(() => {
    if (isSuccess && historicalNotifications?.body?.notifications) {
      dispatch(setNotifications(historicalNotifications.body.notifications));
    }
    if (isError) {
      console.error('Failed to fetch historical notifications:', error);
    }
  }, [historicalNotifications, isSuccess, isError, dispatch]);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleNotificationClick = (notification) => {
    dispatch(markAsRead(notification.id));
    if (notification.type === 'message' && notification.conversationId) {
      dispatch(setWidgetOpen(true));
      dispatch(setActiveConversation(notification.conversationId));
    }
    setIsOpen(false); // Close notification menu after clicking
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsRead());
  };

  const handleClearNotifications = () => {
    dispatch(clearNotifications());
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
            <div className="flex space-x-2 relative left-5">
              <button
                onClick={handleMarkAllAsRead}
                className="gray-button p-1 hover:bg-gray-100 rounded-full transition-colors"
                title="Mark all as read"
              >
                <Icon name="Checkmark" className="w-10 h-10" />
              </button>
              <button
                onClick={handleClearNotifications}
                className="gray-button p-1 hover:bg-gray-100 rounded-full transition-colors"
                title="Clear all notifications"
              >
                <Icon name="Delete" className="w-10 h-10" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="gray-button p-1 hover:bg-gray-100 rounded-full transition-colors"
                title="Close"
              >
                <Icon name="Close" className="w-10 h-10" />
              </button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-gray text-center">No new notifications</p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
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
    </div>
  );
};

export default NotificationMenu;
