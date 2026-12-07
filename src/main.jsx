import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, Building2, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleUserRound, Globe, LockKeyhole, LogOut, MapPin, Menu, Plus, ScrollText, Settings, Smartphone, X } from 'lucide-react'
import { collections, groups, modules, mosqueFields, quickItems, references } from './modules.js'
import { createMosqueLoginId, credentials, financials, findMosqueByLogin, getSession, loadWorkspace, localDate, log, removeRecord, rowsOf, SESSION_KEY, stockBalance, STORAGE_KEY, total, upsertRecord } from './store.js'
import { downloadCsv, Editor, formatDate, Register, rupees, Table } from './records.jsx'
import { Counter, ReceiptLedger } from './counter.jsx'
import { Dashboard, Heading, Metrics, PrayerList, Reports } from './dashboard.jsx'
import { MasjidIcon } from './masjid-icons.jsx'
import './styles.css'

const defaultShortcuts = () => quickItems.map(([name, amount], index) => ({ id: `default-${index}`, name, amount }))

function readWorkspace() {
  const workspace = loadWorkspace()
  for (const mosque of workspace.mosques) mosque.records.quickItems ??= defaultShortcuts()
  return workspace
}

function Brand() {
  return <div className="brand"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 44" fill="none">
    <path d="M4 40V21L20 8l16 13v19M12 40V28c0-5 5-7 8-11 3 4 8 6 8 11v12M17 40v-9h6v9" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" />
    <path d="M24 2a5 5 0 1 1-7-2 5 5 0 0 0 7 2Z" fill="currentColor" />
  </svg></span><div><strong>MINAR</strong><small>MOSQUE MANAGEMENT</small></div></div>
}

const landingFeatures = [
  ['counter', 'شباك الاستقبال'], ['billing', 'الفوترة'], ['mosque', 'إدارة المسجد'],
  ['congregants', 'المصلون'], ['membership', 'العضوية'], ['charity', 'التبرعات والصدقات'],
  ['accounts', 'الحسابات'], ['assets', 'أصول الوقف'], ['rooms', 'دار الضيافة'],
  ['madrasa', 'المدرسة'], ['store', 'المخزون'], ['deposits', 'الودائع الثابتة'],
]
const moduleArabic = {
  ...Object.fromEntries(landingFeatures),
  khidmah: 'خدمات المسجد', events: 'الفعاليات والزوار', staff: 'الموظفون والمتطوعون',
  website: 'موقع المسجد', reports: 'التقارير', audit: 'سجل النشاط',
}
const modulePhotos = {
  counter: 'workflow-receipt', accounts: 'workflow-accounts', khidmah: 'workflow-booking',
  membership: 'community-giving', billing: 'workflow-receipt', congregants: 'community-giving',
  madrasa: 'quran-learning', charity: 'community-giving', events: 'prayer-hall',
  staff: 'workflow-booking', reports: 'workflow-accounts', deposits: 'workflow-accounts',
}

function LandingFeatureIcon({ moduleKey }) {
  return <span className="masjid-feature-icon" aria-hidden="true">
    <MasjidIcon moduleKey={moduleKey} size={26} />
  </span>
}

const dashboardPreviews = [
  { key: 'mosque', title: 'Prayer schedule', arabic: 'مواقيت الصلاة', detail: 'View the five daily prayer times in the mosque workspace.' },
  { key: 'counter', title: 'Donation receipts', arabic: 'إيصالات التبرعات', detail: 'Issue numbered receipts for Sadaqah, Zakat and other contributions.' },
  { key: 'accounts', title: 'Financial overview', arabic: 'ملخص الحسابات', detail: 'Review income, expenses and the mosque’s operating balance.' },
  { key: 'congregants', title: 'Community directory', arabic: 'دليل المصلين', detail: 'Keep congregant and household records together.' },
]

