import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { FallingLeaves } from 'falling-leaves'
import { createFallingSeason } from 'falling-seasons'
import confetti from 'canvas-confetti'
import { confetti as partyConfetti, sparkles as partySparkles, range as partyRange } from 'party-js'
import { Fireworks } from 'fireworks-js'
import 'sakura-js/dist/sakura.min.css'
import sakuraRaw from 'sakura-js/dist/sakura.js?raw'
import { C } from './captions.js'
import { sea, DUSK, DAWN } from './sea.js'
import { track } from './track.js'
import { initPuzzleGame } from './puzzle.js'
gsap.registerPlugin(ScrollTrigger)
const U = import.meta.glob('./assets/**/*.{webp,png,svg,mp3,mp4}', { eager: true, query: '?url', import: 'default' })
const A = p => U['./assets/' + p]
const $ = s => document.querySelector(s)
const low = (navigator.hardwareConcurrency || 8) <= 4
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
const h = C.hero, s = C.school, g = C.grow, r = C.recent, z = C.izo, f = C.surface, e = C.end
const pol = (k, src, cap, cls = '') => `<div class="pol ${cls}"><img src="${A(src)}" alt="" loading="lazy" decoding="async"><b>${cap}</b><img class="tp" src="${A('svg/ui/tape.svg')}" alt=""></div>`
const sticker = (src, w, side, b) => `<img class="stand" src="${A(src)}" style="width:${w}px;${side};bottom:${b}px" alt="" loading="lazy">`
$('#app').innerHTML = `
<section class="hero"><div class="txt"><small>${h.kicker}</small><h1>${h.l1}<br><span class="l2">${h.l2}</span></h1><p>${h.sub}</p></div>
 <img class="wave w1" src="${A('scenery/wave_back.webp')}" alt=""><div class="shipw"><img class="ship" src="${A('scenery/ship.webp')}" alt=""><img class="ship refl" src="${A('scenery/ship.webp')}" alt=""></div>
 <img class="wave w2" src="${A('scenery/wave_mid.webp')}" alt=""><img class="wave w3" src="${A('scenery/wave_front.webp')}" alt="">
 <button class="dive" id="dive">${h.btn}</button></section>
<section class="descwrap"><video id="jv" src="${A('dive_loop.mp4')}" muted loop playsinline preload="metadata"></video>${C.descent.map(t => `<div class="desc"><p class="rise">${t}</p></div>`).join('')}</section>
<section class="school" id="school"><h2>${s.title}</h2><p class="sub">${s.sub}</p>
 <div class="board"><img src="${A('svg/props/chalkboard.svg')}" alt=""><span>${s.title}</span></div>
 <div class="line"></div><div class="rig">${pol(0, 'photos/classroom_group.webp', s.cap.classroom_group)}${pol(1, 'photos/school_crop.webp', s.cap.school_crop)}${pol(2, 'photos/stairs_group.webp', s.cap.stairs_group, 'wide')}${pol(3, 'photos/bus_selfie.webp', s.cap.bus_selfie, 'wide')}${pol(4, 'photos/cinema_group.webp', s.cap.cinema_group, 'wide')}</div>
 <div class="sandrow"><img class="sm" src="${A('scenery/seabed_near.webp')}" alt="" loading="lazy"><img class="sf" src="${A('scenery/sand_floor.webp')}" alt="" loading="lazy">
  ${sticker('cutouts/trophy_day.webp', 112, 'left:1%', 60)}
  <img class="prop ring" style="width:70px;left:42%;bottom:50px" src="${A('svg/props/school_bell.svg')}" alt=""><img class="prop" style="width:90px;left:30%;bottom:34px" src="${A('svg/props/books_stack.svg')}" alt=""></div>
 ${s.bubbles.map((t, i) => `<button class="bub" data-t="${t}" style="left:${[18, 72, 44][i]}%;top:${[58, 48, 80][i]}%" aria-label="memory"></button>`).join('')}
 <img class="jelly" style="left:70%;top:20%" src="${A('svg/creatures/jelly_a.svg')}" alt="">
</section>
<div class="seam"><video class="vbird" data-v muted loop playsinline preload="metadata" poster="${A('bird_poster.webp')}" src="${A('bird_loop.mp4')}"></video></div>
<section class="grow" id="grow"><h2>${g.title}</h2><p class="sub">${g.sub}</p>
 <img class="prop swim" style="width:120px;top:16%" src="${A('svg/creatures/turtle_top.svg')}" alt=""><img class="prop swim s2" style="width:150px;top:30%" src="${A('svg/creatures/fish_school.svg')}" alt="">
 <div class="line"></div><div class="row">${['blurpink','friends_street','film_frame_1','film_frame_2','film_frame_3_crop','dog_friends'].map(k => pol(0, `photos/${k}.webp`, g.cap[k])).join('')}</div>
 <p class="hint">${g.hint}</p>
 <video class="vfish" data-v muted loop playsinline preload="metadata" src="${A('fish_loop.mp4')}"></video>
 <div class="floor"><img class="prop sway" style="width:150px;left:2%;bottom:0" src="${A('svg/plants/kelp_a.svg')}" alt="" loading="lazy"><img class="prop sway" style="width:130px;right:4%;bottom:0" src="${A('svg/plants/coral_fan.svg')}" alt="" loading="lazy">
  <img class="prop bob" style="width:110px;left:36%;bottom:0" src="${A('svg/creatures/octopus.svg')}" alt="" loading="lazy">
  <button class="bub" data-t="${g.bubbles[0]}" style="left:70%;top:10%" aria-label="memory"></button></div></section>
<section class="recent" id="recent"><img class="rays" src="${A('scenery/rays.webp')}" alt="" loading="lazy"><h2>${r.title}</h2><p class="sub">${r.sub}</p>
 <div class="rig2">${pol(0, 'photos/two_girls_lying.webp', r.cap.two_girls_lying)}</div>
 <div class="duo"><img src="${A('cutouts/mirror_white.webp')}" alt="" loading="lazy"></div>
 <div class="sandrow short"><img class="sf" src="${A('scenery/sand_floor.webp')}" alt="" loading="lazy">
  ${sticker('cutouts/sea_back.webp', 150, 'left:14%', 50)}${sticker('cutouts/saree_selfie.webp', 150, 'right:6%', 56)}
  <img class="prop spin" style="width:60px;left:50%;bottom:24px" src="${A('svg/creatures/starfish_a.svg')}" alt=""><p class="cap" style="position:absolute;left:12%;bottom:6px">${r.cap.sea_back}</p></div>
 <button class="bub" data-t="${r.bubbles[0]}" style="left:42%;top:46%" aria-label="memory"></button></section>
<section class="izo" id="izo"><video class="vizo" data-v muted loop playsinline preload="metadata" src="${A('jelly_loop.mp4')}"></video><div class="pol one"><img src="${A('photos/izo_cat_clean.webp')}" alt="" loading="lazy"><b>${z.title}</b></div>
 <img class="prop float" style="width:80px;left:12%;top:12%" src="${A('svg/props/lantern.svg')}" alt=""><img class="jelly" style="left:70%;top:60%" src="${A('svg/creatures/jelly_b.svg')}" alt="">
 <p class="izol">${z.line}</p><p class="izos">${z.small}</p></section>
<section class="surf" id="surf"><div class="sky"><h2 id="st">${f.title}</h2><p class="q">${f.quote}</p><p class="tg">${f.tanglish}</p><p class="ask" id="ask">${f.ask}</p></div>
 <div class="hang"><img class="prop bal" style="width:52%;left:24%;top:38svh;position:absolute" src="${A('svg/props/balloons.svg')}" alt="" loading="lazy">
 <div class="cake"><img src="${A('svg/props/cake_noflame.svg')}" alt=""><i class="fl" style="left:34%"></i><i class="fl" style="left:55%"></i></div></div>
 <button class="dive blow" id="blow">${f.btnHold}</button><button class="mic" id="mic">${f.btnMic}</button>
 <button class="bottle" id="bottle" aria-label="note"><img src="${A('svg/props/message_bottle.svg')}" alt=""><span>${f.bottleHint}</span></button>
 <img class="wave w2" src="${A('scenery/wave_mid.webp')}" alt=""><img class="wave w3" src="${A('scenery/wave_front.webp')}" alt=""></section>
<section class="end" id="end">
 <div class="end-ask" id="endAsk">
  <div class="meet-q">Can we meet today, please</div>
  <div class="meet-btns">
   <a class="meet-yes" id="meetYes" href="https://wa.me/919363986685?text=innaikku%20meet%20pannalam" target="_blank" rel="noopener">Yes</a>
   <button class="meet-no" id="meetNo" type="button">No</button>
  </div>
  <div class="meet-plea" id="meetPlea">Gift mattum vangiktu poiduma, vera edhhuvum vena enakku, so please meet panlamehhh... :(</div>
 </div>
 <div class="end-unlocked" id="endUnlocked" hidden>
  <p>${e.l1}</p>
  <p class="end-sub">Chumma viladi paaru...</p>
  <div id="pzRoot"></div>
  <div class="end-finale" id="endFinale" hidden>
   <p class="e2">${e.l2}</p>
   <img class="gift" src="${A('svg/props/gift_box.svg')}" alt="">
   <button class="replay-btn" id="replayPuzzle" type="button">Play puzzle again</button>
  </div>
 </div>
</section>
<canvas id="fx"></canvas><div class="modal" id="modal"><div class="paper">
 <div class="lockbox" id="lockBox">
  <p class="lockhint">chumma unakku bday wish dhan pannirukan perusa onnu irukathunu nenaikiren</p>
  <p class="lockask">password enter pannu</p>
  <div class="codegrid" id="codeGrid">${Array.from({ length: 10 }, (_, i) => `<input class="codebox" type="text" size="1" maxlength="1" inputmode="text" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="code character ${i + 1}">`).join('')}</div>
  <p class="codeerr" id="codeErr"></p>
  <button class="unlockbtn" id="unlockBtn" type="button">Open note</button>
  <button class="closebtn" id="closeLock" type="button">close</button>
 </div>
 <div class="notebody" id="noteBody" hidden>${C.note.lines.map(t => `<p>${t}</p>`).join('')}<p class="sign">${C.note.sign}</p><button class="closebtn" id="close" type="button">close</button></div>
</div></div>
<div class="note" id="note"></div>`

