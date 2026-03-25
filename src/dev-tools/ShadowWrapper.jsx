import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useShadowDev } from './useShadowDev';

/**
 * Global Wrapper for Shadow Dev Tools.
 * Handles persistent dev identification via logged-in user or previous session.
 * Badge auto-hides after 10s, reappears on hover over a thin edge strip.
 */
const ShadowWrapper = ({ children }) => {
  const { isDeveloper, identifyAsDev } = useShadowDev();
  const user = useSelector((state) => state.auth?.user);
  const userEmail = user?.email;
  const [badgeVisible, setBadgeVisible] = useState(true);
  const hideTimer = useRef(null);

  useEffect(() => {
    if (userEmail && !isDeveloper) {
      identifyAsDev(userEmail);
    }
  }, [userEmail, isDeveloper, identifyAsDev]);

  // Auto-hide badge after 10 seconds
  const startHideTimer = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setBadgeVisible(false), 10000);
  }, []);

  useEffect(() => {
    if (isDeveloper) startHideTimer();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
    };
  }, [isDeveloper, startHideTimer]);

  const showBadge =
    isDeveloper &&
    import.meta.env.DEV &&
    !window.location.pathname.includes('/register');

  return (
    <>
      {children}
      {showBadge && (
        <>
          {/* Hover trigger strip — always visible along top-right edge */}
          {!badgeVisible && (
            <div
              className="fixed top-0 right-0 z-[9999] w-10 h-10 cursor-pointer"
              onMouseEnter={() => {
                setBadgeVisible(true);
                startHideTimer();
              }}
              title="Show dev badge"
            >
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-teal-500 animate-pulse" />
            </div>
          )}

          {/* Badge */}
          <div
            className={`fixed top-2 right-2 z-[9999] transition-all duration-300 ${
              badgeVisible
                ? 'opacity-100 translate-y-0'
                : 'opacity-0 -translate-y-2 pointer-events-none'
            }`}
            onMouseEnter={() => {
              if (hideTimer.current) clearTimeout(hideTimer.current);
            }}
            onMouseLeave={startHideTimer}
          >
            <span className="bg-teal-700 text-[11px] text-white font-semibold px-3 py-1.5 rounded-full shadow-lg border border-teal-400/30">
              SHADOW DEV MODE ⚡
            </span>
          </div>
        </>
      )}
    </>
  );
};

export default ShadowWrapper;
