import { useProjectStore } from '../../store/projectStore'
import BaseRecorder from '../recorder/BaseRecorder'
import DrumSequencer from '../drums/DrumSequencer'
import BassPanel from '../bass/BassPanel'
import TrackMixer from '../mixer/TrackMixer'
import Timeline from '../timeline/Timeline'
import NotesPanel from './NotesPanel'
import GuitarTuner from '../tools/GuitarTuner'
import VisualMetronome from '../tools/VisualMetronome'

const panelMap = {
  recorder: BaseRecorder,
  drums: DrumSequencer,
  bass: BassPanel,
  mixer: TrackMixer,
  timeline: Timeline,
  notes: NotesPanel,
  tuner: GuitarTuner,
  metronome: VisualMetronome,
}

export default function MainArea() {
  const { activePanel } = useProjectStore()
  const Panel = panelMap[activePanel] || BaseRecorder

  return (
    <div className="flex-1 min-w-0 overflow-auto p-4">
      <Panel />
    </div>
  )
}
