const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;

// Track retry attempts for reset logic
let consecutiveFailures = 0;
const MAX_CONSECUTIVE_FAILURES = 2;

/**
 * Dynamically load the reCAPTCHA Enterprise script
 */
export const loadRecaptcha = () => {
  if (document.querySelector('script[src*="recaptcha"]')) {
    return;
  }
  const script = document.createElement('script');
  script.src = `https://www.google.com/recaptcha/enterprise.js?render=${RECAPTCHA_SITE_KEY}`;
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);
};

/**
 * Reset the reCAPTCHA widget by reloading the script
 * This helps recover from stale or corrupted widget states
 */
const resetRecaptchaWidget = () => {
  return new Promise((resolve) => {
    console.info('Resetting reCAPTCHA widget...');

    // Remove existing grecaptcha instance references
    if (window.grecaptcha) {
      // Try to reset if the method exists
      try {
        if (
          window.grecaptcha.enterprise &&
          typeof window.grecaptcha.enterprise.reset === 'function'
        ) {
          window.grecaptcha.enterprise.reset();
        }
      } catch {
        // Ignore reset errors
      }
    }

    // Find and remove existing reCAPTCHA script and badges
    const existingScripts = document.querySelectorAll('script[src*="recaptcha"]');
    existingScripts.forEach((script) => script.remove());

    const badges = document.querySelectorAll('.grecaptcha-badge');
    badges.forEach((badge) => badge.remove());

    // Clear grecaptcha from window
    delete window.grecaptcha;

    // Reload the script
    const script = document.createElement('script');
    script.src = `https://www.google.com/recaptcha/enterprise.js?render=${RECAPTCHA_SITE_KEY}`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      // Wait for grecaptcha to be ready
      let attempts = 0;
      const checkInterval = setInterval(() => {
        attempts++;
        if (window.grecaptcha && window.grecaptcha.enterprise) {
          clearInterval(checkInterval);
          console.info('reCAPTCHA widget reset successfully');
          consecutiveFailures = 0; // Reset failure counter
          resolve(true);
        } else if (attempts >= 30) {
          // 3 seconds max
          clearInterval(checkInterval);
          console.warn('reCAPTCHA reload timeout');
          resolve(false);
        }
      }, 100);
    };

    script.onerror = () => {
      console.error('Failed to reload reCAPTCHA script');
      resolve(false);
    };

    document.head.appendChild(script);
  });
};

/**
 * Execute reCAPTCHA Enterprise and get a token
 * @param {string} action - The action name for reCAPTCHA scoring
 * @param {number} retryCount - Internal retry counter
 * @returns {Promise<string>} - The reCAPTCHA token
 */
const executeRecaptcha = (action, retryCount = 0) => {
  const MAX_RETRIES = 3;

  return new Promise((resolve, reject) => {
    // Check if grecaptcha is loaded
    if (!window.grecaptcha || !window.grecaptcha.enterprise) {
      console.warn('reCAPTCHA not loaded yet, waiting...');

      // Wait for it to load (max 5 seconds)
      let attempts = 0;
      const maxAttempts = 50;
      const interval = setInterval(() => {
        attempts++;
        if (window.grecaptcha && window.grecaptcha.enterprise) {
          clearInterval(interval);
          executeRecaptchaInternal(action, resolve, reject, retryCount);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          // Try to reset and reload if initial load failed
          if (retryCount < MAX_RETRIES) {
            resetRecaptchaWidget().then((success) => {
              if (success) {
                executeRecaptcha(action, retryCount + 1)
                  .then(resolve)
                  .catch(reject);
              } else {
                reject(new Error('reCAPTCHA failed to load. Please refresh the page.'));
              }
            });
          } else {
            reject(new Error('reCAPTCHA failed to load. Please refresh the page.'));
          }
        }
      }, 100);
      return;
    }

    executeRecaptchaInternal(action, resolve, reject, retryCount);
  });
};

/**
 * Internal function to execute reCAPTCHA once it's confirmed loaded
 */
const executeRecaptchaInternal = (action, resolve, reject, retryCount = 0) => {
  const MAX_RETRIES = 3;

  window.grecaptcha.enterprise.ready(() => {
    window.grecaptcha.enterprise
      .execute(RECAPTCHA_SITE_KEY, { action })
      .then((token) => {
        if (token) {
          consecutiveFailures = 0; // Reset on success
          resolve(token);
        } else {
          console.warn('reCAPTCHA returned empty token, attempt:', retryCount + 1);
          consecutiveFailures++;

          // If we've had consecutive failures, try resetting the widget
          if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES && retryCount < MAX_RETRIES) {
            console.info('Multiple consecutive failures, attempting widget reset...');
            resetRecaptchaWidget().then((success) => {
              if (success) {
                executeRecaptcha(action, retryCount + 1)
                  .then(resolve)
                  .catch(reject);
              } else {
                reject(
                  new Error('Security verification failed. Please refresh the page and try again.'),
                );
              }
            });
          } else if (retryCount < MAX_RETRIES) {
            // Simple retry without reset
            setTimeout(() => {
              executeRecaptcha(action, retryCount + 1)
                .then(resolve)
                .catch(reject);
            }, 500); // Small delay before retry
          } else {
            reject(
              new Error('Security verification failed. Please refresh the page and try again.'),
            );
          }
        }
      })
      .catch((error) => {
        console.warn('reCAPTCHA execution error, attempt:', retryCount + 1, error);
        consecutiveFailures++;

        // If we've had consecutive failures, try resetting the widget
        if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES && retryCount < MAX_RETRIES) {
          console.info('Multiple consecutive failures, attempting widget reset...');
          resetRecaptchaWidget().then((success) => {
            if (success) {
              executeRecaptcha(action, retryCount + 1)
                .then(resolve)
                .catch(reject);
            } else {
              reject(
                new Error('Security verification failed. Please refresh the page and try again.'),
              );
            }
          });
        } else if (retryCount < MAX_RETRIES) {
          // Simple retry without reset
          setTimeout(() => {
            executeRecaptcha(action, retryCount + 1)
              .then(resolve)
              .catch(reject);
          }, 500);
        } else {
          reject(new Error('Security verification failed. Please refresh the page and try again.'));
        }
      });
  });
};

export default executeRecaptcha;
