import useCanGoBack from '../hooks/useCanGoBack';
import { useState, useEffect, useRef } from 'react';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import CurrentUserProfile from '../pages/CurrentUserProfile';
import Modal from './Modal';
import ConfirmationModal from './ConfirmationModal';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import useHandleLogout from '../hooks/useHandleLogout';
import NotificationMenu from '../components/common/NotificationMenu';
import Icon from './Icon/Icon';

function AdminPortalHeader({ title, onHandleClick, showButton }) {
  const navigate = useNavigate();

  const [isOpenModal, setIsOpenModal] = useState(false);
  const { data: currentuser } = useGetCurrentUserDetailsQuery();
  const currentUserDataName = currentuser?.data?.user || {};
  const { name = '' } = currentUserDataName;

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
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

  const handleLogoutClose = () => {
    setIsModalOpen(false);
    setDropdownOpen(false);
  };
  return (
    <>
      <div className="fixed top-0 left-0 right-0 lg:sticky lg:left-auto lg:right-auto z-30 bg-white py-4 px-4 flex items-center">
        {/* Mobile Back Button */}
        {canGoBack && (
          <button
            onClick={() => navigate(-1)}
            className="lg:hidden p-2 -ml-2 text-gray-600 hover:text-gray-900 transition-colors flex-shrink-0"
            aria-label="Go back"
          >
            <Icon name="LeftArrow" className="w-5 h-5" />
          </button>
        )}
        <div className="hidden lg:flex justify-center gap-0 md:justify-end md:w-auto">
          {showButton && (
            <button
              onClick={onHandleClick}
              className="border-2 button text-white px-3 py-2 rounded-xl"
            >
              + Add Entity
            </button>
          )}
        </div>
        <h1 className="text-lg md:text-xl lg:text-2xl font-bold text-center md:text-center flex-grow ml-0 md:ml-11">
          {title}
        </h1>
        <div className="flex gap-3">
          <div>
            <NotificationMenu />
          </div>
          <div className="relative" ref={dropdownRef}>
            <div className="relative flex shrink-0 overflow-hidden rounded-full h-10 w-10 border-2 border-primary">
              <div
                className="flex h-full w-full items-center justify-center rounded-full bg-white/90 text-[#0d9488] cursor-pointer"
                onClick={handleSettingsClick}
              >
                <Icon name="Profile" className="w-9 h-9" />
              </div>
            </div>
            {dropdownOpen && (
              <div className="absolute right-2 z-30 mt-2 w-48 bg-white border border-gray-100 rounded shadow-lg">
                <ul>
                  <li
                    className="px-2 py-2 hover:bg-[var(--bg-hover)] rounded-xl cursor-pointer flex items-center gap-2"
                    onClick={() => setIsOpenModal((show) => !show)}
                  >
                    <Icon name="User" className="w-10 h-10" /> Profile
                  </li>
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
                    <Icon name="Logout" className="w-10 h-10" />
                    Logout
                  </li>
                </ul>
              </div>
            )}
          </div>

          {isOpenModal && (
            <Modal onClose={() => setIsOpenModal(false)}>
              <CurrentUserProfile onClose={() => setIsOpenModal(false)} />
            </Modal>
          )}
        </div>
      </div>
      <div className="h-px w-full bg-gray-50" />

      <ConfirmationModal
        text="Are you sure you want to log out?"
        isOpen={isModalOpen}
        onClose={handleLogoutClose}
        confirmText={isLoggingOut ? 'Logging out…' : 'Yes'}
        disableConfirm={isLoggingOut}
        onConfirm={handleConfirmLogout}
      />
    </>
  );
}

export default AdminPortalHeader;
