/* Termin 人生 (Allo Land game): all game content.
   Stats: m = 存款 (€), d = 德语, h = 心态, n = 人脉 (0-100).
   Tips are real rules, checked against official or well-sourced pages in Dec 2026.
   Keep humour self-deprecating: never at the expense of Germans, women or any group. */
var GAME = {};
/* The game's name lives here only. titleA is highlighted in gold on the start screen. */
GAME.title = "来都来了，德国";
GAME.titleA = "来都来了";
GAME.titleB = "，德国";

GAME.roles = [
  { id: "stu", name: "留学生", icon: "🎓", line: "带着两个大箱子和一张录取通知书落地。",
    m: 3000, d: 30, h: 70, n: 20, b: 85 },
  { id: "dev", name: "码农", icon: "💻", line: "拿着蓝卡合同落地，公司用英语，生活全靠德语。",
    m: 4000, d: 10, h: 65, n: 15, b: 75 },
  { id: "fam", name: "陪读家属", icon: "🧳", line: "另一半拿到了德国的工作，你辞职一起来了。这一年，你也想找回自己的节奏。",
    m: 2500, d: 15, h: 60, n: 10, b: 80 },
  { id: "kid", name: "带娃家庭", icon: "🧸", line: "一家三口落地，孩子两岁。大人倒时差，孩子不倒。",
    m: 5000, d: 15, h: 60, n: 10, b: 72 }
];

/* Starting perks: you draw two. Some help, some are just funny. */
GAME.perks = [
  { id: "laoganma", name: "老干妈 ×6", text: "第一次心态大跌时，挖一勺就好一半", good: true },
  { id: "cooker", name: "随身电饭煲", text: "每月心态 +2，米饭是乡愁的解药", good: true },
  { id: "classmate", name: "大学同学在德国", text: "开局人脉 +20", good: true },
  { id: "b1", name: "B1 证书", text: "开局德语 +25", good: true },
  { id: "fund", name: "应急基金", text: "开局存款 +2000 €", good: true },
  { id: "social", name: "社牛体质", text: "人脉增加 ×1.5", good: true },
  { id: "zen", name: "佛系心态", text: "心态下降减半", good: true },
  { id: "late", name: "早起困难户", text: "抢 Termin 时手慢半拍", good: false },
  { id: "lost", name: "方向感为零", text: "坐火车的事件更容易出状况", good: false },
  { id: "shy", name: "开口就紧张", text: "德语增长 ×0.7，但每次开口都算赢", good: false }
];

/* Events. when: [first month, last month]; who: roles or null; need/not: flags.
   choice fx: stat changes; set: flags to set; mini: mini-game that decides the outcome. */
