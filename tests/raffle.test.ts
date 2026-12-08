import assert from 'node:assert/strict'
import { test } from 'node:test'
import { categories, participants, prizes } from '../src/raffle-data.ts'
import {
  advanceDraw, currentDrawIndex, freshRaffle, readRaffle, recordPending,
  remainingParticipants, resultsCsv, saveRaffle, selectWinner,
} from '../src/raffle.ts'
import { landingRotation, pointerAngle, segmentAngle } from '../src/wheel-geometry.ts'

function memoryStorage() {
  const items = new Map<string, string>()
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => { items.set(key, value) },
  }
}

test('all 27 prizes are awarded in order to 27 distinct, eligible winners', () => {
  const expected = [13, 3, 5, 6]
  assert.deepEqual(categories.map(category => participants.filter(person => person.category === category).length), expected)
  assert.deepEqual(categories.map(category => prizes.filter(prize => prize.category === category).length), expected)
  assert.equal(new Set(participants.map(person => person.id)).size, 27)
  assert.deepEqual(prizes.map(prize => prize.id), Array.from({ length: 27 }, (_, index) => `P${String(index + 1).padStart(3, '0')}`))

  let state = freshRaffle()
  for (const [index, prize] of prizes.entries()) {
    const before = remainingParticipants(state.history)
    assert.equal(currentDrawIndex(state), index)
    state = selectWinner(state)
    assert.ok(state.pending)
    assert.equal(state.pending.prizeId, prize.id)
    assert.equal(state.pending.prizeName, prize.name)
    assert.equal(before.find(person => person.id === state.pending!.participantId)?.category, prize.category)
    assert.equal(selectWinner(state), state)
    state = recordPending(state)
    assert.equal(currentDrawIndex(state), index)
    assert.equal(selectWinner(state), state)
    assert.equal(recordPending(state), state)
    assert.deepEqual(remainingParticipants(state.history), before.filter(person => person.id !== state.history.at(-1)?.participantId))
    state = advanceDraw(state)
  }

  assert.equal(currentDrawIndex(state), 27)
  assert.equal(state.history.length, 27)
  assert.equal(new Set(state.history.map(draw => draw.participantId)).size, 27)
  assert.equal(selectWinner(state), state)
  assert.equal(resultsCsv(state.history).trimEnd().split('\r\n').length, 28)
})

test('reload preserves the pending choice and the recorded result until Next Prize', () => {
  const storage = memoryStorage()
  const selected = selectWinner(readRaffle(storage), size => size - 1)
  assert.ok(selected.pending)
  saveRaffle(storage, selected)
  const resumed = readRaffle(storage)
  assert.deepEqual(resumed, selected)
  const recorded = recordPending(resumed)
  saveRaffle(storage, recorded)
  const winnerScreen = readRaffle(storage)
  assert.deepEqual(winnerScreen.history, [selected.pending])
  assert.equal(winnerScreen.awaitingNext, true)
  assert.equal(currentDrawIndex(winnerScreen), 0)
  assert.equal(currentDrawIndex(advanceDraw(winnerScreen)), 1)

  saveRaffle(storage, freshRaffle())
  assert.deepEqual(readRaffle(storage), freshRaffle())
})

test('an empty eligible pool leaves the current prize unchanged', () => {
  const state = freshRaffle()
  state.history = participants.filter(person => person.category === 'Major').map(person => ({
    prizeId: 'prior', prizeName: 'Prior', participantId: person.id, winnerName: person.name, timestamp: new Date().toISOString(),
  }))
  state.history.unshift(...Array.from({ length: 4 }, (_, index) => ({
    prizeId: String(index), prizeName: 'Prior', participantId: String(index), winnerName: 'Prior', timestamp: new Date().toISOString(),
  })))
  assert.equal(prizes[currentDrawIndex(state)].id, 'P010')
  assert.equal(selectWinner(state, () => assert.fail('No random selection should occur')), state)
})

test('each possible winning segment ends centered under the fixed pointer', () => {
  for (let count = 1; count <= 27; count += 1) {
    for (let index = 0; index < count; index += 1) {
      const delta = segmentAngle(index, count) + landingRotation(index, count) - pointerAngle
      assert.ok(Math.abs(delta / 360 - Math.round(delta / 360)) < 1e-9)
    }
  }
})

test('CSV preserves Unicode, quotes, commas, and the saved timestamp', () => {
  const timestamp = '2026-12-08T05:12:00.000Z'
  const csv = resultsCsv([{
    prizeId: 'P024', prizeName: 'Griller + ₱500', participantId: 'N019', winnerName: 'JANE, "JJ"', timestamp,
  }])
  assert.equal(csv, `"Prize ID","Prize Name","Participant ID","Winner Name","Timestamp"\r\n"P024","Griller + ₱500","N019","JANE, ""JJ""","${timestamp}"\r\n`)
})
