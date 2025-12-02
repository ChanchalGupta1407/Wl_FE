const executeRecaptcha = (action) => {
  const siteKey = '6LcE3BgsAAAAAPBEJivy7lGj9-Lhf8aV5ZUzxft9'; 

  return new Promise((resolve, reject) => {
    if (!window.grecaptcha || !window.grecaptcha.enterprise) {
      console.error('window.grecaptcha.enterprise not found');
      return reject(new Error('reCAPTCHA enterprise script not loaded.'));
    }

    window.grecaptcha.enterprise.ready(async () => {
      try {
        const token = await window.grecaptcha.enterprise.execute(siteKey, { action });
        resolve(token);
      } catch (error) {
        console.error(`reCAPTCHA execution failed:`, error);
        reject(new Error('reCAPTCHA verification failed.'));
      }
    });
  });
};

export default executeRecaptcha;
