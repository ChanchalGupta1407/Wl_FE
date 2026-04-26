import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
// import { useDispatch } from 'react-redux';
import { useLogoutMutation } from '@/store/services/authApi';
import NotificationMenu from './common/NotificationMenu';
import Icon from './Icon/Icon';

const OrganisationHeader = ({ title, backPath }) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  // const dispatch = useDispatch();
  const [logout] = useLogoutMutation();
  const dropdownRef = useRef(null);

  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [dropdownOpen]);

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
        await logout();

        setIsModalOpen(false);
        setDropdownOpen(false);

        navigate('/signin', { replace: true });
      } catch (e) {
        setIsLoggingOut(false);
      }
    }, 300);
  };
  return (
    <div className="border-b bg-white py-4 px-6 flex justify-between items-center shadow-sm">
      <div className="flex items-center">
        {backPath && (
          <button
            onClick={handleBack}
            className="lg:hidden p-1 md:p-2 -ml-1 md:-ml-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0 mr-2"
            aria-label="Go back"
          >
            <Icon name="LeftArrow" className="w-5 h-5 md:w-6 md:h-6" />
          </button>
        )}
      </div>
      <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-gray-600"> {title}</h1>

      <div className="flex items-center space-x-4">
        <div className="flex items-center justify-center">
          <NotificationMenu />
        </div>
        <div className="relative" ref={dropdownRef}>
          <div className="relative flex shrink-0 overflow-hidden rounded-full h-9 w-9 border-2 border-primary">
            <div
              className="flex h-full w-full items-center justify-center rounded-full bg-white/90 text-[#0d9488] cursor-pointer"
              onClick={handleSettingsClick}
            >
              <Icon name="Profile" className="w-8 h-8" />
            </div>
          </div>
          {dropdownOpen && (
            <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-100 rounded shadow-lg">
              <ul>
                <li
                  className="px-2 py-2 hover:bg-[var(--bg-hover)] cursor-pointer flex items-center gap-2"
                  onClick={handleChangePassword}
                >
                  <Icon name="Lock" className="w-7 h-7" /> Change Password
                </li>
                <li
                  className="px-2 py-2 hover:bg-[var(--bg-hover)] cursor-pointer flex items-center gap-2"
                  onClick={() => logoutClick()}
                >
                  <Icon name="Logout" className="w-7 h-7" /> Logout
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

export default OrganisationHeader;
