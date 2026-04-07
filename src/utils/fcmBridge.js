/**
 * Utility to bridge the native FCM token from the Flutter wrapper to the React web app.
 */

const isWorkLeisureMobile = () => {
  return navigator.userAgent.includes('WorkLisureMobile');
};

/**
 * Requests the FCM token from the Flutter wrapper.
 * Returns a Promise that resolves to the token string or null.
 */
export const getFCMToken = async () => {
  if (!isWorkLeisureMobile()) {
    return null;
  }

  // 1. Check if token is already injected in window (on page load)
  if (window.__FCM_TOKEN__) {
    return window.__FCM_TOKEN__;
  }

  // 2. Request token from bridge if not yet available
  return new Promise((resolve) => {
    // Timeout as fallback
    const timeout = setTimeout(() => {
      window.onFCMTokenReceived = null;
      resolve(null);
    }, 2000);

    window.onFCMTokenReceived = (token) => {
      clearTimeout(timeout);
      window.onFCMTokenReceived = null;
      if (token) {
        window.__FCM_TOKEN__ = token;
        resolve(token);
      } else {
        resolve(null);
      }
    };

    if (window.FlutterPushToken) {
      window.FlutterPushToken.postMessage('getToken');
    } else {
      clearTimeout(timeout);
      window.onFCMTokenReceived = null;
      resolve(null);
    }
  });
};
