import React from 'react'
import ReactDOM from 'react-dom/client'
import { SpeedInsights } from '@vercel/speed-insights/react'
import TrilokCRM from '../trilok-infratech-crm.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <TrilokCRM />
    <SpeedInsights />
  </React.StrictMode>
)
