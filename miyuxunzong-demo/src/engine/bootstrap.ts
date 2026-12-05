import { loadGame } from './SaveManager'

let loading: Promise<boolean> | null = null

/**
 * 全局只读取一次自动存档。
 * 路由守卫在 app 挂载之前就会执行，如果各页面各自加载，
 * 守卫会读到空存档，导致刷新/深链进入已解锁章节时被误判为未解锁。
 */
export function ensureSaveLoaded(): Promise<boolean> {
  if (!loading) {
    loading = loadGame('auto').catch(error => {
      console.warn('[save] 自动存档读取失败，按新游戏继续', error)
      return false
    })
  }
  return loading
}
