import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { RegionProvider } from './RegionContext.jsx'
import { installGlobalErrorLogging } from './lib/errorLogger.js'

installGlobalErrorLogging('SyncMavens');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RegionProvider>
      <App />
    </RegionProvider>
  </StrictMode>,
)
