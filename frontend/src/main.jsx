import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/figtree'
import './styles.css'
import { App } from './App.jsx'
import { AuthProvider } from './auth.jsx'
import { ToastProvider } from './toast.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* The search box stores its text in the URL. With transitions on, that update
        lags behind the keyboard and fast typing loses letters. */}
    <BrowserRouter useTransitions={false}>
      <AuthProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
