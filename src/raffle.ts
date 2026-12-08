import { participants, prizes, type Category } from './raffle-data.ts'

export interface Draw {
  prizeId: string
  prizeName: string
  participantId: string
  winnerName: string
  timestamp: string
}

export interface RaffleState {
  history: Draw[]
  pending: Draw | null
  awaitingNext: boolean
}

export const storageKey = 'jam-nail-spa-raffle-v1'
export const freshRaffle = (): RaffleState => ({
  history: [],
  pending: null,
  awaitingNext: false,
})

export function currentDrawIndex(state: RaffleState) {
  return state.history.length - Number(state.awaitingNext)
}

export function remainingParticipants(history: readonly Draw[]) {
  const winnerIds = new Set(history.map(draw => draw.participantId))
  return participants.filter(person => !winnerIds.has(person.id))
}

export function eligibleParticipants(state: RaffleState, category: Category) {
  return remainingParticipants(state.history).filter(person => person.category === category)
}

export function randomIndex(size: number) {
  const range = 2 ** 32
  const limit = range - (range % size)
  const sample = new Uint32Array(1)
  do {
    crypto.getRandomValues(sample)
  } while (sample[0] >= limit)
  return sample[0] % size
}

export function selectWinner(state: RaffleState, chooseIndex = randomIndex): RaffleState {
  const prize = prizes[currentDrawIndex(state)]
  if (!prize || state.pending || state.awaitingNext) return state

  const eligible = eligibleParticipants(state, prize.category)
  if (eligible.length === 0) return state
  const person = eligible[chooseIndex(eligible.length)]

  return {
    ...state,
    pending: {
      prizeId: prize.id,
      prizeName: prize.name,
      participantId: person.id,
      winnerName: person.name,
      timestamp: new Date().toISOString(),
    },
  }
}

export function recordPending(state: RaffleState): RaffleState {
  if (!state.pending || state.awaitingNext) return state
  return {
    history: [...state.history, state.pending],
    pending: null,
    awaitingNext: true,
  }
}

export function advanceDraw(state: RaffleState): RaffleState {
  return state.awaitingNext ? { ...state, awaitingNext: false } : state
}

export function readRaffle(storage: Pick<Storage, 'getItem'>): RaffleState {
  const raw = storage.getItem(storageKey)
  if (raw === null) return freshRaffle()

  const state: RaffleState = JSON.parse(raw)
  if (
    !state || !Array.isArray(state.history) || typeof state.awaitingNext !== 'boolean' ||
    (state.awaitingNext && (state.history.length === 0 || state.pending !== null))
  ) {
    throw new Error('Invalid raffle state')
  }

  const draws = state.pending === null ? state.history : [...state.history, state.pending]
  const unique = new Set<string>()
  for (const [index, draw] of draws.entries()) {
    if (
      !draw || draw.prizeId !== prizes[index]?.id || typeof draw.prizeName !== 'string' ||
      typeof draw.participantId !== 'string' || !participants.some(person => person.id === draw.participantId) ||
      unique.has(draw.participantId) || typeof draw.winnerName !== 'string' ||
      typeof draw.timestamp !== 'string' || !Number.isFinite(Date.parse(draw.timestamp))
    ) {
      throw new Error('Invalid saved draw')
    }
    unique.add(draw.participantId)
  }
  return state
}

export function saveRaffle(storage: Pick<Storage, 'setItem'>, state: RaffleState) {
  storage.setItem(storageKey, JSON.stringify(state))
}

export function resultsCsv(history: readonly Draw[]) {
  const header = ['Prize ID', 'Prize Name', 'Participant ID', 'Winner Name', 'Timestamp']
  const rows = history.map(draw => [
    draw.prizeId, draw.prizeName, draw.participantId, draw.winnerName, draw.timestamp,
  ])
  return [header, ...rows]
    .map(row => row.map(cell => '"' + cell.replaceAll('"', '""') + '"').join(','))
    .join('\r\n') + '\r\n'
}
