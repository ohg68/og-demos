import { useState } from 'react'
import { useProjectStore } from '../../store/projectStore'
import { INSTRUMENTS, previewInstrument } from '../../services/instrumentSynth'

const CATEGORIES = [...new Set(INSTRUMENTS.map((i) => i.category))]

export default function InstrumentCatalog() {
  const { setShowInstrumentCatalog, setSelectedMelodyInstrument, addTrack } = useProjectStore()
  const [filter, setFilter] = useState('All')

  const filtered = filter === 'All' ? INSTRUMENTS : INSTRUMENTS.filter((i) => i.category === filter)

  const handleSelect = (inst) => {
    setSelectedMelodyInstrument(inst.id)
    addTrack(inst.name, 'instrument', { instrument: inst.id, color: '#8b5cf6' })
    setShowInstrumentCatalog(false)
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-40 p-4">
      <div className="panel p-6 w-full max-w-2xl max-h-[80vh] flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Instrument Catalog</h2>
          <button
            onClick={() => setShowInstrumentCatalog(false)}
            className="text-white/40 hover:text-white text-xl"
          >
            ✕
          </button>
        </div>

        {/* Category filter */}
        <div className="flex gap-2 mb-4 flex-wrap">
          <button
            onClick={() => setFilter('All')}
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              filter === 'All' ? 'bg-accent text-white' : 'bg-surface-700 text-white/50'
            }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                filter === cat ? 'bg-accent text-white' : 'bg-surface-700 text-white/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 overflow-y-auto flex-1">
          {filtered.map((inst) => (
            <button
              key={inst.id}
              onClick={() => handleSelect(inst)}
              onMouseEnter={() => previewInstrument(inst.id)}
              className="panel p-4 flex flex-col items-center gap-2 hover:border-accent transition-colors cursor-pointer"
            >
              <span className="text-3xl">{inst.icon}</span>
              <span className="text-sm font-medium">{inst.name}</span>
              <span className="text-[10px] text-white/30">{inst.category}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
