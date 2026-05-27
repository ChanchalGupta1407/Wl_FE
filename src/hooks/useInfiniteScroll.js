import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Hook to manage infinite scroll state and observer logic.
 * 
 * @param {Object} options
 * @param {boolean} options.hasMore - Whether more data is available to fetch.
 * @param {boolean} options.isLoading - Current loading state (prevents double triggers).
 * @param {number} options.initialPage - The starting page number. Default: 1.
 * @param {number} options.threshold - The observer intersection threshold (0 to 1). Default: 0.1.
 * @returns {Object} { page, setPage, observerTarget, reset }
 */
export const useInfiniteScroll = ({ 
  hasMore, 
  isLoading, 
  initialPage = 1, 
  threshold = 0.1 
}) => {
  const [page, setPage] = useState(initialPage);
  const observerTarget = useRef(null);

  const reset = useCallback(() => {
    setPage(initialPage);
  }, [initialPage]);

  const hasMoreValue = typeof hasMore === 'function' ? hasMore(page) : hasMore;

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreValue && !isLoading) {
          setPage((prev) => prev + 1);
        }
      },
      { threshold }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMoreValue, isLoading, threshold]);

  return { 
    page, 
    setPage, 
    observerTarget, 
    reset 
  };
};

export default useInfiniteScroll;