GAME.events = [
  { id: "anmeldung", when: [1, 1], force: true, title: "抢 Anmeldung",
    text: "落地第三天。Bürgeramt 的在线预约页面，未来六周一片灰色。没有登记，就没有税号，开户也卡住。",
    choices: [
      { t: "明早 7 点准时刷新", mini: "termin", win: { fx: { h: 10 }, set: ["anm"], r: "抢到了！你对着屏幕握拳，像抢到了演唱会门票。" },
        lose: { fx: { h: -12 }, set: ["anm"], r: "手慢了。第三天才抢到一个下个月的号，先凑合。" } },
      { t: "去城另一头的 Bürgeramt 现场排队", fx: { h: -6, d: 3 }, set: ["anm"], r: "排了三小时，还真轮到你了。顺便学会了「Wartenummer」。" },
      { t: "先不管了，过阵子再说", fx: { h: 4 }, set: ["noanm"], r: "眼不见心不烦。但有些麻烦会自己找上门。" }
    ],
    tip: { k: "Anmeldung", t: "搬进新家后 14 天内要去登记住址（Anmeldung），带护照和房东签的入住证明（Wohnungsgeberbestätigung）。号难约的话，很多人会在早上刷新，捡别人取消的号。" } },

  { id: "steuerid", when: [2, 4], need: ["anm"], title: "一封很像广告的信",
    text: "信箱里有封 Bundeszentralamt für Steuern 的信，薄薄一张纸。你差点当广告扔了。",
    choices: [
      { t: "拍照存档，原件收好", fx: { h: 3 }, set: ["sid"], r: "后来开户、入职、报税，每次都要它。你很庆幸。" },
      { t: "顺手丢进蓝色纸桶", fx: { h: -8, m: -50 }, set: ["sid"], r: "三周后 HR 问你要税号。你翻遍纸桶也没找回来，只好重新申请。" }
    ],
    tip: { k: "Steuer-ID", t: "登记住址几周后，会收到一封写着税号（Steuer-ID）的信。这个号终身不变，入职和报税都要用，原件收好。" } },

  { id: "noanmcatch", when: [3, 6], need: ["noanm"], title: "工资条少了一大截",
    text: "因为一直没登记，你没有税号。HR 说只能先按最高税率扣税。",
    choices: [
      { t: "马上去约 Anmeldung", fx: { m: -400, h: -6 }, set: ["anm"], r: "多扣的钱以后报税能退一部分，但这个月是真的肉疼。" },
      { t: "再拖拖", fx: { m: -700, h: -10 }, r: "又一个月按最高税率扣税。你开始认真看 Bürgeramt 的网站了。" }
    ],
    tip: { k: "没有税号", t: "老板拿不到你的税号时，通常只能按 Steuerklasse VI 扣税，扣得最多。尽早登记，税号来了交给 HR。" } },

  { id: "flat", when: [1, 3], title: "找房，第 37 封邮件",
    text: "终于有房东回你了：请提供 Schufa、三个月工资单和一封自我介绍。你才来两周。",
    choices: [
      { t: "认真写自我介绍，附上工作合同或录取信", fx: { d: 4, n: 5 }, set: ["flat"], chance: 0.6,
        r: "房东说你的信是他今年读过最真诚的一封。你拿到房了！", fail: { fx: { h: -8 }, r: "石沉大海。但你的德语自我介绍越写越顺了。" } },
      { t: "先找个 WG 合租过渡", fx: { m: -200, n: 8 }, set: ["wg"], r: "三个室友，一个冰箱，一张打扫值日表。你多了几个朋友。" },
      { t: "对方说先转 500 欧「保留费」就给你钥匙", fx: { m: -500, h: -15 }, r: "钱转出去，人就消失了。看房的照片原来是网上扒的。" }
    ],
    tip: { k: "找房", t: "Schufa 信用记录可以按 DSGVO 第 15 条免费要一份（Datenkopie）。押金法律上最多三个月冷租。没看房就让你转钱的，多半是骗局。" } },

  { id: "sunday", when: [1, 4], title: "周日下午的冰箱",
    text: "周日下午，冰箱只剩一瓶酱油。你推门出去，超市的门是锁的。",
    choices: [
      { t: "坐车去火车站里的超市", fx: { m: -15, h: 4 }, r: "人山人海，大家都是来救急的。你买到了鸡蛋和面包。" },
      { t: "去朋友家蹭饭", fx: { n: 6, h: 6 }, r: "朋友做了一锅西红柿炒蛋。你决定下周六去超市囤货。" },
      { t: "吃最后一包泡面", fx: { h: -5, b: -2 }, r: "泡面还是那个味道，周日还是这么安静。" }
    ],
    tip: { k: "周日关门", t: "德国大多数商店周日和法定假日关门，火车站和机场里的店通常开。节假日前一天记得囤货。" } },

  { id: "pfand", when: [2, 10], title: "阳台上的空瓶山",
    text: "阳台上攒了三十多个空瓶和易拉罐，室友（或你家孩子）问这是不是行为艺术。",
    choices: [
      { t: "拿去超市的退瓶机", fx: { m: 8, h: 5 }, set: ["pfandpro"], r: "机器吐出一张小票：8 欧多。你感觉像中了个小奖。" },
      { t: "全扔进黄色垃圾桶", fx: { h: -2 }, r: "瓶子没了，押金也没了。" }
    ],
    tip: { k: "Pfand 押金", t: "带 Pfand 标志的一次性塑料瓶和易拉罐押金 25 分，超市里的退瓶机就能退，换成小票去收银台抵钱。" } },

  { id: "trash", when: [2, 8], title: "楼道里的纸条",
    text: "楼道里贴了张纸条：「请正确分类垃圾！」没点名，但你总觉得在说你。来，分一次给大家看看。",
    choices: [
      { t: "接受挑战", mini: "trash", win: { fx: { h: 8, n: 5 }, set: ["trashpro"], r: "全对。楼下的邻居路过，冲你点了点头。" },
        lose: { fx: { h: -6 }, r: "错了几个。你默默把 Abfallkalender 贴到了冰箱上。" } },
      { t: "装没看见", fx: { h: -3, n: -4 }, r: "第二天纸条旁边多了一张，字更大了。" }
    ],
    tip: { k: "垃圾分类", t: "黄桶放包装，蓝桶放纸，棕桶放厨余，玻璃按白、绿、棕投进回收箱，旧电池拿回超市。各城市细则不同，以你们市的 Abfallkalender 为准。" } },

  { id: "rundfunk", when: [2, 6], title: "我家没电视啊",
    text: "一封 ARD ZDF Deutschlandradio Beitragsservice 的信，要你交广播费。你家连电视都没有。",
    choices: [
      { t: "上网登记，乖乖交", fx: { m: -55, h: 2 }, r: "一个季度 55 欧，交完心里踏实了。" },
      { t: "问室友是不是已经有人交了", fx: { n: 3 }, need: ["wg"], r: "室友早交了。你把他的缴费号报上去，一分钱不用多付。" },
      { t: "不理它", fx: { h: 2 }, set: ["gez"], r: "信放进了抽屉。抽屉不会替你交钱。" }
    ],
    tip: { k: "广播费", t: "广播费（Rundfunkbeitrag）按住处收，不看有没有电视，2026 年每户每月 18.36 欧。合租一户只交一份。拿 BAföG 等情况可以申请免除。" } },

  { id: "gezmahn", when: [5, 12], need: ["gez"], title: "抽屉里的信又来了",
    text: "这次信封上印着「Festsetzungsbescheid」，金额还多了一笔滞纳费。",
    choices: [
      { t: "认了，补交", fx: { m: -130, h: -5 }, r: "补交了，外加 8 欧滞纳费。教训有点贵。" },
      { t: "继续不理", fx: { m: -250, h: -15 }, r: "最后催到了执行程序。早知道当初就交了。" }
    ],
    tip: { k: "广播费催缴", t: "广播费不交会先收到催缴，再是正式的收费决定，再不理会进入强制执行。拖下去只会更贵。" } },

  { id: "letter", when: [3, 11], title: "看不懂的官方信",
    text: "一封盖着蓝色印章的信，三页德语，长句子一个套一个。最重要的那个词在哪？",
    choices: [
      { t: "认真读一遍", mini: "letter", win: { fx: { d: 8, h: 5 }, r: "找到了：期限还有两周。你按时回了信，一切顺利。" },
        lose: { fx: { h: -10, m: -80 }, r: "你错过了期限，只好多跑一趟，还交了一笔手续费。" } },
      { t: "拍照发到老乡群里问", fx: { n: 6, h: 2 }, r: "三分钟后群里就有人翻译好了，还附上了回信模板。" }
    ],
    tip: { k: "官方信件", t: "正式决定（Bescheid）末尾的 Rechtsbehelfsbelehrung 会写怎么申诉、期限多久，通常是一个月。看不懂就早点问人，别放着。" } },

  { id: "train", when: [1, 12], title: "ICE 晚点了",
    text: "你坐 ICE 去另一个城市办事。广播说：晚点 95 分钟，另外，换站台。",
    choices: [
      { t: "到了就在 DB Navigator 里申请退款", fx: { m: 20, d: 2 }, set: ["bahn"], r: "退了 25% 的票钱。等车的时候还听懂了一半广播。" },
      { t: "叹口气，算了", fx: { h: -6 }, set: ["bahn"], r: "你在站台上站了一个半小时，学会了「Verspätung」怎么念。" },
      { t: "趁机在车站吃个 Brezel", fx: { h: 5, m: -4 }, set: ["bahn"], r: "晚点是德铁的事，Brezel 是你的事。" }
    ],
    tip: { k: "火车晚点", t: "长途火车晚到 60 分钟以上可以退 25% 票价，120 分钟以上退 50%，在 DB Navigator 里就能申请。" } },

  { id: "train2", when: [4, 12], need: ["bahn"], title: "又是德铁",
    text: "这次是信号故障，车停在两个村子中间。旁边的老奶奶请你吃了一块蛋糕。",
    choices: [
      { t: "接过蛋糕，和她聊天", fx: { d: 6, n: 6, h: 6 }, set: ["bahn2"], r: "老奶奶讲了四十分钟她孙子的事。你听懂了七成，德语进步神速。" },
      { t: "戴上耳机补觉", fx: { h: 3 }, set: ["bahn2"], r: "醒来车还没动。你已经不生气了，这大概就是成长。" }
    ] },

  { id: "abh", when: [6, 11], who: ["stu", "dev", "fam", "kid"], title: "居留快到期了",
    text: "居留卡还有六周到期，外管局的邮箱自动回复：「我们会尽快处理」。上次有人说等了四个月。",
    choices: [
      { t: "马上在线提交延期申请，截图留证", fx: { h: 6 }, set: ["visaok"], r: "收到了 Fiktionsbescheinigung。纸很薄，但你心里稳了。" },
      { t: "每天打电话", fx: { h: -10, d: 4 }, set: ["visaok"], r: "打了 23 次终于接通。你学会了用德语说「我还在等」。" },
      { t: "等他们来通知", fx: { h: -18 }, r: "卡到期了，信还没来。你连着一个星期睡不好。" }
    ],
    tip: { k: "居留延期", t: "居留到期前提交延期申请，一般会拿到 Fiktionsbescheinigung，审批期间证明你合法居留。关键是到期前提交，并留好提交记录。" } },

  { id: "mold", when: [10, 12], title: "墙角的小黑点",
    text: "十一月，卧室墙角冒出一小块黑点。外面 3 度，你一点也不想开窗。",
    choices: [
      { t: "每天几次大开窗，每次几分钟", fx: { h: 3, d: 2 }, r: "黑点没再长大。你学会了一个新词：Stoßlüften。" },
      { t: "窗户关紧保暖", fx: { h: -8, m: -60, b: -8 }, r: "黑点变成了一大片。买除霉剂又花了一笔。" },
      { t: "写邮件告诉房东", fx: { d: 4, n: 2 }, r: "房东派人来看，说要多通风，墙也顺便处理了。" }
    ],
    tip: { k: "防霉", t: "冬天要「短时大开窗」（Stoßlüften），一天几次，每次几分钟，比一直开条缝更防霉。发现霉斑要及时书面告诉房东。" } },

  { id: "doctor", when: [1, 12], title: "半夜发烧",
    text: "周六晚上，你烧到 38.9 度，头疼，但还能走路。",
    choices: [
      { t: "直奔医院急诊", fx: { h: -10, b: -2 }, r: "等了五个小时。护士很温柔地告诉你，这种情况下次可以打 116117。" },
      { t: "打 116117 找值班医生", fx: { h: 4, d: 3, b: 4 }, set: ["doc"], r: "值班医生告诉你去哪个诊所，一小时就看完了。" },
      { t: "喝热水，睡一觉", fx: { h: -4, b: -4 }, r: "第二天退烧了。但你还是存下了家庭医生的电话。" }
    ],
    tip: { k: "看病", t: "不急的病先看家庭医生（Hausarzt）。晚上和周末找值班医生打 116 117。有生命危险打 112。" } },

  { id: "sick", when: [2, 12], who: ["dev"], title: "请病假",
    text: "你病倒了，医生开了病假。你在想：病假条要寄给公司吗？",
    choices: [
      { t: "当天就跟老板说自己病了", fx: { h: 4, n: 3 }, r: "老板回：好好休息。医生那边会把病假电子传给保险。" },
      { t: "等病好了再说", fx: { h: -8, n: -6, b: -2 }, r: "老板一整天找不到你，有点担心，也有点不高兴。" }
    ],
    tip: { k: "病假", t: "公立保险的病假证明现在由医生电子传送（eAU），不用自己寄。但你还是要当天告诉老板你病了、大概要休多久。" } },

  { id: "kurs", when: [1, 6], title: "要不要学德语",
    text: "公司说英语就行，超市说英语也行。但楼下邻居、外管局和房东，只说德语。",
    choices: [
      { t: "报一个晚上的德语班", fx: { d: 14, m: -150, h: -3 }, set: ["kurs"], r: "每周两个晚上，累，但第一次听懂了邻居的玩笑。" },
      { t: "每天用 App 学 15 分钟", fx: { d: 6 }, r: "连续打卡 40 天，App 里的那只鸟为你骄傲。" },
      { t: "先靠英语活着", fx: { h: 3 }, r: "暂时活得挺好。直到收到下一封德语信。" }
    ],
    tip: { k: "学德语", t: "很多新移民有资格上联邦资助的融合课（Integrationskurs），自付很少，有些情况可以免费。资格可以问外管局或 BAMF 的课程机构。" } },

  { id: "quiet", when: [1, 12], title: "晚上十点半的洗衣机",
    text: "晚上十点半，你的洗衣机开始甩干。楼下传来几声敲暖气管的声音。",
    choices: [
      { t: "马上停掉，第二天写张道歉卡", fx: { n: 6, d: 3 }, r: "第二天邻居回了张卡片，还画了个笑脸。" },
      { t: "就剩五分钟了，甩完吧", fx: { n: -6, h: -3 }, r: "第二天电梯里碰到，气氛有点尴尬。" }
    ],
    tip: { k: "安静时间", t: "很多楼的 Hausordnung 规定晚上（常见 22 点后）和周日要保持安静。具体看你们楼贴出来的规定。" } },

  { id: "festival", when: [1, 2], title: "春节到了",
    text: "国内在过年，你这边是普通的周三。朋友圈全是年夜饭。",
    choices: [
      { t: "包饺子，叫上同事和邻居", fx: { n: 12, h: 8, m: -40 }, set: ["dumpling"], r: "同事第一次包饺子，包出了一盘「艺术品」。大家都很开心。" },
      { t: "下班视频回家", fx: { h: 6 }, r: "家里一桌人轮流对着镜头说话。你笑着笑着有点想哭。" },
      { t: "加班，假装没这回事", fx: { h: -8, m: 50, b: -3 }, r: "办公室很安静。你提早给自己订了明年的回国机票。" }
    ] },

  { id: "midautumn", when: [9, 10], title: "中秋，月饼 4.99 欧一个",
    text: "亚超的月饼摆出来了，一个 4.99 欧。你站在货架前算了半天汇率。",
    choices: [
      { t: "买一盒，跟朋友分", fx: { m: -25, n: 6, h: 6 }, r: "五仁的没人要，最后都进了你的肚子。" },
      { t: "自己烤", fx: { h: 4, d: 2 }, r: "第一次烤月饼。形状很抽象，味道很家乡。" }
    ] },

  { id: "wine", when: [2, 12], title: "白沙发上的红酒",
    text: "在朋友家聚会，你一挥手，一杯红酒泼在了人家的白沙发上。",
    choices: [
      { t: "报私人责任险", fx: { m: -10, h: 2 }, need: ["haft"], r: "保险公司处理了。你决定这份保险值每一分钱。" },
      { t: "自己掏钱赔清洗费", fx: { m: -300, h: -6 }, r: "清洗花了 300 欧。朋友说没关系，你觉得有关系。" },
      { t: "当场学会了「Es tut mir leid」", fx: { d: 4, m: -300 }, r: "道歉很真诚，钱也还是要赔的。" }
    ],
    tip: { k: "责任险", t: "私人责任险（Haftpflichtversicherung）不是强制的，但一年只要几十欧，弄坏别人东西时管用，在德国很常见。" } },

  { id: "insure", when: [1, 5], title: "保险推销电话",
    text: "一个老乡群里的「保险顾问」加你，一口气推荐了七种保险。",
    choices: [
      { t: "只买必须的，加一份私人责任险", fx: { m: -60, h: 3 }, set: ["haft"], r: "你认真比了价，只买了自己真用得上的。" },
      { t: "全买了，图个安心", fx: { m: -600, h: -4 }, set: ["haft"], r: "安心是安心了，每月账单有点吓人。" },
      { t: "都不买", fx: {}, r: "省钱了。希望这一年平平安安。" }
    ],
    tip: { k: "买保险", t: "医保是必须的。私人责任险不强制但常见。其他保险先想清楚自己需不需要，签之前看清合同期和解约期。" } },

  { id: "bank", when: [1, 3], need: ["anm"], title: "开个银行账户",
    text: "工资要打卡，房租要转账。第一家银行说你的材料不够。",
    choices: [
      { t: "换一家，明确说要开基础账户", fx: { d: 3, h: 4 }, set: ["konto"], r: "第二家银行很快就办了。原来这是你的权利。" },
      { t: "先用国内的卡凑合", fx: { m: -80, h: -6 }, r: "手续费和汇率差，每个月都在偷偷吃你的钱。" }
    ],
    tip: { k: "开户", t: "在欧盟合法居住的人都有权开一个基础账户（Basiskonto），银行不能随便拒绝。" } },

  { id: "kita", when: [1, 8], who: ["kid"], title: "Kita 等候名单",
    text: "你在 12 家 Kita 的等候名单上。有一家回信了：明年 8 月可能有位置。",
    choices: [
      { t: "去 Jugendamt 申请托育位置", fx: { d: 4, h: 4 }, set: ["kitaok"], r: "Jugendamt 帮你找到一家日托妈妈（Tagesmutter），下个月就能去。" },
      { t: "每周去最近的 Kita 露个脸", fx: { n: 8, h: -4 }, set: ["kitaok"], chance: 0.5, r: "园长记住了你，还真有个位置空出来了！",
        fail: { fx: { h: -6 }, r: "园长很客气，名单还是那么长。" } },
      { t: "大人轮流在家带", fx: { h: -12, m: -300, b: -8 }, r: "这一年过得像打仗，但孩子的笑声是真的。" }
    ],
    tip: { k: "托育", t: "孩子满 1 岁起有法定的托育位置请求权（Rechtsanspruch），可以向当地 Jugendamt 申请帮助。越早上名单越好。" } },

  { id: "kindergeld", when: [1, 4], who: ["kid"], title: "Kindergeld",
    text: "同事问你领 Kindergeld 了没有。你：那是什么？",
    choices: [
      { t: "马上去 Familienkasse 申请", fx: { m: 1036, h: 6 }, set: ["kg"], r: "批下来了，还补发了前几个月的。" },
      { t: "等手头的事忙完", fx: { h: -2 }, set: ["kglate"], r: "一忙就是半年。" }
    ],
    tip: { k: "Kindergeld", t: "2026 年 Kindergeld 每个孩子每月 259 欧，向 Familienkasse 申请，最多可以追溯 6 个月。" } },

  { id: "kinderarzt", when: [1, 12], who: ["kid"], title: "儿科医生不收新病人",
    text: "孩子要做下一次 U 检查。你打了 9 家儿科诊所，都说不收新病人。",
    choices: [
      { t: "打 116117 的预约服务", fx: { h: 6, d: 3 }, r: "他们帮你约到了一个，坐车 20 分钟。" },
      { t: "在家长群里问推荐", fx: { n: 8 }, chance: 0.6, r: "一位家长介绍了自己的诊所，说可以提你的名字。",
        fail: { fx: { h: -6 }, r: "大家都在问同一个问题。" } }
    ],
    tip: { k: "找儿科", t: "找不到医生时，可以打 116 117 或用它的网站约号（Terminservice），儿科也能约。" } },

  { id: "spjob", when: [3, 10], who: ["fam"], title: "我能工作吗？",
    text: "你在网上看到一个合适的职位，但不确定自己的居留能不能上班。",
    choices: [
      { t: "看居留卡上的工作许可那一栏，然后投简历", fx: { d: 4, h: 10, n: 5 }, set: ["spwork"], r: "卡上写着可以工作。你投出了来德国后的第一份简历。" },
      { t: "先报个职业德语课", fx: { d: 12, m: -100 }, set: ["kurs"], r: "课上认识了来自十个国家的同学，大家都在重新开始。" },
      { t: "觉得自己不行，算了", fx: { h: -10 }, r: "这个念头会回来找你的。" }
    ],
    tip: { k: "家属工作", t: "家庭团聚的居留通常允许工作。看清居留卡附页上关于 Erwerbstätigkeit 的写法，不确定就问外管局。" } },

  { id: "tandem", when: [2, 9], who: ["fam", "stu"], title: "一个人的下午",
    text: "工作日的下午，家里很安静。你已经三天没跟除了家人以外的人说话了。",
    choices: [
      { t: "去图书馆的 Sprachcafé", fx: { d: 8, n: 10, h: 6 }, r: "认识了一个想学中文的退休老师。你们约好每周交换一次。" },
      { t: "加入城市里的中文读书会", fx: { n: 10, h: 8 }, r: "大家聊的是书，也聊各自怎么熬过第一个冬天。" },
      { t: "刷手机到天黑", fx: { h: -8 }, r: "一下午就过去了，什么也没留下。" }
    ],
    tip: { k: "交朋友", t: "很多城市的图书馆和 VHS 有免费的 Sprachcafé，也可以找 Tandem 语言交换。" } },

  { id: "probe", when: [3, 6], who: ["dev"], title: "试用期谈话",
    text: "老板约你周五「聊聊」。你一晚上没睡好。",
    choices: [
      { t: "主动准备这几个月的成果", fx: { h: 8, n: 6, m: 200 }, set: ["probeok"], r: "老板说做得不错，还给你加了一点工资。" },
      { t: "什么都不准备，见机行事", fx: { h: -4 }, set: ["probeok"], r: "原来只是例行谈话。白担心一场。" }
    ],
    tip: { k: "试用期", t: "试用期最长 6 个月，期间双方提前两周就能解约。合同上写的试用期和解约期要看清楚。" } },

  { id: "tax", when: [3, 7], who: ["dev", "fam", "kid"], title: "要不要报税",
    text: "同事说他去年报税退了 900 欧。你觉得报税是有钱人的事。",
    choices: [
      { t: "研究一个周末，自己报", fx: { m: 600, d: 6, h: -3 }, r: "填完表格人都麻了，但退了 600 欧。" },
      { t: "找个税务顾问", fx: { m: 350, n: 3 }, r: "顾问费扣掉，还退了 350 欧。省心。" },
      { t: "不报了，麻烦", fx: {}, r: "钱就留在了税务局。" }
    ],
    tip: { k: "报税", t: "上班族如果不是必须报税，也可以自愿报，最多追溯 4 年。很多人能退回一部分钱。" } },

  { id: "werk", when: [2, 9], who: ["stu"], title: "学生工的 offer",
    text: "一家公司给了你 Werkstudent 的 offer，每周 25 小时，时薪不错。",
    choices: [
      { t: "谈成学期中每周 20 小时", fx: { m: 700, n: 8, h: 2 }, set: ["werk"], r: "钱够花了，课也没落下。" },
      { t: "25 小时，冲", fx: { m: 900, h: -10, b: -6 }, set: ["werk"], r: "钱多了，但医保和课业都开始找你麻烦。" }
    ],
    tip: { k: "学生打工", t: "学期中每周不超过 20 小时，学生工才能保留学生医保的优惠。非欧盟学生每年可以打工 140 个全天或 280 个半天。" } },

  { id: "exam", when: [4, 11], who: ["stu"], title: "考试报名截止了？",
    text: "你在复习第三周，同学随口问：你报名了吧？",
    choices: [
      { t: "立刻上系统查", fx: { h: 4 }, set: ["examok"], chance: 0.6, r: "还剩最后一天，报上了！",
        fail: { fx: { h: -10 }, r: "昨天截止了。这门课只能下学期再考。" } },
      { t: "报名？不是去考就行吗", fx: { h: -14 }, r: "到了考场，名单上没有你。" }
    ],
    tip: { k: "考试报名", t: "德国大学的考试要在规定时间内单独报名（Prüfungsanmeldung），不报名就不能考，退考也有期限。" } },

  { id: "license", when: [2, 10], cond: function (R) { return R.lic === "cn"; }, title: "我的驾照还能用吗",
    text: "你想周末开车去郊外。中国驾照，还能用吗？",
    choices: [
      { t: "趁早换德国驾照：急救课、视力、理论和路考", fx: { m: -1300, d: 4, h: -5 }, set: ["fs"], r: "不用上满驾校的课时，你只约了几节课熟悉德国路况。理论没有中文，你选了英语，背了一千多道题。" },
      { t: "无所谓，先开着", fx: { h: 2 }, r: "侥幸没出事。但过了六个月，你就是在无证驾驶。" },
      { t: "算了，坐火车", fx: { m: -30 }, set: ["bahn"], r: "郊外很美。回来的车晚了 20 分钟，也很德国。" }
    ],
    tip: { k: "中国驾照", t: "中国驾照在德国登记常住后最多用 6 个月。中国不在免考名单上，换德国驾照要过急救课、视力检查、理论和路考，但不用上满驾校规定的课时。理论可以用英语等 12 种语言考，没有中文。" } },

  { id: "zoll", when: [3, 12], title: "妈妈塞的腊肠",
    text: "回国探亲回来，打开箱子，发现妈妈偷偷塞了三根腊肠。下一站：海关。",
    choices: [
      { t: "走红色通道主动申报", fx: { h: -3, d: 2 }, r: "腊肠被留下了。海关很客气，你也没被罚款。" },
      { t: "走绿色通道碰碰运气", fx: { m: -200, h: -12 }, chance: 0.3, r: "居然没被抽查。但你一路心跳 140。",
        fail: { fx: { m: -200, h: -12 }, r: "被抽查了。腊肠没收，还收到一张罚单。" } }
    ],
    tip: { k: "海关", t: "从欧盟以外带肉类和奶制品入境是禁止的，会被没收，还可能罚款。现金 1 万欧以上要申报。" } },

  { id: "scam", when: [2, 12], title: "自称警察的电话",
    text: "一个说中文的电话：「这里是警方，你的包裹涉嫌违法，需要配合转账核查。」",
    choices: [
      { t: "直接挂掉，打 110 核实", fx: { h: 4 }, r: "警察说：我们不会打电话让你转账。你顺手在群里提醒了大家。" },
      { t: "对方说得很像真的，先听听", fx: { m: -1500, h: -25 }, r: "等你反应过来，1500 欧已经没了。" }
    ],
    tip: { k: "电话诈骗", t: "德国警察、海关和使馆都不会打电话让你转账或给验证码。挂掉，自己打 110 或官方电话核实。" } },

  { id: "move", when: [6, 11], need: ["wg"], title: "想搬出 WG",
    text: "你找到了一个单间公寓。可是 WG 的租约怎么退？",
    choices: [
      { t: "写一封签名的纸质退租信，提前三个月寄", fx: { d: 4, h: 4 }, set: ["flat"], r: "一切按规矩来，押金也顺利退回。" },
      { t: "发微信跟主租人说一声", fx: { m: -500, h: -8 }, r: "主租人说你还得再付两个月房租。" }
    ],
    tip: { k: "退租", t: "租客退租一般要提前三个月，用签了名的书面信通知（Kündigung），邮件和聊天消息通常不算。" } },

  { id: "nk", when: [8, 12], need: ["flat"], title: "一年一次的账单",
    text: "房东寄来 Nebenkostenabrechnung：你要补交 600 欧水电暖。",
    choices: [
      { t: "要求看账单凭证，一项项核对", fx: { m: -320, d: 6 }, r: "发现有一项算错了，最后只补了 320 欧。" },
      { t: "直接付钱", fx: { m: -600, h: -4 }, r: "付完了。后来你才知道可以查账。" }
    ],
    tip: { k: "水电暖结算", t: "收到 Nebenkostenabrechnung 后，可以要求看原始账单，有异议在收到后 12 个月内提出。" } },

  { id: "xmas", when: [12, 12], title: "圣诞市场",
    text: "十二月，城里的广场亮起了灯。同事约你下班去圣诞市场。",
    choices: [
      { t: "去！喝一杯热红酒", fx: { n: 8, h: 8, m: -8 }, r: "杯子要押金。你决定把杯子留下当纪念。" },
      { t: "回家煮火锅", fx: { h: 6 }, r: "窗外在下雪，锅里在冒泡。这一年，你挺过来了。" }
    ],
    tip: { k: "圣诞市场", t: "圣诞市场的杯子要付押金（Pfand），还杯退钱，不还就当买了个纪念杯。" } },

  { id: "holiday", when: [5, 6], title: "明天放假？",
    text: "同事说明天放假。你在另一个州的朋友说：没听说啊。",
    choices: [
      { t: "查一下本州的假日表", fx: { d: 3, h: 5 }, r: "Fronleichnam，你们州放，他们州不放。你多了一天假。" },
      { t: "照常去上班或上课", fx: { h: -4 }, r: "大楼的门是锁的。" }
    ],
    tip: { k: "法定假日", t: "德国不少法定假日只在部分州放，比如 Fronleichnam。以你所在州的假日表为准。" } },

  { id: "blue", when: [9, 12], who: ["dev"], title: "永居还有多远",
    text: "你听说蓝卡可以更快拿永居（Niederlassungserlaubnis）。到底要多久？",
    choices: [
      { t: "加把劲学德语，冲 B1", fx: { d: 10, h: -3 }, set: ["pr"], r: "你把考试日期写在了日历上。" },
      { t: "先不想那么远", fx: { h: 4 }, r: "活在当下也挺好。" }
    ],
    tip: { k: "蓝卡永居", t: "持蓝卡工作满 27 个月、德语 A1 可以申请永居；德语到 B1 可以缩短到 21 个月，另有养老保险等条件。" } },

  { id: "neighbor", when: [3, 10], title: "邻居的包裹",
    text: "门铃响了。是隔壁的大爷，他帮你收了一个包裹，还问你从哪里来。",
    choices: [
      { t: "用德语聊几句，送他一包中国茶", fx: { d: 5, n: 10, h: 6 }, set: ["nb"], r: "之后每次见面他都会跟你打招呼，还帮你收了很多次包裹。" },
      { t: "说声谢谢就关门", fx: { n: 1 }, r: "礼貌，但没多聊。" }
    ] },

  { id: "jobfair", when: [5, 12], who: ["stu"], title: "毕业以后呢",
    text: "学院的招聘会，一排排展台，你手里拿着打印好的简历。",
    choices: [
      { t: "每个展台都去聊", fx: { n: 12, d: 4, h: -4 }, set: ["career"], r: "收到了两家公司的实习面试邀请。" },
      { t: "只去自己最想去的那家", fx: { n: 5, h: 3 }, r: "聊得很好，对方让你明年再联系。" }
    ] },

  { id: "playground", when: [3, 10], who: ["kid"], title: "游乐场社交",
    text: "周末在游乐场，一位家长用德语问你孩子几岁了。",
    choices: [
      { t: "认真回答，顺便问附近哪里好玩", fx: { d: 5, n: 10, h: 6 }, r: "对方推荐了三个周末好去处，还加了你进家长群。" },
      { t: "笑一笑，用英语说几句", fx: { n: 4 }, r: "孩子们玩得比大人熟。" }
    ],
    tip: { k: "带娃出门", t: "城市里的游乐场、Familienzentrum 和图书馆的亲子活动，是认识本地家长最自然的地方。" } }
];

