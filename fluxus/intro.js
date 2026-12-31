// The intro page: scenes that move with the scroll, cells that really run, and anonymous counting of what visitors do.

// ---- Counting, with PostHog. Empty key: nothing is sent, and events only show in the console with ?debug.
// The project key of PostHog is public by design: it can only send events, not read them.
const POSTHOG_KEY = ''
const POSTHOG_HOST = 'https://us.i.posthog.com'
const DEBUG = new URLSearchParams(location.search).has('debug')

// Which story this visit sees. Kept only in memory: a new visit may see another one.
// Each one is a different first line, and the captions down the page follow it.
const STORIES = ['desk', 'clipboard', 'trail']
const asked = new URLSearchParams(location.search).get('v')
const VARIANT = STORIES.includes(asked) ? asked : STORIES[Math.floor(Math.random() * STORIES.length)]

if (POSTHOG_KEY) {
  /* PostHog's own loader (MIT), unchanged. */
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  window.posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    persistence: 'memory',          // no cookie, nothing kept in the browser
    autocapture: false,             // only the events below
    capture_pageview: true,
    capture_pageleave: true,
    disable_session_recording: true,
    person_profiles: 'identified_only',
  })
  window.posthog.register({ variant: VARIANT })
}

/** Records one event. Never the text of a cell: only what kind of thing happened. */
function track(event, props = {}) {
  const p = { variant: VARIANT, ...props }
  if (DEBUG) console.log('[track]', event, p)
  if (POSTHOG_KEY && window.posthog) window.posthog.capture(event, p)
}

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const seg = (p, a, b) => clamp((p - a) / (b - a))
const lerp = (a, b, t) => a + (b - a) * t
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// ---- The words of each story. The page's own text is the desk story.
const COPY = {
  clipboard: {
    h1: 'You are the <span class="grad">clipboard</span><br>between your tools.',
    sub: 'fluxus moves the values for you.',
    c1: '<b>One question from support: why hasn\'t A-1001 shipped?</b> The answer is spread over eleven windows.',
    c2: '<b>⌘C, ⌘V, six times.</b> The id goes from the database to the API client, the terminal, the cache and the logs. One wrong digit and you\'re reading someone else\'s order.',
    c3: '<b>The secrets get copied too.</b> A prod password on a sticky note. A token pasted into your shell history. A psql session that writes to prod without asking.',
    c4: '<b>fluxus keeps the steps, not the windows.</b> The question, the query, both requests and the cache lookup stay. The token moves to your keychain.',
    c5: '<b>The values move by themselves.</b> Click the id once, and every cell after it uses it, exactly. The token is filled in from your keychain.',
    end: '<b>Nothing to copy.</b> Change the order number, and every step follows.',
    flowEyebrow: 'Put the clipboard down',
    trustH: 'What you stop copying<br>can\'t leak.',
    ctaH: 'Put the clipboard down.',
  },
  trail: {
    h1: 'You fixed this last month.<br><span class="grad">Where\'s the fix?</span>',
    sub: 'Somewhere in windows you\'ve closed.',
    c1: '<b>Order A-1001 is stuck. Again.</b> Last time it took eleven windows, and none of them are open now.',
    c2: '<b>The steps lived in your clipboard.</b> One id, pasted into six places, in an order only you remembered.',
    c3: '<b>What stayed is the risky part.</b> The prod password on a sticky note. The token in your shell history. The psql session that can write to prod.',
    c4: '<b>fluxus keeps the steps.</b> The question, the query, both requests and the cache lookup become one notebook. The token moves to your keychain.',
    c5: '<b>Written once, run again.</b> Next time, type the order number and press Run all. Or send the notebook to whoever is on call.',
    end: '<b>The fix is a file now.</b> Keep it next to the code.',
    flowEyebrow: 'Next time, Run all',
    trustH: 'Share the notebook,<br>not your keys.',
    ctaH: 'Keep the next fix.',
  },
}
for (const [k, html] of Object.entries(COPY[VARIANT] ?? {})) for (const el of $$(`[data-copy="${k}"]`)) el.innerHTML = html

// ---- Scenes that move with the scroll
const pins = $$('.pin')
const progress = (el) => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)) }