// audio
const amb = new Audio(A('audio/ambience_loop.mp3')); amb.loop = true; amb.volume = .5
const splash = new Audio(A('audio/dive_splash.mp3'))
const pops = [1, 2, 3, 4].map(i => new Audio(A(`audio/bubble_pop_${i}.mp3`)))
$('#dive').onclick = () => {
  track.dive()
  splash.play().catch(() => {}); amb.play().catch(() => {})
  document.body.classList.remove('locked'); $('#hud').classList.add('on')
  setTimeout(() => hudTip.classList.add('on'), 600)
  setTimeout(() => hudTip.classList.remove('on'), 2600)

  window.scrollTo({ top: innerHeight, behavior: 'smooth' })
}
// bubbles: burst with non-maple leaves (ginkgo & petal) + mini-bubble sparkles at the bubble's exact position
const ginkgoLeaf = confetti.shapeFromPath({ path: 'M12 22 L12 14 C6 12 2 7 4 3 C7 4 10 5 12 7 C14 5 17 4 20 3 C22 7 18 12 12 14 Z' })
const petalLeaf = confetti.shapeFromPath({ path: 'M12 2 C17 6 19 13 12 21 C5 13 7 6 12 2 Z' })
document.querySelectorAll('.bub').forEach(b => b.onclick = () => {
  track.bubble()
  const rect = b.getBoundingClientRect()
  const origin = { x: (rect.left + rect.width / 2) / innerWidth, y: (rect.top + rect.height / 2) / innerHeight }
  confetti({
    particleCount: low ? 18 : 28,
    spread: 115,
    startVelocity: 24,
    gravity: 0.6,
    ticks: 160,
    scalar: 1.35,
    origin,
    shapes: [ginkgoLeaf, petalLeaf],
    colors: ['#efc474', '#ec9a78', '#9ccfc4', '#f6efe0', '#ffb7c5'],
    disableForReducedMotion: true
  })
  confetti({
    particleCount: low ? 10 : 16,
    spread: 360,
    startVelocity: 16,
    gravity: 0.35,
    ticks: 80,
    scalar: 0.65,
    origin,
    shapes: ['circle'],
    colors: ['#9ccfc4', '#f6efe0', '#efc474'],
    disableForReducedMotion: true
  })
  b.classList.add('pop'); pops[Math.floor(Math.random() * 4)].cloneNode().play().catch(() => {}); navigator.vibrate?.(12)
  setTimeout(() => b.remove(), 300)
})
// scroll: reveals, water colour, age
gsap.utils.toArray('.rise').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1, scrollTrigger: { trigger: el, start: 'top 75%' } }))
const water = $('#water'), stops = [['#2a8a92', '#1d6370'], ['#1a6270', '#0f3f4d'], ['#0e3a48', '#071f2a'], ['#17525f', '#0d3440'], ['#2a7f88', '#185a67'], ['#0c2f3c', '#071f2a'], ['#4aa6a6', '#2b8a90'], ['#0a1d3a', '#050d1f']]
const mix = (a, b, t) => gsap.utils.interpolate(a, b, t)
ScrollTrigger.create({ trigger: '#app', start: 'top top', end: 'bottom bottom', onUpdate: self => {
  const p = self.progress * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(p)), t = p - i
  water.style.background = `linear-gradient(${mix(stops[i][0], stops[i + 1][0], t)},${mix(stops[i][1], stops[i + 1][1], t)})`
}})
document.addEventListener('visibilitychange', () => document.hidden ? amb.pause() : !document.body.classList.contains('locked') && amb.play().catch(() => {}))

