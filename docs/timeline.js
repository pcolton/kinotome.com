const preview = document.querySelector('#preview')
const track = preview.querySelector('.track')
const range = track.querySelector('input')
const frames = track.querySelector('.frames')
const viewer = preview.querySelector('.viewer')
const still = viewer.querySelector('img')
const ruler = track.querySelector('.ruler')
const readout = track.querySelector('.playhead span')
const clock = preview.querySelector('.clock')
const toggle = preview.querySelector('.toggle')
const statusText = preview.querySelector('[role=status]')

// Each shot lasts two seconds. Move the entire group, including its name.
function makeClip(name, ids) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'clip'
  button.style.flexGrow = ids.length
  button.setAttribute('aria-describedby', 'move-help')
  button.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight Home End')
  const label = document.createElement('span')
  label.className = 'clip-name'
  label.textContent = name
  button.append(label)
  const shots = ids.map(id => {
    const img = new Image()
    img.alt = ''
    img.draggable = false
    img.loading = 'lazy'
    img.src = 'alpine/' + id + '.webp'
    button.append(img)
    return { img, button, name }
  })
  const player = document.createElement('video')
  player.muted = true
  player.playsInline = true
  player.disablePictureInPicture = true
  player.hidden = true
  viewer.append(player)
  return { name, button, shots, player }
}

const original = [
  makeClip('Mist', [0, 1]),
  makeClip('Forest', [2, 3]),
  makeClip('Ridge', [4, 5]),
  makeClip('Lake', [6, 7])
]
let clips = original.slice()
let order = clips.flatMap(clip => clip.shots)
const duration = order.length * 2
let playback
let active
let current = 0
let playFromStart = true
let drag

function stamp(seconds) {
  return '00:' + String(Math.floor(seconds)).padStart(2, '0')
}

for (let i = 0; i <= 8; i++) {
  const label = document.createElement('span')
  const seconds = duration * i / 8
  label.textContent = stamp(seconds) + (seconds % 1 ? '.5' : '')
  ruler.append(label)
}

function displayTime(seconds) {
  current = Math.min(duration, Math.max(0, seconds))
  const { name, img, button } = order[Math.min(order.length - 1, Math.floor(current / 2))]
  if (still.src !== img.src) {
    still.src = img.src
  }
  if (active?.button !== button) {
    active = clips.find(clip => clip.button === button)
    for (const clip of clips) {
      clip.button.classList.toggle('active', clip === active)
      clip.player.hidden = true
    }
  }
  range.value = current
  range.setAttribute('aria-valuetext', name + ', ' + current.toFixed(2) + ' seconds of ' + duration)
  const fraction = current / duration
  track.style.setProperty('--pos', fraction * 100 + '%')
  const width = track.clientWidth
  const space = width * fraction
  readout.textContent = stamp(current) + '.' + String(Math.floor(current * 100 + 1e-6) % 100).padStart(2, '0')
  const half = readout.offsetWidth / 2
  readout.style.left = 1 + Math.max(half - space, Math.min(0, width - half - space)) + 'px'
  clock.textContent = stamp(current)
  Array.from(ruler.children).forEach((label, index) => {
    label.style.visibility = Math.abs(index / 8 - fraction) * width < 75 ? 'hidden' : ''
  })
}

// Keep each short clip seekable even on servers without HTTP range support.
// Load once on demand and remember the latest scrub position while it loads.
async function loadClip(clip) {
  const response = await fetch('alpine/' + clip.name.toLowerCase() + '.mp4')
  if (!response.ok) throw new Error('Could not load ' + clip.name)
  clip.player.src = URL.createObjectURL(await response.blob())
  clip.player.currentTime = clip.offset
  return true
}

function prepare(clip, offset) {
  clip.offset = offset
  if (clip.player.src && clip.player.currentTime !== offset) clip.player.currentTime = offset
  clip.loading ??= loadClip(clip).catch(() => false)
  return clip.loading
}

function showFrame() {
  const { player } = active
  player.hidden = playFromStart || player.error || player.seeking || player.readyState < 2
}

for (const { player } of clips) {
  player.addEventListener('loadeddata', showFrame)
  player.addEventListener('seeked', showFrame)
  player.addEventListener('error', showFrame)
}

function seek(seconds) {
  displayTime(seconds)
  if (!playFromStart) prepare(active, current - active.start)
  showFrame()
}

