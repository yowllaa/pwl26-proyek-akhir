import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/inter'
import '@fontsource/covered-by-your-grace/latin-400.css'
import '@fontsource/handjet/latin-800.css'
import '@fontsource/space-mono/latin-700.css'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { KeranjangProvider } from './context/KeranjangContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <KeranjangProvider>
          <App />
        </KeranjangProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
