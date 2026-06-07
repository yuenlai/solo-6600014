import { useRef, useEffect } from 'react'
import { getWaveformData, getSpectrumData } from '../audio/engine'

export default function WaveformDisplay() {
  const waveRef = useRef<HTMLCanvasElement>(null)
  const specRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let animId = 0
    function draw() {
      const waveData = getWaveformData()
      const specData = getSpectrumData()

      // Draw waveform
      const wc = waveRef.current
      if (wc && waveData.length > 0) {
        const ctx = wc.getContext('2d')!
        const w = wc.width, h = wc.height
        ctx.fillStyle = '#030712'
        ctx.fillRect(0, 0, w, h)
        ctx.strokeStyle = '#22d3ee'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        const step = Math.ceil(waveData.length / w)
        for (let i = 0; i < w; i++) {
          const v = waveData[i * step] || 0
          const y = (1 - v) * h / 2
          i === 0 ? ctx.moveTo(i, y) : ctx.lineTo(i, y)
        }
        ctx.stroke()
        // Grid
        ctx.strokeStyle = '#1f2937'
        ctx.lineWidth = 0.5
        for (let i = 0; i < 5; i++) {
          const y = (h / 5) * i
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
        }
      }

      // Draw spectrum
      const sc = specRef.current
      if (sc && specData.length > 0) {
        const ctx = sc.getContext('2d')!
        const w = sc.width, h = sc.height
        ctx.fillStyle = '#030712'
        ctx.fillRect(0, 0, w, h)
        const barCount = 64
        const barWidth = w / barCount
        for (let i = 0; i < barCount; i++) {
          const v = specData[i * 4] / 255
          const barH = v * h
          const hue = (i / barCount) * 280
          ctx.fillStyle = `hsl(${hue}, 80%, 60%)`
          ctx.fillRect(i * barWidth, h - barH, barWidth - 1, barH)
        }
      }

      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(animId)
  }, [])

  return (
    <div className="flex gap-2 p-3 flex-1 min-h-0">
      <div className="flex-1 flex flex-col bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
        <div className="text-xs text-gray-400 px-2 py-1">波形</div>
        <canvas ref={waveRef} width={600} height={120} className="w-full flex-1" />
      </div>
      <div className="flex-1 flex flex-col bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
        <div className="text-xs text-gray-400 px-2 py-1">频谱</div>
        <canvas ref={specRef} width={600} height={120} className="w-full flex-1" />
      </div>
    </div>
  )
}
