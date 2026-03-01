export const createInstrumentSlice = (set) => ({
    // Drum sequencer
    drumPattern: Array(8).fill(null).map(() => Array(16).fill(false)),
    drumStyle: 'pop',
    setDrumPattern: (pattern) => set({ drumPattern: pattern, isDirty: true }),
    setDrumStyle: (style) => set({ drumStyle: style, isDirty: true }),
    toggleDrumStep: (row, col) => set((s) => {
        const newPattern = s.drumPattern.map((r) => [...r])
        newPattern[row][col] = !newPattern[row][col]
        return { drumPattern: newPattern, isDirty: true }
    }),

    // Bass
    bassStyle: 'fingered',
    bassPattern: [],
    setBassStyle: (style) => set({ bassStyle: style, isDirty: true }),
    setBassPattern: (pattern) => set({ bassPattern: pattern, isDirty: true }),

    // Hum / Melody
    humBuffer: null,
    extractedMelody: null,
    quantizedMelody: null,
    selectedMelodyInstrument: null,
    setHumBuffer: (buf) => set({ humBuffer: buf }),
    setExtractedMelody: (m) => set({ extractedMelody: m }),
    setQuantizedMelody: (m) => set({ quantizedMelody: m, isDirty: true }),
    setSelectedMelodyInstrument: (inst) => set({ selectedMelodyInstrument: inst, isDirty: true }),
})
