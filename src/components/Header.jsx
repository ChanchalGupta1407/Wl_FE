import useCanGoBack from '../hooks/useCanGoBack';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
import { useDispatch } from 'react-redux';
import useHandleLogout from '../hooks/useHandleLogout';
import Icon from './Icon/Icon';

const Header = ({ title, sticky = true, zIndex = 20, className = 'font-extrabold' }) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dispatch = useDispatch();
  const handleLogout = useHandleLogout();
  const canGoBack = useCanGoBack();
  const dropdownRef = useRef(null);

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

  return (
    <div
      className={`${
        sticky ? 'fixed top-0 left-0 right-0 lg:sticky lg:left-auto lg:right-auto' : ''
      } z-${zIndex} bg-white pb-4 ${className} shadow-xl mb-3`}
    >
      <div className="flex items-center justify-between">
        {/* Mobile Back Button - visible only on mobile */}
        {canGoBack && (
          <button
            onClick={() => navigate(-1)}
            className="lg:hidden p-2 ml-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
            aria-label="Go back"
          >
            <Icon name="LeftArrow" className="w-6 h-6" />
          </button>
        )}
        {/* Spacer for desktop to balance the layout */}
        <div className="hidden lg:block w-10" />
        <h2 className="text-3xl font-bold pt-3 mb-4 flex-grow text-center">{title}</h2>
        <div className="relative" ref={dropdownRef}>
          <div className="cursor-pointer mr-4" onClick={handleSettingsClick}>
            <Icon name="Setting" className="w-7 h-7" />
          </div>
          {dropdownOpen && (
            <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-100 rounded shadow-lg">
              <ul>
                <li
                  className="px-4 py-2 hover:bg-gray-50 cursor-pointer"
                  onClick={handleChangePassword}
                >
                  Change Password
                </li>
                <li
                  className="px-4 py-2 hover:bg-gray-50 cursor-pointer"
                  onClick={() => logoutClick()}
                >
                  Logout
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        text={'Are you sure you want to log out?'}
        isOpen={isModalOpen}
        onClose={handleLogoutClose}
        onConfirm={async () => {
          handleLogout();
        }}
      />
    </div>
  );
};

export default Header;
