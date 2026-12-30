<script setup lang="ts">
import { BRAND_LOGO_URLS } from './utils/brandLogo'
import { gravity } from './utils/gravity'
import { PROJECTS } from './utils/projects'

const hero = ref<HTMLElement>()
const image = ref<HTMLImageElement>()
const canvas = ref<HTMLCanvasElement>()
const paused = ref(false)
const section = ref('home')
const logo = ref<HTMLImageElement>()
const logoReady = ref(false)
const headlineCacheKey = 'tgmeng:home:headlines'
const headlineCacheTTL = 10 * 60 * 1000
function readHeadlineCache() {
  try {
    const value = JSON.parse(localStorage.getItem(headlineCacheKey) || 'null')
    if (!value || !Array.isArray(value.titles) || typeof value.savedAt !== 'number') return null
    const titles = value.titles.filter((name: unknown): name is string => typeof name === 'string' && Boolean(name.trim()))
    return titles.length ? { titles, savedAt: value.savedAt } : null
  } catch {
    return null
  }
}
function saveHeadlineCache(titles: string[]) {
  try {
    localStorage.setItem(headlineCacheKey, JSON.stringify({ titles, savedAt: Date.now() }))
  } catch { /* 隐私模式或存储空间不足时跳过缓存 */ }
}
let dispose = () => {}

onMounted(() => {
  const photo = image.value!, surface = canvas.value!, cover = hero.value!
  logoReady.value = Boolean(logo.value?.naturalWidth)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const { signal } = events
  let engine: ReturnType<typeof gravity>
  let visible = true, last = 0, clock = 0, frame = 0
  let y = 0, angle = 0, zoom = 1, scroll = 0, offset = 0
  let drag: { x: number, angle: number } | null = null
  let titles: string[] = []
  function applyTitles(names: string[]) {
    titles = names
    engine?.setTitles(names)
    wake()
  }
  const cached = readHeadlineCache()
  if (cached) applyTitles(cached.titles)
  if (!cached || Date.now() - cached.savedAt >= headlineCacheTTL) {
    $fetch<string[]>('/api/headlines.json', { signal, retry: 0 }).then(names => {
      if (signal.aborted || !Array.isArray(names) || !names.length) return
      applyTitles(names)
      saveHeadlineCache(names)
    }).catch(() => { /* 请求失败时继续用缓存或示例话题 */ })
  }

  function paint(now: number) {
    frame = 0
    if (!engine || document.hidden || !visible) return
    const animate = !paused.value
    if (animate && now-last < 30) { wake(); return }
    const dt = Math.min(100, now-last)
    last = now
    const target = offset
    const size = animate ? 1 + scroll*2.2 : 1
    const ease = animate ? 1 - Math.exp(-dt/160) : 1
    angle += (target-angle)*ease
    zoom += (size-zoom)*ease
    if (animate) clock += dt*(1+scroll*4)
    engine.draw(clock*.001, animate ? y : 0, angle, zoom)
    surface.hidden = false
    photo.style.visibility = 'hidden'
    if (animate) wake()
  }
  function wake() {
    if (!frame && !signal.aborted && visible && !document.hidden) frame = requestAnimationFrame(paint)
  }
  function onScroll() {
    scroll = Math.min(1, Math.max(0, -cover.getBoundingClientRect().top / cover.offsetHeight))
    visible = scroll < 1
    section.value = scroll > .65 ? 'content' : 'home'
    wake()
  }
  function onMotionChange() {
    paused.value = reduce.matches
    wake()
  }
  function load() {
    try {
      engine = gravity(surface)
      if (titles.length) engine?.setTitles(titles)
    } catch (error) { console.warn('保留静态视界', error) }
    wake()
  }
  load()
  surface.addEventListener('webglcontextlost', e => {
    e.preventDefault()
    engine = undefined
    surface.hidden = true
    photo.style.visibility = ''
  }, { signal })
  surface.addEventListener('webglcontextrestored', load, { signal })
  window.addEventListener('resize', () => { engine?.resize(); last = 0; onScroll() }, { signal })
  window.addEventListener('scroll', onScroll, { signal, passive: true })
  cover.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    drag = { x: e.clientX, angle: offset }
    cover.setPointerCapture(e.pointerId)
  }, { signal })
  cover.addEventListener('lostpointercapture', () => { drag = null }, { signal })
  cover.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') y = e.clientY/innerHeight-.5
    if (drag && e.isPrimary) {
      offset = Math.max(-32, Math.min(32, drag.angle + (e.clientX - drag.x) * 72 / innerWidth))
      wake()
    }
  }, { signal, passive: true })
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') { offset = 0; wake() }
    if (visible && !e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyP') paused.value = !paused.value
  }, { signal })
  document.addEventListener('visibilitychange', wake, { signal })
  reduce.addEventListener('change', onMotionChange, { signal })
  watch(paused, wake)
  onMotionChange()
  onScroll()
  dispose = () => { events.abort(); cancelAnimationFrame(frame); engine?.destroy() }
})
onUnmounted(() => dispose())
</script>

<template>
  <header :class="{ solid: section !== 'home' }">
    <a href="#home" class="brand" aria-label="糖果梦首页">
      <span class="mark" aria-hidden="true">
        <svg v-if="!logoReady" viewBox="0 0 144 144"><path fill-rule="evenodd" d="M2 72Q32 68 42 54A35 35 0 0 1 102 54Q112 68 142 72Q112 76 102 90A35 35 0 0 1 42 90Q32 76 2 72ZM49 72a23 23 0 1 0 46 0a23 23 0 1 0-46 0"/></svg>
        <img v-show="logoReady" ref="logo" :src="BRAND_LOGO_URLS.siteDark" width="54" height="54" alt="" @load="logoReady = true" />
      </span>糖果梦
    </a>
    <a class="hot" href="https://x.tgmeng.com" target="_blank" rel="noopener">进入热榜</a>
  </header>
  <main>
    <section id="home" ref="hero" aria-label="糖果梦，汇聚全网热点">
      <h1 class="tagline" aria-label="科技不该冰冷　人性不该傲慢"><span>科技不该冰冷</span><span>人性不该傲慢</span></h1>
      <img ref="image" src="/singularity.webp" alt="" width="900" height="1560" fetchpriority="high" draggable="false" />
      <canvas ref="canvas" hidden aria-hidden="true" />
    </section>
    <section id="about" class="content" aria-label="糖果梦产品与服务">
      <nav class="projects">
        <a v-for="project in PROJECTS" :key="project.url" class="project" :href="project.url" target="_blank" rel="noopener noreferrer">
          <img :src="project.image" alt="" loading="lazy" decoding="async" draggable="false" />
          <span class="project-body">
            <strong>{{ project.title }}</strong>
            <small>{{ project.description }}</small>
          </span>
        </a>
      </nav>
    </section>
  </main>
</template>

<style src="./home.css"></style>
