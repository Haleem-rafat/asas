// Sample data for the demo: one hospital (King Fahd Hospital, Riyadh) with its
// departments, staff, requests, meetings and the rest. Shapes follow what the
// Asas backend returns (mongoose documents, populated where the app expects).
// Dates are relative to today so the calendars and agendas are never empty.
import {allPermissions} from '../permissions'

let seq = 0
export const oid = () => {
  seq += 1
  return `64f1a9c2e7b3d40a${String(seq).padStart(8, '0')}`
}

const DAY = 86400000
const now = new Date()
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
export const at = (days, hours = 0, minutes = 0) =>
  new Date(today.getTime() + days * DAY + (hours * 60 + minutes) * 60000).toISOString()
const iso = d => new Date(d).toISOString()

const stamp = (days = -120) => ({createdAt: at(days, 9), updatedAt: at(Math.min(days + 30, 0), 9)})

export const DEMO_EMAIL = 'admin@asas-demo.sa'
export const DEMO_PASSWORD = 'demo1234'

// ---------------------------------------------------------------- roles

export const roles = [
  {
    _id: oid(),
    nameEN: 'General Manager',
    nameAR: 'المدير العام',
    type: 'system',
    permissions: Object.values(allPermissions.system).flatMap(group => Object.values(group)),
    ...stamp(-320),
  },
  {
    _id: oid(),
    nameEN: 'HR Officer',
    nameAR: 'أخصائي موارد بشرية',
    type: 'system',
    permissions: [
      'add_user',
      'update_user_profile',
      'update_vacations_limit',
      'view_meetings',
      'view_internal_memo',
      'create_internal_memo',
      'view_contact',
      'create_contact',
    ],
    ...stamp(-300),
  },
  {
    _id: oid(),
    nameEN: 'IT Support',
    nameAR: 'الدعم الفني',
    type: 'system',
    permissions: [
      'view_ticket',
      'update_ticket',
      'accept_or_reject_tickets',
      'create_ticket',
      'view_contact',
    ],
    ...stamp(-300),
  },
  {
    _id: oid(),
    nameEN: 'Executive Secretary',
    nameAR: 'سكرتير تنفيذي',
    type: 'system',
    permissions: [
      'create_meeting',
      'view_meetings',
      'update_meetings',
      'view_appointment',
      'create_appointment',
      'update_appointment',
      'view_internal_memo',
      'create_internal_memo',
      'view_contact',
      'create_contact',
      'update_contact',
      'view_transaction',
      'create_transaction',
    ],
    ...stamp(-280),
  },
  {
    _id: oid(),
    nameEN: 'Employee',
    nameAR: 'موظف',
    type: 'system',
    permissions: ['create_ticket', 'view_contact', 'view_internal_memo'],
    ...stamp(-300),
  },
  {
    _id: oid(),
    nameEN: 'Physician',
    nameAR: 'طبيب',
    type: 'department',
    permissions: ['get_department', 'view_task', 'update_task'],
    ...stamp(-300),
  },
  {
    _id: oid(),
    nameEN: 'Nurse',
    nameAR: 'ممرض',
    type: 'department',
    permissions: ['get_department', 'view_task'],
    ...stamp(-300),
  },
  {
    _id: oid(),
    nameEN: 'Coordinator',
    nameAR: 'منسق',
    type: 'department',
    permissions: [
      'get_department',
      'create_task',
      'view_task',
      'update_task',
      'delete_task',
    ],
    ...stamp(-290),
  },
  {
    _id: oid(),
    nameEN: 'Technician',
    nameAR: 'فني',
    type: 'department',
    permissions: ['get_department', 'view_task', 'update_task'],
    ...stamp(-290),
  },
]
const role = name => roles.find(r => r.nameEN === name)

// ---------------------------------------------------------------- departments

const dep = (nameEN, nameAR, extra = {}) => ({
  _id: oid(),
  nameEN,
  nameAR,
  isMain: false,
  isCentral: false,
  isAdmin: false,
  type: 'main',
  ...stamp(-400),
  ...extra,
})

const cluster = dep('Riyadh Second Health Cluster', 'تجمع الرياض الصحي الثاني', {
  isMain: true,
  level: 1,
})
const central = dep('Hospital Administration', 'إدارة المستشفى', {
  isMain: true,
  isCentral: true,
  isAdmin: true,
  level: 2,
})
const medical = dep('Medical Services', 'الخدمات الطبية', {isMain: true, level: 3})
const nursing = dep('Nursing', 'التمريض', {isMain: true, level: 3})
const hr = dep('Human Resources', 'الموارد البشرية', {isMain: true, level: 3})
const it = dep('Information Technology', 'تقنية المعلومات', {
  isMain: true,
  level: 3,
  type: 'it',
})
const sub = (nameEN, nameAR, main) =>
  dep(nameEN, nameAR, {type: 'normal', level: 4, mainDepartment: main._id})
