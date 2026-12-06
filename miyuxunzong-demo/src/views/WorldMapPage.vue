<template>
  <main class="map-page">
    <header class="topbar map-topbar">
      <div><p class="eyebrow">淬火 1937 · 北平情报网</p><h1>全域探索地图</h1></div>
      <div class="actions"><button @click="toggleMode">{{ mode === 'free' ? '🗺 自由探索' : '🎯 任务探索' }}</button><button @click="router.push('/worlds')">← 世界</button><button class="bag-btn" @click="router.push('/profile')">🎒 背包</button></div>
    </header>
    <section class="map-board">
      <div ref="stage" class="map-stage" tabindex="0" aria-label="可探索地图" @click="moveByClick">
        <i v-for="(point, index) in trail" :key="index" class="trail-dot" :style="{ left: `${point.x}%`, top: `${point.y}%` }"></i>
        <button v-for="poi in visiblePois" :key="poi.id" class="map-pin" :class="{ done: poi.done, target: poi.id === missionTarget?.id, locked: poi.locked }" :style="{ left: `${poi.x}%`, top: `${poi.y}%` }" @click.stop="moveTo(poi)">
          <b>{{ poi.locked ? '🔒' : poi.icon }}</b><span>{{ poi.label }}</span><em v-if="poi.place" class="pin-place">{{ poi.place }}</em>
        </button>
        <div class="eagle-marker" :style="{ left: `${eagle.x}%`, top: `${eagle.y}%` }"><img class="eagle-icon" src="/assets/eagle.webp" alt="情报鹰" /><span>情报鹰</span></div>
        <div v-if="notice" class="map-toast" role="status">{{ notice }}</div>
        <aside v-if="nearbyPoi" class="poi-arrival"><strong>{{ nearbyPoi.label }}</strong><span>{{ nearbyPoi.description }}</span><button class="primary" @click.stop="enterPoi(nearbyPoi)">进入</button></aside>
        <div class="map-legend"><span><img class="legend-eagle" src="/assets/eagle.webp" alt="" /> 点击地图或使用 WASD / 方向键移动</span><span v-if="mode === 'mission'">当前目标：{{ missionTarget?.label ?? '全部任务完成' }}</span></div>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useGameStore } from '../stores/gameStore'

type PoiKind = 'chapter' | 'station' | 'quiz' | 'fragment' | 'market'
interface Poi { id: string; label: string; description: string; icon: string; kind: PoiKind; x: number; y: number; chapter?: string; group?: string; place?: string; done?: boolean; locked?: boolean }
interface Point { x: number; y: number }

const router = useRouter()
const route = useRoute()
const store = useGameStore()
const stage = ref<HTMLElement | null>(null)
const mode = ref<'free' | 'mission'>('mission')
const eagle = ref<Point>({ x: 48, y: 54 })
const eagleTarget = ref<Point>({ x: 48, y: 54 })
const trail = ref<Point[]>([{ x: 48, y: 54 }])
const notice = ref('')
const pressedKeys = new Set<string>()
let noticeTimer = 0
let movementFrame = 0
let smoothingFrame = 0

function showNotice(message: string) {
  notice.value = message
  window.clearTimeout(noticeTimer)
  noticeTimer = window.setTimeout(() => { notice.value = '' }, 2400)
}

// 坐标严格对齐 map_1.webp（1029×681）上的地标/红点，底图按 100% 铺满，坐标即图片百分比
// 方位按罗盘（上北下南）：北=沙滩红楼 西南=卢沟桥 东=塘沽南下 中=长沙报名处 东南=服务团开拔
// 地图按“章”聚合：序幕与第一至第四回同属第一章，只保留一个节点
interface ChapterGroup { id: string; title: string; chapters: string[]; x: number; y: number; place: string }
const chapterGroups: ChapterGroup[] = [
  { id: 'act1', title: '第一章', chapters: ['prologue', 'chapter1', 'chapter2', 'chapter3', 'chapter4'], x: 60, y: 31, place: '北平·沙滩红楼' },
  { id: 'act2', title: '第二章', chapters: ['chapter5'], x: 32, y: 62, place: '西安·王曲' },
  { id: 'act3', title: '第三章', chapters: ['chapter6'], x: 47, y: 80, place: '西安·小雁塔' },
  { id: 'act4', title: '第四章', chapters: ['chapter7'], x: 45, y: 24, place: '延安·洛川' },
]
function groupIsDone(groupId: string): boolean {
  const group = chapterGroups.find(item => item.id === groupId)
  return !!group && group.chapters.every(id => store.completedChapters.includes(id))
}
// 解锁顺序：上一章全部节完成后，本章才解锁
function groupIsUnlocked(groupId: string): boolean {
  const index = chapterGroups.findIndex(item => item.id === groupId)
  if (index <= 0) return true
  return groupIsDone(chapterGroups[index - 1].id)
}
// 进入本章时跳到“第一个尚未完成的节”；本章已全部完成则从第一节重玩
function groupEntryChapter(groupId: string): string {
  const group = chapterGroups.find(item => item.id === groupId)
  if (!group) return ''
  return group.chapters.find(id => !store.completedChapters.includes(id)) ?? group.chapters[0]
}
const chapterPois = computed<Poi[]>(() => chapterGroups.map((group, index) => ({
  id: `chapter:${group.id}`, label: group.title, description: '主线剧情任务', icon: String(index + 1), kind: 'chapter',
  chapter: groupEntryChapter(group.id), group: group.id, done: groupIsDone(group.id), locked: !groupIsUnlocked(group.id),
  x: group.x, y: group.y, place: group.place,
})))
// 功能点同样落在底图已有地标上：雷达塔、戏院、工厂、商铺
const utilities: Poi[] = [
  { id:'station:west', label:'西城情报站', description:'线索交接与密码验证', icon:'📡', kind:'station', x:78, y:29, place:'情报电台' },
  { id:'quiz', label:'国安题库', description:'完成知识问答', icon:'📝', kind:'quiz', x:38, y:50, place:'戏院·问答' },
  { id:'fragment', label:'情报碎片', description:'查看英烈故事收集', icon:'🧩', kind:'fragment', x:17, y:34, place:'长辛店·二七' },
  { id:'market', label:'虚拟市集', description:'兑换虚拟道具与装扮', icon:'🏪', kind:'market', x:61, y:70, place:'前门·大栅栏' },
]
const missionTarget = computed(() => chapterPois.value.find(poi => !poi.locked && !poi.done) ?? null)
// 任务模式聚焦当前目标；自由模式显示全部章节，未解锁章节在界面上标记锁形图标
const visiblePois = computed(() => {
  if (mode.value === 'mission' && missionTarget.value) {
    return [...utilities, missionTarget.value]
  }
  return [...chapterPois.value, ...utilities]
})
const nearbyPoi = computed(() => {
  const candidates = visiblePois.value
  let closest: Poi | null = null
  let distance = Infinity
  for (const poi of candidates) {
    const value = Math.hypot(eagle.value.x - poi.x, eagle.value.y - poi.y)
    if (value < distance) { distance = value; closest = poi }
  }
  return distance <= 6.2 ? closest : null
})

