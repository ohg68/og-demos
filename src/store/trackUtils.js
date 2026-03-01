export const createTrack = (id, name, type, options = {}) => ({
    id,
    name,
    type,
    volume: 0,
    pan: 0,
    mute: false,
    solo: false,
    armed: false,
    color: options.color || '#6366f1',
    audioBuffer: null,
    midiData: null,
    instrument: options.instrument || null,
    regions: [],
    effects: [], // [{ id, type, settings }]
    isBase: options.isBase || false,
})
