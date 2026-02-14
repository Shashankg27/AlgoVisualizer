import { useState, useRef, useCallback } from 'react'
import { linearSearch, binarySearch } from '../algorithms/searchAlgos'

const ALGOS = [
  { id: 'linear', name: 'Linear Search' },
  { id: 'binary', name: 'Binary Search' },
]

function SearchVisualizer() {
  const [array, setArray] = useState(() => Array.from({ length: 15 }, (_, i) => Math.floor(Math.random() * 30) + 1))
  const [target, setTarget] = useState(10)
  const [algo, setAlgo] = useState('linear')
  const [state, setState] = useState({ checking: null, left: null, right: null, mid: null, found: null, done: false })
  const [running, setRunning] = useState(false)
  const genRef = useRef(null)
  const speedRef = useRef(200)

  const runSearch = useCallback(() => {
    const sorted = [...array].sort((a, b) => a - b)
    const arr = algo === 'binary' ? sorted : array
    const generator = algo === 'binary' ? binarySearch(arr, target) : linearSearch(arr, target)
    genRef.current = generator
    setState({ checking: null, left: null, right: null, mid: null, found: null, done: false })
    setRunning(true)

    const step = () => {
      const { value, done } = genRef.current.next()
      if (done) {
        setRunning(false)
        return
      }
      if (value.type === 'check') {
        setState({
          checking: value.index,
          left: value.left,
          right: value.right,
          mid: value.mid,
          found: null,
          done: false,
        })
        setTimeout(step, speedRef.current)
      } else {
        setState((s) => ({ ...s, found: value.found, checking: value.index, done: true }))
        setRunning(false)
      }
    }
    step()
  }, [array, algo, target])

  const reset = () => {
    setState({ checking: null, left: null, right: null, mid: null, found: null, done: false })
    setRunning(false)
  }

  const randomize = () => {
    reset()
    setArray(Array.from({ length: 15 }, () => Math.floor(Math.random() * 30) + 1))
  }

  const displayArray = algo === 'binary' ? [...array].sort((a, b) => a - b) : array

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-6">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select
          value={algo}
          onChange={(e) => { setAlgo(e.target.value); reset() }}
          className="rounded-lg border border-slate-600 bg-slate-700/80 px-3 py-2 text-sm text-white"
        >
          {ALGOS.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          Target:
          <input
            type="number"
            min={1}
            max={50}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="w-16 rounded border border-slate-600 bg-slate-700/80 px-2 py-1 text-center text-white"
          />
        </label>
        <div className="flex gap-2">
          <button
            onClick={runSearch}
            disabled={running}
            className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50"
          >
            {running ? 'Running…' : 'Run'}
          </button>
          <button
            onClick={randomize}
            disabled={running}
            className="rounded-lg bg-slate-600 px-4 py-2 text-sm font-medium hover:bg-slate-500 disabled:opacity-50"
          >
            Randomize
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-400">
          Speed (ms):
          <input
            type="range"
            min={50}
            max={500}
            step={50}
            defaultValue={200}
            onChange={(e) => { speedRef.current = Number(e.target.value) }}
            className="w-24"
          />
        </label>
      </div>

      <p className="mb-2 text-xs text-slate-400">
        {algo === 'binary' ? 'Array is sorted for Binary Search.' : 'Search from left to right.'}
      </p>

      <div className="flex flex-wrap items-end justify-center gap-1">
        {displayArray.map((val, i) => {
          const isCheck = state.checking === i
          const isLeft = state.left === i
          const isRight = state.right === i
          const isMid = state.mid === i
          const isFound = state.done && state.found && state.checking === i
          return (
            <div
              key={`${i}-${val}`}
              className={`viz-step flex h-12 w-10 flex-col items-center justify-end rounded-t border-2 transition-colors ${
                isFound
                  ? 'border-green-400 bg-green-500/30'
                  : isCheck || isMid
                    ? 'border-cyan-400 bg-cyan-500/30'
                    : isLeft
                      ? 'border-amber-400 bg-amber-500/20'
                      : isRight
                        ? 'border-orange-400 bg-orange-500/20'
                        : 'border-slate-600 bg-slate-700/80'
              }`}
              style={{ minHeight: 48 }}
            >
              <span className="mb-1 text-xs font-medium text-slate-200">{val}</span>
              {(isLeft || isRight || isMid) && (
                <span className="text-[10px] text-slate-400">
                  {isLeft ? 'L' : isRight ? 'R' : 'M'}
                </span>
              )}
            </div>
          )
        })}
      </div>

      {state.done && (
        <p className="mt-4 text-center text-sm">
          {state.found ? (
            <span className="text-green-400">Found at index {state.checking}</span>
          ) : (
            <span className="text-amber-400">Not found</span>
          )}
        </p>
      )}
    </div>
  )
}

export default SearchVisualizer
