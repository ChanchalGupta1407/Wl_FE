import { useState, useEffect } from 'react';

/**
 * Hook to provide a responsive limit for paginated data.
 * Helps reduce API payload and processing costs on mobile.
 * 
 * @param {Object} options
 * @param {number} options.mobileLimit - Limit for mobile devices (< 768px). Default: 5.
 * @param {number} options.desktopLimit - Limit for desktop devices (>= 768px). Default: 10.
 * @returns {number} The current limit based on window width.
 */
export const useAdaptiveLimit = ({ mobileLimit = 5, desktopLimit = 10 } = {}) => {
  const [limit, setLimit] = useState(() => (window.innerWidth < 768 ? mobileLimit : desktopLimit));

  useEffect(() => {
    const handleResize = () => {
      setLimit(window.innerWidth < 768 ? mobileLimit : desktopLimit);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [mobileLimit, desktopLimit]);

  return limit;
};

export default useAdaptiveLimit;
