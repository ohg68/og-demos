import { GoogleOAuthProvider } from '@react-oauth/google'
import { useProjectStore } from './store/projectStore'
import AppShell from './components/shell/AppShell'
import LandingScreen from './components/shell/LandingScreen'
import InstrumentCatalog from './components/instruments/InstrumentCatalog'
import HumRecorder from './components/hum/HumRecorder'
import ExportModal from './components/export/ExportModal'
import ProjectBrowser from './components/drive/ProjectBrowser'
import LoadingOverlay from './components/common/LoadingOverlay'
import ErrorToast from './components/common/ErrorToast'
import ErrorBoundary from './components/common/ErrorBoundary'
import { useTransportSync } from './hooks/useTransportSync'
import { useAudioEngine } from './hooks/useAudioEngine'
import { useSmartAccompaniment } from './hooks/useSmartAccompaniment'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''

function AppContent() {
  const { user, showInstrumentCatalog, showHumRecorder, showExportModal, showProjectBrowser, isLoading } = useProjectStore()

  // Initialize transport and audio synchronization
  useTransportSync()
  useAudioEngine()
  useSmartAccompaniment()

  const content = user ? <AppShell /> : <LandingScreen />

  return (
    <>
      {content}
      {showInstrumentCatalog && <InstrumentCatalog />}
      {showHumRecorder && <HumRecorder />}
      {showExportModal && <ExportModal />}
      {showProjectBrowser && <ProjectBrowser />}
      {isLoading && <LoadingOverlay />}
      <ErrorToast />
    </>
  )
}

export default function App() {
  // If no Google Client ID, skip the provider entirely to avoid errors
  if (!GOOGLE_CLIENT_ID) {
    return (
      <ErrorBoundary>
        <AppContent />
      </ErrorBoundary>
    )
  }

  return (
    <ErrorBoundary>
      <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
        <AppContent />
      </GoogleOAuthProvider>
    </ErrorBoundary>
  )
}
