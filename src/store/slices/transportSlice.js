import * as Tone from 'tone'

export const createTransportSlice = (set, get) => ({
    isPlaying: false,
    isRecording: false,
    bpm: 120,
    detectedBpm: null,
    timeSignature: '4/4',
    detectedKey: 'C',
    currentTime: 0,
    loopStart: 0,
    loopEnd: 0,
    loopEnabled: false,

    // Metronome
    metronomeEnabled: false,
    metronomeVolume: -12,

    setBpm: (bpm) => {
        Tone.getTransport().bpm.value = bpm
        set({ bpm, isDirty: true })
    },
    setDetectedBpm: (bpm) => set({ detectedBpm: bpm }),
    setTimeSignature: (ts) => set({ timeSignature: ts, isDirty: true }),
    setDetectedKey: (key) => set({ detectedKey: key, isDirty: true }),
    setCurrentTime: (t) => set({ currentTime: t }),
    setIsPlaying: (v) => set({ isPlaying: v }),
    setIsRecording: (v) => set({ isRecording: v }),
    setLoop: (start, end, enabled) => set({ loopStart: start, loopEnd: end, loopEnabled: enabled }),

    setMetronomeEnabled: (enabled) => set({ metronomeEnabled: enabled }),
    setMetronomeVolume: (vol) => set({ metronomeVolume: vol }),

    play: async () => {
        await Tone.start()
        Tone.getTransport().start()
        set({ isPlaying: true })
    },
    stop: () => {
        Tone.getTransport().stop()
        set({ isPlaying: false, isRecording: false })
    },
    record: async () => {
        await Tone.start()
        Tone.getTransport().start()
        set({ isPlaying: true, isRecording: true })
    },
})
