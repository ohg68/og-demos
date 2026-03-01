import React, { useState } from 'react';
import { useProjectStore } from '../../store/projectStore';
import { Edit2, Check, X } from 'lucide-react';

export default function ChordRibbon() {
    const { chordProgression, setChordProgression } = useProjectStore();
    const [editingIndex, setEditingIndex] = useState(null);
    const [editValue, setEditValue] = useState('');

    if (!chordProgression || chordProgression.length === 0) return null;

    const handleSave = (index) => {
        const newChords = [...chordProgression];
        newChords[index] = { ...newChords[index], chord: editValue };
        setChordProgression(newChords);
        setEditingIndex(null);
    };

    return (
        <div className="w-full flex justify-center overflow-x-auto no-scrollbar pointer-events-auto px-4">
            <div className="flex gap-1 p-1 glass-dark rounded-lg md:rounded-xl border border-white/10 shadow-2xl backdrop-blur-xl shrink-0">
                {chordProgression.map((c, i) => (
                    <div
                        key={i}
                        onClick={() => {
                            if (editingIndex === null) {
                                setEditingIndex(i);
                                setEditValue(c.chord);
                            }
                        }}
                        className={`flex flex-col items-center min-w-[42px] md:min-w-[50px] px-1.5 py-1 rounded-md transition-all duration-200 cursor-pointer ${editingIndex === i
                                ? 'bg-accent/20 border-accent/30 ring-1 ring-accent'
                                : 'bg-white/5 border-white/5 hover:bg-white/10'
                            }`}
                    >
                        {editingIndex === i ? (
                            <div className="flex flex-col items-center gap-1">
                                <input
                                    autoFocus
                                    className="bg-white/10 text-white font-black text-xs w-full text-center outline-none rounded border border-white/20"
                                    value={editValue}
                                    onChange={(e) => setEditValue(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSave(i);
                                        if (e.key === 'Escape') setEditingIndex(null);
                                    }}
                                />
                                <div className="flex gap-1">
                                    <button onClick={(e) => { e.stopPropagation(); handleSave(i); }} className="p-0.5 bg-success/20 text-success rounded">
                                        <Check size={10} />
                                    </button>
                                    <button onClick={(e) => { e.stopPropagation(); setEditingIndex(null); }} className="p-0.5 bg-recording/20 text-recording rounded">
                                        <X size={10} />
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <span className="text-sm md:text-base font-black font-display text-white/90 leading-tight">{c.chord}</span>
                                <span className="text-[7px] md:text-[8px] font-black text-white/20 uppercase tracking-tighter">B{c.measure}</span>
                            </>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
