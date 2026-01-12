import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/design-system.css'
import App from './App.jsx'

// Global fetch interceptor to handle 401 Unauthorized (Expired tokens)
const originalFetch = window.fetch;
window.fetch = async (...args) => {
  const [url, config] = args;
  const urlStr = typeof url === 'string' ? url : url?.url || '';

  // Proactive check: If it's an API request, check for local expiration
  if (urlStr && urlStr.includes('/api/v1/')) {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const base64Url = token.split('.')[1];
        if (base64Url) {
          const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
          const payload = JSON.parse(atob(base64));
          if (payload.exp && payload.exp * 1000 < Date.now()) {
            console.warn('Global Interceptor (Customers): Token expired locally.');
            setTimeout(() => window.dispatchEvent(new CustomEvent('auth:expired')), 0);
            return new Response(JSON.stringify({ detail: "Signature has expired" }), {
              status: 401,
              statusText: "Unauthorized",
              headers: { 'Content-Type': 'application/json' }
            });
          }
        }
      } catch (e) { }
    }
  }

  try {
    const response = await originalFetch(...args);
    if (response.status === 401 && urlStr.includes('/api/v1/')) {
      console.warn('Global Fetch Interceptor (Customers): 401 Unauthorized detected');
      window.dispatchEvent(new CustomEvent('auth:expired'));
    }
    return response;
  } catch (error) {
    throw error;
  }
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)






