import toastService from './toastService';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import { jsPDF } from 'jspdf';


// Utility debounce function
export const debounce = (func, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  };
};

/**
 * Generates and downloads a booking receipt as a PDF file.
 * @param {Object} booking - Booking details object.
 */
export const downloadReceipt = (booking) => {
  if (!booking) return console.error('Booking data is missing.');
  const doc = new jsPDF();
  // Title
  doc.setFontSize(16);
  doc.text('Booking Receipt', 20, 20);
  // Booking details
  doc.setFontSize(12);
  const details = [
    `Booking Name: ${booking.bookingName || 'N/A'}`,
    `Booking Type: ${booking.bookingType || 'N/A'}`,
    `Start Date: ${booking.bookingStartDate ? new Date(booking.bookingStartDate).toLocaleDateString() : 'N/A'}`,
    `End Date: ${booking.bookingEndDate ? new Date(booking.bookingEndDate).toLocaleDateString() : 'N/A'}`,
    `Amount: ₹${booking.bookingAmount || '0.00'}`,
  ];

  let y = 40;
  details.forEach((text) => {
    doc.text(text, 20, y);
    y += 10;
  });

  // Footer
  doc.setFontSize(10);
  doc.text('Thank you for booking with us!', 20, y + 10);
  // Save file
  const fileName = `Booking_${booking.bookingName || 'Receipt'}.pdf`;
  doc.save(fileName);
};

export const getCurrentDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const getOneWeekAgoDate = () => {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  return date.toISOString().split('T')[0];
};

export const handleLogout = () => {
  if (window.confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('User_Data');
    localStorage.removeItem('auth');
    localStorage.removeItem('role');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');

    return true;
  }
  return false; // Return false if the user clicks "Cancel"
};

export const getCurrentUser = () => {
  const { data: user } = useGetCurrentUserDetailsQuery();
  return user?.data?.user;
};

export const handleTimeOut = () => {
  toastService.error('Your session has timed out. Please login again.', {
    position: 'top-center',
    autoClose: 5000,
    // hideProgressBar: true,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
  });

  localStorage.removeItem('User_Data');
  localStorage.removeItem('auth');
  localStorage.removeItem('role');
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};
