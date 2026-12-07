export const STORAGE_KEY = 'minar.workspace.v1'
export const SESSION_KEY = 'minar.session.v2'
export const credentials = { username: 'superadmin', password: 'minar@2026' }

export function createMosqueLoginId() {
  return `MIN-${crypto.randomUUID().replaceAll('-', '').slice(0, 20).toUpperCase()}`
}

export function findMosqueByLogin(workspace, loginId) {
  const normalized = loginId.trim().toUpperCase()
  return normalized ? workspace.mosques.find(mosque => mosque.access === 'Active' && mosque.loginId === normalized) : undefined
}

export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export function localDate(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function createWorkspace() {
  const date = localDate()
  return {
    mosques: [{
      id: 'noor', name: 'Masjid An-Noor', location: 'Kozhikode, Kerala', imam: 'Imam Abdul Rahman',
      records: {
        people: [
          { id: 'p1', name: 'Ahmed Basheer', phone: '9000000001', family: 'Basheer household', status: 'Active' },
          { id: 'p2', name: 'Fathima Saleem', phone: '9000000002', family: 'Saleem household', status: 'Active' },
        ],
        prayers: [['Fajr','05:18'], ['Dhuhr','12:25'], ['Asr','15:48'], ['Maghrib','18:19'], ['Isha','19:32']].map(([name, time]) => ({ id: name, name, time })),
        donations: [{ id: 'd1', person: 'p1', fund: 'Sadaqah', amount: 4500, method: 'Cash', date }],
        transactions: [
          { id: 't1', type: 'Income', head: 'Hall rental', amount: 8500, date },
          { id: 't2', type: 'Expense', head: 'Utilities', amount: 2250, date },
        ],
        events: [{ id: 'e1', name: 'Community Quran study', venue: 'Main prayer hall', time: '19:45', status: 'Planned', date }],
        rooms: [{ id: 'r1', name: 'Room 01', category: 'Double', amount: 400, status: 'Available' }],
      },
    }],
  }
}

export function loadWorkspace() {
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw ? JSON.parse(raw) : createWorkspace()
}

export const rowsOf = (mosque, key) => mosque?.records[key] ?? []
export const total = (rows, key = 'amount') => rows.reduce((sum, row) => sum + (Number(row[key]) || 0), 0)
export const receiptTotal = receipt => receipt.items.reduce((sum, item) => sum + item.price * item.quantity, 0)
export const stockBalance = (mosque, item) => item.quantity + rowsOf(mosque, 'movements')
  .filter(row => row.item === item.id)
  .reduce((sum, row) => sum + row.quantity * (row.type === 'Received' ? 1 : -1), 0)

export function financials(mosque, matches = () => true) {
  const transactions = rowsOf(mosque, 'transactions').filter(matches)
  const donations = rowsOf(mosque, 'donations').filter(matches)
  const receipts = rowsOf(mosque, 'receipts').filter(matches)
  const bills = rowsOf(mosque, 'invoices').filter(row => row.status === 'Paid')
    .map(row => ({ ...row, date: row.paidOn || row.date })).filter(matches)
  const giving = total(donations) + receipts.reduce((sum, row) => sum + receiptTotal(row), 0)
  const income = total(transactions.filter(row => row.type === 'Income')) + giving + total(bills)
  const expenses = total(transactions.filter(row => row.type === 'Expense')) + total(rowsOf(mosque, 'distributions').filter(matches))
  return { income, expenses, giving, balance: income - expenses }
}

export function validateRecord(mosque, key, record) {
  if (record.due && record.date && record.due < record.date) {
    throw new Error('The end or due date must be on or after the start date.')
  }
  if (key === 'stays' && ['Checked in', 'Reserved'].includes(record.status)) {
    if (!record.date || !record.due) throw new Error('Enter both check-in and check-out dates.')
    const room = rowsOf(mosque, 'rooms').find(row => row.id === record.room)
    if (!room || room.status !== 'Available') throw new Error('Select an available room.')
    const overlaps = rowsOf(mosque, 'stays').some(row =>
      row.id !== record.id && row.room === record.room && ['Checked in', 'Reserved'].includes(row.status)
      && record.date <= row.due && record.due >= row.date)
    if (overlaps) throw new Error('This room already has a reservation during those dates.')
  }
  if (key === 'assets' && record.depreciation > record.amount) {
    throw new Error('Depreciation cannot exceed the acquisition value.')
  }
  if (key === 'movements' && record.quantity < 1) throw new Error('Enter a positive stock quantity.')
  if (key === 'stock' || key === 'movements') {
    const records = { ...mosque.records, [key]: [...rowsOf(mosque, key).filter(row => row.id !== record.id), record] }
    if ((records.stock ?? []).some(item => stockBalance({ records }, item) < 0)) {
      throw new Error('This change would leave a negative inventory balance.')
    }
  }
}

export function upsertRecord(workspace, mosqueId, key, values) {
  const mosque = workspace.mosques.find(row => row.id === mosqueId)
  if (!mosque) throw new Error('The mosque is no longer available.')
  const previous = rowsOf(mosque, key)
  const existing = previous.find(row => row.id === values.id)
  if (values.id && !existing) throw new Error('This record is no longer available.')
  const record = { ...values, id: values.id || crypto.randomUUID() }
  if (key === 'invoices') {
    record.paidOn = record.status === 'Paid' ? record.paidOn || localDate() : ''
    if (record.paidOn && record.paidOn < record.date) throw new Error('The payment date must be on or after the issue date.')
  }
  if (key === 'receipts') {
    const sequence = (mosque.receiptSequence ?? 0) + 1
    mosque.receiptSequence = sequence
    record.number = `MIN-${String(sequence).padStart(5, '0')}`
  }
  validateRecord(mosque, key, record)
  mosque.records[key] = existing ? previous.map(row => row.id === record.id ? record : row) : [record, ...previous]
  log(mosque, existing ? 'Updated' : 'Created', key, record)
  return record
}

export function removeRecord(mosque, key, id, schemas, references) {
  const record = rowsOf(mosque, key).find(row => row.id === id)
  if (!record) throw new Error('This record is no longer available.')
  const dependants = Object.entries(mosque.records).some(([source, rows]) =>
    schemas[source]?.fields.some(field => references[field.type] === key && rows.some(row => row[field.key] === id)))
    || (key === 'people' && rowsOf(mosque, 'receipts').some(row => row.person === id))
  if (dependants) throw new Error('This record is linked to another register. Update the linked records first.')
  const records = { ...mosque.records, [key]: rowsOf(mosque, key).filter(row => row.id !== id) }
  if (key === 'movements' && rowsOf(mosque, 'stock').some(item => stockBalance({ records }, item) < 0)) {
    throw new Error('Deleting this movement would leave a negative inventory balance.')
  }
  mosque.records = records
  log(mosque, 'Deleted', key, record)
}

export function log(mosque, action, section, record) {
  mosque.records.audit = [{ id: crypto.randomUUID(), action, section, name: record.name || record.number || record.id, date: new Date().toISOString() }, ...rowsOf(mosque, 'audit')]
}
