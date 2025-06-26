import { LuBell, LuLogOut } from "react-icons/lu";
import { RiLockPasswordLine } from "react-icons/ri";
import { FaRegUser } from "react-icons/fa6";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "./ConfirmationModal";
import useHandleLogout from "../hooks/useHandleLogout";

const DashboardHeader = ({ title }) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [showAllNotifications, setShowAllNotifications] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const handleLogout = useHandleLogout();

  // Sample notification data - replace with your actual data
  const recentNotifications = [
    {
      id: 1,
      user: "Jonathon Smith",
      action: "Place an order",
      orderId: "#254845",
      time: "9 hours ago",
      type: "order",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
    },
    {
      id: 2,
      user: "Jonathon Smith",
      action: "Place an order",
      orderId: "#478541",
      time: "9 hours ago",
      type: "order",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face"
    },
    {
      id: 3,
      user: "Jonathon Smith",
      action: "Place an order",
      orderId: "#26448",
      time: "9 hours ago",
      type: "order",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=40&h=40&fit=crop&crop=face"
    },
    {
      id: 4,
      user: "Jonathon Smith",
      action: "Cancel an order",
      orderId: "#365481",
      time: "9 hours ago",
      type: "cancel",
      avatar: "https://images.unsplash.com/photo-1519244703995-f4e0f30006d5?w=40&h=40&fit=crop&crop=face"
    }
  ];

  const allNotifications = [
    ...recentNotifications,
    {
      id: 5,
      user: "Sarah Johnson",
      action: "Place an order",
      orderId: "#789456",
      time: "12 hours ago",
      type: "order",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b192?w=40&h=40&fit=crop&crop=face"
    },
    {
      id: 6,
      user: "Mike Wilson",
      action: "Cancel an order",
      orderId: "#123789",
      time: "1 day ago",
      type: "cancel",
      avatar: "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=40&h=40&fit=crop&crop=face"
    },
    {
      id: 7,
      user: "Emily Davis",
      action: "Place an order",
      orderId: "#456123",
      time: "1 day ago",
      type: "order",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=40&h=40&fit=crop&crop=face"
    },
    {
      id: 8,
      user: "John Anderson",
      action: "Place an order",
      orderId: "#987654",
      time: "2 days ago",
      type: "order",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
    }
  ];

  const handleSettingsClick = () => {
    setDropdownOpen(!dropdownOpen);
    setNotificationOpen(false);
  };

  const handleNotificationClick = () => {
    setNotificationOpen(!notificationOpen);
    setDropdownOpen(false);
    setShowAllNotifications(false);
  };

  const logoutClick = () => {
    setIsModalOpen(true);
  };

  const handleChangePassword = () => {
    navigate("/change-profile-password");
  };

  const handleLogoutClose = () => {
    setIsModalOpen(false);
    setDropdownOpen(false);
  };

  const handleAllNotificationsClick = () => {
    setShowAllNotifications(true);
  };

  const NotificationItem = ({ notification }) => (
    <div className="flex items-center gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0">
      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
        <img
          src={notification.avatar}
          alt={notification.user}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900">
          <span className="font-medium text-orange-500">{notification.user}</span>
          <span className="text-gray-600 ml-1">{notification.action}</span>
          <span className={`ml-1 ${notification.type === 'order' ? 'text-purple-600' : 'text-gray-600'}`}>
            {notification.orderId}
          </span>
        </p>
        <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
      </div>
      {notification.type === 'order' && (
        <div className="w-2 h-2 bg-orange-500 rounded-full flex-shrink-0"></div>
      )}
    </div>
  );

  return (
    <div className="border-b bg-white py-4 px-6 flex justify-between items-center shadow-sm">
      <div></div>
      <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
      <div className="flex items-center space-x-4">
        {/* Notification Bell */}
        <div className="relative">
          <button
            className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors relative"
            aria-label="Notifications"
            onClick={handleNotificationClick}
          >
            <LuBell size={20} />
            {/* Notification count badge */}
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {recentNotifications.length}
            </span>
          </button>

          {/* Notification Dropdown */}
          {notificationOpen && (
            <div className="absolute right-0 z-30 mt-2 w-80 bg-white border border-gray-200 rounded-lg shadow-lg">
              <div className="p-4 border-b border-gray-100">
                <h3 className="text-lg font-semibold text-gray-900">Notification</h3>
              </div>
              
              <div className={`${showAllNotifications ? 'max-h-96 overflow-y-auto' : ''}`}>
                {(showAllNotifications ? allNotifications : recentNotifications).map((notification) => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))}
              </div>

              {!showAllNotifications && (
                <div className="p-3 border-t border-gray-100 text-center">
                  <button
                    onClick={handleAllNotificationsClick}
                    className="text-purple-600 hover:text-purple-700 font-medium text-sm"
                  >
                    All Notification
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <div className="relative flex shrink-0 overflow-hidden rounded-full h-10 w-10 border-2 border-emerald-500">
            <div
              className="flex h-full w-full items-center justify-center rounded-full bg-emerald-100 text-emerald-700 cursor-pointer"
              onClick={handleSettingsClick}
            >
              <FaRegUser size={20} />
            </div>
          </div>
          {dropdownOpen && (
            <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-200 rounded shadow-lg">
              <ul>
                <li
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center gap-2"
                  onClick={handleChangePassword}
                >
                  <RiLockPasswordLine />
                  Change Password
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>
      <ConfirmationModal
        text={"Are you sure you want to log out?"}
        isOpen={isModalOpen}
        onClose={handleLogoutClose}
        onConfirm={handleLogout}
      />
    </div>
  );
};

export default DashboardHeader;