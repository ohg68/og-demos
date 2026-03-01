import { createTrack } from '../trackUtils'

export const createTrackSlice = (set, get) => ({
    tracks: [],
    selectedTrackId: null,

    addTrack: (name, type, options = {}) => {
        const id = `track_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
        const track = createTrack(id, name, type, options)
        set((s) => ({ tracks: [...s.tracks, track], selectedTrackId: id, isDirty: true }))
        return id
    },

    removeTrack: (id) => set((s) => {
        const newTracks = s.tracks.filter((t) => t.id !== id)
        return {
            tracks: newTracks,
            selectedTrackId: s.selectedTrackId === id ? (newTracks[0]?.id || null) : s.selectedTrackId,
            isDirty: true,
        }
    }),

    updateTrack: (id, updates) => set((s) => ({
        tracks: s.tracks.map((t) => t.id === id ? { ...t, ...updates } : t),
        isDirty: true,
    })),

    setSelectedTrack: (id) => set({ selectedTrackId: id }),

    setTrackVolume: (id, vol) => set((s) => ({
        tracks: s.tracks.map((t) => t.id === id ? { ...t, volume: vol } : t),
        isDirty: true,
    })),

    setTrackPan: (id, pan) => set((s) => ({
        tracks: s.tracks.map((t) => t.id === id ? { ...t, pan } : t),
        isDirty: true,
    })),

    toggleMute: (id) => set((s) => ({
        tracks: s.tracks.map((t) => t.id === id ? { ...t, mute: !t.mute } : t),
    })),

    toggleSolo: (id) => set((s) => ({
        tracks: s.tracks.map((t) => t.id === id ? { ...t, solo: !t.solo } : t),
    })),

    addTrackEffect: (trackId, effectType) => set((s) => ({
        tracks: s.tracks.map((t) => t.id === trackId ? {
            ...t,
            effects: [...t.effects, { id: `fx_${Date.now()}`, type: effectType, settings: {}, enabled: true }]
        } : t),
        isDirty: true
    })),

    updateTrackEffect: (trackId, effectId, settings) => set((s) => ({
        tracks: s.tracks.map((t) => t.id === trackId ? {
            ...t,
            effects: t.effects.map(fx => fx.id === effectId ? { ...fx, settings: { ...fx.settings, ...settings } } : fx)
        } : t),
        isDirty: true
    })),

    removeTrackEffect: (trackId, effectId) => set((s) => ({
        tracks: s.tracks.map((t) => t.id === trackId ? {
            ...t,
            effects: t.effects.filter(fx => fx.id !== effectId)
        } : t),
        isDirty: true
    })),
})
