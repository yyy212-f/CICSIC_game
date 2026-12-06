/**
 * 人物卡面资源映射（唯一数据源）
 *
 * 卡面统一由立绘本地合成，共 29 张，生成脚本见 docs/tools/make_cards.py。
 * 序幕/第一回沿用早期文件名，二三四章起文件名等于角色 id。
 * 这里保持显式清单而不是「拼 id + .webp」，是为了让缺卡的 id 回落到占位符，
 * 而不是渲染成一张 404 破图。
 */
const CARD_FILES: Record<string, string> = {
  // ── 序幕 · 第一回（早期命名） ──
  jiang_nanxiang: 'jiangnanxiang.webp',
  zhang_shoutian: 'menwei.webp',
  su_wenbin: 'xiaomenkoubianyi.webp',
  zhang_huiru: 'zhangtongxue.webp',
  li_wanqing: 'litongxue.webp',
  chen_xiuzhen: 'funv.webp',
  wu_cuilian: 'xiaogonglaowu.webp',
  laosun_bianyi: 'laosun.webp',
  recruit_officer: 'junjing.webp',
  nv_xuesheng: 'nvxuesheng.webp',
  // ── 第二回起（文件名 = 角色 id） ──
  fuqin: 'fuqin.webp',
  muqin: 'muqin.webp',
  guo_jianen: 'guo_jianen.webp',
  teahouse_waiter: 'teahouse_waiter.webp',
  tail_man: 'tail_man.webp',
  hu_zongnan: 'hu_zongnan.webp',
  li_fanglan: 'li_fanglan.webp',
  yang_erying: 'yang_erying.webp',
  zhang_xixian: 'zhang_xixian.webp',
  chi_jishang: 'chi_jishang.webp',
  xu_huanguo: 'xu_huanguo.webp',
  wu_defeng: 'wu_defeng.webp',
  wang_shijian: 'wang_shijian.webp',
  liu_qingzeng: 'liu_qingzeng.webp',
  jiang_jieshi: 'jiang_jieshi.webp',
  dong_biwu: 'dong_biwu.webp',
  tang_xiyuan: 'tang_xiyuan.webp',
  fu_tuanzhang: 'fu_tuanzhang.webp',
  jiaofu: 'jiaofu.webp',
}

/** 角色 id → 卡面 URL；无卡面时返回空串，由调用方渲染占位符。 */
export function cardImageUrl(characterId?: string | null): string {
  const file = characterId ? CARD_FILES[characterId] : ''
  return file ? `${import.meta.env.BASE_URL}assets/card/${encodeURIComponent(file)}` : ''
}
