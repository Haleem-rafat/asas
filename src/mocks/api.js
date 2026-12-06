// Route table for the mock adapter: every endpoint the app calls, answered
// from ./data.js with the shapes the Asas backend returns.
import {fail, makeToken, ok, paginate, readToken, many} from './adapter'
import * as db from './data'
import {at, oid} from './data'

// ---------------------------------------------------------------- helpers

const byId = (list, id) => list.find(x => x._id === id)
const nowIso = () => new Date().toISOString()
const touch = doc => Object.assign(doc, {updatedAt: nowIso()})
const remove = (list, id) => {
  const i = list.findIndex(x => x._id === id)
  if (i > -1) list.splice(i, 1)
}
const asArray = v => (v === undefined || v === '' ? [] : [].concat(v))
const newest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
const text = (doc, q) =>
  !q || JSON.stringify(doc).toLowerCase().includes(String(q).toLowerCase())

// a user as other documents embed it (no nested access list)
const person = id => {
  const u = byId(db.users, id)
  if (!u) return null
  const {departmentsAccess: _skip, ...rest} = u
  return {
    ...rest,
    departmentsAccess: db.accesses
      .filter(a => a.user === u._id)
      .map(a => ({...a, department: byId(db.departments, a.department), user: u._id})),
  }
}
const people = ids => asArray(ids).map(person).filter(Boolean)

const department = id => {
  const d = byId(db.departments, id)
  if (!d) return null
  return d.mainDepartment
    ? {...d, mainDepartment: byId(db.departments, d.mainDepartment)}
    : d
}

const populateAccess = a => ({
  ...a,
  user: person(a.user),
  department: byId(db.departments, a.department),
  role: byId(db.roles, a.role),
})

// the full profile, as /user/:id and the token carry it
const profile = id => {
  const u = byId(db.users, id)
  if (!u) return null
  return {
    ...u,
    departmentsAccess: db.accesses
      .filter(a => a.user === id)
      .map(a => ({
        ...a,
        department: byId(db.departments, a.department),
        role: byId(db.roles, a.role),
        user: {_id: id},
      }))
      .sort((a, b) => Number(b.isMain) - Number(a.isMain)),
  }
}

const sign = userId => {
  const user = profile(userId)
  const access = user.departmentsAccess
  const claims = {
    userId,
    user,
    role: user.role,
    isAdmin: user.isAdmin,
    isManager: access.some(a => a.isManager),
    isViceManager: access.some(a => a.isViceManager),
    isApproved: true,
  }
  return {
    accessToken: makeToken(claims, 3600),
    refreshToken: makeToken({userId, refresh: true}, 30 * 86400),
  }
}

// departments the given one is responsible for (itself and its subs)
const family = depId => [
  depId,
  ...db.departments.filter(d => d.mainDepartment === depId).map(d => d._id),
]

const asDuration = (from, to) => {
  const minutes = Math.max(0, Math.round((new Date(to) - new Date(from)) / 60000))
  return {days: Math.floor(minutes / 1440), hours: Math.floor((minutes % 1440) / 60), minutes: minutes % 60}
}

// both POST and PATCH/PUT reach some actions, depending on the screen
const any = (pattern, handler) => [
  ['post', pattern, handler],
  ['patch', pattern, handler],
  ['put', pattern, handler],
]

// ---------------------------------------------------------------- requests

const populateRequest = r => ({
  ...r,
  user: person(r.user),
  department: byId(db.departments, r.department),
  awaitingApprovalFrom: r.awaitingApprovalFrom ? byId(db.departments, r.awaitingApprovalFrom) : null,
})

const filterRequests = (list, query) => {
  const status = query.get('status')
  return list.filter(r => !status || r.status === status).sort(newest)
}

function requestRoutes(base, list, extraCreate, pagedWaiting) {
  const act = (status, extra = {}) => ({match, body}) => {
    const r = byId(list, match[1])
    if (!r) return fail(404, 'Request not found', 'الطلب غير موجود')
    Object.assign(r, {
      status,
      awaitingApprovalFrom: null,
      canBeCanceled: false,
      ...extra,
      ...(status === 'rejected' && {
        rejectionReason: body?.rejectionReason || body?.reason || r.rejectionReason,
        rejectionDate: nowIso(),
      }),
    })
    touch(r)
    return ok(populateRequest(r))
  }
  return [
    ['get', new RegExp(`^/${base}/personal-history/([^/]+)$`), ({match, query, user}) =>
      ok(paginate(filterRequests(list.filter(r => r.user === user && family(match[1]).includes(r.department)), query).map(populateRequest), query))],
    ['get', new RegExp(`^/${base}/history/([^/]+)$`), ({match, query}) =>
      ok(paginate(filterRequests(list.filter(r => family(match[1]).includes(r.department)), query).map(populateRequest), query))],
    ['get', new RegExp(`^/${base}/history$`), ({query, user}) =>
      ok(paginate(filterRequests(list.filter(r => r.user === user), query).map(populateRequest), query))],
    ['get', new RegExp(`^/${base}/awaiting-approval/([^/]+)$`), ({match, query, user}) => {
      const waiting = list.filter(r => r.status === 'pending' && r.user !== user && family(match[1]).includes(r.awaitingApprovalFrom)).sort(newest).map(populateRequest)
      // the permission screen pages this list, the vacation screen takes it whole
      return ok(pagedWaiting ? paginate(waiting, query) : waiting)
    }],
    ...any(new RegExp(`^/${base}/cancel/([^/]+)$`), act('canceled')),
    ...any(new RegExp(`^/${base}/accept/([^/]+)$`), act('accepted')),
    ...any(new RegExp(`^/${base}/reject/([^/]+)$`), act('rejected')),
    ...any(new RegExp(`^/${base}/grant-access/([^/]+)$`), ({match}) => {
      const r = byId(list, match[1])
      if (r) touch(Object.assign(r, {isGrantedToVice: true}))
      return ok(r && populateRequest(r))
    }),
    ['post', new RegExp(`^/${base}$`), ({body, user}) => {
      const r = {
        _id: oid(),
        user,
        department: body.department,
        status: 'pending',
        awaitingApprovalFrom: body.department,
        canBeCanceled: true,
        isGrantedToVice: false,
        attachment: body.attachment && body.attachment.link ? body.attachment : {link: '', path: ''},
        createdAt: nowIso(),
        updatedAt: nowIso(),
        ...extraCreate(body),
      }
      list.unshift(r)
      return ok(populateRequest(r))
    }],
  ]
}