/* Endings: first match wins. g = grade badge, c = comment on the card. */
GAME.endings = [
  { id: "broke", fail: true, name: "钱包先回国了", g: "C", test: function (s) { return s.m < 0; },
    c: "存款见底，你决定先回国攒攒。德国不会跑，下次带足弹药再来。" },
  { id: "tired", fail: true, name: "回家充个电", g: "C", test: function (s) { return s.h <= 0; },
    c: "心态撑不住了。先回家吃几顿好的，照顾好自己比什么都重要。" },
  { id: "sick", fail: true, name: "身体先叫停了", g: "C", test: function (s) { return s.b <= 0; },
    c: "身体亮了红灯。先回家好好养着，健康比什么都重要。" },
  { id: "pr", name: "永居路线已解锁", g: "S", test: function (s, f) { return f.pr && s.d >= 45 && s.h >= 40; },
    c: "合同、德语、税号、住址，样样到位。再熬一年，永居就在前面。" },
  { id: "deutsch", name: "德语逆袭王", g: "S", test: function (s) { return s.d >= 70 && s.h >= 40; },
    c: "从「Entschuldigung」都说不利索，到能跟外管局据理力争。" },
  { id: "second", name: "开启第二人生", g: "S", test: function (s, f) { return f.spwork && s.h >= 50; },
    c: "从「陪着来」到「为自己来」。这一年，你重新找到了自己的位置。" },
  { id: "kidpro", name: "带娃特种兵", g: "A", test: function (s, f, r) { return r === "kid" && f.kitaok && s.h >= 45; },
    c: "Kita、儿科、Kindergeld 全部拿下。你可以给新来的家长当顾问了。" },
  { id: "trash", name: "垃圾分类大师", g: "A", test: function (s, f) { return f.trashpro && f.pfandpro; },
    c: "黄桶蓝桶棕桶闭眼都不会扔错，退瓶机见了你都要敬礼。" },
  { id: "net", name: "万能群主", g: "A", test: function (s) { return s.n >= 65; },
    c: "谁要找房、找医生、看不懂信，都来问你。你就是行走的路标。" },
  { id: "rich", name: "存款战神", g: "A", test: function (s, f, r, st) { return s.m >= st.m + 6000; },
    c: "退瓶、退税、退火车票，一分钱都没浪费。" },
  { id: "fit", name: "德国养生达人", g: "A", test: function (s) { return s.b >= 90; },
    c: "湖里游泳、森林散步、周日早睡。你是全楼最健康的人。" },
  { id: "zen", name: "佛系德漂", g: "B", test: function (s) { return s.h >= 85; },
    c: "周日关门？那就去森林散步。火车晚点？那就吃个 Brezel。" },
  { id: "termin", name: "Termin 猎手", g: "B", test: function (s, f) { return f.terminwin && s.d < 50; },
    c: "早上 7 点的刷新键，是你这一年最熟的朋友。" },
  { id: "bahn", name: "德铁哲学家", g: "B", test: function (s, f) { return f.bahn2 && s.h < 70; },
    c: "晚点、换站台、停在田野中间，你都已经心如止水。" },
  { id: "normal", name: "普通德漂，活着就是胜利", g: "B", test: function () { return true; },
    c: "该踩的坑都踩了，该学的也学了。第二年会更好的。" }
];

