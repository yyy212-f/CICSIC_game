import type { CharacterCard, MorseChallenge, Quiz } from '../types'

export interface ShopItem {
  id: string
  name: string
  description: string
  detail?: string
  image?: string
  emoji?: string
  price: number
}

const assetBase = import.meta.env.BASE_URL
const withBase = (path: string) => `${assetBase}${path.replace(/^\//, '')}`

const itemCatalogRaw: ShopItem[] = [
  { id: 'wuchang_note', name: '武昌联络纸条', description: '指向武昌联络点的紧急纸条。', detail: '纸条上用暗写墨水标记了联络点的街道与门牌号，仅在紫外灯下显现。', emoji: '📜', price: 0 },
  { id: 'classmate_letter', name: '无名同学来信', description: '指向长沙临时大学的匿名来信。', detail: '信中夹带一片梧桐叶，暗示接应地点在岳麓山下的梧桐小径。', emoji: '✉️', price: 0 },
  { id: 'silver_coin', name: '银元', description: '旅途中可使用的硬通货。', detail: '民国年间流通的袁大头，在战乱年代比纸币更易被接受。', emoji: '🪙', price: 0 },
  { id: 'ration', name: '干粮', description: '一次远行所需的干粮。', detail: '粗面饼干与腌萝卜干，携带方便，可维持数日。', emoji: '🍞', price: 0 },
  { id: 'quinine', name: '奎宁药片', description: '治疗疟疾和水土不服。', detail: '热带地区的救命药，副作用是耳鸣，但能对抗疟疾。', emoji: '💊', price: 0 },
  { id: 'amulet', name: '护身符', description: '怀疑值达到 12 时可降低 2 点怀疑。', detail: '据说由北平白云观道士开光，戴上后行事更为谨慎，旁人少生疑心。', emoji: '🧿', price: 8 },
  { id: 'revive_card', name: '原地复活卡', description: '失败结局时从当前章节检查点重试。', detail: '在身份暴露或任务失败时使用，回到本章节最近一次检查点继续，避免从头再来。', emoji: '🪦', price: 12 },
  { id: 'rebound_card', name: '触底反弹卡', description: '怀疑值达到 10 后可使用，降低 5 点。', detail: '危急关头扭转局面，让原本对你高度怀疑的对象暂时放下戒备。', emoji: '🏓', price: 10 },
  { id: 'explore_card', name: '探索卡', description: '解锁一次任意情报站任务。', detail: '获得一小时自由探索权限，可以前往情报站执行额外任务获取奖励。', emoji: '🗺️', price: 15 },
  { id: 'mem_emergency_rule', name: '记忆档案·紧急联络规则', description: '白纸平安，十字撤离；南门外老渡口茶馆，二楼靠窗点龙井接头。', price: 0 },
  { id: 'mem_baban_code', name: '记忆档案·八办接头暗号', description: '“请问这里有《群众》周刊吗？”——“你要哪一期的？”——“创刊号那期。”', price: 0 },
  { id: 'item_baban_route', name: '八办路线纸条', description: '途经武汉时，前往八路军办事处找蒋南翔的路线（汉口旧日租界 89 号）。', price: 0 },
  { id: 'item_backup_teahouse', name: '【状态】听雨轩备用联络点', description: '长沙第二处可用联络点，已激活（在南门老渡口茶馆之外）。', price: 0 },
  { id: 'item_idle_piece', name: '【状态】闲棋冷子', description: '与组织关系为隐蔽待命：不去延安，以普通学生身份混入服务团。', price: 0 },
  // ========== 第二至四章剧情道具 ==========
  { id: 'mem_protect_hu', name: '记忆档案·保护胡宗南', description: '中央指示：帮助胡宗南向好的一边走，并保护他，维护抗日大局。', emoji: '📄', price: 0 },
  { id: 'status_org_restored', name: '【状态】组织联系恢复', description: '与吴德峰、王石坚线恢复联系，重新纳入组织指挥。', emoji: '🔗', price: 0 },
  { id: 'mem_wanan_intel', name: '记忆档案·皖南事变后的判断', description: '胡宗南暂不进攻延安，但已开始做准备；口号是“准备动”，不是“现在就动”。', emoji: '📰', price: 0 },
  { id: 'status_hu_insider', name: '【状态】胡宗南的“自己人”', description: '秦岭一夜警戒后，胡宗南将你视为心腹，晋升上尉。', emoji: '🎖️', price: 0 },
  { id: 'mem_xian_conference', name: '记忆档案·西安军事会议', description: '蒋介石讲话要点：建军、暂不发动反共战争、军队自力更生、禁赌。', emoji: '🗒️', price: 0 },
  { id: 'mem_16char', name: '记忆档案·十六字方针', description: '胡宗南转述蒋介石的方针：“东御日寇，北制共匪，西防苏俄，内慑回马。”', emoji: '📜', price: 0 },
  { id: 'intel_flash_yanan', name: '绝密情报·闪击延安作战计划', description: '1943年胡宗南闪击延安的兵力部署、进攻路线与时间表。', emoji: '📁', price: 0 },
  { id: 'status_flash_yanan', name: '【成就】力挽狂澜', description: '1943年送出闪击延安情报，配合“大泄密”迫使蒋介石取消进攻。', emoji: '🏅', price: 0 },
  { id: 'intel_attack_sbe', name: '绝密情报·攻略陕北作战计划', description: '1947年胡宗南进攻延安的作战计划、兵力部署图、时间表与后勤方案。', emoji: '🗺️', price: 0 },
  { id: 'status_quancheng', name: '【成就】空城之计', description: '1947年送出洛川进攻方案，党中央主动撤离延安，以空城对胡宗南。', emoji: '🏯', price: 0 },
  { id: 'mem_new_task', name: '记忆档案·胜利后的新任务', description: '抗战胜利后，中央判断内战不可避免，要求密切监视胡宗南对延安的部署。', emoji: '📌', price: 0 },
  // ========== 剧情道具（有图片） ==========
  { id: 'silver', name: '银元', description: '旅途中可使用的硬通货。', detail: '民国年间流通的袁大头，在战乱年代比纸币更易被接受。', emoji: '🪙', price: 0 },
  { id: 'dryfood', name: '干粮', description: '一次远行所需的干粮。', detail: '粗面饼干与腌萝卜干，携带方便，可维持数日。', image: '/assets/prop/ganliang.webp', price: 0 },
  { id: 'item_medicine_gold', name: '金疮药', description: '止血疗伤的外敷良药。', detail: '传统中药膏，对外伤出血有立竿见影的效果。', image: '/assets/prop/jinchuangyao.webp', price: 0 },
  { id: 'item_medicine_quinine', name: '奎宁药片', description: '治疗疟疾和水土不服。', detail: '热带地区的救命药，副作用是耳鸣，但能对抗疟疾。', image: '/assets/prop/kuiningyaopian.webp', price: 0 },
  { id: 'item_mother_bag', name: '慈母锦囊', description: '母亲亲手缝制的布袋，内装生活用品。', detail: '临行前母亲偷偷塞给你的，针脚细密，带着家的温度。', image: '/assets/prop/cimujingnang.webp', price: 0 },
  { id: 'item_talisman', name: '平安符', description: '一道朱砂画就的平安符。', detail: '据说由北平白云观道士开光，可保路途平安。', image: '/assets/prop/pinganfu.webp', price: 0 },
  { id: 'item_safe_pouch', name: '安全囊', description: '隐蔽贴身的小布袋。', detail: '可藏密信或少量银元，缝在内衣里不易被搜出。', image: '/assets/prop/bunang.webp', price: 0 },
  { id: 'item_court_letter', name: '介绍信', description: '前往西南联大的官方通行证。', detail: '有校方印章和教务长签名，沿途关卡见之放行。', image: '/assets/prop/jieshaoxin.webp', price: 0 },
  { id: 'item_father_safe_letter', name: '父亲平安信', description: '父亲从北平托人捎来的平安家书。', detail: '信中只写"父安，勿念"四字，信纸里夹着一片海棠花瓣。', image: '/assets/prop/pinganxin.webp', price: 0 },
  { id: 'item_classmate_letter', name: '无名同学来信', description: '指向长沙临时大学的匿名来信。', detail: '信中夹带一片梧桐叶，暗示接应地点在岳麓山下的梧桐小径。', image: '/assets/prop/wumingtongxuelaixin.webp', price: 0 },
  { id: 'wuchang_contact_note', name: '武昌联络字条', description: '指向武昌联络点的紧急纸条。', detail: '纸条上用暗写墨水标记了联络点的街道与门牌号，仅在紫外灯下显现。', image: '/assets/prop/wuchanglianluozhitiao.webp', price: 0 },
  // ========== 剧情道具（无图片，用 emoji） ==========
  { id: 'item_wang_address', name: '王先生住址', description: '清华园附近的一处秘密联络地址。', emoji: '📇', price: 0 },
  { id: 'service_badge', name: '服务团徽章', description: '长沙临时大学服务团的官方徽章。', emoji: '🎖️', price: 0 },
  { id: 'tag_burned_book', name: '【状态】已焚毁禁书', description: '你选择了销毁那本危险的进步书籍。', emoji: '🔥', price: 0 },
  { id: 'tag_gave_book', name: '【状态】已转交禁书', description: '你把那本书交给了更安全的人保管。', emoji: '📤', price: 0 },
  { id: 'tag_rewrapped_book', name: '【状态】已重新包装禁书', description: '你用普通杂志包裹住了那本书，暂时安全。', emoji: '📦', price: 0 },
  { id: 'tag_tracked', name: '【状态】被人跟踪', description: '近期有不明身份的人在跟踪你。', emoji: '👁️', price: 0 },
  // ========== 补登记：序幕与第一至四章剧情道具 ==========
  { id: 'letter', name: '进步同学来信', description: '一封措辞模糊的进步同学来信。', detail: '信里写着“希望我们都能为理想奋斗”，没有署名，却足以成为把柄。', emoji: '✉️', price: 0 },
  { id: '大众哲学', name: '《大众哲学》', description: '艾思奇著的进步读物，封面普通。', detail: '封面被换成普通课本的书皮，内页却是通俗的马克思主义哲学读本。', emoji: '📕', price: 0 },
  { id: 'service_group_card', name: '服务团团员证', description: '湖南青年战地服务团团员证。', detail: '盖着军官印章的证件，是你进入西北的合法身份凭证。', emoji: '🎫', price: 0 },
  { id: 'mem_zhou_three_points', name: '记忆档案·周恩来三要点', description: '不急于找党；隐蔽党员身份，不发展党员、不参与领导工作；同流而不合污。', emoji: '📝', price: 0 },
  { id: 'status_baban_confirmed', name: '【状态】八办秘密联络确认', description: '与八路军驻武汉办事处建立秘密联络，组织关系已确认。', emoji: '🔗', price: 0 },
  { id: 'status_four_circles', name: '【状态】四圈之才', description: '胡宗南初见即在你的名字旁画了四个圈，破格赏识。', emoji: '⭕', price: 0 },
  // ========== 可兑换商品 ==========
  { id: 'p_smoking_pipe', name: '烟斗', description: '民国时期常见的吸烟器具，木质与铜制结合。', detail: '无', image: '/assets/goods/yandou.webp', price: 8 },
  { id: 'p_black_cloth_shoes', name: '黑色布鞋', description: '传统手工制作的布鞋，隐蔽性好。', detail: '无', image: '/assets/goods/heisebuxie.webp', price: 12 },
  { id: 'p_scarf', name: '围巾', description: '冬日里御寒的必需品，也是伪装工具。', detail: '无', image: '/assets/goods/weijin.webp', price: 10 },
  { id: 'p_pocket_watch', name: '怀表', description: '精准计时的老式怀表，掌握每一次接头时刻。', detail: '无', image: '/assets/goods/huaibiao.webp', price: 14 },
  { id: 'p_red_star_cap', name: '红星军帽', description: '象征着信仰的红星军帽，佩戴者身份特殊。', detail: '无', image: '/assets/goods/hongxingjunmao.webp', price: 16 },
  { id: 'p_canteen', name: '水壶', description: '普通民用水壶，日常出行必备。', detail: '无', image: '/assets/goods/shuihu.webp', price: 9 },
  { id: 'p_thermos', name: '暖水壶', description: '能保温数小时的暖水壶，长途跋涉的好伙伴。', detail: '无', image: '/assets/goods/nuanshuihu.webp', price: 11 },
  { id: 'p_matches', name: '火柴', description: '小小一根火柴，点燃夜色中的希望。', detail: '无', image: '/assets/goods/huochai.webp', price: 4 },
  { id: 'p_enamel_cup', name: '搪瓷杯子', description: '搪瓷材质的口杯，轻便耐用。', detail: '无', image: '/assets/goods/beizi.webp', price: 7 },
  { id: 'p_iron_box', name: '铁制收纳盒', description: '坚硬的铁盒，可存放秘密文件或密信。', detail: '无', image: '/assets/goods/tiezhishounahe.webp', price: 13 },
  { id: 'p_kerosene_lamp', name: '煤油马灯', description: '风雨中的光明指引，不易被风吹灭。', detail: '无', image: '/assets/goods/meiyoumadeng.webp', price: 12 },
  { id: 'p_cigarette', name: '中华香烟', description: '社交场合的硬通货，也可作为暗号道具。', detail: '无', image: '/assets/goods/zhonghuaxiangyan.webp', price: 6 },
  { id: 'p_xinhua_daily', name: '新华日报', description: '在国统区秘密传播的红色报纸。', detail: '无', image: '/assets/goods/baozhi.webp', price: 5 },
  { id: 'p_old_photo', name: '老照片', description: '可能暗藏秘密的珍贵影像。', detail: '无', image: '/assets/goods/zhaopian.webp', price: 7 },
  { id: 'p_letter', name: '信件', description: '通过秘密渠道传递的重要信件。', detail: '无', image: '/assets/goods/xinjian.webp', price: 6 },
  { id: 'p_diary', name: '日记本', description: '记录秘密行动的笔记本，需小心保管。', detail: '无', image: '/assets/goods/riji.webp', price: 9 },
  { id: 'p_dagger', name: '匕首', description: '近身防身利器，小巧易隐藏。', detail: '无', image: '/assets/goods/bishou.webp', price: 15 },
  { id: 'p_rifle', name: '步枪', description: '制式步枪，火力强大。', detail: '无', image: '/assets/goods/buqiang.webp', price: 19 },
  { id: 'p_ammo_box', name: '子弹盒', description: '随身携带的弹药补给。', detail: '无', image: '/assets/goods/zidan.webp', price: 10 },
  { id: 'p_helmet', name: '军用头盔', description: '保护头部免受弹片伤害。', detail: '无', image: '/assets/goods/junyongtoukui.webp', price: 17 },
  { id: 'p_backpack', name: '背包', description: '大容量军用背包，可携带大量物资。', detail: '无', image: '/assets/goods/beibao.webp', price: 14 },
  { id: 'p_compass', name: '指南针', description: '战乱中不迷路的重要工具。', detail: '无', image: '/assets/goods/zhinanzhen.webp', price: 13 },
  { id: 'p_military_canteen', name: '军用水壶', description: '制式军用水壶，密封性好、容量大。', detail: '无', image: '/assets/goods/junyongshuihu.webp', price: 11 },
  { id: 'p_map', name: '地图', description: '公开出版的标准地图。', detail: '无', image: '/assets/goods/ditu.webp', price: 12 },
  { id: 'p_binoculars', name: '望远镜', description: '远距离侦察敌情的必备装备。', detail: '无', image: '/assets/goods/wangyuanjing.webp', price: 16 },
  { id: 'p_iodine', name: '碘酒', description: '简易伤口消毒药水。', detail: '无', image: '/assets/goods/dianjiu.webp', price: 8 },
  { id: 'p_medical_kit', name: '医疗包', description: '战地急救包，可处理常见伤势。', detail: '无', image: '/assets/goods/yiliaobao.webp', price: 15 },
  { id: 'p_medical_crate', name: '医疗箱', description: '完整的医疗工具箱，药品器械齐全。', detail: '无', image: '/assets/goods/yiliaoxiang.webp', price: 18 },
]

