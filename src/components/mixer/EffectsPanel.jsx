import { useProjectStore } from '../../store/projectStore'

const EFFECT_TYPES = [
    { id: 'reverb', name: 'Reverb', icon: '🌌', defaults: { roomSize: 0.5, wet: 0.3 } },
    { id: 'delay', name: 'PingPong Delay', icon: '🔁', defaults: { delayTime: '8n.', feedback: 0.4, wet: 0.2 } },
    { id: 'distortion', name: 'Distortion', icon: '🔥', defaults: { distortion: 0.4, wet: 0.1 } },
    { id: 'chorus', name: 'Chorus', icon: '👥', defaults: { frequency: 1.5, delayTime: 3.5, depth: 0.7 } },
]

export default function EffectsPanel({ trackId }) {
    const { tracks, addTrackEffect, removeTrackEffect, updateTrackEffect } = useProjectStore()
    const track = tracks.find(t => t.id === trackId)

    if (!track) return null

    return (
        <div className="space-y-4 p-1 animate-in slide-in-from-right-4 duration-300">
            <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white/40 uppercase tracking-widest">Effects Rack</h3>
                <div className="flex gap-1">
                    {EFFECT_TYPES.map(type => (
                        <button
                            key={type.id}
                            onClick={() => addTrackEffect(trackId, type.id)}
                            className="w-8 h-8 rounded-lg bg-surface-700 hover:bg-accent hover:text-white flex items-center justify-center transition-all text-sm"
                            title={`Add ${type.name}`}
                        >
                            {type.icon}
                        </button>
                    ))}
                </div>
            </div>

            <div className="space-y-2">
                {track.effects.length === 0 ? (
                    <div className="py-8 border-2 border-dashed border-surface-600 rounded-xl flex flex-col items-center justify-center gap-2 text-white/20">
                        <span className="text-2xl">🌫️</span>
                        <p className="text-[10px] font-bold uppercase">No Effects Active</p>
                    </div>
                ) : (
                    track.effects.map(fx => (
                        <div key={fx.id} className="bg-surface-700/50 border border-surface-600 rounded-xl p-3 space-y-3 relative group">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs">{EFFECT_TYPES.find(t => t.id === fx.type)?.icon}</span>
                                    <span className="text-[10px] font-bold text-white/80">{fx.type.toUpperCase()}</span>
                                </div>
                                <button
                                    onClick={() => removeTrackEffect(trackId, fx.id)}
                                    className="text-white/20 hover:text-red-500 transition-colors"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Simple generic slider for Wet signal as example */}
                            <div className="space-y-1">
                                <div className="flex justify-between text-[8px] font-bold text-white/30 uppercase">
                                    <span>Intensity / Wet</span>
                                    <span>{Math.round((fx.settings.wet || 0.5) * 100)}%</span>
                                </div>
                                <input
                                    type="range"
                                    min={0}
                                    max={1}
                                    step={0.01}
                                    value={fx.settings.wet || 0.5}
                                    onChange={(e) => updateTrackEffect(trackId, fx.id, { wet: parseFloat(e.target.value) })}
                                    className="w-full h-1 accent-accent"
                                />
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}