// videos: play only while visible; skip on low power or reduced motion
const vids = [...document.querySelectorAll('video[data-v],#jv')]
if (low) document.body.classList.add('low')
if (low || matchMedia('(prefers-reduced-motion: reduce)').matches) vids.forEach(v => v.classList.contains('vbird') ? v.removeAttribute('src') : v.remove())
else { const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.play().catch(() => {}) : e.target.pause()), { threshold: .05 }); vids.forEach(v => { if (v.classList.contains('vizo')) v.playbackRate = .6; io.observe(v) }) }

// age + audio by scene
const vol = { v: .5 }, setVol = v => gsap.to(vol, { v, duration: 1.5, onUpdate: () => amb.volume = vol.v })
ScrollTrigger.create({ trigger: '#izo', start: 'top 60%', end: 'bottom 40%', onToggle: t => setVol(t.isActive ? .2 : .5) })
// confetti
const cv = $('#fx'), cx = cv.getContext('2d'); let bits = [], raf
const cols = ['#d9694f', '#ec9a78', '#efc474', '#9ccfc4', '#f6efe0', '#2b8a90']
const burst = () => { cv.width = innerWidth; cv.height = innerHeight
  bits = Array.from({ length: low ? 60 : 130 }, () => ({ x: innerWidth / 2, y: innerHeight * .6, vx: (Math.random() - .5) * 12, vy: -Math.random() * 14 - 4, w: 6 + Math.random() * 6, a: Math.random() * 6, c: cols[Math.floor(Math.random() * 6)] }))
  cancelAnimationFrame(raf); const tick = () => { cx.clearRect(0, 0, cv.width, cv.height); bits.forEach(b => { b.x += b.vx; b.y += b.vy; b.vy += .35; b.vx *= .99; b.a += .15; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.w / 4, b.w, b.w / 2); cx.restore() })
    bits = bits.filter(b => b.y < cv.height + 20); bits.length ? raf = requestAnimationFrame(tick) : cx.clearRect(0, 0, cv.width, cv.height) }; tick() }