const emergency = sub('Emergency', 'الطوارئ', medical)
const icu = sub('Intensive Care Unit', 'العناية المركزة', medical)
const inpatient = sub('Inpatient Wards', 'التنويم', nursing)
const payroll = sub('Payroll', 'الرواتب', hr)
const networks = sub('Networks & Systems', 'الشبكات والأنظمة', it)

export const departments = [
  cluster,
  central,
  medical,
  nursing,
  hr,
  it,
  emergency,
  icu,
  inpatient,
  payroll,
  networks,
]
export const D = {cluster, central, medical, nursing, hr, it, emergency, icu, inpatient, payroll, networks}

// ---------------------------------------------------------------- users

const people = [
  // [firstEN, lastEN, firstAR, lastAR, gender, jobTitle, systemRole]
  ['Abdullah', 'Al-Qahtani', 'عبدالله', 'القحطاني', 'Male', 'Hospital Director', 'General Manager'],
  ['Noura', 'Al-Harbi', 'نورة', 'الحربي', 'Female', 'Head of Nursing', null],
  ['Khalid', 'Al-Otaibi', 'خالد', 'العتيبي', 'Male', 'Medical Director', null],
  ['Sara', 'Al-Dosari', 'سارة', 'الدوسري', 'Female', 'HR Manager', 'HR Officer'],
  ['Faisal', 'Al-Shehri', 'فيصل', 'الشهري', 'Male', 'IT Manager', 'IT Support'],
  ['Reem', 'Al-Ghamdi', 'ريم', 'الغامدي', 'Female', 'Executive Secretary', 'Executive Secretary'],
  ['Omar', 'Al-Zahrani', 'عمر', 'الزهراني', 'Male', 'Emergency Physician', 'Employee'],
  ['Lama', 'Al-Mutairi', 'لمى', 'المطيري', 'Female', 'ICU Nurse', 'Employee'],
  ['Turki', 'Al-Subaie', 'تركي', 'السبيعي', 'Male', 'Network Engineer', 'IT Support'],
  ['Hessa', 'Al-Anazi', 'حصة', 'العنزي', 'Female', 'Payroll Specialist', 'HR Officer'],
  ['Majed', 'Al-Shammari', 'ماجد', 'الشمري', 'Male', 'Consultant Intensivist', 'Employee'],
  ['Amal', 'Al-Johani', 'أمل', 'الجهني', 'Female', 'Staff Nurse', 'Employee'],
  ['Yousef', 'Al-Malki', 'يوسف', 'المالكي', 'Male', 'Emergency Resident', 'Employee'],
  ['Maha', 'Al-Rashidi', 'مها', 'الرشيدي', 'Female', 'Charge Nurse', 'Employee'],
  ['Saad', 'Al-Harthi', 'سعد', 'الحارثي', 'Male', 'Systems Analyst', 'IT Support'],
  ['Jawaher', 'Al-Saud', 'جواهر', 'السعود', 'Female', 'Recruitment Specialist', 'HR Officer'],
  ['Nasser', 'Al-Balawi', 'ناصر', 'البلوي', 'Male', 'Paramedic', 'Employee'],
  ['Dalal', 'Al-Enezi', 'دلال', 'العنزي', 'Female', 'Staff Nurse', 'Employee'],
  ['Hamad', 'Al-Yami', 'حمد', 'اليامي', 'Male', 'Respiratory Therapist', 'Employee'],
  ['Afnan', 'Al-Khaldi', 'أفنان', 'الخالدي', 'Female', 'Medical Secretary', 'Executive Secretary'],
  ['Bandar', 'Al-Asmari', 'بندر', 'الأسمري', 'Male', 'Helpdesk Technician', 'IT Support'],
  ['Shahad', 'Al-Qurashi', 'شهد', 'القرشي', 'Female', 'Pharmacist', 'Employee'],
]

const cities = ['Riyadh', 'Riyadh', 'Riyadh', 'Al-Kharj', 'Diriyah']
const nationalities = ['Saudi', 'Saudi', 'Saudi', 'Saudi', 'Egyptian', 'Filipino']

