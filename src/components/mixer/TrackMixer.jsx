import { useProjectStore } from '../../store/projectStore'
import TrackChannel from './TrackChannel'

export default function TrackMixer() {
  const { tracks } = useProjectStore()

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold mb-1">Mixer</h2>
        <p className="text-sm text-white/40">Adjust volume, pan, mute, and solo for each track</p>
      </div>

      {tracks.length === 0 ? (
        <div className="panel p-8 text-center text-white/40">
          <p>No tracks yet. Record or generate some audio first.</p>
        </div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-4">
          {tracks.map((track) => (
            <TrackChannel key={track.id} track={track} />
          ))}
        </div>
      )}
    </div>
  )
}
