import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import {
  setNotifications,
  markAsRead,
  markAllAsRead,
  clearNotifications,
} from '../../store/slices/notificationSlice';
import { setWidgetOpen, setActiveConversation } from '../../store/slices/chatSlice';
import {
  useClearUserNotificationsMutation,
  useGetUserNotificationsQuery,
  useMarkNotificationAsOpenedMutation,
} from '../../store/services/api';

import Icon from '../Icon/Icon';
import Button from './Button';

const NOTIFICATION_TYPES = {
  BOOKING: 'BOOKING',
  PROFILE: 'PROFILE',
  GENERAL: 'GENERAL',
  INVITATION: 'INVITATION',
  PURCHASE: 'PURCHASE',
  CREDIT_EXPIRY: 'CREDIT_EXPIRY',
  USER_REGISTER: 'USER_REGISTER',
  BOOKING_REMINDER: 'BOOKING_REMINDER',
  CALL_WAITER: 'CALL_WAITER',
  MESSAGE: 'message', // from chat
};

const NotificationMenu = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items: notifications, unreadCount } = useSelector((state) => state.notifications);
  const { user } = useSelector((state) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);

  // Fetch historical notifications
  const { data: historicalNotifications, isSuccess } = useGetUserNotificationsQuery();

  const [clearUserNotificationsApi] = useClearUserNotificationsMutation();
  const [markNotificationAsOpened] = useMarkNotificationAsOpenedMutation();

  useEffect(() => {
    if (isSuccess && historicalNotifications?.body?.notifications) {
      const normalized = historicalNotifications.body.notifications.map((n) => ({
        ...n,
        ...(n.data || {}),
        read: n.opened,
      }));
      dispatch(setNotifications(normalized));
    }
  }, [isSuccess, historicalNotifications, dispatch]);

  const getNotificationPayload = (notification) => notification?.data || notification || {};

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  // Helper to determine navigation path
  const getNotificationLink = (notification, role) => {
    const payload = getNotificationPayload(notification);
    const { type, bookingId, conversationId } = notification;

    if (payload?.path) {
      return payload.path;
    }

    if (type === NOTIFICATION_TYPES.MESSAGE && conversationId) {
      return 'CHAT_WIDGET';
    }

    switch (type) {
      case NOTIFICATION_TYPES.BOOKING:
      case NOTIFICATION_TYPES.BOOKING_REMINDER:
        if (role === 'admin') return '/admin/bookings-overview';
        if (role === 'professional') return '/booking/my-bookings';
        if (role === 'entity_manager') return '/entity-manager/all-bookings';
        if (role === 'organisation') return '/org/dashboard';
        break;

      case NOTIFICATION_TYPES.CALL_WAITER:
        if (role === 'entity_manager') return '/entity-manager/all-bookings';
        break;

      case NOTIFICATION_TYPES.USER_REGISTER:
        if (role === 'admin') return '/admin/users-management';
        break;

      case NOTIFICATION_TYPES.PURCHASE:
      case NOTIFICATION_TYPES.CREDIT_EXPIRY:
        if (role === 'professional') return '/booking/credits';
        if (role === 'entity_manager') return '/entity-manager/subscriptions';
        if (role === 'admin') return '/admin/subscriptions';
        break;

      case NOTIFICATION_TYPES.INVITATION:
        return '/';

      default:
        return null;
    }
    return null;
  };

  const isEventBroadcastNotification = (notification) => {
    const payload = getNotificationPayload(notification);
    return payload?.type === 'new_event_broadcast' && payload?.eventId;
  };

  const handleNotificationClick = async (notification) => {
    try {
      const notificationId = notification._id || notification.id || notification.notificationId;

      if (!notification.read && notificationId) {
        await markNotificationAsOpened(notificationId).unwrap();
        dispatch(markAsRead(notificationId));
      }

      // Open the detail view instead of navigating immediately
      setSelectedNotification(notification);
    } catch (err) {
      console.error(err);
    }
  };

  // Navigate to the relevant page from the detail view
  const handleNavigateFromDetail = (notification) => {
    const link = getNotificationLink(notification, user?.role);

    if (link === 'CHAT_WIDGET') {
      dispatch(setWidgetOpen(true));
      if (notification.conversationId) {
        dispatch(setActiveConversation(notification.conversationId));
      }
    } else if (link) {
      navigate(link);
    }

    setSelectedNotification(null);
    setIsOpen(false);
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unread = notifications.filter((n) => !n.read);
      await Promise.all(
        unread
          .map((n) => n._id || n.id || n.notificationId)
          .filter(Boolean)
          .map((notificationId) => markNotificationAsOpened(notificationId).unwrap()),
      );
      dispatch(markAllAsRead());
    } catch (err) {
      console.error('Failed to mark all as read', err);
    }
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // If the click is inside the modal (confirm popup), do not close the menu
      if (showConfirmPopup) return;

      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuRef, showConfirmPopup]);

  const getIconName = (type) => {
    switch (type) {
      case NOTIFICATION_TYPES.BOOKING:
        return 'Bookings';
      case NOTIFICATION_TYPES.BOOKING_REMINDER:
      case NOTIFICATION_TYPES.CREDIT_EXPIRY:
        return 'Clock';
      case NOTIFICATION_TYPES.USER_REGISTER:
      case NOTIFICATION_TYPES.PROFILE:
        return 'User';
      // Deliberately not 'BellGrey' — that is the unrecognised-type fallback, which made a
      // waiter call visually identical to every other notification in the feed.
      case NOTIFICATION_TYPES.CALL_WAITER:
        return 'Restaurant';
      case NOTIFICATION_TYPES.PURCHASE:
        return 'Wallet';
      case NOTIFICATION_TYPES.MESSAGE:
        return 'Comment';
      case NOTIFICATION_TYPES.INVITATION:
        return 'Email';
      default:
        return 'BellGrey';
    }
  };

  // Format Date Helper
  const getTimeAgo = (dateRequest) => {
    if (!dateRequest) return '';
    try {
      return formatDistanceToNow(new Date(dateRequest), { addSuffix: true });
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={toggleMenu}
        className="relative text-gray-600 transition-colors focus:outline-none p-2 rounded-full hover:bg-[var(--bg-hover)]"
        aria-label="Notifications"
      >
        <div className="relative">
          <Icon name="BellGrey" className="w-8 h-8" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed left-4 right-4 top-20 md:absolute md:top-auto md:left-auto md:right-0 md:mt-3 md:w-96 origin-top md:origin-top-right rounded-2xl bg-white shadow-xl ring-1 ring-black ring-opacity-5 focus:outline-none z-50 overflow-hidden border border-gray-100 max-w-sm mx-auto md:max-w-none md:mx-0"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50 backdrop-blur-sm">
              <h2 className="text-base font-bold text-[#0d9488]">Notifications</h2>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleMarkAllAsRead}
                  className="p-2 text-gray-600 hover:text-[#0d9488] hover:bg-[var(--teal-light)] rounded-full transition-colors"
                  title="Mark all as read"
                >
                  <Icon name="Checkmark" className="w-7 h-7 text-current" />
                </button>
                <button
                  disabled={notifications.length === 0}
                  onClick={() => setShowConfirmPopup(true)}
                  className={`p-2 rounded-full transition-colors ${
                    notifications.length === 0
                      ? 'text-gray-500 cursor-not-allowed'
                      : 'text-gray-600 hover:text-red-500 hover:bg-red-50'
                  }`}
                  title="Clear all"
                >
                  <Icon name="Delete" className="w-7 h-7 text-current" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 text-gray-600 hover:text-gray-700 hover:bg-[var(--bg-hover)] rounded-full transition-colors"
                  title="Close"
                >
                  <Icon name="Close" className="w-7 h-7 text-current" />
                </button>
              </div>
            </div>

            {/* Content: Detail View or List View */}
            {selectedNotification ? (
              /* ─── Notification Detail View ─── */
              <div className="max-h-[28rem] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                {/* Back button */}
                <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100 bg-gray-50/30">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedNotification(null);
                    }}
                    className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
                    aria-label="Back to notifications"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <span className="text-sm font-semibold text-gray-700">Notification Details</span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Icon + Type */}
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-11 w-11 rounded-full flex items-center justify-center border ${
                        !selectedNotification.read
                          ? 'bg-white border-teal-100 shadow-sm text-[#0d9488]'
                          : 'bg-[var(--bg-gray-50)] border-gray-100 text-gray-600'
                      }`}
                    >
                      <Icon
                        name={getIconName(selectedNotification.type)}
                        className="w-6 h-6 text-current"
                      />
                    </div>
                    <div>
                      <p className="text-base font-bold text-gray-800">
                        {selectedNotification.type.replace(/_/g, ' ')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {getTimeAgo(selectedNotification.createdAt)}
                      </p>
                    </div>
                    {!selectedNotification.read && (
                      <span className="ml-auto inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-[#0d9488]">
                        New
                      </span>
                    )}
                  </div>

                  {/* Full Message — no line-clamp */}
                  <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                    <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Message</p>
                    <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                      {selectedNotification.message}
                    </p>
                  </div>

                  {/* Extra data fields if present */}
                  {(() => {
                    const payload = getNotificationPayload(selectedNotification);

                    // Call waiter: show table number
                    if (selectedNotification.type === NOTIFICATION_TYPES.CALL_WAITER && payload?.tableNo) {
                      return (
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Table</p>
                          <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-sm font-semibold text-[#0d9488]">
                            Table {payload.tableNo}
                          </span>
                        </div>
                      );
                    }

                    // Event broadcast: show event details
                    if (isEventBroadcastNotification(selectedNotification)) {
                      return (
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-2">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Event Details</p>
                          <p className="text-sm font-semibold text-gray-800">{payload.eventTitle || 'New Event'}</p>
                          {payload.dateLine && (
                            <p className="text-sm text-gray-600"><span className="font-medium text-gray-700">Date:</span> {payload.dateLine}</p>
                          )}
                          {payload.timeLine && (
                            <p className="text-sm text-gray-600"><span className="font-medium text-gray-700">Time:</span> {payload.timeLine}</p>
                          )}
                          {payload.venueName && (
                            <p className="text-sm text-gray-600"><span className="font-medium text-gray-700">Venue:</span> {payload.venueName}</p>
                          )}
                        </div>
                      );
                    }

                    // Food order details
                    if (payload?.orderNumber) {
                      return (
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Order</p>
                          <p className="text-sm font-semibold text-[#0d9488]">#{payload.orderNumber}</p>
                          {payload.refundAmount > 0 && (
                            <p className="text-sm text-gray-600 mt-1">
                              <span className="font-medium text-gray-700">Refund:</span> ₹{payload.refundAmount}
                            </p>
                          )}
                        </div>
                      );
                    }

                    // Booking details
                    if (payload?.bookingId) {
                      return (
                        <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">Reference</p>
                          <p className="text-sm text-gray-700 font-mono">{payload.bookingId}</p>
                        </div>
                      );
                    }

                    return null;
                  })()}

                  {/* Action button */}
                  {getNotificationLink(selectedNotification, user?.role) && (
                    <button
                      type="button"
                      onClick={() => handleNavigateFromDetail(selectedNotification)}
                      className="w-full py-2.5 rounded-xl bg-[#0d9488] text-white font-semibold text-sm hover:opacity-90 transition-opacity shadow-sm"
                    >
                      View Details
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* ─── Notification List View ─── */
              <>
                <div className="max-h-[28rem] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                      <div className="bg-[var(--bg-hover)] p-4 rounded-full mb-3">
                        <Icon name="BellGrey" className="w-8 h-8 opacity-50" />
                      </div>
                      <p className="text-gray-600 text-sm font-medium">No new notifications</p>
                      <p className="text-gray-500 text-xs mt-1">
                        We'll let you know when something arrives.
                      </p>
                    </div>
                  ) : (
                    <ul className="divide-y divide-gray-50">
                      {notifications.map((notification) => (
                        <li
                          key={notification._id || notification.id || notification.notificationId}
                          onClick={() => handleNotificationClick(notification)}
                          className={`relative group flex gap-4 px-4 py-4 hover:bg-[var(--bg-hover)] transition-colors cursor-pointer ${
                            !notification.read ? 'bg-teal-50' : 'bg-white'
                          }`}
                        >
                          {/* Unread Indicator */}
                          {!notification.read && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-full w-1 bg-[#0d9488] rounded-r-full" />
                          )}

                          {/* Icon */}
                          <div className="flex-shrink-0 pt-1">
                            <div
                              className={`h-10 w-10 rounded-full flex items-center justify-center border ${
                                !notification.read
                                  ? 'bg-white border-teal-100 shadow-sm text-[#0d9488]'
                                  : 'bg-[var(--bg-gray-50)] border-gray-100 text-gray-600'
                              }`}
                            >
                              <Icon
                                name={getIconName(notification.type)}
                                className="w-6 h-6 text-current"
                              />
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 min-w-0 space-y-1">
                            {isEventBroadcastNotification(notification) ? (
                              (() => {
                                const payload = getNotificationPayload(notification);
                                return (
                                  <>
                                    <p
                                      className={`text-sm leading-snug ${
                                        !notification.read
                                          ? 'text-[#0d9488] font-bold'
                                          : 'text-dark-gray font-medium'
                                      }`}
                                    >
                                      {payload.eventTitle || 'New Event'}
                                    </p>
                                    <div className="rounded-2xl border border-teal-100 bg-white p-3 shadow-sm">
                                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-600">
                                        Event Created
                                      </p>
                                      <p className="mt-2 text-sm text-gray">
                                        A new event is live now. You can join it directly.
                                      </p>
                                      <div className="mt-3 space-y-1 text-xs text-gray">
                                        <p>
                                          <span className="font-semibold text-dark-gray">Date:</span>{' '}
                                          {payload.dateLine || '-'}
                                        </p>
                                        <p>
                                          <span className="font-semibold text-dark-gray">Time:</span>{' '}
                                          {payload.timeLine || '-'}
                                        </p>
                                        <p>
                                          <span className="font-semibold text-dark-gray">Venue:</span>{' '}
                                          {payload.venueName || '-'}
                                        </p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={(event) => {
                                          event.stopPropagation();
                                          handleNotificationClick(notification);
                                        }}
                                        className="mt-3 inline-flex rounded-xl bg-[#0d9488] px-3 py-2 text-xs font-semibold text-white transition hover:opacity-90"
                                      >
                                        Join Event
                                      </button>
                                    </div>
                                    <p className="text-xs text-light-gray pt-1">
                                      {getTimeAgo(notification.createdAt)}
                                    </p>
                                  </>
                                );
                              })()
                            ) : (
                              <>
                                <p
                                  className={`text-sm leading-snug ${
                                    !notification.read
                                      ? 'text-[#0d9488] font-bold'
                                      : 'text-dark-gray font-medium'
                                  }`}
                                >
                                  {notification.type.replace(/_/g, ' ')}
                                </p>
                                <p
                                  className={`text-sm text-gray line-clamp-2 ${
                                    !notification.read ? 'font-medium' : ''
                                  }`}
                                >
                                  {notification.message}
                                </p>
                                {notification.type === NOTIFICATION_TYPES.CALL_WAITER &&
                                  getNotificationPayload(notification)?.tableNo && (
                                    <span className="inline-flex items-center rounded-full bg-teal-50 px-2 py-0.5 text-xs font-semibold text-[#0d9488]">
                                      Table {getNotificationPayload(notification).tableNo}
                                    </span>
                                  )}
                                <p className="text-xs text-light-gray pt-1">
                                  {getTimeAgo(notification.createdAt)}
                                </p>
                              </>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Footer decoration */}
                <div className="bg-[var(--bg-hover)] px-4 py-2 border-t border-gray-100 text-center">
                  {/* Optional: View All link */}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Popup */}
      {showConfirmPopup && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity cursor-pointer"
            onClick={() => setShowConfirmPopup(false)}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm scale-100 opacity-100 transition-all border border-gray-100">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="bg-red-50 p-3 rounded-full">
                <Icon name="Delete" className="w-8 h-8 text-red-500" />
              </div>
              <h3 className="text-lg font-bold text-gray-700">Clear all notifications?</h3>
              <p className="text-sm text-gray-600">
                This action cannot be undone. Are you sure you want to remove all notifications?
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowConfirmPopup(false)}
                className="px-4 py-2.5 rounded-xl border border-gray-100 text-gray-600 font-medium hover:bg-[var(--bg-hover)] transition-all text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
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
                className="px-4 py-2.5 rounded-xl bg-red-500 text-white font-medium hover:opacity-90 shadow-sm transition-all text-sm"
              >
                Yes, Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationMenu;
