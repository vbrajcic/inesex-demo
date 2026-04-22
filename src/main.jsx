import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './styles/tokens.css'
import DeviceFrame from './components/DeviceFrame.jsx'
import AppShell from './components/AppShell.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <DeviceFrame>
      <AppShell />
    </DeviceFrame>
  </StrictMode>,
)
