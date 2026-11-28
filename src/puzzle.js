import Sortable, { Swap } from 'sortablejs'
import confetti from 'canvas-confetti'
import { sparkles as partySparkles, range as partyRange } from 'party-js'

let swapMounted = false

const swapDom = (a, b) => {
  const parent = a.parentNode
  const aNext = a.nextSibling === b ? a : a.nextSibling
  parent.insertBefore(a, b)
  parent.insertBefore(b, aNext)
}

const makeShuffledIds = n => {
  const arr = Array.from({ length: n }, (_, i) => i)
  do {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
  } while (arr.some((v, idx) => v === idx))
  return arr
}

// 16 spacious seabed spots across full width (left %, bottom px) for large 62-76px bubbles
const BUBBLE_SPOTS = [
  [11, 14], [30, 26], [50, 12], [70, 24], [89, 14],
  [18, 78], [39, 90], [61, 82], [82, 90],
  [12, 148], [33, 156], [53, 144], [73, 158], [89, 146],
  [24, 210], [66, 212]
]

export function initPuzzleGame({
  stageRoot,
  finaleEl,
  imgSrc,
  sandSrc,
  bubbleSrc,
  onPopSound,
  onChime,
  onFireworks,
  onBubblesDone,
  onSolved,
  low,
  still
}) {
  const TOTAL = 16
  let initialized = false
  let sortable = null

  const start = () => {
    if (initialized) return
    initialized = true

    const preload = new Image()
    preload.src = imgSrc

    const alreadySolved = (() => {
      try { return sessionStorage.getItem('bw_puzzle_solved') === '1' } catch { return false }
    })()

    stageRoot.innerHTML = `
      <div class="pz-header">
        <div class="pz-prompt" id="pzPrompt">Pop the ${TOTAL} bubbles below to fill the puzzle frame</div>
        <div class="pz-controls-slot">
          <div class="pz-progress-wrap" id="pzProgressWrap">
            <div class="pz-progress-bar"><i id="pzBar"></i></div>
            <span class="pz-count" id="pzFound">0 / ${TOTAL}</span>
          </div>
          <div class="pz-arrange-bar" id="pzArrangeBar">
            <div class="pz-hud" id="pzHud">
              <span class="pz-pill" id="pzLocked">0 / ${TOTAL} locked</span>
              <span class="pz-pill" id="pzMoves">0 moves</span>
            </div>
            <div class="pz-actions" id="pzActions">
              <button class="pz-btn" id="pzPeek" type="button">👁 Peek</button>
              <button class="pz-btn" id="pzHint" type="button">💡 Hint</button>
            </div>
          </div>
        </div>
      </div>
      <div class="pz-frame-wrap" id="pzWrap">
        <div class="pz-board" id="pzBoard"></div>
        <img class="pz-peek-img" id="pzPeekImg" src="${imgSrc}" alt="Memories collage">
      </div>
      <div class="sed-floor" id="sedFloor">
        <img class="sed-sand" src="${sandSrc}" alt="">
        ${BUBBLE_SPOTS.map(([left, bottom], i) => {
          const size = 62 + (i % 3) * 7
          const dur = (2.8 + (i % 5) * 0.45).toFixed(2)
          const delay = (-i * 0.41).toFixed(2)
          return `<button class="sed-bub" type="button" data-i="${i}" aria-label="Bubble ${i + 1}" style="left:${left}%;bottom:${bottom}px;width:${size}px;height:${size}px;--dur:${dur}s;--del:${delay}s"><img src="${bubbleSrc}" alt=""><span>?</span></button>`
        }).join('')}
      </div>
    `

    const promptEl = stageRoot.querySelector('#pzPrompt')
    const bar = stageRoot.querySelector('#pzBar')
    const foundTxt = stageRoot.querySelector('#pzFound')
    const actions = stageRoot.querySelector('#pzActions')
    const wrap = stageRoot.querySelector('#pzWrap')
    const board = stageRoot.querySelector('#pzBoard')
    const peekImg = stageRoot.querySelector('#pzPeekImg')
    const lockedTxt = stageRoot.querySelector('#pzLocked')
    const movesTxt = stageRoot.querySelector('#pzMoves')
    const sedFloor = stageRoot.querySelector('#sedFloor')

    const setPrompt = text => {
      if (promptEl.textContent === text) return
      promptEl.classList.add('swapping')
      setTimeout(() => {
        promptEl.textContent = text
        promptEl.classList.remove('swapping')
      }, 180)
    }

    let shuffledIds = makeShuffledIds(TOTAL)
    let popped = 0
    let moves = 0
    let readyToArrange = false
    let selectedTile = null
    let solved = false

    const setTileGraphic = (tile, id) => {
      const col = id % 4
      const row = Math.floor(id / 4)
      tile.dataset.id = String(id)
      tile.style.backgroundImage = `url("${imgSrc}")`
      tile.style.backgroundPosition = `${(col / 3) * 100}% ${(row / 3) * 100}%`
      tile.classList.add('filled')
      tile.classList.remove('empty')
    }

    const renderEmptySlots = () => {
      board.innerHTML = ''
      for (let i = 0; i < TOTAL; i++) {
        const slot = document.createElement('div')
        slot.className = 'pz-tile empty'
        slot.innerHTML = '<span class="pz-slot-num">?</span><span class="pz-check">✓</span>'
        board.appendChild(slot)
      }
    }

    const renderFullTiles = (ordered) => {
      board.innerHTML = ''
      const ids = ordered ? Array.from({ length: TOTAL }, (_, i) => i) : shuffledIds
      ids.forEach(id => {
        const tile = document.createElement('div')
        tile.className = ordered ? 'pz-tile filled locked' : 'pz-tile filled'
        tile.innerHTML = '<span class="pz-slot-num">?</span><span class="pz-check">✓</span>'
        setTileGraphic(tile, id)
        board.appendChild(tile)
      })
    }

    const completePuzzle = (instant = false) => {
      if (solved) return
      solved = true
      readyToArrange = false
      try { sessionStorage.setItem('bw_puzzle_solved', '1') } catch {}
      board.classList.add('solved')
      wrap.classList.add('solved')
      peekImg.classList.remove('show')
      actions.classList.add('done')
      setPrompt('Frame unlocked! ✨')
      lockedTxt.textContent = `${TOTAL} / ${TOTAL} complete`
      finaleEl.hidden = false
      requestAnimationFrame(() => finaleEl.classList.add('on'))
      if (sortable) sortable.option('disabled', true)
      if (!instant) {
        onSolved?.(moves)
        onChime?.()
        if (!still) {
          onFireworks?.(5500, 5)
          partySparkles(board, { count: partyRange(28, 42), size: 28, colors: ['#fff6cf', '#efc474', '#ec9a78', '#9ccfc4', '#ffb7c5'] })
          confetti({ particleCount: low ? 40 : 75, spread: 100, origin: { y: 0.55 }, colors: ['#efc474', '#ec9a78', '#9ccfc4', '#ffb7c5', '#f6efe0'], disableForReducedMotion: true })
        }
      }
    }

    const checkLocks = (celebrate = true) => {
      const tiles = [...board.children]
      let lockedCount = 0
      tiles.forEach((tile, idx) => {
        if (tile.dataset.id !== undefined && Number(tile.dataset.id) === idx) {
          lockedCount += 1
          if (!tile.classList.contains('locked')) {
            tile.classList.add('locked', 'just-locked')
            setTimeout(() => tile.classList.remove('just-locked'), 600)
            if (celebrate && !still) {
              navigator.vibrate?.(10)
              const r = tile.getBoundingClientRect()
              confetti({
                particleCount: 10,
                spread: 60,
                startVelocity: 16,
                scalar: 0.7,
                ticks: 60,
                origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight },
                colors: ['#efc474', '#fff6cf', '#9ccfc4'],
                disableForReducedMotion: true
              })
            }
          }
        }
      })
      lockedTxt.textContent = `${lockedCount} / ${TOTAL} locked`
      movesTxt.textContent = `${moves} ${moves === 1 ? 'move' : 'moves'}`
      if (lockedCount === TOTAL) {
        setTimeout(() => completePuzzle(false), 260)
      }
    }

    const mountSortable = () => {
      if (!swapMounted) {
        Sortable.mount(new Swap())
        swapMounted = true
      }
      if (sortable) sortable.destroy()
      sortable = Sortable.create(board, {
        swap: true,
        swapClass: 'tile-swap',
        animation: 200,
        filter: '.locked',
        preventOnFilter: false,
        ghostClass: 'tile-ghost',
        chosenClass: 'tile-chosen',
        touchStartThreshold: 4,
        onMove: evt => readyToArrange && !evt.related.classList.contains('locked'),
        onEnd: evt => {
          if (selectedTile) {
            selectedTile.classList.remove('selected')
            selectedTile = null
          }
          if (evt.oldIndex !== evt.newIndex) {
            moves += 1
            checkLocks(true)
          }
        }
      })
    }

    const enterArrangePhase = () => {
      readyToArrange = true
      stageRoot.classList.add('arranging')
      sedFloor.classList.add('done')
      setTimeout(() => { sedFloor.hidden = true }, 650)
      setPrompt('Drag or tap two pieces to swap & complete the frame')
      board.classList.add('ready')
      mountSortable()
      checkLocks(false)
    }

    const flyPieceToSlot = (bubbleRect, slotEl, pieceId) => {
      setTileGraphic(slotEl, pieceId)
      if (still || !slotEl.animate) {
        slotEl.classList.add('landed')
        return
      }
      slotEl.style.opacity = '0'
      const sRect = slotEl.getBoundingClientRect()
      const startX = bubbleRect.left + bubbleRect.width / 2 - sRect.width / 2
      const startY = bubbleRect.top + bubbleRect.height / 2 - sRect.height / 2
      const fly = document.createElement('div')
      fly.className = 'pz-fly'
      fly.style.cssText = `left:${startX}px;top:${startY}px;width:${sRect.width}px;height:${sRect.height}px;background-image:url("${imgSrc}");background-position:${slotEl.style.backgroundPosition}`
      document.body.appendChild(fly)

      const dx = sRect.left - startX
      const dy = sRect.top - startY
      const anim = fly.animate(
        [
          { transform: 'translate(0, 0) scale(0.55) rotate(-8deg)', opacity: 0.9 },
          { transform: `translate(${dx}px, ${dy}px) scale(1.06) rotate(2deg)`, opacity: 1, offset: 0.85 },
          { transform: `translate(${dx}px, ${dy}px) scale(1) rotate(0deg)`, opacity: 1 }
        ],
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      )
      const finish = () => {
        fly.remove()
        slotEl.style.opacity = ''
        slotEl.classList.add('landed')
        setTimeout(() => slotEl.classList.remove('landed'), 400)
      }
      anim.onfinish = finish
      setTimeout(() => { if (fly.isConnected) finish() }, 540)
    }

    board.addEventListener('click', ev => {
      if (!readyToArrange || solved) return
      const tile = ev.target.closest('.pz-tile')
      if (!tile || tile.classList.contains('locked')) return
      if (!selectedTile) {
        selectedTile = tile
        tile.classList.add('selected')
        return
      }
      if (selectedTile === tile) {
        tile.classList.remove('selected')
        selectedTile = null
        return
      }
      const first = selectedTile
      first.classList.remove('selected')
      selectedTile = null
      swapDom(first, tile)
      moves += 1
      checkLocks(true)
    })

    let peekTimer = null
    stageRoot.querySelector('#pzPeek').onclick = () => {
      if (solved) return
      clearTimeout(peekTimer)
      peekImg.classList.add('show')
      peekTimer = setTimeout(() => peekImg.classList.remove('show'), 1000)
    }

    stageRoot.querySelector('#pzHint').onclick = () => {
      if (!readyToArrange || solved) return
      const tiles = [...board.children]
      const targetIdx = tiles.findIndex((t, i) => Number(t.dataset.id) !== i)
      if (targetIdx === -1) return
      const rightTile = tiles.find(t => Number(t.dataset.id) === targetIdx)
      const displacedTile = tiles[targetIdx]
      if (!rightTile || !displacedTile) return
      if (selectedTile) {
        selectedTile.classList.remove('selected')
        selectedTile = null
      }
      swapDom(rightTile, displacedTile)
      moves += 1
      checkLocks(true)
    }

    const replayBtn = finaleEl.querySelector('#replayPuzzle')
    if (replayBtn) {
      replayBtn.onclick = () => {
        try { sessionStorage.removeItem('bw_puzzle_solved') } catch {}
        solved = false
        readyToArrange = true
        moves = 0
        selectedTile = null
        shuffledIds = makeShuffledIds(TOTAL)
        board.classList.remove('solved')
        board.classList.add('ready')
        stageRoot.classList.add('arranging')
        wrap.classList.remove('solved')
        peekImg.classList.remove('show')
        sedFloor.hidden = true
        actions.classList.remove('done')
        setPrompt('Drag or tap two pieces to swap & complete the frame')
        finaleEl.classList.remove('on')
        finaleEl.hidden = true
        renderFullTiles(false)
        mountSortable()
        checkLocks(false)
      }
    }

    if (alreadySolved) {
      stageRoot.classList.add('arranging')
      sedFloor.hidden = true
      renderFullTiles(true)
      completePuzzle(true)
      return
    }

    // Start with empty frame slots + 16 big bubbles on the open seabed floor
    renderEmptySlots()

    stageRoot.querySelectorAll('.sed-bub').forEach(b => {
      b.onclick = () => {
        if (b.classList.contains('popped')) return
        const idx = Number(b.dataset.i)
        b.classList.add('popped')
        onPopSound?.()
        navigator.vibrate?.(12)

        const rect = b.getBoundingClientRect()
        const origin = { x: (rect.left + rect.width / 2) / innerWidth, y: (rect.top + rect.height / 2) / innerHeight }
        if (!still) {
          confetti({
            particleCount: 14,
            spread: 95,
            startVelocity: 20,
            gravity: 0.5,
            ticks: 70,
            scalar: 0.9,
            origin,
            colors: ['#9ccfc4', '#efc474', '#ec9a78', '#f6efe0'],
            disableForReducedMotion: true
          })
        }

        const slotEl = board.children[idx]
        if (slotEl) flyPieceToSlot(rect, slotEl, shuffledIds[idx])

        popped += 1
        bar.style.width = `${(popped / TOTAL) * 100}%`
        foundTxt.textContent = `${popped} / ${TOTAL}`

        if (popped === TOTAL) {
          onBubblesDone?.()
          onChime?.()
          if (!still) {
            confetti({ particleCount: low ? 26 : 48, spread: 95, origin: { y: 0.65 }, colors: ['#efc474', '#9ccfc4', '#ec9a78', '#f6efe0'], disableForReducedMotion: true })
          }
          setTimeout(enterArrangePhase, 620)
        }
      }
    })
  }

  return { start }
}
