import { onCLS, onLCP, onFCP, onTTFB, onINP } from 'web-vitals';

const vitalsQueue = new Set();

// Send metrics to the backend periodically or when closing the page
function flushQueue() {
  if (vitalsQueue.size === 0) return;

  const metrics = Array.from(vitalsQueue);
  vitalsQueue.clear();

  // URL should come from env but default to relative if matching origin
  const endpoint = import.meta.env.VITE_API_BASE_URL 
    ? `${import.meta.env.VITE_API_BASE_URL}/metrics/web-vitals`
    : '/api/metrics/web-vitals';

  // Use sendBeacon if available for reliable delivery when navigating away
  const payload = JSON.stringify(metrics);
  if (navigator.sendBeacon) {
    const blob = new Blob([payload], { type: 'application/json' });
    navigator.sendBeacon(endpoint, blob);
  } else {
    fetch(endpoint, {
      body: payload,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
    }).catch(console.error);
  }
}

function handleMetric(metric) {
  const { name, value, rating } = metric;
  
  vitalsQueue.add({
    name,
    value: Math.round(value),
    rating, // 'good', 'needs-improvement', 'poor'
    path: window.location.pathname,
  });

  // Flush if queue gets too large, to avoid losing data
  if (vitalsQueue.size >= 10) {
    flushQueue();
  }
}

/**
 * Initializes the web vitals tracking and starts collecting LCP, FID, CLS, etc.
 */
export function initWebVitalsLogger() {
  try {
    onCLS(handleMetric);
    onLCP(handleMetric);
    onFCP(handleMetric);
    onTTFB(handleMetric);
    onINP(handleMetric);

    // Flush remaining metrics when user hides/closes the page
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushQueue();
      }
    });
  } catch (err) {
    console.warn('Failed to initialize web vitals logger:', err);
  }
}