export const users = people.map(([fEN, lEN, fAR, lAR, gender, jobTitle, sysRole], i) => ({
  _id: oid(),
  firstNameEN: fEN,
  lastNameEN: lEN,
  firstNameAR: fAR,
  lastNameAR: lAR,
  email:
    i === 0
      ? DEMO_EMAIL
      : `${fEN.toLowerCase()}.${lEN.toLowerCase().replace('al-', '')}@asas-demo.sa`,
  phoneNumber: `+9665${String(50123456 + i * 7919).slice(0, 8)}`,
  gender,
  religion: 'Muslim',
  nationality: i === 11 ? 'Filipino' : i === 21 ? 'Egyptian' : nationalities[i % 4],
  birthDate: iso(new Date(1975 + (i % 20), (i * 5) % 12, 3 + i)),
  address: `${cities[i % cities.length]}, Saudi Arabia`,
  jobTitle,
  gosiNumber: `GOSI-${400120 + i * 37}`,
  bankAccount: `SA03 8000 0000 6080 1016 ${String(7519 + i * 13).padStart(4, '0')}`,
  SCFHSNumber: i % 3 === 2 ? '' : `${18 + (i % 5)}-R-${21004 + i * 11}`,
  idNumber: `10${String(48213377 + i * 104729).slice(0, 8)}`,
  computerNumber: `${3100 + i}`,
  jobNumber: `KFH-${String(1200 + i * 3)}`,
  workplace: 'King Fahd Hospital',
  city: 'Riyadh',
  degree: i < 6 ? 'Master' : i % 3 === 0 ? 'Doctorate' : 'Bachelor',
  careerLevel: `${6 + (i % 6)}`,
  careerAngel: `${1 + (i % 4)}`,
  salary: `${12000 + ((i * 1750) % 18000)}`,
  workDate: iso(new Date(2012 + (i % 10), (i * 3) % 12, 1)),
  contractStartDate: iso(new Date(2021, (i * 2) % 12, 1)),
  contractEndDate: iso(new Date(2027, (i * 2) % 12, 1)),
  vacations: {
    annualDaysLeft: 30 - ((i * 7) % 24),
    alAdhaCompensationDays: i % 3,
    alFitrCompensationDays: (i + 1) % 3,
    nationalDayCompensationDays: i % 2,
  },
  avatar: {link: '', path: ''},
  role: sysRole ? role(sysRole) : undefined,
  isAdmin: i === 0,
  isActive: true,
  isArchived: i === 16,
  isDeleted: false,
  tokenVersion: 1,
  lastActiveAt: at(-(i % 4), 8 + (i % 8)),
  ...stamp(-380 + i * 9),
}))
export const U = users

// ---------------------------------------------------------------- access
// who works where, and as what

const access = []
const give = (user, department, roleName, flags = {}) =>
  access.push({
    _id: oid(),
    user: user._id,
    department: department._id,
    role: roleName ? role(roleName)._id : undefined,
    isMain: false,
    isManager: false,
    isViceManager: false,
    ...stamp(-200),
    ...flags,
  })

// the demo admin manages the administration and can open every main department
give(U[0], central, null, {isMain: true, isManager: true})
give(U[0], medical, null, {isManager: true})
give(U[0], nursing, null, {isManager: true})
give(U[0], hr, null, {isManager: true})
give(U[0], it, null, {isManager: true})
give(U[0], cluster, null, {})

give(U[2], medical, 'Physician', {isMain: true, isManager: true})
give(U[1], nursing, 'Nurse', {isMain: true, isManager: true})
give(U[3], hr, 'Coordinator', {isMain: true, isManager: true})
give(U[4], it, 'Technician', {isMain: true, isManager: true})
give(U[5], central, 'Coordinator', {isMain: true, isViceManager: true})
give(U[6], emergency, 'Physician', {isMain: true, isManager: true})
give(U[6], medical, 'Physician')
give(U[7], icu, 'Nurse', {isMain: true})
give(U[7], nursing, 'Nurse')
give(U[8], networks, 'Technician', {isMain: true, isManager: true})
give(U[8], it, 'Technician')
give(U[9], payroll, 'Coordinator', {isMain: true, isManager: true})
give(U[9], hr, 'Coordinator')
give(U[10], icu, 'Physician', {isMain: true, isManager: true})
give(U[10], medical, 'Physician', {isViceManager: true})
give(U[11], inpatient, 'Nurse', {isMain: true})
give(U[11], nursing, 'Nurse')
give(U[12], emergency, 'Physician', {isMain: true})
give(U[12], medical, 'Physician')
give(U[13], inpatient, 'Nurse', {isMain: true, isManager: true})
give(U[13], nursing, 'Nurse', {isViceManager: true})
give(U[14], it, 'Technician', {isMain: true})
give(U[15], hr, 'Coordinator', {isMain: true})
give(U[16], emergency, 'Nurse', {isMain: true})
give(U[17], icu, 'Nurse', {isMain: true})
give(U[17], nursing, 'Nurse')
give(U[18], icu, 'Technician', {isMain: true})
give(U[19], medical, 'Coordinator', {isMain: true})
give(U[20], networks, 'Technician', {isMain: true})
give(U[21], medical, 'Physician', {isMain: true})
export const accesses = access

// ---------------------------------------------------------------- requests

const reasons = [
  'Hospital appointment for my father',
  'Picking up my children from school',
  'Renewing my national ID at Absher office',
  'Bank appointment',
  'Car accident report at Najm',
  'Attending my son’s graduation',
  'Dental appointment',
]

export const permissionRequests = []
export const vacationRequests = []

const statuses = ['pending', 'pending', 'accepted', 'accepted', 'rejected', 'canceled']

