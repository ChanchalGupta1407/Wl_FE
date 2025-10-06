import toastService from './toastService';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';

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
