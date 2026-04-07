import { useState, useEffect } from 'react';

/**
 * Hook to manage Shadow Developer Identity.
 * Stores 'isWLDeveloper' in localStorage so it persists between tests.
 */
export const useShadowDev = () => {
  const [isDeveloper, setIsDeveloper] = useState(false);
  const [devEmail, setDevEmail] = useState('');

  useEffect(() => {
    // Check local storage on mount
    const storedData = localStorage.getItem('isWLDeveloper');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);
        // Expiry check
        if (parsed.active && parsed.expires && parsed.expires > Date.now()) {
          setIsDeveloper(true);
          setDevEmail(parsed.email || '');
        } else {
          // Clean up expired credentials
          localStorage.removeItem('isWLDeveloper');
        }
      } catch {
        // Fallback or bad JSON (e.g. old string 'true'), clean it up
        localStorage.removeItem('isWLDeveloper');
      }
    }
  }, []);

  const identifyAsDev = async (emailToVerify) => {
    if (!import.meta.env.DEV) return false;

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/dev-tools/check-tester-status`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: emailToVerify }),
        },
      );
      const data = await response.json();

      if (data.isTester) {
        setIsDeveloper(true);
        setDevEmail(emailToVerify);
        // Store with 24-hour expiry timestamp
        const expiryTime = Date.now() + 24 * 60 * 60 * 1000;
        localStorage.setItem(
          'isWLDeveloper',
          JSON.stringify({ active: true, expires: expiryTime, email: emailToVerify }),
        );
        return true;
      }
    } catch (error) {
      console.debug('Dev identity check failed:', error);
    }
    return false;
  };

  const clearDevIdentity = () => {
    setIsDeveloper(false);
    setDevEmail('');
    localStorage.removeItem('isWLDeveloper');
  };

  return { isDeveloper, devEmail, identifyAsDev, clearDevIdentity };
};
