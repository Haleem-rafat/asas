// Stands in for the socket.io connection used by chat. Messages you send are
// stored in the mock data and echoed back the way the server does, and the
// other person answers a few seconds later.
import * as db from './data'
import {oid} from './data'

const REPLIES = [
  'Noted, thank you.',
  'Sure, I will take care of it today.',
  'OK, I will send it to you before the end of the shift.',
  'Thanks for the update!',
  'Let me check and get back to you.',
]

export function createFakeSocket({userId}) {
  const handlers = {}
  const timers = new Set()
  const fire = (event, data) =>
    (handlers[event] || []).slice().forEach(fn => fn(data))

  const later = (fn, ms) => {
    const t = setTimeout(() => {
      timers.delete(t)
      fn()
    }, ms)
    timers.add(t)
  }

  const store = (conversationId, from, message) => {
    const m = {
      _id: oid(),
      conversationId,
      from,
      message,
      isRead: false,
      attachments: {photos: []},
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    db.messages.push(m)
    const c = db.conversations.find(x => x._id === conversationId)
    if (c) {
      c.lastMessage = m
      c.updatedAt = m.createdAt
    }
    return m
  }

  return {
    connected: true,
    id: 'demo-socket',
    on(event, fn) {
      ;(handlers[event] = handlers[event] || []).push(fn)
      return this
    },
    off(event, fn) {
      if (!fn) delete handlers[event]
      else handlers[event] = (handlers[event] || []).filter(h => h !== fn)
      return this
    },
    emit(event, payload, ack) {
      if (event === 'send message' && payload?.data) {
        const mine = store(payload.conversationId, userId, String(payload.data))
        later(() => {
          if (typeof ack === 'function') ack()
          fire('receive message', {...mine, isRead: true})
        }, 150)

        const c = db.conversations.find(x => x._id === payload.conversationId)
        const other = c?.members.find(m => m.user !== userId)?.user
        if (other)
          later(() => {
            const reply = store(
              payload.conversationId,
              other,
              REPLIES[Math.floor(Math.random() * REPLIES.length)],
            )
            fire('receive message', reply)
          }, 2500 + Math.random() * 2000)
      } else if (typeof ack === 'function') {
        later(ack, 100)
      }
      return this
    },
    disconnect() {
      timers.forEach(clearTimeout)
      timers.clear()
      this.connected = false
      return this
    },
    close() {
      return this.disconnect()
    },
  }
}
