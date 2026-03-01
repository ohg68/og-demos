import { useEffect } from 'react'
import * as Tone from 'tone'
import { useProjectStore } from '../store/projectStore'

export function useTransportSync() {
    const { tracks, isPlaying, setCurrentTime, bpm, stop } = useProjectStore()

    const audioTracks = tracks.filter(t => t.audioBuffer)
    const midiTracks = tracks.filter(t => t.midiData)

    const maxAudioDuration = audioTracks.length > 0 ? Math.max(...audioTracks.map(t => t.audioBuffer.duration)) : 0
    const maxMidiDuration = midiTracks.length > 0 ? Math.max(...midiTracks.map(t => {
        const lastNote = t.midiData[t.midiData.length - 1]
        return lastNote ? lastNote.startTime + lastNote.duration : 0
    })) : 0

    const totalDuration = Math.max(maxAudioDuration, maxMidiDuration)

    useEffect(() => {
        let interval
        if (isPlaying) {
            interval = setInterval(() => {
                const currentSecs = Tone.getTransport().seconds

                // Auto-stop if reached end (with 0.5s buffer)
                if (totalDuration > 0 && currentSecs >= totalDuration + 0.5) {
                    stop()
                } else {
                    setCurrentTime(currentSecs)
                }
            }, 50)
        } else {
            clearInterval(interval)
            setCurrentTime(Tone.getTransport().seconds)
        }
        return () => clearInterval(interval)
    }, [isPlaying, setCurrentTime, totalDuration, stop])

    // Keep Tone.Transport BPM in sync
    useEffect(() => {
        if (Tone.getTransport().bpm.value !== bpm) {
            Tone.getTransport().bpm.value = bpm
        }
    }, [bpm])
}