/* Who you are this run. Names are gender-neutral on purpose. */
/* Name = surname + given name, both picked at random. Given names are ones any gender can carry. */
GAME.surnames = ["王", "李", "张", "刘", "陈", "杨", "黄", "赵", "吴", "周", "徐", "孙", "马", "朱", "胡", "郭", "何", "林", "高", "罗", "郑", "梁", "谢", "宋", "唐", "许", "韩", "冯", "邓", "曹", "彭", "曾", "萧", "田", "董", "潘", "袁", "蔡", "蒋", "余", "叶", "程", "苏", "吕", "魏", "丁", "沈", "任", "姚", "卢", "钟", "姜", "崔", "谭", "陆", "范", "汪", "廖", "石", "金", "韦", "贾", "夏", "付", "方", "邹", "熊", "白", "孟", "秦", "邱", "侯", "江", "尹", "薛", "闫", "段", "雷", "龙", "黎", "史", "陶", "贺", "毛", "郝", "顾", "龚", "邵", "万", "覃", "武", "钱", "戴", "严", "欧阳", "司马", "上官", "诸葛"];
GAME.given = ["一", "安", "宁", "晨", "可", "然", "言", "乐", "畅", "睿", "知", "远", "夕", "禾", "青", "遥", "北", "果", "诺", "默", "一帆", "子墨", "思远", "雨桐", "若溪", "嘉禾", "星河", "一诺", "可馨", "子安", "明哲", "清扬", "以宁", "知夏", "南乔", "云舒", "小满", "沐阳", "梓萱", "浩然", "欣然", "书言", "向晚", "亦舟", "时雨", "听澜", "望舒", "未央", "长安", "朝夕", "千寻", "初一", "十一", "小米", "豆豆", "乐乐", "阿福", "大鹏", "小雨", "晓晓"];
GAME.traits = [
  { k: "计划控", t: "出发前做了一个 47 页的 Excel", fx: { d: 3, h: -2 } },
  { k: "乐天派", t: "天塌下来先吃顿好的", fx: { h: 10 } },
  { k: "社恐但嘴硬", t: "心里排练十遍才敢开口", fx: { n: -5, d: 5 } },
  { k: "吃货", t: "落地第一件事是找亚超", fx: { h: 5, m: -100 } },
  { k: "说走就走", t: "三个月前才决定要来", fx: { n: 5, d: -3 } },
  { k: "省钱高手", t: "比价 App 装了六个", fx: { m: 400 } }
];

