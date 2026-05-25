import { onCLS, onLCP, onFCP, onTTFB, onINP } from 'web-vitals';

let EXCLUDED_PATHS = ['^/admin(/|$)', '^/auth(/|$)', '^/404$'];

const vitalsQueue = [];

// Send metrics to the backend periodically or when closing the page
function flushQueue() {
  if (vitalsQueue.length === 0) return;

  const metrics = vitalsQueue.splice(0);

  // URL should come from env but default to relative if matching origin
  const endpoint = import.meta.env.VITE_API_BASE_URL 
    ? `${import.meta.env.VITE_API_BASE_URL}/metrics/web-vitals`
    : '/api/metrics/web-vitals';

  console.log('[WebVitals] Flushing queue to:', endpoint, 'Metrics:', metrics.length);

  // Use sendBeacon if available for reliable delivery when navigating away
  const payload = JSON.stringify(metrics);
  if (navigator.sendBeacon) {
    console.log('[WebVitals] Using sendBeacon');
    const blob = new Blob([payload], { type: 'application/json' });
    const success = navigator.sendBeacon(endpoint, blob);
    console.log('[WebVitals] sendBeacon success:', success);
  } else {
    console.log('[WebVitals] Using fetch');
    fetch(endpoint, {
      body: payload,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
    })
    .then(res => console.log('[WebVitals] Fetch status:', res.status))
    .catch(err => console.error('[WebVitals] Fetch error:', err));
  }
}

function handleMetric(metric) {
  const currentPath = window.location.pathname;
  console.log('[WebVitals] Handling metric:', metric.name, 'for path:', currentPath);

  const isExcluded = EXCLUDED_PATHS.some((regexString) => {
    try {
      const regex = new RegExp(regexString);
      const matched = regex.test(currentPath);
      if (matched) console.log('[WebVitals] Path excluded by rule:', regexString);
      return matched;
    } catch (e) {
      console.warn('Invalid regex in EXCLUDED_PATHS:', regexString);
      return false;
    }
  });

  if (isExcluded) return;

  const { name, value, rating, entries, id } = metric;
  
  let targetElement = null;
  if (entries && entries.length > 0) {
    // Some metrics use 'target', others use 'element'
    const target = entries[0].target || entries[0].element;
    if (target && target.tagName) {
      if (target.id) {
        targetElement = `${target.tagName.toLowerCase()}#${target.id}`;
      } else if (target.className && typeof target.className === 'string') {
        // Just take the first class to keep it short
        targetElement = `${target.tagName.toLowerCase()}.${target.className.split(' ')[0]}`;
      } else {
        targetElement = target.tagName.toLowerCase();
      }
    }
  }

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

  const metricData = {
    name,
    value: Math.round(value),
    rating, // 'good', 'needs-improvement', 'poor'
    pageLoadId: id,
    path: window.location.pathname,
    deviceMemory: navigator.deviceMemory || null,
    hardwareConcurrency: navigator.hardwareConcurrency || null,
    effectiveType: conn ? conn.effectiveType : null,
    downlink: conn ? conn.downlink : null,
    rtt: conn ? conn.rtt : null,
    screenWidth: window.screen ? window.screen.width : null,
    screenHeight: window.screen ? window.screen.height : null,
    targetElement: targetElement || null,
  };

  console.log('[WebVitals] Queuing metric:', metricData);
  vitalsQueue.push(metricData);

  // Flush if queue gets too large, to avoid losing data
  if (vitalsQueue.length >= 10) {
    flushQueue();
  }
}

/**
 * Initializes the web vitals tracking and starts collecting LCP, INP, CLS, etc.
 */
export function initWebVitalsLogger() {
  console.log('[WebVitals] Initializing Logger...');
  const endpoint = import.meta.env.VITE_API_BASE_URL 
    ? `${import.meta.env.VITE_API_BASE_URL}/metrics/web-vitals/config`
    : '/api/metrics/web-vitals/config';

  const CACHE_KEY = 'wl_perf_config_cache';
  const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

  const cachedConfig = sessionStorage.getItem(CACHE_KEY);
  if (cachedConfig) {
    try {
      const parsed = JSON.parse(cachedConfig);
      if (parsed.timestamp && (Date.now() - parsed.timestamp < CACHE_EXPIRY)) {
        EXCLUDED_PATHS = parsed.paths;
        console.log('[WebVitals] Loaded excluded paths from cache:', EXCLUDED_PATHS);
        // Successfully loaded from cache, skip fetch
      }
    } catch (e) {
      // Cache invalid, clear it and proceed to fetch
      sessionStorage.removeItem(CACHE_KEY);
    }
  }

  if (!sessionStorage.getItem(CACHE_KEY) || EXCLUDED_PATHS.length === 3) {
    console.log('[WebVitals] Fetching config from:', endpoint);
    fetch(endpoint)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.success && Array.isArray(data.data)) {
          EXCLUDED_PATHS = data.data;
          console.log('[WebVitals] Updated excluded paths from API:', EXCLUDED_PATHS);
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({
              timestamp: Date.now(),
              paths: data.data
            }));
          } catch (e) {
            // Ignore sessionStorage quota errors
          }
        }
      })
      .catch((err) => console.warn('[WebVitals] Failed to fetch performance config:', err));
  }

  onCLS(handleMetric);
  onLCP(handleMetric);
  onFCP(handleMetric);
  onTTFB(handleMetric);
  onINP(handleMetric);

  // Flush remaining metrics when user hides/closes the page
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      console.log('[WebVitals] Visibility changed to hidden, flushing...');
      flushQueue();
    }
  });
}
