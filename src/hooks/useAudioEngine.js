import { useEffect, useRef } from 'react'
import * as Tone from 'tone'
import { useProjectStore } from '../store/projectStore'
import { getSynth } from '../services/instrumentSynth'

const DRUM_SAMPLES_BASE_URL = 'https://tonejs.github.io/audio/drum-samples/Kit8/';
const BASS_SAMPLES_BASE_URL = 'https://tonejs.github.io/audio/berklee/';

export function useAudioEngine() {
    const {
        tracks, isPlaying, bpm,
        drumPattern, drumStyle, drumsEnabled,
        bassPattern, bassStyle, bassEnabled,
        analysisReady
    } = useProjectStore()

    const engineRef = useRef(new Map()) // trackId -> { source, channel }
    const drumPartRef = useRef(null)
    const bassPartRef = useRef(null)
    const drumSamplerRef = useRef(null)
    const bassSamplerRef = useRef(null)
    const masterChainRef = useRef(null)

    // Initialize Global Audio Chain & Accompaniment Objects
    useEffect(() => {
        // --- MASTER CHAIN ---
        const compressor = new Tone.Compressor({
            threshold: -24,
            ratio: 4,
            attack: 0.003,
            release: 0.25
        });

        const distortion = new Tone.Distortion(0.05); // Subtle warmth

        const masterEq = new Tone.EQ3({
            low: 3,
            mid: -1.5,
            high: 2,
            lowFrequency: 350,
            highFrequency: 2800
        });

        const limiter = new Tone.Limiter(-0.5).toDestination();

        // New Drum-specific bus for punch
        const drumBus = new Tone.Compressor({
            threshold: -18,
            ratio: 5,
            attack: 0.01,
            release: 0.1
        }).connect(compressor);

        // Connect Chain: DrumBus -> Compressor -> Distortion -> EQ -> Limiter -> Speakers
        compressor.chain(distortion, masterEq, limiter);
        masterChainRef.current = { main: compressor, drums: drumBus };

        // --- INSTRUMENTS ---
        drumSamplerRef.current = new Tone.Sampler({
            urls: { C1: 'kick.mp3', D1: 'snare.mp3', E1: 'hihat.mp3' },
            baseUrl: DRUM_SAMPLES_BASE_URL,
        }).connect(masterChainRef.current.drums)

        bassSamplerRef.current = new Tone.Sampler({
            urls: { "C2": "Analogsynth2_high.mp3" },
            baseUrl: BASS_SAMPLES_BASE_URL,
        }).connect(masterChainRef.current.main)


        return () => {
            drumSamplerRef.current?.dispose()
            bassSamplerRef.current?.dispose()
            compressor?.dispose()
            distortion?.dispose()
            masterEq?.dispose()
            limiter?.dispose()
            drumBus?.dispose()
        }
    }, [])

    // Drum Playback Engine
    useEffect(() => {
        if (!analysisReady || !drumsEnabled) {
            if (drumPartRef.current) {
                drumPartRef.current.dispose();
                drumPartRef.current = null;
            }
            return;
        }
        if (drumPartRef.current) drumPartRef.current.dispose();

        console.log('AudioEngine: Syncing Drum Pattern');

        // Convert 2D 16-step pattern to Tone.Part events
        const events = [];
        drumPattern.forEach((row, rowIndex) => {
            row.forEach((step, stepIdx) => {
                const isActive = typeof step === 'object' ? step.active : step;
                const velocity = typeof step === 'object' ? step.velocity : 0.8;
                if (isActive) {
                    const note = rowIndex === 0 ? 'C1' : rowIndex === 1 ? 'D1' : 'E1';
                    events.push({ time: { "16n": stepIdx }, note, velocity });
                }
            });
        });

        drumPartRef.current = new Tone.Part((time, event) => {
            drumSamplerRef.current?.triggerAttackRelease(event.note, '8n', time, event.velocity);
        }, events).start(0);
        drumPartRef.current.loop = true;
        drumPartRef.current.loopEnd = "1n";

    }, [drumPattern, analysisReady, drumsEnabled]);

    // Bass Playback Engine
    useEffect(() => {
        if (!analysisReady || !bassEnabled || bassPattern.length === 0) {
            if (bassPartRef.current) {
                bassPartRef.current.dispose();
                bassPartRef.current = null;
            }
            return;
        }
        if (bassPartRef.current) bassPartRef.current.dispose();

        console.log('AudioEngine: Syncing Bass Pattern', bassPattern.length);

        bassPartRef.current = new Tone.Part((time, event) => {
            bassSamplerRef.current?.triggerAttackRelease(event.note, event.duration, time, event.velocity || 0.7);
        }, bassPattern.map(p => ({
            time: p.time,
            note: p.note,
            duration: p.duration,
            velocity: p.velocity
        }))).start(0);

    }, [bassPattern, analysisReady, bassEnabled]);

    // Existing Track Logic
    useEffect(() => {
        const currentTrackIds = new Set(tracks.map(t => t.id))

        // Cleanup
        for (const [id, data] of engineRef.current.entries()) {
            if (!currentTrackIds.has(id)) {
                if (data.source) data.source.dispose()
                if (data.channel) data.channel.dispose()
                engineRef.current.delete(id)
            }
        }

        tracks.forEach(track => {
            let data = engineRef.current.get(track.id)

            if (!data) {
                const channel = new Tone.Channel().connect(masterChainRef.current?.main || Tone.getDestination())
                data = { source: null, channel }
                engineRef.current.set(track.id, data)
            }

            data.channel.volume.value = track.mute ? -Infinity : (track.volume * 0.4) - 30
            data.channel.pan.value = track.pan

            if (track.type === 'audio' && track.audioBuffer) {
                if (!data.source || data.source.name !== 'Player') {
                    if (data.source) data.source.dispose()
                    data.source = new Tone.Player(track.audioBuffer).connect(data.channel)
                    data.source.sync().start(0)
                }
            }
            // Add other track types as needed
        })
    }, [tracks])

    useEffect(() => {
        if (isPlaying) {
            Tone.start()
            Tone.getTransport().start()
        } else {
            Tone.getTransport().stop()
        }
    }, [isPlaying])

    useEffect(() => {
        Tone.getTransport().bpm.value = bpm
    }, [bpm])
}