/* City: flavour plus a small money modifier per month (rent). Colour is the card stripe. */
GAME.cities = [
  { k: "柏林", line: "Späti 比超市好找，Bürgeramt 的号比演唱会门票难抢。", kalt: 15.5 },
  { k: "慕尼黑", line: "啤酒节、阿尔卑斯山，和让人心跳加速的房租。", kalt: 22.5 },
  { k: "汉堡", line: "港口、鱼面包，还有一年 200 天在下的毛毛雨。", kalt: 15 },
  { k: "科隆", line: "大教堂就在火车站门口，出站第一眼就被震住。", kalt: 14 },
  { k: "法兰克福", line: "高楼、银行，和一个超大的机场。回国很方便。", kalt: 17 },
  { k: "斯图加特", line: "在山谷里，出门不是上坡就是下坡。", kalt: 16 },
  { k: "杜塞尔多夫", line: "莱茵河边散步，日料店多到你怀疑来错了国家。", kalt: 13.5 },
  { k: "莱比锡", line: "房租友好，旧工厂改的咖啡馆一家比一家酷。", kalt: 9 },
  { k: "德累斯顿", line: "易北河边的老城，晚上的灯光像明信片。", kalt: 9 },
  { k: "亚琛", line: "离荷兰和比利时都只有几公里，周末出国很随意。", kalt: 11 },
  { k: "海德堡", line: "老桥、城堡和满街的学生，像住在风景区。", kalt: 14.5 },
  { k: "波恩", line: "贝多芬的老家，以前的首都，现在满城都是联合国机构的蓝旗子。", kalt: 13 },
  { k: "埃森", line: "以前的煤矿变成了世界遗产，周末去 Zollverein 拍照，房租还挺温柔。", kalt: 9 },
  { k: "伍珀塔尔", line: "上班坐的是挂在河上面的悬挂火车，从 1901 年开到现在。", kalt: 8 }
];