function PublicDashboardPreview({ prayers }) {
  const [activeKey, setActiveKey] = useState('mosque')
  const active = dashboardPreviews.find(preview => preview.key === activeKey)
  const entries = {
    mosque: prayers,
    counter: [['Receipt', 'MIN-00001'], ['Contribution', 'Sadaqah'], ['Amount', '₹500']],
    accounts: [['Income', '₹13,000'], ['Expenses', '₹2,250'], ['Balance', '₹10,750']],
    congregants: [['Congregants', '24'], ['Households', '12'], ['Active members', '20']],
  }
  return <section className="landing-dashboard" id="dashboard" aria-labelledby="preview-title">
    <div className="landing-wrap landing-split">
      <div className="preview-intro">
        <p lang="ar" dir="rtl">لوحة إدارة المسجد</p>
        <h2 id="preview-title">Inside the masjid workspace</h2>
        <p>Select an arch to explore a sample of the day-to-day tools at Masjid An-Noor.</p>
        <a href="/login" className="button hero-button">Open workspace <ArrowRight size={16} /></a>
      </div>
      <div className="landing-preview">
        <div className="landing-preview-heading"><LandingFeatureIcon moduleKey="mosque" /><div><strong>Masjid An-Noor</strong><small lang="ar" dir="rtl">مسجد النور</small></div></div>
        <div className="landing-preview-grid" role="group" aria-label="Dashboard previews">
          {dashboardPreviews.map(({ key, title, arabic }) => <button type="button" key={key} aria-pressed={activeKey === key} aria-controls="dashboard-preview-panel" onClick={() => setActiveKey(key)}>
            <LandingFeatureIcon moduleKey={key} />
            <span lang="ar" dir="rtl">{arabic}</span>
            <strong>{title}</strong>
          </button>)}
        </div>
        <div className="preview-detail" id="dashboard-preview-panel" aria-live="polite">
          <div className="preview-detail-heading"><h3>{active.title}</h3><small>Sample data</small></div>
          <p>{active.detail}</p>
          <dl>{entries[activeKey].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        </div>
      </div>
    </div>
  </section>
}

const mosqueBenefits = [
  ['مساحات عمل مستقلة', 'Separate mosque workspaces', 'Switch between mosques while keeping their registers and receipts separate.'],
  ['الإيصالات والتقارير', 'Printable receipts and CSV reports', 'Issue numbered counter receipts and export registers or financial summaries.', ScrollText],
  ['الإدارة عبر الهاتف', 'Mobile-friendly administration', 'Update records and review mosque operations from your phone or desktop.', Smartphone],
]

function useScrollReveal() {
  const section = useRef(null)
  const [revealed, setRevealed] = useState(false)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setRevealed(true)
      observer.disconnect()
    }, { rootMargin: '0px 0px -48px' })
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])
  return [section, revealed]
}

function WhyMinar() {
  const [section, revealed] = useScrollReveal()
  return <section ref={section} className="masjid-benefits" id="why-minar" aria-labelledby="why-minar-title" data-revealed={revealed}>
    <div className="landing-wrap">
      <div className="masjid-feature-heading">
        <p lang="ar" dir="rtl">لماذا منار؟</p>
        <h2 id="why-minar-title">Why choose MINAR?</h2>
      </div>
      <div className="masjid-benefit-grid">
        {mosqueBenefits.map(([arabic, title, copy, Icon]) => <article className="masjid-benefit-card" key={title}>
          {Icon ? <span className="masjid-feature-icon" aria-hidden="true"><Icon size={26} strokeWidth={1.45} /></span> : <LandingFeatureIcon moduleKey="mosque" />}
          <p className="masjid-feature-arabic" lang="ar" dir="rtl">{arabic}</p>
          <h3>{title}</h3>
          <p className="masjid-feature-copy">{copy}</p>
        </article>)}
      </div>
    </div>
  </section>
}

const mosqueWorkflow = [
  ['congregants', 'Register a congregant', 'تسجيل المصلين', 'quran-learning', 'Create a record for a congregant and their household.'],
  ['khidmah', 'Book a service', 'حجز خدمة', 'workflow-booking', 'Add the booking to the mosque’s service register.'],
  ['billing', 'Create an invoice', 'إصدار فاتورة', 'workflow-receipt', 'Record the amount, due date, and payment status.'],
  ['charity', 'Record a donation', 'تسجيل تبرع', 'community-giving', 'Log contributions to Sadaqah, Zakat, and other funds.'],
  ['accounts', 'Review accounts', 'مراجعة الحسابات', 'workflow-accounts', 'Review income, expenses, and the mosque’s balance.'],
  ['reports', 'Export reports', 'تصدير التقارير', 'prayer-hall', 'Download financial summaries and registers for review.'],
]

function MosqueWorkflow() {
  const [section, revealed] = useScrollReveal()
  return <section ref={section} className="masjid-workflow" id="workflow" aria-labelledby="workflow-title" data-revealed={revealed}>
    <div className="landing-wrap">
      <div className="masjid-feature-heading">
        <p lang="ar" dir="rtl">سير العمل في المسجد</p>
        <h2 id="workflow-title">Mosque operations workflow</h2>
      </div>
      <ol className="mosque-workflow-grid">
        {mosqueWorkflow.map(([key, title, arabic, photo, copy], index) => <li key={key} className="mosque-workflow-step" style={{ '--step-delay': `${index * 75}ms` }}>
          <div className="mosque-workflow-image"><img src={`/images/${photo}.webp`} alt="" loading="lazy" /></div>
          <span className="mosque-workflow-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <div className="mosque-workflow-copy">
            <p className="masjid-feature-arabic" lang="ar" dir="rtl">{arabic}</p>
            <h3>{title}</h3>
            <p className="masjid-feature-copy">{copy}</p>
          </div>
        </li>)}
      </ol>
    </div>
  </section>
}