function toggleMode() { mode.value = mode.value === 'free' ? 'mission' : 'free' }
function moveTo(point: Point) { setTarget(point.x, point.y) }
function moveByClick(event: MouseEvent) {
  const rect = stage.value?.getBoundingClientRect(); if (!rect) return
  setTarget(((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100)
}
function setTarget(x: number, y: number) {
  eagleTarget.value = { x: Math.max(3, Math.min(97, x)), y: Math.max(5, Math.min(95, y)) }
}
function smoothEagle() {
  const dx = eagleTarget.value.x - eagle.value.x; const dy = eagleTarget.value.y - eagle.value.y
  if (Math.abs(dx) + Math.abs(dy) > .03) {
    eagle.value = { x: eagle.value.x + dx * .14, y: eagle.value.y + dy * .14 }
    const previous = trail.value[trail.value.length - 1]
    if (!previous || Math.hypot(previous.x - eagle.value.x, previous.y - eagle.value.y) > 1.1) trail.value = [...trail.value.slice(-24), { ...eagle.value }]
  }
  smoothingFrame = requestAnimationFrame(smoothEagle)
}
function enterPoi(poi: Poi) {
  if (poi.kind === 'chapter' && poi.chapter) {
    if (poi.group && !groupIsUnlocked(poi.group)) {
      showNotice('请先完成上一章节后再进入本节剧情。')
      return
    }
    router.push(`/narrative/${poi.chapter}`)
  }
  else if (poi.kind === 'station') router.push('/station/tempered_1937/station_1')
  else if (poi.kind === 'quiz') router.push('/cinema/tempered_1937')
  else if (poi.kind === 'fragment') router.push('/fragments/tempered_1937')
  else router.push('/market/tempered_1937')
}
const movement: Record<string, Point> = { w:{x:0,y:-1}, a:{x:-1,y:0}, s:{x:0,y:1}, d:{x:1,y:0}, ArrowUp:{x:0,y:-1}, ArrowLeft:{x:-1,y:0}, ArrowDown:{x:0,y:1}, ArrowRight:{x:1,y:0} }
function onKeyDown(event: KeyboardEvent) { if (event.key === 'Enter' && nearbyPoi.value) { event.preventDefault(); enterPoi(nearbyPoi.value); return } if (!movement[event.key]) return; event.preventDefault(); pressedKeys.add(event.key); startMovement() }
function onKeyUp(event: KeyboardEvent) { if (!movement[event.key]) return; pressedKeys.delete(event.key) }
function startMovement() { if (!movementFrame) movementFrame = requestAnimationFrame(tick) }
function tick() {
  let x = 0; let y = 0
  pressedKeys.forEach(key => { x += movement[key]?.x ?? 0; y += movement[key]?.y ?? 0 })
  if (!x && !y) { movementFrame = 0; return }
  const length = Math.hypot(x, y) || 1
  setTarget(eagleTarget.value.x + (x / length) * .42, eagleTarget.value.y + (y / length) * .42)
  movementFrame = requestAnimationFrame(tick)
}
function stopMovement() { pressedKeys.clear(); if (movementFrame) cancelAnimationFrame(movementFrame); movementFrame = 0 }
onMounted(() => {
  const queryNotice = typeof route.query.notice === 'string' ? route.query.notice : ''
  if (queryNotice) showNotice(queryNotice)
  window.addEventListener('keydown', onKeyDown); window.addEventListener('keyup', onKeyUp); window.addEventListener('blur', stopMovement); stage.value?.focus(); smoothingFrame = requestAnimationFrame(smoothEagle)
})
onUnmounted(() => { window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', stopMovement); stopMovement(); window.clearTimeout(noticeTimer); if (smoothingFrame) cancelAnimationFrame(smoothingFrame) })
</script>