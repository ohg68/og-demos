import { useProjectStore } from '../../store/projectStore'

export default function LoadingOverlay() {
  const { loadingMessage } = useProjectStore()

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="panel p-8 flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-3 border-accent/30 border-t-accent rounded-full animate-spin" />
        <p className="text-sm text-white/70">{loadingMessage || 'Loading...'}</p>
      </div>
    </div>
  )
}
