import {
  BadgeIndianRupee, BedDouble, BookOpen, Building2, CalendarDays, ClipboardList,
  ContactRound, HandCoins, HeartHandshake, Landmark, Package, ReceiptText,
  ShoppingCart, Users, Globe, ScrollText, ChartNoAxesCombined,
} from 'lucide-react'

const field = (key, label, type = 'text', options) => ({ key, label, type, options })
const select = (key, label, ...options) => field(key, label, 'select', options)
const date = (key, label) => field(key, label, 'date')
const money = (key, label) => field(key, label, 'money')
const count = (key, label) => field(key, label, 'count')
const notes = field('notes', 'Notes', 'textarea')
const name = field('name', 'Name')
const reference = field('reference', 'Reference', 'optional')
const contact = field('phone', 'Phone', 'optional')
const status = (...options) => select('status', 'Status', ...options)
const person = field('person', 'Congregant', 'congregant')
const collection = (key, label, fields) => ({ key, label, fields })

export const quickItems = [
  ['Sadaqah', 100], ['Zakat', 500], ['Fitra', 150], ['Construction fund', 250],
  ['Waqf contribution', 500], ['Ramadan campaign', 250], ['Education sponsorship', 500], ['General donation', 100],
]

export const groups = [
  ['Operations', [
    ['counter', 'Counter', ShoppingCart, 'Issue donation receipts and review your counter ledger.', [
      collection('receipts', 'Receipt ledger', []),
      collection('quickItems', 'Quick items', [name, money('amount', 'Default amount')]),
    ]],
    ['accounts', 'Accounts', Landmark, 'Track cash flow, bank accounts, vouchers and budgets.', [
      collection('transactions', 'Cash book', [select('type', 'Type', 'Income', 'Expense'), field('head', 'Account head'), money('amount', 'Amount'), date('date', 'Date'), field('account', 'Account', 'bankAccount'), reference, notes]),
      collection('banks', 'Bank accounts', [name, field('reference', 'Account reference', 'optional'), money('amount', 'Opening balance'), notes]),
      collection('budgets', 'Budgets', [name, field('period', 'Period'), money('amount', 'Budget amount'), notes]),
    ]],
    ['khidmah', 'Khidmah', HeartHandshake, 'Manage the daily service register and Imam roster.', [
      collection('services', 'Service register', [name, person, date('date', 'Date'), field('time', 'Time', 'time'), field('assignee', 'Assigned to', 'optional'), status('Booked', 'Completed', 'Cancelled'), notes]),
      collection('roster', 'Imam roster', [name, date('date', 'Duty date'), field('time', 'Starts at', 'time'), field('duty', 'Duty')]),
    ]],
    ['membership', 'Membership', ContactRound, 'Register members, manage tiers and track renewals.', [
      collection('members', 'Members', [person, select('tier', 'Tier', 'Monthly', 'Annual', 'Lifetime'), date('date', 'Joined on'), date('renewal', 'Renewal date'), money('amount', 'Fee'), status('Active', 'Lapsed', 'Suspended'), notes]),
    ]],
    ['billing', 'Billing', ReceiptText, 'Manage invoices, payment status and overdue balances.', [
      collection('invoices', 'Invoices', [name, person, money('amount', 'Invoice amount'), date('date', 'Issued on'), date('due', 'Due date'), date('paidOn', 'Paid on'), status('Unpaid', 'Paid', 'Cancelled'), notes]),
    ]],
    ['mosque', 'Mosque', Building2, 'Maintain prayer schedules, mosque details and committee records.', [
      collection('prayers', 'Prayer schedule', [select('name', 'Prayer', 'Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha', 'Jumu’ah', 'Taraweeh', 'Eid'), field('time', 'Time', 'time'), field('assignee', 'Imam', 'optional'), notes]),
      collection('committee', 'Committee', [name, field('role', 'Role'), contact, field('department', 'Department', 'optional'), notes]),
    ]],
    ['assets', 'Waqf Assets', ClipboardList, 'Register Waqf property and monitor maintenance and book value.', [
      collection('assets', 'Asset register', [name, select('category', 'Category', 'Building', 'Land', 'Vehicle', 'Furniture', 'Equipment', 'Library', 'Other'), money('amount', 'Acquisition value'), money('depreciation', 'Accumulated depreciation'), date('date', 'Acquired on'), date('due', 'Maintenance date'), reference, status('In service', 'Maintenance', 'Retired'), notes]),
    ]],
    ['congregants', 'Congregants', Users, 'Maintain your directory, households and community records.', [
      collection('people', 'Directory', [name, contact, field('email', 'Email', 'email'), field('address', 'Address', 'textarea'), field('family', 'Household', 'optional'), status('Active', 'Inactive'), notes]),
      collection('community', 'Community records', [person, select('category', 'Record type', 'Birth', 'Marriage', 'Communication', 'Volunteer', 'Assistance'), date('date', 'Date'), notes]),
    ]],
  ]],
  ['Administration', [
    ['madrasa', 'Madrasa', BookOpen, 'Manage classes, student enrolment, attendance, fees and exams.', [
      collection('students', 'Students', [name, field('className', 'Class', 'classRecord'), contact, status('Enrolled', 'Inactive'), notes]),
      collection('classes', 'Classes', [name, field('teacher', 'Teacher'), field('time', 'Time', 'time'), notes]),
      collection('attendance', 'Attendance', [field('person', 'Student', 'student'), date('date', 'Date'), status('Present', 'Absent', 'Late'), notes]),
      collection('progress', 'Quran progress', [field('person', 'Student', 'student'), field('milestone', 'Surah or milestone'), date('date', 'Date'), notes]),
      collection('fees', 'Fees', [field('person', 'Student', 'student'), money('amount', 'Fee'), date('date', 'Date'), status('Unpaid', 'Paid'), notes]),
      collection('exams', 'Exams', [name, field('className', 'Class', 'classRecord'), date('date', 'Exam date'), notes]),
      collection('certificates', 'Certificates', [name, field('person', 'Student', 'student'), date('date', 'Issued on'), notes]),
    ]],
    ['rooms', 'Musafir Khana', BedDouble, 'Manage guest rooms, arrivals and departures.', [
      collection('rooms', 'Room board', [name, select('category', 'Room type', 'Single', 'Double', 'Family', 'Dormitory'), money('amount', 'Nightly rate'), status('Available', 'Maintenance'), notes]),
      collection('stays', 'Guest stays', [name, field('room', 'Room', 'room'), date('date', 'Check-in'), date('due', 'Check-out'), status('Reserved', 'Checked in', 'Checked out', 'Cancelled'), contact, notes]),
    ]],
    ['store', 'Store & Inventory', Package, 'Manage supplies, stock movements and reorder alerts.', [
      collection('stock', 'Inventory', [name, field('category', 'Category'), count('quantity', 'Opening quantity'), count('reorder', 'Reorder level'), money('amount', 'Unit price'), notes]),
      collection('movements', 'Stock movements', [field('item', 'Item', 'stockItem'), select('type', 'Movement', 'Received', 'Sold', 'Issued'), count('quantity', 'Quantity'), date('date', 'Date'), notes]),
    ]],
    ['deposits', 'Fixed Deposits', BadgeIndianRupee, 'Track Waqf deposits, maturity and reported interest.', [
      collection('deposits', 'FD register', [field('bank', 'Bank'), field('reference', 'Deposit number'), money('amount', 'Principal'), date('date', 'Opened on'), date('due', 'Maturity date'), money('interest', 'Interest earned'), money('tds', 'TDS deducted'), status('Active', 'Matured', 'Closed'), notes]),
    ]],
    ['charity', 'Donations & Charity', HandCoins, 'Record donations, campaigns and beneficiary distributions.', [
      collection('donations', 'Direct donations', [person, field('fund', 'Fund'), money('amount', 'Amount'), date('date', 'Received on'), select('method', 'Payment method', 'Cash', 'UPI', 'Card', 'Bank transfer'), notes]),
      collection('campaigns', 'Campaigns', [name, money('amount', 'Target'), date('due', 'End date'), status('Open', 'Closed'), notes]),
      collection('distributions', 'Distributions', [person, select('fund', 'Fund', 'Zakat', 'Fitra', 'Sadaqah', 'Relief', 'Scholarship', 'Community welfare'), money('amount', 'Amount'), date('date', 'Date'), notes]),
    ]],
    ['events', 'Events & Visitors', CalendarDays, 'Schedule programmes and register visitors or groups.', [
      collection('events', 'Programmes', [name, field('venue', 'Venue'), date('date', 'Date'), field('time', 'Time', 'time'), status('Planned', 'Completed', 'Cancelled'), notes]),
      collection('visitors', 'Visitor register', [name, contact, field('purpose', 'Purpose'), date('date', 'Visit date'), count('quantity', 'Party size'), status('Expected', 'Checked in', 'Departed'), notes]),
    ]],
    ['staff', 'Staff & Volunteers', Users, 'Maintain personnel, duties, attendance, leave and salary records.', [
      collection('staff', 'Personnel', [name, select('role', 'Role', 'Imam', 'Muadhin', 'Teacher', 'Administration', 'Maintenance', 'Security', 'Volunteer'), contact, status('Active', 'Inactive'), notes]),
      collection('duties', 'Duty & attendance', [field('person', 'Staff member', 'staffMember'), field('duty', 'Duty'), date('date', 'Date'), status('Scheduled', 'Present', 'Absent', 'On leave'), notes]),
      collection('leave', 'Leave', [field('person', 'Staff member', 'staffMember'), date('date', 'Starts on'), date('due', 'Ends on'), status('Requested', 'Approved', 'Rejected'), notes]),
      collection('salaries', 'Salary records', [field('person', 'Staff member', 'staffMember'), money('amount', 'Amount'), date('date', 'Date'), status('Pending', 'Paid'), notes]),
    ]],
    ['website', 'Mosque Website', Globe, 'Maintain announcements, gallery links and livestream information.', [
      collection('announcements', 'Announcements', [name, date('date', 'Publish date'), status('Draft', 'Published'), field('text', 'Message', 'textarea')]),
      collection('media', 'Gallery & livestream', [name, select('type', 'Type', 'Gallery', 'Livestream'), field('url', 'Web address', 'url'), status('Draft', 'Published'), notes]),
    ]],
    ['reports', 'Reports', ChartNoAxesCombined, 'Review financial summaries and export local registers.', []],
    ['audit', 'Activity Log', ScrollText, 'Review changes made to this mosque’s records.', []],
  ]],
]

export const modules = Object.fromEntries(groups.flatMap(([, entries]) => entries.map(([key, label, icon, description, collections]) => [key, { key, label, icon, description, collections }])))
export const collections = Object.fromEntries(Object.values(modules).flatMap(module => module.collections.map(entry => [entry.key, entry])))

export const references = {
  congregant: 'people', room: 'rooms', stockItem: 'stock', student: 'students',
  classRecord: 'classes', staffMember: 'staff', bankAccount: 'banks',
}

export const mosqueFields = [
  field('name', 'Mosque name'), field('location', 'City or locality'), contact,
  field('email', 'Email', 'email'), field('address', 'Address', 'textarea'),
  field('imam', 'Imam', 'optional'), field('facilities', 'Facilities', 'textarea'),
  field('map', 'Map link', 'url'), field('history', 'History', 'textarea'),
]