/* Little moments between events: no choice, small effect. m = month window. */
GAME.moments = [
  { m: [1, 1], ic: "🎆", t: "新年夜，整座城都在放烟花。你在阳台上看了半小时，脖子都酸了。", fx: { h: 4 } },
  { m: [2, 2], ic: "🎭", t: "狂欢节。街上有人扮成一根香蕉，跟你击了个掌。", fx: { h: 4 } },
  { m: [3, 3], ic: "⏰", t: "夏令时开始了。你的手机比你先知道，你迟到了一小时。", fx: { h: -2 } },
  { m: [4, 4], ic: "🌦️", t: "四月的天气：一天之内晴、雨、冰雹轮了一遍。本地人管这叫 Aprilwetter。", fx: { d: 1 } },
  { m: [3, 4], ic: "🐰", t: "复活节前，超市里全是巧克力兔子，摆了整整三排。", fx: { h: 2 } },
  { m: [5, 5], ic: "☀️", t: "五月，所有人都在公园草地上晒太阳，像在集体充电。你也躺下了。", fx: { h: 5, b: 2 } },
  { m: [6, 6], ic: "🌇", t: "晚上十点，天还亮着。你犹豫要不要睡觉。", fx: { h: 2 } },
  { m: [7, 7], ic: "🏊", t: "你第一次去湖里游泳。水冷得你叫出了声，旁边的大爷笑了。", fx: { h: 5, n: 1, b: 3 } },
  { m: [8, 8], ic: "🌀", t: "没有空调的第 30 天。你去买小风扇，全城断货。", fx: { h: -3, m: -30, b: -2 } },
  { m: [9, 9], ic: "🧭", t: "有个新来的人在车站问路，你第一次给别人指了路。", fx: { h: 4, n: 2 } },
  { m: [10, 10], ic: "🌒", t: "冬令时开始。下午四点半，天就黑了。", fx: { h: -3 } },
  { m: [11, 11], ic: "🌫️", t: "十一月：灰。你已经连续 12 天没见到太阳了。", fx: { h: -4, b: -2 } },
  { m: [12, 12], ic: "🗓️", t: "你给自己买了一个 Adventskalender，每天早上开一格巧克力。", fx: { h: 4, m: -10 } },
  { m: [1, 12], ic: "🌶️", t: "在亚超看到老干妈，价格是国内三倍。你还是买了两瓶。", fx: { h: 4, m: -9 } },
  { m: [1, 12], ic: "🧳", t: "你在火车站拎着两个大箱子上楼梯，一位刚下车的同胞二话没说帮你抬了一个上去。", fx: { h: 3 } },
  { m: [2, 12], ic: "🍽️", t: "你第一次用德语点完了一整顿饭，服务员没有切换成英语。", fx: { d: 3, h: 3 } },
  { m: [3, 12], ic: "🥨", t: "面包店的店员记住了你，看到你就直接拿你常买的那个。", fx: { n: 2, h: 2 } },
  { m: [4, 10], ic: "🛍️", t: "你开始周六去跳蚤市场淘东西，2 欧买到一个很好看的花瓶。", fx: { h: 3, m: -2 } },
  { m: [1, 12], ic: "📦", t: "国内寄来的包裹被海关留下了，你坐了一小时车去取。", fx: { h: -2, d: 1 } },
  { m: [1, 12], ic: "👜", t: "超市的塑料袋要钱。你的包里从此永远装着一个布袋。", fx: { m: 1 } },
  { m: [2, 12], ic: "🍴", t: "你学会了中午见人说「Mahlzeit」，感觉自己像个本地人了。", fx: { d: 2 }, who: ["dev"] },
  { m: [2, 12], ic: "🕔", t: "下午五点，同事们准时下班。你第一次没有罪恶感地合上了电脑。", fx: { h: 5 }, who: ["dev", "fam", "kid"] },
  { m: [3, 12], ic: "🧒", t: "孩子回家说了一句你听不懂的德语，还很得意。", fx: { h: 4, d: 1 }, who: ["kid"] },
  { m: [2, 12], ic: "🥔", t: "Mensa 今日菜单：土豆配土豆，附赠一勺土豆泥。", fx: { h: 1, m: 3 }, who: ["stu"] },
  { m: [2, 12], ic: "🌱", t: "你在窗台上种的葱发芽了。这是你在德国种下的第一样东西。", fx: { h: 4 }, who: ["fam", "stu"] },
  { m: [1, 12], ic: "🌈", t: "下班路上出现了一道彩虹，整条街的人都停下来拍照。", fx: { h: 3 } },
  { m: [1, 12], ic: "🐿️", t: "公园里的松鼠从你手边抢走了半块饼干，动作比你还快。", fx: { h: 2 } },
  { m: [1, 12], ic: "📮", t: "你收到了一张明信片，是旅途中认识的朋友寄来的。", fx: { h: 3, n: 1 } },
  { m: [1, 12], ic: "🚲", t: "一个陌生人在路口帮你扶起了倒下的自行车，说了句「Kein Problem」就走了。", fx: { h: 2 } },
  { m: [1, 12], ic: "🍜", t: "你终于在城里找到一家正宗的面馆。老板是老乡，多给了你一勺辣油。", fx: { h: 4 } },
  { m: [1, 12], ic: "🎻", t: "地铁站里有人在拉大提琴。你多站了一首歌的时间。", fx: { h: 2 } },
  { m: [1, 12], ic: "🧓", t: "楼下的老奶奶第一次叫出了你的名字，还送了你一罐自己做的果酱。", fx: { h: 3, n: 2 } },
  { m: [1, 12], ic: "📚", t: "你在二手书架上找到一本中文小说，不知道是谁留下的。", fx: { h: 2 } },
  { m: [1, 12], ic: "🌙", t: "失眠的夜里，你给国内正是早上的朋友打了一个电话。", fx: { h: 2 } },
  { m: [1, 12], ic: "🧀", t: "你在周末集市上试吃了七种奶酪，买了最便宜的那一种。", fx: { h: 2, m: -5 } },
  { m: [3, 10], ic: "🦢", t: "河边的天鹅带着一群小天鹅游过去。你在桥上看了很久。", fx: { h: 3 } },
  { m: [4, 9], ic: "☀️", t: "晚上九点天还是亮的。你在阳台上吃完晚饭，还看完了一本书。", fx: { h: 3 } },
  { m: [10, 12], ic: "🍂", t: "秋天的公园金黄一片。你踩着落叶走了一大圈。", fx: { h: 2, b: 1 } },
  { m: [11, 12], ic: "🕯️", t: "Advent 的第一个周日，邻居在窗台上点了一支蜡烛，你也点了一支。", fx: { h: 2 } },
  { m: [1, 2], ic: "🧣", t: "零下十度，你终于明白了为什么德国人冬天都穿那么厚。", fx: { b: -1, h: -1 } }
];

