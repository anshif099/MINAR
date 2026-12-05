import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createWorkspace, financials, localDate, removeRecord, rowsOf, stockBalance, upsertRecord } from '../src/store.js'

test('receipt sequencing and balances stay scoped to each mosque', () => {
  const workspace = createWorkspace()
  workspace.mosques.push({ id: 'new', records: {} })
  const receipt = { date: localDate(), items: [{ name: 'Zakat', price: 80, quantity: 3 }] }
  const [original, added] = workspace.mosques
  const prior = financials(original).giving
  assert.equal(upsertRecord(workspace, original.id, 'receipts', receipt).number, 'MIN-00001')
  assert.equal(upsertRecord(workspace, original.id, 'receipts', receipt).number, 'MIN-00002')
  assert.equal(upsertRecord(workspace, added.id, 'receipts', receipt).number, 'MIN-00001')
  assert.equal(financials(original).giving, prior + 480)
  assert.equal(financials(added).giving, 240)
})

test('a room cannot have two overlapping active bookings', () => {
  const workspace = createWorkspace()
  const [mosque] = workspace.mosques
  const booking = { date: '2026-12-05', due: '2026-12-07', status: 'Reserved', room: 'r1' }
  const first = upsertRecord(workspace, mosque.id, 'stays', booking)
  assert.throws(() => upsertRecord(workspace, mosque.id, 'stays', { ...booking, date: '2026-12-06' }), /already has a reservation/)
  upsertRecord(workspace, mosque.id, 'stays', { ...first, status: 'Cancelled' })
  assert.doesNotThrow(() => upsertRecord(workspace, mosque.id, 'stays', booking))
})

test('editing or undoing inventory movements cannot produce negative stock', () => {
  const workspace = createWorkspace()
  const [mosque] = workspace.mosques
  const item = upsertRecord(workspace, mosque.id, 'stock', { name: 'Books', quantity: 1 })
  const received = upsertRecord(workspace, mosque.id, 'movements', { item: item.id, type: 'Received', quantity: 4 })
  upsertRecord(workspace, mosque.id, 'movements', { item: item.id, type: 'Sold', quantity: 4 })
  assert.throws(() => removeRecord(mosque, 'movements', received.id, {}, {}), /negative inventory/)
  upsertRecord(workspace, mosque.id, 'stock', { ...item, quantity: 0 })
  assert.throws(() => upsertRecord(workspace, mosque.id, 'movements', { item: item.id, type: 'Issued', quantity: 1 }), /negative inventory/)
  assert.equal(stockBalance(mosque, rowsOf(mosque, 'stock')[0]), 0)
})
