import { useEffect } from 'react'
import { useProjectStore } from '../../store/projectStore'

export default function ErrorToast() {
  const { error, clearError } = useProjectStore()

  useEffect(() => {
    if (error) {
      const t = setTimeout(clearError, 5000)
      return () => clearTimeout(t)
    }
  }, [error, clearError])

  if (!error) return null

  return (
    <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-red-900/90 border border-red-700 text-white px-4 py-2.5 rounded-xl text-sm flex items-center gap-3 shadow-xl">
      <span>{error}</span>
      <button onClick={clearError} className="text-white/50 hover:text-white">
        ✕
      </button>
    </div>
  )
}
