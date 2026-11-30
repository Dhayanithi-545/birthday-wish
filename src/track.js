const ENDPOINT = '/api/track'

const SECTIONS = [
  ['.descwrap', '2/8 · Diving Down'],
  ['#school', '3/8 · School Days'],
  ['#grow', '4/8 · Growing Up'],
  ['#recent', '5/8 · Recent Memories'],
  ['#izo', '6/8 · Izo (Cat)'],
  ['#surf', '7/8 · Birthday Cake'],
  ['#end', '8/8 · Final Gift']
]

const getDevice = () => {
  const ua = navigator.userAgent || ''
  const kind = /iPhone/i.test(ua) ? 'iPhone'
    : /iPad/i.test(ua) ? 'iPad'
    : /Android/i.test(ua) ? (/Mobile/i.test(ua) ? 'Android Phone' : 'Android Tablet')
    : /Mobi/i.test(ua) ? 'Mobile'
    : 'Desktop'
  const os = /iPhone|iPad|iPod/i.test(ua) ? 'iOS'
    : /Android/i.test(ua) ? 'Android'
    : /Windows/i.test(ua) ? 'Windows'
    : /Mac OS/i.test(ua) ? 'macOS'
    : /Linux/i.test(ua) ? 'Linux'
    : 'Other OS'
  const browser = /WhatsApp/i.test(ua) ? 'WhatsApp'
    : /Instagram/i.test(ua) ? 'Instagram'
    : /FBAN|FBAV/i.test(ua) ? 'Facebook'
    : /Edg/i.test(ua) ? 'Edge'
    : /Chrome|CriOS/i.test(ua) ? 'Chrome'
    : /Firefox|FxiOS/i.test(ua) ? 'Firefox'
    : /Safari/i.test(ua) ? 'Safari'
    : 'Browser'
  return `${kind} (${os} · ${browser})`
}

const ordinal = n => {
  const mod100 = n % 100
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`
  if (n % 10 === 1) return `${n}st`
  if (n % 10 === 2) return `${n}nd`
  if (n % 10 === 3) return `${n}rd`
  return `${n}th`
}

const getVisitor = () => {
  try {
    const raw = localStorage.getItem('bw_visitor')
    const parsed = raw ? JSON.parse(raw) : null
    const id = parsed?.id || Math.random().toString(36).slice(2, 8)
    const count = (parsed?.count || 0) + 1
    localStorage.setItem('bw_visitor', JSON.stringify({ id, count }))
    return `${ordinal(count)} visit`
  } catch {
    return 'Visit'
  }
}

const baseVisitor = getVisitor()

const getSource = () => {
  const params = new URLSearchParams(location.search)
  const tag = params.get('from') || params.get('ref') || params.get('for')
  let ref = ''
  if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '')
      if (/instagram/i.test(host)) ref = 'From Instagram'
      else if (/whatsapp/i.test(host)) ref = 'From WhatsApp'
      else if (/facebook/i.test(host)) ref = 'From Facebook'
      else if (/t\.co|twitter|x\.com/i.test(host)) ref = 'From X / Twitter'
      else ref = `From ${host}`
    } catch {
      ref = `From ${document.referrer}`
    }
  } else {
    ref = 'Opened directly'
  }
  return tag ? `${ref} (${tag})` : ref
}

const startedAt = Date.now()
const visitId = `${startedAt.toString(36)}-${Math.random().toString(36).slice(2, 6)}`

const formatElapsed = ms => {
  const s = Math.max(0, Math.round(ms / 1000))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m ${s % 60}s`
  const h = Math.floor(m / 60)
  return `${h}h ${m % 60}m`
}

const fmtDateTime = ts => {
  const d = new Date(ts)
  const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })
  return `${date}, ${time}`
}

const fmtShortTime = ts => {
  const d = new Date(ts)
  const sameDay = d.toDateString() === new Date(startedAt).toDateString()
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' })
  return sameDay ? time : `${d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} ${time}`
}

let bubbleCount = 0
let candleMethod = ''
let bottleOpened = false
let codeUnlocked = false
const codeAttempts = []
let meetChoice = ''
let tappedAge = false
let puzzleState = ''
let deepestIdx = -1
let timer = null

let activeMs = 0
let visibleSince = document.visibilityState === 'hidden' ? null : startedAt
let hiddenAt = document.visibilityState === 'hidden' ? startedAt : null
let tabVisits = 1
const visitLog = [{ type: 'open', at: startedAt }]
let lastLeftAt = null

const state = {
  visitId,
  timeSpent: `Just opened · Opened ${fmtDateTime(startedAt)}`,
  device: getDevice(),
  visitor: baseVisitor,
  openedFrom: getSource(),
  diveStatus: 'Still on Cover',
  section: '1/8 · Cover Page',
  bubbles: 'None yet',
  endingStatus: 'Not yet',
  codeTries: 0,
  codesEntered: 'None',
  tabVisits: 1,
  visitTimes: `1: Opened ${fmtDateTime(startedAt)}`,
  lastActiveAt: fmtDateTime(startedAt)
}

const getActiveMs = () => activeMs + (visibleSince !== null ? Date.now() - visibleSince : 0)