function addPermission(user, department, days, fromHour, hours, status, extra = {}) {
  const from = at(days, fromHour)
  const to = at(days, fromHour + hours)
  permissionRequests.push({
    _id: oid(),
    user: user._id,
    department: department._id,
    date: at(days),
    from,
    to,
    duration: {days: 0, hours, minutes: 0},
    reason: reasons[permissionRequests.length % reasons.length],
    attachment: {link: '', path: ''},
    status,
    awaitingApprovalFrom: status === 'pending' ? department._id : null,
    canBeCanceled: status === 'pending',
    isGrantedToVice: false,
    ...(status === 'rejected' && {rejectionDate: at(days - 1, 12)}),
    createdAt: at(days - 2, 10),
    updatedAt: at(days - 1, 10),
    ...extra,
  })
}

function addVacation(user, department, startDay, days, status, extra = {}) {
  const start = at(startDay)
  const end = at(startDay + days - 1)
  vacationRequests.push({
    _id: oid(),
    user: user._id,
    department: department._id,
    start,
    end,
    duration: {days, hours: 0, minutes: 0},
    leaveStatus: 'certain',
    vacationType: 'annualVacation',
    status,
    awaitingApprovalFrom: status === 'pending' ? department._id : null,
    canBeCanceled: status === 'pending',
    isGrantedToVice: false,
    suggestions: [],
    overlappingVacations: [],
    date: at(startDay - 10),
    createdAt: at(startDay - 10, 11),
    updatedAt: at(startDay - 8, 11),
    ...(status === 'rejected' && {
      rejectionReason: 'The department is short-staffed during this period.',
    }),
    ...extra,
  })
}

// the admin's own requests (personal history in the administration)
addPermission(U[0], central, -3, 13, 2, 'accepted')
addPermission(U[0], central, 2, 10, 1, 'pending')
addVacation(U[0], central, 21, 7, 'pending')
addVacation(U[0], central, -60, 10, 'accepted')

// staff requests waiting for a manager
const staff = [
  [U[6], medical],
  [U[12], medical],
  [U[21], medical],
  [U[19], medical],
  [U[7], nursing],
  [U[11], nursing],
  [U[17], nursing],
  [U[9], hr],
  [U[15], hr],
  [U[8], it],
  [U[14], it],
  [U[5], central],
  [U[2], central],
]
staff.forEach(([user, department], i) => {
  addPermission(user, department, (i % 5) - 2, 8 + (i % 6), 1 + (i % 3), statuses[i % statuses.length])
  addPermission(user, department, -14 - i, 9 + (i % 4), 2, i % 2 ? 'accepted' : 'rejected')
  addVacation(
    user,
    department,
    i % 4 === 0 ? -1 : 5 + i * 3,
    3 + (i % 9),
    i % 4 === 0 ? 'accepted' : statuses[(i + 1) % statuses.length],
    i % 3 === 0
      ? {vacationType: 'sickLeave'}
      : i % 5 === 0
      ? {
          leaveStatus: 'planned',
          vacationType: 'annualVacation',
          suggestions: [
            {_id: oid(), start: at(40 + i), end: at(47 + i)},
            {_id: oid(), start: at(60 + i), end: at(67 + i)},
          ],
        }
      : {},
  )
})

export const vacationStatus = {
  certain: 'Certain leave',
  planned: 'Planned leave',
}

export const vacationTypes = {
  annualVacation: 'Annual vacation',
  sickLeave: 'Sick leave',
  compensatoryLeave: 'Compensatory leave',
  marriageLeave: 'Marriage leave',
  newborn: 'Newborn leave',
  aDeathCase: 'Bereavement leave',
  studyLeave: 'Study leave',
  exceptionalLeave: 'Exceptional leave',
}

export const compensatoryTypes = {
  alFitrCompensationDays: 'Eid Al-Fitr compensation',
  alAdhaCompensationDays: 'Eid Al-Adha compensation',
  nationalDayCompensationDays: 'National Day compensation',
}

export const settings = {
  _id: oid(),
  nOfNewBornLeave: 3,
  nOfMaternityLeave: 70,
  nOfMarriageLeave: 5,
  nOfDeathLeave: 5,
  nOfAnnualLeave: 30,
  nOfSickLeave: 120,
}

// ---------------------------------------------------------------- tasks

