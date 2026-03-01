import React from 'react';
import BottomTransport from './BottomTransport';
import SmartAccompaniment from '../tools/SmartAccompaniment';
import ChordRibbon from '../tools/ChordRibbon';

export default function FloatingDashboard() {
    return (
        <div className="fixed bottom-2 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 md:gap-1.5 z-50 w-full max-w-[98vw] pointer-events-none px-2">
            <div className="pointer-events-auto w-full flex justify-center">
                <SmartAccompaniment isFloating={true} />
            </div>
            <div className="pointer-events-auto w-full flex justify-center">
                <ChordRibbon />
            </div>
            <div className="pointer-events-auto w-full flex justify-center">
                <BottomTransport />
            </div>
        </div>
    );
}
