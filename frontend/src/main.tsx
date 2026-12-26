import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { USE_MOCKS } from './lib/mockMode'

async function enableMocking(): Promise<void> {
  if (!USE_MOCKS) return
  try {
    const { worker } = await import('./mocks/browser')
    await worker.start({ onUnhandledFrame: 'bypass' })
  } catch (error) {
    console.error('Failed to start API mocks', error)
  }
}

async function bootstrap(): Promise<void> {
  await enableMocking()
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

void bootstrap()