/* A friend you meet on day one and who comes back during the year ({F} = their name). */
GAME.friendNames = ["小满", "阿禾", "小舟", "阿岚", "小鱼", "阿晴", "老周", "大林", "阿杰", "小陈", "可可", "阿木", "小葵", "老王", "阿卡", "糖糖", "阿远", "小北", "胖胖", "阿梨"];
GAME.events.push(
  { id: "friend1", when: [1, 2], title: "排队时认识的人",
    text: "在 Bürgeramt 排队，前面的人回头问你：「你也是新来的吧？」那人叫 {F}，来了一个月，看起来比你还迷茫。",
    choices: [
      { t: "加个微信，以后互相帮忙", fx: { n: 10, h: 4 }, set: ["friend"], r: "你们建了个两个人的群，叫「德国求生小分队」。" },
      { t: "互关小红书", who: ["kid"], fx: { n: 12, h: 3 }, set: ["friend"], r: "{F} 也在带娃，顺手把你拉进了小红书上的「德国带娃」小红圈。Kita 排队、儿科、周末去哪，群里总有人刚经历过。" },
      { t: "笑一笑，继续看手机", fx: {}, r: "后来你在超市又碰见过 {F} 一次，还是没好意思打招呼。" }
    ] },
  { id: "friend2", when: [4, 8], need: ["friend"], title: "{F} 要搬家",
    text: "{F} 找到房了，周六搬家，问你能不能来帮忙。德国的搬家公司一小时要好几十欧。",
    choices: [
      { t: "去！顺便蹭顿饭", fx: { n: 12, h: 2, b: -2 }, set: ["friend2"], r: "扛了四个小时箱子。晚上 {F} 煮了一大锅麻辣烫。" },
      { t: "那天有事，帮着在群里问人", fx: { n: 4 }, r: "群里来了三个热心人。{F} 说下次请你吃饭。" }
    ],
    tip: { k: "搬家", t: "搬到新地址后同样要在 14 天内重新登记（Ummeldung），旧家的退房交接最好拍照留证。" } },
  { id: "friend3", when: [9, 12], need: ["friend"], title: "{F} 要走了",
    text: "{F} 拿到了另一座城市的 offer，下个月就搬走。你们约了最后一顿火锅。",
    choices: [
      { t: "吃火锅，聊到餐厅关门", fx: { h: 6, n: 4 }, r: "临走前 {F} 说：明年你来我那儿玩，火车票我帮你抢。" },
      { t: "送一张手写的卡片", fx: { h: 5, d: 2 }, r: "卡片用德语写的，错了三个词，{F} 拍照发了朋友圈。" }
    ] }
);