const updateVisitFields = () => {
  const active = getActiveMs()
  const dur = active < 5000 && tabVisits === 1 ? 'Just opened' : formatElapsed(active)
  const openStr = fmtDateTime(startedAt)
  const returns = visitLog.filter(v => v.type === 'back')

  state.tabVisits = tabVisits
  state.lastActiveAt = fmtDateTime(Date.now())
  state.visitTimes = visitLog
    .map((v, i) => v.type === 'open'
      ? `1: Opened ${fmtDateTime(v.at)}`
      : `${i + 1}: Back ${fmtShortTime(v.at)} (away ${formatElapsed(v.awayMs)})`)
    .join(' | ')

  state.visitor = tabVisits > 1 ? `${baseVisitor} (${tabVisits}x in tab)` : baseVisitor

  const parts = [`${dur} · Opened ${openStr}`]
  if (returns.length) {
    parts.push(`Back ${returns.map(r => fmtShortTime(r.at)).join(', ')}`)
  }
  if (visibleSince === null && lastLeftAt) {
    parts.push(`Left ${fmtShortTime(lastLeftAt)}`)
  }
  state.timeSpent = parts.join(' · ')
}

const formatCodeSummary = () => {
  const counts = new Map()
  for (const a of codeAttempts) {
    const prev = counts.get(a.code)
    if (prev) {
      prev.count += 1
      prev.ok = prev.ok || a.ok
    } else {
      counts.set(a.code, { count: 1, ok: a.ok })
    }
  }
  return [...counts.entries()]
    .map(([code, info]) => `"${code}"${info.count > 1 ? ` ×${info.count}` : ''} ${info.ok ? '✓' : '✗'}`)
    .join(', ')
}

const updateEnding = () => {
  const parts = []
  if (candleMethod) parts.push(`Blew candles (${candleMethod})`)
  const totalTries = codeAttempts.length
  const summary = totalTries ? formatCodeSummary() : ''
  const triesLabel = `${totalTries} ${totalTries === 1 ? 'try' : 'tries'}`
  if (codeUnlocked) {
    parts.push(totalTries
      ? `Unlocked note (${triesLabel}: ${summary})`
      : 'Unlocked note (devols-545 · cached)')
  } else if (bottleOpened || totalTries > 0) {
    parts.push(totalTries
      ? `Bottle locked (${triesLabel}: ${summary})`
      : 'Opened bottle (Code locked)')
  }
  if (meetChoice) parts.push(`Meet: ${meetChoice}`)
  if (puzzleState) parts.push(puzzleState)
  if (tappedAge) parts.push('Tapped 20yrs!')
  state.endingStatus = parts.length ? parts.join(' · ') : 'Not yet'
  state.codeTries = totalTries
  state.codesEntered = totalTries
    ? codeAttempts.map((a, i) => `${i + 1}. "${a.code}" (${a.ok ? 'OK' : 'WRONG'} @ ${a.at})`).join(' | ')
    : 'None'
}

const send = (useBeacon = false) => {
  updateVisitFields()
  const body = JSON.stringify(state)
  if (useBeacon && navigator.sendBeacon) {
    navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }))
    return
  }
  fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body
  }).catch(() => {})
}

const schedule = () => {
  clearTimeout(timer)
  timer = setTimeout(() => send(false), 800)
}

const onLeave = () => {
  if (visibleSince === null) return
  const now = Date.now()
  activeMs += now - visibleSince
  visibleSince = null
  hiddenAt = now
  lastLeftAt = now
  clearTimeout(timer)
  send(true)
}

const onReturn = () => {
  if (visibleSince !== null) return
  const now = Date.now()
  const awayMs = hiddenAt ? now - hiddenAt : 0
  visibleSince = now
  hiddenAt = null
  if (awayMs < 2000) return
  tabVisits += 1
  visitLog.push({ type: 'back', at: now, awayMs })
  send(false)
}

export const track = {
  init() {
    send(false)

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        const idx = Number(entry.target.dataset.trackIdx)
        if (idx > deepestIdx) {
          deepestIdx = idx
          state.section = SECTIONS[idx][1]
          schedule()
        }
      })
    }, { threshold: 0.2 })

    SECTIONS.forEach(([sel], idx) => {
      const el = document.querySelector(sel)
      if (el) {
        el.dataset.trackIdx = String(idx)
        io.observe(el)
      }
    })

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) onLeave()
      else onReturn()
    })
    document.addEventListener('resume', onReturn)
    addEventListener('pageshow', e => {
      if (e.persisted) onReturn()
    })
    addEventListener('pagehide', onLeave)
  },
  dive() {
    if (state.diveStatus !== 'Clicked Dive') {
      state.diveStatus = 'Clicked Dive'
      schedule()
    }
  },
  bubble() {
    bubbleCount += 1
    state.bubbles = bubbleCount === 1 ? '1 bubble' : `${bubbleCount} bubbles`
    schedule()
  },
  candles(method = 'Hold') {
    candleMethod = method
    updateEnding()
    send(false)
  },
  bottle() {
    if (!bottleOpened) {
      bottleOpened = true
      updateEnding()
      send(false)
    }
  },
  codeAttempt(code, ok) {
    codeAttempts.push({ code, ok, at: fmtShortTime(Date.now()) })
    if (ok) codeUnlocked = true
    updateEnding()
    send(false)
  },
  unlock(silent = false) {
    if (!codeUnlocked) {
      codeUnlocked = true
      updateEnding()
      if (!silent) send(false)
    }
  },
  meet(choice) {
    meetChoice = meetChoice && !meetChoice.includes(choice) ? `${meetChoice} → ${choice}` : choice
    updateEnding()
    send(true)
  },
  ageTap() {
    if (!tappedAge) {
      tappedAge = true
      updateEnding()
      schedule()
    }
  },
  puzzleBubblesDone() {
    puzzleState = 'Popped 16 bubbles'
    updateEnding()
    schedule()
  },
  puzzleSolved(moves) {
    puzzleState = `Solved puzzle (${moves} moves)`
    updateEnding()
    send(false)
  }
}
