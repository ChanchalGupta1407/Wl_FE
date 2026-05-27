import useCanGoBack from '../hooks/useCanGoBack';
import { useState, useEffect, useRef, useMemo } from 'react';
import { useGetCurrentUserDetailsQuery } from '@/store/services/userApi';
import CurrentUserProfile from '../pages/CurrentUserProfile';
import Modal from './Modal';
import ConfirmationModal from './ConfirmationModal';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { getS3url } from '../utils/Constant';
import useHandleLogout from '../hooks/useHandleLogout';
import NotificationMenu from '../components/common/NotificationMenu';
import Icon from './Icon/Icon';
import { useInvalidateGlobalCacheMutation } from '@/store/services/adminApi';
import toast from '@/utils/toastService';

function AdminPortalHeader({ title, onHandleClick, showButton }) {
  const navigate = useNavigate();

  const [isOpenModal, setIsOpenModal] = useState(false);
  const { data: currentuser } = useGetCurrentUserDetailsQuery();
  const currentUserDataName = currentuser?.data?.user || {};
  const { name = '', role = 'admin' } = currentUserDataName;

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const dispatch = useDispatch();
  const handleLogout = useHandleLogout();
  const canGoBack = useCanGoBack();
  const dropdownRef = useRef(null);

  const [invalidateGlobalCache, { isLoading: isClearingCache }] = useInvalidateGlobalCacheMutation();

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

  const handleClearCache = async () => {
    try {
      await invalidateGlobalCache().unwrap();
      toast.success('System cache cleared successfully!');
      setDropdownOpen(false);
    } catch (err) {
      toast.error('Failed to clear cache');
    }
  };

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

  // Derive user initials for avatar
  const initials = name
    ? name
        .split(' ')
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : '?';

  const rawAvatar = currentuser?.data?.user?.profile_img || currentuser?.data?.user?.photoURL;
  
  const avatarImage = useMemo(() => {
    if (!rawAvatar || typeof rawAvatar !== 'string') return null;
    if (rawAvatar.includes('placeholder')) return null;
    if (rawAvatar.startsWith('http')) return rawAvatar;
    
    const s3Url = getS3url();
    return s3Url ? `${s3Url}/${rawAvatar}` : rawAvatar;
  }, [rawAvatar]);

  return (
    <>
      <div className="fixed top-0 left-0 right-0 lg:sticky lg:left-auto lg:right-auto z-30 bg-white border-b border-gray-100 px-3 md:px-6 py-3 flex items-center justify-between shadow-[0_1px_8px_rgba(0,0,0,0.06)]"
        style={{ height: '56px' }}
      >
        <div className="flex items-center gap-3">
          {/* Mobile Back Button */}
          {canGoBack && (
            <button
              onClick={() => navigate(-1)}
              className="lg:hidden p-1.5 -ml-1 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
              aria-label="Go back"
            >
              <Icon name="LeftArrow" className="w-6 h-6" />
            </button>
          )}

          {/* Add Entity Button - Desktop Only */}
          <div className="hidden lg:block">
            {showButton && (
              <button
                onClick={onHandleClick}
                className="bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-medium px-4 py-1.5 rounded-lg transition-colors shadow-sm"
              >
                + Add Entity
              </button>
            )}
          </div>
        </div>

        {/* Page Title */}
        <h1 className="text-base md:text-lg font-semibold text-gray-800 flex-grow text-center truncate px-4">
          {title}
        </h1>

        {/* Actions */}
        <div className="flex items-center gap-1.5 md:gap-2">
          {/* Add Entity Button - Mobile Only */}
          <div className="lg:hidden">
            {showButton && (
              <button
                onClick={onHandleClick}
                className="bg-[#0d9488] hover:bg-[#0f766e] text-white text-xs font-medium px-2.5 py-1.5 rounded-lg transition-colors shadow-sm whitespace-nowrap"
              >
                + Add
              </button>
            )}
          </div>

          <div className="flex items-center justify-center flex-shrink-0">
            <NotificationMenu />
          </div>

          <div className="relative flex-shrink-0" ref={dropdownRef}>
            {/* Avatar button — shows user initials or image */}
            <button
              onClick={handleSettingsClick}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-gray-50 transition-colors"
              aria-label="User menu"
            >
              {avatarImage ? (
                <img
                  src={avatarImage}
                  alt={name || 'Admin'}
                  className="h-7 w-7 md:h-8 md:w-8 rounded-full object-cover flex-shrink-0"
                />
              ) : (
                <div className="h-7 w-7 md:h-8 md:w-8 rounded-full bg-[#0d9488] flex items-center justify-center flex-shrink-0 text-white text-xs font-bold select-none">
                  {initials}
                </div>
              )}
              <span className="hidden md:block text-sm font-medium text-gray-700 max-w-[100px] truncate">
                {name?.split(' ')[0] || 'Admin'}
              </span>
              <svg className="hidden md:block w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 z-30 mt-1.5 w-52 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden">
                {/* User info header */}
                <div className="px-4 py-3 border-b border-gray-50">
                  <div className="flex items-center gap-2.5">
                    {avatarImage ? (
                      <img
                        src={avatarImage}
                        alt={name || 'Admin'}
                        className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                      />
                    ) : (
                      <div className="h-8 w-8 rounded-full bg-[#0d9488] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {initials}
                      </div>
                    )}
                    <div className="overflow-hidden">
                      <p className="text-sm font-semibold text-gray-800 truncate">{name || 'Admin'}</p>
                      <p className="text-[10px] text-gray-400 capitalize truncate">{role?.replace(/_/g, ' ')}</p>
                    </div>
                  </div>
                </div>

                {/* Menu items */}
                <ul className="py-1">
                  <li
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => {
                      setIsOpenModal(true);
                      setDropdownOpen(false);
                    }}
                  >
                    <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <Icon name="User" className="w-6 h-6" />
                    </div>
                    <span className="text-sm text-gray-700">Profile</span>
                  </li>
                  <li
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={handleChangePassword}
                  >
                    <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <Icon name="Lock" className="w-6 h-6" />
                    </div>
                    <span className="text-sm text-gray-700">Change Password</span>
                  </li>
                  <li
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={handleClearCache}
                  >
                    <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <Icon name="Refresh" className={`w-6 h-6 ${isClearingCache ? 'animate-spin' : ''}`} />
                    </div>
                    <span className="text-sm text-gray-700">{isClearingCache ? 'Clearing...' : 'Clear System Cache'}</span>
                  </li>
                  <li
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 cursor-pointer transition-colors group"
                    onClick={() => logoutClick()}
                  >
                    <div className="w-7 h-7 rounded-lg bg-gray-100 group-hover:bg-red-100 flex items-center justify-center flex-shrink-0 transition-colors">
                      <Icon name="Logout" className="w-6 h-6" />
                    </div>
                    <span className="text-sm text-gray-700 group-hover:text-red-600 transition-colors">Logout</span>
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
