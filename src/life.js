/* Termin 人生 · 长线模式「德漂人生」content.
   One beat = one line in the timeline. One year = a few automatic lines and sometimes one choice.
   S (state): y years in Germany, age, st residence (stu seek work dep pr cit), job 0-5, home (wg rent own),
   partner, kids [ages], par (parents' age), f flags, s stats {m,d,h,n}, grind, worked (years in a job).
   Content rules as in data.js: no jokes about any group, partner and kids are gender-neutral (TA, 孩子). */
var LIFE = {};

LIFE.start = {
  stu: { m: 8000, age: 24, st: "stu", job: 0, home: "wg", partner: false, kids: [], par: 52 },
  dev: { m: 10000, age: 28, st: "work", job: 2, home: "rent", partner: false, kids: [], par: 56 },
  fam: { m: 9000, age: 30, st: "dep", job: 0, home: "rent", partner: true, kids: [], par: 58 },
  kid: { m: 15000, age: 32, st: "work", job: 3, home: "rent", partner: true, kids: [2], par: 60 }
};
/* Savings per year by job level (after rent and living costs). */
LIFE.pay = [0, 2000, 6000, 9000, 13000, 18000];
LIFE.jobName = ["还没上班", "学生工", "初级岗", "骨干", "资深", "带团队"];
LIFE.stName = { stu: "学生居留", seek: "找工作居留", work: "工作居留", dep: "家属居留", pr: "永居", cit: "德国国籍" };

function kidAt(S, a) { for (var i = 0; i < S.kids.length; i++) if (S.kids[i] === a) return true; return false; }