export const tasks = []
const taskTitles = [
  ['Update the triage protocol poster', 'Print and hang the new CTAS triage chart in all triage rooms.'],
  ['Check crash cart expiry dates', 'Go through every crash cart and replace items that expire this month.'],
  ['Prepare the monthly bed occupancy report', 'Collect the census from every ward and send the summary to administration.'],
  ['Schedule BLS refresher course', 'Book the training hall and list staff whose BLS certificate expires soon.'],
  ['Review overtime claims for November', 'Match the claims with the attendance system before payroll closes.'],
  ['Replace the switch in ward 3B', 'The access switch keeps dropping the nurse station PCs.'],
  ['Onboard the new ICU nurses', 'Badges, system accounts and orientation schedule for the four new hires.'],
  ['Infection control audit follow-up', 'Close the open findings from the last hand-hygiene audit.'],
  ['Renew the PACS support contract', 'Get the renewal quote and send it to procurement.'],
  ['Fix the queue screen in outpatient', 'The screen shows the wrong clinic numbers after the update.'],
]
const taskStatuses = ['open', 'open', 'in_progress', 'in_progress', 'done', 'archived']
;[medical, nursing, hr, it, central].forEach((department, d) => {
  const members = accesses.filter(a => a.department === department._id).map(a => a.user)
  for (let i = 0; i < 6; i++) {
    const [title, description] = taskTitles[(d * 3 + i) % taskTitles.length]
    const assignedTo = members[(i + 1) % members.length]
    tasks.push({
      _id: oid(),
      department: department._id,
      title,
      description,
      deadline: at(-3 + i * 4 + d),
      status: taskStatuses[i],
      assignedTo,
      createdBy: U[0]._id,
      attachment: {},
      comments:
        i % 2 === 0
          ? [
              {
                _id: oid(),
                message: 'I started on this today, will update by the end of the shift.',
                createdBy: assignedTo,
                attachment: {},
                createdAt: at(-2, 10),
              },
              {
                _id: oid(),
                message: 'Thanks, please share the final version with the team.',
                createdBy: U[0]._id,
                attachment: {},
                createdAt: at(-1, 9, 30),
              },
            ]
          : [],
      ...stamp(-10 - i),
    })
  }
})

// ---------------------------------------------------------------- tickets

export const tickets = [
  ['e_health', 'asas_program', 'pending', 'Cannot attach files to vacation requests from the ward PC.'],
  ['e_health', 'network_and_internet', 'in_progress', 'Wi-Fi drops in the ICU nurse station every few minutes.'],
  ['medical_maintainance', 'repair', 'pending', 'Infusion pump in bed 12 shows an occlusion alarm with no line attached.'],
  ['technical_maintainance', 'file_complaint', 'completed', 'Air conditioning in the staff lounge is not working.'],
  ['e_health', 'devices_and_systems', 'completed', 'Printer in Emergency reception prints blank pages.'],
  ['medical_maintainance', 'request_spair_part', 'rejected', 'Need a spare battery for the portable ultrasound.'],
  ['e_health', 'request_repair', 'in_progress', 'Barcode scanner in the pharmacy does not read wristbands.'],
  ['non_medical_maintainance', 'repair', 'pending', 'Door of medication room 2 does not lock.'],
].map(([type, request, status, description], i) => ({
  _id: oid(),
  number: 1040 + i,
  type,
  request,
  status,
  description,
  building: i % 2 ? 'Main tower' : 'Outpatient building',
  floor: `${1 + (i % 4)}`,
  department: [emergency, icu, icu, central, emergency, medical, medical, nursing][i]._id,
  createdBy: [U[6], U[7], U[10], U[5], U[12], U[2], U[21], U[13]][i]._id,
  assignedTo: status === 'pending' ? null : [U[8], U[14], U[20]][i % 3]._id,
  attachment: {},
  ...(status === 'rejected' && {
    rejectionReason: 'Spare parts are handled by the vendor contract, please call the vendor.',
  }),
  comments:
    status === 'in_progress'
      ? [
          {_id: oid(), message: 'I will pass by in 30 minutes.', createdBy: U[8]._id, createdAt: at(-1, 10)},
          {_id: oid(), message: 'Thank you!', createdBy: U[7]._id, createdAt: at(-1, 10, 5)},
        ]
      : [],
  createdAt: at(-i * 2, 9 + i),
  updatedAt: at(-i, 10),
}))

// ---------------------------------------------------------------- meetings

const meeting = (topicEN, topicAR, days, hour, status, deps, members, extra = {}) => ({
  _id: oid(),
  topicEN,
  topicAR,
  location: 'Board room, 5th floor',
  date: at(days),
  from: at(days, hour),
  to: at(days, hour + 1),
  status,
  departments: deps.map(d => d._id),
  employees: members.map(u => ({_id: oid(), user: u._id, hasExcused: false})),
  attendees: [],
  agenda: [],
  decisions: [],
  nextMeeting: {},
  createdBy: U[5]._id,
  ...stamp(days - 7),
  ...extra,
})

