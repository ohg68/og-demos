import TopBar from './TopBar'
import SidePanel from './SidePanel'
import MainArea from './MainArea'
import FloatingDashboard from './FloatingDashboard'

export default function AppShell() {
  return (
    <div className="w-full h-full flex flex-col overflow-hidden relative">
      <TopBar />
      <div className="flex flex-1 min-h-0 overflow-hidden relative">
        <SidePanel />
        <MainArea />
      </div>
      <FloatingDashboard />
    </div>
  )
}
