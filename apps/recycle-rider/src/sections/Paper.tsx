import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '../components/Icon'
import { PAPER_STAGES, StageArt } from '../components/PaperStages'
import { useCountUp } from '../hooks/useCountUp'
import { prefersReducedMotion, useInView } from '../hooks/useInView'
import { BUCKET_LITRES, FAN_WATTS, formatTrees, formatWhole, paperImpact, PER_TONNE } from '../lib/paperImpact'

/** How long each stage stays up while the journey plays. */
const STEP_MS = 3200
const MAX_KG = 100
const DEFAULT_KG = 20

/** The six stages, played once when the section comes into view; any stage can be picked by hand. */
function Journey() {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref)
  const [current, setCurrent] = useState(0)
  const [playing, setPlaying] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    if (seen && !started.current && !prefersReducedMotion()) {
      started.current = true
      setPlaying(true)
    }
  }, [seen])

  useEffect(() => {
    if (!playing) return
    const timer = setTimeout(() => {
      if (current >= PAPER_STAGES.length - 1) setPlaying(false)
      else setCurrent(current + 1)
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [playing, current])

  const stage = PAPER_STAGES[current]
  const last = PAPER_STAGES.length - 1

  function pick(i: number) {
    setPlaying(false)
    setCurrent(i)
  }

  function togglePlay() {
    if (playing) return setPlaying(false)
    if (current === last) setCurrent(0)
    setPlaying(true)
  }

  return (
    <div className="journey-player reveal d1" ref={ref}>
      <ol className="stage-track" style={{ ['--progress' as string]: `${(current / last) * 100}%` }}>
        {PAPER_STAGES.map((s, i) => (
          <li key={s.key} className={i < current ? 'passed' : i === current ? 'current' : undefined}>
            <button type="button" onClick={() => pick(i)} aria-current={i === current ? 'step' : undefined}>
              <span className="stage-num">{i + 1}</span>
              <span className="stage-name">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="stage-panel">
        <div key={stage.key} className="stage-view">
          <div className="stage-art-wrap">
            <StageArt stage={stage} />
          </div>
          <div className="stage-copy" aria-live={playing ? 'off' : 'polite'}>
            <p className="stage-count">
              Stage {current + 1} of {PAPER_STAGES.length}
            </p>
            <h3>{stage.title}</h3>
            <p>{stage.text}</p>
          </div>
        </div>
        <div className="stage-controls">
          <button type="button" className="stage-btn" onClick={() => pick(Math.max(0, current - 1))} disabled={current === 0}>
            <Icon name="arrow-left" size={18} strokeWidth={2.4} />
            Back
          </button>
          <button type="button" className="stage-btn" onClick={togglePlay}>
            <Icon name={playing ? 'pause' : 'play'} size={18} strokeWidth={2.4} />
            {playing ? 'Pause' : current === last ? 'Play again' : 'Play'}
          </button>
          <button type="button" className="stage-btn" onClick={() => pick(Math.min(last, current + 1))} disabled={current === last}>
            Next
            <Icon name="arrow-right" size={18} strokeWidth={2.4} />
          </button>
        </div>
        {playing && <span className="stage-timer" key={`t${current}`} style={{ animationDuration: `${STEP_MS}ms` }} />}
      </div>
    </div>
  )
}

/** A tree outline that fills with green from the bottom: `fill` from 0 to 1. */
function TreeGauge({ fill }: { fill: number }) {
  const tree = (
    <svg viewBox="0 0 64 80" aria-hidden="true">
      <path d="M32 4C18 4 8 15 8 28c0 9 5 16 12 20-4 2-6 6-6 10 0 7 8 12 18 12s18-5 18-12c0-4-2-8-6-10 7-4 12-11 12-20C56 15 46 4 32 4z" />
      <path d="M29 62h6v16h-6z" />
    </svg>
  )
  return (
    <span className="tree">
      <span className="tree-base">{tree}</span>
      <span className="tree-fill" style={{ height: `${Math.min(1, Math.max(0, fill)) * 100}%` }}>
        {tree}
      </span>
    </span>
  )
}

function Calculator() {
  const id = useId()
  const [kg, setKg] = useState(DEFAULT_KG)
  const impact = paperImpact(kg)
  const trees = useCountUp(impact.trees)
  const water = useCountUp(impact.waterLitres)
  const energy = useCountUp(impact.energyKwh)
  const slots = Math.max(1, Math.ceil((MAX_KG / 1000) * PER_TONNE.trees))

  return (
    <div className="impact reveal d1">
      <div className="impact-head">
        <label htmlFor={id}>How much old paper is in your home?</label>
        <output htmlFor={id} className="impact-kg">
          {kg} kg
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={1}
        max={MAX_KG}
        step={1}
        value={kg}
        onChange={(e) => setKg(Number(e.target.value))}
        style={{ ['--fill' as string]: `${((kg - 1) / (MAX_KG - 1)) * 100}%` }}
        aria-valuetext={`${kg} kilograms`}
      />
      <div className="impact-scale" aria-hidden="true">
        <span>1 kg</span>
        <span>A daily newspaper can add up to 40 to 50 kg a year</span>
        <span>{MAX_KG} kg</span>
      </div>

      <div className="impact-grid" aria-live="polite">
        <div className="impact-card trees-card">
          <div className="trees">
            {Array.from({ length: slots }, (_, i) => (
              <TreeGauge key={i} fill={trees - i} />
            ))}
          </div>
          <p className="impact-value">{formatTrees(trees)}</p>
          <p className="impact-label">left standing</p>
        </div>
        <div className="impact-card">
          <Icon name="drop" size={34} color="#2B8CA3" />
          <p className="impact-value">{formatWhole(water)} L</p>
          <p className="impact-label">of water saved, about {formatWhole(impact.buckets)} buckets</p>
        </div>
        <div className="impact-card">
          <Icon name="bolt" size={34} color="#C98A2B" />
          <p className="impact-value">{formatWhole(energy)} kWh</p>
          <p className="impact-label">
            of energy, enough to run a ceiling fan non-stop for {formatWhole(impact.fanDays)} days
          </p>
        </div>
      </div>
      <p className="impact-source">
        Estimates for paper recycled instead of made from new wood, using the widely quoted figures per tonne of{' '}
        {PER_TONNE.trees} trees, {formatWhole(PER_TONNE.waterLitres)} litres of water and{' '}
        {formatWhole(PER_TONNE.energyKwh)} kWh (from U.S. EPA data). A bucket is {BUCKET_LITRES} L and a fan{' '}
        {FAN_WATTS} W. Real savings depend on the paper and the mill.
      </p>
    </div>
  )
}

/** Paper fibres shorten each time they are recycled; about five to seven rounds is typical. */
function FibreFact() {
  const LIVES = 7
  return (
    <div className="fibre reveal d2">
      <p className="fibre-big">
        Up to <strong>7</strong> lives
      </p>
      <p className="fibre-text">
        A paper fibre can usually be recycled five to seven times. Each round makes it a little shorter, until it is too
        short to hold a sheet together.
      </p>
      <ol className="fibres" aria-label="Fibre length over seven rounds of recycling">
        {Array.from({ length: LIVES }, (_, i) => (
          <li key={i}>
            <span className="fibre-line" style={{ width: `${100 - i * 12}%`, animationDelay: `${i * 0.12}s` }} />
            <span className="fibre-round">Round {i + 1}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function Paper() {
  return (
    <section id="paper" className="paper" aria-labelledby="paper-title">
      <div className="container section">
        <div className="paper-head">
          <p className="paper-kicker reveal">Paper's second life</p>
          <h2 id="paper-title" className="paper-title reveal d1">
            From your shelf to a brand-new sheet
          </h2>
          <p className="section-lead reveal d2">
            Follow a bundle of old newspapers through the mill, then see what your own paper could save.
          </p>
        </div>
        <Journey />
        <div className="paper-bottom">
          <Calculator />
          <FibreFact />
        </div>
      </div>
    </section>
  )
}