// 0. A messy desk: windows pile up, the id is copied by hand, the risky things light up, then it all folds into one notebook.
// Where each window sits on the desk: its centre as a share of the stage, its width as a share of it, height in px, tilt.
const DESK = {
  wide: {
    finder: [0.5, 0.2, 0.2, 116, -1], slack: [0.2, 0.3, 0.25, 128, -3], psql: [0.47, 0.42, 0.33, 150, 1.5],
    api: [0.78, 0.31, 0.31, 132, -2], notes: [0.12, 0.6, 0.2, 140, -6], logs: [0.36, 0.73, 0.3, 104, -2],
    redis: [0.74, 0.58, 0.27, 86, -3], admin: [0.62, 0.76, 0.26, 116, 2], sheet: [0.88, 0.74, 0.2, 116, 4],
    zsh: [0.32, 0.55, 0.36, 112, 2.5], sticky: [0.92, 0.48, 0.13, 150, 6],
  },
  tall: {
    finder: [0.62, 0.17, 0.52, 92, 3], logs: [0.32, 0.22, 0.62, 86, -2], slack: [0.42, 0.29, 0.74, 112, -3],
    sticky: [0.8, 0.36, 0.38, 118, 7], notes: [0.22, 0.42, 0.46, 112, -7], psql: [0.56, 0.44, 0.8, 120, 2],
    api: [0.42, 0.53, 0.78, 108, -2], sheet: [0.78, 0.6, 0.44, 96, 5], zsh: [0.52, 0.64, 0.86, 100, 3],
    redis: [0.34, 0.72, 0.62, 74, -4], admin: [0.72, 0.76, 0.54, 100, 2],
  },
}
const KEEP = ['slack', 'psql', 'api', 'redis', 'zsh']          // the order of the cells in the notebook
const HOPS = ['notes', 'psql', 'api', 'zsh', 'redis', 'logs']   // where the id is pasted by hand
const RISK = ['sticky', 'psql', 'zsh']
const stage0 = $('#s-hero .stage'), heroCopy = $('.hero-copy'), heroHint = $('.hero-hint')
const wins = $$('#s-hero .w'), byKey = Object.fromEntries(wins.map((w) => [w.dataset.k, w]))
const capsBox = $('#s-hero .caps'), caps = $$('#s-hero .caps p'), count = $('#wincount'), countN = $('#wincount b'), countT = $('#wincount span')
const hop = $('#hopchip'), keychip = $('#keychip'), dock = $('.dock'), spot = $('#spot')
const hls = HOPS.map((k) => byKey[k].querySelector('.hl'))
function heroFrame(p) {
  const W = innerWidth, H = stage0.clientHeight, small = W < 820, L = small ? DESK.tall : DESK.wide
  const T = { open: 0.07, opened: 0.27, hop: 0.29, hopped: 0.45, risk: 0.47, sort: 0.6, sorted: 0.7, swap: 0.72, swapped: 0.8, end: 0.88 }
  // The first line, alone, then gone as the desk fills up.
  heroCopy.style.opacity = String(1 - seg(p, 0.05, 0.12))
  heroCopy.style.transform = `translate(-50%, calc(-50% - ${seg(p, 0, 0.12) * 50}px)) scale(${1 - seg(p, 0, 0.12) * 0.1})`
  heroHint.style.opacity = String(1 - seg(p, 0, 0.05))
  // A spotlight: the desk dims, and the windows that matter in this moment stay lit above it.
  spot.style.opacity = String(seg(p, T.hop - 0.02, T.hop + 0.01) * (1 - seg(p, T.sort - 0.02, T.sort + 0.01)))
  const lit = p >= T.risk ? RISK : HOPS

  // The notebook the kept windows become.
  // It fits between the top bar and the caption, which drops to the bottom once the dock is gone.
  const head = small ? 92 : 96, foot = small ? 150 : 120, chipH = 34, gap = small ? 8 : 10
  const fw = small ? W * 0.92 : Math.min(660, W * 0.56)
  const ch = Math.max(small ? 64 : 72, Math.min(small ? 78 : 90, (H - head - foot - chipH - gap * (KEEP.length - 1)) / KEEP.length))
  const stack = KEEP.length * ch + (KEEP.length - 1) * gap
  const top0 = head + Math.max(0, (H - head - foot - stack - chipH) / 2) + chipH
  const sort = ease(seg(p, T.sort, T.sorted)), swap = seg(p, T.swap, T.swapped)
  const n = wins.length
  let open = 0
  wins.forEach((w, i) => {
    const k = w.dataset.k, [dx, dy, dw, dh, dr] = L[k]
    const t0 = T.open + (i * (T.opened - T.open - 0.03)) / (n - 1)
    const o = ease(seg(p, t0, t0 + 0.03))
    if (o > 0.5) open++
    let x = (dx - 0.5) * W, y = (dy - 0.5) * H, wd = dw * W, ht = dh, r = dr, sc = 0.9 + 0.1 * o, op = o
    y += (1 - o) * 30
    const keep = KEEP.indexOf(k)
    if (keep >= 0) {
      const cy = top0 + keep * (ch + gap) + ch / 2 - H / 2
      x = lerp(x, 0, sort); y = lerp(y, cy, sort); wd = lerp(wd, fw, sort); ht = lerp(ht, ch, sort); r = lerp(r, 0, sort)
    } else if (k === 'sticky') {
      // The sticky note flies to the keychain pill above the notebook.
      const t = ease(seg(p, T.sort - 0.02, T.sorted - 0.02))
      x = lerp(x, 0, t); y = lerp(y, top0 - chipH / 2 - 6 - H / 2, t); sc *= lerp(1, 0.25, t); op *= 1 - seg(p, T.sorted - 0.05, T.sorted - 0.01)
    } else {
      // Every other window goes back to the dock.
      const t = ease(seg(p, T.sort - 0.03 + (i % 4) * 0.008, T.sorted - 0.03 + (i % 4) * 0.008))
      x = lerp(x, 0, t); y = lerp(y, H / 2 - 30, t); sc *= lerp(1, 0.08, t); op *= 1 - t
    }
    w.style.width = `${wd}px`; w.style.height = `${ht}px`; w.style.opacity = String(op)
    w.style.zIndex = String(keep >= 0 && sort > 0 ? 40 + keep : p >= T.hop - 0.02 && p < T.sort && lit.includes(k) ? 20 + i : i + 1)
    w.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) rotate(${r}deg) scale(${sc})`
    if (w.children.length > 1) { w.children[0].style.opacity = String(1 - swap); w.children[1].style.opacity = String(swap) }
    w.classList.toggle('risk', RISK.includes(k) && p >= T.risk && p < T.sort)
  })
  keychip.style.opacity = String(seg(p, T.sorted - 0.04, T.sorted))
  keychip.style.transform = `translate(-50%, calc(-50% + ${top0 - chipH / 2 - 6 - H / 2}px)) scale(${0.9 + 0.1 * seg(p, T.sorted - 0.04, T.sorted)})`

  // The id, pasted by hand from window to window.
  const hp = seg(p, T.hop, T.hopped) * HOPS.length
  const at = Math.min(HOPS.length - 1, Math.floor(hp)), f = ease(clamp((hp - at) * 1.6))
  hls.forEach((h, i) => h.classList.toggle('lit', p >= T.hop && p < T.sort && i < hp))
  if (p > T.hop && p < T.hopped + 0.01) {
    const st = stage0.getBoundingClientRect(), a = hls[Math.max(0, at - 1)].getBoundingClientRect(), b = hls[at].getBoundingClientRect()
    const from = at === 0 ? { left: b.left - 60, top: b.top - 80 } : a
    const hx = lerp(from.left, b.left, f) - st.left, hy = lerp(from.top, b.top, f) - st.top - 26 - Math.sin(f * Math.PI) * 50
    hop.style.transform = `translate(${hx}px, ${hy}px)`
    hop.style.opacity = '1'
    hop.textContent = `⌘V ×${Math.min(HOPS.length, at + (f > 0.95 ? 1 : 0)) || 1}  7281934650127384577`
  } else hop.style.opacity = '0'

  // How many windows are open, then one notebook.
  const clean = p >= T.sorted
  count.style.opacity = p > T.open && p < T.end ? '1' : '0'
  count.classList.toggle('clean', clean)
  countN.textContent = clean ? '1' : String(Math.round(open * (1 - sort)) || (sort > 0 ? 1 : open))
  countT.textContent = clean ? 'notebook' : open === 1 ? 'window open' : 'windows open'
  dock.style.opacity = String(1 - seg(p, T.swap, T.swapped))

  // The words that tell what's on the screen.
  const beat = p < 0.1 ? 0 : p < T.hop ? 1 : p < T.risk ? 2 : p < T.sort ? 3 : p < T.swap ? 4 : p < T.end ? 5 : 6
  caps.forEach((c) => c.classList.toggle('on', Number(c.dataset.beat) === beat))
  capsBox.classList.toggle('low', p >= T.swap)
}

// 1. A value flows from a result into the next cell.
const flow = $('#s-flow'), flowSteps = $$('#s-flow .step'), flowDots = $$('#s-flow .dots i')
const pick = $('#flow-pick'), slot = $('#flow-slot'), chip = $('#flow-chip'), reply = $('#flow-reply'), input = $('#flow-input')
const flowSql = $('#flow-sql'), flowHttp = $('#flow-http'), flowStage = $('#s-flow .stage')
function flowFrame(p) {
  const step = p < 0.34 ? 0 : p < 0.66 ? 1 : 2
  flowSteps.forEach((s, i) => s.classList.toggle('on', i === step))
  flowDots.forEach((d, i) => d.classList.toggle('on', i === step))
  pick.classList.toggle('on', p > 0.12 && p < 0.5)
  // The chip lifts from the result and lands in the request.
  const t = ease(seg(p, 0.36, 0.58))
  const st = flowStage.getBoundingClientRect(), a = pick.getBoundingClientRect(), b = slot.getBoundingClientRect()
  const x = lerp(a.left, b.left, t) - st.left, y = lerp(a.top, b.top, t) - st.top - Math.sin(t * Math.PI) * 60
  chip.style.transform = `translate(${x}px, ${y}px) scale(${1 + Math.sin(t * Math.PI) * 0.08})`
  chip.style.opacity = t > 0 && t < 1 ? '1' : '0'
  slot.classList.toggle('full', t >= 1)
  reply.classList.toggle('on', p > 0.6)
  const changed = p > 0.74
  input.textContent = changed ? 'A-1003' : 'A-1001'
  input.classList.toggle('changed', changed)
  for (const c of [flowSql, flowHttp]) { c.classList.toggle('old', changed); c.querySelector('.h em').textContent = changed ? 'Outdated' : 'Up to date' }
}

// 3. An agent works in the notebook, and waits for a yes.
const agent = $('#s-agent'), agentHead = $('.agent-head'), duo = $('.duo'), agentQ = $('#agent-q'), Q = 'Why is order A-1001 stuck? Fix it if you can.'
const timed = $$('#s-agent [data-at]'), agentYes = $('#agent-yes'), agentCard = $('#agent-card'), agentState = $('#agent-ask-state')
function agentFrame(p) {
  const away = ease(seg(p, 0.02, 0.1))
  agentHead.style.opacity = String(1 - away)
  agentHead.style.transform = `translateY(${-away * 40}px)`
  duo.style.transform = `translate(-50%, calc(-50% + ${(1 - away) * innerHeight * 0.2}px))`
  const typed = Math.round(seg(p, 0.06, 0.14) * Q.length)
  agentQ.textContent = Q.slice(0, typed)
  agentQ.classList.toggle('on', typed > 0)
  for (const el of timed) if (el !== agentQ) el.classList.toggle('on', p >= Number(el.dataset.at))
  agentYes.classList.toggle('press', p > 0.62 && p < 0.68)
  const sent = p >= 0.68
  agentCard.style.display = sent ? 'none' : ''
  agentState.textContent = sent ? '202 Accepted' : 'Waiting for you'
  agentState.style.color = sent ? '#047857' : '#b91c1c'
}

const frames = new Map([[$('#s-hero'), heroFrame], [flow, flowFrame], [agent, agentFrame]])
let ticking = false
function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    ticking = false
    for (const el of pins) {
      const r = el.getBoundingClientRect()
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue
      frames.get(el)?.(reduce ? 1 : progress(el))
    }
    depth()
  })
}
addEventListener('scroll', onScroll, { passive: true })
addEventListener('resize', onScroll)
onScroll()

// ---- What gets seen, and how far down people go
const seen = new Set()
const views = new IntersectionObserver((list) => {
  for (const e of list) {
    if (e.target.classList.contains('rv') && e.isIntersecting) e.target.classList.add('in')
    const scene = e.target.dataset.scene
    if (scene && e.isIntersecting && !seen.has(scene)) { seen.add(scene); track('scene_view', { scene }) }
  }
}, { threshold: [0, 0.25] })
$$('.rv, [data-scene]').forEach((el) => views.observe(el))
// Each risky thing from the desk is crossed out, then its answer comes in.
const fixes = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); fixes.unobserve(e.target) } }, { threshold: 0.45 })
$$('.fix').forEach((el) => fixes.observe(el))
// The ask card slides in with its scene.
new IntersectionObserver(([e]) => { if (e.isIntersecting) $('#ask-show').classList.add('in') }, { threshold: 0.4 }).observe($('#ask-show'))

const depths = new Set()
function depth() {
  const d = (scrollY + innerHeight) / document.documentElement.scrollHeight
  for (const m of [25, 50, 75, 100]) if (d * 100 >= m - 1 && !depths.has(m)) { depths.add(m); track('scroll_depth', { percent: m }) }
}

$$('[data-cta]').forEach((a) => a.addEventListener('click', () => track('cta_click', { target: a.dataset.cta, scenes_seen: seen.size, cells_run: runs })))

// ---- The engine: the playground's, loaded the first time someone runs a cell
let engine = null, runs = 0
function loadEngine() {
  if (!engine) {
    const t0 = performance.now()
    engine = import('./engine/embed.js').then(async (m) => { await m.ready; track('engine_ready', { ms: Math.round(performance.now() - t0) }); return m })
    engine.catch((e) => { engine = null; track('engine_failed', { message: String(e?.message ?? e).slice(0, 120) }) })
  }
  return engine
}

function table(value, columns) {
  const rows = value?.rows ?? [], names = value?.columns ?? (rows[0] ? Object.keys(rows[0]) : [])
  if (!names.length) return `<div class="meta"><b>${value?.affected ?? 0} row${value?.affected === 1 ? '' : 's'} changed</b></div>`
  const type = (n) => columns?.find((c) => c.name === n)?.type ?? ''
  const head = names.map((n) => `<th>${esc(n)}<span>${esc(type(n))}</span></th>`).join('')
  const body = rows.slice(0, 50).map((r) => `<tr>${names.map((n) => `<td>${esc(r[n] ?? 'NULL')}</td>`).join('')}</tr>`).join('')
  return `<div class="scroll"><table><tr>${head}</tr>${body}</table></div>`
}
function render(type, r) {
  if (!r.ok) return `<div class="err">${esc(r.error ?? 'It failed.')}</div>`
  const v = r.value
  const meta = (extra) => `<div class="meta"><span>${extra}</span><span>took ${r.ms} ms · ran in this page</span></div>`
  if (type === 'sql' && !v?.columns?.length) { const n = Number(v?.affected ?? 0); return meta(`<b>${n} row${n === 1 ? '' : 's'} changed</b>`) }
  if (type === 'sql') return meta(`<b>${v.rows.length} row${v.rows.length === 1 ? '' : 's'}</b>`) + table(v, r.columns)
  if (type === 'http') return meta(`<b>${esc(v?.status)}</b>`) + `<pre>${esc(v?.json !== undefined ? JSON.stringify(v.json, null, 2) : v?.body ?? '')}</pre>`
  if (type === 'python') return meta('<b>Python</b>') + `<pre>${esc([v?.stdout, typeof v?.value === 'string' ? v.value : JSON.stringify(v?.value, null, 2)].filter((x) => x !== undefined && x !== '').join('\n'))}</pre>`
  return meta(`<b>${esc(type)}</b>`) + `<pre>${esc(JSON.stringify(v?.value ?? v, null, 2))}</pre>`
}

/** Runs what a live cell holds and shows the answer under it. A write shows the card that asks first. */
async function runCell(box, { scene, quiet = false } = {}) {
  const area = $('textarea', box), out = $('.out', box), btn = $('[data-run]', box)
  const type = box.dataset.type, on = box.dataset.on || '', body = area.value
  const edited = body.trim() !== (area.dataset.start ?? body).trim()
  runs++
  if (!quiet) track('cell_run', { type, scene: scene ?? box.dataset.scene, edited, on })
  btn && (btn.disabled = true)
  const first = !engine
  out.innerHTML = `<div class="wait"><span class="spin"></span>${first ? 'Starting PostgreSQL in this page, about 16 MB the first time…' : type === 'python' && !box.dataset.warm ? 'Starting Python in this page…' : 'Running…'}</div>`
  try {
    const m = await loadEngine()
    let reply = await m.run(type, body, on)
    if (reply.state === 'confirm') {
      reply = await new Promise((done) => {
        out.innerHTML = `<div class="askcard"><h4>${esc(reply.title)}</h4><pre>${esc(reply.text)}</pre><div class="row"><button data-yes>Run it</button><button data-no>Cancel</button></div></div>`
        const key = reply.key
        $('[data-yes]', out).onclick = async () => { track('write_answer', { scene: box.dataset.scene, answer: 'yes', on }); out.innerHTML = '<div class="wait"><span class="spin"></span>Running…</div>'; done(await m.run(type, body, on, key)) }
        $('[data-no]', out).onclick = () => { track('write_answer', { scene: box.dataset.scene, answer: 'no', on }); done({ state: 'done', result: { ok: false, error: 'Cancelled. Nothing was sent.', ms: 0 } }) }
      })
    }
    if (type === 'python') box.dataset.warm = '1'
    out.innerHTML = render(type, reply.result)
    if (!reply.result.ok && /read-only/.test(reply.result.error ?? '')) track('write_refused', { scene: box.dataset.scene, on })
    return reply.result
  } catch (e) {
    out.innerHTML = `<div class="err">The sample engine didn't start in this browser: ${esc(e?.message ?? e)}. The <a href="play/">playground</a> may still work.</div>`
    return { ok: false }
  } finally { btn && (btn.disabled = false) }
}

