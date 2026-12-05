import React, { useState } from 'react'
import { Download, Plus, Printer, ReceiptText, Trash2 } from 'lucide-react'
import { quickItems } from './modules.js'
import { localDate, receiptTotal, rowsOf } from './store.js'
import { downloadCsv, formatDate, Modal, referenceName, rupees, Table } from './records.jsx'

export function Counter({ mosque, save }) {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [receipt, setReceipt] = useState(null)
  const [issuing, setIssuing] = useState(false)
  const configured = mosque.records.quickItems
  const shortcuts = configured ? configured.map(row => [row.name, row.amount]) : quickItems
  const amount = receiptTotal({ items })

  function add(name = '', price = '') {
    setItems(current => [...current, { id: crypto.randomUUID(), name, price, quantity: 1 }])
  }
  function update(id, key, value) {
    setItems(current => current.map(item => item.id === id ? { ...item, [key]: value } : item))
  }
  async function submit(event) {
    event.preventDefault()
    if (issuing) return
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    if (!items.length) return setError('Add an item before issuing the receipt.')
    if (!items.every(item => item.name.trim() && Number(item.price) > 0 && Number.isSafeInteger(Number(item.quantity)) && Number(item.quantity) > 0)) {
      return setError('Enter an item name, positive price and whole quantity on each line.')
    }
    try {
      setIssuing(true)
      const result = await save('receipts', {
        person: form.get('person'), guest: String(form.get('guest')).trim() || 'Walk-in',
        method: form.get('method'), date: localDate(),
        items: items.map(item => ({ ...item, name: item.name.trim(), price: Number(item.price), quantity: Number(item.quantity) })),
      })
      formElement.reset()
      setItems([])
      setError('')
      setReceipt(result)
    } catch (error) {
      setError(error.message)
    } finally {
      setIssuing(false)
    }
  }
  return <>
    <form className="counter-grid" onSubmit={submit}>
      <section className="panel counter-person">
        <div className="panel-heading"><h2>Congregant</h2></div>
        <label>Registered congregant<select name="person"><option value="">Walk-in</option>{rowsOf(mosque, 'people').map(row => <option key={row.id} value={row.id}>{row.name}</option>)}</select></label>
        <label>Walk-in name<input name="guest" placeholder="Optional" /></label>
        <label>Payment method<select name="method">{['Cash', 'UPI', 'Card', 'Bank transfer'].map(method => <option key={method}>{method}</option>)}</select></label>
      </section>
      <section className="panel receipt-editor">
        <div className="panel-heading"><h2>Receipt</h2><button type="button" className="button secondary" onClick={() => add()}><Plus size={16} /> Custom item</button></div>
        {items.length ? <div className="receipt-lines">{items.map(item => <div className="receipt-line" key={item.id}>
          <label>Item<input value={item.name} required onChange={event => update(item.id, 'name', event.target.value)} /></label>
          <label>Unit price<input type="number" min="0.01" step="0.01" required value={item.price} onChange={event => update(item.id, 'price', event.target.value)} /></label>
          <label>Qty<input type="number" min="1" step="1" required value={item.quantity} onChange={event => update(item.id, 'quantity', event.target.value)} /></label>
          <button type="button" className="icon-button danger" aria-label="Remove item" onClick={() => setItems(current => current.filter(row => row.id !== item.id))}><Trash2 size={16} /></button>
        </div>)}</div> : <div className="receipt-empty"><ReceiptText size={30} /><p>Add a quick item or enter a custom line.</p></div>}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="receipt-total"><span>Total received</span><strong>{rupees(amount)}</strong></div>
        <button className="button primary full" disabled={issuing}>Issue receipt</button>
      </section>
      <section className="panel">
        <div className="panel-heading"><h2>Quick items</h2></div>
        <div className="shortcuts">{shortcuts.map(([name, price], index) => <button key={index} type="button" onClick={() => add(name, price)}><span>{name}</span><strong>{rupees(price)}</strong></button>)}</div>
      </section>
    </form>
    {receipt && <Receipt mosque={mosque} receipt={receipt} onClose={() => setReceipt(null)} />}
  </>
}

function receiptName(mosque, receipt) {
  return receipt.payer || (receipt.person ? referenceName(mosque, 'people', receipt.person) : receipt.guest)
}

export function exportReceipts(mosque, rows = rowsOf(mosque, 'receipts')) {
  downloadCsv('receipts', ['Receipt', 'Date', 'Congregant', 'Payment method', 'Total'], rows.map(row => [
    row.number, row.date, receiptName(mosque, row), row.method, receiptTotal(row),
  ]))
}

export function ReceiptLedger({ mosque }) {
  const [receipt, setReceipt] = useState(null)
  const [date, setDate] = useState('')
  const rows = rowsOf(mosque, 'receipts').filter(row => !date || row.date === date)
  return <section className="panel">
    <div className="panel-heading register-heading"><h2>Receipt ledger</h2><div className="toolbar">
      <input type="date" aria-label="Filter receipts by date" value={date} onChange={event => setDate(event.target.value)} />
      <button className="button secondary" onClick={() => exportReceipts(mosque, rows)}><Download size={16} /> CSV</button>
    </div></div>
    <Table headers={['Receipt', 'Date', 'Congregant', 'Payment method', 'Total', '']}>
      {rows.length ? rows.map(row => <tr key={row.id}><td>{row.number}</td><td>{formatDate(row.date)}</td><td>{receiptName(mosque, row)}</td><td>{row.method}</td><td>{rupees(receiptTotal(row))}</td><td><button className="button secondary" onClick={() => setReceipt(row)}>View</button></td></tr>) : null}
    </Table>
    {receipt && <Receipt mosque={mosque} receipt={receipt} onClose={() => setReceipt(null)} />}
  </section>
}

function Receipt({ receipt, mosque, onClose }) {
  return <Modal title="Donation receipt" onClose={onClose}>
    <article className="print-receipt">
      <h2>{mosque.name}</h2>
      <p>{mosque.location}</p>
      <p><strong>{receipt.number}</strong> · {formatDate(receipt.date)}</p>
      <p>Received from {receiptName(mosque, receipt)} via {receipt.method}</p>
      <Table headers={['Item', 'Quantity', 'Amount']}>{receipt.items.map(item => <tr key={item.id}><td>{item.name}</td><td>{item.quantity}</td><td>{rupees(item.price * item.quantity)}</td></tr>)}</Table>
      <div className="receipt-total"><span>Total received</span><strong>{rupees(receiptTotal(receipt))}</strong></div>
    </article>
    <div className="form-actions"><button className="button secondary" onClick={onClose}>Close</button><button className="button primary" onClick={() => window.print()}><Printer size={16} /> Print receipt</button></div>
  </Modal>
}
