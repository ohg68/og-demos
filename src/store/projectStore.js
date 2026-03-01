import { create } from 'zustand'
import { createAuthSlice } from './slices/authSlice'
import { createProjectSlice } from './slices/projectSlice'
import { createTransportSlice } from './slices/transportSlice'
import { createTrackSlice } from './slices/trackSlice'
import { createInstrumentSlice } from './slices/instrumentSlice'
import { createAiSlice } from './slices/aiSlice'
import { createUiSlice } from './slices/uiSlice'
import { subscribeWithSelector } from 'zustand/middleware'
import { temporal } from 'zundo'
import { metronome } from '../services/metronomeService'

export const useProjectStore = create(
  subscribeWithSelector(
    temporal(
      (set, get) => ({
        ...createAuthSlice(set, get),
        ...createProjectSlice(set, get),
        ...createTransportSlice(set, get),
        ...createTrackSlice(set, get),
        ...createInstrumentSlice(set, get),
        ...createAiSlice(set, get),
        ...createUiSlice(set, get),
      }),
      {
        // Exclude ephemeral playback and UI state from history
        partialize: (state) => {
          const {
            isPlaying, currentTime, isRecording,
            isLoading, loadingMessage, error,
            showInstrumentCatalog, showExportModal, showProjectBrowser, showHumRecorder,
            activePanel, editingMidiTrackId,
            ...rest
          } = state
          return rest
        },
        limit: 50, // Keep last 50 actions
      }
    )
  )
)

// Synchronize Metronome with Store changes
useProjectStore.subscribe(
  (state) => [state.metronomeEnabled, state.isPlaying, state.metronomeVolume],
  ([enabled, isPlaying, volume]) => {
    if (enabled && isPlaying) {
      metronome.start()
    } else {
      metronome.stop()
    }
    metronome.setVolume(volume)
  }
)
