import React, { useState } from 'react';
import { ScrollArea } from './ScrollArea';
import { FaBell, FaCross } from 'react-icons/fa6';
import Button from './common/Button';

const NotificationDropdown = ({ isOpen, onClose }) => {
  const [showAll, setShowAll] = useState(false);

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

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 black-bg bg-opacity-20" onClick={onClose} />

      {/* Dropdown */}
      <div className="absolute right-0 top-full mt-2 w-80 md:w-96 white-bg border border-gray rounded-lg shadow-xl z-50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray bg-gray">
          <h3 className="text-lg font-semibold text-teal-primary flex items-center gap-2">
            <FaBell size={20} className="text-gray" />
            Notification
          </h3>
          <Button onClick={onClose} className="p-1 hover:bg-gray rounded-full transition-colors">
            <FaCross size={16} className="text-gray" />
          </Button>
        </div>

        {/* Notifications List */}
        <ScrollArea className={showAll ? 'h-96' : 'max-h-96'}>
          {displayNotifications.map((notification) => (
            <div
              key={notification.id}
              className={`flex items-start gap-3 p-4 hover:bg-gray transition-colors border-b border-gray last:border-b-0 ${
                notification.isUnread ? 'bg-teal-light' : ''
              }`}
            >
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gray overflow-hidden">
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
                  <div className="hidden w-full h-full bg-primary white-text text-sm font-medium items-center justify-center">
                    {notification.user.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </div>
                </div>
                {notification.isUnread && (
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange rounded-full border-2 border-gray"></div>
                )}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="text-sm">
                  <span className="font-semibold ">{notification.user.name}</span>
                  <span className="text-gray ml-1">{notification.action}</span>
                  <span
                    className={`ml-1 font-medium ${
                      notification.type === 'order' ? 'text-teal-primary' : 'text-gray'
                    }`}
                  >
                    {notification.orderNumber}
                  </span>
                </div>
                <div className="text-xs text-gray mt-1">{notification.timestamp}</div>
              </div>

              {/* Unread indicator */}
              {notification.isUnread && (
                <div className="w-2 h-2 bg-teal-primary rounded-full mt-2"></div>
              )}
            </div>
          ))}
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t border-gray bg-gray">
          <Button
            onClick={() => setShowAll(!showAll)}
            className="w-full text-center text-teal-hover-600 font-medium text-sm transition-colors"
          >
            {showAll ? 'Show Less' : 'All Notification'}
          </Button>
        </div>
      </div>
    </>
  );
};

export default NotificationDropdown;
