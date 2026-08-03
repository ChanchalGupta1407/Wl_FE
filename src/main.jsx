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
import Loading from './components/Loading';

function ErrorFallback(props) {
  return <ErrorPage {...props} onReset={() => (window.location.href = '/')} />;
}

// Initialize performance metrics logger
initWebVitalsLogger();

// Globally prevent number inputs from changing value on mouse wheel scroll
document.addEventListener('wheel', function(event) {
  if (document.activeElement && document.activeElement.type === 'number') {
    document.activeElement.blur();
  }
});

// Config is now available at build time via import.meta.env
// No need for async config loading
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary FallbackComponent={ErrorFallback}>
      <Provider store={store}>
        <PersistGate loading={<Loading />} persistor={persistor}>
          <HelmetProvider>
            <App />
          </HelmetProvider>
        </PersistGate>
      </Provider>
    </ErrorBoundary>
  </React.StrictMode>,
);
