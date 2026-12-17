import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import VotingRT from './VotingRT.jsx'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <VotingRT />
  </StrictMode>,
)
