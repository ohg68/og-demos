import { useState, useEffect, useRef, useCallback } from 'react'
import { PitchDetector } from 'pitchy'

const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export default function GuitarTuner() {
    const [isActive, setIsActive] = useState(false)
    const [pitchData, setPitchData] = useState({ note: '-', frequency: 0, clarity: 0, deviation: 0 })
    const audioContextRef = useRef(null)
    const streamRef = useRef(null)
    const animationRef = useRef(null)

    const stopTuner = useCallback(() => {
        setIsActive(false)
        if (animationRef.current) cancelAnimationFrame(animationRef.current)
        if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop())
        if (audioContextRef.current) audioContextRef.current.close()
    }, [])

    const startTuner = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            streamRef.current = stream
            const audioContext = new AudioContext()
            audioContextRef.current = audioContext
            const analyser = audioContext.createAnalyser()
            analyser.fftSize = 2048
            audioContext.createMediaStreamSource(stream).connect(analyser)

            const detector = PitchDetector.forFloat32Array(analyser.fftSize)
            const input = new Float32Array(detector.inputLength)

            const update = () => {
                analyser.getFloatTimeDomainData(input)
                const [pitch, clarity] = detector.findPitch(input, audioContext.sampleRate)

                if (clarity > 0.8 && pitch > 50 && pitch < 1000) {
                    const noteData = getNote(pitch)
                    setPitchData({
                        frequency: pitch.toFixed(1),
                        clarity: clarity.toFixed(2),
                        ...noteData
                    })
                }
                animationRef.current = requestAnimationFrame(update)
            }

            setIsActive(true)
            update()
        } catch (err) {
            console.error('Tuner error:', err)
            alert('Could not access microphone')
        }
    }

    const getNote = (frequency) => {
        const noteNum = 12 * (Math.log(frequency / 440) / Math.log(2))
        const midiNote = Math.round(noteNum) + 69
        const noteName = NOTES[midiNote % 12]
        const octave = Math.floor(midiNote / 12) - 1
        const expectedFreq = 440 * Math.pow(2, (midiNote - 69) / 12)
        const deviation = frequency - expectedFreq
        const cents = 1200 * Math.log2(frequency / expectedFreq)

        return { note: noteName + octave, deviation: cents }
    }

    useEffect(() => {
        return () => stopTuner()
    }, [stopTuner])

    return (
        <div className="flex flex-col h-full space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold font-display">Precision Tuner</h2>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Tune your instruments with 0.1Hz accuracy</p>
                </div>
                <button
                    onClick={isActive ? stopTuner : startTuner}
                    className={`px-6 py-2 rounded-xl text-xs font-bold transition-all shadow-lg ${isActive ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-accent hover:bg-accent-light text-white'
                        }`}
                >
                    {isActive ? 'Stop Tuner' : 'Start Tuner'}
                </button>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center panel bg-surface-900/50 backdrop-blur-xl relative overflow-hidden">
                {/* Background glow */}
                <div className={`absolute w-32 h-32 rounded-full blur-[100px] transition-all duration-500 ${isActive && Math.abs(pitchData.deviation) < 5 ? 'bg-green-500/30' : 'bg-accent/10'
                    }`} />

                <div className="relative z-10 flex flex-col items-center">
                    {/* Note Display */}
                    <div className={`text-9xl font-black font-display tracking-tighter transition-colors ${isActive && Math.abs(pitchData.deviation) < 5 ? 'text-green-400' : 'text-white'
                        }`}>
                        {isActive ? pitchData.note : '--'}
                    </div>

                    {/* Frequency */}
                    <div className="text-xl font-mono text-white/40 mt-2">
                        {isActive ? `${pitchData.frequency} Hz` : '00.0 Hz'}
                    </div>

                    {/* Deviation Meter */}
                    <div className="mt-12 w-64 h-2 bg-surface-700 rounded-full relative overflow-hidden">
                        <div
                            className={`absolute top-0 bottom-0 w-1 rounded-full transition-all duration-75 ${Math.abs(pitchData.deviation) < 5 ? 'bg-green-400' : 'bg-accent'
                                }`}
                            style={{
                                left: `${50 + (isActive ? Math.max(-50, Math.min(50, pitchData.deviation)) : 0)}%`,
                                boxShadow: Math.abs(pitchData.deviation) < 5 ? '0 0 10px #4ade80' : 'none'
                            }}
                        />
                        <div className="absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-1 bg-white/20" />
                    </div>

                    <div className="flex justify-between w-64 mt-2 px-1 text-[8px] font-bold text-white/20 uppercase tracking-widest">
                        <span>Flat</span>
                        <span className={Math.abs(pitchData.deviation) < 5 ? 'text-green-400' : ''}>In Tune</span>
                        <span>Sharp</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <div className="panel p-3 text-center">
                    <div className="text-[8px] text-white/30 uppercase font-black tracking-widest mb-1">Cents</div>
                    <div className="text-sm font-mono">{isActive ? pitchData.deviation.toFixed(1) : '-'}</div>
                </div>
                <div className="panel p-3 text-center">
                    <div className="text-[8px] text-white/30 uppercase font-black tracking-widest mb-1">Clarity</div>
                    <div className="text-sm font-mono">{isActive ? `${(pitchData.clarity * 100).toFixed(0)}%` : '-'}</div>
                </div>
                <div className="panel p-3 text-center">
                    <div className="text-[8px] text-white/30 uppercase font-black tracking-widest mb-1">Ref</div>
                    <div className="text-sm font-mono">A4=440Hz</div>
                </div>
            </div>
        </div>
    )
}
