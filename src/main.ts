import './style.css'
import { vehicles, type Shot } from './data/vehicles'
import { get, number, createPage, slide, specs, list, carName } from './view'
import { icon } from './icons'

createPage()
const track = get('#track'),
  stage = get('#stage'),
  slides = get('#slides')
const dialog = get<HTMLDialogElement>('dialog')
const prev = get<HTMLButtonElement>('.prev'),
  next = get<HTMLButtonElement>('.next')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const ticks = [...document.querySelectorAll<HTMLButtonElement>('.ticks button')]
type Studio = ReturnType<typeof import('./studio').createStudio>
let studio: Studio | undefined
let index = 0,
  step = 0,
  stride = 0
let active = slide(0),
  shot: Shot = vehicles[0].camera
let loadVersion = 0,
  animation = 0,
  zoom = 0
let carWidth = 0,
  carY = 0
slides.append(active)
active.classList.add('active')
history.scrollRestoration = 'manual'
window.scrollTo(0, 0)
const vehicle = () => vehicles[index]
const parts = () => vehicle().parts
const ease = (u: number) => u * u * u * (10 + u * (-15 + 6 * u))
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, hi))
const live = () => (studio && active.dataset.mode === 'webgl' ? studio : null)
const stepShot = () => parts()[step - 1] || vehicle().camera
const imageUrl = (i: number, n: number) =>
  n ? import.meta.env.BASE_URL + 'posters/' + vehicles[i].id + '-' + n + '.webp' : vehicles[i].posterPath

function theme(i: number) {
  const car = vehicles[i]
  stage.style.setProperty('--ink', car.studio.dark ? '#fff' : '#1c1c1d')
  stage.style.setProperty('--edge', car.studio.edge)
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', car.studio.wall)
}
function update() {
  prev.disabled = index === 0
  next.disabled = index === vehicles.length - 1
  ticks.forEach((b, i) => b.setAttribute('aria-current', String(i === index)))
  get('.current').textContent = number(index + 1)
  get('#status').textContent = carName(vehicle()) + ', ' + vehicle().year
  get('#specs').innerHTML = specs(vehicle())
  get('.hint span').textContent = parts().length ? 'Осмотреть детали' : 'Характеристики'
  stage.dataset.car = vehicle().id
  theme(index)
}
function frame(amount: number, moving = false) {
  const rig = get('.rig', active)
  const w = stage.clientWidth,
    h = stage.clientHeight
  const portrait = h > w
  const expanded = portrait ? Math.min(h * 1.41, w * 2.15) : Math.max(w, h * 2.1)
  const width = carWidth + (expanded - carWidth) * amount
  active.classList.toggle('detail', amount > 0.42)
  rig.style.width = amount ? width + 'px' : ''
  rig.style.top = amount ? carY + ((portrait ? 0.378 : 0.48) * h - carY) * amount + 'px' : ''
  get('.headline', active).style.opacity = String(Math.max(0, 1 - amount * 2))
  get('.shade', active).style.opacity = String(amount)
  live()?.render(shot, Math.max(0, 1 - amount * 2.6), width, moving)
}
function layout() {
  const rig = get('.rig', active)
  rig.style.width = rig.style.top = ''
  carWidth = rig.offsetWidth
  carY = rig.offsetTop
  stride = Math.round(stage.clientHeight * 0.69)
  track.style.height = stage.clientHeight + stride * parts().length + 'px'
  if (zoom || live()) frame(zoom)
}
function caption() {
  const box = get('.caption', active)
  if (step === 0) return
  const part = parts()[step - 1]
  box.innerHTML = `<div class="eyebrow">${carName(vehicle())}<i></i>${number(step)} / ${number(parts().length)}</div><h2>${part.title}</h2><p>${part.description}</p>`
  box.classList.add('visible')
}
function stopCamera() {
  cancelAnimationFrame(animation)
  get('.caption', active).classList.remove('visible')
  animation = 0
}
function poster(n: number) {
  const img = get<HTMLImageElement>('.poster', active)
  const url = imageUrl(index, n)
  if (img.getAttribute('src') !== url) img.src = url
  img.style.visibility = 'visible'
}
function fallback() {
  loadVersion++
  studio?.canvas.remove()
  studio = undefined
  active.dataset.mode = 'poster'
  stopCamera()
  poster(step)
  zoom = step ? 1 : 0
  frame(zoom)
  caption()
}
function warm(i: number) {
  for (const neighbor of [i - 1, i + 1]) {
    const car = vehicles[neighbor]
    if (!car) continue
    const img = new Image()
    img.src = car.posterPath
    if (car.glbPath) studio?.get(neighbor).catch(() => {})
  }
  if (!live())
    for (let n = 1; n <= parts().length; n++) {
      const img = new Image()
      img.src = imageUrl(i, n)
    }
}
async function loadCar() {
  const token = ++loadVersion
  const i = index,
    engine = studio
  active.dataset.mode = 'poster'
  if (engine && vehicle().glbPath) {
    try {
      const group = await engine.get(i)
      if (token !== loadVersion) return
      if (!engine.software) {
        engine.activate(i, group, get('.rig', active))
        active.dataset.mode = 'webgl'
        shot = stepShot()
        frame(zoom)
        get('.poster', active).style.visibility = 'hidden'
      } else {
        // Software rasterizers need seconds per PBR frame. Use renders from these exact cameras.
        engine.trim(i)
        active.dataset.mode = 'stills'
      }
    } catch (error) {
      if (token !== loadVersion) return
      engine.canvas.remove()
      active.dataset.mode = 'poster'
      poster(step)
      console.warn('Не удалось показать ' + carName(vehicle()) + ' в 3D', error)
    }
  }
  if (token === loadVersion) warm(i)
}
async function boot() {
  try {
    const mod = await import('./studio')
    studio = mod.createStudio(fallback)
  } catch {
    fallback()
  }
  void loadCar()
}

