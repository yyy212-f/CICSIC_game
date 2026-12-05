/**
 * 人物卡面资源映射（唯一数据源）
 *
 * 卡面统一由立绘本地合成，共 29 张，生成脚本见 docs/tools/make_cards.py。
 * 序幕/第一回沿用早期文件名，二三四章起文件名等于角色 id。
 * 这里保持显式清单而不是「拼 id + .png」，是为了让缺卡的 id 回落到占位符，
 * 而不是渲染成一张 404 破图。
 */
const CARD_FILES: Record<string, string> = {
  // ── 序幕 · 第一回（早期命名） ──
  jiang_nanxiang: 'jiangnanxiang.png',
  zhang_shoutian: 'menwei.png',
  su_wenbin: 'xiaomenkoubianyi.png',
  zhang_huiru: 'zhangtongxue.png',
  li_wanqing: 'litongxue.png',
  chen_xiuzhen: 'funv.png',
  wu_cuilian: 'xiaogonglaowu.png',
  laosun_bianyi: 'laosun.png',
  recruit_officer: 'junjing.png',
  nv_xuesheng: 'nvxuesheng.png',
  // ── 第二回起（文件名 = 角色 id） ──
  fuqin: 'fuqin.png',
  muqin: 'muqin.png',
  guo_jianen: 'guo_jianen.png',
  teahouse_waiter: 'teahouse_waiter.png',
  tail_man: 'tail_man.png',
  hu_zongnan: 'hu_zongnan.png',
  li_fanglan: 'li_fanglan.png',
  yang_erying: 'yang_erying.png',
  zhang_xixian: 'zhang_xixian.png',
  chi_jishang: 'chi_jishang.png',
  xu_huanguo: 'xu_huanguo.png',
  wu_defeng: 'wu_defeng.png',
  wang_shijian: 'wang_shijian.png',
  liu_qingzeng: 'liu_qingzeng.png',
  jiang_jieshi: 'jiang_jieshi.png',
  dong_biwu: 'dong_biwu.png',
  tang_xiyuan: 'tang_xiyuan.png',
  fu_tuanzhang: 'fu_tuanzhang.png',
  jiaofu: 'jiaofu.png',
}

/** 角色 id → 卡面 URL；无卡面时返回空串，由调用方渲染占位符。 */
export function cardImageUrl(characterId?: string | null): string {
  const file = characterId ? CARD_FILES[characterId] : ''
  return file ? `${import.meta.env.BASE_URL}assets/card/${encodeURIComponent(file)}` : ''
}
