import { useState, useRef, useCallback } from 'react'
import './App.css'

const THEMES = [
  { id:'dark',   label:'Dark',   cls:'pill-dark'   },
  { id:'neon',   label:'Neon',   cls:'pill-neon'   },
  { id:'forest', label:'Forest', cls:'pill-forest' },
  { id:'amber',  label:'Amber',  cls:'pill-amber'  },
]

export default function App() {
  const [count,      setCount]      = useState(0)
  const [popState,   setPopState]   = useState(null)   // 'pop-up' | 'pop-down' | null
  const [rings,      setRings]      = useState([])     // [{id, dir}]
  const [ticks,      setTicks]      = useState([])     // [{id, dir}]
  const [history,    setHistory]    = useState([])     // 'up'|'down'
  const [theme,      setTheme]      = useState('dark')
  const [cardAnim,   setCardAnim]   = useState(null)   // 'card-animate'|'card-shake'
  const [resetSpin,  setResetSpin]  = useState(false)

  const ridRef  = useRef(0)
  const maxRef  = useRef(0)
  const minRef  = useRef(0)

  /* ── Spawn helpers ── */
  const spawnFX = useCallback((dir) => {
    const id = ++ridRef.current
    setRings(r => [...r, { id, dir }])
    setTicks(t => [...t, { id, dir }])
    setTimeout(() => {
      setRings(r => r.filter(x => x.id !== id))
      setTicks(t => t.filter(x => x.id !== id))
    }, 600)
  }, [])

  const triggerPop = useCallback((dir) => {
    setPopState(dir === 1 ? 'pop-up' : 'pop-down')
    setTimeout(() => setPopState(null), 450)
    spawnFX(dir)
    setHistory(h => [...h.slice(-31), dir === 1 ? 'up' : 'down'])
  }, [spawnFX])

  /* ── Handlers ── */
  const handleAdd = useCallback(() => {
    setCount(c => {
      const next = c + 1
      if (next > maxRef.current) maxRef.current = next
      return next
    })
    triggerPop(1)
  }, [triggerPop])

  const handleSub = useCallback(() => {
    setCount(c => {
      const next = c - 1
      if (next < minRef.current) minRef.current = next
      return next
    })
    triggerPop(-1)
  }, [triggerPop])

  const handleReset = useCallback(() => {
    setCount(0)
    setHistory([])
    setRings([])
    setTicks([])
    setPopState(null)
    maxRef.current = 0
    minRef.current = 0
    setResetSpin(true)
    setTimeout(() => setResetSpin(false), 520)
    setCardAnim('card-shake')
    setTimeout(() => setCardAnim(null), 460)
  }, [])

  const handleTheme = useCallback((id) => {
    setTheme(id)
    setCardAnim('card-animate')
    setTimeout(() => setCardAnim(null), 360)
  }, [])

  /* ── Bar heights ── */
  const barH = history.map((_, i) => Math.max(5, Math.min(26, 6 + (i / history.length) * 20)))

  const totalUps   = history.filter(x => x === 'up').length
  const totalDowns = history.filter(x => x === 'down').length

  return (
    <div className="counter-container" data-theme={theme}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <div className={`counter-card ${cardAnim || ''}`}>

        {/* ── Top row: title + theme ── */}
        <div className="theme-row">
          <span className="title">Counter</span>
          <div className="theme-pills" role="group" aria-label="Choose theme">
            {THEMES.map(t => (
              <button
                key={t.id}
                className={`theme-pill ${t.cls} ${theme === t.id ? 'active' : ''}`}
                onClick={() => handleTheme(t.id)}
                title={t.label}
                aria-label={`${t.label} theme`}
              />
            ))}
          </div>
        </div>

        {/* ── Number display ── */}
        <div className={`counter-display ${popState || ''}`}>
          {rings.map(({ id, dir }) => (
            <span key={id} className={`ring ${dir === 1 ? 'ring-up' : 'ring-down'}`} />
          ))}
          {ticks.map(({ id, dir }) => (
            <span key={id} className={`tick ${dir === 1 ? 'tick-up' : 'tick-down'}`}>
              {dir === 1 ? '+1' : '−1'}
            </span>
          ))}
          <span className="number">{count}</span>
        </div>

        {/* ── History bars ── */}
        {history.length > 0 && (
          <div className="history" aria-hidden="true">
            {history.map((dir, i) => (
              <div
                key={i}
                className={`bar ${dir === 'up' ? 'bar-up' : 'bar-down'}`}
                style={{ height:`${barH[i]}px` }}
              />
            ))}
          </div>
        )}

        {/* ── Control buttons ── */}
        <div className="btn-row">
          <button className="btn btn-sub" onClick={handleSub} aria-label="Subtract one">
            − Sub
          </button>

          <button
            className={`btn btn-reset ${resetSpin ? 'spinning' : ''}`}
            onClick={handleReset}
            aria-label="Reset counter"
            title="Reset"
          >
            ↺
          </button>

          <button className="btn btn-add" onClick={handleAdd} aria-label="Add one">
            + Add
          </button>
        </div>

        {/* ── Stats ── */}
        <div className="stats">
          <div className="stat-box">
            <span className="stat-label">Total</span>
            <span className={`stat-value ${count < 0 ? 'neg' : ''}`}>{count}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Adds</span>
            <span className="stat-value">{totalUps}</span>
          </div>
          <div className="stat-box">
            <span className="stat-label">Subs</span>
            <span className="stat-value neg">{totalDowns}</span>
          </div>
        </div>

      </div>
    </div>
  )
}