function pause() {
  active?.player.pause()
  if (playback) cancelAnimationFrame(playback.frame)
  playback = undefined
  toggle.querySelector('span').textContent = 'Play'
  toggle.children[0].toggleAttribute('hidden', false)
  toggle.children[1].toggleAttribute('hidden', true)
}

async function playClip() {
  const run = {}
  playback = run
  const { player, start } = active
  const next = clips[clips.indexOf(active) + 1]
  const end = next ? next.start : duration
  const ready = prepare(active, current - start)
  showFrame()
  if (next) prepare(next, 0)
  const loaded = await ready
  if (run !== playback) return
  const playing = loaded && await player.play().then(() => true, () => false)
  if (run !== playback) return

  // Follow the media clock through buffering and pauses. If a clip can't
  // play, keep its shots on the timeline using the original stills.
  let fallbackStart
  function tick(now) {
    if (!playing || player.error) {
      player.hidden = true
      fallbackStart ??= now - current * 1000
    }
    const time = fallbackStart === undefined ? start + player.currentTime : (now - fallbackStart) / 1000
    if (time >= end || player.ended) {
      player.pause()
      displayTime(end)
      if (next) playClip()
      else pause()
      return
    }
    displayTime(time)
    run.frame = requestAnimationFrame(tick)
  }
  run.frame = requestAnimationFrame(tick)
}

toggle.addEventListener('click', () => {
  if (playback) return pause()
  if (playFromStart || current >= duration) displayTime(0)
  playFromStart = false
  toggle.querySelector('span').textContent = 'Pause'
  toggle.children[0].toggleAttribute('hidden', true)
  toggle.children[1].toggleAttribute('hidden', false)
  playClip()
})
range.addEventListener('pointerdown', pause)
range.addEventListener('input', () => {
  pause()
  playFromStart = false
  seek(range.valueAsNumber)
})

function renderOrder(position) {
  order = clips.flatMap(clip => clip.shots)
  let start = 0
  for (const clip of clips) {
    clip.start = start
    start += clip.shots.length * 2
  }
  frames.replaceChildren(...clips.map(clip => clip.button))
  playFromStart = true
  seek(position)
}

function previewClip(button) {
  pause()
  playFromStart = false
  seek(clips.find(clip => clip.button === button).start)
}

// Keyboard and assistive technology activation have no pointer sequence.
frames.addEventListener('click', event => {
  const button = event.target.closest('.clip')
  if (button && !drag && event.detail === 0) previewClip(button)
})

function moveClip(from, to, keyboard = false) {
  if (from === to) return
  pause()
  const [moved] = clips.splice(from, 1)
  clips.splice(to, 0, moved)
  renderOrder(0)
  if (keyboard) moved.button.focus({ preventScroll: true })
  statusText.textContent = moved.name + ' moved to position ' + (to + 1) + '. ' + clips.map(c => c.name).join(', ')
}

frames.addEventListener('keydown', event => {
  if (drag) return
  const from = clips.findIndex(clip => clip.button === event.target)
  const last = clips.length - 1
  const destinations = { ArrowLeft: Math.max(0, from - 1), ArrowRight: Math.min(last, from + 1), Home: 0, End: last }
  if (from < 0 || !Object.hasOwn(destinations, event.key)) return
  event.preventDefault()
  moveClip(from, destinations[event.key], true)
})

frames.addEventListener('pointerdown', event => {
  if (drag || !event.isPrimary || event.button !== 0) return
  const button = event.target.closest('.clip')
  if (!button) return
  pause()
  const from = clips.findIndex(clip => clip.button === button)
  const bounds = clips.map(clip => clip.button.getBoundingClientRect())
  const gap = bounds[1].left - bounds[0].right
  const stride = bounds[from].width + gap
  // Measure insertion points once, without the dragged clip. Sliding the other
  // clips into place must not change the thresholds during a drag.
  const stops = bounds.flatMap((box, i) => i === from ? [] : [
    box.left + box.width / 2 - (i > from ? stride : 0)
  ])
  drag = { button, from, to: from, bounds, stops, stride, pointer: event.pointerId, x: event.clientX, moving: false }
  button.setPointerCapture(event.pointerId)
})

