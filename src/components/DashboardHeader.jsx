import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
import { useSelector } from 'react-redux';
import { getS3url } from '../utils/Constant';
import useHandleLogout from '../hooks/useHandleLogout';
import NotificationMenu from './common/NotificationMenu';
import Button from './common/Button';
import Icon from './Icon/Icon';
import QRScannerModal from './common/QRScannerModal';
import useCanGoBack from '../hooks/useCanGoBack';

const DashboardHeader = ({ title, backPath }) => {
  const navigate = useNavigate();
  const authUserFromStore = useSelector((store) => store.auth.user);
  const profileUser = useSelector((store) => store.currentUserData?.currentUser);
  const authUser = { ...authUserFromStore, ...profileUser };
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const dropdownRef = useRef(null);
  const handleLogout = useHandleLogout();
  const canGoBack = useCanGoBack();

  const handleBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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

  const handleQRScanClick = () => {
    const isWebView = navigator.userAgent.includes('WorkLisureMobile');
    if (isWebView && window.FlutterScanner) {
      window.FlutterScanner.postMessage('scan_qr');
    } else {
      setIsQRScannerOpen(true);
    }
  };

  useEffect(() => {
    window.onQRCodeScanned = (scannedUrl) => {
      if (scannedUrl) {
        try {
          const url = new URL(scannedUrl);
          const redirectParam = url.searchParams.get('redirect');
          if (url.pathname.includes('/send-money/')) {
            navigate(url.pathname);
          } else if (redirectParam && redirectParam.includes('/send-money/')) {
            navigate(redirectParam);
          } else {
            window.location.href = scannedUrl;
          }
        } catch (e) {
          console.error('Invalid QR Code scanned', scannedUrl);
        }
      }
    };
  }, []);

  const handleQRScanSuccess = (decodedText) => {
    setIsQRScannerOpen(false);
    if (decodedText) {
      try {
        const url = new URL(decodedText);
        const redirectParam = url.searchParams.get('redirect');
        if (url.pathname.includes('/send-money/')) {
          navigate(url.pathname);
        } else if (redirectParam && redirectParam.includes('/send-money/')) {
          navigate(redirectParam);
        } else {
          window.location.href = decodedText;
        }
      } catch (e) {
        console.error('Invalid QR Code scanned', decodedText);
      }
    }
  };

  const handleConfirmLogout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);
    try {
      await handleLogout();
      setIsModalOpen(false);
      setDropdownOpen(false);
      navigate('/signin', { replace: true });
    } catch (e) {
      setIsLoggingOut(false);
      navigate('/signin', { replace: true });
    }
  };

  // Derive user initials for avatar
  const initials = (authUser?.name && typeof authUser.name === 'string' && authUser.name.trim().length > 0)
    ? authUser.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
    : '?';

  // Determine which avatar image to show
  const rawAvatar = authUser?.profile_img || authUser?.entity?.images?.[0] || authUser?.photoURL;
  
  const avatarImage = useMemo(() => {
    if (!rawAvatar || typeof rawAvatar !== 'string') return null;
    if (rawAvatar.includes('placeholder')) return null;
    if (rawAvatar.startsWith('http')) return rawAvatar;
    
    const s3Url = getS3url();
    return s3Url ? `${s3Url}/${rawAvatar}` : rawAvatar;
  }, [rawAvatar]);

  return (
    <div className="wl-tour-header-shell fixed top-0 left-0 right-0 lg:sticky lg:left-auto lg:right-auto z-30 bg-white border-b border-gray-100 px-3 md:px-6 flex justify-between items-center shadow-[0_1px_8px_rgba(0,0,0,0.06)]"
      style={{ height: '56px' }}
    >
      {/* Mobile Back Button */}
      {(canGoBack || backPath) && (
        <button
          onClick={handleBack}
          className="lg:hidden p-1.5 -ml-1 hover:bg-gray-100 rounded-lg transition-colors flex-shrink-0"
          aria-label="Go back"
        >
          <Icon name="LeftArrow" className="w-6 h-6" />
        </button>
      )}

      {/* Page Title */}
      <h1 className="text-base md:text-lg font-semibold text-gray-800 flex-grow lg:flex-grow-0 px-2 md:px-0 truncate">
        {title}
      </h1>

      {/* Actions */}
      <div className="flex items-center gap-1.5 md:gap-2">
        {/* Notifications */}
        <div className="flex items-center justify-center flex-shrink-0">
          <NotificationMenu />
        </div>

        {/* Profile / User menu */}
        <div className="relative flex-shrink-0" ref={dropdownRef}>
          {/* Avatar button — shows user initials */}
          <button
            onClick={handleSettingsClick}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-lg hover:bg-gray-50 transition-colors"
            aria-label="User menu"
          >
            {avatarImage ? (
              <img
                src={avatarImage}
                alt={authUser?.name || 'User Avatar'}
                className="h-7 w-7 md:h-8 md:w-8 rounded-full object-cover flex-shrink-0"
              />
            ) : (
              <div className="h-7 w-7 md:h-8 md:w-8 rounded-full bg-[#0d9488] flex items-center justify-center flex-shrink-0 text-white text-xs font-bold select-none">
                {initials}
              </div>
            )}
            <span className="hidden md:block text-sm font-medium text-gray-700 max-w-[100px] truncate">
              {authUser?.name?.split(' ')[0] || 'Account'}
            </span>
            <svg className="hidden md:block w-4 h-4 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          {/* Dropdown */}
          {dropdownOpen && (
            <div className="absolute right-0 z-30 mt-1.5 w-52 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden">
              {/* User info header */}
              <div 
                className="px-4 py-3 border-b border-gray-50 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => {
                  setDropdownOpen(false);
                  const currentRole = authUser?.role?.toLowerCase();
                  const profilePath = currentRole === 'entity_manager'
                    ? '/entity-manager/profile'
                    : currentRole === 'organisation'
                      ? '/org/profile'
                      : currentRole === 'professional'
                        ? '/booking/profile'
                        : null;
                  if (profilePath) navigate(profilePath);
                }}
              >
                <div className="flex items-center gap-2.5">
                  {avatarImage ? (
                    <img
                      src={avatarImage}
                      alt={authUser?.name || 'User Avatar'}
                      className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-[#0d9488] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {initials}
                    </div>
                  )}
                  <div className="overflow-hidden">
                    <p className="text-sm font-semibold text-gray-800 truncate">{authUser?.name || 'User'}</p>
                    {authUser?.email && <p className="text-[10px] text-gray-500 truncate">{authUser.email}</p>}
                  </div>
                </div>
              </div>

              {/* Menu items */}
              <ul className="py-1">
                {/* QR Scan — professional only */}
                {authUser?.role === 'professional' && (
                  <li
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => {
                      setDropdownOpen(false);
                      handleQRScanClick();
                    }}
                  >
                    <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <Icon name="CameraWhite" className="w-6 h-6" style={{ filter: 'brightness(0) saturate(100%) invert(37%) sepia(98%) saturate(388%) hue-rotate(140deg)' }} />
                    </div>
                    <span className="text-[15px] text-gray-700">Scan QR Code</span>
                  </li>
                )}

                {/* Tour button — entity_manager & professional */}
                {(['entity_manager', 'professional'].includes(
                  authUser?.role?.toLowerCase().replace(/\s+/g, '_'),
                )) && (
                  <li
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
                    onClick={() => {
                      setDropdownOpen(false);
                      window.dispatchEvent(new CustomEvent('start-user-tour', { detail: { tourKey: 'dashboard' } }));
                    }}
                  >
                    <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                      <Icon name="QuestionMark" className="w-6 h-6 text-gray-500" style={{ filter: 'brightness(0) saturate(100%) invert(37%) sepia(98%) saturate(388%) hue-rotate(140deg)' }} />
                    </div>
                    <span className="text-[15px] text-gray-700">Take a Tour</span>
                  </li>
                )}

                <li
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={handleChangePassword}
                >
                  <div className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
                    <Icon name="Lock" className="w-6 h-6" />
                  </div>
                  <span className="text-[15px] text-gray-700">Change Password</span>
                </li>
                <li
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 cursor-pointer transition-colors group"
                  onClick={() => logoutClick()}
                >
                  <div className="w-9 h-9 rounded-xl bg-gray-100 group-hover:bg-red-100 flex items-center justify-center flex-shrink-0 transition-colors">
                    <Icon name="Logout" className="w-6 h-6" />
                  </div>
                  <span className="text-[15px] text-gray-700 group-hover:text-red-600 transition-colors">Logout</span>
                </li>
              </ul>
            </div>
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

      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        onScanSuccess={handleQRScanSuccess}
      />
    </div>
  );
};

export default DashboardHeader;