/* ---------- choices (stop the clock) ---------- */
LIFE.choices = [
  { id: "home0", ic: "🏠", g: "life", cond: function (S) { return S.y === 0 && S.home === "wg"; }, force: true,
    title: "第一年住哪", text: "合租的 WG 便宜热闹，自己租一间小公寓清静，但要过 Schufa 和房东这两关。",
    opts: [
      { t: "先住 WG，认识人", fx: { n: 8, h: 2 }, r: "三个室友，一张值日表，一年后你会做四国菜。" },
      { t: "咬牙自己租", fx: { m: -1500, h: 4 }, r: "找了两个月，终于有了自己的钥匙。", fn: function (S) { S.home = "rent"; } }
    ],
    tip: { k: "找房", t: "Schufa 记录可以免费要一份（Datenkopie）。押金法律上最多三个月冷租。没看房就让你转钱的，多半是骗局。" } },

  { id: "german", ic: "📚", g: "people", cond: function (S) { return S.y <= 3 && !S.f.deplan; }, force: true,
    title: "德语要学到什么程度", text: "公司说英语就行。可是外管局、房东、孩子的老师，都只说德语。",
    opts: [
      { t: "每周两晚上课，冲 B1", fx: { d: 12, h: -4, m: -600 }, set: ["deplan", "deEarly"], r: "很累，但两年后你会感谢现在的自己。" },
      { t: "App 每天 15 分钟", fx: { d: 5 }, set: ["deplan", "deApp"], r: "打卡没断过，进步慢但稳。" },
      { t: "英语够用了", fx: { h: 4 }, set: ["deplan"], r: "眼下是够用的。" }
    ],
    tip: { k: "学德语", t: "很多新移民可以上联邦资助的融合课（Integrationskurs），自付很少。B1 是永居、入籍这些事里最常见的门槛。" } },

  { id: "grad", ic: "🎓", g: "amt", cond: function (S) { return S.st === "stu" && !S.f.phd && S.y >= 2; }, force: true,
    title: "毕业了，然后呢", text: "答辩结束，同学们各奔东西。你的学生居留还有几个月。",
    opts: [
      { t: "留下来找工作", fx: { h: -2 }, r: "你去外管局换了找工作的居留，开始投简历。", fn: function (S) { S.st = "seek"; S.seekY = S.y; } },
      { t: "继续读博", fx: { d: 4, n: 4 }, set: ["phd"], r: "导师很开心。工资不高，但稳定。", fn: function (S) { S.job = 2; S.phdEnd = S.y + 4; S.st = "work"; } },
      { t: "回国发展", leave: "home", r: "带着德国的学位回国。新的路，也是路。" }
    ],
    tip: { k: "毕业找工作", t: "在德国大学毕业后，可以申请最长 18 个月的找工作居留，期间可以打工。" } },

  { id: "hunt", ic: "📨", g: "amt", cond: function (S) { return S.st === "seek"; }, force: true,
    title: "找工作", text: "投出去 60 封简历，收到 3 个面试。",
    opts: [
      { t: "请老同学、老师内推", need: function (S) { return S.s.n >= 30; }, r: "内推的那家很快给了 offer。", fn: function (S, R) { S.st = "work"; S.job = 2; S.worked = 0; } },
      { t: "继续海投，练面试", fx: { d: 4, h: -6 }, r: "", fn: function (S, R) {
        if (R() < 0.45 + S.s.d / 250) { S.st = "work"; S.job = 2; S.worked = 0; return "第 4 个面试，成了！"; }
        if (S.y - S.seekY >= 2) { S.leave = "home"; return "18 个月到了，还是没找到。你订了回国的机票。"; }
        return "还没成，明年继续。"; } },
      { t: "先去一家小公司", fx: { m: -500 }, r: "工资不高，但有了第一份德国工作。", fn: function (S) { S.st = "work"; S.job = 1; S.worked = 0; } }
    ] },

  { id: "pr", ic: "🪪", g: "amt", cond: function (S) { return S.st === "work" && S.worked >= 2 && !S.f.phd; }, force: true,
    title: "可以申请永居了", text: "同事说你的条件差不多够了。材料清单有两页。",
    opts: [
      { t: "准备材料，去申请", r: "", fn: function (S) {
        if (S.s.d >= 35 || S.worked >= 3) { S.st = "pr"; S.prY = S.y; S.s.h += 10; return "永居卡到手。那张卡很小，你看了很久。"; }
        S.s.h -= 6; return "德语证书还差一点，外管局让你考完再来。"; } },
      { t: "先不急", fx: {}, r: "工作居留还有效，你决定明年再说。" }
    ],
    tip: { k: "蓝卡永居", t: "持蓝卡工作满 27 个月、德语 A1 可以申请永居；德语 B1 可以缩短到 21 个月，还要交够养老保险等条件。" } },

  { id: "citizen", ic: "🇩🇪", g: "amt", cond: function (S) { return S.st === "pr" && S.y >= 5 && S.s.d >= 50 && !S.f.citAsked; }, force: true,
    title: "要不要入籍", text: "你在德国住满五年了。入籍可以投票、出入欧盟更方便。但中国不承认双重国籍。",
    opts: [
      { t: "申请入籍", set: ["citAsked"], r: "考完入籍测试，参加了入籍仪式。你把旧护照收进了抽屉。", fn: function (S) { S.st = "cit"; S.citY = S.y; } },
      { t: "保留中国国籍，继续永居", set: ["citAsked"], fx: { h: 4 }, r: "永居已经够用。你想留着回家的那本护照。" }
    ],
    tip: { k: "入籍", t: "目前一般住满 5 年、德语 B1、通过入籍测试、能养活自己，就可以申请入籍。中国国籍法不承认双重国籍，加入外国国籍会自动失去中国国籍。" } },

  { id: "partner", ic: "💞", g: "people", cond: function (S) { return !S.partner && S.age >= 25 && S.age <= 42 && !S.f.single; }, chance: 0.35,
    title: "遇到一个合拍的人", text: "朋友的生日聚会上，你和一个人从德铁聊到火锅，聊到散场。",
    opts: [
      { t: "认真交往", fx: { h: 10, n: 4 }, r: "第二年，TA 帮你搬进了新家。", fn: function (S) { S.partner = true; S.partnerY = S.y; } },
      { t: "现在想专注自己", fx: { h: 2 }, set: ["single"], r: "一个人也挺好，日子是自己的。" }
    ] },

  { id: "kids", ic: "👶", g: "people", cond: function (S) { return S.partner && S.age <= 42 && S.kids.length < 3 && !S.f.nokids && S.y - (S.kidAsk || -9) >= 3; }, chance: 0.5,
    title: "要不要（再）要个孩子", text: "你们俩在厨房里聊到半夜。想要的理由很多，担心的事也很多。",
    opts: [
      { t: "要", fx: { h: 6, m: -2000 }, r: "第二年夏天，家里多了一个小人。", fn: function (S) { S.kidAsk = S.y; S.kids.push(-1); } },
      { t: "再等等", fx: {}, r: "不急，日子还长。", fn: function (S) { S.kidAsk = S.y; } },
      { t: "我们就两个人", set: ["nokids"], fx: { h: 4 }, r: "两个人的生活，也是完整的生活。" }
    ],
    tip: { k: "生孩子", t: "按联邦统计局 2018 年的数字，有一个孩子的夫妻每月在孩子身上花 679 欧（6 岁前）到 953 欧（12 到 17 岁），现在只会更多。父母双方都可以休 Elternzeit，最长到孩子 3 岁；Elterngeld 一般拿 12 个月，两人都休最多 14 个月。" } },

  { id: "license", ic: "🚦", g: "money", cond: function (S) { return S.y >= 1 && !S.f.licAsked; }, chance: 0.4,
    title: "考德国驾照", text: "中国驾照早就过了 6 个月的期限。想开车，就得在德国重新考。",
    opts: [
      { t: "报驾校，认真考", fx: { h: -8, d: 3 }, set: ["licAsked"], r: "", fn: function (S, R) {
        S.f.license = true;
        if (R() < 0.35 + S.s.d / 300) { S.s.m -= 3500; return "急救课、视力、一千多道理论题、十几节练车课，一次全过。花了 3500 欧，和小半年的周末。"; }
        S.s.m -= 4300; S.s.h -= 6; return "路考第一次没过，考官说你在右边有路口时没让右。补课、重考，一共花了 4300 欧。"; } },
      { t: "先不考了", fx: {}, set: ["licAsked"], r: "公共交通也能活。" }
    ],
    tip: { k: "考驾照", t: "在德国考驾照平均约 3500 欧，没一次过还要再加几百。理论考试可用德语、英语等 12 种语言，没有中文。中国驾照登记常住后最多用 6 个月。" } },

  { id: "car", ic: "🚗", g: "money", cond: function (S) { return S.y >= 2 && S.f.license && !S.f.carAsked; }, chance: 0.5,
    title: "买不买车", text: "驾照终于到手了。周末想去郊外，公共交通要换三次车。",
    opts: [
      { t: "买辆二手车", fx: { m: -9000, h: 6 }, set: ["carAsked", "car"], r: "你开着它去了阿尔卑斯山。" },
      { t: "办 Deutschlandticket，偶尔租车", fx: { m: -760, h: 2 }, set: ["carAsked"], r: "全国短途车随便坐，晚点也算风景。" }
    ],
    tip: { k: "用车", t: "Deutschlandticket 2026 年每月 63 欧，全国短途公共交通都能坐。" } },

  { id: "grind", ic: "🔥", g: "trap", cond: function (S) { return S.job >= 2 && S.y - (S.grindAsk || -9) >= 3; }, chance: 0.4,
    title: "项目赶工", text: "老板问你，这个季度能不能多扛一个项目。做好了，升职有戏。",
    opts: [
      { t: "拼一把", fx: { m: 3000, h: -10, b: -6 }, r: "项目上线了，你瘦了五斤。", fn: function (S) { S.grindAsk = S.y; S.grind = (S.grind || 0) + 1; S.promo = (S.promo || 0) + 0.15; } },
      { t: "按时下班，做好手头的", fx: { h: 4, b: 2 }, r: "老板说可以理解。周末你去湖边坐了一下午。", fn: function (S) { S.grindAsk = S.y; } }
    ] },

  { id: "move", ic: "🧳", g: "life", cond: function (S) { return S.job >= 2 && S.y >= 3 && !S.f.moved; }, chance: 0.3,
    title: "外地的 offer", text: "另一个城市的公司开出了高 20% 的工资，但你要从头再认识一圈人。",
    opts: [
      { t: "搬！", fx: { m: 3000, n: -12, h: -4 }, set: ["moved"], r: "新城市，新同事，又一次 Anmeldung。", fn: function (S) { S.job = Math.min(5, S.job + 1); if (S.home === "own") { S.s.m -= 8000; } } },
      { t: "留下", fx: { n: 4 }, set: ["moved"], r: "朋友都在这里。你觉得这比 20% 值钱。" }
    ],
    tip: { k: "搬家", t: "搬到新地址后 14 天内要重新登记（Ummeldung）。租房退租一般提前三个月书面通知。" } },

  { id: "buy", ic: "🏡", g: "money", cond: function (S) { return S.home !== "own" && S.y >= 4 && S.s.m >= 35000 && !S.f.buyAsked; }, force: true,
    title: "买房还是继续租", text: "房贷利率又变了。同事刚买了房，天天在群里晒装修。",
    opts: [
      { t: "买，扎根", fx: { m: -30000, h: 6 }, set: ["buyAsked"], r: "签字那天，公证员念了一个小时合同。", fn: function (S) { S.home = "own"; S.buyY = S.y; } },
      { t: "继续租，灵活点", fx: { h: 2 }, set: ["buyAsked"], r: "钱放着，想走随时能走。" }
    ],
    tip: { k: "买房", t: "买房除了房价，还有购房税（各州 3.5% 到 6.5%）、公证和登记约 2%，有中介还要佣金。签约前要找公证员（Notar）。" } },

  { id: "zh", ic: "🀄", g: "people", cond: function (S) { return kidAt(S, 5) && !S.f.zhAsked; }, force: true,
    title: "周末中文学校", text: "孩子在 Kita 只说德语了。周六上午的中文学校，要不要去？",
    opts: [
      { t: "送去，每周六上午", fx: { m: -600, h: -2 }, set: ["zhAsked", "zh"], r: "孩子起初不愿意，后来交了一群同样在德国长大的朋友。" },
      { t: "在家多说中文就好", fx: {}, set: ["zhAsked", "zhHome"], r: "你们定了规矩：吃饭的时候说中文。" },
      { t: "顺其自然", fx: { h: 2 }, set: ["zhAsked"], r: "孩子想学的时候再说。" }
    ] },

  { id: "school", ic: "🏫", g: "amt", cond: function (S) { return kidAt(S, 10) && !S.f.schoolAsked; }, force: true,
    title: "四年级以后上哪所中学", text: "老师给了推荐。家长群里已经吵翻了天。",
    opts: [
      { t: "按老师的推荐来", fx: { h: 4 }, set: ["schoolAsked"], r: "孩子在新学校过得很自在。" },
      { t: "让孩子自己选", fx: { h: 6, d: 2 }, set: ["schoolAsked", "kidChose"], r: "孩子选了离好朋友最近的那所。" },
      { t: "一定要上 Gymnasium", fx: { h: -6, m: -1500, b: -2 }, set: ["schoolAsked", "tutor"], r: "请了家教，全家都很紧张。" }
    ],
    tip: { k: "分流", t: "大多数州小学四年级后分流（柏林、勃兰登堡是六年级），老师会给推荐，各州规则不同。以后也可以在不同学校之间转。" } },

  { id: "parVisit", ic: "✈️", g: "people", cond: function (S) { return S.par >= 62 && !S.f.parVisitAsked && S.y >= 2; }, chance: 0.6,
    title: "爸妈想来看看", text: "电话里，妈妈说想来德国住一阵，看看你平时怎么过的。",
    opts: [
      { t: "办探亲签证，接他们来", fx: { m: -3000, h: 10 }, set: ["parVisitAsked", "parCame"], r: "爸爸迷上了德国面包，妈妈迷上了跳蚤市场。" },
      { t: "今年你回国陪他们", fx: { m: -2000, h: 6 }, set: ["parVisitAsked"], r: "你在家吃了一个月的饭，胖了四斤。" },
      { t: "等不忙了再说", fx: { h: -4 }, set: ["parVisitAsked"], r: "电话那头说：好，不急。" }
    ],
    tip: { k: "父母探亲", t: "父母来探亲一般办申根短期签证，180 天内最多停留 90 天。长期接父母来德国团聚的条件很严。" } },

  { id: "parIll", ic: "🏥", g: "trap", cond: function (S) { return S.par >= 70 && !S.f.parIllAsked; }, chance: 0.35,
    title: "爸妈住院了", text: "凌晨三点，国内的电话。爸爸住院了，情况稳定，但需要人照顾。",
    opts: [
      { t: "马上请假回国几周", fx: { m: -3000, h: -6, n: 2 }, set: ["parIllAsked"], r: "你在医院陪了三周。回来时，同事帮你把工作都顶住了。" },
      { t: "搬回国，离家近一点", set: ["parIllAsked"], leave: "family", r: "你开始打包。这一次，是为了家。" },
      { t: "请亲戚照顾，远程安排", fx: { h: -14, m: -1500, b: -4 }, set: ["parIllAsked"], r: "每天视频，每晚都睡不踏实。" }
    ] },

  { id: "path", ic: "🧭", g: "people", cond: function (S) { return S.job === 3 && S.worked >= 4 && !S.f.pathAsked; }, force: true,
    title: "往哪个方向走", text: "老板问你：想带团队，还是继续做专家？",
    opts: [
      { t: "带团队", fx: { n: 8, h: -4 }, set: ["pathAsked"], r: "第一次开周会，你用德语讲完了全程。", fn: function (S) { S.job = 4; if (S.s.d >= 50) S.promo = (S.promo || 0) + 0.2; } },
      { t: "继续钻技术", fx: { d: -2, h: 4 }, set: ["pathAsked"], r: "你写的东西，被整个部门在用。", fn: function (S) { S.job = 4; } },
      { t: "保持现在的节奏", fx: { h: 6 }, set: ["pathAsked"], r: "工作是工作，生活是生活。" }
    ] },

  { id: "startup", ic: "🚀", g: "money", cond: function (S) { return S.job >= 3 && S.s.m >= 25000 && S.y >= 6 && !S.f.startupAsked; }, chance: 0.3,
    title: "自己干？", text: "你一直有个点子。存款够撑一年。",
    opts: [
      { t: "辞职创业", fx: { m: -15000, h: 4, b: -4 }, set: ["startupAsked", "startup"], r: "你去 Gewerbeamt 登记了公司。", fn: function (S) { S.startupY = S.y; } },
      { t: "下班后做副业试试", fx: { h: -4, m: -2000 }, set: ["startupAsked", "side"], r: "周末全搭进去了，但很开心。" },
      { t: "算了，稳定第一", fx: { h: 2 }, set: ["startupAsked"], r: "点子先存在备忘录里。" }
    ],
    tip: { k: "开公司", t: "个体经营要去当地 Gewerbeamt 登记（自由职业者直接报税务局），之后会收到税务登记问卷。外国人还要看居留卡是否允许自雇。" } },

  { id: "layoff", ic: "📉", g: "trap", cond: function (S) { return S.job >= 2 && !S.f.startup && S.y >= 4 && !S.f.laidoff; }, chance: 0.12,
    title: "公司裁员", text: "周一早上的全员会。下午，你收到了 HR 的会议邀请。",
    opts: [
      { t: "领失业金，慢慢找", fx: { h: -8 }, set: ["laidoff"], r: "四个月后，你找到了新工作。", fn: function (S) { S.s.m -= 2000; S.worked = 0; } },
      { t: "趁机转行学新东西", fx: { h: -2, d: 4, m: -4000 }, set: ["laidoff"], r: "一年后，你在新行业重新开始。", fn: function (S) { S.job = Math.max(2, S.job - 1); S.worked = 0; } },
      { t: "回国发展", set: ["laidoff"], leave: "home", r: "你带着德国的经验回国了。" }
    ],
    tip: { k: "失业金", t: "交够失业保险的人可以领 Arbeitslosengeld I，约为净工资的 60%，有孩子 67%。被裁当天就要去 Arbeitsagentur 登记。" } },

  { id: "verein", ic: "⚽", g: "people", cond: function (S) { return S.y >= 1 && !S.f.vereinAsked; }, chance: 0.4,
    title: "邻居拉你进 Verein", text: "楼下邻居说，他们的羽毛球俱乐部缺人。",
    opts: [
      { t: "去试试", fx: { n: 12, d: 6, h: 6, m: -120, b: 6 }, set: ["vereinAsked", "verein"], r: "每周三晚上打球，赛后一起喝啤酒。" },
      { t: "不太好意思", fx: {}, set: ["vereinAsked"], r: "邻居说：想来随时来。" }
    ],
    tip: { k: "Verein", t: "德国有几十万个 Verein（协会、俱乐部），运动、合唱、园艺都有，会费通常不贵，是认识本地人最自然的地方。" } },

  { id: "sabbatical", ic: "🏝️", g: "life", cond: function (S) { return S.age >= 40 && S.age <= 55 && S.job >= 2 && !S.f.sabAsked; }, chance: 0.3,
    title: "想停一停", text: "某个周一早上，你坐在车里，不想下车去上班。",
    opts: [
      { t: "申请休半年假", fx: { m: -12000, h: 25, b: 12 }, set: ["sabAsked"], r: "你骑车穿过了半个欧洲。" },
      { t: "报个课，学点新东西", fx: { h: 8, d: 3, m: -1500 }, set: ["sabAsked"], r: "你学会了做陶艺，家里的碗都是你烧的。" },
      { t: "咬咬牙继续", fx: { h: -8, b: -5 }, set: ["sabAsked"], r: "日子继续。" }
    ] },

  { id: "lowmood", ic: "🌧️", g: "trap", cond: function (S) { return S.s.h < 25 && S.y - (S.lowAsk || -9) >= 3; }, force: true,
    title: "最近很不好", text: "你已经好几个星期睡不好，对什么都提不起兴趣。",
    opts: [
      { t: "去看医生，找心理咨询", fx: { h: 20, m: -200, b: 4 }, r: "等了几个月，终于约上了。慢慢地，好一点了。", fn: function (S) { S.lowAsk = S.y; S.grind = 0; } },
      { t: "回国歇一歇", leave: "rest", r: "先回家。照顾好自己比什么都重要。" },
      { t: "跟朋友们说说", need: function (S) { return S.s.n >= 30; }, fx: { h: 14, n: 4 }, r: "朋友们轮流约你出门。你发现自己不是一个人。", fn: function (S) { S.lowAsk = S.y; } }
    ],
    tip: { k: "心理健康", t: "公立医保报销心理治疗。家庭医生可以转介，116 117 也能帮你约心理治疗师的首次门诊。紧急时打 112。" } },

  { id: "retirePlan", ic: "🌅", g: "life", cond: function (S) { return S.age >= 60 && !S.f.retireAsked; }, force: true,
    title: "退休以后住哪", text: "离退休没几年了。孩子在哪、朋友在哪、医院在哪，你都想了一遍。",
    opts: [
      { t: "留在德国", set: ["retireAsked", "retDE"], fx: { h: 4 }, r: "这里早就是家了。" },
      { t: "回国养老", set: ["retireAsked", "retCN"], fx: { h: 4 }, r: "你开始看老家附近的房子。" },
      { t: "两边住，当候鸟", set: ["retireAsked", "retBoth"], fx: { h: 6 }, r: "夏天在德国，冬天在国内。" }
    ],
    tip: { k: "养老金", t: "交满 5 年养老保险就能领德国养老金，回国后也可以领到国外的账户。具体条件问 Deutsche Rentenversicherung。" } }
];

