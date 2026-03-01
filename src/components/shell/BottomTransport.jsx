import React from 'react';
import {
  Play,
  Square,
  Circle,
  Clock,
  Music as MusicIcon,
  Volume1,
  Tally4
} from 'lucide-react';
import { useProjectStore } from '../../store/projectStore';

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 10);
  return `${m}:${s.toString().padStart(2, '0')}.${ms}`;
}

export default function BottomTransport() {
  const {
    isPlaying,
    isRecording,
    bpm,
    detectedKey,
    currentTime,
    play,
    stop,
    record,
    setBpm,
    timeSignature,
    setTimeSignature,
    metronomeEnabled,
    setMetronomeEnabled,
    metronomeVolume,
    setMetronomeVolume,
  } = useProjectStore();

  return (
    <div className="flex items-center gap-2 md:gap-4 px-4 md:px-5 h-11 md:h-13 glass rounded-xl md:rounded-[20px] shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-500 w-[95%] max-w-fit border border-white/5">
      {/* Transport Controls */}
      <div className="flex items-center gap-1 md:gap-2 bg-white/5 rounded-xl md:rounded-2xl p-1 md:p-1.5 ring-1 ring-white/10">
        <button
          onClick={stop}
          className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center transition-all ${!isPlaying ? 'bg-white/10 text-white' : 'text-white/40 hover:text-white'
            }`}
        >
          <Square size={14} fill="currentColor" />
        </button>
        <button
          onClick={play}
          className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center transition-all ${isPlaying && !isRecording ? 'bg-accent text-white shadow-lg shadow-accent/20 scale-105' : 'text-white/40 hover:text-white'
            }`}
        >
          <Play size={18} fill="currentColor" className="ml-0.5" />
        </button>
        <button
          onClick={record}
          className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center transition-all ${isRecording ? 'bg-recording text-white animate-pulse' : 'text-white/40 hover:text-white'
            }`}
        >
          <Circle size={16} fill="currentColor" />
        </button>
      </div>

      <div className="h-6 md:h-8 w-px bg-white/10 mx-1 md:mx-2" />

      {/* Time Display */}
      <div className="flex flex-col items-center min-w-[60px] md:min-w-[80px]">
        <span className="text-[7px] md:text-[9px] font-black tracking-widest text-white/30 uppercase mb-0.5 hidden xs:block">Timeline</span>
        <div className="font-display font-black text-base md:text-xl text-white/90 tabular-nums tracking-tight">
          {formatTime(currentTime)}
        </div>
      </div>

      <div className="h-6 md:h-8 w-px bg-white/10 mx-1 md:mx-2 hidden sm:block" />

      {/* Project Specs */}
      <div className="hidden sm:flex items-center gap-4 md:gap-6">
        <div className="flex flex-col items-center">
          <span className="text-[9px] font-black text-white/30 uppercase mb-1 flex items-center gap-1">
            <Clock size={10} /> BPM
          </span>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
              className="bg-transparent text-sm font-bold text-white w-10 text-center outline-none focus:text-accent transition-colors"
            />
          </div>
        </div>

        <div className="hidden md:flex flex-col items-center">
          <span className="text-[9px] font-black text-white/30 uppercase mb-1 flex items-center gap-1">
            <MusicIcon size={10} /> Key
          </span>
          <span className="text-sm font-bold text-success">{detectedKey}</span>
        </div>

        <div className="hidden md:flex flex-col items-center">
          <span className="text-[9px] font-black text-white/30 uppercase mb-1 flex items-center gap-1">
            <Tally4 size={10} /> Sig
          </span>
          <select
            value={timeSignature}
            onChange={(e) => setTimeSignature(e.target.value)}
            className="bg-transparent text-sm font-bold text-warning outline-none cursor-pointer"
          >
            <option value="4/4">4/4</option>
            <option value="3/4">3/4</option>
            <option value="6/8">6/8</option>
          </select>
        </div>
      </div>

      <div className="h-6 md:h-8 w-px bg-white/10 mx-1 md:mx-2" />

      {/* Metronome HUD */}
      <div className="flex items-center gap-2 md:gap-3">
        <button
          onClick={() => setMetronomeEnabled(!metronomeEnabled)}
          className={`w-9 h-9 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center transition-all ${metronomeEnabled ? 'bg-accent/20 text-accent ring-1 ring-accent/30' : 'bg-white/5 text-white/20 hover:text-white'
            }`}
        >
          <Tally4 size={16} />
        </button>
        <div className="hidden md:flex flex-col items-center">
          <Volume1 size={10} className="text-white/20 mb-1" />
          <input
            type="range"
            min={-48}
            max={0}
            value={metronomeVolume}
            onChange={(e) => setMetronomeVolume(Number(e.target.value))}
            className="w-12 h-1 accent-accent"
          />
        </div>
      </div>
    </div>
  );
}
