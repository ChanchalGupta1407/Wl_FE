import React, { useState, useEffect, useRef, useCallback, useTransition } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { tourSteps, TOUR_VERSIONS } from '../../constants/tourSteps';

const normalizeRole = (roleStr) => {
  if (!roleStr) return null;
  return roleStr.toLowerCase().replace(/\s+/g, '_');
};

const FULL_TOUR_ROLES = ['entity_manager', 'professional'];

const buildSlides = (role) => {
  const groups = tourSteps[role]?.pageGroups;
  if (!groups) return [];

  return groups.map((group) => ({
    route: group.route,
    title: group.steps[0]?.title || '',
    content: group.steps[0]?.content || '',
    sidebarLabel: group.steps[0]?.sidebarLabel || '',
  }));
};

const getTourLabelKey = (label) => label.toLowerCase().replace(/\s+/g, '-');

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const PANEL_TOP_OFFSET = -6;
const PANEL_LEFT_GAP = 18;

const UserTour = () => {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  const panelRef = useRef(null);
  navigateRef.current = navigate;

  const [, startNav] = useTransition();

  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);
  const [slides, setSlides] = useState([]);
  const [isNavigating, setIsNavigating] = useState(false);
  const [panelLeft, setPanelLeft] = useState(280);
  const [panelTop, setPanelTop] = useState(96);

  const role = normalizeRole(user?.role);
  const isTourRole = FULL_TOUR_ROLES.includes(role);

  const doneKey = `wl_tour_done_v${TOUR_VERSIONS.main}_${role}`;
  const sessionKey = `wl_tour_session_${role}`;

  const goToSlide = useCallback(
    (nextIdx, allSlides) => {
      const slide = allSlides[nextIdx];
      if (!slide) return;

      const targetRoute = slide.route;
      const needsNav = targetRoute && targetRoute !== window.location.pathname;

      if (needsNav) {
        setIsNavigating(true);
        startNav(() => {
          navigateRef.current(targetRoute);
        });
        window.setTimeout(() => {
          setIdx(nextIdx);
          setIsNavigating(false);
        }, 500);
        return;
      }

      setIdx(nextIdx);
    },
    [startNav],
  );

  const startTour = useCallback(
    (clearDone = false) => {
      if (!role || !user || !isTourRole) return;

      if (clearDone) {
        localStorage.removeItem(doneKey);
      } else if (localStorage.getItem(doneKey)) {
        return;
      }

      const allSlides = buildSlides(role);
      if (!allSlides.length) return;

      setSlides(allSlides);
      setIdx(0);
      setIsNavigating(false);
      setVisible(true);
    },
    [doneKey, isTourRole, role, user],
  );

  const goNext = useCallback(() => {
    if (isNavigating) return;

    const nextIdx = idx + 1;
    if (nextIdx >= slides.length) {
      setVisible(false);
      localStorage.setItem(doneKey, 'true');
      return;
    }

    goToSlide(nextIdx, slides);
  }, [doneKey, goToSlide, idx, isNavigating, slides]);

  const goPrev = useCallback(() => {
    if (isNavigating || idx === 0) return;
    goToSlide(idx - 1, slides);
  }, [goToSlide, idx, isNavigating, slides]);

  const skip = useCallback(() => {
    setVisible(false);
    localStorage.setItem(doneKey, 'true');
  }, [doneKey]);

  useEffect(() => {
    if (!user) {
      Object.keys(sessionStorage)
        .filter((key) => key.startsWith('wl_tour_session_'))
        .forEach((key) => sessionStorage.removeItem(key));
    }
  }, [user]);

  useEffect(() => {
    if (!user || !role || !isTourRole) return;
    if (sessionStorage.getItem(sessionKey)) return;
    if (localStorage.getItem(doneKey)) return;

    sessionStorage.setItem(sessionKey, 'shown');

    const timer = window.setTimeout(() => startTour(), 2000);
    return () => window.clearTimeout(timer);
  }, [doneKey, isTourRole, role, sessionKey, startTour, user]);

  useEffect(() => {
    const handler = () => {
      if (!role || !isTourRole) return;
      startTour(true);
    };

    window.addEventListener('start-user-tour', handler);
    return () => window.removeEventListener('start-user-tour', handler);
  }, [isTourRole, role, startTour]);

  useEffect(() => {
    if (!visible) {
      document.body.classList.remove('wl-tour-active');
      return undefined;
    }

    document.body.classList.add('wl-tour-active');

    return () => {
      document.body.classList.remove('wl-tour-active');
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return undefined;

    let frameOne = null;
    let frameTwo = null;

    const syncPanelPosition = () => {
      if (window.innerWidth < 1024) {
        setPanelLeft(280);
        setPanelTop(96);
        return;
      }

      if (!slides[idx]?.sidebarLabel || idx === 0 || idx === slides.length - 1) {
        const sidebarEl = document.querySelector('.wl-tour-sidebar-shell');
        const sidebarRect = sidebarEl?.getBoundingClientRect();
        setPanelLeft((sidebarRect?.right || 256) + 24);
        setPanelTop(96);
        return;
      }

      const labelKey = getTourLabelKey(slides[idx].sidebarLabel);
      const sidebarItem = document.querySelector(`[data-tour-label="${labelKey}"]`);

      if (!sidebarItem) {
        const sidebarEl = document.querySelector('.wl-tour-sidebar-shell');
        const sidebarRect = sidebarEl?.getBoundingClientRect();
        setPanelLeft((sidebarRect?.right || 256) + 24);
        setPanelTop(96);
        return;
      }

      sidebarItem.scrollIntoView({
        block: 'center',
        behavior: 'auto',
      });

      frameOne = window.requestAnimationFrame(() => {
        frameTwo = window.requestAnimationFrame(() => {
          const itemRect = sidebarItem.getBoundingClientRect();
          const panelRect = panelRef.current?.getBoundingClientRect();
          const panelHeight = panelRect?.height || 360;
          const panelWidth = panelRect?.width || 440;
          const desiredTop = itemRect.top + PANEL_TOP_OFFSET;
          const desiredLeft = itemRect.right + PANEL_LEFT_GAP;
          const maxTop = Math.max(96, window.innerHeight - panelHeight - 24);
          const maxLeft = Math.max(280, window.innerWidth - panelWidth - 24);

          setPanelLeft(clamp(desiredLeft, 280, maxLeft));
          setPanelTop(clamp(desiredTop, 96, maxTop));
        });
      });
    };

    const timer = window.setTimeout(syncPanelPosition, 80);
    window.addEventListener('resize', syncPanelPosition);

    return () => {
      window.clearTimeout(timer);
      if (frameOne) window.cancelAnimationFrame(frameOne);
      if (frameTwo) window.cancelAnimationFrame(frameTwo);
      window.removeEventListener('resize', syncPanelPosition);
    };
  }, [idx, slides, visible]);

  if (!visible || !user || !isTourRole || slides.length === 0) return null;

  const step = slides[idx];
  const isFirst = idx === 0;
  const isLast = idx === slides.length - 1;
  const progress = ((idx + 1) / slides.length) * 100;

  return (
    <>
      <style>{`
        body.wl-tour-active {
          overflow: hidden;
        }
        @keyframes wl-slide-up {
          from { opacity: 0; transform: translateX(-50%) translateY(24px); }
          to { opacity: 1; transform: translateX(-50%) translateY(0); }
        }
        @keyframes wl-side-in {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes wl-content-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes wl-spin {
          to { transform: rotate(360deg); }
        }
        .wl-btn-next:hover:not(:disabled) {
          opacity: 0.88;
          transform: scale(1.02);
        }
        .wl-btn-back:hover:not(:disabled) {
          background: #f0fdfa !important;
        }
        .wl-tour-blur {
          position: fixed;
          inset: 0;
          z-index: 40;
          background: rgba(15, 23, 42, 0.18);
          backdrop-filter: blur(7px);
          -webkit-backdrop-filter: blur(7px);
        }
        body.wl-tour-active #tour-sidebar-list {
          padding-bottom: 340px;
        }
        body.wl-tour-active .wl-tour-sidebar-shell,
        body.wl-tour-active .wl-tour-header-shell {
          position: relative;
          z-index: 60;
        }
        @media (min-width: 1024px) {
          .wl-tour-panel {
            top: var(--wl-tour-top) !important;
            bottom: auto !important;
            left: var(--wl-tour-left) !important;
            transform: none !important;
            max-width: min(460px, calc(100vw - var(--wl-tour-left) - 32px)) !important;
            animation: wl-side-in 0.35s ease !important;
            transition: top 0.35s ease, left 0.2s ease;
          }
        }
        @media (max-width: 768px) {
          .wl-tour-panel {
            bottom: max(32px, env(safe-area-inset-bottom, 32px)) !important;
            width: calc(100vw - 32px) !important;
          }
        }
      `}</style>

      <div className="wl-tour-blur" />

      <div
        className="wl-tour-panel"
        ref={panelRef}
        style={{
          position: 'fixed',
          bottom: '32px',
          left: '50%',
          transform: 'translateX(-50%)',
          '--wl-tour-left': `${panelLeft}px`,
          '--wl-tour-top': `${panelTop}px`,
          zIndex: 9999,
          width: '440px',
          maxWidth: 'calc(100vw - 32px)',
          animation: 'wl-slide-up 0.4s cubic-bezier(0.34, 1.45, 0.64, 1)',
          fontFamily: 'inherit',
        }}
      >
        <div
          style={{
            background: '#fff',
            borderRadius: '18px',
            border: '1.5px solid #ccfbf1',
            boxShadow: '0 20px 60px rgba(13, 148, 136, 0.2), 0 4px 20px rgba(0, 0, 0, 0.07)',
            overflow: 'hidden',
          }}
        >
          <div style={{ height: '4px', background: '#f0fdfa' }}>
            <div
              style={{
                height: '100%',
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #0d9488, #2dd4bf)',
                transition: 'width 0.5s ease',
                borderRadius: '0 4px 4px 0',
              }}
            />
          </div>

          <div style={{ padding: '20px 22px 0' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                marginBottom: '14px',
              }}
            >
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: '700',
                  color: '#0d9488',
                  background: '#f0fdfa',
                  padding: '4px 12px',
                  borderRadius: '100px',
                  border: '1px solid #2dd4bf',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                }}
              >
                {isNavigating ? 'Loading...' : `${idx + 1} of ${slides.length}`}
              </span>

              <button
                onClick={skip}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#0d9488',
                  fontSize: '13px',
                  fontWeight: '600',
                  textDecoration: 'underline',
                  textDecorationStyle: 'dotted',
                  padding: 0,
                  flexShrink: 0,
                }}
              >
                Skip Tour
              </button>
            </div>

            <div
              key={`${idx}-${isNavigating}`}
              style={{ animation: 'wl-content-in 0.3s ease', minHeight: '82px' }}
            >
              {isNavigating ? (
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '12px' }}
                >
                  <div
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      border: '2.5px solid #ccfbf1',
                      borderTopColor: '#0d9488',
                      animation: 'wl-spin 0.7s linear infinite',
                    }}
                  />
                  <p style={{ margin: 0, fontSize: '14px', color: '#9ca3af' }}>
                    Taking you to the next tab...
                  </p>
                </div>
              ) : (
                <>
                  <h3
                    style={{
                      margin: '0 0 10px',
                      fontSize: '17px',
                      fontWeight: '700',
                      color: '#134e4a',
                      lineHeight: '1.4',
                    }}
                  >
                    {step.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: '14px', color: '#4b5563', lineHeight: '1.75' }}>
                    {step.content}
                  </p>
                </>
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 22px',
              marginTop: '18px',
              borderTop: '1px solid #f0fdfa',
              background: '#fafffe',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', gap: '5px', alignItems: 'center', flexWrap: 'wrap', flex: '1 1 auto', minWidth: '100px' }}>
              {slides.map((_, slideIndex) => (
                <div
                  key={slideIndex}
                  style={{
                    width: slideIndex === idx ? '22px' : '6px',
                    height: '6px',
                    borderRadius: '3px',
                    background:
                      slideIndex === idx ? '#0d9488' : slideIndex < idx ? '#2dd4bf' : '#d1fae5',
                    transition: 'all 0.35s ease',
                  }}
                />
              ))}
            </div>

            <div style={{ display: 'flex', gap: '8px', flex: '1 1 auto', justifyContent: 'flex-end' }}>
              {!isFirst && (
                <button
                  className="wl-btn-back"
                  onClick={goPrev}
                  disabled={isNavigating}
                  style={{
                    background: 'none',
                    border: '1.5px solid #2dd4bf',
                    borderRadius: '8px',
                    padding: '7px 14px',
                    fontSize: '13px',
                    color: '#0d9488',
                    fontWeight: '500',
                    cursor: isNavigating ? 'not-allowed' : 'pointer',
                    opacity: isNavigating ? 0.5 : 1,
                    transition: 'all 0.2s',
                  }}
                >
                  Back
                </button>
              )}
              <button
                className="wl-btn-next"
                onClick={goNext}
                disabled={isNavigating}
                style={{
                  background: 'linear-gradient(135deg, #0d9488, #13c2b3)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 22px',
                  fontSize: '13px',
                  color: '#fff',
                  fontWeight: '600',
                  cursor: isNavigating ? 'not-allowed' : 'pointer',
                  boxShadow: '0 4px 14px rgba(13, 148, 136, 0.35)',
                  letterSpacing: '0.02em',
                  transition: 'all 0.2s',
                  opacity: isNavigating ? 0.7 : 1,
                }}
              >
                {isLast ? 'Done' : 'Next Tab'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserTour;
