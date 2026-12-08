import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Confetti } from './Confetti.tsx'
import { FinalDiscoBall } from './FinalDiscoBall.tsx'
import { Organizer, Modal } from './Organizer.tsx'
import { prizes } from './raffle-data.ts'
import { playGrandWinnerApplause, playGrandWinnerMusic, playWinnerSound, startDrumRoll, stopGrandWinnerSound } from './raffle-sounds.ts'
import {
  advanceDraw, currentDrawIndex, eligibleParticipants, freshRaffle, readRaffle,
  recordPending, remainingParticipants, saveRaffle, selectWinner, type RaffleState,
} from './raffle.ts'
import { Wheel, type SpinTiming } from './Wheel.tsx'
import './styles.css'

function load() {
  try {
    return { state: readRaffle(localStorage), error: '' }
  } catch {
    return { state: freshRaffle(), error: 'The saved raffle could not be read. Check browser storage or open Organizer to reset the raffle.' }
  }
}

function Sparkle({ className = '' }: { className?: string }) {
  return <span className={`sparkle ${className}`} aria-hidden="true">✦</span>
}

function App() {
  const [initial] = useState(load)
  const [finalePhase, setFinalePhase] = useState<'dim' | 'descent' | null>(null)
  useEffect(() => {
    if (!finalePhase) return
    const timer = window.setTimeout(() => {
      if (finalePhase === 'dim') {
        playGrandWinnerMusic()
        setFinalePhase('descent')
      } else {
        setFinalePhase(null)
        playGrandWinnerApplause()
      }
    }, finalePhase === 'dim' ? 650 : 2400)
    return () => window.clearTimeout(timer)
  }, [finalePhase])
  const [state, setState] = useState(initial.state)
  const stateRef = useRef(state)
  const [storageError, setStorageError] = useState(initial.error)
  const [spinTiming, setSpinTiming] = useState<SpinTiming | null>(null)
  const stopDrumRoll = useRef<(() => void) | undefined>(undefined)
  const [organizerOpen, setOrganizerOpen] = useState(false)
  const [fullscreen, setFullscreen] = useState(Boolean(document.fullscreenElement))
  const [screenMessage, setScreenMessage] = useState('')
  const spinButton = useRef<HTMLButtonElement>(null)
  const completeTitle = useRef<HTMLHeadingElement>(null)
  const index = currentDrawIndex(state)
  const prize = prizes[index]
  const result = state.awaitingNext ? state.history.at(-1) : undefined
  const grandPrize = prizes.at(-1)!
  function closeWinner() {
    if (result?.prizeId === grandPrize.id) {
      setFinalePhase(null)
      stopGrandWinnerSound()
    }
    nextPrize()
  }
  const wheelNames = useMemo(() => remainingParticipants(
    state.awaitingNext ? state.history.slice(0, -1) : state.history,
  ), [state.awaitingNext, state.history])
  const noEligible = prize && !result && !state.pending && eligibleParticipants(state, prize.category).length === 0
  const paused = storageError || (noEligible ? 'No eligible participants remain for this prize. The draw is paused. Open Organizer for details.' : '')
  const remainingCount = wheelNames.length - Number(Boolean(result))

  const persist = useCallback((next: RaffleState) => {
    try {
      saveRaffle(localStorage, next)
    } catch {
      setStorageError('Progress could not be saved. Check browser storage, then refresh this page to resume.')
      return false
    }
    stateRef.current = next
    setState(next)
    setStorageError('')
    return true
  }, [])

  const finishSpin = useCallback(() => {
    stopDrumRoll.current?.()
    stopDrumRoll.current = undefined
    const current = stateRef.current
    if (current.pending && persist(recordPending(current))) playWinnerSound()
    setSpinTiming(null)
  }, [persist])

  useEffect(() => {
    if (initial.state.pending) finishSpin()
  }, [initial, finishSpin])

  useEffect(() => {
    function onChange() {
      setFullscreen(Boolean(document.fullscreenElement))
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  async function spin() {
    if (paused || organizerOpen) return
    const current = stateRef.current
    const next = selectWinner(current)
    if (next === current || !persist(next)) return

    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
    const roll = startDrumRoll()
    stopDrumRoll.current = roll.stop
    const duration = await roll.duration
    setSpinTiming({ duration, reducedMotion })
  }

  function nextPrize() {
    const current = stateRef.current
    if (!current.awaitingNext || current.history.at(-1) !== result) return

    const next = advanceDraw(current)
    if (currentDrawIndex(next) === prizes.length - 1 && remainingParticipants(next.history).length === 1) {
      const selected = selectWinner(next)
      if (selected.pending) {
        if (persist(recordPending(selected))) setFinalePhase('dim')
        return
      }
    }

    if (!persist(next)) return
    requestAnimationFrame(() => {
      const focusTarget = spinButton.current?.disabled ? completeTitle.current : spinButton.current ?? completeTitle.current
      focusTarget?.focus()
    })
  }

  async function toggleFullscreen() {
    setScreenMessage('')
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      setScreenMessage('Fullscreen is unavailable in this browser window.')
    }
  }

  return (
    <div className="site" onKeyDownCapture={event => {
      if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault()
    }}>
      <header className="top-bar">
        <div className="brand">
          <span className="brand-mark disco-ball" aria-hidden="true" />
          <span>JAM Nail Spa</span>
        </div>
        <div className="top-actions">
          <button type="button" className="quiet-button" onClick={() => setOrganizerOpen(true)} disabled={Boolean(state.pending && !storageError)}>
            <span className="sliders-icon" aria-hidden="true"><i /><i /><i /></span>
            Organizer
          </button>
          <button type="button" className="quiet-button" onClick={toggleFullscreen} aria-pressed={fullscreen}>
            <span className="fullscreen-icon" aria-hidden="true" />
            {fullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          </button>
        </div>
      </header>
      {screenMessage && <p className="screen-message" role="status">{screenMessage}</p>}

      {prize ? (
        <main className="stage">
          <section className="controls" aria-labelledby="raffle-title">
            <p className="party-label neon-sign">Back to the ’80s</p>
            <p className="party-date">Christmas Party · December 11, 2026</p>
            <h1 id="raffle-title">Christmas<br /><em>Raffle</em><Sparkle className="title-sparkle" /></h1>

            <div className="prize-card">
              <p className="prize-meta">Draw {index + 1} of {prizes.length}</p>
              <div className="progress" role="progressbar" aria-label="Draw progress" aria-valuemin={0}
                aria-valuemax={prizes.length} aria-valuenow={index + 1}>
                <span style={{ width: `${((index + 1) / prizes.length) * 100}%` }} />
              </div>
              <div className="prize-detail" aria-live="polite">
                <span className="prize-label">Current prize</span>
                <h2>{prize.name}</h2>
              </div>
            </div>

            <button type="button" ref={spinButton} className="spin-button" onClick={spin}
              disabled={Boolean(state.pending || result || paused || organizerOpen)}>
              <Sparkle /> {state.pending ? 'Spinning…' : 'Spin the Wheel'}
            </button>
            {paused && <p className="error-banner" role="alert"><strong>Organizer attention needed.</strong> {paused}</p>}
          </section>

          <section className="wheel-stage" aria-label="Raffle wheel">
            <span className="disco-ball" aria-hidden="true" />
            <Sparkle className="wheel-star star-top" />
            <Sparkle className="wheel-star star-right" />
            <Sparkle className="wheel-star star-left" />
            <Sparkle className="wheel-star star-bottom" />
            <Wheel names={wheelNames} winnerId={(result ?? state.pending)?.participantId}
              timing={spinTiming} hideWinner={Boolean(result)} onLanded={finishSpin} />
            <p className="remaining"><span aria-hidden="true" />{remainingCount} {remainingCount === 1 ? 'name' : 'names'} remaining</p>
          </section>
        </main>
      ) : (
        <main className="complete">
          <span className="complete-mark"><Sparkle /></span>
          <p className="party-label">JAM Nail Spa Christmas Party</p>
          <h1 ref={completeTitle} tabIndex={-1}>Raffle <em>complete!</em></h1>
          <p>{state.history.length} prizes awarded. Merry Christmas!</p>
        </main>
      )}

      <footer className="page-footer"><span /><Sparkle /><span /></footer>

      {organizerOpen && <Organizer state={state} prize={prize} onClose={() => setOrganizerOpen(false)}
        onReset={() => persist(freshRaffle())} />}
      {result && (
        <Modal key={result.prizeId} className={result.prizeId === grandPrize.id ? `result-dialog final-reveal${finalePhase === 'dim' ? ' finale-dim' : ''}` : 'result-dialog'} titleId="winner-title" onClose={closeWinner}>
          {result.prizeId === grandPrize.id && finalePhase !== 'dim' && <FinalDiscoBall />}
          {!finalePhase && <Confetti />}
          <div className="result-announcement" hidden={Boolean(finalePhase)}>
          <button type="button" className="result-close" aria-label="Close winner announcement"
            autoFocus onClick={closeWinner}>×</button>
          <p className="result-congratulations">CONGRATULATIONS</p>
          <p className="result-winner">Winner</p>
          <div className="winner-name">
            <h2 id="winner-title" style={{ fontSize: `clamp(32px, calc(100cqi / ${Math.max(1, result.winnerName.length * 0.66)}), 152px)` }}>
              {result.winnerName}
            </h2>
          </div>
          <p className="result-prize">You've won {result.prizeId === grandPrize.id ? 'an' : 'a'} <strong>{result.prizeName.toUpperCase()}</strong>!</p>
          {storageError && <p className="error-banner" role="alert">{storageError}</p>}
          </div>
        </Modal>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
