import React from 'react';
import { useProjectStore } from '../../store/projectStore';
import { recommendAccompaniment } from '../../services/aiService';
import {
    Music,
    CircleDot,
    Settings2,
    Zap,
    Loader2,
    ChevronDown,
    ChevronUp
} from 'lucide-react';
import XYPad from '../common/XYPad';

export default function SmartAccompaniment({ isFloating = false }) {
    const {
        drumPattern, setDrumPattern,
        drumStyle, setDrumStyle,
        drumsEnabled, setDrumsEnabled,
        bassPattern, setBassPattern,
        bassStyle, setBassStyle,
        bassEnabled, setBassEnabled,
        analysisReady,
        quantizedMelody, chordProgression, bpm,
        aiModel, aiKeys, setError,
        drumIntensity, setDrumIntensity, drumComplexity, setDrumComplexity,
        bassIntensity, setBassIntensity, bassComplexity, setBassComplexity
    } = useProjectStore();

    const [isGenerating, setIsGenerating] = React.useState(false);
    const [showControls, setShowControls] = React.useState(false);

    const handleGenerate = async () => {
        if (!analysisReady) return;
        setIsGenerating(true);
        try {
            const { drumPattern: newDrums, bassPattern: newBass } = await recommendAccompaniment(
                quantizedMelody || [],
                chordProgression,
                bpm,
                drumStyle,
                { drumIntensity, drumComplexity, bassIntensity, bassComplexity },
                aiModel,
                aiKeys
            );

            if (newDrums?.length) setDrumPattern(newDrums);
            if (newBass?.length) setBassPattern(newBass);

            // Auto-enable if they were off
            setDrumsEnabled(true);
            setBassEnabled(true);
        } catch (err) {
            setError('Failed to generate accompaniment: ' + err.message);
        } finally {
            setIsGenerating(false);
        }
    };

    if (!analysisReady) return null;

    return (
        <div className="flex flex-col items-center gap-2">
            {/* Pro Controls Layer */}
            {showControls && (
                <div className="flex gap-4 p-4 glass-dark rounded-[24px] border border-white/5 animate-in slide-in-from-bottom-2 fade-in duration-300 shadow-2xl">
                    <div className="flex flex-col items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Drums Matrix</span>
                        <XYPad
                            value={{ x: drumComplexity, y: drumIntensity }}
                            onChange={(val) => {
                                setDrumComplexity(val.x);
                                setDrumIntensity(val.y);
                            }}
                            color="indigo"
                        />
                    </div>
                    <div className="w-px bg-white/5 self-stretch" />
                    <div className="flex flex-col items-center gap-2">
                        <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Bass Matrix</span>
                        <XYPad
                            value={{ x: bassComplexity, y: bassIntensity }}
                            onChange={(val) => {
                                setBassComplexity(val.x);
                                setBassIntensity(val.y);
                            }}
                            color="emerald"
                        />
                    </div>
                </div>
            )}

            <div className={`flex items-center gap-1.5 md:gap-3 px-3 md:px-5 py-2 md:py-2.5 glass-dark rounded-2xl md:rounded-[24px] shadow-2xl animate-in fade-in slide-in-from-bottom-5 duration-700 w-[95%] max-w-fit border border-white/5 ${isFloating ? 'ring-1 ring-white/10' : ''}`}>
                {/* Drum Section */}
                <div className="flex items-center gap-2 md:gap-4 pr-3 md:pr-6 border-r border-white/10">
                    <button
                        onClick={() => setDrumsEnabled(!drumsEnabled)}
                        className={`w-9 h-9 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center transition-all duration-300 ${drumsEnabled
                            ? 'bg-accent text-white shadow-lg shadow-accent/40 scale-105'
                            : 'bg-white/5 text-white/40 hover:bg-white/10'
                            }`}
                    >
                        <CircleDot size={16} />
                    </button>
                    <div className="flex flex-col">
                        <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-white/40 mb-0.5 md:mb-1 hidden xs:block">Drummer</span>
                        <select
                            value={drumStyle}
                            onChange={(e) => setDrumStyle(e.target.value)}
                            className="bg-transparent text-[11px] md:text-sm font-bold text-white outline-none cursor-pointer hover:text-accent transition-colors max-w-[70px] md:max-w-none"
                        >
                            <option value="pop">Aidan (Pop)</option>
                            <option value="rock">Ringo (Classic Rock)</option>
                            <option value="british">Vintage Pop</option>
                            <option value="hiphop">Rose (Hip-Hop)</option>
                            <option value="jazz">Jazz</option>
                            <option value="reggaeton">Reggaeton</option>
                        </select>
                    </div>
                </div>

                {/* AI Generate Button */}
                <div className="flex items-center gap-4 md:gap-6 px-3 md:px-6 border-r border-white/10">
                    <button
                        onClick={handleGenerate}
                        disabled={isGenerating}
                        className={`flex flex-col items-center gap-0.5 group transition-all ${isGenerating ? 'opacity-50' : 'hover:scale-110'}`}
                    >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${isGenerating ? 'bg-accent/20' : 'bg-accent/10 group-hover:bg-accent text-accent group-hover:text-white'}`}>
                            {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Zap size={16} />}
                        </div>
                        <span className="text-[7px] font-black uppercase text-white/40 tracking-tighter">
                            {isGenerating ? '...' : 'Adapt'}
                        </span>
                    </button>
                </div>

                {/* Bass Section */}
                <div className="flex items-center gap-2 md:gap-4 pl-3 md:pl-6">
                    <div className="flex flex-col items-end">
                        <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-white/40 mb-0.5 md:mb-1 hidden xs:block">Bassist</span>
                        <select
                            value={bassStyle}
                            onChange={(e) => setBassStyle(e.target.value)}
                            className="bg-transparent text-[11px] md:text-sm font-bold text-white outline-none cursor-pointer text-right hover:text-accent transition-colors max-w-[70px] md:max-w-none"
                        >
                            <option value="melodic">Beatlesque</option>
                            <option value="fingered">Natural</option>
                            <option value="synth">Sub Synth</option>
                            <option value="picked">Plectrum</option>
                            <option value="slap">Slap</option>
                            <option value="walking">Walking</option>
                        </select>
                    </div>
                    <button
                        onClick={() => setBassEnabled(!bassEnabled)}
                        className={`w-9 h-9 md:w-10 md:h-10 rounded-lg md:rounded-xl flex items-center justify-center transition-all duration-300 ${bassEnabled
                            ? 'bg-success text-white shadow-lg shadow-success/40 scale-105'
                            : 'bg-white/5 text-white/40 hover:bg-white/10'
                            }`}
                    >
                        <Music size={16} />
                    </button>
                </div>

                {/* Advanced Settings */}
                <button
                    onClick={() => setShowControls(!showControls)}
                    className={`ml-2 md:ml-4 w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center transition-all ${showControls ? 'bg-accent text-white' : 'bg-white/5 text-white/20 hover:text-white hover:bg-white/10'}`}
                >
                    <Settings2 size={14} />
                </button>
            </div>
        </div>
    );
}
