import { IoMdNotifications } from 'react-icons/io';

const NotificationIcon = ({ notificationCount }) => {
  return (
      <div className='flex justify-around relative'>
      <IoMdNotifications color='rgb(128 30 30)' className='m-8' size={36} />
      {notificationCount > 0 && (
        <span className='absolute m-7 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 bg-red-600 rounded-full transform translate-x-1/4 -translate-y-1/4 z-10'>
          {notificationCount}
        </span>
      )}
    </div>
  );
};

export default NotificationIcon;
