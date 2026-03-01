import React from 'react';
import {
  Waves,
  Layout,
  Music,
  Mic2,
  Target,
  Clock,
  ScrollText,
  Piano,
  Box,
  Save,
  FolderOpen
} from 'lucide-react';
import { useProjectStore } from '../../store/projectStore';

const menuItems = [
  { id: 'recorder', label: 'Stage', icon: Waves },
  { id: 'timeline', label: 'Arrangement', icon: Layout },
  { id: 'mixer', label: 'Mixer', icon: Music },
  { id: 'hum', label: 'Hum to MIDI', icon: Mic2 },
  { id: 'notes', label: 'Lyrics', icon: ScrollText },
  { id: 'tuner', label: 'Tuner', icon: Target },
  { id: 'metronome', label: 'BPM', icon: Clock },
];

export default function SidePanel() {
  const {
    activePanel,
    setActivePanel,
    setShowInstrumentCatalog,
    setShowExportModal,
    setShowProjectBrowser
  } = useProjectStore();

  return (
    <div className="w-20 flex flex-col items-center py-6 glass-dark border-r border-white/5 z-40 transition-all duration-300">
      <div className="flex-1 flex flex-col gap-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActivePanel(item.id)}
            className={`group relative flex flex-col items-center justify-center w-14 h-14 rounded-2xl transition-all duration-300 ${activePanel === item.id
                ? 'bg-accent text-white shadow-lg shadow-accent/20'
                : 'text-white/40 hover:bg-white/5 hover:text-white'
              }`}
          >
            <item.icon size={activePanel === item.id ? 22 : 20} />

            <div className="absolute left-16 px-3 py-1.5 rounded-xl bg-white text-black text-[10px] font-black uppercase tracking-wider opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-300 translate-x-2 group-hover:translate-x-0 shadow-xl whitespace-nowrap z-50">
              {item.label}
            </div>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-4 pb-4 border-t border-white/10 pt-6">
        <button
          onClick={() => setShowInstrumentCatalog(true)}
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all"
          title="Instruments"
        >
          <Box size={20} />
        </button>
        <button
          onClick={() => setShowExportModal(true)}
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all"
          title="Export"
        >
          <Save size={20} />
        </button>
        <button
          onClick={() => setShowProjectBrowser(true)}
          className="w-12 h-12 rounded-xl flex items-center justify-center text-white/40 hover:text-white hover:bg-white/5 transition-all"
          title="Projects"
        >
          <FolderOpen size={20} />
        </button>
      </div>

      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-accent to-purple-500 animate-pulse shadow-lg shadow-accent/20 flex items-center justify-center mt-2">
        <Piano size={18} className="text-white" />
      </div>
    </div>
  );
}