export const itemCatalog: ShopItem[] = itemCatalogRaw.map(item => ({
  ...item,
  image: item.image ? withBase(item.image) : item.image,
}))

export const characterCards: CharacterCard[] = [
  { id: 'jiang_nanxiang', name: '蒋南翔', role: '党组织联络人', age: '青年', origin: '北平', identity: '我方潜伏人员', summary: '负责与你建立单线联系并交代离校任务。', clues: ['严格执行单线联系', '强调纪律与保密', '以地下身份开展工作'] },
  { id: 'zhang_shoutian', name: '张守田', role: '清华校园门卫', age: '34 岁', origin: '河北新城', identity: '平民', summary: '籍贯、口音、履历和手部特征完全一致，只为养家糊口。', clues: ['口音与籍贯匹配', '多年务农形成厚茧', '不主动打探学生动向'] },
  { id: 'su_wenbin', name: '苏文彬', role: '清华校园便衣', age: '29 岁', origin: '北平', identity: '我方潜伏人员', summary: '潜伏在校园特务队伍中收集抓捕行动情报。', clues: ['紧张时流露福建口音', '虎口有握枪硬茧', '行动与立场存在可解释疑点'] },
  { id: 'zhang_huiru', name: '张慧茹', role: '清华进步学生', age: '20 岁', origin: '广东韶关', identity: '国民党特务', summary: '以进步学生为伪装，记录学生交往和书刊流向。', clues: ['籍贯口音矛盾', '指尖有密写印泥痕迹', '私下记录学生名单'] },
  { id: 'li_wanqing', name: '李婉清', role: '清华在校学生', age: '19 岁', origin: '江苏苏州', identity: '平民', summary: '专心课业的普通学生，没有特殊任务。', clues: ['苏州口音与籍贯匹配', '只有读写形成的薄茧', '不监视、不试探他人'] },
  { id: 'wu_cuilian', name: '吴翠莲', role: '清华宿舍保洁女工', age: '43 岁', origin: '河北农村', identity: '国民党特务', summary: '利用自由进出宿舍的便利截取书信和进步书刊。', clues: ['情急时流露四川方言', '声称不识字却收集纸条', '指尖残留密写药水'] },
  { id: 'chen_xiuzhen', name: '陈秀珍', role: '逃难带娃的妇人', age: '34 岁', origin: '河南周口', identity: '我方潜伏人员', summary: '借逃难身份传递情报、观察沿途哨卡。', clues: ['口音偶有江南腔', '指尖有药水残留', '频繁打探交通和盘查规则'] },
  // ========== 序幕补充角色（有 card 图） ==========
  { id: 'laosun_bianyi', name: '老孙', role: '火车站便衣特务', age: '30 多岁', origin: '—', identity: '国民党特务', summary: '在火车站盘查旅客的外勤特务，对地下党潜伏者持抓捕态度。', clues: ['在火车站盘查旅客', '语气生硬', '亮证件抓人'] },
  { id: 'recruit_officer', name: '军警招募官', role: '国民党军警', age: '30 多岁', origin: '—', identity: '国民党', summary: '负责在火车站招兵盘查的军官，态度粗暴，对可疑人员严加审问。', clues: ['火车站站岗', '态度粗暴', '要求搜身检查'] },
  { id: 'nv_xuesheng', name: '女学生', role: '流亡学生', age: '20 岁上下', origin: '—', identity: '平民', summary: '和你同乘火车的流亡女学生，普通乘客，无特殊身份。', clues: ['普通学生打扮', '关心时局', '无特殊可疑行为'] },
  { id: 'jiaofu', name: '脚夫', role: '前门车站扛行李的脚夫', age: '—', origin: '北平', identity: '平民', summary: '一天扛几十趟箱子，什么行李都见过。他压低嗓子告诉你，卡子上当场撕过上海印的簿子。', clues: ['对卡子的规矩门儿清', '说话先扫一眼四周', '只认脚钱不认人'] },
  // ========== 第一章·家人 ==========
  { id: 'fuqin', name: '父亲', role: '武昌地方法院推事', age: '中年', origin: '湖北武昌', identity: '平民', summary: '一辈子在法庭上断事，问话一句顶一句。知道你要走，他不拦，只说“武昌的法院，永远有个你的位置”。', clues: ['问话像审案，先听后问', '把“别走歪道”说得比责骂更重', '临别只留一句“活着回来”'] },
  { id: 'muqin', name: '母亲', role: '操持家务的家庭主妇', age: '中年', origin: '湖北武昌', identity: '平民', summary: '不识字，却能从你一个眼神里看出你要远行。夜里端来莲子羹，只问你在北平有没有要好的同学。', clues: ['不识字，只认得出你的字迹', '问话从不逼你回答', '包袱系紧了又解开重系'] },
  // ========== 第二回角色（暂无专属 card 图，后续补充） ==========
  { id: 'guo_jianen', name: '郭见恩', role: '地下党联络员', age: '青年', origin: '—', identity: '我方潜伏人员', summary: '蒋南翔同志撤出北平后，由她负责单线联系。穿旧蓝布棉袍，掩护身份是长沙临时大学学生。', clues: ['以学生身份为掩护', '说话简短、不寒暄', '接头地点选在老渡口茶馆二楼'] },
  { id: 'teahouse_waiter', name: '茶馆店小二', role: '老渡口茶馆伙计', age: '—', origin: '—', identity: '平民', summary: '茶馆里擦白瓷茶杯的普通伙计，对后门通道了如指掌。', clues: ['满脸职业笑容', '对茶馆地形熟悉', '不知接头内情'] },
  { id: 'tail_man', name: '戴礼帽的男人', role: '国民党便衣', age: '—', origin: '—', identity: '国民党特务', summary: '奉命跟踪、抓捕地下党潜伏者的外勤特务，在老渡口茶馆出现。', clues: ['街对面看报纸伪装', '后颈抵针尖技术专业', '接头时亮证件抓人'] },
  // ========== 第二至四章角色 ==========
  { id: 'hu_zongnan', name: '胡宗南', role: '第34集团军总司令', age: '中年', origin: '浙江镇海', identity: '国民党', summary: '西北军政主官，五短身材、目光锐利。初见时在你的名字旁画了四个圈，此后逐步将你纳入核心圈。', clues: ['以“革命”考问部下', '重视名册与圈点', '对亲近者极重人情'] },
  { id: 'li_fanglan', name: '李芳兰', role: '服务团团长', age: '28 岁', origin: '湖南', identity: '国民党特务', summary: '湘雅医院护士出身，精明干练，暗中观察团员政治倾向，与国民党特务系统有往来。', clues: ['在火车上试探“有几个CP”', '与郭见恩相识', '擅长用闲谈套话'] },
  { id: 'yang_erying', name: '杨尔瑛', role: '服务团指导员', age: '—', origin: '—', identity: '国民党特务', summary: '胡宗南派来的指导员，俄语流利，负责甄别团员，随身带着一本比人头还厚的名册。', clues: ['名册记录极细', '说话带俄语腔', '擅长红白脸配合'] },
  { id: 'zhang_xixian', name: '张希贤', role: '军校中队长', age: '—', origin: '—', identity: '国民党', summary: '少校，黄埔8期，待你友善。姐姐来信被截时，他先把信压下来交给你。', clues: ['黄埔8期', '处事留有余地', '不主动害人'] },
  { id: 'chi_jishang', name: '池际尚', role: '清华同学·秘密党员', age: '青年', origin: '—', identity: '我方潜伏人员', summary: '服务团三人小组成员，单纯善良。胡宗南曾想安排她做军统特务。', clues: ['清华同学', '秘密党员', '遇事容易慌'] },
  { id: 'xu_huanguo', name: '许焕国', role: '服务团秘密党员', age: '青年', origin: '—', identity: '我方潜伏人员', summary: '三人小组成员，负责在服务团与组织之间传递消息。', clues: ['行动谨慎', '负责联络', '话不多'] },
  { id: 'wu_defeng', name: '吴德峰', role: '中共地下工作者', age: '中年', origin: '—', identity: '我方潜伏人员', summary: '化名“吴铁铮”，1940年恢复与你的组织联系，传达“保护胡宗南”的中央指示。', clues: ['化名吴铁铮', '三短一长敲门', '传达中央指示'] },
  { id: 'wang_shijian', name: '王石坚', role: '情报联络员', age: '—', origin: '—', identity: '我方潜伏人员', summary: '你的专职联络员，负责地下电台与情报传递，从西安一直跟到洛川。', clues: ['掌握地下电台', '以杂货铺为掩护', '只谈工作不多话'] },
  { id: 'liu_qingzeng', name: '刘庆曾', role: '第34集团军2科科长', age: '—', origin: '—', identity: '国民党特务', summary: '负责情报与清查，曾把匿名诬告信拿给你看，既是试探也是敲打。', clues: ['掌管2科', '说话带笑', '善于试探'] },
  { id: 'jiang_jieshi', name: '蒋介石', role: '国民政府军事委员会委员长', age: '—', origin: '浙江奉化', identity: '国民党', summary: '1942年视察西北并召开军事会议，提出“现在不发动反共战争”等要点。', clues: ['重视建军', '禁赌极严', '讲话一句一顿'] },
  { id: 'dong_biwu', name: '董必武', role: '八路军驻武汉办事处负责人', age: '52 岁', origin: '湖北黄安', identity: '我方代表', summary: '在汉口旧日租界 89 号单独见你，让池际尚、许焕国在楼下等。听完汇报，竖起三根手指交代“闲棋冷子”的三条纪律。', clues: ['先听汇报，不先表态', '把“不要急于找党”讲在最前', '临别只赠八个字'] },
  { id: 'tang_xiyuan', name: '唐西园', role: '胡宗南侍从副官', age: '青年', origin: '—', identity: '国民党', summary: '引路、传话、按名册点名都经他手。对你客气，客气里带着掂量——他记得谁被画了几个圈。', clues: ['传话不多一个字', '清楚谁被画了几个圈', '对胡宗南的作息了如指掌'] },
  { id: 'fu_tuanzhang', name: '副团长', role: '湖南青年战地服务团副团长', age: '—', origin: '湖南', identity: '平民', summary: '姓洪，跟团员一起搬军毯、分稻草，冻得直哈气。私下跟你认“半个同窗”，也提醒你别让杨尔瑛的册子写得太满。', clues: ['自称与清华有旧', '对杨尔瑛的名册有戒心', '肯替团员挡事'] },
]