/* ---------- automatic lines (no choice) ---------- */
LIFE.autos = [
  { id: "anm", once: 1, ic: "🏛️", g: "amt", cond: function (S) { return S.y === 0; }, t: "第三次刷新时，你抢到了 Anmeldung 的号。登记完那天，你觉得自己才算真的来了。", fx: { h: 4 },
    tip: { k: "Anmeldung", t: "搬进新家后 14 天内要登记住址，带护照和房东签的入住证明（Wohnungsgeberbestätigung）。" } },
  { id: "sid", once: 1, ic: "✉️", g: "amt", cond: function (S) { return S.y === 0; }, t: "一封很像广告的信，里面是你的税号。你差点把它扔了。", fx: {},
    tip: { k: "Steuer-ID", t: "登记住址几周后会收到税号（Steuer-ID）的信，终身不变，入职和报税都要用。" } },
  { id: "winter1", once: 1, ic: "🌫️", g: "life", cond: function (S) { return S.y === 0; }, t: "第一个德国冬天，下午四点天就黑了。你买了一盏很亮的台灯。", fx: { h: -5, b: -2 } },
  { id: "sunday", once: 1, ic: "🛒", g: "life", cond: function (S) { return S.y === 0; }, t: "第一个周日，你推着空购物车站在锁着的超市门口。后来你学会了周六囤货。", fx: { h: -2 },
    tip: { k: "周日关门", t: "大多数商店周日和法定假日关门，火车站和机场里的店通常开。" } },
  { id: "trash", once: 1, ic: "🗑️", g: "life", cond: function (S) { return S.y <= 1; }, t: "楼道里贴了张「请正确分类垃圾」的纸条。你把 Abfallkalender 贴到了冰箱上。", fx: { d: 1 },
    tip: { k: "垃圾分类", t: "黄桶放包装，蓝桶放纸，棕桶放厨余，玻璃按颜色投回收箱，电池拿回超市。各城市细则以 Abfallkalender 为准。" } },
  { id: "gez", once: 1, ic: "📺", g: "money", cond: function (S) { return S.y <= 1; }, t: "你家没有电视，还是收到了广播费的信。你乖乖登记了。", fx: { m: -220 },
    tip: { k: "广播费", t: "广播费按住处收，不看有没有电视，2026 年每户每月 18.36 欧。合租一户只交一份。" } },
  { id: "deUp", ic: "🗣️", g: "people", cond: function (S) { return (S.f.deEarly && S.y <= 4) || (S.f.deApp && S.y <= 6); }, w: 3, t: function (S) { return S.f.deEarly ? "晚上的德语课没白上，你开始能听懂同事的玩笑了。" : "App 打卡又过了一年，你能看懂大部分的信了。"; }, fx: { d: 6 } },
  { id: "deDrift", ic: "🗣️", g: "people", cond: function (S) { return S.y >= 2; }, w: 1, t: "天天泡在德语环境里，你的德语自己长了一点。", fx: { d: 3 } },
  { id: "werk", ic: "🧑‍💻", g: "money", cond: function (S) { return S.st === "stu" && S.job === 0 && S.y >= 0; }, once: 1, t: "你找到一份学生工，每周 20 小时，不多不少。", fx: { n: 4 }, fn: function (S) { S.job = 1; },
    tip: { k: "学生打工", t: "学期中每周不超过 20 小时才能保留学生医保优惠。非欧盟学生每年可以打工 140 个全天或 280 个半天。" } },
  { id: "tax1", once: 1, ic: "🧾", g: "money", cond: function (S) { return S.job >= 2; }, t: "同事拉着你第一次报税，退回来 700 欧。你决定每年都报。", fx: { m: 700 }, set: ["taxHabit"],
    tip: { k: "报税", t: "上班族不是必须报税的也可以自愿报，最多追溯 4 年，很多人能退回一部分钱。" } },
  { id: "tax", ic: "🧾", g: "money", cond: function (S) { return S.f.taxHabit; }, w: 2, t: "今年的退税到账了。", fx: { m: 600 } },
  { id: "raise", ic: "📈", g: "money", cond: function (S) { return S.job >= 2; }, w: 2, t: "年度谈话，工资涨了 3%。", fx: { m: 800, h: 2 } },
  { id: "promote", ic: "🏅", g: "people", cond: function (S) { return S.job >= 1 && S.job < 4 && S.worked >= 2; }, w: 3, chance: function (S) { return 0.12 + S.s.d / 400 + S.s.n / 500 + (S.promo || 0); },
    t: function (S) { return "你升职了：" + LIFE.jobName[S.job + 1] + "。"; }, fx: { h: 8, n: 4 }, fn: function (S) { S.job++; S.promo = 0; } },
  { id: "phdDone", ic: "🎓", g: "people", cond: function (S) { return S.f.phd && S.y >= S.phdEnd; }, once: 1, t: "博士答辩通过，戴上了同事们手工做的博士帽。", fx: { h: 12, n: 6 }, fn: function (S) { S.f.phd = false; S.job = 3; S.worked = 2; } },
  { id: "strike", ic: "🚄", g: "life", cond: function () { return true; }, w: 1, t: "德铁又罢工了。你在站台上背完了一整页德语单词。", fx: { h: -2, d: 1 } },
  { id: "late", ic: "⏱️", g: "life", cond: function () { return true; }, w: 1, t: "ICE 晚点 95 分钟。你在 DB Navigator 里申请了退款。", fx: { m: 20 },
    tip: { k: "火车晚点", t: "长途火车晚到 60 分钟以上退 25% 票价，120 分钟以上退 50%，DB Navigator 里就能申请。" } },
  { id: "homeTrip", ic: "🛫", g: "people", cond: function (S) { return S.y >= 1; }, w: 2, t: function (S) { return S.kids.length ? "全家回国过年，机票买了四张，钱包瘦了一圈。" : "回国探亲，你在国内扫码付款卡了半天，被表妹笑了一路。"; }, fx: { m: -2200, h: 8 } },
  { id: "missed", ic: "📱", g: "people", cond: function (S) { return S.y >= 3; }, w: 1, t: "老同学聚会的合影里，没有你。你点了个赞。", fx: { h: -3 } },
  { id: "where", once: 1, ic: "🌏", g: "people", cond: function (S) { return S.y >= 3; }, t: "回国时亲戚说你「变得很德国」，在德国同事说你「很中国」。你笑了笑。", fx: { h: 1 } },
  { id: "dream", once: 1, ic: "💭", g: "people", cond: function (S) { return S.s.d >= 75; }, t: "你第一次用德语做了一个梦。梦里你在跟外管局吵架，还吵赢了。", fx: { h: 5 } },
  { id: "helpNew", once: 1, ic: "🧭", g: "people", cond: function (S) { return S.y >= 6 && S.s.d >= 50; }, t: "群里新来的人发了一封看不懂的信。你三分钟就翻译好了。当年你也是这样。", fx: { n: 8, h: 4 } },
  { id: "gp", once: 1, ic: "🩺", g: "life", cond: function (S) { return S.y >= 4; }, t: "你的家庭医生退休了。你打了七家诊所，才找到愿意收新病人的。", fx: { h: -3 },
    tip: { k: "看病", t: "不急的病先看家庭医生，晚上和周末打 116 117 找值班医生，找不到医生也可以让 116 117 帮你约。" } },
  { id: "check35", once: 1, ic: "❤️", g: "life", cond: function (S) { return S.age >= 35; }, t: "35 岁生日后，你去做了第一次免费体检。一切正常。", fx: { h: 2, b: 2 },
    tip: { k: "体检", t: "公立医保 35 岁起每三年可以免费做一次健康检查（Check-up）。" } },
  { id: "rente", once: 1, ic: "📬", g: "amt", cond: function (S) { return S.age >= 27 && S.job >= 2; }, t: "你收到了第一封 Renteninformation。上面的数字让你沉默了一会儿。", fx: { h: -1 },
    tip: { k: "养老信", t: "交过 5 年养老保险、年满 27 岁后，每年会收到一封 Renteninformation，写着预计能领多少。" } },
  { id: "tuv", ic: "🔧", g: "life", cond: function (S) { return S.f.car; }, w: 1, t: "车要做 TÜV 了。修了刹车片，总算过了。", fx: { m: -350 },
    tip: { k: "TÜV", t: "私家车一般每两年做一次 Hauptuntersuchung（常说 TÜV），新车第一次是三年。" } },
  { id: "mortgage", ic: "🏦", g: "money", cond: function (S) { return S.home === "own"; }, w: 2, t: "又是一年的房贷。看着剩下的数字，你算了算还要还几年。", fx: { m: -2500, h: 1 } },
  { id: "zins", once: 1, ic: "📊", g: "money", cond: function (S) { return S.home === "own" && S.y - S.buyY >= 10; }, t: "房贷的固定利率期满了，新利率比十年前高。你又去跟银行谈了一次。", fx: { m: -3000, h: -4 },
    tip: { k: "房贷利率", t: "德国房贷常见 10 年或 15 年固定利率，期满前就可以和银行谈续约（Anschlussfinanzierung）。" } },
  { id: "houseWork", ic: "🛠️", g: "life", cond: function (S) { return S.home === "own"; }, w: 1, t: "暖气坏了。房东变成了你自己。", fx: { m: -1800, h: -2 } },
  { id: "wedding", once: 1, ic: "💍", g: "people", cond: function (S) { return S.partner && S.partnerY !== undefined && S.y - S.partnerY >= 2; }, t: "你们去 Standesamt 登记了。仪式很短，饭吃得很长。", fx: { h: 10, n: 6, m: -3000 },
    tip: { k: "登记结婚", t: "在德国结婚要先到户籍处（Standesamt）申请，外国文件通常要认证和翻译，提前几个月准备。" } },
  { id: "born", ic: "🍼", g: "people", cond: function (S) { return kidAt(S, 0); }, w: 9, t: "孩子出生了。那一夜你一秒都没睡，却一点也不困。", fx: { h: 12, m: -1500, b: -4 }, set: ["hadKid"],
    tip: { k: "Kindergeld", t: "2026 年 Kindergeld 每个孩子每月 259 欧，向 Familienkasse 申请，最多追溯 6 个月。" } },
  { id: "kita", ic: "🧸", g: "amt", cond: function (S) { return kidAt(S, 1); }, w: 9, t: function (S) { return S.s.n >= 40 ? "朋友推荐的 Kita 有了空位，孩子去了第一天就不想回家。" : "Kita 等候名单排了 14 家，最后靠 Jugendamt 找到了日托。"; }, fx: { h: 4 },
    tip: { k: "托育", t: "孩子满 1 岁起有法定的托育位置请求权，名额紧张时可以找 Jugendamt。越早上名单越好。" } },
  { id: "school1", ic: "🎒", g: "people", cond: function (S) { return kidAt(S, 6); }, w: 9, t: "开学第一天，孩子抱着比自己还高的 Schultüte。你拍了 200 张照片。", fx: { h: 8, m: -200 } },
  { id: "kidDe", ic: "🗨️", g: "people", cond: function (S) { return kidAt(S, 8); }, w: 9, t: function (S) { return (S.f.zh || S.f.zhHome) ? "孩子用中文跟爷爷奶奶视频了半小时，还教他们说「Guten Morgen」。" : "孩子开始只用德语回答你。视频时，爷爷奶奶只能笑着点头。"; }, fx: function (S) { return (S.f.zh || S.f.zhHome) ? { h: 8 } : { h: -6 }; } },
  { id: "kidHelp", ic: "📝", g: "people", cond: function (S) { return kidAt(S, 12); }, w: 9, t: "孩子帮你挑出了一封官方信里的语法错误。是信里的，不是你的。", fx: { h: 4, d: 2 } },
  { id: "kidTeen", ic: "🎧", g: "people", cond: function (S) { return kidAt(S, 15); }, w: 9, t: function (S) { return S.f.kidChose ? "孩子青春期了，但还愿意跟你聊天。你觉得当年让 TA 自己选学校是对的。" : "孩子青春期了，房门关着的时间越来越长。"; }, fx: function (S) { return S.f.kidChose ? { h: 6 } : { h: -3 }; } },
  { id: "abi", ic: "🎓", g: "people", cond: function (S) { return kidAt(S, 18); }, w: 9, t: "孩子毕业了，想去另一个城市读大学。你帮 TA 做了人生第一次 Anmeldung。", fx: { h: 6, m: -1500 } },
  { id: "parentsOld", ic: "👵", g: "people", cond: function (S) { return S.par >= 66; }, w: 2, t: "视频里，爸妈的头发又白了一些。他们总说一切都好。", fx: { h: -3 } },
  { id: "parCameLater", once: 1, ic: "🥟", g: "people", cond: function (S) { return S.f.parCame && S.kids.length; }, t: "爸妈来的那几个月，孩子学会了包饺子，你学会了放手。", fx: { h: 8 } },
  { id: "burnout", once: 1, ic: "🔋", g: "trap", cond: function (S) { return (S.grind || 0) >= 2; }, t: "连续拼了几年，你终于病倒了。医生开了六周病假。", fx: { h: -22, m: -1000, b: -18 },
    tip: { k: "病假", t: "公立保险的病假证明由医生电子传给保险（eAU），你要当天告诉老板。病假超过 6 周后由医保付病假工资（Krankengeld）。" } },
  { id: "startupOut", once: 1, ic: "🚀", g: "money", cond: function (S) { return S.f.startup && S.y - S.startupY >= 2; }, t: function (S) { return S.startupWin ? "公司活下来了，还招了第三个员工。" : "公司没撑过第二年。你关掉了它，带着教训重新找了工作。"; },
    pre: function (S, R) { S.startupWin = R() < 0.4 + S.s.n / 300; }, fx: function (S) { return S.startupWin ? { m: 40000, h: 12, n: 10 } : { m: -5000, h: -10 }; }, fn: function (S) { S.job = S.startupWin ? 5 : 3; } },
  { id: "side", once: 1, ic: "🌱", g: "money", cond: function (S) { return S.f.side && S.y >= 8; }, t: "你的副业每月能赚点零花钱了，最重要的是，你很喜欢它。", fx: { m: 3000, h: 6 } },
  { id: "vereinLater", ic: "⚽", g: "people", cond: function (S) { return S.f.verein; }, w: 1, t: "俱乐部的年度烧烤，你带去的烤串被一抢而空。", fx: { n: 4, h: 3, b: 2 } },
  { id: "friendBack", once: 1, ic: "🤝", g: "people", cond: function (S) { return S.s.n >= 50 && S.y >= 5 && S.job >= 2; }, t: "多年前你帮过的朋友内推你去了一家更好的公司。", fx: { m: 2000, h: 6 }, fn: function (S) { S.job = Math.min(5, S.job + 1); } },
  { id: "birthday", ic: "🎂", g: "people", cond: function (S) { return S.age % 10 === 0; }, w: 9, t: function (S) { return S.age + " 岁生日。在德国的第 " + S.y + " 年。同事按德国习惯，等你自己带蛋糕来。"; }, fx: { h: 3 } },
  { id: "energy", ic: "🔥", g: "money", cond: function (S) { return S.y >= 2; }, w: 1, t: "年底的水电暖结算单来了，要补 400 欧。你仔细核对了一遍。", fx: { m: -400 },
    tip: { k: "水电暖结算", t: "收到 Nebenkostenabrechnung 可以要求看原始账单，有异议在 12 个月内提出。" } },
  { id: "scam", once: 1, ic: "☎️", g: "trap", cond: function (S) { return S.y >= 1; }, t: "一个自称「警方」的中文电话让你转账核查。你挂了，转手提醒了群里所有人。", fx: { n: 3 },
    tip: { k: "电话诈骗", t: "德国警察、海关和使馆都不会打电话让你转账。挂掉，自己打 110 或官方电话核实。" } },
  { id: "garden", ic: "🍅", g: "life", cond: function (S) { return S.y >= 5; }, w: 1, t: "你在阳台种的番茄结果了。比超市的难看，比超市的好吃。", fx: { h: 4 } },
  { id: "xmas", ic: "🎄", g: "people", cond: function () { return true; }, w: 1, t: "圣诞市场上，你和朋友们一人一杯热红酒，杯子留下当了纪念。", fx: { h: 3, n: 2 } },
  { id: "spring", ic: "🌸", g: "life", cond: function () { return true; }, w: 1, t: "春天第一个晴天，全城的人都跑到草地上晒太阳。你也是。", fx: { h: 3, b: 1 } },
  { id: "depCourse", once: 1, ic: "📚", g: "people", cond: function (S) { return S.st === "dep" && S.s.d < 30; }, t: "你开始上职业德语课，为找工作做准备。", fx: { d: 10 } },
  { id: "depWork", once: 1, ic: "💼", g: "amt", cond: function (S) { return S.st === "dep" && S.y >= 1 && S.s.d >= 30; }, t: "你看清了居留卡上可以工作，投了简历，拿到了一份兼职。",
    fx: { h: 10, n: 6 }, fn: function (S) { S.job = 1; },
    tip: { k: "家属工作", t: "家庭团聚的居留通常允许工作，看清居留卡附页上关于 Erwerbstätigkeit 的写法。" } },
  { id: "depFull", once: 1, ic: "🌟", g: "people", cond: function (S) { return (S.st === "dep" || S.st === "pr") && S.job === 1 && S.y >= 3 && S.role.id === "fam"; }, t: "兼职转成了全职。你终于不只是「陪着来的那个人」了。", fx: { h: 12 }, fn: function (S) { S.job = 2; if (S.st === "dep") S.st = "work"; S.worked = 1; } },
  { id: "depPr", once: 1, ic: "🪪", g: "amt", cond: function (S) { return S.st === "dep" && S.y >= 5; }, t: "住满五年，你也拿到了自己的永居。从此不再跟另一半的居留绑在一起。", fx: { h: 10 }, fn: function (S) { S.st = "pr"; } },
  { id: "back", once: 1, ic: "🪑", g: "life", cond: function (S) { return S.job >= 2 && S.y >= 3; }, t: "久坐三年，腰开始疼了。医生给你开了六次理疗。", fx: { b: -4, m: -60 },
    tip: { k: "理疗", t: "医生开的理疗（Physiotherapie）公立医保报销，自付约 10% 加每张处方 10 欧。" } },
  { id: "pollen", once: 1, ic: "🌼", g: "life", cond: function (S) { return S.y >= 1; }, t: "来德国第二个春天，你突然开始花粉过敏，喷嚏打到同事都笑了。", fx: { b: -3, h: -2 } },
  { id: "run", ic: "🏃", g: "life", cond: function (S) { return S.s.b < 65; }, w: 2, t: "体检报告不太好看。你开始每周去森林里跑两次步。", fx: { b: 6, h: 2 } },
  { id: "teeth", ic: "🦷", g: "money", cond: function (S) { return S.y >= 1; }, w: 1, t: "一年一次洗牙，100 欧。牙医说你刷牙太用力了。", fx: { m: -100, b: 1 },
    tip: { k: "洗牙", t: "公立医保一般不包洗牙（Professionelle Zahnreinigung），不少保险会补贴一部分，可以问问自己的保险。每年看一次牙医记得盖章（Bonusheft）。" } },
  { id: "bp", once: 1, ic: "🩺", g: "life", cond: function (S) { return S.age >= 50; }, chance: function () { return 0.5; }, t: "体检查出血压偏高。你戒了夜宵，每天饭后散步半小时。", fx: { b: -5, h: -2 } },
  { id: "bike", once: 1, ic: "🚲", g: "life", cond: function (S) { return S.y >= 2 && !S.f.car; }, t: "你开始骑车上下班，风雨无阻（下冰雹除外）。", fx: { b: 6, m: 200 } },
  { id: "retireSoon", once: 1, ic: "🕰️", g: "life", cond: function (S) { return S.age >= 64; }, t: "同事们开始给你倒数退休的日子。你把工位上的绿植送给了新来的实习生。", fx: { h: 4 } }
];

