import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Global fetch interceptor to catch 404s and 5xx errors and show detailed modals
const originalFetch = window.fetch;
window.fetch = async function(...args) {
  const url = typeof args[0] === 'string' ? args[0] : (args[0]?.url || 'unknown');
  
  try {
    const response = await originalFetch.apply(this, args);
    
    // Intercept 5xx server errors and 404 Not Found errors
    if (!response.ok && (response.status >= 500 || response.status === 404)) {
      const clone = response.clone();
      
      clone.json().then(errData => {
        window.dispatchEvent(new CustomEvent('app_error', {
          detail: {
            title: `HTTP ${response.status} ${response.statusText}`,
            message: errData.detail || errData.message || errData.error || 'The requested resource was not found or an error occurred.',
            details: errData,
            endpoint: url,
            status: response.status
          }
        }));
      }).catch(() => {
        window.dispatchEvent(new CustomEvent('app_error', {
          detail: {
            title: `HTTP ${response.status} ${response.statusText}`,
            message: 'An unexpected server error occurred.',
            endpoint: url,
            status: response.status
          }
        }));
      });
    }
    
    return response;
  } catch (err) {
    // Network errors
    window.dispatchEvent(new CustomEvent('app_error', {
      detail: {
        title: 'Network Error',
        message: 'Could not connect to the server. Please check your internet connection.',
        details: err.message,
        endpoint: url
      }
    }));
    throw err;
  }
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
