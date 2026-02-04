import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import WorkspaceCard from './WorkspaceCard';
import Button from './common/Button';
import { useNavigate } from 'react-router-dom';
import { RiArrowRightDoubleFill } from 'react-icons/ri';
import NEARBY_CONFIG from '../config/nearbyConfig';

const WorkspaceHeroSlider = ({
  workspaces = [],
  selectedDate,
  selectedFrom,
  selectedTo,
  filters,
}) => {
  const trackRef = useRef(null);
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

  const [itemsPerSlide, setItemsPerSlide] = useState(getItemsPerSlide);

  const safeWorkspaces = useMemo(() => {
    return Array.isArray(workspaces) ? workspaces : [];
  }, [workspaces]);

  const totalOriginal = safeWorkspaces.length;

  const extendedWorkspaces = useMemo(() => {
    if (!totalOriginal) return [];
    return [...safeWorkspaces, ...safeWorkspaces, ...safeWorkspaces];
  }, [safeWorkspaces, totalOriginal]);

  const startIndex = totalOriginal;
  const [currentIndex, setCurrentIndex] = useState(startIndex);
  const [isAnimating, setIsAnimating] = useState(true);

  const slideWidth = 100 / itemsPerSlide;

  useEffect(() => {
    if (totalOriginal > 0) {
      setIsAnimating(false);
      setCurrentIndex(totalOriginal);
    }
  }, [totalOriginal]);

  useEffect(() => {
    if (totalOriginal > 0) {
      setIsAnimating(false);
      setCurrentIndex(totalOriginal);
    }
  }, [itemsPerSlide, totalOriginal]);

  useEffect(() => {
    const handleResize = () => {
      setItemsPerSlide(getItemsPerSlide());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const next = useCallback(() => {
    if (!totalOriginal) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => prev + itemsPerSlide);
  }, [itemsPerSlide, totalOriginal]);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const prev = useCallback(() => {
    if (!totalOriginal) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => prev - itemsPerSlide);
  }, [itemsPerSlide, totalOriginal]);

  useEffect(() => {
    if (!totalOriginal) return;

    const interval = setInterval(() => {
      next();
    }, 4500);

    return () => clearInterval(interval);
  }, [next, totalOriginal]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !totalOriginal) return;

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
  }, [currentIndex, totalOriginal]);

  useEffect(() => {
    if (!isAnimating) {
      const t = setTimeout(() => setIsAnimating(true), 60);
      return () => clearTimeout(t);
    }
  }, [isAnimating]);

  // Pagination dots
  const totalSlides = totalOriginal ? Math.ceil(totalOriginal / itemsPerSlide) : 0;

  const activeDot = totalOriginal
    ? Math.floor((((currentIndex - startIndex) % totalOriginal) + totalOriginal) / itemsPerSlide)
    : 0;

  const goToSlide = (dotIndex) => {
    if (!totalOriginal) return;
    setIsAnimating(true);
    setCurrentIndex(startIndex + dotIndex * itemsPerSlide);
  };

  if (!totalOriginal)
    return (
      <p className="text-white text-center mt-6">
        {filters?.nearby
          ? `No workspaces found within ${NEARBY_CONFIG.DEFAULT_RADIUS_KM}km of your location.`
          : 'No workspaces found'}
      </p>
    );

  return (
    <div className="relative mt-8 w-full">
      <div className="overflow-hidden w-full px-2 md:px-0">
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
          className="group text-white border bg-primary border-primary py-1 px-4 rounded-lg font-medium hover:text-emerald-400 transition-colors flex items-center gap-2"
        >
          Explore more
          <span className="grid place-items-center rounded-full bg-color-custom text-teal-primary w-6 h-6 md:w-7 md:h-7 mt-[2px] md:mt-1">
            <RiArrowRightDoubleFill className="group-hover:translate-y-0.5 transition-transform" />
          </span>
        </Button>
      </div>
    </div>
  );
};

export default WorkspaceHeroSlider;
