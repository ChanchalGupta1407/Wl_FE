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
  return groups.map((g) => ({
    route: g.route,
    title: g.steps[0]?.title || '',
    content: g.steps[0]?.content || '',
  }));
};

const UserTour = () => {
  const { user } = useSelector((s) => s.auth);
  const navigate = useNavigate();
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;

  // useTransition from React 18 — correctly prevents Suspense from
  // showing its <Loading /> fallback while lazy pages are being fetched.
  // This is what eliminates the "page refresh" feel on Next click.
  const [, startNav] = useTransition();

  const [visible, setVisible] = useState(false);
  const [idx, setIdx] = useState(0);
  const [slides, setSlides] = useState([]);
  const [isNavigating, setIsNavigating] = useState(false);

  const role = normalizeRole(user?.role);
  const isTourRole = FULL_TOUR_ROLES.includes(role);

  // Permanent "done" key — only written when user clicks "✓ Done!"
  const doneKey = `wl_tour_done_v${TOUR_VERSIONS.main}_${role}`;
  // Session key — cleared on logout so tour re-shows on next login
  const sessionKey = `wl_tour_session_${role}`;

  // ── Navigate to a tab — card stays visible, no page flash ─────────────────
  const goToSlide = useCallback(
    (nextIdx, allSlides) => {
      const slide = allSlides[nextIdx];
      if (!slide) return;

      const targetRoute = slide.route;
      const needsNav = targetRoute && targetRoute !== window.location.pathname;

      if (needsNav) {
        setIsNavigating(true);
        // startNav = useTransition's startTransition:
        // React keeps the CURRENT page visible while the new lazy chunk loads,
        // instead of flashing the <Suspense fallback={<Loading/>}>.
        startNav(() => {
          navigateRef.current(targetRoute);
        });
        setTimeout(() => {
          setIdx(nextIdx);
          setIsNavigating(false);
        }, 500);
      } else {
        setIdx(nextIdx);
      }
    },
    [startNav],
  );

  // ── Start tour ────────────────────────────────────────────────────────────
  const startTour = useCallback(
    (clearDone = false) => {
      if (!role || !user || !isTourRole) return;

      if (clearDone) {
        localStorage.removeItem(doneKey);
      } else if (localStorage.getItem(doneKey)) {
        return; // User fully completed the tour before — don't bother them
      }

      const allSlides = buildSlides(role);
      if (!allSlides.length) return;

      setSlides(allSlides);
      setIdx(0);
      setIsNavigating(false);
      setVisible(true);
    },
    [role, user, isTourRole, doneKey],
  );

  // ── Next tab ──────────────────────────────────────────────────────────────
  const goNext = useCallback(() => {
    if (isNavigating) return;
    const nextIdx = idx + 1;

    if (nextIdx >= slides.length) {
      // ✅ "✓ Done!" clicked — permanently mark complete
      setVisible(false);
      localStorage.setItem(doneKey, 'true');
      return;
    }

    goToSlide(nextIdx, slides);
  }, [idx, slides, isNavigating, doneKey, goToSlide]);

  // ── Previous tab ──────────────────────────────────────────────────────────
  const goPrev = useCallback(() => {
    if (isNavigating || idx === 0) return;
    goToSlide(idx - 1, slides);
  }, [idx, slides, isNavigating, goToSlide]);

  // ── Skip — session only, NOT permanent ────────────────────────────────────
  // User can see tour again after logout → login.
  // Tour is only permanently marked done via "✓ Done!" at the end.
  const skip = useCallback(() => {
    setVisible(false);
    // Just mark session as done — cleared on logout below
    sessionStorage.setItem(sessionKey, 'skipped');
  }, [sessionKey]);

  // ── On logout: clear session flags so next login triggers tour ─────────────
  useEffect(() => {
    if (!user) {
      Object.keys(sessionStorage)
        .filter((k) => k.startsWith('wl_tour_session_'))
        .forEach((k) => sessionStorage.removeItem(k));
    }
  }, [user]);

  // ── Auto-start once per login session ─────────────────────────────────────
  useEffect(() => {
    if (!user || !role || !isTourRole) return;

    // Already shown this login session (set on initial show or on skip)?
    if (sessionStorage.getItem(sessionKey)) return;

    // Permanently completed before?
    if (localStorage.getItem(doneKey)) return;

    // Mark session so we don't show again during this login session
    sessionStorage.setItem(sessionKey, 'shown');

    const timer = setTimeout(() => startTour(), 2000);
    return () => clearTimeout(timer);
  }, [user, role, isTourRole]);

  // ── Manual trigger from header "Take a Tour" button ──────────────────────
  useEffect(() => {
    const handler = () => {
      if (!role || !isTourRole) return;
      startTour(true);
    };
    window.addEventListener('start-user-tour', handler);
    return () => window.removeEventListener('start-user-tour', handler);
  }, [role, isTourRole]);

  if (!visible || !user || !isTourRole || slides.length === 0) return null;

  const step = slides[idx];
  const isFirst = idx === 0;
  const isLast = idx === slides.length - 1;
  const progress = ((idx + 1) / slides.length) * 100;

  return (
    <>
      <style>{`
        @keyframes wl-slide-up {
          from { opacity:0; transform:translateX(-50%) translateY(24px); }
          to   { opacity:1; transform:translateX(-50%) translateY(0); }
        }
        @keyframes wl-content-in {
          from { opacity:0; transform:translateY(8px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes wl-spin { to { transform: rotate(360deg); } }
        .wl-btn-next:hover:not(:disabled) { opacity:0.88; transform:scale(1.02); }
        .wl-btn-back:hover:not(:disabled) { background:#f0fdfa !important; }
      `}</style>

      {/* Tour card — always visible, even while navigating between tabs */}
      <div
        style={{
          position: 'fixed',
          bottom: '32px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          width: '440px',
          maxWidth: 'calc(100vw - 32px)',
          animation: 'wl-slide-up 0.4s cubic-bezier(0.34,1.45,0.64,1)',
          fontFamily: 'inherit',
        }}
      >
        <div
          style={{
            background: '#fff',
            borderRadius: '18px',
            border: '1.5px solid #ccfbf1',
            boxShadow: '0 20px 60px rgba(13,148,136,0.2), 0 4px 20px rgba(0,0,0,0.07)',
            overflow: 'hidden',
          }}
        >
          {/* Progress bar */}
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

          {/* Body */}
          <div style={{ padding: '20px 22px 0' }}>
            {/* Badge + Skip */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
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
                {isNavigating ? 'Loading…' : `${idx + 1} of ${slides.length}`}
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
                }}
              >
                Skip Tour
              </button>
            </div>

            {/* Content */}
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
                    Taking you to the next tab…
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

          {/* Footer */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 22px',
              marginTop: '18px',
              borderTop: '1px solid #f0fdfa',
              background: '#fafffe',
            }}
          >
            {/* Dot progress */}
            <div style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
              {slides.map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: i === idx ? '22px' : '6px',
                    height: '6px',
                    borderRadius: '3px',
                    background: i === idx ? '#0d9488' : i < idx ? '#2dd4bf' : '#d1fae5',
                    transition: 'all 0.35s ease',
                  }}
                />
              ))}
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: '8px' }}>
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
                  ← Back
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
                  boxShadow: '0 4px 14px rgba(13,148,136,0.35)',
                  letterSpacing: '0.02em',
                  transition: 'all 0.2s',
                  opacity: isNavigating ? 0.7 : 1,
                }}
              >
                {isLast ? '✓ Done!' : 'Next Tab →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UserTour;