const edits = new Set()
for (const box of $$('[data-live]')) {
  const area = $('textarea', box)
  area.dataset.start = area.value
  $('[data-run]', box)?.addEventListener('click', () => runCell(box))
  area.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); runCell(box) }
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end') }
  })
  area.addEventListener('input', () => { const k = box.dataset.scene + box.dataset.type; if (!edits.has(k)) { edits.add(k); track('cell_edit', { type: box.dataset.type, scene: box.dataset.scene }) } })
  // Warm up the engine as soon as someone shows interest.
  area.addEventListener('focus', () => loadEngine(), { once: true })
}
$$('[data-fill]').forEach((b) => b.addEventListener('click', () => {
  const box = b.closest('.wrap').querySelector('[data-live]'), area = $('textarea', box)
  area.value = b.dataset.fill; track('tip_used', { scene: box.dataset.scene, tip: b.textContent }); runCell(box)
}))

// The write: on the read-only connection, or on the one that asks.
const askLive = $('#ask-live')
$$('[data-conn]').forEach((b) => b.addEventListener('click', () => {
  $$('[data-conn]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)) })
  askLive.dataset.on = b.dataset.conn
  $('[data-conn-label]', askLive).textContent = `SQL on ${b.dataset.conn}`
  $('.out', askLive).innerHTML = ''
  track('conn_switch', { on: b.dataset.conn })
}))
$('[data-fill-target]').addEventListener('click', () => { const box = $('#ask-check'); box.style.display = ''; runCell(box) })

// Every kind of cell.
const CELLS = {
  sql: { name: 'revenue', what: 'SQL on orders-db', on: 'orders-db', ask: '<b>Finance asks:</b> what is each order status worth?', body: 'SELECT status, count(*) AS orders, sum(total) AS revenue\nFROM orders\nGROUP BY status', tip: 'Money stays exact: <code>numeric</code> and 19-digit ids never round.' },
  http: { name: 'tracking', what: 'HTTP', on: '', ask: '<b>Support asks:</b> what does the courier say about A-1001?', body: 'GET {{ env.SHIPPING_URL }}/orders/7281934650127384577/tracking\nAuthorization: Bearer {{ secret.SHIPPING_TOKEN }}', tip: 'The token is a secret: the cell names it, and fluxus fills it in.' },
  redis: { name: 'cached', what: 'Redis on cache', on: 'cache', ask: '<b>Backend asks:</b> what does the cache believe about A-1001?', body: 'HGETALL order:7281934650127384577', tip: 'Read by type: strings, hashes, lists, sets and sorted sets.' },
  python: { name: 'free_shipping', what: 'Python', on: '', ask: '<b>Product asks:</b> who would get free shipping from 30 EUR?', body: 'orders = {"A-1001": 36.95, "A-1002": 14.50, "A-1003": 23.85}\nfree_from = 30\n[no for no, total in orders.items() if total >= free_from]', tip: 'Your own Python on your Mac. Here it runs in the page; the first run loads it.' },
  bash: { name: 'live_version', what: 'Bash', on: '', ask: '<b>SRE asks:</b> which version is live right now?', body: 'git log -1 --oneline\nkubectl get deploy shop -n prod -o jsonpath="{.spec.template.spec.containers[0].image}"', tip: 'Bash runs on your Mac, after it asks. A web page can\'t start programs, so here it says so.' },
}
const cellLive = $('#cell-live'), cellTip = $('[data-cell-tip]'), cellAsk = $('[data-cell-ask]')
function showCell(kind) {
  const c = CELLS[kind]
  cellLive.dataset.type = kind; cellLive.dataset.on = c.on
  $('[data-name]', cellLive).textContent = c.name
  $('[data-what]', cellLive).textContent = c.what
  const area = $('textarea', cellLive); area.value = c.body; area.dataset.start = c.body
  $('.out', cellLive).innerHTML = ''
  cellTip.innerHTML = c.tip
  cellAsk.innerHTML = c.ask
  $$('#cell-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === kind))
}
$$('#cell-tabs button').forEach((b) => b.addEventListener('click', () => { showCell(b.dataset.tab); track('cell_tab', { type: b.dataset.tab }) }))
showCell('sql')

// ---- A scripted agent that writes and runs real cells
const SCRIPTS = {
  stuck: [
    { say: 'I\'ll start with the order.' },
    { cell: 'order', type: 'sql', on: 'orders-db', body: "SELECT id, status, customer, updated_at\nFROM orders WHERE order_no = 'A-1001'" },
    { say: (r) => (r?.value?.rows?.[0]?.status === 'SHIPPED' ? 'It is already SHIPPED: someone fixed it on this page. Try another question.' : 'It\'s PENDING. Let me ask the shipping service.'), stopIf: (r) => r?.value?.rows?.[0]?.status === 'SHIPPED' },
    { cell: 'tracking', type: 'http', on: '', body: 'GET {{ env.SHIPPING_URL }}/orders/7281934650127384577/tracking' },
    { say: 'It\'s waiting for a stock update. A recheck changes data, so fluxus asks you first.' },
    { cell: 'recheck', type: 'http', on: '', body: 'POST {{ env.SHIPPING_URL }}/orders/7281934650127384577/recheck\nAuthorization: Bearer {{ secret.SHIPPING_TOKEN }}\nContent-Type: application/json\n\n{"skus": ["MUG-01", "TEA-07"]}', stopIfFails: 'Nothing was sent. The cells stay in the notebook for later.' },
    { cell: 'after', type: 'sql', on: 'orders-db', body: "SELECT status, updated_at FROM orders WHERE order_no = 'A-1001'" },
    { say: 'Shipped. The four cells stay in the notebook, so anyone can run them again.' },
  ],
  best: [
    { say: 'Two places know: the orders in PostgreSQL, and the popularity counter in Redis.' },
    { cell: 'sold', type: 'sql', on: 'orders-db', body: 'SELECT sku, name, sum(quantity) AS sold\nFROM order_items\nGROUP BY sku, name\nORDER BY sold DESC' },
    { cell: 'popular', type: 'redis', on: 'cache', body: 'ZREVRANGE popular 0 -1 WITHSCORES' },
    { say: (_, got) => {
      const sold = got.sold?.value?.rows?.[0], top = got.popular?.value?.value?.[0]?.[0]
      if (!sold || !top) return 'Two systems, one notebook, no copying between them.'
      return sold.sku === top
        ? `Both put ${top} first. Two systems, one notebook, no copying between them.`
        : `They disagree: orders say ${sold.sku} sells most (${sold.sold} sold), but the popularity counter ranks ${top} first. One of them counts something else, and now you can see it.`
    } },
  ],
  rollout: [
    { say: 'I\'ll read the flag, then look at the orders since it last changed.' },
    { cell: 'flag', type: 'sql', on: 'orders-db', body: "SELECT key, enabled, rollout, updated_at\nFROM settings WHERE key = 'checkout_v2'" },
    { cell: 'since', type: 'sql', on: 'orders-db', body: "SELECT status, count(*) AS orders\nFROM orders\nWHERE updated_at >= (SELECT updated_at FROM settings WHERE key = 'checkout_v2')\nGROUP BY status" },
    { say: (r, got) => {
      const n = (r?.value?.rows ?? []).reduce((s, x) => s + Number(x.orders), 0), at = String(got.flag?.value?.rows?.[0]?.updated_at ?? '').slice(0, 10)
      return n ? `${n} order${n === 1 ? '' : 's'} moved since the flag went to 25%${at ? ' on ' + at : ''}, none failed. Raising it changes data, so fluxus asks you.` : `No order has moved since it went to 25%${at ? ' on ' + at : ''}: nothing argues against 50%, and nothing for it. If you want it, approve the change.`
    } },
    { cell: 'raise', type: 'sql', on: 'orders-db-write', body: "UPDATE settings SET rollout = 50, updated_at = now()\nWHERE key = 'checkout_v2'", stopIfFails: 'Nothing changed. checkout_v2 stays at 25%.' },
    { cell: 'check', type: 'sql', on: 'orders-db', body: "SELECT key, rollout, updated_at FROM settings WHERE key = 'checkout_v2'" },
    { say: 'checkout_v2 is at 50%. The cells stay in the notebook for the next step to 100%.' },
  ],
  qa: [
    { say: 'A cart first, then checkout. Both are POSTs, so you approve each one.' },
    { cell: 'cart', type: 'http', on: '', body: 'POST {{ env.SHIPPING_URL }}/carts\nContent-Type: application/json\n\n{"customer": "QA test", "items": [{"sku": "MUG-01", "quantity": 2}]}', stopIfFails: 'No cart was made. Nothing was sent.' },
    { cell: 'checkout', type: 'http', on: '', body: (got) => `POST {{ env.SHIPPING_URL }}/checkout\nContent-Type: application/json\n\n{"cart_id": "${got.cart?.value?.json?.cart_id ?? 'c-7741'}"}`, stopIfFails: 'The cart is there, but no order was made.' },
    { cell: 'order', type: 'sql', on: 'orders-db', body: 'SELECT order_no, status, customer, total\nFROM orders ORDER BY id DESC LIMIT 1' },
    { say: (r) => { const o = r?.value?.rows?.[0]; return o ? `${o.order_no} is ready for QA: ${o.status}, ${o.total} EUR, for “${o.customer}”. Run the three cells again for the next one.` : 'Done.' } },
  ],
  cache: [
    { say: 'I\'ll compare each order in PostgreSQL with its copy in Redis.' },
    { cell: 'orders', type: 'sql', on: 'orders-db', body: 'SELECT id, order_no, status FROM orders ORDER BY id' },
    { cell: 'cached', type: 'redis', on: 'cache', body: 'HGET order:7281934650127384578 status' },
    { say: (r) => (r?.value?.value === 'PENDING' ? 'A-1002 is SHIPPED in the database, but its copy in the cache still says PENDING. That copy is stale.' : 'They match.') },
  ],
}
const replay = $('#replay'), promptBtns = $$('[data-prompt]')
const wait = (ms) => new Promise((ok) => setTimeout(ok, reduce ? 0 : ms))
let playing = false
async function play(name) {
  if (playing) return
  playing = true
  promptBtns.forEach((b) => { b.disabled = b.dataset.prompt !== name; b.classList.toggle('on', b.dataset.prompt === name) })
  track('agent_replay', { prompt: name })
  replay.innerHTML = ''
  const say = (text, who = 'ai') => { const m = document.createElement('div'); m.className = `msg ${who}`; m.textContent = text; replay.append(m); requestAnimationFrame(() => m.classList.add('on')) }
  say(promptBtns.find((b) => b.dataset.prompt === name).lastChild.textContent, 'me')
  let last = null
  const got = {}
  for (const s of SCRIPTS[name]) {
    await wait(650)
    if (s.say) {
      say(typeof s.say === 'function' ? s.say(last, got) : s.say)
      if (s.stopIf?.(last)) break
      continue
    }
    const body = typeof s.body === 'function' ? s.body(got) : s.body
    const box = document.createElement('div')
    box.className = 'lc'; box.dataset.type = s.type; box.dataset.on = s.on; box.dataset.scene = 'agent-replay'
    box.innerHTML = `<div class="lc-h"><b>${esc(s.cell)}</b><span class="t">${s.type.toUpperCase()}${s.on ? ' on ' + esc(s.on) : ''} · ✦ added by the agent</span></div><textarea readonly spellcheck="false" rows="${body.split('\n').length}"></textarea><div class="out" aria-live="polite"></div>`
    replay.append(box)
    // It types the cell, as an agent's edit appears in the app.
    const area = $('textarea', box)
    for (let i = 0; i <= body.length; i += 3) { area.value = body.slice(0, i); await wait(8) }
    area.value = body
    await wait(250)
    last = await runCell(box, { quiet: true })
    got[s.cell] = last
    if (!last?.ok && s.stopIfFails) { await wait(400); say(s.stopIfFails); break }
  }
  track('agent_replay_done', { prompt: name })
  promptBtns.forEach((b) => { b.disabled = false })
  playing = false
}
promptBtns.forEach((b) => b.addEventListener('click', () => { loadEngine(); play(b.dataset.prompt) }))
