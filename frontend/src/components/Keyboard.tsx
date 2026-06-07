import { useCallback } from 'react'
import { useSynthStore } from '../store/synth'
import { KEYBOARD_NOTES } from '../types'

const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
const BLACK_KEYS = new Set([1, 3, 6, 8, 10])

export default function Keyboard() {
  const pressNote = useSynthStore(s => s.pressNote)
  const releaseNote = useSynthStore(s => s.releaseNote)
  const activeNotes = useSynthStore(s => s.activeNotes)

  const handleDown = useCallback((note: number) => { pressNote(note) }, [pressNote])
  const handleUp = useCallback((note: number) => { releaseNote(note) }, [releaseNote])

  return (
    <div className="px-3 pb-3">
      <div className="bg-gray-900 rounded-lg border border-gray-700 p-2">
        <div className="text-xs text-gray-400 mb-1">键盘 (C4-C6) | 点击或按键 A-K 弹奏</div>
        <div className="relative h-24 flex">
          {KEYBOARD_NOTES.map((note, i) => {
            const name = NOTE_NAMES[note % 12]
            const isBlack = BLACK_KEYS.has(note % 12)
            const isActive = activeNotes.includes(note)
            if (isBlack) {
              return (
                <button key={note}
                  onMouseDown={() => handleDown(note)} onMouseUp={() => handleUp(note)}
                  onMouseLeave={() => handleUp(note)}
                  className={`absolute w-6 h-14 rounded-b z-10 text-[8px] text-white ${isActive ? 'bg-blue-500' : 'bg-gray-800 hover:bg-gray-700'}`}
                  style={{ left: `${(i - 0.3) * (100/25)}%` }}
                >
                  {name}
                </button>
              )
            }
            return (
              <button key={note}
                onMouseDown={() => handleDown(note)} onMouseUp={() => handleUp(note)}
                onMouseLeave={() => handleUp(note)}
                className={`flex-1 h-full rounded-b border border-gray-600 text-[8px] ${isActive ? 'bg-blue-300 text-black' : 'bg-white text-gray-600 hover:bg-blue-100'}`}
              >
                {name}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