/* Event colour group, borrowed from German road signs. */
GAME.groups = {
  amt: { k: "办事", c: "#1d4f91" },    /* Autobahn blue */
  life: { k: "生活", c: "#1f7a4d" },   /* direction green */
  money: { k: "钱包", c: "#b8860b" },  /* gold */
  people: { k: "人", c: "#8a4b2a" },   /* tourist brown */
  trap: { k: "坑", c: "#c8102e" }      /* warning red */
};
GAME.eventGroup = {
  anmeldung: "amt", steuerid: "amt", noanmcatch: "money", flat: "life", sunday: "life", pfand: "money", trash: "life",
  rundfunk: "money", gezmahn: "money", letter: "amt", train: "life", train2: "people", abh: "amt", mold: "life",
  doctor: "life", sick: "amt", kurs: "people", quiet: "people", festival: "people", midautumn: "people", wine: "money",
  insure: "money", bank: "amt", kita: "amt", kindergeld: "money", kinderarzt: "life", spjob: "amt", tandem: "people",
  probe: "people", tax: "money", werk: "money", exam: "amt", license: "amt", zoll: "trap", scam: "trap", move: "amt",
  nk: "money", xmas: "people", holiday: "life", blue: "amt", neighbor: "people", jobfair: "people", playground: "people",
  friend1: "people", friend2: "people", friend3: "people"
};
GAME.eventIcon = {
  anmeldung: "🏛️", steuerid: "✉️", noanmcatch: "💸", flat: "🏠", sunday: "🛒", pfand: "🍾", trash: "🗑️", rundfunk: "📺",
  gezmahn: "📮", letter: "📜", train: "🚄", train2: "🚂", abh: "🛂", mold: "🧽", doctor: "🤒", sick: "🤧", kurs: "📚",
  quiet: "🧺", festival: "🥟", midautumn: "🥮", wine: "🍷", insure: "📞", bank: "🏦", kita: "🧸", kindergeld: "👶",
  kinderarzt: "🩺", spjob: "💼", tandem: "☕", probe: "📈", tax: "🧾", werk: "🧑‍💻", exam: "📝", license: "🚗",
  zoll: "🧳", scam: "☎️", move: "📦", nk: "🔥", xmas: "🎄", holiday: "📅", blue: "📇", neighbor: "📦",
  jobfair: "🤝", playground: "🎠", friend1: "🧑‍🤝‍🧑", friend2: "📦", friend3: "🍲"
};

/* Mini-game content. */
GAME.trashItems = [
  { t: "酸奶杯", ic: "🥛", b: "yellow" }, { t: "牛奶盒", ic: "🧃", b: "yellow" }, { t: "罐头盒", ic: "🥫", b: "yellow" },
  { t: "旧报纸", ic: "📰", b: "blue" }, { t: "快递纸箱", ic: "📦", b: "blue" },
  { t: "蛋壳", ic: "🥚", b: "bio" }, { t: "菜叶", ic: "🥬", b: "bio" }, { t: "咖啡渣", ic: "☕", b: "bio" },
  { t: "用过的纸巾", ic: "🤧", b: "rest" }, { t: "吸尘器袋", ic: "🧹", b: "rest" },
  { t: "果酱玻璃瓶", ic: "🍯", b: "glass" }, { t: "红酒瓶", ic: "🍾", b: "glass" }
];
GAME.bins = [
  { id: "yellow", k: "黄桶", s: "包装", c: "#ffcc00", ink: "#17191b" },
  { id: "blue", k: "蓝桶", s: "纸", c: "#1d4f91", ink: "#fff" },
  { id: "bio", k: "棕桶", s: "厨余", c: "#8a4b2a", ink: "#fff" },
  { id: "rest", k: "灰桶", s: "其他", c: "#5b6066", ink: "#fff" },
  { id: "glass", k: "玻璃", s: "回收箱", c: "#1f7a4d", ink: "#fff" }
];
GAME.letters = [
  { de: ["Bitte senden Sie die fehlenden ", "Unterlagen", " bis zum ", "15.03.", " zurück. Andernfalls müssen wir den ", "Antrag", " ", "ablehnen", "."],
    q: "要在哪天前寄回材料？", a: "15.03.", x: "bis zum 15.03. 就是 3 月 15 日前。不寄回，申请（Antrag）会被拒（ablehnen）。" },
  { de: ["Gegen diesen ", "Bescheid", " kann innerhalb eines ", "Monats", " nach ", "Bekanntgabe", " ", "Widerspruch", " erhoben werden."],
    q: "不同意这个决定，要提交什么？", a: "Widerspruch", x: "Widerspruch 就是申诉，期限是收到决定后一个月内。" },
  { de: ["Zahlungserinnerung: Bitte ", "überweisen", " Sie den offenen ", "Betrag", " von 54,90 € innerhalb von 14 ", "Tagen", ". Ihre ", "Kundennummer", " finden Sie oben."],
    q: "这封信要你做什么？", a: "überweisen", x: "Zahlungserinnerung 是付款提醒：14 天内把 54.90 欧转账（überweisen）过去。" }
];
