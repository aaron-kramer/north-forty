/* ── Seeded RNG (same starfield every load) ──────────────────────────────── */
function seededRng(seed) {
  let s = seed
  return function () {
    s = (Math.imul(1664525, s) + 1013904223) | 0
    return ((s >>> 0) / 0xffffffff)
  }
}

/* ── Hero canvas ─────────────────────────────────────────────────────────── */
const canvas = document.getElementById('sky')
const ctx    = canvas.getContext('2d')

function renderSky() {
  const dpr = window.devicePixelRatio || 1
  const W   = window.innerWidth
  const H   = window.innerHeight

  canvas.width  = W * dpr
  canvas.height = H * dpr
  canvas.style.width  = W + 'px'
  canvas.style.height = H + 'px'
  ctx.scale(dpr, dpr)

  const rand = seededRng(42)

  /* Sky gradient */
  const sky = ctx.createLinearGradient(0, 0, 0, H)
  sky.addColorStop(0,    '#03050a')
  sky.addColorStop(0.45, '#050a0f')
  sky.addColorStop(0.8,  '#080e08')
  sky.addColorStop(1,    '#060807')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, H)

  /* Aurora hint — very faint green ribbon in upper sky */
  const auroraY = H * 0.22
  const aurora  = ctx.createLinearGradient(0, auroraY - 60, 0, auroraY + 60)
  aurora.addColorStop(0,   'rgba(20,80,40,0)')
  aurora.addColorStop(0.5, 'rgba(20,80,40,0.06)')
  aurora.addColorStop(1,   'rgba(20,80,40,0)')
  ctx.fillStyle = aurora
  ctx.fillRect(0, auroraY - 60, W, 120)

  /* Stars */
  const starCount = Math.round((W * H) / 4200)
  for (let i = 0; i < starCount; i++) {
    const x     = rand() * W
    const y     = rand() * H * 0.78   // stars stay in upper ~78% of canvas
    const r     = rand() < 0.12 ? 1.4 + rand() * 0.8 : 0.4 + rand() * 0.8
    const alpha = 0.25 + rand() * 0.75

    /* tiny glow on brighter stars */
    if (r > 1.2) {
      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 4)
      glow.addColorStop(0,   `rgba(220,225,255,${alpha * 0.3})`)
      glow.addColorStop(1,   'rgba(220,225,255,0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(x, y, r * 4, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(210,218,240,${alpha})`
    ctx.fill()
  }

  /* Moon — upper right quadrant */
  const mx = W * 0.76
  const my = H * 0.16
  const mr = Math.min(W, H) * 0.038

  /* moon glow */
  const moonGlow = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 5)
  moonGlow.addColorStop(0,   'rgba(240,235,200,0.12)')
  moonGlow.addColorStop(0.5, 'rgba(240,235,200,0.04)')
  moonGlow.addColorStop(1,   'rgba(240,235,200,0)')
  ctx.fillStyle = moonGlow
  ctx.beginPath()
  ctx.arc(mx, my, mr * 5, 0, Math.PI * 2)
  ctx.fill()

  /* moon face */
  const moonFace = ctx.createRadialGradient(mx - mr * 0.25, my - mr * 0.25, 0, mx, my, mr)
  moonFace.addColorStop(0,   'rgba(252,248,228,0.92)')
  moonFace.addColorStop(0.7, 'rgba(230,222,190,0.85)')
  moonFace.addColorStop(1,   'rgba(200,190,160,0.5)')
  ctx.fillStyle = moonFace
  ctx.beginPath()
  ctx.arc(mx, my, mr, 0, Math.PI * 2)
  ctx.fill()

  /* crescent shadow to make it look like a waning gibbous */
  ctx.save()
  ctx.globalCompositeOperation = 'destination-out'
  ctx.beginPath()
  ctx.arc(mx + mr * 0.55, my - mr * 0.1, mr * 0.88, 0, Math.PI * 2)
  ctx.fillStyle = 'rgba(0,0,0,0.72)'
  ctx.fill()
  ctx.restore()
}

renderSky()
window.addEventListener('resize', renderSky)

/* ── Scroll reveal ───────────────────────────────────────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')

        /* also trigger any staggered children inside */
        const children = entry.target.querySelectorAll('.reveal-child')
        children.forEach(child => child.classList.add('visible'))

        revealObserver.unobserve(entry.target)
      }
    })
  },
  { threshold: 0.12 }
)

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el))

/* ── Easter egg — type "sean" anywhere ──────────────────────────────────── */
;(function () {
  const trigger    = 'sean'
  let   buffer     = ''
  const modal      = document.getElementById('sean-modal')
  const closeBtn   = document.getElementById('sean-close')
  const eggEl      = document.getElementById('compound-sean')

  function openSean() {
    modal.setAttribute('aria-hidden', 'false')
    modal.classList.add('open')
    closeBtn.focus()
  }

  function closeSean() {
    modal.setAttribute('aria-hidden', 'true')
    modal.classList.remove('open')
  }

  /* keypress listener — collect letters, check for 'sean' */
  document.addEventListener('keypress', (e) => {
    /* ignore if typing in an input */
    if (['INPUT','TEXTAREA'].includes(document.activeElement.tagName)) return
    buffer = (buffer + e.key.toLowerCase()).slice(-trigger.length)
    if (buffer === trigger) {
      buffer = ''
      openSean()
    }
  })

  /* click the hidden footer block */
  if (eggEl) eggEl.addEventListener('click', openSean)

  /* close button */
  closeBtn.addEventListener('click', closeSean)

  /* close on backdrop click */
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeSean()
  })

  /* close on Escape */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeSean()
  })
})()
