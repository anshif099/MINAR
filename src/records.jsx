import React, { useEffect, useRef, useState } from 'react'
import { Download, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { references } from './modules.js'
import { localDate, rowsOf, stockBalance } from './store.js'

export const currency = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })
export const rupees = value => currency.format(value || 0)
export const formatDate = value => value ? new Date(value.length === 10 ? `${value}T12:00:00` : value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export function downloadCsv(filename, headers, rows) {
  const escape = value => {
    let text = String(value ?? '')
    if (typeof value === 'string' && /^[\s]*[=+@-]|^[\t\r\n]/.test(text)) text = "'" + text
    return `"${text.replaceAll('"', '""')}"`
  }
  const csv = [headers, ...rows].map(row => row.map(escape).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function referenceName(mosque, collection, id) {
  return rowsOf(mosque, collection).find(row => row.id === id)?.name ?? (id || '—')
}

export function displayValue(mosque, field, value) {
  if (value === '' || value == null) return '—'
  if (references[field.type]) return referenceName(mosque, references[field.type], value)
  if (field.type === 'money') return rupees(value)
  if (field.type === 'date') return formatDate(value)
  return value
}

export function Modal({ title, onClose, children }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog ref={dialog} className="modal-shell" aria-label={title} onCancel={event => {
    event.preventDefault()
    onClose()
  }}>
    <div className="modal-card">
      <div className="panel-heading"><h2>{title}</h2><button type="button" className="icon-button" aria-label="Close" onClick={onClose}><X size={20} /></button></div>
      {children}
    </div>
  </dialog>
}

export function Editor({ title, fields, record, mosque, onSave, onClose }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  async function submit(event) {
    event.preventDefault()
    if (saving) return
    const form = new FormData(event.currentTarget)
    const values = Object.fromEntries(fields.map(field => {
      const value = String(form.get(field.key) ?? '').trim()
      return [field.key, ['money', 'count'].includes(field.type) ? Number(value) : value]
    }))
    try {
      if (fields.some(field => field.type === 'text' && !values[field.key])) throw new Error('Enter all required fields.')
      setSaving(true)
      await onSave({ ...record, ...values })
      onClose()
    } catch (error) {
      setError(error.message)
      setSaving(false)
    }
  }
  return <Modal title={title} onClose={onClose}>
    <form className="editor" onSubmit={submit}>
      {fields.map((field, index) => {
        const { key, label, type } = field
        const source = references[type]
        const options = source ? rowsOf(mosque, source).map(row => [row.id, row.name]) : field.options?.map(option => [option, option])
        const value = record?.[key] ?? (key === 'date' ? localDate() : field.options?.[0] ?? '')
        const optionalDate = key === 'paidOn' || (key === 'due' && !fields.some(field => field.type === 'room'))
        const required = !['optional', 'textarea', 'email', 'url', 'bankAccount'].includes(type) && !optionalDate
        const inputType = type === 'money' || type === 'count' ? 'number' : type === 'optional' ? 'text' : type
        const attrs = { name: key, defaultValue: value, required, autoFocus: index === 0 }
        return <label key={key} className={type === 'textarea' ? 'wide' : ''}>{label}
          {options ? <select {...attrs}><option value="">Select {label.toLowerCase()}</option>{options.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select>
            : type === 'textarea' ? <textarea {...attrs} rows={3} />
              : <input {...attrs} type={inputType} min={inputType === 'number' ? 0 : undefined} step={type === 'money' ? '0.01' : undefined} />}
        </label>
      })}
      {error && <p className="error wide" role="alert">{error}</p>}
      <div className="form-actions wide"><button type="button" className="button secondary" onClick={onClose} disabled={saving}>Cancel</button><button className="button primary" disabled={saving}>Save record</button></div>
    </form>
  </Modal>
}

export function Table({ headers, children, empty }) {
  return <div className="table-scroll"><table><thead><tr>{headers.map((heading, index) => <th key={index} scope="col">{heading}</th>)}</tr></thead><tbody>{children || <tr><td className="empty" colSpan={headers.length}>{empty || 'No records yet.'}</td></tr>}</tbody></table></div>
}

export function Register({ schema, mosque, onSave, onDelete }) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')
  const columns = schema.fields.filter(field => field.type !== 'textarea')
  const withBalance = schema.key === 'stock'
  const rows = rowsOf(mosque, schema.key).filter(row => schema.fields.some(field =>
    String(displayValue(mosque, field, row[field.key])).toLowerCase().includes(query.trim().toLowerCase())))
  const exportRows = () => downloadCsv(schema.key, [...schema.fields.map(field => field.label), ...(withBalance ? ['Stock on hand'] : [])], rows.map(row => [
    ...schema.fields.map(field => references[field.type] ? displayValue(mosque, field, row[field.key]) : row[field.key]),
    ...(withBalance ? [stockBalance(mosque, row)] : []),
  ]))
  return <section className="panel">
    <div className="panel-heading register-heading">
      <h2>{schema.label}</h2>
      <div className="toolbar">
        <label className="search"><Search size={16} /><input aria-label="Search records" placeholder="Search records" value={query} onChange={event => setQuery(event.target.value)} /></label>
        <button className="button secondary" onClick={exportRows}><Download size={16} /> CSV</button>
        <button className="button primary" onClick={() => setEditing({})}><Plus size={17} /> Add record</button>
      </div>
    </div>
    <Table headers={[...columns.map(field => field.label), ...(withBalance ? ['Stock on hand'] : []), 'Actions']} empty={query ? 'No matching records.' : undefined}>
      {rows.length ? rows.map(row => <tr key={row.id}>
        {columns.map(field => <td key={field.key}>{field.key === 'status' ? <span className="badge" data-status={row.status}>{row.status}</span> : displayValue(mosque, field, row[field.key])}</td>)}
        {withBalance && <td><span className="badge" data-status={stockBalance(mosque, row) <= row.reorder ? 'Low stock' : 'Active'}>{stockBalance(mosque, row)}</span></td>}
        <td><div className="row-actions"><button className="icon-button" aria-label="Edit record" onClick={() => setEditing(row)}><Pencil size={16} /></button><button className="icon-button danger" aria-label="Delete record" onClick={() => { setDeleting(row); setError('') }}><Trash2 size={16} /></button></div></td>
      </tr>) : null}
    </Table>
    {editing && <Editor title={editing.id ? 'Edit record' : 'Add record'} fields={schema.fields} record={editing} mosque={mosque} onSave={onSave} onClose={() => setEditing(null)} />}
    {deleting && <Modal title="Delete record" onClose={() => setDeleting(null)}>
      <p>Remove this record from the {schema.label.toLowerCase()}?</p>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="form-actions"><button className="button secondary" disabled={removing} onClick={() => setDeleting(null)}>Cancel</button><button className="button destructive" disabled={removing} onClick={async () => {
        setRemoving(true)
        try { await onDelete(deleting.id); setDeleting(null) } catch (error) { setError(error.message) } finally { setRemoving(false) }
      }}>Delete record</button></div>
    </Modal>}
  </section>
}
