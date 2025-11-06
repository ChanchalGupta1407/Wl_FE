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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckDouble, faTrash, faTimes } from '@fortawesome/free-solid-svg-icons';
import { IoMdNotifications } from 'react-icons/io';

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
        className="relative p-2 text-gray-600 hover:text-gray-900 focus:outline-none cursor-pointer"
        role="button"
        tabIndex="0"
      >
        <div className="flex justify-around relative">
          <IoMdNotifications color="rgb(128 30 30)" className="m-8" size={27} />
          {unreadCount > 0 && (
            <span className="absolute m-7 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full transform translate-x-1/4 -translate-y-1/4 z-10">
              {unreadCount}
            </span>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg ring-1 ring-black ring-opacity-5 z-50">
          <div className="p-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">Notifications</h2>
            <div className="flex space-x-2">
              <button
                onClick={handleMarkAllAsRead}
                className="text-gray-500 hover:text-gray-700 text-sm"
                title="Mark all as read"
              >
                <FontAwesomeIcon icon={faCheckDouble} />
              </button>
              <button
                onClick={handleClearNotifications}
                className="text-gray-500 hover:text-gray-700 text-sm"
                title="Clear all notifications"
              >
                <FontAwesomeIcon icon={faTrash} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-gray-500 hover:text-gray-700 text-sm"
                title="Close"
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <p className="p-4 text-gray-500 text-center">No new notifications</p>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-b border-gray-200 ${!notification.read ? 'bg-blue-50' : 'bg-white'} hover:bg-gray-50 cursor-pointer`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <p
                    className={`text-sm ${!notification.read ? 'font-medium text-gray-900' : 'text-gray-600'}`}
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
