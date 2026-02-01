const RECAPTCHA_SITE_KEY = '6LcE3BgsAAAAAPBEJivy7lGj9-Lhf8aV5ZUzxft9';

/**
 * Execute reCAPTCHA Enterprise and get a token
 * @param {string} action - The action name for reCAPTCHA scoring
 * @returns {Promise<string>} - The reCAPTCHA token
 */
const executeRecaptcha = (action) => {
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
          executeRecaptchaInternal(action, resolve, reject);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          reject(new Error('reCAPTCHA failed to load. Please refresh the page.'));
        }
      }, 100);
      return;
    }

    executeRecaptchaInternal(action, resolve, reject);
  });
};

/**
 * Internal function to execute reCAPTCHA once it's confirmed loaded
 */
const executeRecaptchaInternal = (action, resolve, reject) => {
  window.grecaptcha.enterprise.ready(() => {
    window.grecaptcha.enterprise
      .execute(RECAPTCHA_SITE_KEY, { action })
      .then((token) => {
        if (token) {
          resolve(token);
        } else {
          console.error('reCAPTCHA returned empty token');
          reject(new Error('Security verification failed. Please try again.'));
        }
      })
      .catch((error) => {
        console.error('reCAPTCHA execution error:', error);
        reject(new Error('Security verification failed. Please try again.'));
      });
  });
};

export default executeRecaptcha;
