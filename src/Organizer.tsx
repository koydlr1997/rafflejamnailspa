import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { categories, prizes, type Prize } from './raffle-data.ts'
import { currentDrawIndex, eligibleParticipants, resultsCsv, type RaffleState } from './raffle.ts'

export function Modal({ children, className, titleId, onClose }: {
  children: ReactNode
  className: string
  titleId: string
  onClose?: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={className}
      aria-labelledby={titleId}
      onCancel={event => {
        event.preventDefault()
        onClose?.()
      }}
    >
      {children}
    </dialog>
  )
}

export function Organizer({ state, prize, onClose, onReset }: {
  state: RaffleState
  prize?: Prize
  onClose: () => void
  onReset: () => boolean
}) {
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetMessage, setResetMessage] = useState('')
  const eligible = prize ? eligibleParticipants(state, prize.category) : []
  const activeIndex = currentDrawIndex(state)

  function download() {
    const file = new Blob(['\ufeff', resultsCsv(state.history)], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = 'jam-nail-spa-raffle-results.csv'
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return (
    <Modal className="organizer-dialog" titleId="organizer-title" onClose={onClose}>
      <header className="organizer-header">
        <h2 id="organizer-title">Organizer</h2>
        <button type="button" className="quiet-button" onClick={onClose} autoFocus>Close</button>
      </header>
      <div className="organizer-content">
        {prize && (
          <section aria-labelledby="eligible-title">
            <h3 id="eligible-title">Eligible for {prize.id} · {prize.name}</h3>
            {eligible.length ? <p>{eligible.map(person => person.name).join(', ')}</p> :
              <p>{state.awaitingNext ? 'Winner recorded. Advance to the next prize.' : `No eligible names remain in ${prize.category}.`}</p>}
          </section>
        )}
        <section aria-labelledby="remaining-title">
          <h3 id="remaining-title">Remaining by category</h3>
          <dl className="category-list">
            {categories.map(category => {
              const names = eligibleParticipants(state, category)
              return (
                <div key={category}>
                  <dt>{category} ({names.length})</dt>
                  <dd>{names.map(person => person.name).join(', ') || 'None'}</dd>
                </div>
              )
            })}
          </dl>
        </section>
        <section aria-labelledby="order-title">
          <h3 id="order-title">Draw order</h3>
          <div className="table-scroll">
            <table>
              <thead><tr><th>Draw</th><th>Prize ID</th><th>Prize</th><th>Category</th><th>Winner</th></tr></thead>
              <tbody>
                {prizes.map((item, index) => (
                  <tr key={item.id} aria-current={index === activeIndex ? 'step' : undefined}>
                    <td>{index + 1}</td><td>{item.id}</td><td>{item.name}</td><td>{item.category}</td>
                    <td>{state.history[index]?.winnerName ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section aria-labelledby="history-title">
          <h3 id="history-title">Winner history ({state.history.length})</h3>
          {state.history.length ? (
            <div className="table-scroll">
              <table>
                <thead><tr><th>Prize ID</th><th>Prize</th><th>Participant ID</th><th>Winner</th><th>Time (UTC)</th></tr></thead>
                <tbody>
                  {state.history.map(draw => (
                    <tr key={draw.prizeId}>
                      <td>{draw.prizeId}</td><td>{draw.prizeName}</td><td>{draw.participantId}</td>
                      <td>{draw.winnerName}</td><td><time dateTime={draw.timestamp}>{draw.timestamp}</time></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p>No draws recorded yet.</p>}
        </section>
      </div>
      <footer className="organizer-footer">
        {resetMessage && <p role="status">{resetMessage}</p>}
        {confirmReset && (
          <div className="reset-confirmation">
            <p>Clear all saved winners and return to Draw 1?</p>
            <button type="button" className="quiet-button" onClick={() => setConfirmReset(false)}>Cancel</button>
            <button type="button" className="danger-button" onClick={() => {
              if (!onReset()) {
                setResetMessage('The reset could not be saved. Check that browser storage is available.')
                return
              }
              setConfirmReset(false)
              setResetMessage('Raffle reset to Draw 1.')
            }}>Yes, Reset Raffle</button>
          </div>
        )}
        <div className="organizer-actions">
          <button type="button" className="quiet-button" disabled={confirmReset} onClick={() => {
            setResetMessage('')
            setConfirmReset(true)
          }}>Reset Raffle</button>
          <button type="button" className="solid-button" onClick={download}>Download CSV</button>
        </div>
      </footer>
    </Modal>
  )
}
