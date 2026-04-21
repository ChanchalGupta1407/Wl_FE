import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from './ConfirmationModal';
import { useSelector } from 'react-redux';
import useHandleLogout from '../hooks/useHandleLogout';
import NotificationMenu from './common/NotificationMenu';
import Button from './common/Button';
import Icon from './Icon/Icon';
import QRScannerModal from './common/QRScannerModal';

import useCanGoBack from '../hooks/useCanGoBack';

const DashboardHeader = ({ title }) => {
  const navigate = useNavigate();
  const authUser = useSelector((store) => store.auth.user);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  // const dispatch = useDispatch();
  const handleLogout = useHandleLogout();
  const canGoBack = useCanGoBack();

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
    // Check if running in full native mode via flutter
    const isWebView = navigator.userAgent.includes('WorkLisureMobile');
    if (isWebView && window.FlutterScanner) {
      window.FlutterScanner.postMessage('scan_qr');
    } else {
      setIsQRScannerOpen(true);
    }
  };

  // Setup the global callback for Flutter scanner
  useState(() => {
    window.onQRCodeScanned = (scannedUrl) => {
      if (scannedUrl) {
        // If it's a URL in our domain, navigate to it
        try {
          const url = new URL(scannedUrl);
          if (url.pathname.includes('/send-money/')) {
            navigate(url.pathname);
          } else {
            window.location.href = scannedUrl;
          }
        } catch (e) {
          // If not a valid URL, just log or show error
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
        if (url.pathname.includes('/send-money/')) {
          navigate(url.pathname);
        } else {
          window.location.href = decodedText;
        }
      } catch (e) {
        console.error('Invalid QR Code scanned', decodedText);
      }
    }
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
    <div className="wl-tour-header-shell fixed top-0 left-0 right-0 lg:sticky lg:left-auto lg:right-auto z-30 border-b bg-white py-3 md:py-4 px-3 md:px-6 flex justify-between items-center shadow-sm">
      {/* Mobile Back Button */}
      {canGoBack && (
        <button
          onClick={() => navigate(-1)}
          className="lg:hidden p-1 md:p-2 -ml-1 md:-ml-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
          aria-label="Go back"
        >
          <Icon name="LeftArrow" className="w-5 h-5 md:w-6 md:h-6 mt-[8px]" />
        </button>
      )}
      <h1 className="text-sm md:text-lg lg:text-2xl font-bold text-gray-600 flex-grow lg:flex-grow-0 px-2 md:px-0">
        {title}
      </h1>

      <div className="flex items-center space-x-2 md:space-x-4">
        {authUser?.role === 'professional' && (
          <button
            onClick={handleQRScanClick}
            className="flex items-center justify-center cursor-pointer rounded-full h-8 w-8 md:h-9 md:w-9 border-2 border-primary bg-[#0d9488] hover:opacity-90 transition-opacity flex-shrink-0"
            title="Scan QR Code"
          >
            <Icon name="CameraWhite" className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        )}
        <div className="flex items-center justify-center flex-shrink-0">
          <NotificationMenu />
        </div>
        {/* Take a Tour — animated highlight, entity & professional only */}
        {(['entity_manager', 'professional'].includes(
          authUser?.role?.toLowerCase().replace(/\s+/g, '_'),
        )) && (
          <>
            <style>{`
              @keyframes wl-tour-pulse {
                0%, 100% { box-shadow: 0 0 0 0 rgba(13,148,136,0.6); }
                60%       { box-shadow: 0 0 0 9px rgba(13,148,136,0); }
              }
              @keyframes wl-tour-ring {
                0%   { transform:scale(1);   opacity:0.65; }
                100% { transform:scale(2.1); opacity:0; }
              }
              #tour-help-button {
                animation: wl-tour-pulse 2.2s ease-in-out infinite;
              }
              #tour-help-button:hover { animation:none; }
              #tour-help-button-wrap .wl-ring {
                animation: wl-tour-ring 2.2s ease-out infinite;
              }
              .wl-tour-tip {
                visibility:hidden; opacity:0;
                transition: opacity 0.18s, visibility 0.18s;
                pointer-events:none;
              }
              #tour-help-button-wrap:hover .wl-tour-tip {
                visibility:visible; opacity:1;
              }
            `}</style>

            <div id="tour-help-button-wrap" className="relative flex-shrink-0">
              {/* Tooltip */}
              {/* <span className="wl-tour-tip absolute -top-9 left-1/2 -translate-x-1/2 bg-[#134e4a] text-white text-[11px] font-semibold px-2.5 py-1 rounded-md z-50 whitespace-nowrap">
                Take a Tour
                <span className="absolute left-1/2 -translate-x-1/2 top-full border-4 border-transparent border-t-[#134e4a]" />
              </span> */}

              {/* Expanding ring */}
              <span className="wl-ring absolute inset-0 rounded-full bg-[#0d9488] pointer-events-none" />

              {/* Button */}
              <button
                id="tour-help-button"
                onClick={() =>
                  window.dispatchEvent(new CustomEvent('start-user-tour', { detail: { tourKey: 'dashboard' } }))
                }
                className="relative flex items-center justify-center cursor-pointer rounded-full h-8 w-8 md:h-9 md:w-9 border-2 border-[#2dd4bf] bg-[#0d9488] flex-shrink-0 transition-all duration-200"
                title="Take a Tour"
              >
                <Icon name="QuestionMark" className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </button>
            </div>
          </>
        )}
        <div className="relative flex-shrink-0">
          <div className="relative flex shrink-0 overflow-hidden rounded-full h-8 w-8 md:h-9 md:w-9 border-2 border-primary">
            <div
              className="flex h-full w-full items-center justify-center rounded-full bg-white/90 text-[#0d9488] cursor-pointer"
              onClick={handleSettingsClick}
            >
              <Icon name="Profile" className="w-8 h-8 md:w-10 md:h-10" />
            </div>
          </div>
          {dropdownOpen && (
            <div className="absolute right-0 md:right-2 z-30 mt-2 w-44 md:w-48 bg-white border border-gray-100 rounded shadow-lg">
              <ul>
                <li
                  className="px-3 md:px-2 py-2 hover:bg-[var(--bg-hover)] cursor-pointer flex items-center gap-2 text-sm md:text-base"
                  onClick={handleChangePassword}
                >
                  <Icon name="Lock" className="w-8 h-8 md:w-10 md:h-10 flex-shrink-0" /> Change Password
                </li>
                <li
                  className="px-3 md:px-2 py-2 hover:bg-[var(--bg-hover)] cursor-pointer flex items-center gap-2 text-sm md:text-base"
                  onClick={() => logoutClick()}
                >
                  <Icon name="Logout" className="w-8 h-8 md:w-10 md:h-10 flex-shrink-0" /> Logout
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

      <QRScannerModal
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        onScanSuccess={handleQRScanSuccess}
      />
    </div>
  );
};

export default DashboardHeader;