function dragTo(event) {
  const { button, bounds, from, stops, stride } = drag
  const dx = event.clientX - drag.x
  if (!drag.moving && Math.abs(dx) < 5) return
  drag.moving = true
  frames.classList.add('moving')
  button.classList.add('dragging')
  const left = Math.max(bounds[0].left, Math.min(bounds.at(-1).right - bounds[from].width, bounds[from].left + dx))
  button.style.transform = 'translate(' + (left - bounds[from].left) + 'px, -6px)'
  drag.to = stops.filter(stop => left > stop).length
  clips.forEach((clip, i) => {
    if (i === from) return
    const shift = i >= drag.to && i < from ? stride : i <= drag.to && i > from ? -stride : 0
    clip.button.style.transform = shift ? 'translateX(' + shift + 'px)' : ''
  })
}

frames.addEventListener('pointermove', event => {
  if (drag?.pointer === event.pointerId) dragTo(event)
})

function finishDrag(commit) {
  if (!drag) return
  const { button, from, to, moving, pointer } = drag
  drag = undefined
  if (button.hasPointerCapture(pointer)) button.releasePointerCapture(pointer)
  frames.classList.remove('moving')
  button.classList.remove('dragging')
  for (const clip of clips) clip.button.style.transform = ''
  if (!commit) return
  if (moving) moveClip(from, to)
  else previewClip(button)
}

frames.addEventListener('pointerup', event => {
  if (drag?.pointer !== event.pointerId) return
  dragTo(event)
  finishDrag(true)
})
for (const type of ['pointercancel', 'lostpointercapture']) {
  frames.addEventListener(type, event => {
    if (drag?.pointer === event.pointerId) finishDrag(false)
  })
}
document.addEventListener('keydown', event => { if (event.key === 'Escape') finishDrag(false) })
window.addEventListener('blur', () => finishDrag(false))
window.addEventListener('resize', () => {
  finishDrag(false)
  displayTime(current)
})
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })

function resetPreview() {
  pause()
  clips = original.slice()
  renderOrder(0)
}
preview.querySelector('.reset').addEventListener('click', () => {
  resetPreview()
  statusText.textContent = 'Original order restored.'
})
preview.hidden = false
resetPreview()

document.querySelectorAll('.try').forEach(link => { link.hidden = false })
const enlarged = document.querySelector('.enlarged')
for (const link of document.querySelectorAll('[data-image]')) {
  link.addEventListener('click', event => {
    if (!enlarged.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    pause()
    const image = enlarged.querySelector('img')
    image.alt = link.querySelector('img').alt
    image.src = link.href
    enlarged.showModal()
  })
}
enlarged.addEventListener('click', event => { if (event.target === enlarged) enlarged.close() })

const dialog = document.querySelector('.film')
const video = dialog.querySelector('video')
for (const link of document.querySelectorAll('[data-video]')) {
  link.addEventListener('click', event => {
    if (!dialog.showModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    pause()
    dialog.querySelector('h2').textContent = 'Kinotome for Mac'
    dialog.querySelector('p').textContent = 'This silent tour shows trimming, splitting, audio levels and lossless export options. It also previews joining compatible videos, coming soon in Kinotome 1.1.'
    video.poster = 'kinotome-demo.jpg?v=4'
    video.src = link.href
    dialog.showModal()
    video.play().catch(() => { /* Native controls remain available. */ })
  })
}
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close() })
dialog.addEventListener('close', () => {
  video.pause()
  video.removeAttribute('src')
  video.load()
})

function showTopic() {
  const target = document.getElementById(location.hash.slice(1))
  if (target instanceof HTMLDetailsElement) {
    target.open = true
    target.scrollIntoView()
  }
}
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', () => {
    pause()
    if (location.hash === link.hash) showTopic()
  })
})
window.addEventListener('hashchange', showTopic)
showTopic()

if (navigator.clipboard?.writeText) {
  document.querySelectorAll('.prompts li').forEach((item, index) => {
    const text = item.textContent
    const copy = document.createElement('button')
    const label = 'Copy prompt ' + (index + 1)
    copy.setAttribute('aria-label', label)
    copy.title = 'Copy prompt'
    const icon = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16q-2 0-2-3V6q0-3 3-3h7q3 0 3 2"/></svg>'
    copy.innerHTML = icon
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(text)
        copy.dataset.copied = ''
        copy.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 12 5 5L20 6"/></svg>'
        copy.setAttribute('aria-label', 'Copied')
        setTimeout(() => {
          copy.removeAttribute('data-copied')
          copy.innerHTML = icon
          copy.setAttribute('aria-label', label)
        }, 1800)
      } catch {
        const selection = document.createRange()
        selection.selectNodeContents(item.firstChild)
        window.getSelection().removeAllRanges()
        window.getSelection().addRange(selection)
      }
    })
    item.append(copy)
  })
}