// 身份鉴别案例：free=true 的前 3 个案例线索直接给出无需付费；free=false 的案例每条线索需羽毛解锁
export interface IdentityCase {
  id: string; name: string; title: string; free: boolean; price?: number
  answer: string; explanation: string
  clues: { id: string; label: string; content: string }[]
}

export const identityCases: IdentityCase[] = [
  // ========== 前 3 个：免费直出 ==========
  {
    id: 'zhang_shoutian', name: '张守田', title: '门卫身份档案', free: true,
    answer: '平民',
    explanation: '籍贯、经历、身体痕迹、言谈思想全部统一，无任何政治背景与特殊使命，是依靠体力工作维持家用的普通底层百姓。',
    clues: [
      { id: 'identity:zhang_shoutian:origin',  label: '籍贯与口音', content: '籍贯河北新城，日常全程使用地道的新城乡土口音，无外来方言或刻意改口音的矛盾。' },
      { id: 'identity:zhang_shoutian:work',    label: '履历与手部特征', content: '务农二十三年、入校当门卫三年，长期干体力活，双手布满厚茧，无枪械、密写等特殊痕迹。' },
      { id: 'identity:zhang_shoutian:conduct', label: '日常言行', content: '从不主动打探学生动向，不搜查书籍信件，只关心温饱生计，无监视、试探等异常行为。' },
    ],
  },
  {
    id: 'su_wenbin', name: '苏文彬', title: '便衣身份档案', free: true,
    answer: '我方潜伏人员',
    explanation: '主动打入国民党校园特务队伍收集情报。三处疑点虽有破绽，但均可依靠伪装身份编造说辞化解，无国民党特务那种多处无法解释的硬伤，且区别于毫无疑点的平民。',
    clues: [
      { id: 'identity:su_wenbin:origin',  label: '籍贯与口音疑点', content: '对外称自幼生长北平从没去过南方，但情绪慌乱时会不自觉冒出福建方言，说辞勉强。' },
      { id: 'identity:su_wenbin:hand',    label: '手部痕迹疑点', content: '对外登记只跟踪学生行踪无需配枪，但其虎口有长期握持短枪形成的厚茧，与宣传工作冲突。' },
      { id: 'identity:su_wenbin:conduct', label: '立场言论疑点', content: '在军官、校方面前积极搜查进步书刊、检举学生，完全贴合国民党管控要求。' },
    ],
  },
  {
    id: 'zhang_huiru', name: '张慧茹', title: '进步学生身份档案', free: true,
    answer: '国民党特务',
    explanation: '伪装成追求救国理想的广东进步学生，实际是安插在清华校内的国民党特务。三处核心信息互相冲突，伪装目的性极强，核心任务为监视、搜集进步学生情报。',
    clues: [
      { id: 'identity:zhang_huiru:origin', label: '籍贯口音矛盾', content: '自述籍贯广东韶关，激动时脱口而出地道北平口语，只能含糊搪塞年少在北平寄养，说辞生硬。' },
      { id: 'identity:zhang_huiru:hand',   label: '手部痕迹矛盾', content: '对外称只写读书笔记，正常学生只有握笔薄茧，但指尖残留专用密写印泥痕迹，无法合理辩解。' },
      { id: 'identity:zhang_huiru:conduct',label: '言行目的矛盾', content: '表面和进步学生交好、借阅红色书籍，私下记录学生交友与深夜外出名单，说辞无法掩盖反常举动。' },
    ],
  },
  // ========== 后 4 个：需羽毛解锁 ==========
  {
    id: 'li_wanqing', name: '李婉清', title: '在校学生身份档案', free: false, price: 2,
    answer: '平民',
    explanation: '履历、身体特征、言谈举止完全统一，不存在特务、地下潜伏人员的伪装破绽。只是专心读书、心思单纯的普通学生。',
    clues: [
      { id: 'identity:li_wanqing:origin',  label: '籍贯与口音', content: '籍贯苏州，日常说话一直是普通话夹带苏州软音，无刻意改口音或漏外地腔调。' },
      { id: 'identity:li_wanqing:hand',    label: '手部痕迹', content: '平日只读书写字，仅有笔尖磨出的薄茧，无枪械、密写、外勤劳作等特殊痕迹。' },
      { id: 'identity:li_wanqing:conduct', label: '言行表现', content: '只关心学业与家乡琐事，谈论时局仅抒发学生朴素忧国情绪，不私下盯人或记录他人行踪。' },
    ],
  },
  {
    id: 'wu_cuilian', name: '吴翠莲', title: '宿舍保洁身份档案', free: false, price: 2,
    answer: '国民党特务',
    explanation: '以宿舍保洁校工为掩护，利用自由进出宿舍的便利搜查进步书刊、截取书信、记录进步学生动向。三处核心破绽无法合理掩盖，与平民、我方潜伏人员有明显区分。',
    clues: [
      { id: 'identity:wu_cuilian:origin', label: '籍贯口音疑点', content: '对外称土生土长河北乡下妇女，情急时常不受控制冒出四川方言，远亲寄养的说辞逻辑生硬。' },
      { id: 'identity:wu_cuilian:hand',   label: '识字行为与口述矛盾', content: '反复对外说一字不识，可打扫时专门翻看学生书本、拆开丢弃信件、悄悄收好纸条留存，与自述严重冲突。' },
      { id: 'identity:wu_cuilian:conduct',label: '手部痕迹疑点', content: '本职仅扫地洗衣，本应只有做家务的薄茧，但指尖长期残留密写药水痕迹，保洁女工无合理接触理由。' },
    ],
  },
  {
    id: 'chen_xiuzhen', name: '陈秀珍', title: '逃难妇人身份档案', free: false, price: 2,
    answer: '我方潜伏人员',
    explanation: '真实身份为地下党潜伏交通员，利用妇女、孩童的弱势外表降低防备，借逃难掩护传递情报。三处疑点虽有破绽，但都能依靠逃难妇人的伪装临时圆场，没有国民党特务那种逻辑完全崩塌的硬漏洞。',
    clues: [
      { id: 'identity:chen_xiuzhen:origin', label: '籍贯口音矛盾', content: '自述土生土长河南周口人，放松警惕时会下意识说出江南口音，只能牵强说年少随亲戚暂住江南。' },
      { id: 'identity:chen_xiuzhen:hand',   label: '手部痕迹矛盾', content: '对外身份是普通农村妇女，手上仅有家务薄茧，但指尖留存密写药水印记，无合理缘由。' },
      { id: 'identity:chen_xiuzhen:conduct',label: '行为目的矛盾', content: '嘴上说只想安稳赶路躲避战乱，却频繁打探学生去向、军警盘查规则、南下交通路线，频率远超普通逃难百姓。' },
    ],
  },
  {
    id: 'gu_yongchang', name: '顾永昌', title: '杂货商人身份档案', free: false, price: 2,
    answer: '国民党特务',
    explanation: '以南北杂货商人为掩护身份，真实是国民党外勤特务，借经商流动便利在车站市井监视搜集爱国学生与地下活动线索。三处难以圆谎的核心漏洞，和无异常平民、仅有少量可解释疑点的我方潜伏人员有明显区分。',
    clues: [
      { id: 'identity:gu_yongchang:origin', label: '籍贯口音矛盾', content: '自述从小在安徽阜阳长大，情绪慌乱时会脱口说出江浙方言，说辞前后矛盾。' },
      { id: 'identity:gu_yongchang:hand',   label: '手部痕迹矛盾', content: '杂货商人日常只记账理货，应有笔尖薄茧，但其虎口有长期握持短枪的厚重硬茧，难以托词掩盖。' },
      { id: 'identity:gu_yongchang:conduct',label: '行为动机矛盾', content: '极少谈论商品价格货源，反而主动打听流亡学生去向、军警哨卡布防，打探情报目的性极强。' },
    ],
  },
]

