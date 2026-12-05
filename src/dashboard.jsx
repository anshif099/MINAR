import React, { useState } from 'react'
import { ArrowDownRight, ArrowRight, ArrowUpRight, CalendarDays, ChevronRight, CircleDollarSign, Download, HandCoins, Users } from 'lucide-react'
import { collections, modules, references } from './modules.js'
import { financials, localDate, rowsOf } from './store.js'
import { displayValue, downloadCsv, formatDate, rupees, Table } from './records.jsx'
import { exportReceipts } from './counter.jsx'
import { MasjidIcon } from './masjid-icons.jsx'

export function Heading({ title, description, arabic, moduleKey, photo, children }) {
  return <div className={`page-heading${photo ? ' workspace-module-heading' : ''}`}>
    {photo && <img src={`/images/${photo}.webp`} alt="" />}
    <div>{arabic && <span className="workspace-arabic" lang="ar" dir="rtl"><MasjidIcon moduleKey={moduleKey} size={19} />{arabic}</span>}<h1>{title}</h1><p>{description}</p></div>{children}
  </div>
}

export function Metrics({ metrics }) {
  return <div className="metrics">{metrics.map(([label, value, hint, Icon = CircleDollarSign, arabic]) => <article className="metric" key={label}>
    <div className="metric-top"><span>{label}{arabic && <span className="metric-arabic" lang="ar" dir="rtl">{arabic}</span>}</span><span className="metric-icon"><Icon size={18} /></span></div>
    <strong>{value}</strong>{hint && <small>{hint}</small>}
  </article>)}</div>
}

export function PrayerList({ mosque }) {
  const prayers = rowsOf(mosque, 'prayers').toSorted((a, b) => a.time.localeCompare(b.time))
  const now = new Date().toTimeString().slice(0, 5)
  const next = prayers.find(prayer => prayer.time >= now)
  return prayers.length ? <div className="prayer-list">{prayers.map(row => <div className={row.id === next?.id ? 'next-prayer' : ''} key={row.id}>
    <span>{row.name} {row.id === next?.id && <small>Next</small>}</span><strong>{row.time}</strong>
  </div>)}</div> : <p className="empty">Add prayer times in the Mosque module.</p>
}

function FinancialChart({ mosque, range }) {
  const today = new Date()
  const days = Array.from({ length: range }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - range + index + 1)
    const key = localDate(date)
    return { key, label: date.toLocaleDateString('en-IN', range === 7 ? { weekday: 'short' } : { day: 'numeric' }), ...financials(mosque, row => row.date === key) }
  })
  const peak = Math.max(1000, ...days.flatMap(day => [day.income, day.expenses]))
  const step = Math.ceil(peak / 4000) * 1000
  const limit = step * 4
  return <div className="chart">
    <div className="chart-axis">{[4, 3, 2, 1, 0].map(value => <span key={value}>{rupees(value * step)}</span>)}</div>
    <div className="chart-columns">{days.map((day, index) => <div className="chart-day" key={day.key} title={`${formatDate(day.key)} · Income ${rupees(day.income)} · Expenses ${rupees(day.expenses)}`}>
      <div className="chart-bars"><span style={{ height: `${day.income / limit * 100}%` }} /><span style={{ height: `${day.expenses / limit * 100}%` }} /></div>
      <span className="chart-label">{range === 7 || index % 5 === 0 || index === days.length - 1 ? day.label : ' '}</span>
    </div>)}</div>
  </div>
}

