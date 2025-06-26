import {useRef,  useEffect, useState } from "react";
import { io } from "socket.io-client";
import NotificationIcon from "./NotificationIcon";
import NotificationItem from "./NotificationItem";
<<<<<<< HEAD
 
// Connect socket
const socket = io("http://localhost:3000");
 
const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null)
 
=======

// Connect socket
const socket = io("http://localhost:3000");

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null) 

>>>>>>> 2708e7ad34349a741c27e46b8c509f7f69525e3c
  useEffect(() => {
    // Initial fetch of bookings
    fetch("http://localhost:3000/api/bookings", {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    })
      .then(res => res.json())
      .then(data => setNotifications(data.data || []));
<<<<<<< HEAD

 
      // console.log("Initial bookings", data.data);
 
=======
 

      // console.log("Initial bookings", data.data);

>>>>>>> 2708e7ad34349a741c27e46b8c509f7f69525e3c
    // Listen for new booking created
    socket.on("new-booking", ({ booking }) => {
      console.log("Received new booking via socket:", booking);
      setNotifications(prev => [booking, ...prev]);
    });
<<<<<<< HEAD
 
=======

>>>>>>> 2708e7ad34349a741c27e46b8c509f7f69525e3c
    // Listen for status changes
    socket.on("booking-status-changed", ({ booking }) => {
      setNotifications(prev =>
        prev.map(n => n._id === booking._id ? booking : n)
      );
    });
<<<<<<< HEAD
 
=======

>>>>>>> 2708e7ad34349a741c27e46b8c509f7f69525e3c
    // Cleanup listeners on unmount
    return () => {
      socket.off("new-booking");
      socket.off("booking-status-changed");
    };
  }, []);
<<<<<<< HEAD
 
 
  const toggleDropdown = () => setIsOpen(!isOpen);
 
  
 
=======


  const toggleDropdown = () => setIsOpen(!isOpen);

  

>>>>>>> 2708e7ad34349a741c27e46b8c509f7f69525e3c
  const updateStatus = (id, status) => {
    fetch(`http://localhost:3000/api/bookings/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status })
    })
      .then(res => res.json())
      .then(data => console.log("Booking status updated:", data))
      .catch(err => console.error("Error updating booking status:", err));
  };
<<<<<<< HEAD
 
=======

>>>>>>> 2708e7ad34349a741c27e46b8c509f7f69525e3c
  useEffect(()=>{
    const handleClickOutside = (event) =>{
      if(
        dropdownRef.current &&
        !dropdownRef.current.contains(event.taget)
      ){
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () =>{
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, []);
<<<<<<< HEAD
 
  const pendingCount = notifications.filter((n)=> n.booking_status === 'pending').length;
 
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
            {notifications.map(n => (
<NotificationItem
=======

  const pendingCount = notifications.filter((n)=> n.booking_status === 'pending').length;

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
            {notifications.map(n => (
              <NotificationItem
>>>>>>> 2708e7ad34349a741c27e46b8c509f7f69525e3c
                key={n._id}
                name={n.user_id?.name || "Unknown"}
                table={n.table_no}
                persons={n.no_of_guests}
                time={new Date(n.booking_start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                date={new Date(n.booking_start_time).getDate()}
                month={new Date(n.booking_start_time).toLocaleString("default", { month: "short" })}
                imgSrc={n.user_id?.img || "/default-avatar.png"}
              />
            ))}
<<<<<<< HEAD
</ul>
</div>
      )}
</div>
  );
};
=======
          </ul>
        </div>
      )}
    </div>
  );
};
  
>>>>>>> 2708e7ad34349a741c27e46b8c509f7f69525e3c
export default Notifications;