/* ---------- endings ---------- */
LIFE.endings = [
  { id: "l_broke", g: "C", name: "钱包先回国了", c: "存款见底，先回国缓一缓。德国不会跑。", test: function (S) { return S.s.m < 0; } },
  { id: "l_rest", g: "C", name: "回家充个电", c: "撑不住的时候先照顾好自己。这不是失败，是休息。", test: function (S) { return S.s.h <= 0 || S.leave === "rest"; } },
  { id: "l_sick", g: "C", name: "身体先叫停了", c: "身体亮了红灯，先回家好好养着。健康比什么都重要。", test: function (S) { return S.s.b <= 0; } },
  { id: "l_family", g: "A", name: "回国，为了家", c: "在德国的这些年，教会了你什么最重要。", test: function (S) { return S.leave === "family"; } },
  { id: "l_home", g: "B", name: "带着德国经验回国", c: "学位、经验、一口德语，还有永远改不掉的周六囤货习惯。", test: function (S) { return S.leave === "home"; } },
  { id: "l_roots", g: "S", name: "在德国扎了根", c: "有家、有房、有朋友，孩子在这里长大。德国生活，有路标，也有你走出来的路。", test: function (S) { return S.f.retDE && S.home === "own" && S.kids.length && S.s.n >= 40; } },
  { id: "l_bird", g: "S", name: "两边飞的候鸟", c: "夏天在德国的湖边，冬天在老家的饭桌。两边都是家。", test: function (S) { return S.f.retBoth; } },
  { id: "l_retCN", g: "A", name: "落叶归根", c: "退休回国，带着德国的养老金和一肚子故事。", test: function (S) { return S.f.retCN; } },
  { id: "l_boss", g: "S", name: "德漂老板", c: "从刷 Termin 到自己开公司。你成了别人的「德国路标」。", test: function (S) { return S.startupWin; } },
  { id: "l_fit", g: "A", name: "退休还能爬阿尔卑斯", c: "几十年的森林散步和湖里游泳没白费。退休第一天，你去爬了山。", test: function (S) { return S.s.b >= 70; } },
  { id: "l_local", g: "A", name: "德国老炮", c: "德语流利，Verein 常客，德铁晚点再也气不到你。", test: function (S) { return S.s.d >= 70 && S.s.n >= 50; } },
  { id: "l_calm", g: "B", name: "平平淡淡在德国过完一生", c: "没有大起大落，按时下班，周末散步。这样也很好。", test: function () { return true; } }
];