export const meetings = [
  meeting('Weekly directors meeting', 'الاجتماع الأسبوعي للمدراء', 1, 9, 'pending', [central, medical, nursing], [U[0], U[1], U[2], U[3]], {
    agenda: [{note: 'Bed occupancy this week'}, {note: 'Winter flu season plan'}],
  }),
  meeting('Quality and patient safety committee', 'لجنة الجودة وسلامة المرضى', 0, 11, 'in progress', [medical, nursing], [U[0], U[2], U[1], U[10], U[13]], {
    agenda: [{note: 'Incident reports of last month'}, {note: 'Hand hygiene audit'}],
  }),
  meeting('Accreditation readiness review', 'مراجعة جاهزية الاعتماد', -6, 10, 'done', [central, medical, nursing, hr], [U[0], U[1], U[2], U[3], U[5]], {
    agenda: [{note: 'CBAHI standards gap list'}, {note: 'Document control'}],
    decisions: [
      {_id: oid(), decision: 'Close the open policy reviews within two weeks', assignedTo: U[3]._id, duration: '2 weeks'},
      {_id: oid(), decision: 'Run a mock survey in the ICU', assignedTo: U[10]._id, duration: '1 month'},
    ],
    attendees: [U[0]._id, U[1]._id, U[2]._id, U[3]._id],
    nextMeeting: {date: at(24), from: at(24, 10), to: at(24, 11)},
  }),
  meeting('IT systems upgrade plan', 'خطة تحديث الأنظمة التقنية', 4, 13, 'pending', [it, central], [U[0], U[4], U[8], U[14]]),
  meeting('Nursing staffing for Ramadan', 'توزيع التمريض خلال رمضان', -13, 12, 'done', [nursing], [U[1], U[13], U[11], U[17]], {
    agenda: [{note: 'Night shift coverage'}],
    decisions: [{_id: oid(), decision: 'Add one float nurse per night shift', assignedTo: U[13]._id, duration: '1 week'}],
  }),
  meeting('HR policies update', 'تحديث سياسات الموارد البشرية', 8, 10, 'pending', [hr, central], [U[0], U[3], U[9], U[15]]),
]

// ---------------------------------------------------------------- memos

export const internalMemos = [
  ['Visiting hours during the flu season', 'Visiting hours are limited to 4 pm – 8 pm and one visitor per patient until further notice.', [central, medical, nursing]],
  ['Updated dress code', 'All clinical staff must wear the new navy scrubs starting next month. Uniforms can be collected from the HR office.', [nursing, medical]],
  ['System maintenance on Friday night', 'The HIS will be down from 1 am to 3 am on Friday for the upgrade. Use the paper downtime forms.', [it, central, medical, nursing, hr]],
  ['Annual leave planning', 'Please submit your planned annual leave for next year before the end of this month.', [hr]],
  ['Fire drill', 'A fire drill will take place on Tuesday at 10 am in the main tower.', [central]],
  ['New parking allocation', 'Staff parking P2 is now reserved for night shift staff.', [central, hr]],
].map(([title, content, deps], i) => ({
  _id: oid(),
  title,
  content,
  from: i % 2 ? 'Human Resources' : 'Hospital Administration',
  referenceNumber: `KFH/${2024 + (i > 3 ? 1 : 0)}/${String(118 + i * 7)}`,
  date: at(-i * 5),
  to: [U[1], U[2], U[3], U[4]].slice(0, 2 + (i % 3)).map(u => u._id),
  departments: deps.map(d => d._id),
  attachment: {link: '', path: ''},
  createdBy: U[i % 2 ? 3 : 5]._id,
  createdAt: at(-i * 5, 9),
  updatedAt: at(-i * 5, 9),
  __v: 0,
}))

// ---------------------------------------------------------------- contacts

export const contacts = [
  ['Ahmed', 'Al-Farsi', 'أحمد', 'الفارسي', 'Account Manager', 'Medtronic Saudi Arabia', 'Sales'],
  ['Basma', 'Al-Hazmi', 'بسمة', 'الحازمي', 'Procurement Officer', 'Ministry of Health', 'Procurement'],
  ['Hassan', 'Kamal', 'حسن', 'كمال', 'Field Engineer', 'Philips Healthcare', 'Service'],
  ['Mona', 'Al-Sharif', 'منى', 'الشريف', 'Blood Bank Coordinator', 'King Saud Medical City', 'Laboratory'],
  ['Rakan', 'Al-Dakhil', 'راكان', 'الدخيل', 'Civil Defense Liaison', 'Civil Defense Riyadh', 'Safety'],
  ['Wafa', 'Al-Tamimi', 'وفاء', 'التميمي', 'Insurance Coordinator', 'Bupa Arabia', 'Approvals'],
  ['Ziad', 'Haddad', 'زياد', 'حداد', 'Support Engineer', 'Cerner Middle East', 'HIS Support'],
  ['Ghada', 'Al-Saleh', 'غادة', 'الصالح', 'Training Coordinator', 'Saudi Commission for Health Specialties', 'Training'],
  ['Ibrahim', 'Al-Jaber', 'إبراهيم', 'الجابر', 'Ambulance Dispatcher', 'Saudi Red Crescent', 'Operations'],
].map(([fEN, lEN, fAR, lAR, jobtitle, company, department], i) => ({
  _id: oid(),
  firstNameEN: fEN,
  lastNameEN: lEN,
  firstNameAR: fAR,
  lastNameAR: lAR,
  jobtitle,
  company,
  department,
  email: `${fEN.toLowerCase()}@example.com`,
  phoneNumber: `+9661${String(14650000 + i * 3127)}`,
  address: 'Riyadh',
  title: i % 3 ? 'Mr.' : '',
  notes: i % 4 === 0 ? 'Available Sunday to Thursday, 8 am – 4 pm.' : '',
  avatar: {link: '', path: ''},
  ...stamp(-90 + i),
}))

