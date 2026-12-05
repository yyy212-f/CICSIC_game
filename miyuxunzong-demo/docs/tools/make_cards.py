"""统一重建角色名片：做旧牛皮纸底 + 立绘抠像（3:4，900x1200）。
不重新生成图像，全部由 public/assets/figure 的立绘本地合成。
"""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = r'D:\CICSIC_game\miyuxunzong-demo'
FIG = os.path.join(ROOT, 'public', 'assets', 'figure')
CARD = os.path.join(ROOT, 'public', 'assets', 'card')

# 单角色缩放校正（默认 1.0）：军帽宽度≈肩宽时，顶部行宽启发式会高估头宽
SCALE_OVERRIDE = {
    'fu_tuanzhang': 1.5,
}

CARD_W, CARD_H = 900, 1200
BASE = np.array([116, 87, 66], dtype=np.float32)   # 旧卡纸张主色 #745742
HEAD_W = 205        # 头部目标宽度（归一化基准）
TOP_Y = 100         # 人物内容顶端在卡面上的 y

# 卡片文件名 -> 立绘文件名（不带扩展名）
JOBS = {
    # 旧卡：沿用原文件名覆盖，cardMap 无需改动
    'jiangnanxiang': 'jiang_nanxiang',
    'menwei': 'menwei',
    'xiaomenkoubianyi': 'xiaomenkoubianyi',
    'zhangtongxue': 'zhang_huiru',
    'litongxue': 'li_wanqing',
    'funv': 'chen_xiuzhen',
    'xiaogonglaowu': 'wu_cuilian',
    'laosun': 'laosun_bianyi',
    'junjing': 'recruit_officer',
    'nvxuesheng': 'nv_xuesheng',
    'player': 'player',
    'qingnian': 'qingnian',
    # 新增 13 张：文件名即角色 id
    'guo_jianen': 'guo_jianen',
    'teahouse_waiter': 'teahouse_waiter',
    'tail_man': 'tail_man',
    'hu_zongnan': 'hu_zongnan',
    'li_fanglan': 'li_fanglan',
    'yang_erying': 'yang_erying',
    'zhang_xixian': 'zhang_xixian',
    'chi_jishang': 'chi_jishang',
    'xu_huanguo': 'xu_huanguo',
    'wu_defeng': 'wu_defeng',
    'wang_shijian': 'wang_shijian',
    'liu_qingzeng': 'liu_qingzeng',
    'jiang_jieshi': 'jiang_jieshi',
    # 补充：第一章家人与第四、五章新增角色
    'fuqin': 'fuqin',
    'muqin': 'muqin',
    'dong_biwu': 'dong_biwu',
    'tang_xiyuan': 'tang_xiyuan',
    'fu_tuanzhang': 'fu_tuanzhang',
    'jiaofu': 'jiaofu',
}


def paper(seed=1937):
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:CARD_H, 0:CARD_W].astype(np.float32)

    # 大尺度斑驳：低分辨率随机场放大 + 平滑
    small = rng.normal(0, 1, (12, 9)).astype(np.float32)
    blotch = np.array(Image.fromarray(
        ((small - small.min()) / (np.ptp(small) + 1e-6) * 255).astype(np.uint8)
    ).resize((CARD_W, CARD_H), Image.BICUBIC), dtype=np.float32)
    blotch = (blotch - 127.5) / 127.5                      # -1..1

    # 细颗粒
    grain = rng.normal(0, 4.2, (CARD_H, CARD_W)).astype(np.float32)

    # 纤维感：横向轻微条纹
    streak = rng.normal(0, 1, (CARD_H, 1)).astype(np.float32)
    streak = np.repeat(streak, CARD_W, axis=1)

    img = BASE[None, None, :] + (blotch * 9.0)[:, :, None] + grain[:, :, None] + (streak * 1.2)[:, :, None]

    # 暗角
    cx, cy = CARD_W / 2, CARD_H / 2
    r = np.sqrt(((xx - cx) / cx) ** 2 + ((yy - cy) / cy) ** 2) / 1.414
    vign = 1.0 - 0.22 * (r ** 2)
    img = img * vign[:, :, None]

    # 四边极淡的深色内框，模拟纸张边缘
    edge = np.minimum.reduce([xx, yy, CARD_W - 1 - xx, CARD_H - 1 - yy])
    edge_f = np.clip(edge / 26.0, 0, 1)[:, :, None]
    img = img * (0.80 + 0.20 * edge_f)

    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB')


