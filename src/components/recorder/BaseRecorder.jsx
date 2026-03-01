import { useState, useRef, useCallback, useEffect } from 'react'
import * as Tone from 'tone'
import { useProjectStore } from '../../store/projectStore'
import { analyzeAudio } from '../../services/audioAnalysis'
import { detectChords } from '../../services/chordDetection'
import Waveform from './Waveform'
import {
  Mic,
  Square,
  Upload,
  Activity,
  Music as MusicIcon,
  Clock,
  Hash,
  PlayCircle,
  Waves,
  ZapOff,
  Zap as ZapIcon
} from 'lucide-react'

import { persistenceService } from '../../services/persistenceService'

export default function BaseRecorder() {
  const {
    setDetectedBpm, setBpm, setDetectedKey, setTimeSignature,
    setChordProgression, setAnalysisReady, addTrack, updateTrack,
    setLoading, setError, analysisReady,
    setDrumStyle, setBassStyle,
    play, stop, record, isRecording, isPlaying
  } = useProjectStore()

  const [audioBuffer, setAudioBuffer] = useState(null)
  const [analyserNode, setAnalyserNode] = useState(null)
  const [analysisResult, setAnalysisResult] = useState(null)
  const [chords, setChords] = useState(null)
  const [isCached, setIsCached] = useState(false)
  const [isAutoMode, setIsAutoMode] = useState(false)
  const [isWaitingForSignal, setIsWaitingForSignal] = useState(false)

  // Check for Cached Recording on Mount
  useEffect(() => {
    const checkCache = async () => {
      const cached = await persistenceService.getAudio('last_primary_performance');
      if (cached) setIsCached(true);
    };
    checkCache();
  }, []);

  const mediaRecorderRef = useRef(null)
  const audioContextRef = useRef(null)
  const analyserRef = useRef(null)
  const streamRef = useRef(null)
  const chunksRef = useRef([])

  const processAudioBlob = useCallback(async (blob) => {
    setLoading(true, 'Analyzing, caching and auditioning musicians...')
    try {
      // 1. Save to Persistent Cache (IndexedDB)
      await persistenceService.saveAudio('last_primary_performance', blob);
      setIsCached(true);

      const arrayBuffer = await blob.arrayBuffer()
      const buffer = await Tone.getContext().decodeAudioData(arrayBuffer)
      setAudioBuffer(buffer)

      const analysis = analyzeAudio(buffer)
      setAnalysisResult(analysis)
      setDetectedBpm(analysis.bpm)
      setBpm(analysis.bpm)
      setDetectedKey(analysis.key)
      setTimeSignature(analysis.timeSignature)

      // Auto-Style logic: Assign best fitting instruments
      if (analysis.style) {
        setDrumStyle(analysis.style.drum)
        setBassStyle(analysis.style.bass)
        console.log(`AI: Set style to ${analysis.style.genre}. Drum: ${analysis.style.drum}, Bass: ${analysis.style.bass}`)
      }

      const detectedChords = detectChords(buffer, analysis.bpm, analysis.timeSignature)
      setChords(detectedChords)
      setChordProgression(detectedChords)
      setAnalysisReady(true)

      const existingBaseTrack = useProjectStore.getState().tracks.find(t => t.isBase);
      const trackId = existingBaseTrack
        ? existingBaseTrack.id
        : addTrack('Primary Performance', 'audio', { color: '#6366f1', isBase: true });

      updateTrack(trackId, { audioBuffer: buffer });

      setLoading(false)
    } catch (err) {
      setLoading(false)
      setError('Analysis failed: ' + err.message)
    }
  }, [setLoading, setAudioBuffer, setDetectedBpm, setBpm, setDetectedKey, setTimeSignature, setChords, setChordProgression, setAnalysisReady, addTrack, updateTrack, setError])

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const ctx = new AudioContext()
      audioContextRef.current = ctx
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)
      analyserRef.current = analyser
      setAnalyserNode(analyser)

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        await processAudioBlob(blob)
      }

      mediaRecorder.start()
      // setRecording(true) // Replaced by global status
      record()
    } catch (err) {
      setError('Microphone access denied. Please allow microphone access.')
    }
  }, [setError, processAudioBlob])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    setAnalyserNode(null)
    // setRecording(false) // Replaced by global status
    stop()
    setIsWaitingForSignal(false)
  }, [stop])

  // Auto-Record Monitor
  useEffect(() => {
    let interval;
    if (isWaitingForSignal && analyserNode) {
      const dataArray = new Uint8Array(analyserNode.frequencyBinCount);
      interval = setInterval(() => {
        analyserNode.getByteFrequencyData(dataArray);
        const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
        if (average > 30) { // Signal detected
          setIsWaitingForSignal(false);
          if (mediaRecorderRef.current?.state !== 'recording') {
            mediaRecorderRef.current.start();
            record();
            console.log("Auto-Record: Signal detected, starting recording.");
          }
        }
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isWaitingForSignal, analyserNode]);

  const toggleAutoMode = async () => {
    if (isAutoMode) {
      if (isWaitingForSignal) stopRecording();
      setIsAutoMode(false);
      setIsWaitingForSignal(false);
    } else {
      setIsAutoMode(true);
      // Pre-warm the microphone
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        streamRef.current = stream
        const ctx = new AudioContext()
        audioContextRef.current = ctx
        const source = ctx.createMediaStreamSource(stream)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 2048
        source.connect(analyser)
        analyserRef.current = analyser
        setAnalyserNode(analyser)

        const mediaRecorder = new MediaRecorder(stream)
        mediaRecorderRef.current = mediaRecorder
        chunksRef.current = []
        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data)
        }
        mediaRecorder.onstop = async () => {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
          await processAudioBlob(blob)
        }

        setIsWaitingForSignal(true);
      } catch (err) {
        setError('Microphone access denied.');
        setIsAutoMode(false);
      }
    }
  };

  const handleFileUpload = useCallback(async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    await processAudioBlob(file)
  }, [processAudioBlob])

  return (
    <div className="relative h-full flex flex-col items-center justify-start pt-12 md:pt-20 space-y-8 max-w-5xl mx-auto px-4 overflow-y-auto no-scrollbar pb-40">
      {/* Dynamic Background Glow */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[120px] transition-all duration-1000 ${isRecording ? 'bg-recording/20 opacity-100 scale-110' : 'bg-accent/10 opacity-50'
        }`} />

      {/* Title Area */}
      <div className="text-center z-10 animate-in fade-in zoom-in duration-500">
        <h1 className="text-3xl md:text-5xl font-display font-black tracking-tighter mb-2 bg-gradient-to-b from-white to-white/60 bg-clip-text text-transparent px-4">
          {isRecording ? 'RECORDING...' : isWaitingForSignal ? 'WAITING FOR SIGNAL...' : analysisReady ? 'PERFORMANCE READY' : 'START YOUR TRACK'}
        </h1>
        <div className="flex flex-col items-center gap-4">
          <p className="text-white/40 font-medium tracking-wide flex items-center justify-center gap-2 text-sm md:text-base">
            {isRecording ? <Activity size={16} className="text-recording animate-pulse" /> : isWaitingForSignal ? <ZapIcon size={16} className="text-accent animate-pulse" /> : <Mic size={16} />}
            {isRecording ? 'Capturing audio in real-time' : isWaitingForSignal ? 'Play your instrument to start automatically' : 'Sing, hum or play an instrument to begin'}
          </p>

          {!isRecording && !isWaitingForSignal && (
            <button
              onClick={() => useProjectStore.getState().setActivePanel('tuner')}
              className="text-[10px] font-black uppercase tracking-widest text-white/40 hover:text-accent transition-colors flex items-center gap-1.5 bg-white/5 px-4 py-1.5 rounded-full border border-white/5"
            >
              <MusicIcon size={12} /> Precision Tuner
            </button>
          )}

          {isCached && !isRecording && !audioBuffer && (
            <div className="flex items-center gap-4 animate-in slide-in-from-bottom-2 duration-500">
              <span className="text-[10px] font-black uppercase tracking-widest text-success bg-success/10 px-3 py-1 rounded-full border border-success/20">
                Local Cache Found
              </span>
              <button
                onClick={async () => {
                  const blob = await persistenceService.getAudio('last_primary_performance');
                  if (blob) processAudioBlob(blob);
                }}
                className="text-[10px] font-black uppercase tracking-widest text-accent hover:text-white transition-colors flex items-center gap-1.5"
              >
                <PlayCircle size={14} /> Restore Recording
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Minimal Waveform Display */}
      <div className={`w-full h-48 md:h-64 glass-dark rounded-[30px] md:rounded-[40px] p-4 md:p-8 relative overflow-hidden transition-all duration-500 ${(isPlaying || isRecording) ? 'ring-2 ring-recording/40 scale-[1.01] md:scale-[1.02]' : 'ring-1 ring-white/10'
        }`}>
        <Waveform analyserNode={analyserNode} audioBuffer={audioBuffer} />
        {!(isPlaying || isRecording) && !audioBuffer && (
          <div className="absolute inset-0 flex items-center justify-center text-white/5 md:text-white/10">
            <Waves size={80} className="md:w-[120px] animate-pulse" />
          </div>
        )}
      </div>

      {/* Primary Actions */}
      <div className="flex items-center gap-8 z-10">
        <button
          onClick={toggleAutoMode}
          className={`w-14 h-14 md:w-16 md:h-16 rounded-full glass flex flex-col items-center justify-center transition-all ${isAutoMode ? 'bg-accent/20 text-accent ring-2 ring-accent shadow-lg shadow-accent/20' : 'bg-white/5 text-white/30 hover:text-white'
            }`}
        >
          {isAutoMode ? <ZapIcon size={20} /> : <ZapOff size={20} />}
          <span className="text-[7px] font-black uppercase mt-1">Auto</span>
        </button>

        {!isRecording && !isWaitingForSignal ? (
          <button
            onClick={startRecording}
            className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-recording flex items-center justify-center shadow-2xl shadow-recording/40 hover:scale-110 active:scale-95 transition-all duration-300 group"
          >
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white opacity-90" />
            <div className="absolute w-full h-full rounded-full border border-white/20 scale-110 group-hover:scale-125 transition-transform duration-500" />
          </button>
        ) : (
          <button
            onClick={stopRecording}
            className={`w-20 h-20 md:w-24 md:h-24 rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all duration-300 ring-2 ${isWaitingForSignal ? 'bg-accent/40 animate-pulse text-white' : 'glass ring-white/20'}`}
          >
            {isWaitingForSignal ? <Mic size={28} className="animate-bounce" /> : <Square size={28} className="text-white fill-white" />}
          </button>
        )}

        {!isRecording && !audioBuffer && !isAutoMode && (
          <label className="w-14 h-14 md:w-16 md:h-16 rounded-full glass flex items-center justify-center cursor-pointer hover:bg-white/10 transition-all opacity-60 hover:opacity-100">
            <Upload size={20} className="text-white/60" />
            <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
          </label>
        )}
      </div>

      {/* Multi-Metric HUD */}
      {analysisResult && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 w-full max-w-3xl z-10 animate-in fade-in slide-in-from-top-4 duration-1000 delay-300 px-4">
          <div className="glass p-4 md:p-5 rounded-2xl md:rounded-3xl flex items-center md:flex-col justify-between md:justify-center">
            <div className="flex items-center gap-2 text-white/30 uppercase text-[10px] font-black tracking-widest">
              <Clock size={12} /> <span className="md:inline">Tempo</span>
            </div>
            <div className="text-2xl md:text-3xl font-display font-black text-accent">{analysisResult.bpm}</div>
          </div>
          <div className="glass p-4 md:p-5 rounded-2xl md:rounded-3xl flex items-center md:flex-col justify-between md:justify-center">
            <div className="flex items-center gap-2 text-white/30 uppercase text-[10px] font-black tracking-widest">
              <MusicIcon size={12} /> <span className="md:inline">Key</span>
            </div>
            <div className="text-2xl md:text-3xl font-display font-black text-success">{analysisResult.key}</div>
          </div>
          <div className="glass p-4 md:p-5 rounded-2xl md:rounded-3xl flex items-center md:flex-col justify-between md:justify-center">
            <div className="flex items-center gap-2 text-white/30 uppercase text-[10px] font-black tracking-widest">
              <Hash size={12} /> <span className="md:inline">Structure</span>
            </div>
            <div className="text-2xl md:text-3xl font-display font-black text-warning">{analysisResult.timeSignature}</div>
          </div>
        </div>
      )}

      {/* Smart Accompaniment Layer - Moved to FloatingDashboard */}
    </div>
  )
}
