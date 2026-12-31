import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'

// Smart Backend URL routing for production (cPanel / Ubuntu Nginx / Vercel)
const isLocal = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || 'https://backendapi.aayushinstitute.com').replace(/\/+$/, '');

if (typeof window !== 'undefined' && !isLocal) {
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    if (typeof input === 'string') {
      if (input.startsWith('/api') || input.startsWith('/Uploads') || input.startsWith('/uploads')) {
        input = `${BACKEND_URL}${input}`;
      } else if (input.includes('localhost:4001') || input.includes('127.0.0.1:4001')) {
        input = input.replace(/http:\/\/(localhost|127\.0\.0\.1):4001/g, BACKEND_URL);
      }
    }
    return originalFetch(input, init);
  };
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
