import React, { useRef, useEffect, useState } from 'react';

export default function XYPad({ value, onChange, labelX = "Complexity", labelY = "Intensity", color = "indigo" }) {
    const padRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    // value is { x: 0..1, y: 0..1 }
    const { x, y } = value;

    const handlePointerMove = (e) => {
        if (!isDragging || !padRef.current) return;
        const rect = padRef.current.getBoundingClientRect();
        const newX = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        const newY = Math.min(Math.max(1 - (e.clientY - rect.top) / rect.height, 0), 1);
        onChange({ x: newX, y: newY });
    };

    const handlePointerDown = (e) => {
        setIsDragging(true);
        const rect = padRef.current.getBoundingClientRect();
        const newX = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        const newY = Math.min(Math.max(1 - (e.clientY - rect.top) / rect.height, 0), 1);
        onChange({ x: newX, y: newY });
    };

    useEffect(() => {
        if (isDragging) {
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', () => setIsDragging(false));
        }
        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', () => setIsDragging(false));
        };
    }, [isDragging]);

    const colorMap = {
        indigo: "from-indigo-500/20 to-indigo-600/40 border-indigo-500/30 shadow-indigo-500/20",
        emerald: "from-emerald-500/20 to-emerald-600/40 border-emerald-500/30 shadow-emerald-500/20",
        sky: "from-sky-500/20 to-sky-600/40 border-sky-500/30 shadow-sky-500/20",
    };

    const dotColorMap = {
        indigo: "bg-indigo-400 shadow-indigo-400/50",
        emerald: "bg-emerald-400 shadow-emerald-400/50",
        sky: "bg-sky-400 shadow-sky-400/50",
    };

    return (
        <div className="flex flex-col gap-1.5">
            <div
                ref={padRef}
                onPointerDown={handlePointerDown}
                className={`relative w-32 h-32 md:w-36 md:h-36 rounded-2xl bg-gradient-to-br ${colorMap[color] || colorMap.indigo} border backdrop-blur-md cursor-crosshair shadow-2xl overflow-hidden group touch-none`}
            >
                {/* Grid Lines */}
                <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                    <div className="w-px h-full bg-white" />
                    <div className="h-px w-full bg-white absolute" />
                </div>

                {/* Labels Inside */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 text-[7px] font-black uppercase tracking-widest text-white/20 select-none group-hover:text-white/40 transition-colors">
                    Simple ← {labelX} → Complex
                </div>
                <div className="absolute top-1/2 left-2 -translate-y-1/2 -rotate-90 origin-left text-[7px] font-black uppercase tracking-widest text-white/20 select-none group-hover:text-white/40 transition-colors whitespace-nowrap">
                    Soft ← {labelY} → Loud
                </div>

                {/* The Handle */}
                <div
                    className={`absolute w-4 h-4 -ml-2 -mb-2 rounded-full transition-shadow duration-300 ${dotColorMap[color] || dotColorMap.indigo} shadow-[0_0_15px] border-2 border-white ring-4 ring-white/10`}
                    style={{
                        left: `${x * 100}%`,
                        bottom: `${y * 100}%`
                    }}
                >
                    <div className="absolute inset-x-0 -bottom-5 text-center text-[8px] font-bold text-white/60">
                        {Math.round(x * 100)},{Math.round(y * 100)}
                    </div>
                </div>
            </div>
        </div>
    );
}
