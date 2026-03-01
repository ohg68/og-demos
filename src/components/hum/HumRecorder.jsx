import { useState, useRef, useCallback } from 'react'
import * as Tone from 'tone'
import { useProjectStore } from '../../store/projectStore'
import { extractPitchFromBuffer } from '../../services/pitchExtraction'
import { quantizeMelody } from '../../services/melodyQuantizer'
import { INSTRUMENTS, getSynth } from '../../services/instrumentSynth'
import { cleanMelody } from '../../services/aiService'
import Waveform from '../recorder/Waveform'

export default function HumRecorder() {
  const {
    setShowHumRecorder, setHumBuffer, setExtractedMelody, setQuantizedMelody,
    setSelectedMelodyInstrument, selectedMelodyInstrument, detectedKey, bpm,
    addTrack, updateTrack, setError,
    aiModel, aiKeys
  } = useProjectStore()

  const [phase, setPhase] = useState('ready') // ready | countdown | recording | processing | result
  const [countdown, setCountdown] = useState(3)
  const [recording, setRecording] = useState(false)
  const [analyserNode, setAnalyserNode] = useState(null)
  const [audioBuffer, setAudioBuffer] = useState(null)
  const [melody, setMelody] = useState(null)
  const [quantized, setQuantized] = useState(null)

  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])
  const countdownRef = useRef(null)

  const processHum = useCallback(async (blob) => {
    try {
      const arrayBuffer = await blob.arrayBuffer()
      const buffer = await Tone.getContext().decodeAudioData(arrayBuffer)
      setAudioBuffer(buffer)
      setHumBuffer(buffer)

      // Extract pitch
      const extractedNotes = extractPitchFromBuffer(buffer)
      setMelody(extractedNotes)
      setExtractedMelody(extractedNotes)

      // Initial local quantization for immediate feedback
      const quantizedNotes = quantizeMelody(extractedNotes, detectedKey, bpm)
      setQuantized(quantizedNotes)
      setQuantizedMelody(quantizedNotes)

      setPhase('result')
    } catch (err) {
      setError('Failed to process recording: ' + err.message)
      setPhase('ready')
    }
  }, [setError, setHumBuffer, setExtractedMelody, setQuantizedMelody, detectedKey, bpm])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const ctx = new AudioContext()
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)
      setAnalyserNode(analyser)

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        setPhase('processing')
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        await processHum(blob)
      }

      mediaRecorder.start()
      setPhase('recording')
      setRecording(true)
    } catch (_err) {
      setError('Microphone access denied')
      setPhase('ready')
    }
  }, [setError, processHum])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    setAnalyserNode(null)
    setRecording(false)
  }, [])

  const startCountdown = useCallback(() => {
    setPhase('countdown')
    let count = 3
    setCountdown(count)

    countdownRef.current = setInterval(() => {
      count--
      setCountdown(count)
      if (count <= 0) {
        clearInterval(countdownRef.current)
        startRecording()
      }
    }, 1000)
  }, [startRecording])

  const handleAIClean = async () => {
    if (!melody?.length) return

    setPhase('processing')
    try {
      const cleaned = await cleanMelody(melody, detectedKey, bpm, aiModel, aiKeys)
      if (cleaned?.length) {
        setQuantized(cleaned)
        setQuantizedMelody(cleaned)
        setPhase('result')
      } else {
        throw new Error('AI returned empty melody')
      }
    } catch (err) {
      setError('AI Processing failed. Using local quantization. ' + err.message)
      setPhase('result')
    }
  }

  const handlePlayMelody = useCallback(async () => {
    if (!quantized?.length || !selectedMelodyInstrument) return
    await Tone.start()
    const synth = getSynth(selectedMelodyInstrument)
    const now = Tone.now()

    quantized.forEach((note) => {
      if (synth.triggerAttackRelease) {
        synth.triggerAttackRelease(note.note, note.duration, now + note.startTime)
      }
    })
  }, [quantized, selectedMelodyInstrument])

  const handleAddTrack = useCallback(() => {
    if (!quantized?.length || !selectedMelodyInstrument) return
    const inst = INSTRUMENTS.find((i) => i.id === selectedMelodyInstrument)
    const store = useProjectStore.getState()
    const isFirstTrack = store.tracks.length === 0

    const trackId = addTrack(`Melody (${inst?.name || 'Synth'})`, 'instrument', {
      instrument: selectedMelodyInstrument,
      color: '#f59e0b',
      isBase: isFirstTrack
    })
    updateTrack(trackId, { midiData: quantized })
    setShowHumRecorder(false)
  }, [quantized, selectedMelodyInstrument, addTrack, updateTrack, setShowHumRecorder])

  const close = () => {
    clearInterval(countdownRef.current)
    if (recording) stopRecording()
    setShowHumRecorder(false)
  }

  return (
    <div className="fixed inset-0 bg-surface-900/95 backdrop-blur-md flex items-center justify-center z-40 p-4">
      <div className="w-full max-w-lg">
        {/* Close button */}
        <button onClick={close} className="absolute top-4 right-4 text-white/40 hover:text-white text-2xl">
          ✕
        </button>

        {/* Countdown */}
        {phase === 'countdown' && (
          <div className="text-center">
            <div className="text-8xl font-bold text-accent mb-4 animate-pulse">{countdown}</div>
            <p className="text-white/50">Get ready to hum or sing...</p>
          </div>
        )}

        {/* Ready */}
        {phase === 'ready' && (
          <div className="text-center space-y-6">
            <div className="text-5xl mb-4">🎵</div>
            <h2 className="text-2xl font-bold">Hum to Instrument</h2>
            <p className="text-white/50 max-w-sm mx-auto">
              Hum or sing a melody and we'll convert it to any instrument.
            </p>
            <button onClick={startCountdown} className="btn-primary text-lg px-8 py-3">
              Start Recording
            </button>
          </div>
        )}

        {/* Recording */}
        {phase === 'recording' && (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 mx-auto rounded-full bg-recording/20 flex items-center justify-center animate-pulse">
              <div className="w-12 h-12 rounded-full bg-recording" />
            </div>
            <h2 className="text-2xl font-bold">Hum now...</h2>
            <Waveform analyserNode={analyserNode} color="#ef4444" height={80} />
            <button onClick={stopRecording} className="bg-recording text-white px-6 py-2 rounded-lg">
              Stop
            </button>
          </div>
        )}

        {/* Processing */}
        {phase === 'processing' && (
          <div className="text-center space-y-4">
            <div className="w-10 h-10 mx-auto border-3 border-accent/30 border-t-accent rounded-full animate-spin" />
            <p className="text-white/50">Extracting melody...</p>
          </div>
        )}

        {/* Result */}
        {phase === 'result' && quantized && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-xl font-bold mb-2">Melody Extracted</h2>
              <p className="text-sm text-white/40">{quantized.length} notes detected</p>
            </div>

            <Waveform audioBuffer={audioBuffer} color="#f59e0b" height={60} />

            {/* Notes */}
            <div className="panel p-3">
              <div className="flex flex-wrap gap-1">
                {quantized.slice(0, 32).map((n, i) => (
                  <span key={i} className="text-xs bg-warning/20 text-warning px-1.5 py-0.5 rounded font-mono">
                    {n.note}
                  </span>
                ))}
                {quantized.length > 32 && <span className="text-xs text-white/30">+{quantized.length - 32} more</span>}
              </div>
            </div>

            {/* Instrument selector */}
            <div>
              <label className="text-sm text-white/50 mb-2 block">Choose instrument:</label>
              <div className="grid grid-cols-4 gap-2">
                {INSTRUMENTS.slice(0, 8).map((inst) => (
                  <button
                    key={inst.id}
                    onClick={() => setSelectedMelodyInstrument(inst.id)}
                    className={`panel p-2 text-center transition-colors ${selectedMelodyInstrument === inst.id ? 'ring-1 ring-accent' : ''
                      }`}
                  >
                    <span className="text-xl">{inst.icon}</span>
                    <div className="text-[10px] text-white/50 mt-0.5">{inst.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <button
                  onClick={handlePlayMelody}
                  disabled={!selectedMelodyInstrument}
                  className="btn-ghost flex-1 disabled:opacity-30"
                >
                  Preview
                </button>
                <button
                  onClick={handleAIClean}
                  className="bg-accent/20 text-accent hover:bg-accent hover:text-white px-4 py-2 rounded-lg flex-1 transition-all flex items-center justify-center gap-2"
                >
                  ✨ Clean with {aiModel.charAt(0).toUpperCase() + aiModel.slice(1)}
                </button>
              </div>
              <button
                onClick={handleAddTrack}
                disabled={!selectedMelodyInstrument}
                className="btn-primary w-full py-3 disabled:opacity-30"
              >
                Add to Project
              </button>
            </div>

            <button onClick={() => { setPhase('ready'); setQuantized(null) }} className="btn-ghost w-full text-sm">
              Record Again
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
