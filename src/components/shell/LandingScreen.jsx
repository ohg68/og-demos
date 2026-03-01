import DriveAuth from '../drive/DriveAuth'
import { useProjectStore } from '../../store/projectStore'

export default function LandingScreen() {
  const { setUser } = useProjectStore()

  const handleSkip = () => {
    setUser({ name: 'Local User', email: '', picture: '' }, null)
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-surface-900 text-center px-6">
      <div className="w-20 h-20 bg-accent rounded-2xl flex items-center justify-center text-4xl font-bold mb-6 shadow-lg shadow-accent/20">
        O
      </div>
      <h1 className="text-4xl font-display font-black tracking-tighter mb-3">
        OG <span className="text-accent underline underline-offset-8">DEMOS</span>
      </h1>
      <p className="text-white/50 max-w-md mb-8 text-lg font-medium">
        The artisan's workshop for songwriting.
        Capture human inspiration, enhanced by intelligent accompaniment.
      </p>

      <div className="flex flex-col items-center gap-4">
        <DriveAuth large />
        <button
          onClick={handleSkip}
          className="text-sm text-white/40 hover:text-white/70 transition-colors underline underline-offset-2"
        >
          Continue without sign-in
        </button>
        <p className="text-xs text-white/30">
          Sign in with Google to save projects to Drive
        </p>
      </div>

      <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-2xl">
        {[
          { icon: '🎙️', label: 'Record & Analyze' },
          { icon: '🥁', label: 'Auto Drums' },
          { icon: '🎸', label: 'Auto Bass' },
          { icon: '🎵', label: 'Hum to Instrument' },
        ].map((f) => (
          <div key={f.label} className="flex flex-col items-center gap-2 p-4 rounded-xl bg-surface-800/50">
            <span className="text-2xl">{f.icon}</span>
            <span className="text-sm text-white/60">{f.label}</span>
          </div>
        ))}
      </div>
    </div >
  )
}