// candles
const mb = new Audio(A('audio/musicbox_happy_birthday.mp3')), chime = new Audio(A('audio/chime_reveal.mp3')); let blown = false
let activeFw = null, fwStopTimer = null
const launchFireworks = (durationMs = 8500, rockets = 4) => {
  if (still) return
  if (activeFw) {
    activeFw.fw.launch(rockets)
    clearTimeout(fwStopTimer)
    fwStopTimer = setTimeout(() => {
      const cur = activeFw; activeFw = null
      cur?.fw.waitStop(true).then(() => cur.box.remove())
    }, durationMs)
    return
  }
  const box = document.createElement('div')
  box.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:47'
  document.body.appendChild(box)
  const fw = new Fireworks(box, {
    rocketsPoint: { min: 15, max: 85 },
    particles: low ? 50 : 85,
    explosion: 5,
    intensity: 34,
    traceLength: 3,
    opacity: 0.35,
    hue: { min: 0, max: 360 },
    delay: { min: 20, max: 45 }
  })
  activeFw = { fw, box }
  fw.start()
  fw.launch(rockets)
  fwStopTimer = setTimeout(() => {
    const cur = activeFw; activeFw = null
    cur?.fw.waitStop(true).then(() => cur.box.remove())
  }, durationMs)
}
const done = (method = 'Hold') => { if (blown) return; blown = true; track.candles(method); document.querySelectorAll('.fl').forEach(x => { x.classList.remove('lean'); x.classList.add('out'); const w = document.createElement('b'); w.className = 'smoke'; w.style.left = x.style.left; $('.cake').append(w) }); burst(); launchFireworks(8500, 4); mb.play().catch(() => {}); setVol(.12)
  $('#st').textContent = f.after; $('#ask').style.opacity = 0; $('#blow').style.display = $('#mic').style.display = 'none'
  setTimeout(() => {
    const btl = $('#bottle')
    btl.classList.add('up')
    chime.play().catch(() => {})
    if (!still) setTimeout(() => partySparkles(btl, { count: partyRange(18, 28), size: 22, colors: ['#fff6cf', '#efc474', '#9ccfc4', '#ec9a78'] }), 350)
  }, 600) }