export const quizBank: Quiz[] = [
  // 观影互动题 · 《永不消逝的电波》
  { id:'quiz_001', sourceType:'movie', type:'single', source:'永不消逝的电波', question:'电影中，李侠在最后时刻坚持发完情报，并敲出“同志们，永别了”。他冒死保护的密码本和电台，在现代法律中，最接近于需要严加保护的（ ）。', options:['个人隐私','国家秘密载体','商业专利','文物古董'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_002', sourceType:'movie', type:'judge', source:'永不消逝的电波', question:'李侠与何兰芬假扮夫妻以开展地下工作，他们的真实身份和任务连最亲近的邻居也不能告知。这正体现了《保密法》中“不该说的秘密不说”这一基本原则。', options:['正确','错误'], answer:[0], rewards:{feathers:5} },
  // 观影互动题 · 《野火春风斗古城》
  { id:'quiz_003', sourceType:'movie', type:'single', source:'野火春风斗古城', question:'剧中，杨晓冬的母亲为不拖累儿子、保护革命秘密而毅然坠楼牺牲。这位英雄母亲的壮举，深刻诠释了维护国家安全需要坚实的（ ）。', options:['军事保障','经济基础','人民防线','国际支持'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_004', sourceType:'movie', type:'judge', source:'野火春风斗古城', question:'银环在斗争中逐渐成长，并成功争取了关敬陶起义。这启示我们，在维护国家安全的斗争中，不仅要坚决打击危害国家安全的行为，也要善于争取和团结一切可以团结的力量。', options:['正确','错误'], answer:[0], rewards:{feathers:5} },
  // 观影互动题 · 《与魔鬼打交道的人》
  { id:'quiz_005', sourceType:'movie', type:'single', source:'与魔鬼打交道的人', question:'张公甫以“震丰银行”总经理的身份为掩护，为党组织筹措经费、输送物资。他所经营的商业活动和资金往来，都必须严格保密，因为这直接关系到党的（ ）安全。', options:['文化','经济','社会','资源'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_006', sourceType:'movie', type:'judge', source:'与魔鬼打交道的人', question:'敌人企图通过调查“震丰银行”的资金流向来破坏我地下经济网络。这类似当今一些势力通过金融调查、经济制裁等手段威胁我国经济安全，我们必须提高警惕，维护经济命脉安全。', options:['正确','错误'], answer:[0], rewards:{feathers:5} },
  // 观影互动题 · 《开枪为他送行》
  { id:'quiz_007', sourceType:'movie', type:'single', source:'开枪为他送行', question:'梅宇宽以“开枪送行”的独特方式，既消除了叛徒，又保住了与根据地联系的交通线。这种机智勇敢的行为，类似于今天公民为国家安全机关工作提供了至关重要的（ ）。', options:['资金赞助','协助','舆论支持','技术装备'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_008', sourceType:'movie', type:'judge', source:'开枪为他送行', question:'影片中，群众帮助梅宇宽识别和监视特务。这说明，发现危害国家安全活动的线索时及时报告，是每一位公民应尽的法律义务。', options:['正确','错误'], answer:[0], rewards:{feathers:5} },
  // 观影互动题 · 《诱捕之后》
  { id:'quiz_009', sourceType:'movie', type:'single', source:'诱捕之后', question:'公安人员利用敌特急于获取“胶东战区军事部署图”的心理，设计将其诱捕。如果在今天，我们能接触到此类真实的军事部署信息，正确的做法是（ ）。', options:['拍照发朋友圈炫耀','仔细研究并妥善保管','视为国家秘密，绝不触碰和泄露','私下与朋友讨论'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_010', sourceType:'movie', type:'judge', source:'诱捕之后', question:'特务“紫金山”以画家的身份潜伏，用暗语和密写传递情报。这提醒我们，在现实生活中，要警惕某些境外组织或个人以艺术、学术、慈善等名义为掩护，从事窃密、间谍等危害我国安全的活动。', options:['正确','错误'], answer:[0], rewards:{feathers:5} },
  // 观影互动题 · 《无名》
  { id:'quiz_011', sourceType:'movie', type:'single', source:'无名', question:'何主任在审讯时说出“我是一个软弱的人”，却以极致冷静完成艰巨任务。他身处敌营所展现的坚定信仰和绝对忠诚，是隐蔽战线工作者最重要的品质，这直接关系到国家的（ ）安全。', options:['国土','政治','生态','网络'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_012', sourceType:'movie', type:'judge', source:'无名', question:'影片中，一份看似普通的日本餐厅点心地图，可能隐藏着重要情报。这警示我们，国家秘密可能以各种载体和形式存在，必须时刻绷紧保密这根弦。', options:['正确','错误'], answer:[0], rewards:{feathers:5} },
  // 观影互动题 · 《惊蛰无声》
  { id:'quiz_013', sourceType:'movie', type:'single', source:'惊蛰无声', question:'影片展现了我方情报人员“无声”地潜伏、战斗在敌人心脏。在现实中，主要负责此类反间谍、保卫国家政治安全工作的专门机关是（ ）。', options:['公安机关','国家安全机关','军队保卫部门','人民检察院'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_014', sourceType:'movie', type:'judge', source:'惊蛰无声', question:'电影名“惊蛰无声”寓意着在看似平静的日常下，守护国家安全的斗争从未停歇。这正如总体国家安全观所强调的，维护国家安全需要统筹发展和安全，在推进各项事业的同时筑牢安全屏障。', options:['正确','错误'], answer:[0], rewards:{feathers:5} },
  // 国家安全知识
  { id:'quiz_015', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'每年（ ）为全民国家安全教育日。', options:['12月4日','4月15日','3月15日','11月1日'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_016', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'国家安全机关受理公民和组织举报电话为（ ）。', options:['12335','12339','12345','12399'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_017', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'国家安全危机事件发生后，履行国家安全危机管控职责的有关机关，应当按照规定准确、及时报告，并依法将有关国家安全危机事件发生、发展、管控处置及善后情况（ ）。', options:['通过媒体公布','统一向社会发布','及时向上级报告','向国家安全机关报告'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_018', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'根据《国家安全法》的规定，公民和组织拥有的权利不包括（ ）。', options:['起诉权','控告权','批评建议的权利','检举权'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_019', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'根据《国家安全法》的规定，国家反对一切形式的（ ）。', options:['恐怖主义、霸权主义','霸权主义、民族主义','恐怖主义、极端主义','民族主义、极端主义'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_020', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'根据《国家安全法》的规定，（ ）决定全国总动员或者局部动员。', options:['国务院','全国人民代表大会常务委员会','国家主席','全国人民代表大会'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_021', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'主管反间谍工作的机关是（ ）。', options:['国家安全机关','公安机关','国务院','中央政法委'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_022', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'国家安全机关的工作人员在依法执行紧急任务的情况下，经出示相应证件，可以（ ）公共交通工具，遇交通阻碍时，优先通行。', options:['免费乘坐','直接征用','优先乘坐','申请使用'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_023', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'国庆假期你带着女友去北京旅游，期间，发现有2名外国游客形迹可疑，多次徘徊在军事管理区附近拍照。根据《国家安全法》规定，下列行为正确的是：（ ）', options:['将发现的情况及时向有关机构报告；','告诉外国游客，他们的行为是不对的、违法的；','我是来旅游的，多一事不如少一事，不去理睬。'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_024', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'你的同学为了经济利益，给国外势力当间谍，在国内非法搜集机密信息，你发现了要怎么举报他呢？（ ）', options:['打12339','打119','打给他父母'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_025', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'保守国家秘密是每个公民应尽的义务，当发现有泄露国家秘密的行为时，我们应该（ ）。', options:['向国家安全机关或公安机关报告','将泄密的人抓住，痛打一顿','事不关己，高高挂起'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_026', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'假设你手上有一份国家秘密文件，涉及到国家安全，需要销毁，应当到（ ）。', options:['国有造纸厂','保密工作部门指定的地点','废品收购站'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_027', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'下列行为中，属于危害国家安全行为的有（ ）。', options:['群众的正常上访','揭露政府的过错，以非暴力言行要求政策的改变','利用互联网，传播对社会和国家的负面言论，煽动群众颠覆政权'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_028', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'如果你发现了某人有危害国家安全的行为，应当及时向国家安全机关报告。这是我国的（ ）规定的。', options:['宪法','刑法','国家安全法'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_029', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'下列哪一项行为不是我国刑法规定的间谍行为？（ ）', options:['大学生A接受间谍组织及其代理人任务','男子B扰乱社会公共秩序','男子C为敌人指示轰击目标'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_030', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'制定《网络安全法》，是为了保障网络安全，维护网络空间主权和国家安全、（ ），保护公民、法人和其他组织的合法权益，促进经济社会信息化健康发展。', options:['国有企事业单位利益','社会公共利益','私人企业利益'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_031', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'在我们国家，哪个部门负责统筹协调网络安全工作和相关监督管理工作？（ ）', options:['公安部门','网信部门','通讯管理部门'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_032', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'阿里公司提供的所有网络产品、服务，例如淘宝天猫、支付宝等，应当符合相关（ ）的强制性要求。', options:['国家标准','行业标准','企业标准'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_033', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'在我们日常浏览的网站，如新浪、淘宝等，根据规定，这些网络运营者应当及时处置系统漏洞、网络攻击等安全风险，还应当制定（ ），以预防发生危害网络安全的事件。', options:['网络安全事件应急预案','网络安全事件补救措施','网站安全规章制度'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_034', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'某网站网吸纳会员时要求交纳相应会费，交纳后网站就会给购买者一个会员编号和一个会员“昵称”，该购买者就正式成为网站会员。成为会员后，就可自由发展下线，收取提成，形成五五复制的上下级关系。这种行为属于（ ）。', options:['网络传销','网络钓鱼','网络诈骗'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_035', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'假如发生严重的网络犯罪活动时，百度、网易等网站，应当为（ ）依法维护国家安全和侦查犯罪的活动提供技术支持和协助。', options:['公安机关、国家安全机关','网信部门、公安机关','工信部门、国家安全机关'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_036', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'党的十八大以来，为适应新形势，新的《中华人民共和国国家安全法》经全国人大常委会审议通过后，（ ）起正式施行。', options:['2015年7月1日','2000年1月1日','1993年2月22日'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_037', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'作为一名普通人，如何保家卫国？（ ）', options:['保家卫国是军人的事，与我无关。','履行维护国家安全的责任和义务。','发现外国间谍进行非法拍照时，不举报。'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_038', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'一个被忽略的日子，《国家安全法》规定：每年的（ ）为全民国家安全教育日。', options:['3月15日','4月15日','10月1日'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_039', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'市民张大妈、张大妈所在的街道办、张大妈参加的广场舞社团、张大妈儿子所在的公司，都有维护（ ）的责任和义务。', options:['文化安全','国家安全','经济安全'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_040', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'根据《国家安全法》的规定，（ ）依法搜集涉及国家安全的情报信息。', options:['公安机关、军队保卫部门','国家安全机关、军队保卫部门','国家安全机关、公安机关'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_041', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'不管是你还是你的公司，违反国家安全法和有关法律，（ ）或者从事危害国家安全活动时，将被依法追究法律责任。', options:['玩忽职守','不作为','不履行维护国家安全义务'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_042', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'小黄是一名公务员，根据《国家安全法》规定，小黄所在的单位应当对其（ ）。', options:['进行职业道德教育','进行维护国家安全教育','进行政治思想教育'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_043', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'在一次打击间谍犯罪，维护国家安全的案件中，你和你的公司财产遭受损失，按照有关规定，有关部门会对你们给予（ ）。', options:['补助','补偿','奖励'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_044', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'国家对在维护国家安全工作中作出突出贡献的（ ）给予表彰和奖励。', options:['组织','个人和组织','个人'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_045', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'国家安全是安邦定国的重要基石，（ ）是全国各族人民根本利益所在。', options:['加快经济发展','维护国家统一','促进国际合作','维护国家安全'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_046', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'党的十九大报告指出，加强（ ），增强全党全国人民国家安全意识，推动全社会形成维护国家安全的强大合力。', options:['国家安全教育','舆论宣传','法制教育','司法打击'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_047', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'党的十九届五中全会通过的《中共中央关于制定国民经济和社会发展第十四个五年规划和二O三五年远景目标的建议》指出，把（ ）贯穿国家发展各领域和全过程，筑牢国家安全屏障。', options:['健康发展','和平发展','快速发展','安全发展'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_048', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'《党章》总纲部分指出，依法坚决打击各种（ ）、危害社会稳定和经济发展的犯罪活动和犯罪分子，保持社会长期稳定。', options:['危害国家安全和利益','危害公共安全','危害社会治安','危害人民安全'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_049', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'党的十九大把坚持总体国家安全观列为新时代坚持和发展中国特色社会主义的（ ）。', options:['基本方略','重要经验','重要举措','核心要求'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_050', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'面对新形势新挑战，要发扬（ ）精神，既要敢于斗争，又要善于斗争。', options:['斗争','创新','创业','革命'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_051', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'在防控新冠肺炎疫情中，纳入国家安全体系的是（ ）。', options:['应急体系安全','卫生安全','城市安全','生物安全'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_052', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'《国家安全法》属于（ ）。', options:['宪法及宪法相关法','国家安全刑事法','国家安全行政法','其他国家安全相关法'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_053', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'《保密法》属于（ ）。', options:['宪法及宪法相关法','国家安全刑事法','国家安全行政法','其他国家安全相关法'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_054', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'间谍罪最高可处（ ）。', options:['死刑','无期徒刑','十年以上有期徒刑','死缓'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_055', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'犯间谍罪，情节较轻的，处（ ）。', options:['三年以下有期徒刑','三年以上十年以下有期徒刑','十年以上有期徒刑','拘役'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_056', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'危害国家安全犯罪、恐怖活动犯罪、黑社会性质的组织犯罪的犯罪分子，在刑罚执行完毕或者赦免以后，在（ ）再犯上述任一类罪的，都以累犯论处。', options:['五年内','七年内','十年内','任何时候'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_057', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'国家安全工作应当坚持总体国家安全观，以（ ）为宗旨。', options:['人民安全','政治安全','经济安全','社会安全'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_058', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'党的十九大报告指出，统筹（ ），增强忧患意识，做到居安思危，是我党治国理政的一个重大原则。', options:['境内和境外','改革和稳定','中央和地方','发展和安全'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_059', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'党的十九届四中全会审议通过的《中共中央关于坚持和完善中国特色社会主义制度、推进国家治理体系和治理能力现代化若干重大问题的决定》指出，坚持总体国家安全观，统筹发展和安全，坚持（ ）有机统一。', options:['经济安全、政治安全、社会安全','人民安全、政治安全、国家利益至上','国家主权、安全、发展利益','人民安全、政权安全、发展利益至上'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_060', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'2014年4月15日，习近平总书记在（ ）会议上第一次提出总体国家安全观概念，强调走中国特色国家安全道路。', options:['十八届三中全会','十八大','中央国家安全委员会第一次会议','十八届中央政治局第十四次集体学习'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_061', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'下列选项中不属于总体国家安全观核心要义中五对关系的是（ ）。', options:['既重视发展问题，又重视安全问题','既重视传统安全，又重视非传统安全','既重视自身安全，又重视共同安全','既重视军事安全，又重视社会安全'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_062', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'贯穿总体国家安全观思想方法不包括下列哪种思维方式（ ）。', options:['系统思维','底线思维','创新思维','问题思维'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_063', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'被称为我国首份指导国家安全工作的纲领性文件是（ ）。', options:['《十二届全国人大常委会立法规划》','《国家安全法》','《习近平总书记在中央国家安全委员会第一次会议讲话》','《国家安全战略纲要》'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_064', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'党的十九大报告明确提出，“坚持（ ）道路，推动构建人类命运共同体”。', options:['中国特色社会主义','独立自主','对外开放','和平发展'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_065', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'为科学精准打赢新冠肺炎疫情防控阻击战，习近平总书记指出要针对疫情中暴露出的短板和不足，抓紧补短板、堵漏洞、强弱项，完善重大疫情防控机制体制，健全管理体系。下列针对健全管理体系说法正确的是（ ）。', options:['健全国家公共卫生应急管理体系','健全国家传染病防控管理体系','健全国家医疗产业管理体系','健全国家应急反应管理体系'], answer:[0], rewards:{feathers:5} },
  { id:'quiz_066', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'针对2020年初的疫情，习近平总书记指出要强化公共卫生法治保障，全面加强公共卫生领域相关法律法规建设。下列选项中属于需要尽快推动出台的法律是（ ）。', options:['野生动物保护法','生物安全法','传染病防治法','食品健康法'], answer:[1], rewards:{feathers:5} },
  { id:'quiz_067', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'在防控新冠肺炎疫情中，新纳入国家安全体系的是（ ）。', options:['应急体系安全','卫生安全','城市安全','生物安全'], answer:[3], rewards:{feathers:5} },
  { id:'quiz_068', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'《中国共产党政法工作条例》规定，（ ）应当以贯彻党中央精神为前提，对统筹本地区政法工作中事关维护国家安全特别是以政权安全、制度安全为核心的政治安全重要事项，落实领导责任：', options:['当地党委政法委','当地国家安全机关','县级以上地方党委','县级以上人民政府'], answer:[2], rewards:{feathers:5} },
  { id:'quiz_069', sourceType:'knowledge', type:'single', source:'国家安全知识', question:'2020年2月14日，习近平总书记主持召开中央全面深化改革委员会第十二次会议并发表重要讲话，强调要把（ ）纳入国家安全体系。', options:['海洋安全','太空安全','国防安全','生物安全'], answer:[3], rewards:{feathers:5} },
  // 多项选择题 · 国家安全知识
  { id:'quiz_070', sourceType:'knowledge', type:'multi', source:'国家安全知识', question:'党的十九大报告指出，坚持总体国家安全观，要统筹（ ）。', options:['外部安全和内部安全','国土安全和国民安全','传统安全和非传统安全','自身安全和共同安全'], answer:[0,1,2,3], rewards:{feathers:8} },
  { id:'quiz_071', sourceType:'knowledge', type:'multi', source:'国家安全知识', question:'党的十九大报告指出，有效维护国家安全，要严密防范和坚持打击各种（ ）。', options:['渗透颠覆破坏活动','暴力恐怖活动','黑恶势力活动','民族分裂活动、宗教极端活动'], answer:[0,1,3], rewards:{feathers:8} },
  { id:'quiz_072', sourceType:'knowledge', type:'multi', source:'国家安全知识', question:'党的十九届四中全会审议通过的《中共中央关于坚持和完善中国特色社会主义制度、推进国家治理体系和治理能力现代化若干重大问题的决定》指出，要建立健全国家安全（ ）机制。', options:['风险研判','防控协同','防范化解','主体责任'], answer:[0,1,2], rewards:{feathers:8} },
  { id:'quiz_073', sourceType:'knowledge', type:'multi', source:'国家安全知识', question:'党的十九届四中全会审议通过的《中共中央关于坚持和完善中国特色社会主义制度、推进国家治理体系和治理能力现代化若干重大问题的决定》指出，要提高防范抵御国家安全风险能力，高度警惕、坚决防范和严厉打击敌对势力（ ）活动。', options:['渗透','破坏','颠覆','分裂'], answer:[0,1,2,3], rewards:{feathers:8} },
  { id:'quiz_074', sourceType:'knowledge', type:'multi', source:'国家安全知识', question:'党的十九届四中全会审议通过的《中共中央关于坚持和完善中国特色社会主义制度、推进国家治理体系和治理能力现代化若干重大问题的决定》指出，严格依照宪法和基本法对香港特别行政区、澳门特别行政区实行管治，坚定维护国家主权、安全、发展利益，绝不容忍（ ）。', options:['任何挑战“一国两制”底线的行为','任何损害港、澳利益的行为','任何分裂国家的行为','任何破坏法治的行为'], answer:[0,2], rewards:{feathers:8} },
  { id:'quiz_075', sourceType:'knowledge', type:'multi', source:'国家安全知识', question:'《中国共产党重大事项请示报告条例》规定，（ ）等党中央领导和决策的重大事项，必须向党中央请示报告。', options:['国家安全','港澳台侨','外交','国防、军队'], answer:[0,1,2,3], rewards:{feathers:8} },
  { id:'quiz_076', sourceType:'knowledge', type:'multi', source:'国家安全知识', question:'2020年2月14日，习近平总书记主持召开中央全面深化改革委员会第十二次会议并发表重要讲话，强调要从（ ）的高度，把生物安全纳入国家安全体系。', options:['促进科技创新','保护人民健康','保障国家安全','维护国家长治久安'], answer:[1,2,3], rewards:{feathers:8} },
]

export const morseChallenges: MorseChallenge[] = [
  { id:'morse_sos', level:'初级', text:'SOS', answer:'... --- ...', seconds:15, reward:8 },
  { id:'morse_hq', level:'初级', text:'HQ', answer:'.... --.-', seconds:15, reward:8 },
  { id:'morse_ck', level:'初级', text:'CK', answer:'-.-. -.-', seconds:15, reward:8 },
  { id:'morse_v', level:'初级', text:'V', answer:'...-', seconds:15, reward:8 },
  { id:'morse_rt', level:'中级', text:'RT', answer:'.-. -', seconds:20, reward:12 },
  { id:'morse_x', level:'中级', text:'X', answer:'-..-', seconds:20, reward:12 },
  { id:'morse_kc', level:'中级', text:'KC', answer:'-.- -.-.', seconds:20, reward:12 },
  { id:'morse_73', level:'中级', text:'73', answer:'--... ...--', seconds:20, reward:12 },
  { id:'morse_wait', level:'高级', text:'WAIT', answer:'.-- .- .. -', seconds:30, reward:20 },
  { id:'morse_copy', level:'高级', text:'COPY', answer:'-.-. --- .--. -.--', seconds:30, reward:20 },
  { id:'morse_sh', level:'高级', text:'SH', answer:'... ....', seconds:30, reward:20 },
  { id:'morse_abort', level:'高级', text:'ABORT', answer:'.- -... --- .-. -', seconds:30, reward:30 },
]