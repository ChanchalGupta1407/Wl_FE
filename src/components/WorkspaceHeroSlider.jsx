import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import WorkspaceCard from './WorkspaceCard';
import Button from './common/Button';
import { useNavigate } from 'react-router-dom';
import { RiArrowRightDoubleFill } from 'react-icons/ri';
import NEARBY_CONFIG from '../config/nearbyConfig';
import WorkspaceSkeleton from './skeletons/WorkspaceSkeleton';

const WorkspaceHeroSlider = ({
  workspaces = [],
  selectedDate,
  selectedFrom,
  selectedTo,
  filters,
  loading,
}) => {
  const trackRef = useRef(null);
  const touchStartX = useRef(0);
  const touchEndX = useRef(0);
  const navigate = useNavigate();

  const handleNavigate = () => {
    navigate('/workspace');
  };

  const getItemsPerSlide = () => {
    if (typeof window === 'undefined') return 2;
    const w = window.innerWidth;
    if (w < 768) return 1;
    return 2;
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    const distance = touchStartX.current - touchEndX.current;

    const minSwipeDistance = 50;

    if (distance > minSwipeDistance) {
      next(); // swipe left
    } else if (distance < -minSwipeDistance) {
      prev(); // swipe right
    }
  };

  const [itemsPerSlide, setItemsPerSlide] = useState(getItemsPerSlide);

  const safeWorkspaces = useMemo(() => {
    return Array.isArray(workspaces) ? workspaces : [];
  }, [workspaces]);

  const totalOriginal = safeWorkspaces.length;
  const isInfinite = totalOriginal > itemsPerSlide;
  const startIndex = isInfinite ? totalOriginal : 0;

  const extendedWorkspaces = useMemo(() => {
    if (!isInfinite) return safeWorkspaces;
    return [...safeWorkspaces, ...safeWorkspaces, ...safeWorkspaces];
  }, [safeWorkspaces, totalOriginal, itemsPerSlide]);

  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [isAnimating, setIsAnimating] = useState(true);

  const slideWidth = useMemo(() => 100 / itemsPerSlide, [itemsPerSlide]);

  useEffect(() => {
    if (!totalOriginal) return;

    if (isInfinite) {
      setIsAnimating(false);
      setCurrentIndex(totalOriginal);
    } else {
      setIsAnimating(false);
      setCurrentIndex(0);
    }
  }, [itemsPerSlide, totalOriginal, isInfinite]);

  useEffect(() => {
    const handleResize = () => setItemsPerSlide(getItemsPerSlide());

    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const next = useCallback(() => {
    if (!totalOriginal) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => prev + 1);
  }, [totalOriginal]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const prev = useCallback(() => {
    if (!totalOriginal) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => prev - 1);
  }, [totalOriginal]);

  useEffect(() => {
    if (!isInfinite) return;

    const interval = setInterval(() => {
      next();
    }, 4500);

    return () => clearInterval(interval);
  }, [next, totalOriginal, itemsPerSlide]);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || !isInfinite) return;

    const handleTransitionEnd = (e) => {
      if (e.propertyName !== 'transform') return;

      const min = totalOriginal;
      const max = totalOriginal * 2;

      if (currentIndex >= max) {
        setIsAnimating(false);
        setCurrentIndex((prev) => prev - totalOriginal);
      }

      if (currentIndex < min) {
        setIsAnimating(false);
        setCurrentIndex((prev) => prev + totalOriginal);
      }
    };

    track.addEventListener('transitionend', handleTransitionEnd);
    return () => track.removeEventListener('transitionend', handleTransitionEnd);
  }, [currentIndex, totalOriginal, isInfinite]);

  useEffect(() => {
    if (!isAnimating) {
      const t = setTimeout(() => setIsAnimating(true), 60);
      return () => clearTimeout(t);
    }
  }, [isAnimating]);

  // Pagination dots
  const totalSlides = totalOriginal > itemsPerSlide ? Math.ceil(totalOriginal / itemsPerSlide) : 1;

  const activeDot = totalOriginal
    ? Math.floor(
        ((((currentIndex - startIndex) % totalOriginal) + totalOriginal) % totalOriginal) /
          itemsPerSlide,
      )
    : 0;

  const goToSlide = (dotIndex) => {
    if (!totalOriginal) return;
    setIsAnimating(true);
    setCurrentIndex(startIndex + dotIndex * itemsPerSlide);
  };

  if (loading) {
    return (
      <div className="relative mt-8 w-full min-h-[260px] flex overflow-hidden">
        {Array.from({ length: itemsPerSlide }).map((_, idx) => (
          <div key={`skeleton-${idx}`} style={{ width: `${100 / itemsPerSlide}%` }} className="shrink-0 px-2 md:px-3">
             <WorkspaceSkeleton />
          </div>
        ))}
      </div>
    );
  }

  if (!totalOriginal) {
    return (
      <div className="text-white text-center mt-8 p-6 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 mx-auto max-w-lg">
        <h3 className="text-xl font-bold mb-2">Coming Soon...</h3>
        <p className="text-teal-100/80 text-sm leading-relaxed">
          {filters?.nearby
            ? `We're rapidly expanding our network. Currently, no workspaces are available within ${NEARBY_CONFIG.DEFAULT_RADIUS_KM}km of your location.`
            : 'We\'re working hard to bring premium workspaces to this area. Check back soon!'}
        </p>
      </div>
    );
  }

  return (
    <div className="relative mt-8 w-full min-h-[260px]">
      <div
        className="overflow-hidden w-full px-2 md:px-0"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          ref={trackRef}
          className="flex"
          style={{
            transform: `translateX(-${currentIndex * slideWidth}%)`,
            transition: isAnimating ? 'transform 600ms ease-in-out' : 'none',
          }}
        >
          {extendedWorkspaces.map((workspace, idx) => {
            const isOriginal = idx >= totalOriginal && idx < totalOriginal * 2;

            return (
              <div
                key={`${workspace?._id || workspace?.id || idx}-${idx}`}
                style={{ width: `${slideWidth}%` }}
                className="shrink-0 px-2 md:px-3"
              >
                <WorkspaceCard
                  workspace={workspace}
                  selectedDate={selectedDate}
                  selectedFrom={selectedFrom}
                  selectedTo={selectedTo}
                  enablePromo={isOriginal}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Dots */}
      {totalSlides > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: totalSlides }).map((_, i) => (
            <Button
              key={i}
              onClick={() => goToSlide(i)}
              className={`h-2 w-2 rounded-full transition ${
                i === activeDot ? 'bg-white' : 'bg-white/40'
              }`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
      <div className="text-center mt-5 flex justify-center">
        <Button
          onClick={handleNavigate}
          className="group text-white border bg-[#0d9488] border-primary py-1 px-4 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          Explore more
          <span className="grid place-items-center rounded-full bg-white/90 text-[#0d9488] w-6 h-6 md:w-7 md:h-7 mt-[2px] md:mt-1">
            <RiArrowRightDoubleFill className="group-hover:translate-y-0.5 transition-transform" />
          </span>
        </Button>
      </div>
    </div>
  );
};

export default WorkspaceHeroSlider;