const demoFeedback = [
  ['Mosque administrator', 'إدارة المسجد', 'I can check the prayer schedule and upcoming programmes from the same workspace.'],
  ['Mosque treasurer', 'أمين الصندوق', 'Numbered receipts and CSV exports make it easier to review what came in at the counter.'],
  ['Madrasa coordinator', 'إدارة المدرسة', 'Having enrolment, attendance, and Quran progress together helps me prepare for classes.'],
]

function AdministratorFeedback() {
  const [index, setIndex] = useState(0)
  const [role, arabic, quote] = demoFeedback[index]
  const move = step => setIndex(current => (current + step + demoFeedback.length) % demoFeedback.length)
  return <section className="masjid-feedback" id="feedback" aria-labelledby="feedback-title">
    <div className="landing-wrap">
      <div className="masjid-feature-heading"><p lang="ar" dir="rtl">آراء الإداريين</p><h2 id="feedback-title">Administrator feedback</h2></div>
      <div className="feedback-arch">
        <p className="feedback-label">Illustrative demo feedback</p>
        <div className="feedback-quote-area" aria-live="polite">
          <figure className="feedback-quote" key={index}>
            <blockquote>“{quote}”</blockquote>
            <figcaption><span lang="ar" dir="rtl">{arabic}</span><strong>{role}</strong></figcaption>
          </figure>
        </div>
        <div className="feedback-controls">
          <button type="button" className="icon-button" aria-label="Previous feedback" onClick={() => move(-1)}><ChevronLeft size={19} /></button>
          <span aria-label={`Example ${index + 1} of ${demoFeedback.length}`}>{index + 1} / {demoFeedback.length}</span>
          <button type="button" className="icon-button" aria-label="Next feedback" onClick={() => move(1)}><ChevronRight size={19} /></button>
        </div>
      </div>
    </div>
  </section>
}

const demoPlans = [
  { name: 'Essential', arabic: 'الأساسية', price: '₹499', icon: 'mosque', features: ['Mosque profile and prayer schedule', 'Congregant records', 'Counter receipts'], route: 'mosque' },
  { name: 'Community', arabic: 'المجتمع', price: '₹999', icon: 'madrasa', features: ['Everything in Essential', 'Membership and Madrasa', 'Billing, accounts, and CSV reports'], route: 'membership' },
  { name: 'Institution', arabic: 'المؤسسية', price: '₹1,999', icon: 'assets', features: ['Everything in Community', 'Separate mosque workspaces', 'Waqf assets, inventory, and activity log'], route: 'assets' },
]

function DemoPricing() {
  const [section, revealed] = useScrollReveal()
  return <section ref={section} className="masjid-pricing" id="pricing" aria-labelledby="pricing-title" data-revealed={revealed}>
    <div className="landing-wrap">
      <div className="masjid-feature-heading"><p lang="ar" dir="rtl">الباقات والأسعار</p><h2 id="pricing-title">Demo packages</h2></div>
      <p className="demo-pricing-note">Illustrative monthly pricing. Every module is available in the local demo.</p>
      <div className="demo-plan-grid">{demoPlans.map(({ name, arabic, price, icon, features, route }, index) => <article className="demo-plan" key={name} data-featured={index === 1} style={{ '--step-delay': `${index * 90}ms` }}>
        <LandingFeatureIcon moduleKey={icon} />
        <p lang="ar" dir="rtl">{arabic}</p><h3>{name}</h3>
        <p className="demo-plan-price"><strong>{price}</strong> <span>/ month</span></p>
        <ul>{features.map(feature => <li key={feature}><Check size={16} aria-hidden="true" /> {feature}</li>)}</ul>
        <a href={`/login#${route}`} className={`button ${index === 1 ? 'hero-button' : 'secondary'}`} aria-label={`Explore the ${name} demo`}>Explore demo <ArrowRight size={16} /></a>
      </article>)}</div>
    </div>
  </section>
}

function MasjidFooter({ links }) {
  return <footer className="landing-footer masjid-footer">
    <div className="landing-wrap masjid-footer-content">
      <div className="footer-mosque" aria-hidden="true"><i /><i /><i /></div>
      <a href="/" className="footer-brand" aria-label="MINAR home"><Brand /></a>
      <p lang="ar" dir="rtl">منار لإدارة المساجد</p>
      <nav aria-label="Footer navigation">{links.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}<a href="/login">Sign in <ArrowRight size={15} /></a></nav>
    </div>
  </footer>
}

