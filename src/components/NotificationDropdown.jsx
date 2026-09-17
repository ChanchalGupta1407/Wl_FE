import React, { useState } from 'react';
import { ScrollArea } from './ScrollArea';
import { FaBell, FaCross } from 'react-icons/fa6';
import { FaArrowLeft } from 'react-icons/fa';
import Button from './common/Button';

const NotificationDropdown = ({ isOpen, onClose }) => {
  const [showAll, setShowAll] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState(null);

  // Expanded notification data for "All Notifications" view
  const allNotifications = [
    {
      id: '1',
      user: {
        name: 'Jonathon Smith',
        avatar: '/lovable-uploads/aed834ec-c5e6-46b3-9fcc-a59e17343117.png',
      },
      action: 'Place an order',
      orderNumber: '#254845',
      timestamp: '9 hours ago',
      isUnread: true,
      type: 'order',
    },
    {
      id: '2',
      user: {
        name: 'Jonathon Smith',
        avatar: '/lovable-uploads/aed834ec-c5e6-46b3-9fcc-a59e17343117.png',
      },
      action: 'Place an order',
      orderNumber: '#478541',
      timestamp: '9 hours ago',
      isUnread: false,
      type: 'order',
    },
    {
      id: '3',
      user: {
        name: 'Jonathon Smith',
        avatar: '/lovable-uploads/aed834ec-c5e6-46b3-9fcc-a59e17343117.png',
      },
      action: 'Place an order',
      orderNumber: '#26448',
      timestamp: '9 hours ago',
      isUnread: true,
      type: 'order',
    },
    {
      id: '4',
      user: {
        name: 'Jonathon Smith',
        avatar: '/lovable-uploads/aed834ec-c5e6-46b3-9fcc-a59e17343117.png',
      },
      action: 'Cancel an order',
      orderNumber: '#365481',
      timestamp: '9 hours ago',
      isUnread: false,
      type: 'cancel',
    },
    {
      id: '5',
      user: {
        name: 'Sarah Johnson',
        avatar: '/lovable-uploads/aed834ec-c5e6-46b3-9fcc-a59e17343117.png',
      },
      action: 'Place an order',
      orderNumber: '#789456',
      timestamp: '1 day ago',
      isUnread: true,
      type: 'order',
    },
    {
      id: '6',
      user: {
        name: 'Mike Wilson',
        avatar: '/lovable-uploads/aed834ec-c5e6-46b3-9fcc-a59e17343117.png',
      },
      action: 'Cancel an order',
      orderNumber: '#123789',
      timestamp: '2 days ago',
      isUnread: false,
      type: 'cancel',
    },
    {
      id: '7',
      user: {
        name: 'Emily Davis',
        avatar: '/lovable-uploads/aed834ec-c5e6-46b3-9fcc-a59e17343117.png',
      },
      action: 'Place an order',
      orderNumber: '#456123',
      timestamp: '3 days ago',
      isUnread: false,
      type: 'order',
    },
    {
      id: '8',
      user: {
        name: 'David Brown',
        avatar: '/lovable-uploads/aed834ec-c5e6-46b3-9fcc-a59e17343117.png',
      },
      action: 'Place an order',
      orderNumber: '#987654',
      timestamp: '4 days ago',
      isUnread: true,
      type: 'order',
    },
  ];

  const recentNotifications = allNotifications.slice(0, 4);
  const displayNotifications = showAll ? allNotifications : recentNotifications;

  if (!isOpen) return null;

  // Helper to get type badge styling
  const getTypeBadge = (type) => {
    if (type === 'order') {
      return {
        label: 'Order',
        bgClass: 'bg-[#ccfbf1] text-[#0d9488]',
        icon: '🛒',
      };
    }
    if (type === 'cancel') {
      return {
        label: 'Cancellation',
        bgClass: 'bg-red-100 text-red-600',
        icon: '❌',
      };
    }
    return {
      label: type,
      bgClass: 'bg-gray-100 text-gray-600',
      icon: '📋',
    };
  };

  // ─── Detail View ───────────────────────────────────────────────────────
  if (selectedNotification) {
    const n = selectedNotification;
    const badge = getTypeBadge(n.type);

    return (
      <>
        {/* Backdrop */}
        <div className="fixed inset-0 z-40 bg-black/50 bg-opacity-20 cursor-pointer" onClick={onClose} />

        {/* Detail Panel */}
        <div className="absolute right-0 top-full mt-2 w-80 md:w-96 bg-white border border-gray-100 rounded-lg shadow-xl z-50 overflow-hidden">
          {/* Header with back button */}
          <div className="flex items-center gap-3 p-4 border-b border-gray-100 bg-gray-50">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSelectedNotification(null);
              }}
              className="p-1.5 hover:bg-gray-200 rounded-full transition-colors"
              aria-label="Back to notifications"
            >
              <FaArrowLeft size={14} className="text-gray-600" />
            </button>
            <h3 className="text-lg font-semibold text-[#0d9488] flex items-center gap-2">
              Notification Details
            </h3>
          </div>

          {/* Detail Content */}
          <div className="p-5">
            {/* User info */}
            <div className="flex items-center gap-3 mb-5">
              <div className="relative flex-shrink-0">
                <div className="w-12 h-12 rounded-full bg-gray-50 overflow-hidden border-2 border-[#0d9488]/20">
                  <img
                    src={n.user.avatar}
                    alt={n.user.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const fallback = e.target.nextElementSibling;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="hidden w-full h-full bg-[#0d9488] text-white text-sm font-medium items-center justify-center">
                    {n.user.name
                      .split(' ')
                      .map((part) => part[0])
                      .join('')}
                  </div>
                </div>
                {n.isUnread && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div>
                <div className="font-semibold text-gray-900 text-base">{n.user.name}</div>
                <div className="text-xs text-gray-500">{n.timestamp}</div>
              </div>
            </div>

            {/* Type badge */}
            <div className="mb-4">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${badge.bgClass}`}>
                <span>{badge.icon}</span>
                {badge.label}
              </span>
            </div>

            {/* Action detail */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-100">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Action</div>
              <div className="text-sm text-gray-800 font-medium">{n.action}</div>
            </div>

            {/* Order number */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4 border border-gray-100">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Order Number</div>
              <div className={`text-sm font-semibold ${n.type === 'order' ? 'text-[#0d9488]' : 'text-gray-800'}`}>
                {n.orderNumber}
              </div>
            </div>

            {/* Status */}
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Status</div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${n.isUnread ? 'bg-orange-500' : 'bg-green-500'}`}></div>
                <span className="text-sm text-gray-800 font-medium">
                  {n.isUnread ? 'Unread' : 'Read'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ─── List View ─────────────────────────────────────────────────────────
  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/50 bg-opacity-20 cursor-pointer" onClick={onClose} />

      {/* Dropdown */}
      <div className="absolute right-0 top-full mt-2 w-80 md:w-96 bg-white border border-gray-100 rounded-lg shadow-xl z-50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50">
          <h3 className="text-lg font-semibold text-[#0d9488] flex items-center gap-2">
            <FaBell size={20} className="text-gray-600" />
            Notification
          </h3>
          <Button onClick={onClose} className="p-1 hover:bg-gray-50 rounded-full transition-colors">
            <FaCross size={16} className="text-gray-600" />
          </Button>
        </div>

        {/* Notifications List */}
        <ScrollArea className={showAll ? 'h-96' : 'max-h-96'}>
          {displayNotifications.map((notification) => (
            <div
              key={notification.id}
              onClick={() => setSelectedNotification(notification)}
              className={`flex items-start gap-3 p-4 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0 cursor-pointer ${
                notification.isUnread ? 'bg-[#ccfbf1]' : ''
              }`}
            >
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gray-50 overflow-hidden">
                  <img
                    src={notification.user.avatar}
                    alt={notification.user.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      // Fallback to initials if image fails to load
                      const target = e.target;
                      target.style.display = 'none';
                      const fallback = target.nextElementSibling;
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                  <div className="hidden w-full h-full bg-[#0d9488] text-white text-sm font-medium items-center justify-center">
                    {notification.user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                </div>
                {notification.isUnread && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-gray-100"></div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="text-sm">
                  <span className="font-semibold ">{notification.user.name}</span>
                  <span className="text-gray-600 ml-1">{notification.action}</span>
                  <span
                    className={`ml-1 font-medium ${
                      notification.type === 'order' ? 'text-[#0d9488]' : 'text-gray-600'
                    }`}
                  >
                    {notification.orderNumber}
                  </span>
                </div>
                <div className="text-xs text-gray-600 mt-1">{notification.timestamp}</div>
              </div>

              {/* Unread indicator */}
              {notification.isUnread && (
                <div className="w-2 h-2 bg-[#0d9488] rounded-full mt-2"></div>
              )}
            </div>
          ))}
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 bg-gray-50">
          <Button
            onClick={() => setShowAll(!showAll)}
            className="w-full text-center text-[#0d9488] transition-colors duration-200 hover:text-[#13c2b3] font-medium text-sm"
          >
            {showAll ? 'Show Less' : 'All Notification'}
          </Button>
        </div>
      </div>
    </>
  );
};

export default NotificationDropdown;