const permissionRoutes = requestRoutes('permission-request', db.permissionRequests, body => ({
  date: body.date ? new Date(body.date).toISOString() : nowIso(),
  from: body.from ? new Date(body.from).toISOString() : nowIso(),
  to: body.to ? new Date(body.to).toISOString() : nowIso(),
  duration: asDuration(body.from, body.to),
  reason: body.reason || '',
}), true)

const vacationRoutes = requestRoutes('vacation-request', db.vacationRequests, body => {
  const suggestions = asArray(body.suggestions).filter(s => s && s.start)
  const start = body.start || suggestions[0]?.start || at(7)
  const end = body.end || suggestions[0]?.end || start
  const days = Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000) + 1)
  return {
    start: new Date(start).toISOString(),
    end: new Date(end).toISOString(),
    duration: {days, hours: 0, minutes: 0},
    leaveStatus: body.leaveStatus || 'certain',
    vacationType: body.vacationType || 'annualVacation',
    suggestions: suggestions.map(s => ({_id: oid(), start: new Date(s.start).toISOString(), end: new Date(s.end).toISOString()})),
    overlappingVacations: [],
    date: nowIso(),
  }
})

// ---------------------------------------------------------------- users

const userQualifications = {}
const userCourses = {}
const userAttachments = {}
const seedProfileExtras = id => {
  if (userQualifications[id]) return
  const u = byId(db.users, id)
  const i = db.users.indexOf(u)
  userQualifications[id] = [
    {_id: oid(), name: u?.degree === 'Doctorate' ? 'Doctor of Medicine' : 'Bachelor of Science', university: ['King Saud University', 'Imam Abdulrahman Bin Faisal University', 'King Abdulaziz University'][i % 3], graduationYear: `${2004 + (i % 12)}`, rate: ['Excellent', 'Very good'][i % 2], degree: u?.degree || 'Bachelor', attachment: {link: '', path: ''}},
  ]
  userCourses[id] = [
    {_id: oid(), name: 'Basic Life Support (BLS)', description: 'American Heart Association certified course', date: at(-200 + i * 3), duration: '1 day', attachment: {link: '', path: ''}},
    {_id: oid(), name: 'Infection Prevention and Control', description: 'Hospital mandatory training', date: at(-90 + i), duration: '2 days', attachment: {link: '', path: ''}},
  ]
  userAttachments[id] = {}
}

const listUsers = query => {
  const q = query.get('search') || query.get('q') || query.get('name')
  const archived = query.get('isArchived')
  return db.users
    .filter(u => (archived === 'true' ? u.isArchived : archived === 'false' ? !u.isArchived : true))
    .filter(u => text({a: u.firstNameEN, b: u.lastNameEN, c: u.firstNameAR, d: u.lastNameAR, e: u.email, f: u.jobTitle}, q))
    .map(u => person(u._id))
}

const updateUser = ({match, body}) => {
  const u = byId(db.users, match[1])
  if (!u) return fail(404, 'User not found', 'المستخدم غير موجود')
  const {avatar, departmentsAccess: _skip, ...rest} = body
  Object.assign(u, rest)
  if (avatar && avatar.link) u.avatar = avatar
  if (typeof u.role === 'string') u.role = byId(db.roles, u.role)
  touch(u)
  return ok(profile(u._id))
}