let ht; const bl = $('#blow')
bl.onpointerdown = e => { e.preventDefault(); try { bl.setPointerCapture(e.pointerId) } catch {} document.querySelectorAll('.fl').forEach(x => x.classList.add('lean')); navigator.vibrate?.(8); ht = setTimeout(() => done('Hold'), 900) }
const rel = () => { clearTimeout(ht); if (!blown) document.querySelectorAll('.fl').forEach(x => x.classList.remove('lean')) }
bl.onpointerup = bl.onpointercancel = rel
addEventListener('contextmenu', e => { if (e.target.closest('#blow,.cake,button')) e.preventDefault() })
$('#mic').onclick = async () => { try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }), ac = new AudioContext(), an = ac.createAnalyser(); ac.createMediaStreamSource(st).connect(an)
  const d = new Uint8Array(an.fftSize); const chk = () => { an.getByteTimeDomainData(d); let m = 0; d.forEach(v => m = Math.max(m, Math.abs(v - 128))); if (m > 70) { st.getTracks().forEach(t => t.stop()); done('Mic') } else if (!blown) requestAnimationFrame(chk) }; chk()
  $('#mic').textContent = '...' } catch { $('#mic').textContent = f.btnHold } }
// bottle note + passcode gate + final section state
const PASSCODE = 'devols-545'
let unlocked = (() => { try { return sessionStorage.getItem('bw_note_unlocked') === '1' } catch { return false } })()
const boxes = [...document.querySelectorAll('.codebox')]
const puzzleGame = initPuzzleGame({
  stageRoot: $('#pzRoot'),
  finaleEl: $('#endFinale'),
  imgSrc: A('collage-frame.png'),
  sandSrc: A('scenery/sand_floor.webp'),
  bubbleSrc: A('svg/ui/bubble_1.svg'),
  onPopSound: () => pops[Math.floor(Math.random() * 4)].cloneNode().play().catch(() => {}),
  onChime: () => chime.cloneNode().play().catch(() => {}),
  onFireworks: launchFireworks,
  onBubblesDone: () => track.puzzleBubblesDone(),
  onSolved: moves => track.puzzleSolved(moves),
  low,
  still
})
const applyUnlockState = () => {
  $('#lockBox').hidden = unlocked
  $('#noteBody').hidden = !unlocked
  $('#endAsk').hidden = unlocked
  $('#endUnlocked').hidden = !unlocked
  if (unlocked) {
    puzzleGame.start()
    ScrollTrigger.refresh()
  }
}
applyUnlockState()
if (unlocked) track.unlock(true)

const modalEl = $('#modal')
const syncModalViewport = () => {
  const vv = window.visualViewport
  if (!vv) {
    modalEl.style.removeProperty('--vv-top')
    modalEl.style.removeProperty('--vv-h')
    return
  }
  modalEl.style.setProperty('--vv-top', `${Math.max(0, Math.round(vv.offsetTop))}px`)
  modalEl.style.setProperty('--vv-h', `${Math.round(vv.height)}px`)
}
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', syncModalViewport)
  window.visualViewport.addEventListener('scroll', syncModalViewport)
}
addEventListener('resize', syncModalViewport)

const tryUnlock = () => {
  const rawChars = boxes.map(b => b.value)
  const lastFilled = rawChars.reduce((last, v, i) => (v ? i : last), -1)
  const enteredCode = lastFilled === -1
    ? '(empty)'
    : rawChars.slice(0, lastFilled + 1).map(v => v || ' ').join('')
  const code = rawChars.join('').toLowerCase()
  if (code === PASSCODE) {
    unlocked = true
    try { sessionStorage.setItem('bw_note_unlocked', '1') } catch {}
    document.activeElement?.blur?.()
    track.codeAttempt(enteredCode, true)
    applyUnlockState()
    syncModalViewport()
    chime.play().catch(() => {})
    confetti({ particleCount: low ? 30 : 55, spread: 80, origin: { y: 0.55 }, zIndex: 70, colors: ['#efc474', '#ec9a78', '#9ccfc4', '#ffb7c5', '#f6efe0'], disableForReducedMotion: true })
    return
  }
  track.codeAttempt(enteredCode, false)
  $('#codeErr').textContent = 'wrong code...😅 Vera edhachu unaku thonura password potu paru'
  const grid = $('#codeGrid')
  grid.classList.remove('err'); void grid.offsetWidth; grid.classList.add('err')
  navigator.vibrate?.([30, 40, 30])
}

