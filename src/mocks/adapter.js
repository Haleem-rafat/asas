// Axios adapter that answers API calls from in-memory data, so the demo runs
// without the Asas backend. The route table is in ./api.js. Set
// VITE_USE_MOCKS=false to talk to a real server instead.

const LATENCY = 250

export const mocksEnabled = import.meta.env.VITE_USE_MOCKS !== 'false'

// The app decodes the access token to read the user and `exp`, so hand out
// real-looking, unsigned JWTs.
const b64 = obj =>
  btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
    .replace(/=+$/, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')

export function makeToken(claims, ttlSeconds) {
  const now = Math.floor(Date.now() / 1000)
  const payload = {...claims, iat: now, exp: now + ttlSeconds}
  return `${b64({alg: 'HS256', typ: 'JWT'})}.${b64(payload)}.demo`
}

export function readToken(token) {
  try {
    const part = String(token)
      .split('.')[1]
      .replace(/-/g, '+')
      .replace(/_/g, '/')
    return JSON.parse(decodeURIComponent(escape(atob(part))))
  } catch {
    return null
  }
}

export const ok = (data, extra = {}) => ({data: {success: true, data, ...extra}})
export const fail = (status, en, ar) => ({
  status,
  data: {success: false, message: {en, ar}, errors: [{message: en}]},
})

// mongoose-paginate shape: {docs, page, totalPages, totalDocs, limit}
export function paginate(list, query, limitDefault = 10) {
  const limit = Number(query.get('limit')) || limitDefault
  const page = Number(query.get('page')) || 1
  return {
    docs: list.slice((page - 1) * limit, page * limit),
    page,
    limit,
    totalDocs: list.length,
    totalPages: Math.max(1, Math.ceil(list.length / limit)),
  }
}

// query values that may be sent as key, key[] or key=1,2
export function many(query, key) {
  return [...query.getAll(key), ...query.getAll(`${key}[]`)]
    .flatMap(v => String(v).split(','))
    .map(v => v.trim())
    .filter(Boolean)
}

// FormData -> plain object. Files become blob urls so uploads show up.
// `list[]` and `list[0]` keys become arrays, `obj[key]` keys are nested.
function readForm(form) {
  const out = {}
  form.forEach((value, rawKey) => {
    const v =
      value instanceof Blob
        ? {link: URL.createObjectURL(value), path: value.name || 'file'}
        : value
    const list = rawKey.match(/^(\w+)\[\d*\]$/)
    if (list) {
      out[list[1]] = [].concat(out[list[1]] || [], v)
      return
    }
    const nested = rawKey.match(/^(\w+)\[(\w+)\]$/)
    const target = nested ? (out[nested[1]] = out[nested[1]] || {}) : out
    const key = nested ? nested[2] : rawKey
    target[key] = v
  })
  return out
}

function readBody(data) {
  if (typeof FormData !== 'undefined' && data instanceof FormData)
    return readForm(data)
  if (!data || typeof data !== 'string') return data || {}
  try {
    return JSON.parse(data)
  } catch {
    return {}
  }
}

function parse(config) {
  const base = String(config.baseURL || '').replace(/^https?:\/\/[^/]+/, '')
  let raw = (config.url || '').trim().replace(/^https?:\/\/[^/]+/, '')
  if (base && raw.startsWith(base)) raw = raw.slice(base.length)
  const [path, search = ''] = raw.split('?')
  const query = new URLSearchParams(search)
  Object.entries(config.params || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null) query.set(k, v)
  })
  return {
    path: `/${path.replace(/^\/+/, '').replace(/\/+$/, '')}`.replace(
      /^\/api(?=\/)/,
      '',
    ),
    query,
  }
}

const header = (config, name) => {
  const headers = config.headers || {}
  const key = Object.keys(headers).find(k => k.toLowerCase() === name)
  return key ? headers[key] : undefined
}

// routes: [method, pattern, handler({match, query, body, user})]; first match
// wins. `user` is the id from the bearer token, if any.
export function createMockAdapter(routes) {
  return function mockAdapter(config) {
    const method = (config.method || 'get').toLowerCase()
    const {path, query} = parse(config)
    const bearer = String(header(config, 'authorization') || '').replace(
      /^Bearer\s+/i,
      '',
    )
    const claims = bearer ? readToken(bearer) : null
    const user = claims && claims.exp * 1000 > Date.now() ? claims.userId : null
    const route = routes.find(([m, pattern]) => m === method && pattern.test(path))

    if (!route) console.warn(`[mock] no route for ${method.toUpperCase()} ${path}`)

    let result
    try {
      result = route
        ? route[2]({
            match: path.match(route[1]),
            query,
            body: readBody(config.data),
            user,
          })
        : fail(404, `No mock for ${method.toUpperCase()} ${path}`, 'غير موجود')
    } catch (e) {
      console.error(e)
      result = fail(500, 'Something went wrong', 'حدث خطأ ما')
    }

    // deep copy, so screens never hold references into the mock db
    const response = {
      data:
        result.raw !== undefined
          ? result.raw
          : JSON.parse(JSON.stringify(result.data ?? null)),
      status: result.status || 200,
      statusText: 'OK',
      headers: {},
      config,
      request: {},
    }

    return new Promise((resolve, reject) =>
      setTimeout(() => {
        if (response.status >= 400) {
          const error = new Error(
            `Request failed with status code ${response.status}`,
          )
          error.response = response
          error.config = config
          error.isAxiosError = true
          reject(error)
        } else resolve(response)
      }, LATENCY),
    )
  }
}

export function installMocks(axiosInstances, routes) {
  if (!mocksEnabled) return
  const adapter = createMockAdapter(routes)
  axiosInstances.forEach(instance => {
    instance.defaults.adapter = adapter
  })
}
