import * as Tone from 'tone'

class MetronomeService {
    constructor() {
        this.synth = null
        this.loop = null
        this.id = null
    }

    init() {
        if (this.synth) return
        this.synth = new Tone.MembraneSynth({
            pitchDecay: 0.05,
            octaves: 2,
            oscillator: { type: 'sine' },
            envelope: { attack: 0.001, decay: 0.4, sustain: 0.01, release: 1.4 }
        }).toDestination()
        this.synth.volume.value = -12
        this.onBeat = null
    }

    setVolume(vol) {
        if (this.synth) this.synth.volume.value = vol
    }

    setOnBeat(callback) {
        this.onBeat = callback
    }

    start() {
        this.init()
        if (this.id !== null) return

        // Use Tone.Transport for synchronization
        this.id = Tone.getTransport().scheduleRepeat((time) => {
            const secondsPerBeat = 60 / Tone.getTransport().bpm.value
            // Better way to track beats: use Transport position or a simple counter
            const beat = Math.floor(Tone.getTransport().ticks / Tone.getTransport().PPQ) % 4

            if (beat === 0) {
                this.synth.triggerAttackRelease('C5', '32n', time)
            } else {
                this.synth.triggerAttackRelease('C4', '32n', time)
            }

            if (this.onBeat) {
                Tone.Draw.schedule(() => {
                    this.onBeat(beat)
                }, time)
            }
        }, '4n')
    }

    stop() {
        if (this.id !== null) {
            Tone.getTransport().clear(this.id)
            this.id = null
        }
    }
}

export const metronome = new MetronomeService()
