import { useEffect } from 'react';
import { useProjectStore } from '../store/projectStore';
import { generateDrumPattern } from '../services/drumGenerator';
import { generateBassLine } from '../services/bassGenerator';

export function useSmartAccompaniment() {
    const {
        chordProgression,
        bpm,
        drumStyle,
        setDrumPattern,
        bassStyle,
        setBassPattern,
        analysisReady,
        drumIntensity, drumComplexity,
        bassIntensity, bassComplexity
    } = useProjectStore();

    // Handle Drum Adaptation
    useEffect(() => {
        if (!analysisReady) return;

        console.log(`SmartAccompaniment: Adapting Drums to style: ${drumStyle}`);
        const newPattern = generateDrumPattern(drumStyle, { drumIntensity, drumComplexity });
        setDrumPattern(newPattern);
    }, [drumStyle, analysisReady, setDrumPattern, drumIntensity, drumComplexity]);

    // Handle Bass Adaptation
    useEffect(() => {
        if (!analysisReady || chordProgression.length === 0) return;

        console.log(`SmartAccompaniment: Adapting Bass to style: ${bassStyle} and ${chordProgression.length} chords`);
        const newBassLine = generateBassLine(chordProgression, bpm, bassStyle, { bassIntensity, bassComplexity });
        setBassPattern(newBassLine);
    }, [bassStyle, chordProgression, bpm, analysisReady, setBassPattern, bassIntensity, bassComplexity]);
}