const userRoutes = [
  ['post', /^\/user\/login$/, ({body}) => {
    const u = db.users.find(x => x.email.toLowerCase() === String(body.email || '').trim().toLowerCase())
    if (!u || (u._id === db.users[0]._id && body.password !== db.DEMO_PASSWORD))
      return fail(401, 'Wrong email or password', 'البريد الإلكتروني أو كلمة المرور غير صحيحة')
    return ok(sign(u._id))
  }],
  ['post', /^\/user\/refresh-token$/, ({body}) => {
    const claims = readToken(body.refreshToken)
    if (!claims || !claims.userId || claims.exp * 1000 < Date.now() || !byId(db.users, claims.userId))
      return fail(401, 'Session expired', 'انتهت الجلسة')
    return ok(sign(claims.userId))
  }],
  ['post', /^\/user\/request-password-reset$/, () => ok({message: 'A reset link was sent to your email'})],
  ['post', /^\/user\/reset-password$/, () => ok({message: 'Password updated'})],

  ['get', /^\/user\/export$/, () => {
    const rows = [['Name', 'Email', 'Job title', 'Phone'], ...db.users.map(u => [`${u.firstNameEN} ${u.lastNameEN}`, u.email, u.jobTitle, u.phoneNumber])]
    return {raw: rows.map(r => r.join(',')).join('\n')}
  }],
  ['get', /^\/user\/with-permission\/system$/, ({query}) => {
    const perms = many(query, 'permissions')
    return ok(db.users.filter(u => !u.isArchived && (u.isAdmin || !perms.length || perms.some(p => u.role?.permissions?.includes(p)))).map(u => person(u._id)))
  }],
  ['get', /^\/user\/me$/, ({user}) => ok(profile(user))],

  ['get', /^\/user\/qualifications\/([^/]+)$/, ({match}) => (seedProfileExtras(match[1]), ok(userQualifications[match[1]]))],
  ['post', /^\/user\/qualifications\/([^/]+)$/, ({match, body}) => {
    seedProfileExtras(match[1])
    const q = {_id: oid(), ...body, attachment: body.attachment?.link ? body.attachment : {link: '', path: ''}}
    userQualifications[match[1]].push(q)
    return ok(q)
  }],
  ['delete', /^\/user\/qualifications\/qualification\/([^/]+)$/, ({match}) => {
    Object.values(userQualifications).forEach(list => remove(list, match[1]))
    return ok(null)
  }],
  ...any(/^\/(?:user\/)?qualification\/([^/]+)\/user\/([^/]+)$/, ({match, body}) => {
    seedProfileExtras(match[2])
    const q = byId(userQualifications[match[2]], match[1])
    if (q) Object.assign(q, body)
    return ok(q)
  }),
  ['get', /^\/user\/courses\/([^/]+)$/, ({match}) => (seedProfileExtras(match[1]), ok(userCourses[match[1]]))],
  ['post', /^\/user\/courses\/([^/]+)$/, ({match, body}) => {
    seedProfileExtras(match[1])
    const c = {_id: oid(), ...body, attachment: body.attachment?.link ? body.attachment : {link: '', path: ''}}
    userCourses[match[1]].push(c)
    return ok(c)
  }],
  ['delete', /^\/user\/courses\/course\/([^/]+)$/, ({match}) => {
    Object.values(userCourses).forEach(list => remove(list, match[1]))
    return ok(null)
  }],
  ...any(/^\/(?:user\/)?course\/([^/]+)\/user\/([^/]+)$/, ({match, body}) => {
    seedProfileExtras(match[2])
    const c = byId(userCourses[match[2]], match[1])
    if (c) Object.assign(c, body)
    return ok(c)
  }),
  ['get', /^\/user\/attachments\/([^/]+)$/, ({match}) => (seedProfileExtras(match[1]), ok(userAttachments[match[1]]))],
  ...any(/^\/user\/attachments\/([^/]+)$/, ({match, body}) => {
    seedProfileExtras(match[1])
    const file = Object.values(body).find(v => v && v.link)
    const type = body.type || Object.keys(body).find(k => body[k] && body[k].link)
    if (type) userAttachments[match[1]][type] = {...(file || {}), expires: body.expires || ''}
    return ok(userAttachments[match[1]])
  }),
  ['delete', /^\/user\/attachments\/([^/]+)\/([^/]+)$/, ({match}) => {
    seedProfileExtras(match[1])
    userAttachments[match[1]][match[2]] = {}
    return ok(userAttachments[match[1]])
  }],
  ...any(/^\/user\/role\/([^/]+)$/, ({match, body}) => {
    const u = byId(db.users, match[1])
    if (u) touch(Object.assign(u, {role: byId(db.roles, body.role || body.roleId)}))
    return ok(profile(match[1]))
  }),
  ...any(/^\/user\/([^/]+)\/vacations-limit$/, ({match, body}) => {
    const u = byId(db.users, match[1])
    if (u) touch(Object.assign(u, {vacations: {...u.vacations, ...(body.vacations || body)}}))
    return ok(profile(match[1]))
  }),
  ['post', /^\/user\/([^/]+)\/archive$/, ({match}) => {
    const u = byId(db.users, match[1])
    if (u) touch(Object.assign(u, {isArchived: true}))
    return ok(null)
  }],
  ['post', /^\/user\/([^/]+)\/unarchive$/, ({match}) => {
    const u = byId(db.users, match[1])
    if (u) touch(Object.assign(u, {isArchived: false}))
    return ok(null)
  }],
  ['get', /^\/user$/, ({query}) =>
    query.get('noPagination') === 'true' ? ok(listUsers(query)) : ok(paginate(listUsers(query), query, 10))],
  ['post', /^\/user$/, ({body}) => {
    if (db.users.some(u => u.email === body.email))
      return fail(400, 'This email is already used', 'البريد الإلكتروني مستخدم')
    const u = {
      _id: oid(),
      firstNameEN: '',
      lastNameEN: '',
      firstNameAR: '',
      lastNameAR: '',
      avatar: {link: '', path: ''},
      isAdmin: false,
      isActive: true,
      isArchived: false,
      vacations: {annualDaysLeft: 30},
      tokenVersion: 1,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      lastActiveAt: nowIso(),
      ...body,
    }
    u.role = byId(db.roles, body.role) || undefined
    db.users.push(u)
    return ok(profile(u._id))
  }],
  ['get', /^\/user\/([^/]+)$/, ({match}) => {
    const p = profile(match[1])
    return p ? ok(p) : fail(404, 'User not found', 'المستخدم غير موجود')
  }],
  ['put', /^\/user\/([^/]+)$/, updateUser],
  ['patch', /^\/user\/([^/]+)$/, updateUser],
]

// ---------------------------------------------------------------- departments

