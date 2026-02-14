import { useState, useRef, useCallback } from 'react'
import { bubbleSort, selectionSort, insertionSort, mergeSort, quickSort } from '../algorithms/sortAlgos'

const ALGOS = [
  { id: 'bubble', name: 'Bubble Sort' },
  { id: 'selection', name: 'Selection Sort' },
  { id: 'insertion', name: 'Insertion Sort' },
  { id: 'merge', name: 'Merge Sort' },
  { id: 'quick', name: 'Quick Sort' },
]

function SortVisualizer() {
  const [array, setArray] = useState(() => Array.from({ length: 20 }, (_, i) => Math.floor(Math.random() * 80) + 10))
  const [displayArray, setDisplayArray] = useState(array)
  const [highlight, setHighlight] = useState({ i: null, j: null, done: false })
  const [running, setRunning] = useState(false)
  const genRef = useRef(null)
  const speedRef = useRef(120)

  const runSort = useCallback((algoId) => {
    const algos = { bubble: bubbleSort, selection: selectionSort, insertion: insertionSort, merge: mergeSort, quick: quickSort }
    const generator = algos[algoId](array)
    genRef.current = generator
    setHighlight({ i: null, j: null, done: false })
    setRunning(true)

    const step = () => {
      const { value, done } = genRef.current.next()
      if (done) {
        setRunning(false)
        return
      }
      if (value.array) setDisplayArray(value.array)
      setHighlight({
        i: value.i,
        j: value.j,
        pivotIndex: value.pivotIndex,
        left: value.left,
        right: value.right,
        mid: value.mid,
        done: !!value.done,
      })
      if (!value.done) setTimeout(step, speedRef.current)
      else setRunning(false)
    }
    step()
  }, [array])

  const reset = () => {
    setHighlight({ i: null, j: null, done: false })
    setDisplayArray(array)
    setRunning(false)
  }

  const randomize = () => {
    reset()
    const newArr = Array.from({ length: 20 }, () => Math.floor(Math.random() * 80) + 10)
    setArray(newArr)
    setDisplayArray(newArr)
  }

  const maxVal = Math.max(...displayArray, 1)

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {ALGOS.map((a) => (
          <button
            key={a.id}
            onClick={() => runSort(a.id)}
            disabled={running}
            className="rounded-lg bg-slate-600 px-3 py-1.5 text-sm font-medium hover:bg-slate-500 disabled:opacity-50"
          >
            {a.name}
          </button>
        ))}
        <button
          onClick={randomize}
          disabled={running}
          className="ml-2 rounded-lg bg-cyan-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50"
        >
          Randomize
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-400">
          Speed:
          <input
            type="range"
            min={30}
            max={300}
            step={30}
            defaultValue={120}
            onChange={(e) => { speedRef.current = Number(e.target.value) }}
            className="w-24"
          />
        </label>
      </div>

      <div className="flex items-end justify-center gap-0.5 rounded-lg bg-slate-900/50 p-4">
        {displayArray.map((val, i) => {
          const isI = highlight.i === i
          const isJ = highlight.j === i
          const isPivot = highlight.pivotIndex === i
          const inRange = highlight.left != null && i >= highlight.left && i <= highlight.right
          const isMid = highlight.mid === i
          const done = highlight.done
          return (
            <div
              key={`${i}-${val}`}
              className="viz-step flex flex-col items-center"
              style={{ width: Math.max(14, 400 / displayArray.length) }}
            >
              <div
                className="w-full min-w-[8px] rounded-t transition-all"
                style={{
                  height: `${(val / maxVal) * 180}px`,
                  backgroundColor: done
                    ? 'rgb(34 197 94 / 0.6)'
                    : isPivot
                      ? '#f59e0b'
                      : isI || isJ
                        ? '#22d3ee'
                        : inRange
                          ? 'rgb(148 163 184 / 0.5)'
                          : 'rgb(71 85 105)',
                }}
              />
              {isMid && <span className="text-[10px] text-amber-400">m</span>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default SortVisualizer