function Landing() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView()
    const timer = setInterval(() => setNow(new Date()), 1000 * 15)
    return () => clearInterval(timer)
  }, [])
  const timeZone = 'Asia/Kolkata'
  const arabicDate = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', { dateStyle: 'long', timeZone }).format(now)
  const hijriDate = new Intl.DateTimeFormat('en-IN-u-ca-islamic-umalqura', { dateStyle: 'long', timeZone }).format(now)
  const civilDate = new Intl.DateTimeFormat('en-IN', { dateStyle: 'full', timeZone }).format(now)
  const localTime = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(now)
  const prayers = [['Fajr', '05:18'], ['Dhuhr', '12:25'], ['Asr', '15:48'], ['Maghrib', '18:19'], ['Isha', '19:32']]
  const nextPrayer = prayers.find(([, time]) => time >= localTime)
  const links = [['Features', 'features'], ['Dashboard', 'dashboard'], ['Workflow', 'workflow'], ['Pricing', 'pricing']]
  return <div className="landing masjid-landing">
    <div className="landing-masthead">
      <header className="landing-header landing-wrap">
        <a href="/" aria-label="MINAR home"><Brand /></a>
        <nav aria-label="Public navigation">{links.map(([label, id]) => <a key={id} href={`#${id}`} className="landing-nav-link">{label}</a>)}<a href="/login" className="button hero-button">Sign in <ArrowRight size={16} /></a></nav>
      </header>
      <main>
        <section className="masjid-hero" aria-labelledby="landing-title">
          <img className="masjid-hero-image" src="/images/masjid-hero.webp" alt="Sandstone mosque with a domed roof and palm trees at sunrise" fetchPriority="high" />
          <div className="landing-wrap masjid-intro">
            <p className="masjid-date"><CalendarDays size={15} /> {civilDate}</p>
            <h1 id="landing-title" lang="ar" dir="rtl">{arabicDate}</h1>
            <p className="hijri-translation">{hijriDate}</p>
          </div>
        </section>
        <div className="landing-wrap prayer-wrap">
          <section className="public-prayers" aria-labelledby="public-prayer-title">
            <div className="public-prayers-intro">
              <h2 id="public-prayer-title">Daily prayer schedule</h2>
              <p><MapPin size={15} /> Masjid An-Noor · Kozhikode</p>
              <small>Sample timings · IST</small>
            </div>
            <dl>{prayers.map(([name, time]) => <div key={name} className={nextPrayer?.[0] === name ? 'up-next' : ''}>
              <dt>{name}</dt><dd>{time}</dd>{nextPrayer?.[0] === name && <span>Next</span>}
            </div>)}</dl>
          </section>
        </div>
        <section className="landing-community" aria-labelledby="community-title">
          <div className="landing-wrap">
            <h2 id="community-title">Life at the masjid</h2>
            <div className="community-grid">
              {[
                ['learn', 'Quran & learning', 'Madrasa classes, student records and Quran progress.'],
                ['prayer', 'Prayer & worship', 'Daily prayer schedules, Jumu’ah and mosque programmes.'],
                ['give', 'Giving & community', 'Sadaqah, zakat and support for local families.'],
              ].map(([key, label, copy]) => <article className="community-card" key={key}>
                <div className={`community-photo photo-${key}`} aria-hidden="true" /><div className="community-copy"><h3>{label}</h3><p>{copy}</p></div>
              </article>)}
            </div>
          </div>
        </section>
        <section className="masjid-features" id="features" aria-labelledby="features-title">
          <div className="landing-wrap">
            <div className="masjid-feature-heading">
              <p lang="ar" dir="rtl">خدمات المسجد</p>
              <h2 id="features-title">Masjid management features</h2>
            </div>
            <div className="masjid-feature-grid">{landingFeatures.map(([key, arabic]) => {
              const { label, description } = modules[key]
              return <article className="masjid-feature-card" key={key}>
                <LandingFeatureIcon moduleKey={key} />
                <p className="masjid-feature-arabic" lang="ar" dir="rtl">{arabic}</p>
                <h3>{label}</h3>
                <p className="masjid-feature-copy">{description}</p>
              </article>
            })}</div>
          </div>
        </section>
        <PublicDashboardPreview prayers={prayers} />
        <WhyMinar />
        <MosqueWorkflow />
        <AdministratorFeedback />
        <DemoPricing />
      </main>
    </div>
    <MasjidFooter links={links} />
  </div>
}