// Camera motion and slide motion have independent cancellation paths.
function inspect(n: number) {
  if (n === step || transition || pending) return
  stopCamera()
  step = n
  stage.dataset.step = String(step)
  stage.classList.toggle('inspecting', step > 0)
  const from = shot,
    to = stepShot()
  const start = performance.now(),
    startZoom = zoom,
    endZoom = step ? 1 : 0
  const engine = live()
  const duration = reduced.matches || !engine ? 0 : step === 3 || from === parts()[2] ? 1020 : 810
  function draw(now: number) {
    const u = duration ? clamp((now - start) / duration, 0, 1) : 1
    const t = ease(u)
    shot = u === 1 || !engine ? to : engine.interpolate(from, to, t)
    zoom = startZoom + (endZoom - startZoom) * t
    if (!engine) poster(step)
    frame(zoom, u < 1)
    if (u < 1) animation = requestAnimationFrame(draw)
    else {
      animation = 0
      if (engine) caption()
      else {
        const owner = active
        get<HTMLImageElement>('.poster', owner)
          .decode()
          .catch(() => {})
          .then(() => {
            if (owner === active && step === n && !pending && !transition) caption()
          })
      }
    }
  }
  draw(start)
}
function go(n: number) {
  if (transition || pending) return
  const end = parts().length
  if (n > end) {
    window.scrollTo({ top: track.offsetHeight, behavior: reduced.matches ? 'instant' : 'smooth' })
    return
  }
  const pos = clamp(n, 0, end)
  window.scrollTo({ top: pos * stride, behavior: 'instant' })
  inspect(pos)
}
function onScroll() {
  if (!pending && !transition) inspect(clamp(Math.round(scrollY / stride), 0, parts().length))
}

type SlideMove = { node: HTMLElement; target: number; dir: number; progress: number }
let pending: SlideMove | null = null,
  transition = false
function prepare(target: number) {
  if (target === index || !vehicles[target] || pending || transition) return false
  stopCamera()
  const node = slide(target)
  node.inert = true
  pending = { node, target, dir: Math.sign(target - index), progress: 0 }
  slides.append(node)
  position(0)
  return true
}
function position(progress: number) {
  if (!pending) return
  const { node, dir, target } = pending
  pending.progress = progress
  // Both planes share a physical edge, including while dragging backwards.
  active.style.transform = 'translate3d(' + -dir * progress * 100 + '%,0,0)'
  node.style.transform = 'translate3d(' + dir * (1 - progress) * 100 + '%,0,0)'
  theme(progress > 0.5 ? target : index)
}
function settle(commit: boolean) {
  if (!pending || transition) return
  transition = true
  const { node, target, progress } = pending
  const to = commit ? 1 : 0
  const time = reduced.matches ? 0 : (commit ? 760 : 420) * Math.sqrt(Math.abs(to - progress))
  const start = performance.now()
  function draw(now: number) {
    const t = time ? Math.min(1, (now - start) / time) : 1
    const k = progress > 0 ? 1 - (1 - t) ** 3 : ease(t)
    position(progress + (to - progress) * k)
    if (t < 1) {
      requestAnimationFrame(draw)
      return
    }
    pending = null
    transition = false
    if (commit) {
      active.remove()
      active = node
      active.inert = false
      active.classList.add('active')
      active.style.transform = ''
      index = target
      step = zoom = 0
      shot = vehicle().camera
      stage.classList.remove('inspecting')
      stage.dataset.step = '0'
      window.scrollTo({ top: 0, behavior: 'instant' })
      update()
      layout()
      void loadCar()
    } else {
      node.remove()
      active.style.transform = ''
      theme(index)
      shot = stepShot()
      zoom = step ? 1 : 0
      frame(zoom)
      caption()
    }
  }
  draw(start)
}
function change(target: number) {
  if (target === index) go(0)
  else if (prepare(target)) settle(true)
}

