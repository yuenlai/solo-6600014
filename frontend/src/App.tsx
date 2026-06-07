import WaveformDisplay from './components/WaveformDisplay'
import Keyboard from './components/Keyboard'
import ControlPanel from './components/ControlPanel'

export default function App() {
  return (
    <div className="flex flex-col w-full h-full">
      <div className="flex flex-1 min-h-0">
        <div className="flex-1 flex flex-col">
          <WaveformDisplay />
          <Keyboard />
        </div>
        <ControlPanel />
      </div>
    </div>
  )
}
