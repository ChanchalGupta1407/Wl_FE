import { useRef, useEffect, useState } from 'react';
import NotificationIcon from './NotificationIcon';
import NotificationItem from './NotificationItem';
import { getBaseurl } from '../utils/Constant';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch notifications from API
  // const fetchNotifications = async () => {
  //   try {
  //     const response = await fetch("https://restaurant-be.workleisure.in/api", {
  //       headers: {
  //         Authorization: `Bearer ${localStorage.getItem("token")}`,
  //       },
  //     });
  //     const data = await response.json();
  //     setNotifications(data.data || []);
  //   } catch (error) {
  //     console.error("Error fetching notifications:", error);
  //   }
  // };

  // useEffect(() => {
  //   fetchNotifications();
  //   const interval = setInterval(fetchNotifications, 30000);

  //   return () => clearInterval(interval);
  // }, []);

  const toggleDropdown = () => setIsOpen(!isOpen);

  const updateStatus = (id, status) => {
    fetch(`${getBaseurl()}/bookings/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
      .then((res) => res.json())
      .then((data) => {
        // Status updated successfully
      })
      .catch((err) => {
        console.error('Error updating booking status:', err);
      });
  };
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const pendingCount = notifications.filter((n) => n.booking_status === 'pending').length;

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Icon */}
      <div onClick={toggleDropdown} className="cursor-pointer">
        <NotificationIcon notificationCount={pendingCount} />
      </div>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 z-10 bg-white shadow-md rounded w-80 max-h-96 overflow-auto mt-2">
          <ul>
            {notifications.map((n) => (
              <NotificationItem
                key={n._id}
                name={n.user_id?.name || 'Unknown'}
                table={n.table_no}
                persons={n.no_of_guests}
                time={new Date(n.starts_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
                date={new Date(n.starts_at).getDate()}
                month={new Date(n.starts_at).toLocaleString('default', { month: 'short' })}
                imgSrc={n.user_id?.img || '/default-avatar.png'}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Notifications;
