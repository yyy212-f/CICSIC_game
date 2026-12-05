/**
 * 淬火1937 全量一致性审计
 * 检查：章节注册 / 节点图闭合 / 可达性 / 资源引用 / 名片 / 物品目录 / 状态字段 / 占位符
 */
import fs from 'fs';
import path from 'path';

const ROOT = 'D:/CICSIC_game/miyuxunzong-demo';
const S = ROOT + '/src/data/scripts/tempered_1937';
const read = p => fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '');
const norm = f => f.replace(/\.(png|jpg|jpeg|webp)$/i, '').toLowerCase();

const problems = [];
const warns = [];
const infos = [];
const add = (lvl, msg) => (lvl === 'E' ? problems : lvl === 'I' ? infos : warns).push(msg);

// ---------- 数据源 ----------
const manifest = JSON.parse(read(S + '/manifest.json'));
const chapterFiles = fs.readdirSync(S).filter(f => /^\d\d_.*\.json$/.test(f)).sort();

const bgs = new Set(fs.readdirSync(ROOT + '/public/assets/backgrounds').map(norm));
const figs = new Set(fs.readdirSync(ROOT + '/public/assets/figure').map(norm));
const cards = new Set(fs.readdirSync(ROOT + '/public/assets/card').map(norm));

const vue = read(ROOT + '/src/views/NarrativePage.vue');
const portraitIds = new Set([...vue.match(/const PORTRAIT_IDS = new Set\(\[[\s\S]*?\]\)/)[0]
  .matchAll(/'([^']+)'/g)].map(m => m[1]));
const cardMapBlock = vue.match(/const cardMap[\s\S]*?\n        \}/)[0];
const cardMap = Object.fromEntries([...cardMapBlock.matchAll(/'([^']+)':\s*'([^']+)'/g)].map(m => [m[1], m[2]]));
const portraitAlias = Object.fromEntries([...vue.match(/const PORTRAIT_ALIAS[\s\S]*?\n    \}/)[0]
  .matchAll(/'([^']+)':\s*'([^']+)'/g)].map(m => [m[1], m[2]]));
const speakerMap = Object.fromEntries([...vue.match(/const speakerMap[\s\S]*?\n    \}/)[0]
  .matchAll(/'([^']+)':\s*'([^']+)'/g)].map(m => [m[1], m[2]]));

