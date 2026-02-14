import { useState, useRef, useCallback } from 'react'
import { bfs, dfs, dijkstra, aStar } from '../algorithms/pathfindingAlgos'

const ROWS = 18
const COLS = 28
const START = { r: 2, c: 2 }
const END = { r: ROWS - 3, c: COLS - 3 }

const ALGOS = [
  { id: 'bfs', name: 'BFS' },
  { id: 'dfs', name: 'DFS' },
  { id: 'dijkstra', name: 'Dijkstra' },
  { id: 'astar', name: 'A*' },
]

function PathfindingVisualizer() {
  const [grid, setGrid] = useState(() =>
    Array(ROWS)
      .fill(null)
      .map(() => Array(COLS).fill(0))
  )
  const [start, setStart] = useState(START)
  const [end, setEnd] = useState(END)
  const [visited, setVisited] = useState(new Set())
  const [path, setPath] = useState([])
  const [current, setCurrent] = useState(null)
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState(null)
  const genRef = useRef(null)
  const speedRef = useRef(30)
  const isDrawingRef = useRef(false)
  const drawWallRef = useRef(false)

  const runAlgo = useCallback(
    (algoId) => {
      const algos = { bfs, dfs, dijkstra, astar: aStar }
      const generator = algos[algoId](grid, start, end)
      genRef.current = generator
      setVisited(new Set())
      setPath([])
      setCurrent(null)
      setResult(null)
      setRunning(true)

      const step = () => {
        const { value, done } = genRef.current.next()
        if (done) {
          setRunning(false)
          setResult(value.failed ? 'No path' : 'Path found')
          return
        }
        setVisited(value.visited)
        setPath(value.path || [])
        setCurrent(value.current)
        if (!value.done) setTimeout(step, speedRef.current)
        else setRunning(false)
      }
      step()
    },
    [grid, start, end]
  )

  const toggleWall = (r, c) => {
    if (running) return
    const key = `${r},${c}`
    if ((r === start.r && c === start.c) || (r === end.r && c === end.c)) return
    setGrid((g) => {
      const next = g.map((row) => [...row])
      next[r][c] = next[r][c] ? 0 : 1
      return next
    })
  }

  const handleMouseDown = (r, c) => {
    if (running) return
    if (r === start.r && c === start.c) {
      isDrawingRef.current = 'start'
      return
    }
    if (r === end.r && c === end.c) {
      isDrawingRef.current = 'end'
      return
    }
    drawWallRef.current = true
    toggleWall(r, c)
  }

  const handleMouseEnter = (r, c) => {
    if (!isDrawingRef.current && !drawWallRef.current) return
    if (isDrawingRef.current === 'start') {
      setStart({ r, c })
      return
    }
    if (isDrawingRef.current === 'end') {
      setEnd({ r, c })
      return
    }
    if (drawWallRef.current) toggleWall(r, c)
  }

  const handleMouseUp = () => {
    isDrawingRef.current = false
    drawWallRef.current = false
  }

  const reset = () => {
    setVisited(new Set())
    setPath([])
    setCurrent(null)
    setResult(null)
    setRunning(false)
  }

  const clearBoard = () => {
    reset()
    setGrid(Array(ROWS).fill(null).map(() => Array(COLS).fill(0)))
    setStart(START)
    setEnd(END)
  }

  const cellSize = Math.max(14, Math.min(24, Math.floor(700 / COLS)))

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-800/50 p-6">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {ALGOS.map((a) => (
          <button
            key={a.id}
            onClick={() => runAlgo(a.id)}
            disabled={running}
            className="rounded-lg bg-slate-600 px-3 py-1.5 text-sm font-medium hover:bg-slate-500 disabled:opacity-50"
          >
            {a.name}
          </button>
        ))}
        <button
          onClick={reset}
          disabled={running}
          className="rounded-lg bg-amber-600/80 px-3 py-1.5 text-sm font-medium hover:bg-amber-500/80 disabled:opacity-50"
        >
          Reset
        </button>
        <button
          onClick={clearBoard}
          disabled={running}
          className="rounded-lg bg-slate-600 px-3 py-1.5 text-sm font-medium hover:bg-slate-500 disabled:opacity-50"
        >
          Clear walls
        </button>
        <label className="ml-auto flex items-center gap-2 text-sm text-slate-400">
          Speed:
          <input
            type="range"
            min={5}
            max={80}
            defaultValue={30}
            onChange={(e) => { speedRef.current = Number(e.target.value) }}
            className="w-24"
          />
        </label>
      </div>
      <p className="mb-2 text-xs text-slate-400">
        Drag from start (green) or end (red) to move. Click to add/remove walls.
      </p>

      <div
        className="inline-flex flex-col rounded-lg border border-slate-600 bg-slate-900/80"
        onMouseLeave={handleMouseUp}
        onMouseUp={handleMouseUp}
      >
        {grid.map((row, r) => (
          <div key={r} className="flex">
            {row.map((_, c) => {
              const isStart = r === start.r && c === start.c
              const isEnd = r === end.r && c === end.c
              const isWall = grid[r][c] === 1
              const key = `${r},${c}`
              const isVisited = visited.has(key)
              const isPath = path.some((p) => p.r === r && p.c === c)
              const isCurrent = current && current.r === r && current.c === c
              let bg = 'bg-slate-800'
              if (isStart) bg = 'bg-green-500'
              else if (isEnd) bg = 'bg-red-500'
              else if (isWall) bg = 'bg-slate-600'
              else if (isPath) bg = 'bg-yellow-400'
              else if (isCurrent) bg = 'bg-cyan-400'
              else if (isVisited) bg = 'bg-cyan-900/50'
              return (
                <div
                  key={c}
                  className={`viz-step border border-slate-700 ${bg}`}
                  style={{ width: cellSize, height: cellSize }}
                  onMouseDown={() => handleMouseDown(r, c)}
                  onMouseEnter={() => handleMouseEnter(r, c)}
                />
              )
            })}
          </div>
        ))}
      </div>

      {result && (
        <p className={`mt-4 text-center text-sm ${result === 'Path found' ? 'text-green-400' : 'text-amber-400'}`}>
          {result}
        </p>
      )}
    </div>
  )
}

export default PathfindingVisualizer
