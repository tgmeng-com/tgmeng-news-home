<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { PROJECTS } from './utils/projects'

type SpiralWindow = Window & { setPlay?: (on: boolean) => void }

const hero = ref<HTMLElement | null>(null)
const about = ref<HTMLElement | null>(null)
const frame = ref<HTMLIFrameElement | null>(null)
const cardsPaused = ref(true)
let heroVisible = true
let autoPaused = false
let heroObserver: IntersectionObserver | undefined
let aboutObserver: IntersectionObserver | undefined

function spiralWindow() {
  return frame.value?.contentWindow as SpiralWindow | null | undefined
}

function pauseHero() {
  const win = spiralWindow()
  if (autoPaused || !win?.setPlay) return
  if (win.document.documentElement.dataset.spiralRunning !== 'true') return
  autoPaused = true
  win.setPlay(false)
}

function resumeHero() {
  if (!autoPaused) return
  const win = spiralWindow()
  if (!win?.setPlay) return
  autoPaused = false
  win.setPlay(true)
}

function syncFrame() {
  if (!heroVisible) pauseHero()
}

onMounted(() => {
  heroObserver = new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting
    if (heroVisible) resumeHero()
    else pauseHero()
  }, { threshold: 0 })
  if (hero.value) heroObserver.observe(hero.value)

  aboutObserver = new IntersectionObserver(([entry]) => {
    cardsPaused.value = !entry.isIntersecting
  }, { threshold: 0.01 })
  if (about.value) aboutObserver.observe(about.value)

  syncFrame()
})

onBeforeUnmount(() => {
  heroObserver?.disconnect()
  aboutObserver?.disconnect()
})
</script>

<template>
  <main>
    <section id="home" ref="hero" class="spiral-home" aria-label="糖果梦，汇聚全网热点">
      <iframe ref="frame" src="/event-horizon-spiral.html" title="糖果梦事件视界" allowfullscreen @load="syncFrame" />
    </section>
    <section id="about" ref="about" class="content" aria-label="糖果梦产品与服务">
      <nav class="projects" :class="{ 'is-paused': cardsPaused }">
        <a v-for="project in PROJECTS" :key="project.url" class="project" :href="project.url" target="_blank" rel="noopener noreferrer">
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
