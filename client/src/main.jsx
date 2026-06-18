import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import './index.css'
import App from './App.jsx'

// ── Google OAuth ─────────────────────────────────────────────────────────────
// To enable Google Sign-In:
// 1. Go to https://console.cloud.google.com
// 2. APIs & Services → Credentials → Create OAuth 2.0 Client ID
// 3. Application type: Web application
// 4. Authorized JavaScript origins: http://localhost:5173
// 5. Replace the string below with your actual Client ID
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)