function Login({ onLogin, admin }) {
  const [error, setError] = useState('')
  function submit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try {
      if (admin) {
        if (form.get('username').trim() !== credentials.username || form.get('password') !== credentials.password) {
          return setError('The username or password is incorrect.')
        }
        onLogin({ role: 'superadmin' })
      } else {
        const mosque = findMosqueByLogin(readWorkspace(), form.get('loginId'))
        if (!mosque) return setError('No active mosque was found for this login ID.')
        onLogin({ role: 'mosque', mosqueId: mosque.id })
      }
    } catch {
      setError('Browser storage is unavailable. Enable local storage to continue.')
    }
  }
  return <main className="login masjid-login">
    <section className="login-brand"><img className="login-mosque-image" src="/images/masjid-hero.webp" alt="" fetchPriority="high" /><a className="login-home" href="/" aria-label="MINAR home"><Brand /></a><div><p className="login-arabic" lang="ar" dir="rtl">السلام عليكم</p><h1>Welcome to your<br />masjid workspace</h1></div><p className="login-local"><span /> Local workspace</p></section>
    <section className="login-form"><form onSubmit={submit}>
      <span className="masjid-feature-icon" aria-hidden="true"><LockKeyhole size={22} /></span><p className="login-form-arabic" lang="ar" dir="rtl">تسجيل الدخول</p><h2>{admin ? 'Superadmin sign in' : 'Sign in to MINAR'}</h2><p>{admin ? 'Sign in to manage mosque registrations and login access.' : 'Enter the login ID issued by your MINAR superadmin.'}</p>
      {admin ? <>
        <label>Username<input name="username" autoComplete="username" placeholder="Enter username" required /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" placeholder="Enter password" required /></label>
      </> : <label>Mosque login ID<input name="loginId" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="MIN-…" required /></label>}
      {error && <p className="error" role="alert">{error}</p>}
      <button className="button primary full">Sign in <ArrowRight size={18} /></button>
      <p className="demo-credentials"><a href={admin ? '/login' : '/superadmin'}>{admin ? 'Mosque sign in' : 'Superadmin sign in'}</a></p>
    </form></section>
  </main>
}

function useRoute() {
  const read = () => window.location.hash.slice(1).split('/')
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const update = () => setRoute(read())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  return route
}

