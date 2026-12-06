import { ref } from 'vue'

/** BGM 音轨键：与页面一一对应 */
export type TrackKey = 'opening' | 'story' | 'station' | 'fragments' | 'quiz'

const FILES: Record<TrackKey, string> = {
  opening: 'opening_map.mp3',   // 开头 → 世界选择 → 地图
  story: 'main_story.mp3',      // 全部主线剧情
  station: 'station.mp3',       // 西域情报站
  fragments: 'fragments.mp3',   // 情报碎片
  quiz: 'quiz_market.mp3',      // 国安题库 / 虚拟市集
}

const STORAGE_KEY = 'miyuxunzong_bgm_muted'
const VOLUME = 0.42
const FADE_MS = 600

// 总开关：false = 全站彻底不播背景音乐（不只是静音，连音频文件都不加载）。
// 需要恢复时把它改回 true，再把下面的 DEFAULT_MUTED 按需设置。
const BGM_ENABLED = true

// 默认是否静音：false = 进入游戏后点一次「开始体验」就会自动起播。
const DEFAULT_MUTED = false

export const bgmEnabled = ref(BGM_ENABLED)
export const muted = ref(readMuted())
export const current = ref<TrackKey | null>(null)

let el: HTMLAudioElement | null = null
let fadeTimer: ReturnType<typeof setInterval> | null = null
let armed = false

function readMuted(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === null) return DEFAULT_MUTED
    return stored === '1'
  } catch { return DEFAULT_MUTED }
}

function src(key: TrackKey): string {
  return `${import.meta.env.BASE_URL}assets/audio/${FILES[key]}`
}

function ensure(): HTMLAudioElement {
  if (el) return el
  const audio = new Audio()
  audio.loop = true
  audio.preload = 'auto'
  audio.volume = 0
  el = audio
  return audio
}

function clearFade() {
  if (fadeTimer !== null) { clearInterval(fadeTimer); fadeTimer = null }
}

function fadeTo(target: number, onDone?: () => void) {
  const audio = ensure()
  clearFade()
  const from = audio.volume
  const steps = Math.max(1, Math.round(FADE_MS / 50))
  let i = 0
  fadeTimer = setInterval(() => {
    i += 1
    const v = from + (target - from) * (i / steps)
    audio.volume = Math.min(1, Math.max(0, v))
    if (i >= steps) { clearFade(); audio.volume = target; onDone?.() }
  }, 50)
}

/** 浏览器自动播放限制：等用户第一次点击或按键时再试 */
function armUnlock() {
  if (armed) return
  armed = true
  const retry = () => {
    document.removeEventListener('pointerdown', retry)
    document.removeEventListener('keydown', retry)
    armed = false
    if (current.value && !muted.value) start(current.value)
  }
  document.addEventListener('pointerdown', retry, { once: true })
  document.addEventListener('keydown', retry, { once: true })
}

function start(key: TrackKey) {
  const audio = ensure()
  const next = src(key)
  if (audio.getAttribute('src') !== next) {
    // 换曲：先淡出旧曲，再切源淡入，避免硬切
    fadeTo(0, () => {
      audio.src = next
      audio.currentTime = 0
      audio.volume = 0
      audio.play().then(() => fadeTo(VOLUME)).catch(() => { armUnlock() })
    })
    return
  }
  audio.play().then(() => { if (audio.volume < VOLUME) fadeTo(VOLUME) }).catch(() => { armUnlock() })
}

/** 切换当前页面的 BGM；传 null 表示静音停播 */
export function playTrack(key: TrackKey | null) {
  if (!BGM_ENABLED) return
  if (key === current.value) {
    const audio = el
    if (key && !muted.value && audio && audio.paused) start(key)
    return
  }
  current.value = key
  const audio = el
  if (!key) {
    if (!audio) return
    fadeTo(0, () => { audio.pause() })
    return
  }
  if (muted.value) {
    if (audio) audio.pause()
    return
  }
  start(key)
}

/** 开屏「开始体验」是一次用户手势，借此解锁播放 */
export function unlockAudio() {
  if (!BGM_ENABLED || muted.value) return
  const key = current.value
  if (key) start(key)
  else armUnlock()
}

export function toggleMute() {
  if (!BGM_ENABLED) return
  muted.value = !muted.value
  try { localStorage.setItem(STORAGE_KEY, muted.value ? '1' : '0') } catch {}
  const audio = el
  if (!audio) return
  if (muted.value) fadeTo(0, () => { audio.pause() })
  else if (current.value) start(current.value)
}

/** 路由名 → 音轨。未列出的页面（个人档案等）保持静音 */
export function trackForRoute(name: string | null | undefined): TrackKey | null {
  switch (name) {
    case 'home':
    case 'worlds':
    case 'map':
      return 'opening'
    case 'narrative':
      return 'story'
    case 'station':
      return 'station'
    case 'fragments':
    case 'identity':
      return 'fragments'
    case 'cinema':
    case 'market':
      return 'quiz'
    default:
      return null
  }
}