export function Dashboard({ mosque }) {
  const [range, setRange] = useState(7)
  const today = localDate()
  const month = financials(mosque, row => row.date.startsWith(today.slice(0, 7)))
  const events = rowsOf(mosque, 'events').filter(row => row.date >= today && row.status === 'Planned').toSorted((a,b) => a.date.localeCompare(b.date)).slice(0, 4)
  const hijri = new Intl.DateTimeFormat('en-IN-u-ca-islamic-umalqura', { dateStyle: 'long' }).format(new Date())
  return <>
    <section className="welcome mosque-dashboard-hero">
      <img src="/images/masjid-hero.webp" alt="" />
      <div><div className="welcome-date"><CalendarDays size={15} /> {formatDate(today)} <span>·</span> {hijri}</div>
        <div className="dashboard-greeting" lang="ar" dir="rtl">السلام عليكم</div>
        <h1>Assalamu Alaikum</h1><p>Here’s what’s happening at {mosque.name}.</p></div>
      <a className="button hero-button" href="#counter"><MasjidIcon moduleKey="counter" size={18} /> Open counter <ArrowRight size={17} /></a>
    </section>
    <Metrics metrics={[
      ['Monthly income', rupees(month.income), 'Income recorded this month', ArrowUpRight, 'الإيرادات الشهرية'],
      ['Monthly expenses', rupees(month.expenses), 'Expenses recorded this month', ArrowDownRight, 'المصروفات الشهرية'],
      ['Donations', rupees(month.giving), 'Direct and counter contributions', HandCoins, 'التبرعات'],
      ['Congregants', rowsOf(mosque, 'people').length, 'Registered in the directory', Users, 'المصلون'],
    ]} />
    <div className="dashboard-grid">
      <section className="panel finance-panel">
        <div className="panel-heading"><div><span className="workspace-arabic" lang="ar" dir="rtl">ملخص الحسابات</span><h2>Financial overview</h2><p>Income and expenses by day</p></div><select aria-label="Chart period" value={range} onChange={event => setRange(Number(event.target.value))}><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select></div>
        <FinancialChart mosque={mosque} range={range} />
        <div className="legend"><span><i /> Income</span><span><i /> Expenses</span></div>
      </section>
      <section className="panel mosque-prayer-panel"><div className="dashboard-panel-photo"><img src="/images/prayer-hall.webp" alt="" /></div><div className="panel-heading"><div><span className="workspace-arabic" lang="ar" dir="rtl">مواقيت الصلاة</span><h2>Prayer schedule</h2><p>Local mosque timings</p></div><span className="metric-icon"><MasjidIcon moduleKey="mosque" size={20} /></span></div>
        <PrayerList mosque={mosque} /><a className="panel-link" href="#mosque">Manage prayer times <ChevronRight size={16} /></a>
      </section>
      <section className="panel"><div className="panel-heading"><div><span className="workspace-arabic" lang="ar" dir="rtl">البرامج القادمة</span><h2>Upcoming programmes</h2><p>Events on the mosque calendar</p></div><a className="button secondary" href="#events">View calendar <ChevronRight size={15} /></a></div>
        <Table headers={['Programme', 'Date', 'Time', 'Venue']} empty="No upcoming programmes.">
          {events.length ? events.map(event => <tr key={event.id}><td>{event.name}</td><td>{formatDate(event.date)}</td><td>{event.time}</td><td>{event.venue}</td></tr>) : null}
        </Table>
      </section>
      <section className="panel"><div className="dashboard-panel-photo"><img src="/images/community-giving.webp" alt="" /></div><div className="panel-heading"><div><span className="workspace-arabic" lang="ar" dir="rtl">روابط سريعة</span><h2>Quick access</h2></div></div><div className="quick-access">
        {['congregants', 'charity', 'reports'].map(key => {
          const { label } = modules[key]
          return <a href={`#${key}`} key={key}><span className="metric-icon"><MasjidIcon moduleKey={key} size={17} /></span>{label}<ChevronRight size={16} /></a>
        })}
      </div></section>
    </div>
  </>
}

export function Reports({ mosque }) {
  const [period, setPeriod] = useState('')
  const entries = Object.values(collections)
  const [register, setRegister] = useState('receipts')
  const matches = row => !period || row.date?.startsWith(period)
  const summary = financials(mosque, matches)
  function exportRegister() {
    const rows = rowsOf(mosque, register)
    const fields = collections[register].fields
    const matching = register === 'receipts' || fields.some(field => field.key === 'date') ? rows.filter(matches) : rows
    if (register === 'receipts') return exportReceipts(mosque, matching)
    downloadCsv(register, fields.map(field => field.label), matching.map(row => fields.map(field => references[field.type]
      ? displayValue(mosque, field, row[field.key]) : row[field.key])))
  }
  return <>
    <div className="report-filter"><label>Reporting month <input type="month" value={period} onChange={event => setPeriod(event.target.value)} /></label><button className="button secondary" onClick={() => setPeriod('')}>All time</button></div>
    <Metrics metrics={[
      ['Income', rupees(summary.income), 'Cash book, paid invoices and contributions'],
      ['Expenses', rupees(summary.expenses), 'Cash book and charity distributions'],
      ['Net balance', rupees(summary.balance), 'Income less expenses'],
      ['Contributions', rupees(summary.giving), 'Direct donations and counter receipts'],
    ]} />
    <section className="panel"><div className="panel-heading"><h2>Export reports</h2></div><div className="toolbar">
      <select aria-label="Choose register" value={register} onChange={event => setRegister(event.target.value)}>{entries.map(entry => <option value={entry.key} key={entry.key}>{entry.label}</option>)}</select>
      <button className="button primary" onClick={exportRegister}><Download size={16} /> Export register</button>
      <button className="button secondary" onClick={() => downloadCsv('financial-summary', ['Period', 'Income', 'Expenses', 'Net balance', 'Contributions'], [[period || 'All time', summary.income, summary.expenses, summary.balance, summary.giving]])}><Download size={16} /> Financial summary</button>
    </div></section>
  </>
}