type Drag = { x: number; y: number; time: number; id: number; axis: '' | 'x' | 'y' }
let drag: Drag | null = null
stage.addEventListener('pointerdown', (e) => {
  if (transition || !e.isPrimary || e.button !== 0 || (e.target as Element).closest('button,a')) return
  drag = { x: e.clientX, y: e.clientY, time: performance.now(), id: e.pointerId, axis: '' }
  stage.setPointerCapture(e.pointerId)
})
stage.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId || transition) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  if (!drag.axis && Math.hypot(dx, dy) > 10) drag.axis = Math.abs(dx) > Math.abs(dy) * 1.12 ? 'x' : 'y'
  if (drag.axis !== 'x') return
  stage.classList.add('dragging')
  if (!pending) prepare(index - Math.sign(dx))
  if (pending && !reduced.matches) position(clamp((-dx * pending.dir) / stage.clientWidth, 0, 1))
})
function release(e: PointerEvent) {
  if (!drag || drag.id !== e.pointerId) return
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y
  const elapsed = performance.now() - drag.time
  if (pending && !transition) {
    const distance = -dx * pending.dir
    settle(
      e.type === 'pointerup' &&
        (distance > Math.min(stage.clientWidth * 0.14, 125) || (distance > 29 && distance / elapsed > 0.38)),
    )
  } else if (drag.axis === 'y' && e.type === 'pointerup' && e.pointerType === 'mouse' && Math.abs(dy) > 58)
    go(step - Math.sign(dy))
  drag = null
  stage.classList.remove('dragging')
}
stage.addEventListener('pointerup', release)
stage.addEventListener('pointercancel', release)
stage.addEventListener('lostpointercapture', release)

// One burst, including its inertial tail, owns one axis and at most one action.
let wheelAt = -1000,
  wx = 0,
  wy = 0,
  axis = '',
  consumed = false
window.addEventListener(
  'wheel',
  (e) => {
    if (e.ctrlKey || dialog.open || scrollY > stride * parts().length + 1) return
    const now = performance.now()
    if (now - wheelAt > 205) {
      wx = wy = 0
      axis = ''
      consumed = false
    }
    wheelAt = now
    const scale = e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? stage.clientHeight : 1
    wx += (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * scale
    wy += (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * scale
    if (!axis && Math.max(Math.abs(wx), Math.abs(wy)) > 5)
      axis = Math.abs(wx) > Math.abs(wy) * 1.12 ? 'x' : 'y'
    if (
      axis === 'y' &&
      !consumed &&
      !transition &&
      !pending &&
      step === parts().length &&
      wy > 0 &&
      !animation
    )
      return
    e.preventDefault()
    if (consumed || pending || transition || drag) return
    if (axis === 'x' && Math.abs(wx) >= 30) {
      consumed = true
      change(index + Math.sign(wx))
    } else if (axis === 'y' && Math.abs(wy) >= 15) {
      consumed = true
      if (!animation) go(step + Math.sign(wy))
    }
  },
  { passive: false },
)
window.addEventListener('scroll', onScroll, { passive: true })
window.addEventListener('resize', () => {
  const inside = scrollY <= stride * parts().length + 1
  layout()
  if (inside) window.scrollTo(0, step * stride)
})
window.addEventListener('keydown', (e) => {
  if (dialog.open || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return
  if (scrollY > stride * parts().length + 1 && e.key !== 'Home') return
  const keys: Record<string, () => void> = {
    ArrowLeft: () => change(index - 1),
    ArrowRight: () => change(index + 1),
    ArrowDown: () => go(step + 1),
    ArrowUp: () => go(step - 1),
    Home: () => go(0),
    Escape: () => go(0),
  }
  if (keys[e.key]) {
    e.preventDefault()
    keys[e.key]()
  }
})
function openPanel(models: boolean) {
  get('#dialog-content').innerHTML = models ? list(index) : specs(vehicle())
  get('h2', dialog).id = 'dialog-title'
  dialog.showModal()
  dialog.scrollTop = 0
}
const full = get<HTMLButtonElement>('[data-action="full"]')
if (!document.fullscreenEnabled) {
  full.style.display = 'none'
  get('i', get('.tools')).style.display = 'none'
}
document.addEventListener('fullscreenchange', () => {
  const expanded = !!document.fullscreenElement
  full.innerHTML = icon(expanded ? 'shrink' : 'expand')
  full.setAttribute('aria-label', expanded ? 'Свернуть' : 'На весь экран')
})
document.addEventListener('click', (e) => {
  if (e.target === dialog && e.clientX < dialog.getBoundingClientRect().left) dialog.close()
  const btn = (e.target as Element).closest('button')
  if (!btn || transition || pending) return
  if (btn.dataset.index !== undefined) {
    if (dialog.open) dialog.close()
    change(Number(btn.dataset.index))
    return
  }
  switch (btn.dataset.action) {
    case 'prev':
      change(index - 1)
      break
    case 'next':
      change(index + 1)
      break
    case 'home':
      go(0)
      break
    case 'up':
      go(step - 1)
      break
    case 'details':
    case 'down':
      go(step + 1)
      break
    case 'models':
      openPanel(true)
      break
    case 'specs':
      openPanel(false)
      break
    case 'close':
      dialog.close()
      break
    case 'full':
      if (document.fullscreenElement) void document.exitFullscreen()
      else
        document.documentElement.requestFullscreen().catch(() => {
          full.style.display = 'none'
        })
      break
  }
})
stage.dataset.step = '0'
update()
layout()
void boot()
