import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { Provider } from 'react-redux';
import store, { persistor } from './store/index';
import { PersistGate } from 'redux-persist/integration/react';
import { ErrorBoundary } from 'react-error-boundary';
import ErrorPage from './pages/Error';
import { HelmetProvider } from 'react-helmet-async';
import { initWebVitalsLogger } from './utils/webVitalsLogger';

function ErrorFallback(props) {
  return <ErrorPage {...props} onReset={() => (window.location.href = '/')} />;
}

// Initialize performance metrics logger
initWebVitalsLogger();

// Config is now available at build time via import.meta.env
// No need for async config loading
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persistor}>
          <HelmetProvider>
            <App />
          </HelmetProvider>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  </React.StrictMode>,
);
