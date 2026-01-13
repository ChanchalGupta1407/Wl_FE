import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
// import { useDispatch } from 'react-redux';
import useHandleLogout from '../hooks/useHandleLogout';
import NotificationMenu from './common/NotificationMenu';
import Button from './common/Button';
import Icon from './Icon/Icon';

const DashboardHeader = ({ title }) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  // const dispatch = useDispatch();
  const handleLogout = useHandleLogout();

  const handleSettingsClick = () => {
    setDropdownOpen(!dropdownOpen);
  };

  const logoutClick = () => {
    setIsModalOpen(true);
  };

  const handleChangePassword = () => {
    navigate('/change-profile-password');
  };

  const handleLogoutClose = () => {
    setIsModalOpen(false);
    setDropdownOpen(false);
  };
  const handleConfirmLogout = () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    setTimeout(async () => {
      try {
        await handleLogout();

        setIsModalOpen(false);
        setDropdownOpen(false);

        navigate('/signin', { replace: true });
      } catch (e) {
        setIsLoggingOut(false);
      }
    }, 300);
  };
  return (
    <div className="border-b white-bg py-4 px-6 flex justify-between items-center shadow-sm">
      <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-gray"> {title}</h1>

      <div className="flex items-center space-x-4">
        <Button
          className="w-9 h-9 rounded-full border border-gray flex items-center justify-center  gray-button transition-colors"
          aria-label="Notifications"
        >
          <NotificationMenu />
        </Button>
        <div className="relative">
          <div className="relative flex shrink-0 overflow-hidden rounded-full h-9 w-9 border-2 border-primary">
            <div
              className="flex h-full w-full items-center justify-center rounded-full bg-color-custom text-teal-primary cursor-pointer"
              onClick={handleSettingsClick}
            >
              <Icon name="Profile" className="w-10 h-10" />
            </div>
          </div>
          {dropdownOpen && (
            <div className="absolute right-2 z-30 mt-2 w-48 white-bg border border-gray rounded shadow-lg">
              <ul>
                <li
                  className="px-2 py-2 hover:bg-[var(--bg-hover)] cursor-pointer flex items-center gap-2"
                  onClick={handleChangePassword}
                >
                  <Icon name="Lock" className="w-10 h-10" /> Change Password
                </li>
                <li
                  className="px-2 py-2 hover:bg-[var(--bg-hover)] cursor-pointer flex items-center gap-2"
                  onClick={() => logoutClick()}
                >
                  <Icon name="Logout" className="w-10 h-10" /> Logout
                </li>
              </ul>
            </div>
          )}{' '}
        </div>
      </div>
        <ConfirmationModal
             text="Are you sure you want to log out?"
             isOpen={isModalOpen}
             onClose={handleLogoutClose}
             confirmText={isLoggingOut ? 'Logging out…' : 'Yes'}
             disableConfirm={isLoggingOut}
             onConfirm={handleConfirmLogout}
           />
    </div>
  );
};

export default DashboardHeader;
