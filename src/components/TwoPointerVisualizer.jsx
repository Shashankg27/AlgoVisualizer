import { useState, useRef, useCallback } from 'react'
import { twoSumSorted, removeDuplicates, containerWithMostWater, isPalindrome } from '../algorithms/twoPointerAlgos'

const ALGOS = [
  { id: 'twoSum', name: 'Two Sum (sorted)', needsTarget: true },
  { id: 'removeDup', name: 'Remove Duplicates' },
  { id: 'container', name: 'Container With Most Water' },
  { id: 'palindrome', name: 'Is Palindrome' },
]

function TwoPointerVisualizer() {
  const [algo, setAlgo] = useState('twoSum')
  const [array, setArray] = useState([1, 3, 4, 5, 7, 9, 11])
  const [target, setTarget] = useState(12)
  const [palindromeStr, setPalindromeStr] = useState('racecar')
  const [state, setState] = useState(null)
  const [running, setRunning] = useState(false)
  const genRef = useRef(null)
  const speedRef = useRef(400)

  const runAlgo = useCallback(() => {
    setState(null)
    setRunning(true)
    let generator
    if (algo === 'twoSum') {
      generator = twoSumSorted(array, target)
    } else if (algo === 'removeDup') {
      const sorted = [...array].sort((a, b) => a - b)
      generator = removeDuplicates(sorted)
    } else if (algo === 'container') {
      generator = containerWithMostWater(array)
    } else {
      generator = isPalindrome(palindromeStr)
    }
    genRef.current = generator

    const step = () => {
      const { value, done } = genRef.current.next()
      if (done) {
        setRunning(false)
        return
      }
      setState(value)
      if (!value.done) setTimeout(step, speedRef.current)
      else setRunning(false)
    }
    step()
  }, [algo, array, target, palindromeStr])

  const reset = () => {
    setState(null)
    setRunning(false)
  }

  const displayArray = state?.array ?? (algo === 'removeDup' ? [...array].sort((a, b) => a - b) : array)
  const left = state?.left ?? null
  const right = state?.right ?? null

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
        {ALGOS.find((a) => a.id === algo)?.needsTarget && (
          <label className="flex items-center gap-2 text-sm">
            Target:
            <input
              type="number"
              value={target}
              onChange={(e) => setTarget(Number(e.target.value))}
              className="w-20 rounded border border-slate-600 bg-slate-700/80 px-2 py-1 text-center text-white"
            />
          </label>
        )}
        {algo === 'palindrome' && (
          <input
            type="text"
            value={palindromeStr}
            onChange={(e) => setPalindromeStr(e.target.value)}
            className="rounded border border-slate-600 bg-slate-700/80 px-3 py-1.5 text-white"
            placeholder="String"
          />
        )}
        {algo !== 'palindrome' && (
          <input
            type="text"
            value={array.join(', ')}
            onChange={(e) => {
              const parsed = e.target.value.split(/[\s,]+/).filter(Boolean).map(Number)
              if (parsed.every((n) => !isNaN(n))) setArray(parsed)
            }}
            className="min-w-[180px] rounded border border-slate-600 bg-slate-700/80 px-3 py-1.5 text-white"
            placeholder="e.g. 1, 3, 4, 5"
          />
        )}
        <button
          onClick={runAlgo}
          disabled={running}
          className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white hover:bg-cyan-500 disabled:opacity-50"
        >
          {running ? 'Running…' : 'Run'}
        </button>
        <label className="flex items-center gap-2 text-sm text-slate-400">
          Speed:
          <input
            type="range"
            min={100}
            max={800}
            step={100}
            defaultValue={400}
            onChange={(e) => { speedRef.current = Number(e.target.value) }}
            className="w-24"
          />
        </label>
      </div>

      {algo === 'palindrome' ? (
        <div className="flex justify-center gap-1 py-4">
          {palindromeStr.split('').map((char, i) => (
            <div
              key={i}
              className={`viz-step flex h-12 w-10 items-center justify-center rounded border-2 text-lg font-medium ${
                state && (state.left === i || state.right === i)
                  ? state.match
                    ? 'border-green-400 bg-green-500/20'
                    : 'border-red-400 bg-red-500/20'
                  : 'border-slate-600 bg-slate-700/80'
              }`}
            >
              {char}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-end justify-center gap-1 py-4">
          {displayArray.map((val, i) => {
            const isLeft = left === i
            const isRight = right === i
            const isBest = (algo === 'container' && (i === state?.bestLeft || i === state?.bestRight))
            return (
              <div
                key={`${i}-${val}`}
                className={`viz-step flex flex-col items-center rounded-t border-2 ${
                  isBest && state?.done
                    ? 'border-green-400 bg-green-500/30'
                    : isLeft
                      ? 'border-amber-400 bg-amber-500/20'
                      : isRight
                        ? 'border-orange-400 bg-orange-500/20'
                        : 'border-slate-600 bg-slate-700/80'
                }`}
                style={{ minHeight: 52, minWidth: 40 }}
              >
                <span className="mt-1 font-medium">{val}</span>
                {isLeft && <span className="text-[10px] text-amber-400">L</span>}
                {isRight && <span className="text-[10px] text-orange-400">R</span>}
              </div>
            )
          })}
        </div>
      )}

      {state?.done !== undefined && state.done && (
        <p className="mt-4 text-center text-sm">
          {algo === 'twoSum' && (
            state.found
              ? <span className="text-green-400">Found: indices {state.left} and {state.right}</span>
              : <span className="text-amber-400">No pair sums to {target}</span>
          )}
          {algo === 'removeDup' && (
            <span className="text-green-400">Unique length: {state.array?.length ?? 0}</span>
          )}
          {algo === 'container' && (
            <span className="text-green-400">Max area: {state.best ?? 0}</span>
          )}
          {algo === 'palindrome' && (
            state.result
              ? <span className="text-green-400">Palindrome</span>
              : <span className="text-amber-400">Not a palindrome</span>
          )}
        </p>
      )}
    </div>
  )
}

export default TwoPointerVisualizer