boxes.forEach((box, idx) => {
  box.oninput = () => {
    const val = box.value.slice(-1)
    box.value = val
    box.classList.toggle('filled', !!val)
    $('#codeErr').textContent = ''
    if (val && idx < boxes.length - 1) boxes[idx + 1].focus({ preventScroll: true })
    if (boxes.every(b => b.value.length === 1)) tryUnlock()
  }
  box.onkeydown = ev => {
    if (ev.key === 'Backspace' && !box.value && idx > 0) {
      boxes[idx - 1].value = ''
      boxes[idx - 1].classList.remove('filled')
      boxes[idx - 1].focus({ preventScroll: true })
    } else if (ev.key === 'ArrowLeft' && idx > 0) {
      boxes[idx - 1].focus({ preventScroll: true })
    } else if (ev.key === 'ArrowRight' && idx < boxes.length - 1) {
      boxes[idx + 1].focus({ preventScroll: true })
    } else if (ev.key === 'Enter') {
      tryUnlock()
    }
  }
  box.onpaste = ev => {
    ev.preventDefault()
    const pasted = (ev.clipboardData?.getData('text') || '').trim().slice(0, boxes.length)
    if (!pasted) return
    const start = pasted.length === boxes.length ? 0 : idx
    ;[...pasted].forEach((ch, offset) => {
      const target = boxes[start + offset]
      if (target) { target.value = ch; target.classList.add('filled') }
    })
    boxes[Math.min(boxes.length - 1, start + pasted.length - 1)].focus({ preventScroll: true })
    if (boxes.every(b => b.value.length === 1)) tryUnlock()
  }
  box.onblur = () => {
    setTimeout(() => {
      if (!boxes.includes(document.activeElement)) {
        syncModalViewport()
        setTimeout(syncModalViewport, 180)
      }
    }, 60)
  }
})

$('#unlockBtn').onclick = tryUnlock
$('#bottle').onclick = () => {
  syncModalViewport()
  modalEl.classList.add('on')
  track.bottle()
  if (!unlocked) {
    setTimeout(() => {
      const target = boxes.find(b => !b.value) || boxes[0]
      target?.focus({ preventScroll: true })
      syncModalViewport()
    }, 180)
  }
}
$('#close').onclick = $('#closeLock').onclick = () => {
  document.activeElement?.blur?.()
  modalEl.classList.remove('on')
}

// meet today? (before code is entered)
$('#meetYes').onclick = () => {
  track.meet('Yes → WhatsApp')
  const rect = $('#meetYes').getBoundingClientRect()
  confetti({
    particleCount: low ? 25 : 45,
    spread: 90,
    origin: { x: (rect.left + rect.width / 2) / innerWidth, y: (rect.top + rect.height / 2) / innerHeight },
    colors: ['#efc474', '#ec9a78', '#9ccfc4', '#ffb7c5', '#f6efe0'],
    disableForReducedMotion: true
  })
}
$('#meetNo').onclick = () => {
  const noBtn = $('#meetNo')
  if (noBtn.classList.contains('blast')) return
  track.meet('No (Blasted!)')
  const rect = noBtn.getBoundingClientRect()
  const origin = { x: (rect.left + rect.width / 2) / innerWidth, y: (rect.top + rect.height / 2) / innerHeight }
  confetti({
    particleCount: low ? 28 : 48,
    spread: 360,
    startVelocity: 28,
    gravity: 0.7,
    ticks: 110,
    scalar: 1.1,
    origin,
    colors: ['#d9694f', '#efc474', '#ec9a78', '#555555', '#f6efe0'],
    disableForReducedMotion: true
  })
  pops[0].cloneNode().play().catch(() => {})
  navigator.vibrate?.([40, 30, 60])
  noBtn.classList.add('blast')
  setTimeout(() => {
    noBtn.style.display = 'none'
    $('#meetPlea').classList.add('on')
    $('#meetYes').classList.add('nudge')
  }, 480)
}

