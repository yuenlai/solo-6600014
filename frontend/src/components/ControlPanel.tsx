import { useSynthStore } from '../store/synth'
import type { WaveType } from '../types'

const WAVES: { value: WaveType; icon: string }[] = [
  { value: 'sine', icon: '∿' },
  { value: 'square', icon: '⊓' },
  { value: 'sawtooth', icon: '⫽' },
  { value: 'triangle', icon: '△' },
]

export default function ControlPanel() {
  const store = useSynthStore()

  return (
    <div className="w-72 bg-gray-900 border-l border-gray-700 p-4 overflow-y-auto flex flex-col gap-3">
      <h2 className="text-lg font-bold">🎹 模块化合成器</h2>

      {/* Presets */}
      <div>
        <label className="text-xs text-gray-400 block mb-1">音色预设</label>
        <div className="flex flex-wrap gap-2">
          {store.presets.map(p => (
            <button key={p.id} onClick={() => store.applyPreset(p)}
              className="px-3 py-1 bg-purple-700 hover:bg-purple-600 rounded-full text-xs">
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Oscillators */}
      {store.oscs.map((osc, idx) => (
        <div key={osc.id} className="bg-gray-800 rounded p-2">
          <div className="text-xs font-bold text-gray-300 mb-1">振荡器 {idx + 1}</div>
          <div className="flex gap-1 mb-2">
            {WAVES.map(w => (
              <button key={w.value} onClick={() => store.setOscWave(idx, w.value)}
                className={`flex-1 py-1 rounded text-xs ${osc.wave===w.value?'bg-cyan-600':'bg-gray-700 hover:bg-gray-600'}`}>
                {w.icon}
              </button>
            ))}
          </div>
          <div>
            <label className="text-[10px] text-gray-500">增益: {osc.gain.toFixed(2)}</label>
            <input type="range" min={0} max={1} step={0.05} value={osc.gain}
              onChange={e => store.setOscParam(idx, 'gain', Number(e.target.value))} className="w-full accent-cyan-500 h-1" />
          </div>
          <div>
            <label className="text-[10px] text-gray-500">失谐: {osc.detune}</label>
            <input type="range" min={-100} max={100} step={1} value={osc.detune}
              onChange={e => store.setOscParam(idx, 'detune', Number(e.target.value))} className="w-full accent-yellow-500 h-1" />
          </div>
        </div>
      ))}

      {/* Filter */}
      <div className="bg-gray-800 rounded p-2">
        <div className="text-xs font-bold text-gray-300 mb-1">滤波器</div>
        <div>
          <label className="text-[10px] text-gray-500">截止: {store.filter.cutoff} Hz</label>
          <input type="range" min={20} max={20000} step={10} value={store.filter.cutoff}
            onChange={e => store.setFilter('cutoff', Number(e.target.value))} className="w-full accent-green-500 h-1" />
        </div>
        <div>
          <label className="text-[10px] text-gray-500">共振: {store.filter.resonance.toFixed(1)}</label>
          <input type="range" min={0} max={30} step={0.5} value={store.filter.resonance}
            onChange={e => store.setFilter('resonance', Number(e.target.value))} className="w-full accent-orange-500 h-1" />
        </div>
      </div>

      {/* Envelope */}
      <div className="bg-gray-800 rounded p-2">
        <div className="text-xs font-bold text-gray-300 mb-1">包络 (ADSR)</div>
        {(['attack','decay','sustain','release'] as const).map(key => (
          <div key={key}>
            <label className="text-[10px] text-gray-500">{key}: {store.envelope[key].toFixed(3)}</label>
            <input type="range" min={key==='sustain'?0:0.001} max={key==='release'?3:2} step={0.01}
              value={store.envelope[key]}
              onChange={e => store.setEnvelope(key, Number(e.target.value))} className="w-full accent-pink-500 h-1" />
          </div>
        ))}
      </div>

      {/* Delay */}
      <div className="bg-gray-800 rounded p-2">
        <div className="text-xs font-bold text-gray-300 mb-1">延迟效果</div>
        <div>
          <label className="text-[10px] text-gray-500">时间: {store.delay.time.toFixed(2)}s</label>
          <input type="range" min={0} max={1} step={0.01} value={store.delay.time}
            onChange={e => store.setDelay('time', Number(e.target.value))} className="w-full accent-blue-500 h-1" />
        </div>
        <div>
          <label className="text-[10px] text-gray-500">反馈: {store.delay.feedback.toFixed(2)}</label>
          <input type="range" min={0} max={0.9} step={0.01} value={store.delay.feedback}
            onChange={e => store.setDelay('feedback', Number(e.target.value))} className="w-full accent-violet-500 h-1" />
        </div>
        <div>
          <label className="text-[10px] text-gray-500">混合: {store.delay.mix.toFixed(2)}</label>
          <input type="range" min={0} max={1} step={0.01} value={store.delay.mix}
            onChange={e => store.setDelay('mix', Number(e.target.value))} className="w-full accent-rose-500 h-1" />
        </div>
      </div>
    </div>
  )
}