def portrait_cutout(fig_name):
    """按躯干宽度归一化，让半身像与全身像在卡面上观感一致。返回缩放后的 RGBA。"""
    im = Image.open(os.path.join(FIG, fig_name + '.png')).convert('RGBA')
    bbox = im.getbbox()
    if bbox is None:
        raise ValueError('空立绘: ' + fig_name)
    im = im.crop(bbox)

    alpha = np.array(im.split()[-1], dtype=np.uint8)
    prof = (alpha > 24).sum(axis=1).astype(np.float32)      # 每行不透明像素数
    h = len(prof)
    # 头部宽度：取自上而下 3%~10% 区间的行宽中位数（半身像/全身像在这一段都恰是头部）
    band = prof[int(h * 0.03):int(h * 0.12)]
    if band.size == 0:
        band = prof[:max(1, h // 8)]
    head_w = float(np.percentile(band, 50))
    # 少数立绘的顶部行宽被帽子/发型撑大，先修正估计值，再据此算取景窗
    head_w = head_w / SCALE_OVERRIDE.get(fig_name, 1.0)
    head_w = max(head_w, 30.0)

    # 固定取景：宽 3.45 头、高 4.6 头（头+肩+胸），所有卡面裁切基线一致
    win_h = min(int(round(head_w * 4.6)), im.height)
    win_w = min(int(round(win_h * 0.75)), im.width)
    cx = (bbox[0] + bbox[2]) // 2
    x0 = cx - win_w // 2
    y0 = bbox[1] - int(round(head_w * 0.10))
    im2 = Image.new('RGBA', (win_w, win_h), (0, 0, 0, 0))
    im2.paste(im, (bbox[0] - x0, bbox[1] - y0), im)   # 越界部分自动裁掉，不缩放

    # 若立绘本身不足窗口高度（半身像），整体下移让裁切底边落到窗口底部
    a0 = np.array(im2.split()[-1])
    nz = np.nonzero((a0 > 12).sum(axis=1))[0]
    if nz.size:
        gap = win_h - 1 - int(nz[-1])
        if gap > 8:
            shifted = Image.new('RGBA', (win_w, win_h), (0, 0, 0, 0))
            shifted.paste(im2, (0, gap), im2)
            im2 = shifted

    scale = HEAD_W / head_w
    im2 = im2.resize((max(1, int(win_w * scale)), max(1, int(win_h * scale))), Image.LANCZOS)

    # 底部 alpha 渐隐：让平切口在到达画布底边前就淡出（渐隐区占窗口 22%）
    h3 = im2.height
    fade = int(h3 * 0.12)
    if fade > 4:
        aa = np.array(im2.split()[-1], dtype=np.float32)
        t = np.linspace(0.0, 1.0, fade, dtype=np.float32)
        aa[h3 - fade:, :] *= (1.0 - (t * t * (3 - 2 * t)))[:, None]
        im2.putalpha(Image.fromarray(aa.astype(np.uint8)))
    return im2


def compose(fig_name, seed):
    bg = paper(seed)
    p = portrait_cutout(fig_name)
    px = (CARD_W - p.width) // 2

    # 投影
    shadow = Image.new('RGBA', (CARD_W, CARD_H), (0, 0, 0, 0))
    mask = p.split()[-1].point(lambda v: int(v * 0.40))
    sh = Image.new('RGBA', p.size, (38, 26, 18, 255))
    sh.putalpha(mask)
    shadow.paste(sh, (px + 8, TOP_Y + 16), sh)
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))

    out = bg.convert('RGBA')
    out.alpha_composite(shadow)
    out.alpha_composite(p, (px, TOP_Y))

    # 底部用「纸底回填」渐变，把衣料连投影一起融进纸纹，避免生硬切线
    a = np.array(out, dtype=np.float32)
    pr = np.array(bg, dtype=np.float32)
    fade = int(CARD_H * 0.11)
    t = np.linspace(0.0, 1.0, fade, dtype=np.float32)
    r = (t * t * (3 - 2 * t))                      # smoothstep：0→1
    a[CARD_H - fade:, :, :3] = (a[CARD_H - fade:, :, :3] * (1 - r[:, None, None])
                                + pr[CARD_H - fade:, :, :3] * r[:, None, None])
    a[CARD_H - fade:, :, 3] = 255
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGB')


def main():
    only = sys.argv[1:] or list(JOBS)
    ok, fail = 0, []
    for name in only:
        fig = JOBS[name]
        if not os.path.exists(os.path.join(FIG, fig + '.png')):
            fail.append((name, '立绘不存在: ' + fig))
            continue
        try:
            img = compose(fig, seed=abs(hash(name)) % 9999)
            img.save(os.path.join(CARD, name + '.png'), optimize=True)
            ok += 1
            print('ok  %-20s <- %s' % (name, fig))
        except Exception as e:
            fail.append((name, repr(e)))
    print('\n成功 %d / %d' % (ok, len(only)))
    for n, r in fail:
        print('  FAIL', n, r)


if __name__ == '__main__':
    main()