// ---------------------------------------------------------------- admin communications

const txStatuses = ['pending', 'in_progress', 'in_progress', 'completed', 'rejected', 'pending', 'completed']
export const transactions = [
  'Request to hire two additional ICU nurses',
  'Approval of the new emergency triage workflow',
  'Budget request for replacing ward beds',
  'Complaint from a patient family about waiting time',
  'Request for training budget – BLS and ACLS',
  'Contract renewal for cleaning services',
  'Proposal to extend outpatient clinic hours',
].map((statement, i) => ({
  _id: oid(),
  number: `TR-${2410 + i}`,
  type: 'Normal',
  statement,
  status: txStatuses[i],
  transactionDate: at(-i * 3),
  employees: [[U[1], U[10]], [U[2], U[6]], [U[1]], [U[2], U[12]], [U[3]], [U[3], U[5]], [U[2]]][i].map(u => u._id),
  reviewers: [U[3]._id],
  observers: [U[0]._id],
  attachments: {},
  isArchived: i >= 5,
  replies:
    i % 2 === 0
      ? [
          {_id: oid(), note: 'Received, we will study the request and reply this week.', createdBy: U[0]._id, attachment: {}, createdAt: at(-i * 3 + 1, 10)},
          {_id: oid(), note: 'The numbers are attached in the last report.', createdBy: [U[1], U[2], U[3]][i % 3]._id, attachment: {}, createdAt: at(-i * 3 + 1, 12)},
        ]
      : [],
  logs: [{_id: oid(), user: U[5]._id, actions: ['created'], createdAt: at(-i * 3, 9)}],
  createdBy: U[5]._id,
  createdAt: at(-i * 3, 9),
  updatedAt: at(-i * 3 + 1, 9),
}))

// ---------------------------------------------------------------- shifts

const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday']
export const shifts = [
  ['Morning shift', 'المناوبة الصباحية', weekdays.slice(0, 5), [U[0], U[6], U[12], U[7], U[11]]],
  ['Evening shift', 'المناوبة المسائية', weekdays.slice(0, 5), [U[17], U[13], U[21]]],
  ['Night shift', 'المناوبة الليلية', weekdays, [U[10], U[16], U[18]]],
  ['Weekend on-call', 'مناوبة نهاية الأسبوع', ['friday', 'saturday'], [U[0], U[2], U[8]]],
].map(([nameEN, nameAR, activeDays, members], i) => ({
  _id: oid(),
  nameEN,
  nameAR,
  activeDays,
  start: at(-10 - i * 3),
  end: at(40 + i * 5),
  isAllDay: true,
  employees: members.map(u => ({_id: oid(), user: u._id})),
  ...stamp(-30),
}))

// ---------------------------------------------------------------- appointments

export const appointments = [
  ['Meeting with the MOH cluster CEO', 'اجتماع مع الرئيس التنفيذي للتجمع', 0, 10, 1, {}],
  ['Visit to the new dialysis unit', 'زيارة وحدة الغسيل الكلوي الجديدة', 1, 12, 1.5, {}],
  ['Interview – ICU head nurse candidate', 'مقابلة مرشحة رئيسة تمريض العناية', 2, 9, 1, {}],
  ['Budget review with finance', 'مراجعة الميزانية مع المالية', 3, 13, 2, {}],
  ['Press interview – Al Riyadh newspaper', 'مقابلة صحفية – جريدة الرياض', -2, 11, 1, {isDone: true}],
  ['Vendor demo – nurse call system', 'عرض نظام نداء التمريض', -1, 14, 1, {isCanceled: true}],
  ['Accreditation surveyor visit', 'زيارة مقيّم الاعتماد', 7, 8, 0, {isAllDay: true}],
  ['Staff recognition ceremony', 'حفل تكريم الموظفين', 10, 18, 2, {}],
].map(([titleEN, titleAR, days, hour, hours, extra]) => ({
  _id: oid(),
  titleEN,
  titleAR,
  title: titleEN,
  description: '',
  start: at(days, hour),
  end: extra.isAllDay ? at(days + 1) : at(days, hour + Math.floor(hours), (hours % 1) * 60),
  isAllDay: false,
  isDone: false,
  isCanceled: false,
  createdBy: U[5]._id,
  ...stamp(days - 5),
  ...extra,
}))

// ---------------------------------------------------------------- performance