const res = read(ROOT + '/src/data/resourceData.ts');
const itemIds = new Set([...res.slice(res.indexOf('itemCatalogRaw'), res.indexOf('export const itemCatalog'))
  .matchAll(/id:\s*'([^']+)'/g)].map(m => m[1]));
const cardEntries = [...res.slice(res.indexOf('characterCards'), res.indexOf('export const identityCases'))
  .matchAll(/id:\s*'([^']+)'[\s\S]{0,240}?name:\s*'([^']+)'/g)].map(m => ({ id: m[1], name: m[2] }));

const engineSrc = read(ROOT + '/src/engine/NarrativeEngine.ts');
const tagMapKeys = new Set([...engineSrc.match(/const tagMap[\s\S]*?\n        \}/)[0]
  .matchAll(/'([^']+)':/g)].map(m => m[1]));

const statOk = st => STATS.has(st) || (typeof st === 'string' && st.startsWith('inv:'))
const STATS = new Set(['suspicion', 'insight', 'conviction', 'trust_father', 'trust_org', 'worry', 'trust_hu']);

// ---------- 1. 章节注册 ----------
const regFiles = new Set(manifest.chapters.map(c => c.file));
for (const c of manifest.chapters) {
  if (!chapterFiles.includes(c.file)) add('E', `manifest 登记的章节文件不存在：${c.file}`);
}
for (const f of chapterFiles) {
  if (!regFiles.has(f)) add('E', `章节文件未在 manifest 登记：${f}`);
}
const gd = read(ROOT + '/src/data/gameData.ts');
for (const c of manifest.chapters) {
  if (!gd.includes(c.file)) add('E', `gameData.ts 未 import：${c.file}`);
}

// ---------- 2. 节点图 ----------
const allNodes = new Map();          // id -> {node, chapter}
const chapterNodes = new Map();      // chapterId -> nodes[]
const endings = [];

for (const c of manifest.chapters) {
  const p = path.join(S, c.file);
  if (!fs.existsSync(p)) continue;
  const d = JSON.parse(read(p));
  const list = [];
  for (const sc of d.scenes || []) {
    if (sc.bgLabel && sc.bgLabel.trim() && !bgs.has(norm(sc.bgLabel))) {
      add('E', `[${c.id}] 场景 ${sc.id} 背景不存在：${sc.bgLabel}`);
    }
    for (const n of sc.nodes || []) {
      if (allNodes.has(n.id)) add('E', `节点 id 重复：${n.id}（${allNodes.get(n.id).chapter} 与 ${c.id}）`);
      allNodes.set(n.id, { node: n, chapter: c.id, scene: sc.id });
      list.push(n);
      if (n.figure?.id) {
        const k = norm(n.figure.id);
        if (!figs.has(k)) add('E', `[${c.id}] 节点 ${n.id} 立绘不存在：${n.figure.id}`);
        const figId = portraitAlias[n.figure.id] ?? n.figure.id
        if (!portraitIds.has(figId)) add('E', `[${c.id}] 节点 ${n.id} 立绘 ${n.figure.id} 不在 PORTRAIT_IDS 白名单（有图也不会显示）`);
      }
      if (n.type === 'ending') endings.push({ id: n.id, chapter: c.id, desc: n.endingDescription, type: n.endingType });
    }
  }
  chapterNodes.set(c.id, list);
}

const targets = n => {
  const out = [];
  if (n.nextNodeId) out.push(['nextNodeId', n.nextNodeId]);
  (n.choices || []).forEach((ch, i) => ch.nextNodeId && out.push([`choices[${i}]`, ch.nextNodeId]));
  if (n.condition) {
    if (n.condition.passNodeId) out.push(['condition.pass', n.condition.passNodeId]);
    if (n.condition.failNodeId) out.push(['condition.fail', n.condition.failNodeId]);
  }
  return out;
};

const referenced = new Set();
for (const [id, { node, chapter }] of allNodes) {
  for (const [where, t] of targets(node)) {
    if (!allNodes.has(t)) add('E', `[${chapter}] ${id}.${where} 指向不存在的节点：${t}`);
    else referenced.add(t);
  }
  if (!node.type) add('E', `[${chapter}] ${id} 缺 type`);
  if (node.type === 'choice' && !(node.choices || []).length) add('E', `[${chapter}] ${id} 是 choice 但没有选项`);
  if (node.type === 'choice') {
    (node.choices || []).forEach((ch, i) => {
      if (!ch.text) add('W', `[${chapter}] ${id}.choices[${i}] 缺 text`);
      if (!ch.nextNodeId) add('E', `[${chapter}] ${id}.choices[${i}] 缺 nextNodeId`);
    });
  }
  if (node.type === 'condition') {
    if (!node.condition) add('E', `[${chapter}] ${id} 是 condition 但没有 condition 定义`);
    else if (!node.condition.passNodeId && !node.condition.failNodeId) add('E', `[${chapter}] ${id} condition 无分支目标`);
  }
  if (node.type === 'ending' && !node.endingDescription) add('W', `[${chapter}] ${id} ending 缺 endingDescription`);
  if (node.type !== 'ending' && !node.nextNodeId && !(node.choices || []).length && !node.condition) {
    add('E', `[${chapter}] ${id}（${node.type}）无后继，流程会卡死`);
  }
  // 状态字段
  for (const e of node.effects || []) {
    if (e.type === 'setFlag') continue;
    if (e.stat && !statOk(e.stat)) add('E', `[${chapter}] ${id}.effects 未知 stat：${e.stat}`);
  }
  (node.choices || []).forEach((ch, i) => {
    for (const e of ch.effects || []) {
      if (e.type === 'setFlag') continue;
      if (e.stat && !statOk(e.stat)) add('E', `[${chapter}] ${id}.choices[${i}].effects 未知 stat：${e.stat}`);
    }
    if (ch.condition && !statOk(ch.condition.stat)) add('E', `[${chapter}] ${id}.choices[${i}].condition 未知 stat：${ch.condition.stat}`);
  });
  for (const c of [node.condition, ...(node.choices||[]).map(c=>c.condition)].filter(Boolean)) {
    if (c.stat.startsWith('inv:')) {
      const iid = c.stat.slice(4)
      if (!itemIds.has(iid)) add('E', `[${chapter}] ${id} 背包条件引用目录外物品：${iid}`)
    }
  }
  if (node.condition && !statOk(node.condition.stat)) add('E', `[${chapter}] ${id}.condition 未知 stat：${node.condition.stat}`);
  // 背包增减
  for (const ic of [node.inventoryChanges, ...(node.choices || []).map(c => c.inventoryChanges)]) {
    if (!ic) continue;
    for (const it of [...(ic.add || []), ...(ic.remove || [])]) {
      const base = it.replace(/_\d+$/, '');
      if (!itemIds.has(it) && !itemIds.has(base)) add('W', `[${chapter}] ${id} 背包物品不在目录：${it}`);
    }
  }
  // flag
  for (const e of [...(node.effects || []), ...(node.choices || []).flatMap(c => c.effects || [])]) {
    if (e.type === 'setFlag' && !tagMapKeys.has('tag_' + e.flag)) {
      add('W', `[${chapter}] ${id} flag "${e.flag}" 在 tagMap 无中文名，{status_tags} 会显示 tag_${e.flag}`);
    }
  }
  // 占位符
  const txt = (node.content || '') + (node.endingDescription || '');
  for (const m of txt.matchAll(/\{(\w+)\}/g)) {
    const k = m[1];
    if (!STATS.has(k) && !['inventory', 'status_tags', 'feathers'].includes(k)) {
      add('W', `[${chapter}] ${id} 未知占位符 {${k}}（会原样显示）`);
    }
  }
}

// ---------- 3. 可达性 ----------
for (const [cid, list] of chapterNodes) {
  if (!list.length) continue;
  const byId = new Map(list.map(n => [n.id, n]));
  const start = list[0].id;
  const seen = new Set([start]);
  const q = [start];
  while (q.length) {
    const n = byId.get(q.shift());
    if (!n) continue;
    for (const [, t] of targets(n)) {
      if (byId.has(t) && !seen.has(t)) { seen.add(t); q.push(t); }
    }
  }
  const un = list.filter(n => !seen.has(n.id));
  if (un.length) add('E', `[${cid}] ${un.length} 个节点从章首不可达：${un.slice(0, 5).map(n => n.id).join(', ')}`);
}

// ---------- 4. 名片 ----------
for (const e of cardEntries) {
  const file = cardMap[e.id] || (cards.has(e.id.toLowerCase()) ? e.id + '.png' : null);
  if (!file) add('E', `角色卡「${e.name}」(${e.id}) 无名片图`);
  else if (!cards.has(norm(file))) add('E', `角色卡「${e.name}」(${e.id}) 指向不存在的文件：${file}`);
}
for (const [id, file] of Object.entries(cardMap)) {
  if (!cards.has(norm(file))) add('E', `cardMap ${id} → ${file} 文件不存在`);
}
const usedCardFiles = new Set([...Object.values(cardMap).map(norm)]);
for (const f of cards) if (!usedCardFiles.has(f)) add('W', `名片图未被任何 cardMap 引用：${f}（死资源）`);

// ---------- 5. 立绘/说话人 ----------
for (const id of portraitIds) if (!figs.has(norm(id))) add('E', `PORTRAIT_IDS 含不存在的立绘：${id}（访问会 404）`);
for (const [sp, id] of Object.entries(speakerMap)) {
  const pid = portraitAlias[id] ?? id;
  if (!portraitIds.has(pid)) add('E', `speakerMap「${sp}」→ ${id}${pid !== id ? `（别名 ${pid}）` : ''} 不在白名单，立绘不显示`);
  if (!figs.has(norm(pid))) add('E', `speakerMap「${sp}」→ ${id} 无立绘文件`);
}
// 说话人覆盖率
const speakers = new Map();
for (const [, { node, chapter }] of allNodes) {
  if (!node.speaker) continue;
  const k = node.speaker;
  if (!speakers.has(k)) speakers.set(k, { n: 0, ch: new Set(), fig: 0 });
  const o = speakers.get(k); o.n++; o.ch.add(chapter);
  if (node.figure?.id) o.fig++;
}
for (const [sp, o] of speakers) {
  const mapped = speakerMap[sp];
  const noFig = o.fig === 0;
  if (noFig && !mapped) add('W', `说话人「${sp}」(${[...o.ch].join(',')}, ${o.n} 句) 既无 figure 也无 speakerMap，永远不出立绘`);
  else if (noFig && mapped && !portraitIds.has(mapped)) add('W', `说话人「${sp}」映射到白名单外的 ${mapped}，不出立绘`);
}


// ---------- 7. 角色身份解析（决定人物卡能否弹出） ----------
// 与 NarrativePage watch(node) 完全一致的优先级：characterId > speakerMap[speaker] > figure.id
const resolved = new Map();   // id -> {n, chapters:Set, via:Set}
for (const [, { node, chapter }] of allNodes) {
  const id = node.characterId || (node.speaker ? speakerMap[node.speaker] : '') || node.figure?.id || ''
  if (!id) continue
  if (!resolved.has(id)) resolved.set(id, { n: 0, chapters: new Set(), via: new Set() })
  const o = resolved.get(id)
  o.n++
  o.chapters.add(chapter)
  o.via.add(node.characterId ? 'characterId' : node.speaker && speakerMap[node.speaker] === id ? 'speakerMap' : 'figure')
}
const cardIds = new Set(cardEntries.map(c => c.id))
for (const id of cardIds) {
  if (!resolved.has(id)) add('E', `人物卡 ${id} 在任何节点都解析不到该 id → 这张卡永远不会弹出`)
}
for (const [id, o] of resolved) {
  if (!cardIds.has(id)) add('I', `出场角色 ${id}（${[...o.chapters].join(',')}，${o.n} 节点）没有人物卡条目`)
}
for (const id of Object.keys(cardMap)) {
  if (!cardIds.has(id)) add('W', `cardMap 有 ${id} 但 characterCards 无此条目（配了图也不会用）`)
}

// ---------- 6. 结局统计 ----------
const endStat = {};
for (const e of endings) endStat[e.chapter] = (endStat[e.chapter] || 0) + 1;

// ---------- 输出 ----------
console.log('='.repeat(64));
console.log(`章节 ${manifest.chapters.length} / 节点 ${allNodes.size} / 结局 ${endings.length}`);
console.log('结局分布：', Object.entries(endStat).map(([k, v]) => `${k}:${v}`).join('  '));
console.log('物品目录', itemIds.size, '项 / 角色卡', cardEntries.length, '张 / 立绘', figs.size, '/ 背景', bgs.size);
console.log('='.repeat(64));
console.log(`\n【错误】${problems.length} 项`);
problems.forEach(p => console.log('  ✗ ' + p));
console.log(`\n【提示】${warns.length} 项`);
warns.forEach(w => console.log('  · ' + w));
console.log(`\n【信息】${infos.length} 项`);
infos.forEach(i => console.log('  - ' + i));
if (!problems.length) console.log('\n✅ 无阻断性问题');
