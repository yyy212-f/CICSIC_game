import manifest from './scripts/tempered_1937/manifest.json'
import prologue from './scripts/tempered_1937/01_序幕-入党与离校.json'
import firstRound from './scripts/tempered_1937/02_第一回-烽火骤起.json'
import secondRound from './scripts/tempered_1937/03_第二回-暗号初步.json'
import thirdRound from './scripts/tempered_1937/04_第三回-报名服务团.json'
import fourthRound from './scripts/tempered_1937/05_第四回-暗流试锋.json'
import secondChapter from './scripts/tempered_1937/06_第二章-扎根王曲岁月.json'
import thirdChapter from './scripts/tempered_1937/07_第三章-暗流闪击.json'
import fourthChapter from './scripts/tempered_1937/08_第四章-决战撤离.json'
import type { Node, Script } from '../types'

const chapterFiles = [prologue, firstRound, secondRound, thirdRound, fourthRound, secondChapter, thirdChapter, fourthChapter]
export const temperedScript = { ...manifest, chapters: chapterFiles } as Script

export const chapterLabels = temperedScript.chapters.map(chapter => ({
  id: chapter.id,
  title: chapter.title,
}))

export function findNode(nodeId: string): Node | null {
  for (const chapter of temperedScript.chapters) {
    for (const scene of chapter.scenes) {
      const node = scene.nodes.find(item => item.id === nodeId)
      if (node) return node
    }
  }
  return null
}

export function firstNodeForChapter(chapterId: string): Node | null {
  const chapter = temperedScript.chapters.find(item => item.id === chapterId)
  return chapter?.scenes[0]?.nodes[0] ?? null
}

export function chapterForNode(nodeId: string, hintChapterId?: string): string | null {
  // 防御性：优先在 hint 章节内查找
  if (hintChapterId) {
    const hinted = temperedScript.chapters.find(c => c.id === hintChapterId)
    if (hinted && hinted.scenes.some(scene => scene.nodes.some(node => node.id === nodeId))) {
      return hinted.id
    }
  }
  // 全局搜索
  for (const chapter of temperedScript.chapters) {
    if (chapter.scenes.some(scene => scene.nodes.some(node => node.id === nodeId))) return chapter.id
  }
  return null
}

export function sceneForNode(nodeId: string, hintChapterId?: string) {
  // 防御性：优先在 hint 章节内查找
  if (hintChapterId) {
    const hinted = temperedScript.chapters.find(c => c.id === hintChapterId)
    if (hinted) {
      const found = hinted.scenes.find(item => item.nodes.some(node => node.id === nodeId))
      if (found) return found
    }
  }
  // 全局搜索
  for (const chapter of temperedScript.chapters) {
    const scene = chapter.scenes.find(item => item.nodes.some(node => node.id === nodeId))
    if (scene) return scene
  }
  return null
}

/**
 * 每章的"运行时道具"清单 —— 进入新章节时自动清掉
 * 不在清单里的道具默认为"里程碑道具"，永久保留
 *
 * 判定标准：
 *   ✓ 玩家在本章两条互斥分支各能得到的道具（避免 explore 时两套都堆）
 *   ✓ 只在从本章到下一章之前有意义的临时状态
 *   ✗ 角色身份/剧情锚点、后续章节要引用的（当里程碑保留）
 */
export const chapterRuntimeItems: Record<string, string[]> = {
  prologue: [
    'letter', '大众哲学',
  ],
  chapter1: [
    'silver_10', 'silver_8',
    'dryfood_2', 'dryfood_3', 'dryfood_4', 'dryfood_5',
    'item_medicine_gold', 'item_medicine_quinine',
    'item_talisman', 'item_safe_pouch',
    'item_wang_address',
  ],
  // 抵达凤翔、正式扎根后，旅途消耗品与临时信件不再保留
  chapter5: [
    'silver_2', 'silver_5', 'silver_8', 'silver_10',
    'dryfood_2', 'dryfood_3', 'dryfood_4', 'dryfood_5',
    'item_medicine_gold', 'item_medicine_quinine',
    'item_talisman', 'item_safe_pouch', 'item_mother_bag',
    'item_classmate_letter', 'wuchang_contact_note',
  ],
}