const group = (nameEN, nameAR, steps) => ({
  group: {_id: oid(), nameEN, nameAR},
  steps: steps.map(([sEN, sAR]) => ({_id: oid(), nameEN: sEN, nameAR: sAR})),
})
export const performanceSchema = [
  group('Clinical work', 'العمل السريري', [
    ['Quality of patient care', 'جودة رعاية المرضى'],
    ['Following protocols', 'الالتزام بالبروتوكولات'],
  ]),
  group('Teamwork', 'العمل الجماعي', [
    ['Communication', 'التواصل'],
    ['Helping colleagues', 'مساعدة الزملاء'],
  ]),
  group('Attendance', 'الانضباط', [
    ['Punctuality', 'الالتزام بالمواعيد'],
    ['Shift handover', 'تسليم المناوبة'],
  ]),
]

export const performances = []
;[
  [U[6], emergency],
  [U[12], emergency],
  [U[7], icu],
  [U[11], inpatient],
  [U[17], icu],
  [U[21], medical],
  [U[14], it],
  [U[0], central],
].forEach(([user, department], u) => {
  for (let m = 1; m <= 3; m++) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 15)
    let total = 0
    let count = 0
    const performance = performanceSchema.map(g => ({
      group: g.group,
      steps: g.steps.map(s => {
        const value = 70 + ((u * 7 + m * 11 + count * 5) % 30)
        total += value
        count += 1
        return {_id: oid(), step: s, value}
      }),
    }))
    const rate = Math.round(total / count)
    performances.push({
      _id: oid(),
      user: user._id,
      department: department._id,
      date: d.toISOString(),
      rate,
      stars: Math.round((rate / 20) * 2) / 2,
      performance,
      createdAt: d.toISOString(),
      updatedAt: d.toISOString(),
    })
  }
})

// ---------------------------------------------------------------- notifications

export const notifications = [
  ['vacationRequest', 'New vacation request', 'طلب إجازة جديد', 'Omar Al-Zahrani asked for an annual vacation.', 'قدم عمر الزهراني طلب إجازة سنوية.', U[6], false, -0.05],
  ['permissionRequest', 'New permission request', 'طلب استئذان جديد', 'Lama Al-Mutairi asked to leave for two hours.', 'طلبت لمى المطيري استئذانا لمدة ساعتين.', U[7], false, -0.2],
  ['meetings', 'Meeting reminder', 'تذكير باجتماع', 'Weekly directors meeting starts tomorrow at 9 am.', 'يبدأ الاجتماع الأسبوعي للمدراء غدا الساعة 9 صباحا.', U[5], false, -0.6],
  ['technicalSupport', 'Ticket completed', 'تم إغلاق التذكرة', 'Your ticket #1043 was marked as done.', 'تم إغلاق التذكرة رقم 1043.', U[8], true, -1.2],
  ['internalMemos', 'New internal memo', 'تعميم داخلي جديد', 'Visiting hours during the flu season.', 'ساعات الزيارة خلال موسم الإنفلونزا.', U[3], true, -2],
].map(([messageType, titleEN, titleAR, messageEN, messageAR, from, isRead, days]) => ({
  _id: oid(),
  messageType,
  titleEN,
  titleAR,
  messageEN,
  messageAR,
  from: from._id,
  department: central._id,
  appearance: 'normal',
  isRead,
  isCleared: false,
  createdAt: new Date(now.getTime() + days * DAY).toISOString(),
}))

// ---------------------------------------------------------------- chat

export const conversations = []
export const messages = []
const chat = (other, lines) => {
  const c = {
    _id: oid(),
    members: [
      {_id: oid(), user: U[0]._id, unReadMessages: 0},
      {_id: oid(), user: other._id, unReadMessages: 0},
    ],
    ...stamp(-20),
  }
  lines.forEach(([fromMe, message, minutesAgo, isRead = true]) => {
    messages.push({
      _id: oid(),
      conversationId: c._id,
      from: fromMe ? U[0]._id : other._id,
      message,
      isRead,
      attachments: {photos: []},
      createdAt: new Date(now.getTime() - minutesAgo * 60000).toISOString(),
      updatedAt: new Date(now.getTime() - minutesAgo * 60000).toISOString(),
    })
  })
  c.lastMessage = messages[messages.length - 1]
  c.members[0].unReadMessages = messages.filter(
    m => m.conversationId === c._id && !m.isRead && m.from !== U[0]._id,
  ).length
  conversations.push(c)
}
chat(U[1], [
  [false, 'Good morning, the new ICU nurses start on Sunday.', 190],
  [true, 'Great news. Please make sure their system accounts are ready.', 185],
  [false, 'Faisal’s team is on it, I will confirm by noon.', 30, false],
])
chat(U[2], [
  [true, 'Khalid, can you join the quality committee today at 11?', 300],
  [false, 'Yes, I will be there.', 290],
])
chat(U[5], [
  [false, 'The cluster CEO confirmed the meeting at 10 am.', 1500],
  [true, 'Thanks Reem, please prepare the occupancy numbers.', 1490],
  [false, 'Done, they are on your desk.', 1400],
])
chat(U[4], [
  [false, 'The HIS upgrade is scheduled for Friday night.', 3000],
  [true, 'OK, send the downtime memo to all departments.', 2990],
])