const departmentRoutes = [
  ['get', /^\/department\/hierarchy$/, () => {
    const mains = db.departments.filter(d => d.isMain && !d.isCentral && d.level !== 1)
    return ok({
      levelOneDepartment: db.D.cluster,
      centralDepartment: db.D.central,
      mainDepartmentsAndSub: mains.map(m => ({
        ...m,
        subDepartments: db.departments.filter(d => d.mainDepartment === m._id),
      })),
    })
  }],
  ['get', /^\/department\/users$/, ({query}) => {
    const ids = many(query, 'departments')
    return ok(db.accesses.filter(a => !ids.length || ids.includes(a.department)).map(populateAccess))
  }],
  ['get', /^\/department\/([^/]+)\/users$/, ({match, query}) => {
    const inside = db.accesses.filter(a => a.department === match[1])
    if (query.get('invert') === 'true') {
      const ids = inside.map(a => a.user)
      return ok(db.users.filter(u => !ids.includes(u._id) && !u.isArchived).map(u => person(u._id)))
    }
    return ok(inside.map(populateAccess))
  }],
  ['get', /^\/department\/([^/]+)\/access$/, ({match}) =>
    ok(db.accesses.filter(a => a.department === match[1]).map(populateAccess))],
  ['post', /^\/department\/([^/]+)\/access$/, ({match, body}) => {
    asArray(body.users || body.user).forEach(userId =>
      db.accesses.push({
        _id: oid(),
        user: userId,
        department: match[1],
        role: body.role,
        isMain: !db.accesses.some(a => a.user === userId && a.isMain),
        isManager: body.isManager === true || body.isManager === 'true',
        isViceManager: body.isViceManager === true || body.isViceManager === 'true',
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }),
    )
    return ok(db.accesses.filter(a => a.department === match[1]).map(populateAccess))
  }],
  ...any(/^\/department\/access\/([^/]+)$/, ({match, body}) => {
    const a = byId(db.accesses, match[1])
    if (!a) return fail(404, 'Access not found', 'الصلاحية غير موجودة')
    Object.assign(a, body)
    return ok(populateAccess(touch(a)))
  }),
  ['delete', /^\/department\/access\/([^/]+)$/, ({match}) => (remove(db.accesses, match[1]), ok(null))],
  ['post', /^\/department\/transfere\/([^/]+)$/, ({match, body}) => {
    const a = byId(db.accesses, match[1])
    if (a) touch(Object.assign(a, {department: body.department || body.to || a.department}))
    return ok(a && populateAccess(a))
  }],
  ['get', /^\/department$/, ({query}) => {
    const type = query.get('type')
    const noAccessFor = query.get('noAccessFor')
    const busy = noAccessFor ? db.accesses.filter(a => a.user === noAccessFor).map(a => a.department) : []
    return ok(
      db.departments
        .filter(d => !type || (type === 'main' ? d.isMain : !d.isMain))
        .filter(d => !busy.includes(d._id))
        .map(d => department(d._id)),
    )
  }],
  ['post', /^\/department$/, ({body}) => {
    const d = {
      _id: oid(),
      nameEN: body.nameEN,
      nameAR: body.nameAR,
      isMain: !body.mainDepartment,
      isCentral: false,
      isAdmin: false,
      level: body.mainDepartment ? 4 : 3,
      type: body.mainDepartment ? 'normal' : 'main',
      ...(body.mainDepartment && {mainDepartment: body.mainDepartment}),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    db.departments.push(d)
    return ok(department(d._id))
  }],
  ['get', /^\/department\/([^/]+)$/, ({match}) => ok(department(match[1]))],
  ...any(/^\/department\/([^/]+)$/, ({match, body}) => {
    const d = byId(db.departments, match[1])
    if (d) touch(Object.assign(d, {nameEN: body.nameEN ?? d.nameEN, nameAR: body.nameAR ?? d.nameAR}))
    return ok(department(match[1]))
  }),
  ['delete', /^\/department\/([^/]+)$/, ({match}) => {
    if (db.accesses.some(a => a.department === match[1]))
      return fail(400, 'Move the employees out of this department first', 'انقل الموظفين من هذا القسم أولا')
    remove(db.departments, match[1])
    return ok(null)
  }],
]

// ---------------------------------------------------------------- roles

const roleRoutes = [
  ['get', /^\/role\/permissions$/, () => ok({system: [], department: []})],
  ['get', /^\/role$/, ({query}) => ok(db.roles.filter(r => !query.get('type') || r.type === query.get('type')))],
  ['post', /^\/role$/, ({body}) => {
    const r = {_id: oid(), nameEN: body.nameEN, nameAR: body.nameAR, type: body.type, permissions: asArray(body.permissions), createdAt: nowIso(), updatedAt: nowIso()}
    db.roles.push(r)
    return ok(r)
  }],
  ...any(/^\/role\/([^/]+)$/, ({match, body}) => {
    const r = byId(db.roles, match[1])
    if (r) touch(Object.assign(r, body, body.permissions ? {permissions: asArray(body.permissions)} : {}))
    return ok(r)
  }),
  ['delete', /^\/role\/([^/]+)$/, ({match}) => (remove(db.roles, match[1]), ok(null))],
]

// ---------------------------------------------------------------- tasks

const populateTask = t => ({
  ...t,
  assignedTo: person(t.assignedTo),
  createdBy: person(t.createdBy),
  comments: t.comments.map(c => ({...c, createdBy: person(c.createdBy)})),
})

const taskRoutes = [
  ['post', /^\/task\/([^/]+)\/comment$/, ({match, body, user}) => {
    const t = byId(db.tasks, match[1])
    if (!t) return fail(404, 'Task not found', 'المهمة غير موجودة')
    t.comments.push({_id: oid(), message: body.message || '', createdBy: user, attachment: body.file || body.attachment || {}, createdAt: nowIso()})
    return ok(populateTask(touch(t)))
  }],
  ['delete', /^\/task\/([^/]+)\/comment\/([^/]+)$/, ({match}) => {
    const t = byId(db.tasks, match[1])
    if (t) remove(t.comments, match[2])
    return ok(t && populateTask(t))
  }],
  ...any(/^\/task\/([^/]+)\/([^/]+)\/status$/, ({match, body}) => {
    const t = byId(db.tasks, match[2])
    if (t) touch(Object.assign(t, {status: body.status}))
    return ok(t && populateTask(t))
  }),
  ['get', /^\/task\/([^/]+)$/, ({match, query}) => {
    const status = query.get('status')
    return ok(db.tasks.filter(t => t.department === match[1] && (!status || t.status === status)).sort(newest).map(populateTask))
  }],
  ['post', /^\/task\/([^/]+)$/, ({match, body, user}) => {
    const t = {
      _id: oid(),
      department: match[1],
      title: body.title,
      description: body.description || '',
      deadline: body.deadline ? new Date(body.deadline).toISOString() : at(7),
      status: 'open',
      assignedTo: body.assignedTo,
      createdBy: user,
      attachment: {...(body.file && {file: body.file}), ...(body.audio && {voice: body.audio})},
      comments: [],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    db.tasks.unshift(t)
    return ok(populateTask(t))
  }],
  ...any(/^\/task\/([^/]+)\/([^/]+)$/, ({match, body}) => {
    const t = byId(db.tasks, match[2])
    if (t) touch(Object.assign(t, body))
    return ok(t && populateTask(t))
  }),
]

// ---------------------------------------------------------------- technical support

const populateTicket = t => ({
  ...t,
  createdBy: person(t.createdBy),
  assignedTo: t.assignedTo ? person(t.assignedTo) : null,
  department: byId(db.departments, t.department),
  comments: t.comments.map(c => ({...c, createdBy: person(c.createdBy)})),
})

const ticketAction = (status, assign) => ({match, body, user}) => {
  const t = byId(db.tickets, match[1])
  if (!t) return fail(404, 'Ticket not found', 'التذكرة غير موجودة')
  Object.assign(t, {status}, assign && {assignedTo: body.assignedTo || t.assignedTo || user})
  if (status === 'rejected') t.rejectionReason = body.rejectionReason || body.reason || 'Rejected'
  return ok(populateTicket(touch(t)))
}

const ticketRoutes = [
  ...any(/^\/technical-support\/([^/]+)\/accept$/, ticketAction('in_progress', true)),
  ...any(/^\/technical-support\/([^/]+)\/reject$/, ticketAction('rejected')),
  ...any(/^\/technical-support\/([^/]+)\/done$/, ticketAction('completed')),
  ['post', /^\/technical-support\/([^/]+)\/comments$/, ({match, body, user}) => {
    const t = byId(db.tickets, match[1])
    if (!t) return fail(404, 'Ticket not found', 'التذكرة غير موجودة')
    t.comments.push({_id: oid(), message: body.message || body.comment || '', createdBy: user, createdAt: nowIso()})
    touch(t)
    return ok(populateTicket(t).comments)
  }],
  ['get', /^\/technical-support$/, ({query}) => {
    const status = query.get('status')
    const type = query.get('type')
    const list = db.tickets.filter(t => (!status || t.status === status) && (!type || t.type === type)).sort(newest)
    return ok(paginate(list.map(populateTicket), query))
  }],
  ['post', /^\/technical-support$/, ({body, user}) => {
    const t = {
      _id: oid(),
      number: Math.max(...db.tickets.map(x => x.number)) + 1,
      type: body.type,
      request: body.request || 'other',
      status: 'pending',
      description: body.description || '',
      building: body.building || '',
      floor: body.floor || '',
      department: body.department,
      createdBy: user,
      assignedTo: null,
      attachment: body.attachment?.link ? body.attachment : {},
      comments: [],
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    db.tickets.unshift(t)
    return ok(populateTicket(t))
  }],
]

// ---------------------------------------------------------------- meetings

const populateMeeting = m => ({
  ...m,
  departments: m.departments.map(id => byId(db.departments, id)).filter(Boolean),
  employees: m.employees.map(e => ({...e, user: person(e.user)})),
  attendees: people(m.attendees),
  decisions: m.decisions.map(d => ({...d, assignedTo: person(d.assignedTo)})),
  createdBy: person(m.createdBy),
})

const meetingStatus = status => ({match}) => {
  const m = byId(db.meetings, match[1])
  if (m) touch(Object.assign(m, {status}))
  return ok(m && populateMeeting(m))
}

const meetingRoutes = [
  ...any(/^\/meeting\/([^/]+)\/start$/, meetingStatus('in progress')),
  ...any(/^\/meeting\/([^/]+)\/end$/, meetingStatus('done')),
  ...any(/^\/meeting\/([^/]+)\/excuse$/, ({match, body, user}) => {
    const m = byId(db.meetings, match[1])
    const e = m?.employees.find(x => x.user === user)
    if (e) Object.assign(e, {hasExcused: true, excuse: body.excuse || body.reason || ''})
    return ok(m && populateMeeting(touch(m)))
  }),
  ['get', /^\/meeting$/, ({query}) => {
    const status = query.get('status')
    const list = db.meetings.filter(m => !status || m.status === status).sort((a, b) => new Date(b.date) - new Date(a.date))
    return ok(paginate(list.map(populateMeeting), query))
  }],
  ['post', /^\/meeting$/, ({body, user}) => {
    const m = {
      _id: oid(),
      topicEN: body.topicEN,
      topicAR: body.topicAR,
      location: body.location || '',
      date: body.date ? new Date(body.date).toISOString() : at(1),
      from: body.from ? new Date(body.from).toISOString() : at(1, 9),
      to: body.to ? new Date(body.to).toISOString() : at(1, 10),
      status: 'pending',
      departments: asArray(body.departments),
      employees: asArray(body.employees).map(e => ({_id: oid(), user: typeof e === 'string' ? e : e.user, hasExcused: false})),
      attendees: [],
      agenda: asArray(body.agenda).map(a => (typeof a === 'string' ? {note: a} : a)),
      decisions: [],
      nextMeeting: {},
      createdBy: user,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    db.meetings.unshift(m)
    return ok(populateMeeting(m))
  }],
  ['get', /^\/meeting\/([^/]+)$/, ({match}) => {
    const m = byId(db.meetings, match[1])
    return m ? ok(populateMeeting(m)) : fail(404, 'Meeting not found', 'الاجتماع غير موجود')
  }],
  ...any(/^\/meeting\/([^/]+)$/, ({match, body}) => {
    const m = byId(db.meetings, match[1])
    if (!m) return fail(404, 'Meeting not found', 'الاجتماع غير موجود')
    const {employees, attendees, decisions, agenda, departments, ...rest} = body
    Object.assign(m, rest)
    if (employees) m.employees = employees.map(e => ({_id: e._id || oid(), user: e.user?._id || e.user || e, hasExcused: !!e.hasExcused}))
    if (attendees) m.attendees = attendees.map(a => a?._id || a)
    if (decisions) m.decisions = decisions.map(d => ({_id: d._id || oid(), ...d, assignedTo: d.assignedTo?._id || d.assignedTo}))
    if (agenda) m.agenda = agenda.map(a => (typeof a === 'string' ? {note: a} : a))
    if (departments) m.departments = departments.map(d => d?._id || d)
    return ok(populateMeeting(touch(m)))
  }),
]

// ---------------------------------------------------------------- memos, contacts, settings

const populateMemo = m => ({...m, to: people(m.to), createdBy: person(m.createdBy)})

const memoRoutes = [
  ['get', /^\/internal-memo$/, ({query}) => {
    const q = query.get('search') || query.get('q') || query.get('title')
    const list = db.internalMemos.filter(m => text({t: m.title, c: m.content, r: m.referenceNumber}, q)).sort((a, b) => new Date(b.date) - new Date(a.date))
    return ok(paginate(list.map(populateMemo), query))
  }],
  ['post', /^\/internal-memo$/, ({body, user}) => {
    const m = {
      _id: oid(),
      title: body.title,
      content: body.content || '',
      from: body.from || '',
      referenceNumber: body.referenceNumber || '',
      date: body.date ? new Date(body.date).toISOString() : nowIso(),
      to: asArray(body.to),
      departments: asArray(body.departments),
      attachment: body.memoFile || {link: '', path: ''},
      createdBy: user,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      __v: 0,
    }
    db.internalMemos.unshift(m)
    return ok(populateMemo(m))
  }],
  ...any(/^\/internal-memo\/([^/]+)$/, ({match, body}) => {
    const m = byId(db.internalMemos, match[1])
    if (!m) return fail(404, 'Memo not found', 'التعميم غير موجود')
    const {memoFile, ...rest} = body
    Object.assign(m, rest)
    if (rest.to) m.to = asArray(rest.to)
    if (rest.departments) m.departments = asArray(rest.departments)
    if (memoFile) m.attachment = memoFile
    return ok(populateMemo(touch(m)))
  }),
  ['delete', /^\/internal-memo\/([^/]+)$/, ({match}) => (remove(db.internalMemos, match[1]), ok(null))],
]

const contactRoutes = [
  ['get', /^\/contact$/, ({query}) => {
    const q = query.get('search') || query.get('q') || query.get('name')
    return ok(db.contacts.filter(c => text({a: c.firstNameEN, b: c.lastNameEN, c: c.firstNameAR, d: c.lastNameAR, e: c.company, f: c.jobtitle}, q)))
  }],
  ['post', /^\/contact$/, ({body}) => {
    const c = {_id: oid(), ...body, avatar: body.avatar?.link ? body.avatar : {link: '', path: ''}, createdAt: nowIso(), updatedAt: nowIso()}
    db.contacts.push(c)
    return ok(c)
  }],
  ...any(/^\/contact\/([^/]+)$/, ({match, body}) => {
    const c = byId(db.contacts, match[1])
    if (!c) return fail(404, 'Contact not found', 'جهة الاتصال غير موجودة')
    const {avatar, ...rest} = body
    Object.assign(c, rest)
    if (avatar?.link) c.avatar = avatar
    return ok(touch(c))
  }),
  ['delete', /^\/contact\/([^/]+)$/, ({match}) => (remove(db.contacts, match[1]), ok(null))],
]

const settingsRoutes = [
  ['get', /^\/settings$/, () => ok(db.settings)],
  ...any(/^\/settings$/, ({body}) => ok(Object.assign(db.settings, body))),
]

// ---------------------------------------------------------------- admin communications

const populateTransaction = t => ({
  ...t,
  employees: people(t.employees),
  reviewers: people(t.reviewers),
  observers: people(t.observers),
  createdBy: person(t.createdBy),
  replies: t.replies.map(r => ({...r, createdBy: person(r.createdBy)})),
  logs: t.logs.map(l => ({...l, user: person(l.user)})),
})

const transactionRoutes = [
  ['post', /^\/admin-com\/([^/]+)\/reply$/, ({match, body, user}) => {
    const t = byId(db.transactions, match[1])
    if (!t) return fail(404, 'Transaction not found', 'المعاملة غير موجودة')
    t.replies.push({_id: oid(), note: body.note || '', createdBy: user, attachment: body.file || {}, createdAt: nowIso()})
    t.logs.push({_id: oid(), user, actions: ['replied'], createdAt: nowIso()})
    return ok(populateTransaction(touch(t)))
  }],
  ['delete', /^\/admin-com\/([^/]+)\/reply\/([^/]+)$/, ({match}) => {
    const t = byId(db.transactions, match[1])
    if (t) remove(t.replies, match[2])
    return ok(t && populateTransaction(t))
  }],
  ['get', /^\/admin-com$/, ({query}) => {
    const archived = query.get('isArchived') === 'true'
    const status = query.get('status')
    const q = query.get('search') || query.get('q')
    const list = db.transactions
      .filter(t => !!t.isArchived === archived && (!status || t.status === status) && text({n: t.number, s: t.statement}, q))
      .sort((a, b) => new Date(b.transactionDate) - new Date(a.transactionDate))
    return ok(paginate(list.map(populateTransaction), query))
  }],
  ['post', /^\/admin-com$/, ({body, user}) => {
    const t = {
      _id: oid(),
      number: body.number || `TR-${2410 + db.transactions.length}`,
      type: body.type || 'Normal',
      statement: body.statement || '',
      status: 'pending',
      transactionDate: body.transactionDate ? new Date(body.transactionDate).toISOString() : nowIso(),
      employees: asArray(body.employees),
      reviewers: asArray(body.reviewers),
      observers: asArray(body.observers),
      attachments: {...(body.file && {file: body.file}), ...(body.audio && {voice: body.audio})},
      isArchived: false,
      replies: [],
      logs: [{_id: oid(), user, actions: ['created'], createdAt: nowIso()}],
      createdBy: user,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    db.transactions.unshift(t)
    return ok(populateTransaction(t))
  }],
  ['get', /^\/admin-com\/([^/]+)$/, ({match}) => {
    const t = byId(db.transactions, match[1])
    return t ? ok(populateTransaction(t)) : fail(404, 'Transaction not found', 'المعاملة غير موجودة')
  }],
  ...any(/^\/admin-com\/([^/]+)$/, ({match, body, user}) => {
    const t = byId(db.transactions, match[1])
    if (!t) return fail(404, 'Transaction not found', 'المعاملة غير موجودة')
    const changed = Object.keys(body).filter(k => k !== '_id')
    Object.assign(t, body)
    ;['employees', 'reviewers', 'observers'].forEach(k => {
      if (body[k]) t[k] = asArray(body[k]).map(x => x?._id || x)
    })
    if (body.isArchived !== undefined) t.isArchived = body.isArchived === true || body.isArchived === 'true'
    if (changed.length) t.logs.push({_id: oid(), user, actions: changed.map(k => `updated ${k}`), createdAt: nowIso()})
    return ok(populateTransaction(touch(t)))
  }),
  ['delete', /^\/admin-com\/([^/]+)$/, ({match}) => (remove(db.transactions, match[1]), ok(null))],
]

// ---------------------------------------------------------------- performance

const findStep = id => {
  for (const g of db.performanceSchema) {
    const s = g.steps.find(x => x._id === id)
    if (s) return s
  }
  return null
}
const populatePerformance = p => ({...p, user: person(p.user), department: byId(db.departments, p.department)})
const scoreOf = p => {
  const values = p.performance.flatMap(g => g.steps.map(s => Number(s.value) || 0))
  const rate = values.length ? Math.round(values.reduce((a, b) => a + b, 0) / values.length) : 0
  return {rate, stars: Math.round((rate / 20) * 2) / 2}
}

const performanceRoutes = [
  ['get', /^\/performance\/schema$/, () => ok(db.performanceSchema)],
  ['post', /^\/performance\/schema\/group$/, ({body}) => {
    const g = {group: {_id: oid(), nameEN: body.nameEN, nameAR: body.nameAR}, steps: []}
    db.performanceSchema.push(g)
    return ok(g)
  }],
  ['post', /^\/performance\/schema\/step$/, ({body}) => {
    const g = db.performanceSchema.find(x => x.group._id === (body.group || body.groupId))
    const s = {_id: oid(), nameEN: body.nameEN, nameAR: body.nameAR}
    if (g) g.steps.push(s)
    return ok(s)
  }],
  ...any(/^\/performance\/group\/([^/]+)$/, ({match, body}) => {
    const g = db.performanceSchema.find(x => x.group._id === match[1])
    if (g) Object.assign(g.group, body)
    return ok(g)
  }),
  ['delete', /^\/performance\/group\/([^/]+)$/, ({match}) => {
    const i = db.performanceSchema.findIndex(x => x.group._id === match[1])
    if (i > -1) db.performanceSchema.splice(i, 1)
    return ok(null)
  }],
  ...any(/^\/performance\/step\/([^/]+)$/, ({match, body}) => {
    const s = findStep(match[1])
    if (s) Object.assign(s, body)
    return ok(s)
  }),
  ['post', /^\/performance\/([^/]+)\/user$/, ({match, body}) => {
    const groups = {}
    asArray(body.steps).forEach(({group, step, value}) => {
      const g = db.performanceSchema.find(x => x.group._id === group)
      if (!g) return
      groups[group] = groups[group] || {group: g.group, steps: []}
      groups[group].steps.push({_id: oid(), step: findStep(step), value: Number(value) || 0})
    })
    const p = {
      _id: oid(),
      user: body.user,
      department: match[1],
      date: body.date ? new Date(body.date).toISOString() : nowIso(),
      performance: Object.values(groups),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    Object.assign(p, scoreOf(p))
    db.performances.unshift(p)
    return ok(populatePerformance(p))
  }],
  ...any(/^\/performance\/([^/]+)\/user\/step\/([^/]+)$/, ({match, body}) => {
    for (const p of db.performances)
      for (const g of p.performance)
        for (const s of g.steps)
          if (s._id === match[2]) {
            s.value = Number(body.value) || 0
            Object.assign(p, scoreOf(p))
            return ok(populatePerformance(p))
          }
    return fail(404, 'Step not found', 'غير موجود')
  }),
  ['get', /^\/performance\/([^/]+)\/user\/history$/, ({match, user}) =>
    ok(db.performances.filter(p => p.user === user && family(match[1]).includes(p.department)).sort((a, b) => new Date(b.date) - new Date(a.date)).map(populatePerformance))],
  ['get', /^\/performance\/([^/]+)\/history$/, ({match, query}) => {
    const deps = family(match[1])
    const list = db.performances.filter(p => deps.includes(p.department)).sort((a, b) => new Date(b.date) - new Date(a.date))
    return ok(paginate(list.map(populatePerformance), query, 12))
  }],
]

// ---------------------------------------------------------------- shifts

const populateShift = s => ({...s, employees: s.employees.map(e => ({...e, user: person(e.user)}))})

const dayOf = date => ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][date.getDay()]

const shiftRoutes = [
  ['get', /^\/shift\/agenda$/, ({query}) => {
    const day = query.get('day') ? new Date(query.get('day')) : new Date()
    const start = new Date(day.getFullYear(), day.getMonth(), day.getDate())
    const end = new Date(start.getTime() + 86400000)
    const activeUsers = db.shifts
      .filter(s => s.activeDays.includes(dayOf(start)) && new Date(s.start) <= end && new Date(s.end) >= start)
      .flatMap(s => s.employees.map(e => ({_id: e._id, user: person(e.user), shift: s._id})))
    const usersInVacation = db.vacationRequests
      .filter(v => v.status === 'accepted' && new Date(v.start) < end && new Date(v.end) >= start)
      .map(v => ({_id: v._id, user: person(v.user), start: v.start, end: v.end}))
    const usersWithPermission = db.permissionRequests
      .filter(p => p.status === 'accepted' && new Date(p.from) < end && new Date(p.to) >= start)
      .map(p => ({_id: p._id, user: person(p.user), from: p.from, to: p.to}))
    return ok({activeUsers, usersInVacation, usersWithPermission})
  }],
  ['get', /^\/shift\/assigned$/, ({user}) =>
    ok(db.shifts.filter(s => s.employees.some(e => e.user === user)).map(s => ({_id: s._id, user: person(user), shift: s})))],
  ['post', /^\/shift\/([^/]+)\/employees\/add$/, ({match, body}) => {
    const s = byId(db.shifts, match[1])
    if (!s) return fail(404, 'Shift not found', 'المناوبة غير موجودة')
    asArray(body.employees || body.users || body.user).forEach(id => {
      if (!s.employees.some(e => e.user === id)) s.employees.push({_id: oid(), user: id})
    })
    return ok(populateShift(touch(s)))
  }],
  ...any(/^\/shift\/([^/]+)\/employees\/remove\/([^/]+)$/, ({match}) => {
    const s = byId(db.shifts, match[1])
    if (s) s.employees = s.employees.filter(e => e.user !== match[2])
    return ok(s && populateShift(s))
  }),
  ['delete', /^\/shift\/([^/]+)\/employees\/remove\/([^/]+)$/, ({match}) => {
    const s = byId(db.shifts, match[1])
    if (s) s.employees = s.employees.filter(e => e.user !== match[2])
    return ok(s && populateShift(s))
  }],
  ['get', /^\/shift$/, () => ok(db.shifts.map(populateShift))],
  ['post', /^\/shift$/, ({body}) => {
    const s = {
      _id: oid(),
      nameEN: body.nameEN,
      nameAR: body.nameAR,
      activeDays: asArray(body.activeDays),
      start: body.start ? new Date(body.start).toISOString() : at(0),
      end: body.end ? new Date(body.end).toISOString() : at(30),
      isAllDay: true,
      employees: asArray(body.employees).map(e => ({_id: oid(), user: e?.user || e})),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    db.shifts.push(s)
    return ok(populateShift(s))
  }],
  ['get', /^\/shift\/([^/]+)$/, ({match}) => {
    const s = byId(db.shifts, match[1])
    return s ? ok(populateShift(s)) : fail(404, 'Shift not found', 'المناوبة غير موجودة')
  }],
  ...any(/^\/shift\/([^/]+)$/, ({match, body}) => {
    const s = byId(db.shifts, match[1])
    if (!s) return fail(404, 'Shift not found', 'المناوبة غير موجودة')
    const {employees, ...rest} = body
    Object.assign(s, rest)
    if (employees) s.employees = asArray(employees).map(e => ({_id: oid(), user: e?.user?._id || e?.user || e}))
    return ok(populateShift(touch(s)))
  }),
]

// ---------------------------------------------------------------- appointments

const appointmentRoutes = [
  ['post', /^\/appointment\/cancel\/([^/]+)$/, ({match}) => {
    const a = byId(db.appointments, match[1])
    if (a) touch(Object.assign(a, {isCanceled: true}))
    return ok(a)
  }],
  ['post', /^\/appointment\/done\/([^/]+)$/, ({match}) => {
    const a = byId(db.appointments, match[1])
    if (a) touch(Object.assign(a, {isDone: true}))
    return ok(a)
  }],
  ['get', /^\/appointment$/, ({query}) => {
    const start = query.get('start') ? new Date(query.get('start')) : null
    const end = query.get('end') ? new Date(query.get('end')) : null
    return ok(db.appointments.filter(a => (!start || isNaN(start) || new Date(a.end) >= start) && (!end || isNaN(end) || new Date(a.start) <= end)))
  }],
  ['post', /^\/appointment$/, ({body, user}) => {
    const a = {
      _id: oid(),
      isAllDay: false,
      isDone: false,
      isCanceled: false,
      description: '',
      createdBy: user,
      ...body,
      title: body.titleEN || body.title,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    }
    db.appointments.push(a)
    return ok(a)
  }],
  ...any(/^\/appointment\/([^/]+)$/, ({match, body}) => {
    const a = byId(db.appointments, match[1])
    if (!a) return fail(404, 'Appointment not found', 'الموعد غير موجود')
    Object.assign(a, body)
    if (body.titleEN) a.title = body.titleEN
    return ok(touch(a))
  }),
  ['delete', /^\/appointment\/([^/]+)$/, ({match}) => (remove(db.appointments, match[1]), ok(null))],
]

// ---------------------------------------------------------------- notifications and chat

const notificationRoutes = [
  ['get', /^\/notifications\/myNotifications$/, ({user}) =>
    ok({
      _id: 'notifications',
      user: person(user),
      messages: db.notifications
        .filter(n => !n.isCleared)
        .sort(newest)
        .map(n => ({...n, from: person(n.from)})),
    })],
  ['patch', /^\/notifications\/setReadMessage$/, ({body}) => {
    const n = byId(db.notifications, body.messageId)
    if (n) n.isRead = true
    return ok(null)
  }],
  ['patch', /^\/notifications\/setAllReadMessage$/, () => {
    db.notifications.forEach(n => {
      n.isRead = true
    })
    return ok(null)
  }],
]

export const populateConversation = c => ({
  ...c,
  members: c.members.map(m => ({...m, user: person(m.user)})),
})

const chatRoutes = [
  ['get', /^\/chats\/conversation$/, ({user}) =>
    ok(
      db.conversations
        .filter(c => c.members.some(m => m.user === user))
        .sort((a, b) => new Date(b.lastMessage?.createdAt || b.createdAt) - new Date(a.lastMessage?.createdAt || a.createdAt))
        .map(populateConversation),
    )],
  ['post', /^\/chats\/conversation$/, ({body, user}) => {
    const other = asArray(body.members)[0]
    let c = db.conversations.find(x => x.members.some(m => m.user === user) && x.members.some(m => m.user === other))
    if (!c) {
      c = {
        _id: oid(),
        members: [
          {_id: oid(), user, unReadMessages: 0},
          {_id: oid(), user: other, unReadMessages: 0},
        ],
        createdAt: nowIso(),
        updatedAt: nowIso(),
      }
      db.conversations.unshift(c)
    }
    return ok(populateConversation(c))
  }],
  ['get', /^\/chats\/messages\/([^/]+)$/, ({match, user}) => {
    const list = db.messages.filter(m => m.conversationId === match[1])
    list.forEach(m => {
      if (m.from !== user) m.isRead = true
    })
    const c = byId(db.conversations, match[1])
    c?.members.forEach(m => {
      if (m.user === user) m.unReadMessages = 0
    })
    return ok(list)
  }],
  ['get', /^\/chats\/(allChatUsers|myChats)$/, ({user}) =>
    ok(db.users.filter(u => u._id !== user && !u.isArchived).map(u => person(u._id)))],
]

export const routes = [
  ...userRoutes,
  ...departmentRoutes,
  ...roleRoutes,
  ...permissionRoutes,
  ...vacationRoutes,
  ['get', /^\/vacation-request\/vacation-status$/, () => ok(db.vacationStatus)],
  ['get', /^\/vacation-request\/types$/, ({query}) =>
    ok(query.get('status') === 'compensatory' ? db.compensatoryTypes : db.vacationTypes)],
  ...taskRoutes,
  ...ticketRoutes,
  ...meetingRoutes,
  ...memoRoutes,
  ...contactRoutes,
  ...settingsRoutes,
  ...transactionRoutes,
  ...performanceRoutes,
  ...shiftRoutes,
  ...appointmentRoutes,
  ...notificationRoutes,
  ...chatRoutes,
]
