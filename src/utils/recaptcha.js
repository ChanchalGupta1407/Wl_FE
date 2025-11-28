const executeRecaptcha = (action, retryCount = 3, delay = 2000) => {
  const siteKey = '6LcE3BgsAAAAAPBEJivy7lGj9-Lhf8aV5ZUzxft9'; // Enterprise key from index.html

  return new Promise((resolve, reject) => {
    if (!window.grecaptcha || !window.grecaptcha.enterprise) {
      console.error('window.grecaptcha.enterprise not found');
      return reject(new Error('reCAPTCHA enterprise script not loaded.'));
    }

    const attemptExecution = (attempt) => {
      window.grecaptcha.enterprise.ready(async () => {
        try {
          const token = await window.grecaptcha.enterprise.execute(siteKey, { action });
          resolve(token);
        } catch (error) {
          console.error(`reCAPTCHA execution attempt ${attempt} failed:`, error);
          if (attempt < retryCount) {
            console.log(`Retrying reCAPTCHA in ${delay}ms...`);
            setTimeout(() => attemptExecution(attempt + 1), delay);
          } else {
            console.error('reCAPTCHA verification failed after multiple retries.');
            reject(new Error('reCAPTCHA verification failed after multiple retries.'));
          }
        }
      });
    };

    attemptExecution(1);
  });
};

export default executeRecaptcha;