function MosqueRegistry({ mosques, save, setAccess }) {
  const [editing, setEditing] = useState(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(null)
  async function changeAccess(mosque) {
    setError('')
    setPending(mosque.id)
    try {
      await setAccess(mosque.id, mosque.access === 'Active' ? 'Paused' : 'Active')
    } catch (error) {
      setError(error.message)
    } finally {
      setPending(null)
    }
  }
  return <>
    <Heading title="Mosque registry" description="Register mosques and manage their sign-in access." arabic="سجل المساجد" moduleKey="mosque" photo="masjid-hero"><button className="button primary" onClick={() => setEditing({})}><Plus size={18} /> Register mosque</button></Heading>
    {error && <p className="error" role="alert">{error}</p>}
    <div className="mosque-cards">{mosques.map(mosque => <article className="panel mosque-card" key={mosque.id}>
      <span className="metric-icon"><Building2 size={20} /></span><h2>{mosque.name}</h2><p><MapPin size={15} /> {mosque.location}</p>
      <p>Access <strong>{mosque.access || 'Not issued'}</strong></p>
      {mosque.loginId && <p>Login ID <code>{mosque.loginId}</code></p>}
      <div className="toolbar"><button className="button primary" disabled={pending !== null} onClick={() => changeAccess(mosque)}>{mosque.access === 'Active' ? 'Pause access' : mosque.loginId ? 'Enable access' : 'Issue login ID'}</button>
        <button className="button secondary" onClick={() => setEditing(mosque)}>Edit profile</button></div>
    </article>)}</div>
    {editing && <Editor title={editing.id ? 'Edit mosque profile' : 'Register mosque'} fields={mosqueFields} record={editing} onSave={save} onClose={() => setEditing(null)} />}
  </>
}

function WebsitePreview({ mosque, close }) {
  const today = localDate()
  const announcements = rowsOf(mosque, 'announcements').filter(row => row.status === 'Published' && row.date <= today)
  const media = rowsOf(mosque, 'media').filter(row => row.status === 'Published' && /^https?:\/\//i.test(row.url))
  return <div className="website-preview"><header><Brand /><button className="button secondary" onClick={close}>Back to workspace</button></header>
    <section className="welcome"><div><h1>{mosque.name}</h1><p>{mosque.location}</p></div></section>
    <div className="dashboard-grid">
      <section className="panel"><h2>Prayer schedule</h2><PrayerList mosque={mosque} /></section>
      <section className="panel"><h2>About the mosque</h2><p>{mosque.history || mosque.location}</p>{mosque.imam && <p>Imam · {mosque.imam}</p>}{mosque.facilities && <p>{mosque.facilities}</p>}{mosque.address && <p>{mosque.address}</p>}{mosque.phone && <p>{mosque.phone}</p>}{mosque.email && <p>{mosque.email}</p>}{/^https?:\/\//i.test(mosque.map) && <a href={mosque.map} target="_blank" rel="noreferrer">Open map</a>}</section>
      <section className="panel"><h2>Announcements</h2>{announcements.length ? announcements.map(row => <article className="public-entry" key={row.id}><strong>{row.name}</strong><p>{row.text}</p></article>) : <p>No published announcements.</p>}</section>
      <section className="panel"><h2>Programmes and media</h2>{rowsOf(mosque, 'events').filter(row => row.status === 'Planned' && row.date >= today).map(row => <p key={row.id}>{row.name} · {formatDate(row.date)} · {row.time}</p>)}{media.map(row => <p key={row.id}><a href={row.url} target="_blank" rel="noreferrer">{row.name}</a> · {row.type}</p>)}</section>
    </div>
  </div>
}

function moduleMetrics(page, mosque) {
  const rows = key => rowsOf(mosque, key)
  const today = localDate()
  const money = financials(mosque)
  const overdue = (records, end = today) => records.filter(row => row.due && row.due <= end).length
  switch (page) {
    case 'accounts': return [['Income', rupees(money.income)], ['Expenses', rupees(money.expenses)], ['Net balance', rupees(money.balance)], ['Bank accounts', rows('banks').length]]
    case 'khidmah': return [['Today’s bookings', rows('services').filter(row => row.date === today).length], ['Completed services', rows('services').filter(row => row.status === 'Completed').length], ['Today’s Imam duties', rows('roster').filter(row => row.date === today).length]]
    case 'membership': return [['Members', rows('members').length], ['Active', rows('members').filter(row => row.status === 'Active').length], ['Lapsed', rows('members').filter(row => row.status === 'Lapsed').length], ['Renewals this month', rows('members').filter(row => row.renewal?.startsWith(today.slice(0, 7))).length]]
    case 'billing': return [['Paid invoices', rupees(total(rows('invoices').filter(row => row.status === 'Paid')))], ['Outstanding', rupees(total(rows('invoices').filter(row => row.status === 'Unpaid')))], ['Overdue invoices', overdue(rows('invoices').filter(row => row.status === 'Unpaid' && row.due < today))]]
    case 'assets': return [['Acquisition value', rupees(total(rows('assets')))], ['Depreciation', rupees(total(rows('assets'), 'depreciation'))], ['Book value', rupees(total(rows('assets')) - total(rows('assets'), 'depreciation'))], ['Maintenance due', overdue(rows('assets').filter(row => row.status !== 'Retired'))]]
    case 'congregants': return [['Registered', rows('people').length], ['Active', rows('people').filter(row => row.status === 'Active').length], ['Households', new Set(rows('people').map(row => row.family).filter(Boolean)).size]]
    case 'madrasa': {
      const attendance = rows('attendance').filter(row => row.date === today)
      const present = attendance.filter(row => row.status !== 'Absent').length
      return [['Enrolled students', rows('students').filter(row => row.status === 'Enrolled').length], ['Classes', rows('classes').length], ['Attendance today', attendance.length ? `${Math.round(present / attendance.length * 100)}%` : '—'], ['Fees collected', rupees(total(rows('fees').filter(row => row.status === 'Paid')))]]
    }
    case 'store': return [['Inventory items', rows('stock').length], ['Items at reorder level', rows('stock').filter(row => stockBalance(mosque, row) <= row.reorder).length], ['Units sold today', total(rows('movements').filter(row => row.type === 'Sold' && row.date === today), 'quantity')]]
    case 'deposits': return [['Active principal', rupees(total(rows('deposits').filter(row => row.status === 'Active')))], ['Interest recorded', rupees(total(rows('deposits'), 'interest'))], ['TDS recorded', rupees(total(rows('deposits'), 'tds'))], ['Maturing this month', rows('deposits').filter(row => row.status === 'Active' && row.due?.startsWith(today.slice(0, 7))).length]]
    case 'charity': return [['Contributions', rupees(money.giving)], ['Distributions', rupees(total(rows('distributions')))], ['Open campaigns', rows('campaigns').filter(row => row.status === 'Open').length]]
    default: return []
  }
}

function RoomBoard({ mosque, save }) {
  const [selected, setSelected] = useState(null)
  const today = localDate()
  return <section className="panel room-board">
    <div className="panel-heading"><h2>Room status today</h2></div>
    <div className="room-grid">{rowsOf(mosque, 'rooms').map(room => {
      const stays = rowsOf(mosque, 'stays').filter(row => row.room === room.id)
      const stay = stays.find(row => row.status === 'Checked in') || stays.find(row => row.status === 'Reserved' && row.date <= today && row.due >= today)
      const status = stay?.status === 'Checked in' ? 'Occupied' : stay?.status || room.status
      return <article key={room.id}><h3>{room.name}</h3><span className="badge" data-status={status}>{status}</span><p>{stay?.name || room.category}</p>
        {status === 'Available' && <button className="button secondary" onClick={() => setSelected({ room: room.id, status: 'Checked in', date: today, due: today })}>Check in</button>}
        {stay && <button className="button secondary" onClick={() => setSelected(stay)}>Manage stay</button>}
      </article>
    })}</div>
    {!rowsOf(mosque, 'rooms').length && <p className="empty">Add a room to start accepting reservations.</p>}
    {selected && <Editor title={selected.id ? 'Manage stay' : 'Check in guest'} record={selected} fields={collections.stays.fields} mosque={mosque} onSave={values => save('stays', values)} onClose={() => setSelected(null)} />}
  </section>
}

function ModulePage({ module, section, mosque, save, remove, saveMosque }) {
  const [editing, setEditing] = useState(false)
  const { key, label, description } = module
  const tabs = [
    ...(key === 'counter' ? [{ key: 'new', label: 'New receipt' }] : []),
    ...module.collections.map(entry => key === 'rooms' && entry.key === 'rooms' ? { ...entry, label: 'Room register' } : entry),
  ]
  const tab = tabs.find(entry => entry.key === section) || tabs[0]
  const metrics = moduleMetrics(key, mosque)
  return <>
    <Heading title={label} description={description} arabic={moduleArabic[key]} moduleKey={key} photo={modulePhotos[key] || 'masjid-hero'}>
      {key === 'mosque' && <button className="button secondary" onClick={() => setEditing(true)}><Settings size={16} /> Edit mosque profile</button>}
      {key === 'website' && <a className="button secondary" href="#website-preview"><Globe size={16} /> Preview website</a>}
    </Heading>
    {editing && <Editor title="Edit mosque profile" fields={mosqueFields} record={mosque} onSave={saveMosque} onClose={() => setEditing(false)} />}
    {metrics.length > 0 && <Metrics metrics={metrics} />}
    {key === 'rooms' && <RoomBoard mosque={mosque} save={save} />}
    {key === 'reports' && <Reports mosque={mosque} />}
    {key === 'audit' && <Activity mosque={mosque} />}
    {tabs.length > 1 && <nav className="tabs" aria-label={`${label} registers`}>{tabs.map(entry => <a key={entry.key} href={`#${key}/${entry.key}`} aria-current={entry.key === tab.key ? 'page' : undefined}>{entry.label}</a>)}</nav>}
    {tab?.key === 'new' && <Counter mosque={mosque} save={save} />}
    {tab?.key === 'receipts' && <ReceiptLedger mosque={mosque} />}
    {tab?.fields?.length > 0 && <Register key={tab.key} schema={tab} mosque={mosque} onSave={values => save(tab.key, values)} onDelete={id => remove(tab.key, id)} />}
  </>
}

function Activity({ mosque }) {
  const rows = rowsOf(mosque, 'audit')
  return <section className="panel"><div className="panel-heading"><h2>Recent changes</h2><button className="button secondary" onClick={() => downloadCsv('activity', ['When', 'Action', 'Register', 'Record'], rows.map(row => [row.date, row.action, collections[row.section]?.label || row.section, row.name]))}>Export CSV</button></div>
    <Table headers={['When', 'Action', 'Register', 'Record']} empty="Changes to local records will appear here.">{rows.length ? rows.map(row => <tr key={row.id}><td>{new Date(row.date).toLocaleString('en-IN')}</td><td>{row.action}</td><td>{collections[row.section]?.label || row.section}</td><td>{row.name}</td></tr>) : null}</Table>
  </section>
}

function sessionMosque(workspace, session) {
  return workspace.mosques.find(row => row.id === session.mosqueId && row.loginId && row.access === 'Active')
}

function Workspace({ logout, session }) {
  const [workspace, setWorkspace] = useState(readWorkspace)
  const [drawer, setDrawer] = useState(false)
  const [route, section] = useRoute()
  const admin = session.role === 'superadmin'
  const mosque = admin ? null : sessionMosque(workspace, session)
  const page = admin ? 'registry' : Object.hasOwn(modules, route) || route === 'website-preview' ? route : 'dashboard'
  useEffect(() => {
    const sync = event => {
      if (event.key !== STORAGE_KEY && event.key !== null) return
      const latest = readWorkspace()
      if (!admin && !sessionMosque(latest, session)) logout()
      else setWorkspace(latest)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [admin, session, logout])

  function mutate(change) {
    const commit = () => {
      const latest = readWorkspace()
      if (!admin && !sessionMosque(latest, session)) throw new Error('This mosque no longer has sign-in access.')
      const result = change(latest)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(latest))
      setWorkspace(latest)
      return result
    }
    return navigator.locks ? navigator.locks.request(STORAGE_KEY, commit) : commit()
  }
  function saveMosque(values) {
    return mutate(latest => {
      const existing = latest.mosques.find(row => row.id === (admin ? values.id : session.mosqueId))
      if (values.id || !admin) {
        if (!existing) throw new Error('This mosque could not be found.')
        for (const field of mosqueFields) existing[field.key] = values[field.key]
        log(existing, 'Updated', 'Mosque profile', existing)
      } else {
        const mosque = { ...values, id: crypto.randomUUID(), loginId: createMosqueLoginId(), access: 'Active', records: { quickItems: defaultShortcuts() } }
        log(mosque, 'Registered', 'Mosque profile', mosque)
        latest.mosques.push(mosque)
      }
    })
  }
  function setAccess(id, access) {
    return mutate(latest => {
      if (!admin) throw new Error('Superadmin access is required.')
      const entry = latest.mosques.find(row => row.id === id)
      if (!entry) throw new Error('This mosque could not be found.')
      entry.loginId ||= createMosqueLoginId()
      entry.access = access
      log(entry, `Set sign-in access to ${access}`, 'Mosque registry', entry)
    })
  }
  const save = (key, values) => mutate(latest => {
    const current = latest.mosques.find(row => row.id === mosque.id)
    for (const field of collections[key].fields) {
      const source = references[field.type]
      if (source && values[field.key] && !rowsOf(current, source).some(row => row.id === values[field.key])) throw new Error(`Select an existing ${field.label.toLowerCase()}.`)
    }
    if (key === 'receipts' && values.person) {
      const person = rowsOf(current, 'people').find(row => row.id === values.person)
      if (!person) throw new Error('Select an existing congregant.')
      values = { ...values, payer: person.name }
    }
    return upsertRecord(latest, mosque.id, key, values)
  })
  const remove = (key, id) => mutate(latest => removeRecord(latest.mosques.find(row => row.id === mosque.id), key, id, collections, references))
  if (page === 'website-preview') return <WebsitePreview mosque={mosque} close={() => { window.location.hash = 'website' }} />

  const nav = (key, label, iconKey = key) => <a key={key} className="nav-link" href={`#${key}`} onClick={() => setDrawer(false)} aria-current={page === key ? 'page' : undefined}><span className="workspace-nav-icon"><MasjidIcon moduleKey={iconKey} size={17} /></span>{label}{page === key && <ChevronRight className="nav-chevron" size={15} />}</a>
  return <div className="workspace masjid-workspace">
    {drawer && <button className="drawer-backdrop" aria-label="Close navigation" onClick={() => setDrawer(false)} />}
    <aside className={`sidebar ${drawer ? 'open' : ''}`}>
      <a className="brand-link" href={admin ? '#registry' : '#dashboard'} onClick={() => setDrawer(false)}><Brand /></a>
      <nav className="nav" aria-label="Main navigation">
        <div className="nav-group"><p>{admin ? 'Superadmin' : 'Workspace'}</p>{admin ? nav('registry', 'Mosque registry', 'mosque') : nav('dashboard', 'Overview', 'overview')}</div>
        {!admin && groups.map(([label, entries]) => <div className="nav-group" key={label}><p>{label}</p>{entries.map(([key, label]) => nav(key, label))}</div>)}
      </nav>
      <div className="sidebar-footer"><span /> Local workspace</div>
    </aside>
    <div className="workspace-body">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button mobile-menu" aria-label={drawer ? 'Close navigation' : 'Open navigation'} onClick={() => setDrawer(!drawer)}>{drawer ? <X size={22} /> : <Menu size={22} />}</button><span>Workspace</span><ChevronRight size={15} /><strong>{modules[page]?.label || (page === 'registry' ? 'Mosque registry' : 'Overview')}</strong></div>
        <div className="topbar-right">{mosque && <span className="mosque-select current-mosque"><MasjidIcon moduleKey="mosque" size={16} /> {mosque.name}</span>}
          <span className="admin-name"><CircleUserRound size={21} /> {admin ? 'Superadmin' : 'Mosque admin'}</span><button className="icon-button" title="Sign out" aria-label="Sign out" onClick={logout}><LogOut size={18} /></button></div>
      </header>
      <main className="content" key={`${mosque?.id || 'admin'}-${page}`}>
        {page === 'registry' ? <MosqueRegistry mosques={workspace.mosques} save={saveMosque} setAccess={setAccess} /> : page === 'dashboard' ? <Dashboard mosque={mosque} /> : <ModulePage module={modules[page]} section={section} mosque={mosque} save={save} remove={remove} saveMosque={saveMosque} />}
      </main>
    </div>
  </div>
}

function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'
  const hash = window.location.hash
  const session = getSession()
  const admin = session?.role === 'superadmin'
  const mosque = session?.role === 'mosque' && sessionMosque(readWorkspace(), session)
  const redirect = path === '/app' && !mosque ? (admin ? '/superadmin' : `/login${hash}`)
    : path === '/login' && mosque ? `/app${hash}` : ''
  useEffect(() => {
    if (redirect) window.location.replace(redirect)
  }, [redirect])
  if (redirect) return null
  if (path === '/app' || (path === '/superadmin' && admin)) return <Workspace session={session} logout={() => {
    sessionStorage.removeItem(SESSION_KEY)
    window.location.replace(admin ? '/superadmin' : '/login')
  }} />
  if (path !== '/login' && path !== '/superadmin') return <Landing />
  return <Login admin={path === '/superadmin'} onLogin={session => {
    if (!localStorage.getItem(STORAGE_KEY)) localStorage.setItem(STORAGE_KEY, JSON.stringify(readWorkspace()))
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
    window.location.replace(session.role === 'superadmin' ? '/superadmin' : `/app${hash}`)
  }} />
}

createRoot(document.getElementById('root')).render(<App />)