// real sea in the hero (dusk) and at the end (dawn)
sea(document.querySelector('.hero'), DUSK, { low, still }); sea(document.getElementById('surf'), DAWN, { low, still })

// falling maple leaves over the starting hero (.hero), "Happy 20, Subha." (#surf), and gift (#end) sections
if (!still) {
  const leafOpts = { shapes: ['maple'], count: low ? 18 : 28, size: [16, 30], speed: [0.6, 1.4], wind: [-0.4, 0.7], opacity: 0.9, autoStart: false }
  const leafMap = new Map([
    [$('.hero'), new FallingLeaves({ ...leafOpts, count: low ? 16 : 24, opacity: 0.88, container: $('.hero'), zIndex: 3 })],
    [$('#surf'), new FallingLeaves({ ...leafOpts, container: $('#surf'), zIndex: 3 })],
    [$('#end'), new FallingLeaves({ ...leafOpts, container: $('#end'), zIndex: 2 })]
  ])
  const leafIO = new IntersectionObserver(es => es.forEach(e => {
    const fx = leafMap.get(e.target)
    if (fx) e.isIntersecting ? fx.start() : fx.stop()
  }), { threshold: 0 })
  leafMap.forEach((_, el) => el && leafIO.observe(el))

  // falling-seasons: soft underwater sea-snow during descent
  const descEl = $('.descwrap')
  if (descEl) {
    const descFx = createFallingSeason(descEl, { season: 'winter', fullScreen: false, count: low ? 26 : 46, size: [2, 6], speed: 0.45, wind: 0.1, opacity: 0.48, zIndex: 2 })
    descFx.stop()
    new IntersectionObserver(es => (es[0].isIntersecting ? descFx.start() : descFx.stop()), { threshold: 0 }).observe(descEl)
  }

  // pure golden glowing orbs alone in "Rose kita introduce pannunga enna" (#recent)
  const recentEl = $('#recent')
  if (recentEl) {
    const gc = document.createElement('canvas')
    gc.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2'
    recentEl.appendChild(gc)
    const gctx = gc.getContext('2d')
    let gw = 0, gh = 0, graf = 0, gOn = false
    const orbs = Array.from({ length: low ? 24 : 38 }, () => ({
      x: Math.random(), y: Math.random(), r: 3 + Math.random() * 6,
      vx: (Math.random() - 0.5) * 0.00025, vy: -0.00018 - Math.random() * 0.00035,
      ph: Math.random() * Math.PI * 2, sp: 0.018 + Math.random() * 0.025
    }))
    const resizeGlow = () => {
      const dpr = Math.min(2, devicePixelRatio || 1)
      gw = recentEl.clientWidth; gh = recentEl.offsetHeight
      gc.width = Math.round(gw * dpr); gc.height = Math.round(gh * dpr)
      gctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    new ResizeObserver(resizeGlow).observe(recentEl); resizeGlow()
    const drawGlow = () => {
      if (!gOn || !gctx) return
      gctx.clearRect(0, 0, gw, gh)
      for (const o of orbs) {
        o.x = (o.x + o.vx + 1) % 1; o.y = (o.y + o.vy + 1) % 1; o.ph += o.sp
        const alpha = 0.28 + 0.58 * (0.5 + 0.5 * Math.sin(o.ph))
        const px = o.x * gw, py = o.y * gh, rad = o.r * (1.8 + 0.4 * Math.sin(o.ph))
        const grad = gctx.createRadialGradient(px, py, 0, px, py, rad)
        grad.addColorStop(0, `rgba(255, 246, 207, ${alpha})`)
        grad.addColorStop(0.4, `rgba(239, 196, 116, ${alpha * 0.6})`)
        grad.addColorStop(1, 'rgba(239, 196, 116, 0)')
        gctx.fillStyle = grad
        gctx.beginPath(); gctx.arc(px, py, rad, 0, Math.PI * 2); gctx.fill()
      }
      graf = requestAnimationFrame(drawGlow)
    }
    new IntersectionObserver(es => {
      gOn = es[0].isIntersecting
      if (gOn) { cancelAnimationFrame(graf); graf = requestAnimationFrame(drawGlow) }
      else cancelAnimationFrame(graf)
    }, { threshold: 0 }).observe(recentEl)
  }

  // sakura-js cherry blossom petals in the #izo tribute section
  const Sakura = new Function(sakuraRaw + '; return Sakura;')()
  const izoEl = $('#izo')
  let sakuraFx = null
  if (izoEl) {
    new IntersectionObserver(es => {
      if (es[0].isIntersecting) {
        if (!sakuraFx) sakuraFx = new Sakura('#izo', { fallSpeed: 1.4, delay: low ? 550 : 380, maxSize: 16, minSize: 9, hideScrollbars: false })
        else if (!izoEl.dataset.sakuraAnimId) sakuraFx.start()
      } else if (sakuraFx) {
        sakuraFx.stop(true)
      }
    }, { threshold: 0 }).observe(izoEl)
  }
}

// bubbles drift up a little more as you scroll
gsap.utils.toArray('.bub').forEach(b => gsap.to(b, { y: -240, ease: 'none', scrollTrigger: { trigger: b.parentElement, start: 'top bottom', end: 'bottom top', scrub: .6 } }))
// ship stays on the horizon line
const hero = document.querySelector('.hero'), setHy = () => { const W = hero.clientWidth, H = hero.offsetHeight; hero.style.setProperty('--hy', Math.round(.639 * 1000 * Math.max(W / 1200, H / 1000)) + 'px') }
new ResizeObserver(setHy).observe(hero); setHy()

// top-right "20 years" celebration crackers + fireworks + sparkles for ~4.5s
const hud = $('#hud')
const partyShapes = ['🎉', '✨', '🎆', '⭐'].map(text => confetti.shapeFromText({ text, scalar: 2 }))
const hudTip = document.createElement('div')
hudTip.className = 'hud-tip'
hudTip.textContent = 'click here ↑'
document.body.appendChild(hudTip)
let hudTimers = []
hud.onclick = () => {
  if (!hud.classList.contains('on')) return
  track.ageTap()
  hudTip.classList.remove('on')
  hudTimers.forEach(clearTimeout); hudTimers = []
  hud.classList.remove('popping'); void hud.offsetWidth; hud.classList.add('popping')
  chime.cloneNode().play().catch(() => {})
  navigator.vibrate?.([15, 25, 20])

  if (!still) {
    partySparkles(hud, { count: partyRange(24, 38), size: 26, startVelocity: partyRange(260, 520), colors: ['#fff6cf', '#efc474', '#ec9a78', '#9ccfc4', '#ffb7c5'] })
    partyConfetti(hud, { count: partyRange(42, 65), spread: 95, angle: 225, startVelocity: partyRange(650, 1250), colors: ['#efc474', '#d9694f', '#9ccfc4', '#ffb7c5', '#f6efe0'] })
    launchFireworks(4500, 5)

    const hr = hud.getBoundingClientRect()
    const hudOrigin = { x: (hr.left + hr.width / 2) / innerWidth, y: (hr.top + hr.height / 2) / innerHeight }
    const waves = [
      [0, { particleCount: low ? 20 : 35, angle: 220, spread: 85, startVelocity: 42, origin: hudOrigin, shapes: [...partyShapes, 'star'], scalar: 1.5, zIndex: 49 }],
      [600, { particleCount: low ? 18 : 28, angle: 60, spread: 60, startVelocity: 48, origin: { x: 0.05, y: 0.85 }, shapes: ['star', 'circle'], colors: ['#efc474', '#d9694f', '#9ccfc4', '#ffb7c5'], zIndex: 49 }],
      [1200, { particleCount: low ? 18 : 28, angle: 120, spread: 60, startVelocity: 48, origin: { x: 0.95, y: 0.85 }, shapes: ['star', 'circle'], colors: ['#efc474', '#ec9a78', '#f6efe0', '#2b8a90'], zIndex: 49 }],
      [2000, { particleCount: low ? 16 : 26, spread: 120, startVelocity: 36, origin: { x: 0.5, y: 0.35 }, shapes: [...partyShapes, 'star'], scalar: 1.4, zIndex: 49 }],
      [2900, { particleCount: low ? 16 : 26, angle: 225, spread: 90, startVelocity: 40, origin: hudOrigin, colors: ['#fff6cf', '#efc474', '#ec9a78', '#9ccfc4'], zIndex: 49 }]
    ]
    waves.forEach(([ms, opts]) => hudTimers.push(setTimeout(() => confetti({ ...opts, disableForReducedMotion: true }), ms)))
  }

  hudTimers.push(setTimeout(() => hud.classList.remove('popping'), 900))
}

track.init()
