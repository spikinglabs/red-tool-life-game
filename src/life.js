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
/* Money per year comes from money.js (gross pay, tax, social insurance, rent, living costs, children). */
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

  { id: "buy", ic: "🏡", g: "money", cond: function (S) { var p = MONEY.buy(S, 0); return S.home !== "own" && S.y >= 4 && S.job >= 2 && S.s.m - 10000 >= p.costs + p.price * 0.1 && !S.f.buyAsked; }, force: true,
    title: "买房还是继续租", text: "房贷利率又变了。同事刚买了房，天天在群里晒装修。",
    opts: [
      { t: "买，扎根", set: ["buyAsked"],
        fx: function (S) { var p = MONEY.buy(S, 0); S.down = Math.min(S.s.m - 10000, Math.round(p.price * 0.2 + p.costs)); return { m: -S.down, h: 6 }; },
        fn: function (S) {
          var b = MONEY.buy(S, S.down); S.home = "own"; S.buyY = S.y; S.loan = b.loan; S.loan0 = b.loan;
          return "房价 " + Math.round(b.price / 1000) + " 千欧，税费和公证 " + Math.round(b.costs / 1000) + " 千欧，贷款 " + Math.round(b.loan / 1000) + " 千欧。签字那天，公证员念了一个小时合同。"; } },
      { t: "继续租，灵活点", fx: { h: 2 }, set: ["buyAsked"], r: "钱放着，想走随时能走。" }
    ],
    tip: { k: "买房", t: "买房除了房价，还有购房税（各州 3.5% 到 6.5%）、公证和登记约 2%，有中介还要佣金。银行通常希望这些附加费用加上至少一成房价用自己的钱付。签约前要找公证员（Notar）。" } },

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
  { id: "tax1", once: 1, ic: "🧾", g: "money", cond: function (S) { return S.job >= 2; }, t: "同事拉着你第一次报税。路费、电脑和网费都能抵，明年会退一笔回来。你决定每年都报。", fx: { h: 2 }, set: ["taxHabit"],
    tip: { k: "报税", t: "上班族不是必须报税的也可以自愿报，最多追溯 4 年，很多人能退回一部分钱。" } },
  { id: "tax", ic: "🧾", g: "money", cond: function (S) { return S.f.taxHabit; }, w: 2, t: "报税季到了。ELSTER 一晚上就填完了，你现在熟门熟路。", fx: { h: 1 } },
  { id: "raise", ic: "📈", g: "money", cond: function (S) { return S.job >= 2; }, w: 2, t: "年度谈话，工资涨了 3%。", fx: { h: 2 }, fn: function (S) { S.raise = (S.raise || 0) + 0.03; } },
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
  { id: "mortgage", ic: "🏦", g: "money", cond: function (S) { return S.home === "own"; }, w: 2, t: function (S) { return S.loan > 0 ? "看着房贷还剩 " + Math.round(S.loan / 1000) + " 千欧，你算了算还要还几年。" : "房贷还清了！你把银行的最后一封信贴在了冰箱上。"; }, fx: { h: 1 } },
  { id: "zins", once: 1, ic: "📊", g: "money", cond: function (S) { return S.home === "own" && S.y - S.buyY >= 10; }, t: "房贷的固定利率期满了，新利率比十年前高。每月还款多了一截。", fx: { h: -4 }, fn: function (S) { S.loan0 = Math.round(S.loan0 * 1.1); },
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

/* ---------- more everyday choices (v4). Many come back every few years (every: N). ---------- */
function kidIn(S, a, b) { for (var i = 0; i < S.kids.length; i++) if (S.kids[i] >= a && S.kids[i] <= b) return true; return false; }
LIFE.choices = LIFE.choices.concat([
  { id: "haft", ic: "🛡️", g: "money", cond: function (S) { return S.y <= 2; }, chance: 0.8,
    title: "要不要买 Haftpflicht", text: "室友一脸严肃：「在德国，没有私人责任险的人，就像出门不带钥匙。」一年几十欧。",
    opts: [
      { t: "买，一年几十欧换安心", fx: { m: -60 }, set: ["haft"], r: "保单打印出来，夹进了那个叫「重要文件」的文件夹。" },
      { t: "我很小心，用不着", fx: { h: 1 }, set: ["noHaft"], r: "省下的钱买了两块蛋糕。" }
    ],
    tip: { k: "私人责任险", t: "私人责任险（Private Haftpflicht）不是强制的，但很常见：弄坏别人的东西、家里漏水淹了楼下，都靠它赔。一年通常几十欧。" } },

  { id: "kitchen", ic: "🍳", g: "life", cond: function (S) { return S.home === "rent" && S.y >= 1 && S.y <= 8; }, chance: 0.7,
    title: "新家没有厨房", text: "看房时你以为是还没装好。房东说：「德国的租房，厨房是租客自己带的。」",
    opts: [
      { t: "跟上一任租客买二手的", fx: { m: -900, n: 2 }, r: "柜门有点歪，但能用。上一任租客还送了你一口锅。" },
      { t: "去宜家买新的，自己装", fx: { m: -3500, h: -4, d: 1 }, r: "装了三个周末，多出来 11 颗螺丝。" },
      { t: "先用电磁炉凑合", fx: { m: -80, h: -3, b: -2 }, r: "一个电磁炉，一个电饭煲，过了大半年。" }
    ],
    tip: { k: "租房厨房", t: "德国很多不带家具的房子连厨房都没有（ohne Einbauküche）。上一任租客常会折价卖厨房（Ablöse），付钱前写清楚包含什么。" } },

  { id: "dticket", ic: "🎫", g: "money", cond: function (S) { return S.y >= 1 && !S.f.commute; }, chance: 0.6,
    title: "以后怎么上班", text: "通勤 40 分钟。公交、自行车、开车，各有各的好。",
    opts: [
      { t: "办 Deutschlandticket", fx: { m: -760, n: 1 }, set: ["commute", "dt"], r: "全国的短途公交随便坐，周末说走就走。" },
      { t: "买辆好自行车", fx: { m: -900, b: 6 }, set: ["commute", "bikeC"], r: "腿粗了一圈，雨衣成了你最常穿的外套。" },
      { t: "开车", need: function (S) { return S.f.car; }, fx: { m: -2400, h: 2 }, set: ["commute"], r: "早上堵在 A 字头的高速上听播客。" }
    ],
    tip: { k: "德国票", t: "Deutschlandticket 2026 年每月 63 欧，全国短途公交和区域火车都能坐，按月订阅，可以月月取消。很多公司会补贴（Jobticket）。" } },

  { id: "vacation", ic: "🏖️", g: "life", cond: function (S) { return S.y >= 1 && S.job >= 1; }, every: 3, chance: 0.6,
    title: "今年的年假怎么过", text: "同事三月就把八月的假请好了。你的日历还是一片空白。",
    opts: [
      { t: "回国三周", fx: { m: -2500, h: 8, n: -2 }, r: "吃遍了想念的馆子，回来胖了三公斤。" },
      { t: "去南欧的海边", fx: { m: -1800, h: 10, b: 3 }, r: "晒黑了，同事说你终于像休过假的人了。" },
      { t: "在家躺两周", fx: { h: 5, b: 2 }, r: "睡到自然醒，阳台上的番茄红了。" },
      { t: "不休了，攒着", fx: { m: 300, h: -6, b: -3 }, r: "年底 HR 提醒你，假期快过期了。" }
    ],
    tip: { k: "年假", t: "法律规定每周上五天班的人每年至少有 20 天带薪年假，很多公司给 25 到 30 天。没休完的假一般当年作废，有特殊原因才能顺延到第二年 3 月 31 日前。" } },

  { id: "sick", ic: "🤒", g: "life", cond: function (S) { return S.job >= 2; }, every: 4, chance: 0.5,
    title: "发烧 38.5 度", text: "明天有个重要的会。你躺在床上犹豫要不要请假。",
    opts: [
      { t: "请病假，好好休息", fx: { b: 4, h: 2 }, r: "医生开了三天病假，电子病假单直接发到了公司。" },
      { t: "在家开着摄像头开会", fx: { b: -4, n: 2 }, r: "会开完了，你也烧到了 39 度。" },
      { t: "吃片药，去公司", fx: { b: -8, n: -3 }, r: "同事们默默地离你远了一点。第二周整个组都病了。" }
    ],
    tip: { k: "请病假", t: "生病第 4 天起要有医生的病假证明（AU），公司也可以要求第 1 天就交。现在医生直接电子传给医保，公司去医保那里查。" } },

  { id: "credit", ic: "🗂️", g: "people", cond: function (S) { return S.job >= 2; }, every: 6, chance: 0.4,
    title: "功劳被抢了", text: "你做了三个月的方案，同事在会上讲成了自己的主意。",
    opts: [
      { t: "会后单独找 TA 聊", fx: { n: 3, h: -2 }, r: "TA 有点尴尬，下次汇报时提了你的名字。" },
      { t: "在下次会上用德语讲清楚", need: function (S) { return S.s.d >= 50; }, fx: { n: 4, h: 3 }, r: "你把时间线讲得一清二楚。老板记住你了。", fn: function (S) { S.promo = (S.promo || 0) + 0.08; } },
      { t: "算了，不想惹事", fx: { h: -5 }, r: "那个周末你吃了一整盒冰淇淋。" }
    ] },

  { id: "headhunt", ic: "📞", g: "money", cond: function (S) { return S.job >= 3 && S.worked >= 2; }, every: 5, chance: 0.4,
    title: "猎头打来电话", text: "另一个城市的公司，工资高 20%，要尽快答复。",
    opts: [
      { t: "跳！", fx: { n: -6, h: -3, m: -1500 }, r: "新公司，新同事，又是一次搬家。工资涨了 15%。", fn: function (S) { S.worked = 0; S.raise = (S.raise || 0) + 0.15; } },
      { t: "拿 offer 跟老板谈涨薪", need: function (S) { return S.s.d >= 40 || S.s.n >= 50; }, fx: { h: 2 }, r: "老板沉默了五秒，然后说「我们看看」。下个月工资涨了 6%。", fn: function (S) { S.raise = (S.raise || 0) + 0.06; } },
      { t: "留下，现在挺好", fx: { h: 4 }, r: "你挂了电话，去茶水间泡了杯茶。" }
    ] },

  { id: "kurs", ic: "🧑‍🏫", g: "people", cond: function (S) { return S.job >= 2; }, every: 4, chance: 0.4,
    title: "五天的进修假", text: "人事说今年你还有进修假可以用，课自己挑。",
    opts: [
      { t: "学数据分析", fx: { m: -300, h: -1 }, r: "Excel 透视表之后，你学会了 Python。", fn: function (S) { S.promo = (S.promo || 0) + 0.1; } },
      { t: "德语强化班", fx: { d: 6, m: -200 }, r: "五天全德语，第五天你开始用德语自言自语。" },
      { t: "急救和心理健康课", fx: { b: 3, h: 4, n: 2 }, r: "你成了办公室的急救员，抽屉里多了一个急救包。" }
    ],
    tip: { k: "进修假", t: "大多数联邦州有 Bildungsurlaub，一般每年 5 个工作日带薪进修，巴伐利亚和萨克森没有。要提前向公司申请，课程要经过认可。" } },

  { id: "elternzeit", ic: "👶", g: "people", cond: function (S) { return S.partner && kidAt(S, 0); }, every: 1, force: true,
    title: "Elternzeit 怎么分", text: "孩子出生了。两个人的工作、收入和睡眠，要一起重新安排。",
    opts: [
      { t: "你休 12 个月", fx: { m: -4000, h: 6, n: -3 }, r: "你成了附近游乐场的常客，认识了所有推婴儿车的邻居。" },
      { t: "两个人各休 7 个月", fx: { m: -3000, h: 8 }, r: "两个人都换过尿布、熬过夜，也都知道对方有多累。" },
      { t: "你只休 2 个月", fx: { m: -1000, h: -2, b: -2 }, r: "回去上班的第一天，你在工位上看了半小时孩子的照片。" }
    ],
    tip: { k: "Elterngeld", t: "父母金（Elterngeld）一般是产前净收入的 65% 到 67%，每月 300 到 1800 欧。基础版最多 14 个月，两人都要休才能拿满。每人最多可以休 3 年 Elternzeit。" } },

  { id: "kidHobby", ic: "⚽", g: "people", cond: function (S) { return kidIn(S, 6, 13); }, every: 3, chance: 0.6,
    title: "孩子周末学什么", text: "同学们周六都有安排。孩子问你：「我能学点什么？」",
    opts: [
      { t: "去 Verein 踢球", fx: { m: -200, n: 5, h: 2 }, r: "每周六你站在场边喊加油，和其他家长成了朋友。" },
      { t: "学钢琴", fx: { m: -1400, h: -1 }, r: "家里每天傍晚响起同一首练习曲。" },
      { t: "周末中文学校", fx: { m: -500, h: -2 }, set: ["zhWeekend"], r: "孩子抱怨周六不能睡懒觉，但写会了自己的中文名字。" },
      { t: "什么都不报，自己玩", fx: { h: 4 }, r: "孩子在院子里挖了一个坑，说是在找恐龙。" }
    ] },

  { id: "phone", ic: "📱", g: "people", cond: function (S) { return kidIn(S, 10, 12); }, chance: 0.7,
    title: "孩子想要手机", text: "「全班只有我没有手机！」你怀疑这句话不太准确。",
    opts: [
      { t: "给，但一起定规则", fx: { m: -250, h: 2 }, r: "冰箱上贴了一张全家签字的「手机约定」。" },
      { t: "13 岁再说", fx: { h: -3 }, r: "孩子摔门了。第二天又好了。" },
      { t: "给一个只能打电话的老手机", fx: { m: -40, h: 1 }, r: "孩子说这是「古董」，但每天都带着。" }
    ] },

  { id: "grandHelp", ic: "🧳", g: "people", cond: function (S) { return S.kids.length > 0 && kidIn(S, 0, 4) && S.par < 72; }, chance: 0.6,
    title: "爸妈想来帮忙带娃", text: "视频里妈妈说：「我们来住一阵吧，帮你们看孩子。」",
    opts: [
      { t: "办探亲签证，来住三个月", fx: { m: -2500, h: 6, b: 2 }, r: "家里每天都有热饭。孩子学会了几句家乡话。" },
      { t: "心领了，我们自己行", fx: { h: -3, b: -3 }, r: "你们俩轮流熬夜，黑眼圈像熊猫。" }
    ],
    tip: { k: "探亲签证", t: "父母来德国短期探亲用申根签证，180 天内最多停留 90 天。一般需要邀请函和覆盖申根的旅行医保。" } },

  { id: "etf", ic: "📈", g: "money", cond: function (S) { return S.job >= 2 && S.y >= 2 && S.s.m >= 12000; }, chance: 0.6,
    title: "钱放哪里", text: "同事午饭时都在聊 ETF 和定投。你的钱一直躺在活期账户里。",
    opts: [
      { t: "开一个每月定投计划", fx: { h: 1 }, set: ["etf"], r: "你设好了每月自动扣款，然后删掉了看行情的 App。" },
      { t: "放 Tagesgeld 吃利息", fx: { m: 300 }, r: "利息不多，但很安心。" },
      { t: "先不管", fx: {}, r: "钱还躺在那里。" }
    ],
    tip: { k: "理财免税额", t: "利息、分红这类投资收益，每人每年有 1000 欧免税额（Sparerpauschbetrag），要在银行或券商那里填 Freistellungsauftrag。游戏不构成投资建议。" } },

  { id: "kirche", ic: "⛪", g: "money", cond: function (S) { return S.job >= 2 && S.y >= 1; }, chance: 0.4,
    title: "工资单上多了一项", text: "仔细看工资单，有一项 Kirchensteuer。原来登记住址时，宗教那一栏填错了。",
    opts: [
      { t: "去改登记", fx: { m: -30, h: -2 }, r: "跑了一趟户籍处，从下个月起这一项没了。" },
      { t: "不管了", fx: {}, set: ["church"], r: "从此每年多交所得税的 9%。年终结算里会多一行。" }
    ],
    tip: { k: "教会税", t: "登记为教会成员的人要交教会税，是所得税的 8%（巴伐利亚、巴符）或 9%（其他州）。退出要去户籍处或地方法院办理。" } },

  { id: "neighbor", ic: "🚪", g: "people", cond: function (S) { return S.y >= 1; }, every: 6, chance: 0.4,
    title: "楼下邻居的纸条", text: "门上贴了一张纸条：「晚上十点以后请不要用洗衣机。」",
    opts: [
      { t: "送一盒巧克力，道歉", fx: { m: -10, n: 4, d: 1 }, r: "邻居后来帮你收了好几次快递。" },
      { t: "敲门，一起喝杯咖啡", need: function (S) { return S.s.d >= 35; }, fx: { n: 7, d: 2 }, r: "原来 TA 早上五点要上班。你们聊了一小时。" },
      { t: "当没看见", fx: { n: -4, h: -2 }, r: "楼道里碰见时，空气都是冷的。" }
    ],
    tip: { k: "安静时间", t: "很多房子的 Hausordnung 规定晚上 22 点到早上 6 点、以及周日要安静。具体看你的租房合同和楼里的规定。" } },

  { id: "eigenbedarf", ic: "📦", g: "life", cond: function (S) { return S.home === "rent" && S.y >= 3; }, every: 8, chance: 0.3,
    title: "房东要收回房子", text: "一封挂号信：房东的孩子要搬回来住，请你们在法定期限后搬走。",
    opts: [
      { t: "找 Mieterverein 帮忙看信", fx: { m: 1400, h: 2, d: 2 }, r: "律师帮你看了，理由成立，但房东多给了你几个月，还付了一笔搬家补偿。" },
      { t: "马上开始找房", fx: { m: -2000, h: -8, b: -2 }, r: "看了 23 套房，终于签下了一套。离公司更远了。" }
    ],
    tip: { k: "房东自住", t: "房东可以因为自己或家人要住（Eigenbedarf）解约，但要写明理由，并遵守通知期（租得越久越长，最长 9 个月）。租客协会（Mieterverein）交年费就能做法律咨询。" } },

  { id: "pet", ic: "🐾", g: "life", cond: function (S) { return S.y >= 3 && S.home !== "wg" && !S.f.pet; }, chance: 0.35,
    title: "要不要养只宠物", text: "动物收容所（Tierheim）的网站上，有一只看着你的眼睛。",
    opts: [
      { t: "领养一只狗", fx: { m: -500, h: 8, b: 3 }, set: ["pet", "dog"], r: "领养前要面谈、家访，还要上狗狗课。现在你每天走一万步。" },
      { t: "领养一只猫", fx: { m: -300, h: 7 }, set: ["pet", "cat"], r: "它第一天就霸占了你的键盘。" },
      { t: "再想想", fx: {}, set: ["pet"], r: "你把网页加入了收藏夹。" }
    ],
    tip: { k: "养狗", t: "在德国养狗要交狗税（Hundesteuer），金额各城市不同，部分州还要求狗狗责任险。去收容所领养一般要面谈、签合同、付一笔领养费。" } },

  { id: "creator", ic: "📸", g: "people", cond: function (S) { return S.y >= 2 && !S.f.creatorAsked; }, chance: 0.4,
    title: "把德国生活发到网上？", text: "你的「德国踩坑笔记」在朋友圈很受欢迎。朋友说：「发小红书吧！」",
    opts: [
      { t: "认真做，每周更新", fx: { h: -3, n: 6 }, set: ["creatorAsked", "creator"], r: "第一篇 12 个赞，其中 3 个是你自己的小号。" },
      { t: "想起来就发一篇", fx: { n: 2, h: 2 }, set: ["creatorAsked"], r: "你的主页成了一本随手写的日记。" },
      { t: "算了，留着自己看", fx: {}, set: ["creatorAsked"], r: "备忘录里的踩坑清单越写越长。" }
    ] },

  { id: "volunteer", ic: "🤝", g: "people", cond: function (S) { return S.y >= 6 && S.s.d >= 45; }, chance: 0.4,
    title: "社区找志愿者", text: "社区中心找人帮刚来的新移民看信、陪他们去政府办事。",
    opts: [
      { t: "每月去两次", fx: { n: 10, h: 6, m: -50 }, set: ["volunteer"], r: "第一次陪人去外管局，你比当事人还紧张。" },
      { t: "在群里帮忙回答问题", fx: { n: 4, h: 2 }, r: "你的回答被置顶了。" },
      { t: "最近太忙了", fx: {}, r: "你把海报拍下来，说等有空。" }
    ] },

  { id: "vote", ic: "🗳️", g: "amt", cond: function (S) { return S.st === "cit"; }, chance: 0.9,
    title: "第一次在德国投票", text: "信箱里有一张投票通知书（Wahlbenachrichtigung）。",
    opts: [
      { t: "先做一遍 Wahl-O-Mat", fx: { d: 3, h: 3 }, r: "38 道题做完，你比很多老德国人还清楚各党的立场。" },
      { t: "邮寄投票", fx: { h: 2 }, r: "你仔细折好选票，投进了黄色的邮筒。" },
      { t: "周日去投票站", fx: { h: 4, n: 2 }, r: "投票站在孩子的学校里。投完顺手买了家长会卖的蛋糕。" }
    ],
    tip: { k: "投票", t: "德国国籍的公民可以在联邦、州和地方选举投票；欧盟公民可以投地方和欧洲议会选举。Wahl-O-Mat 是联邦政治教育中心做的立场对比工具。" } },

  { id: "karneval", ic: "🎭", g: "life", cond: function (S) { return ["科隆", "杜塞尔多夫", "波恩", "亚琛"].indexOf(S.city.k) >= 0 && S.y >= 1; }, chance: 0.6,
    title: "11 月 11 日 11 点 11 分", text: "同事们穿着奇装异服来上班。「今年 Karneval 你扮什么？」",
    opts: [
      { t: "扮成一个 Termin", fx: { n: 8, h: 6, m: -40 }, r: "你在胸前贴了一张「已约满」。全场最佳。" },
      { t: "跟着去游行接糖", fx: { n: 4, h: 4, b: -1 }, r: "你接到了 2 公斤糖果和一束花。" },
      { t: "在家关窗躲着", fx: { h: -1 }, r: "窗外的歌声一直唱到半夜。" }
    ] },

  { id: "diet", ic: "🥗", g: "life", cond: function (S) { return S.s.b < 55 && S.age >= 30; }, every: 5, chance: 0.7,
    title: "医生的建议", text: "家庭医生看了你的化验单：「少熬夜，多运动，盐少一点。」",
    opts: [
      { t: "认真照做", fx: { b: 10, h: -2 }, r: "三个月后复查，医生点了点头。" },
      { t: "买了一个运动手环", fx: { m: -150, b: 4 }, r: "手环每小时提醒你站起来。你站起来，然后又坐下了。" },
      { t: "下次再说", fx: { b: -3 }, r: "你把化验单塞进了抽屉。" }
    ] },

  { id: "midlife", ic: "🌄", g: "life", cond: function (S) { return S.age >= 44 && S.age <= 52; }, chance: 0.5,
    title: "45 岁了", text: "某天早上刮胡子或者化妆时，你忽然想：「就这样了吗？」",
    opts: [
      { t: "去走一段 Jakobsweg", fx: { m: -1500, b: 6, h: 10 }, r: "走了 300 公里，脚上起了泡，脑子却清楚了。" },
      { t: "学一门乐器", fx: { m: -800, h: 6 }, r: "你报了大提琴课，班上其他学生都是十岁。" },
      { t: "什么都不变，挺好", fx: { h: 3 }, r: "你泡了杯茶，觉得现在的日子也不错。" }
    ] },

  { id: "flohmarkt", ic: "🧺", g: "life", cond: function (S) { return S.y >= 2; }, every: 5, chance: 0.35,
    title: "家里东西太多了", text: "地下室堆满了箱子，有一半你都不记得装了什么。",
    opts: [
      { t: "周末去跳蚤市场摆摊", fx: { m: 180, n: 4, d: 2 }, r: "砍价全用德语。最后连箱子都卖掉了。" },
      { t: "放到 Kleinanzeigen 上", fx: { m: 250, h: -2 }, r: "17 个人问「还在吗」，只有 1 个人真来了。" },
      { t: "放门口写「zu verschenken」", fx: { n: 2, h: 3 }, r: "半小时后，东西全被邻居们领走了。" }
    ] }
]);

/* ---------- more automatic events (v4) ---------- */
LIFE.autos = LIFE.autos.concat([
  { id: "pfand", once: 1, ic: "🍾", g: "life", cond: function (S) { return S.y === 0; }, t: "你攒了一整袋空瓶子，在超市的回收机里换回了 6 欧。", fx: { m: 6, h: 2 },
    tip: { k: "Pfand", t: "饮料瓶和罐子大多有押金（Pfand），一次性瓶罐 0.25 欧，超市的回收机就能退。" } },
  { id: "elster", once: 1, ic: "🔐", g: "amt", cond: function (S) { return S.y >= 1 && S.job >= 2; }, t: "你注册了 ELSTER 报税账户。激活码是寄信来的，又等了两周。", fx: { d: 1, h: -1 },
    tip: { k: "ELSTER", t: "在网上报税用官方的 ELSTER，注册后激活码会邮寄到家，大约要一到两周。" } },
  { id: "nebenkosten", ic: "🧾", g: "money", cond: function (S) { return S.home === "rent" && S.y >= 1; }, w: 1, t: function (S) { return S.y % 2 ? "年度 Nebenkosten 结算到了：要补交 380 欧。" : "年度 Nebenkosten 结算到了：退回 120 欧！"; }, fx: function (S) { return { m: S.y % 2 ? -380 : 120, h: S.y % 2 ? -2 : 2 }; },
    tip: { k: "杂费结算", t: "房东每年要给一份 Nebenkostenabrechnung，必须在结算期结束后 12 个月内寄到。看不懂可以请租客协会帮忙查。" } },
  { id: "handwerker", ic: "🔧", g: "life", cond: function (S) { return S.y >= 1; }, w: 1, t: "水龙头坏了。最早的维修师傅约在 6 周后。你学会了在 YouTube 上自己修。", fx: { h: -2, d: 1 } },
  { id: "paket", ic: "📦", g: "life", cond: function () { return true; }, w: 1, t: "快递单上写着「已放在邻居处」。你挨家挨户敲门，在四楼找到了它。", fx: { n: 2 } },
  { id: "vertrag", once: 1, ic: "📶", g: "money", cond: function (S) { return S.y >= 2; }, t: "手机合约到期，你发现它自动续了。好在现在提前一个月就能取消。", fx: { m: -60 },
    tip: { k: "合约续约", t: "2021 年 12 月起，手机、网络合约过了最短期限、自动续约之后，可以随时取消，提前一个月通知就行。" } },
  { id: "heat", ic: "🥵", g: "life", cond: function (S) { return S.y >= 1; }, w: 1, t: "热浪来了，35 度，家里没有空调。你买了一台电风扇，排了很久才买到。", fx: { h: -3, b: -2, m: -60 } },
  { id: "rain", ic: "🌧️", g: "life", cond: function (S) { return S.home === "own"; }, w: 1, t: "暴雨过后，地下室进水了。你和邻居一起拿桶往外舀了一晚上。", fx: { m: -800, n: 3, b: -1 } },
  { id: "spargel", ic: "🌱", g: "life", cond: function (S) { return S.y >= 1; }, w: 1, t: "白芦笋季到了，路边都是卖 Spargel 的小摊。你终于学会了配 Hollandaise 酱。", fx: { h: 3, m: -25 } },
  { id: "glueh", ic: "🍷", g: "people", cond: function (S) { return S.y >= 1; }, w: 1, t: "和同事去圣诞市场喝热红酒。杯子押金 3 欧，你把杯子留下当了纪念。", fx: { n: 3, h: 3, m: -10 } },
  { id: "sommerfest", ic: "🎪", g: "people", cond: function (S) { return S.job >= 2; }, w: 1, t: "公司夏日派对上，你和老板聊了一晚上烧烤。", fx: { n: 4, h: 2 } },
  { id: "bruecke", ic: "🗓️", g: "life", cond: function (S) { return S.job >= 2; }, w: 1, t: "你把 Brückentag 和公众假期连在一起，用 3 天年假休了 9 天。", fx: { h: 5, b: 1 } },
  { id: "aufenthalt", ic: "🪪", g: "amt", cond: function (S) { return S.st === "work" || S.st === "dep"; }, w: 1, t: "居留卡要延期了。外管局的邮件三周后才回，好在旧卡到期前拿到了新卡。", fx: { h: -4 },
    tip: { k: "居留延期", t: "居留到期前就要申请延期，最好提前几个月。按时递交申请后，就算还没批下来，一般也会给一张证明（Fiktionsbescheinigung）让你合法停留。" } },
  { id: "steuerklasse", once: 1, ic: "💶", g: "money", cond: function (S) { return S.used && S.used.a_wedding; }, t: "结婚后，你们研究了好几个晚上的税卡组合。", fx: { m: 600, d: 1 },
    tip: { k: "税卡", t: "结婚后夫妻可以选 IV/IV 或 III/V 这类税卡组合（Steuerklasse），只影响每月预扣，年底报税时会多退少补。" } },
  { id: "haftUse", once: 1, ic: "💥", g: "money", cond: function (S) { return S.f.haft || S.f.noHaft; }, chance: function () { return 0.5; }, t: function (S) { return S.f.haft ? "你不小心把朋友的笔记本电脑碰到了地上。责任险赔了，你只交了一封邮件。" : "你不小心把朋友的笔记本电脑碰到了地上。没有责任险，你自己掏了钱。"; }, fx: function (S) { return S.f.haft ? { h: 2 } : { m: -900, h: -3 }; } },
  { id: "dogWalk", ic: "🐕", g: "life", cond: function (S) { return S.f.dog; }, w: 3, t: "每天早晚遛狗，风雨无阻。公园里遛狗的人都认识你了。", fx: { b: 4, n: 3, h: 2, m: -600 } },
  { id: "catLife", ic: "🐈", g: "life", cond: function (S) { return S.f.cat; }, w: 2, t: "猫把你买的猫窝当成了摆设，天天睡在纸箱里。", fx: { h: 4, m: -400 } },
  { id: "creatorUp", ic: "📸", g: "people", cond: function (S) { return S.f.creator; }, w: 3, t: function (S) { return S.s.n >= 60 ? "你那篇「德国看病全流程」火了，私信里全是感谢。" : "你又更新了一篇，涨了 30 个粉。"; }, fx: { n: 4, h: 2 } },
  { id: "etfUp", ic: "📈", g: "money", cond: function (S) { return S.f.etf; }, w: 3, t: "今年行情不错，定投账户涨了一截。", fx: { m: 2500, h: 2 } },
  { id: "etfDown", ic: "📉", g: "money", cond: function (S) { return S.f.etf; }, w: 1, t: "今年行情很差，账户一片绿。你忍住了没有卖。", fx: { m: -1500, h: -3 } },
  { id: "dtTrip", ic: "🚆", g: "life", cond: function (S) { return S.f.dt; }, w: 2, t: "周末拿着德国票坐区域火车去了一个小镇，一分钱车票都没多花。", fx: { h: 4 } },
  { id: "bikeRain", ic: "🚲", g: "life", cond: function (S) { return S.f.bikeC; }, w: 2, t: "骑车上班第三年，你已经能分辨十几种雨了。", fx: { b: 3, h: -1 } },
  { id: "laterne", ic: "🏮", g: "people", cond: function (S) { return kidIn(S, 3, 7); }, w: 2, t: "11 月的 Laternenumzug，孩子提着自己做的灯笼，跟着唱了一路歌。", fx: { h: 5, n: 2 } },
  { id: "kidBday", ic: "🎂", g: "people", cond: function (S) { return kidIn(S, 4, 10); }, w: 2, t: "孩子的生日派对来了 12 个小朋友，你们家客厅变成了战场。", fx: { h: 3, n: 4, m: -150 } },
  { id: "elternabend", ic: "🏫", g: "amt", cond: function (S) { return kidIn(S, 6, 16); }, w: 1, t: function (S) { return S.s.d >= 50 ? "家长会上你听懂了 90%，还举手问了个问题。" : "家长会开了两小时，你听懂了「下周带拖鞋」。"; }, fx: { d: 2 } },
  { id: "klassenfahrt", ic: "🚌", g: "money", cond: function (S) { return kidIn(S, 9, 16); }, w: 1, t: "孩子的 Klassenfahrt 要交 380 欧。孩子回来晒黑了，还交到了好朋友。", fx: { m: -380, h: 2 } },
  { id: "spange", once: 1, ic: "🦷", g: "money", cond: function (S) { return kidIn(S, 10, 13); }, t: "牙医说孩子要戴牙套。医保报一部分，家里还是要出一笔。", fx: { m: -1200 },
    tip: { k: "儿童牙套", t: "18 岁以下矫正牙齿，公立医保在一定严重程度以上会承担，通常先由家长垫付 20%（第二个孩子 10%），治疗顺利完成后退还。" } },
  { id: "kidCorrect", once: 1, ic: "🗣️", g: "people", cond: function (S) { return kidIn(S, 6, 12); }, t: "孩子开始纠正你的德语发音：「不是 Brötchen，是 Bröööt-chen！」", fx: { h: 3, d: 2 } },
  { id: "kidSick", ic: "🤧", g: "life", cond: function (S) { return kidIn(S, 1, 6); }, w: 2, t: "Kita 的病毒又带回家了。全家轮流发烧了两周。", fx: { b: -4, h: -3 },
    tip: { k: "孩子生病请假", t: "孩子生病需要照顾时，有法定医保的父母可以请 Kinderkrankentage，由医保发 Kinderkrankengeld，需要医生开证明。" } },
  { id: "kidOut", once: 1, ic: "🏡", g: "people", cond: function (S) { return kidIn(S, 19, 21); }, t: "孩子搬出去住了。你站在空房间门口，想起 Schultüte 的那一天。", fx: { h: -4, m: 1500 } },
  { id: "kidCall", ic: "📞", g: "people", cond: function (S) { return kidIn(S, 20, 60); }, w: 2, t: "孩子周日打来视频电话，三种语言混着说。", fx: { h: 4 } },
  { id: "grandVideo", ic: "📹", g: "people", cond: function (S) { return S.kids.length > 0 && S.par < 85; }, w: 1, t: "每周日早上，孩子和国内的爷爷奶奶或外公外婆视频。屏幕两边都在笑。", fx: { h: 3 } },
  { id: "par80", once: 1, ic: "🎉", g: "people", cond: function (S) { return S.par >= 80; }, t: "爸妈 80 大寿，你请了两周假回国。全家拍了一张大合照。", fx: { m: -2500, h: 8 } },
  { id: "skin", once: 1, ic: "🔍", g: "life", cond: function (S) { return S.age >= 35; }, t: "你去做了皮肤癌筛查。医生拿放大镜看了你全身的痣，一切正常。", fx: { b: 2 },
    tip: { k: "皮肤癌筛查", t: "公立医保 35 岁起每两年可以免费做一次皮肤癌筛查（Hautkrebs-Screening）。" } },
  { id: "glasses", once: 1, ic: "👓", g: "life", cond: function (S) { return S.age >= 45; }, t: "看菜单要把手机拿远一点了。你配了第一副老花镜。", fx: { m: -250, b: -1 } },
  { id: "flu", ic: "💉", g: "life", cond: function (S) { return S.age >= 60; }, w: 2, t: "秋天去家庭医生那里打了流感疫苗。", fx: { b: 3 },
    tip: { k: "流感疫苗", t: "德国疫苗委员会（STIKO）建议 60 岁以上的人每年秋天打流感疫苗，公立医保支付。" } },
  { id: "sperr", ic: "🛋️", g: "life", cond: function (S) { return S.y >= 1; }, w: 1, t: "Sperrmüll 日，你在路边捡到了一把很好的椅子。邻居说那是 70 年代的设计款。", fx: { h: 3 } },
  { id: "klein", once: 1, ic: "🌻", g: "life", cond: function (S) { return S.y >= 8 && S.home !== "own"; }, t: "你排了五年的 Kleingarten 终于轮到了。周末种菜，平日浇水。", fx: { h: 8, b: 4, m: -400, n: 3 } },
  { id: "volunteerLater", ic: "🤝", g: "people", cond: function (S) { return S.f.volunteer; }, w: 2, t: "你陪过的那家人发来消息：他们的孩子也上学了。", fx: { h: 6, n: 3 } },
  { id: "promoRumor", ic: "☕", g: "people", cond: function (S) { return S.job >= 2 && S.s.n >= 50; }, w: 1, t: "茶水间的消息比内部邮件早一周。你提前知道了部门重组的事。", fx: { n: 2, h: 1 } }
]);

/* ---------- weekends with kids (v5). Places are real ones listed on Allo Outings (Dec 2026). ---------- */
LIFE.kidSpots = {
  "科隆": "去了巧克力博物馆，出来时孩子满脸都是巧克力",
  "柏林": "去了 Tierpark，看完大象又看了长颈鹿",
  "慕尼黑": "去了 Hellabrunn 动物园，孩子在火烈鸟前面站了半小时",
  "汉堡": "去了免费的动物学博物馆，孩子对着一屋子动物标本问了一百个问题",
  "斯图加特": "去了 Wilhelma，孩子最喜欢狐獴",
  "杜塞尔多夫": "去了莱茵河边的游乐场，孩子玩沙玩到天黑",
  "波恩": "沿着莱茵河骑车，孩子坐在后座数船",
  "埃森": "去了 Grugapark，看动物、玩水、吃冰淇淋，一天就过去了",
  "伍珀塔尔": "坐了一趟悬挂火车，孩子说比过山车还酷"
};
LIFE.choices = LIFE.choices.concat([
  { id: "weekend", ic: "🛝", g: "people", cond: function (S) { return kidIn(S, 2, 12); }, every: 2, chance: 0.7,
    title: "周末带娃去哪放电", text: "周六早上七点，孩子已经穿好鞋站在门口了。",
    opts: [
      { t: "附近的游乐场，免费", fx: { h: 3, b: 3, n: 2 }, r: "沙坑、秋千、滑梯轮了三遍。你和旁边的家长聊成了朋友。" },
      { t: "城里最有名的那个地方", fx: { m: -45, h: 6 }, r: "", fn: function (S) { return (LIFE.kidSpots[S.city.k] || "去了城里的动物园，孩子回家画了一晚上长颈鹿") + "。"; } },
      { t: "去郊外的农场", fx: { m: -20, h: 5, b: 2 }, r: "摸了小羊，在农场小店买了鸡蛋，回来的路上孩子在车里睡着了。" },
      { t: "在家休息一天", fx: { h: -2, b: 2 }, r: "孩子把沙发垫搭成了城堡，你在城堡里睡了个午觉。" }
    ],
    tip: { k: "带娃去处", t: "很多城市的游乐场、公园和图书馆活动都免费。想找附近的游乐场、农场、室内乐园和这周末的亲子活动，可以在小红书搜「小鹿出游」。" } },

  { id: "rainy", ic: "🌧️", g: "people", cond: function (S) { return kidIn(S, 1, 9); }, every: 3, chance: 0.6,
    title: "又下雨了", text: "连下三天雨，孩子在家里跑圈，你听见楼下邻居的叹气声。",
    opts: [
      { t: "去图书馆看绘本影院", fx: { d: 2, h: 4 }, r: "Bilderbuchkino 把绘本投在大屏幕上讲。孩子学会了三个新词，你也是。" },
      { t: "去室内游乐场蹦床", fx: { m: -35, h: 3, b: 2 }, r: "孩子蹦了两个小时，回家倒头就睡。" },
      { t: "穿上雨裤去踩水坑", fx: { h: 5, b: 3, m: -30 }, r: "德国人说：没有坏天气，只有不合适的衣服。你们俩都成了泥人。" }
    ],
    tip: { k: "图书馆", t: "很多城市图书馆有免费的讲故事、绘本影院（Bilderbuchkino）和作业辅导，儿童借书证常常免费或很便宜。" } },

  { id: "ferien", ic: "🏕️", g: "people", cond: function (S) { return kidIn(S, 6, 13); }, every: 3, chance: 0.6,
    title: "暑假六周怎么办", text: "学校放六周，你们的年假加起来也不够。",
    opts: [
      { t: "报城市的假期营", fx: { m: -400, h: 3, n: 3 }, r: "孩子学会了搭帐篷和划独木舟，晒得黝黑。" },
      { t: "两个人轮流请假", need: function (S) { return S.partner; }, fx: { h: -2, b: -1 }, r: "整个夏天你们像接力赛一样交接孩子。" },
      { t: "全家回国过暑假", fx: { m: -4500, h: 8 }, r: "孩子在外婆家吃胖了，中文也变好了。" }
    ],
    tip: { k: "假期托管", t: "德国暑假一般 6 周，各州时间错开。城市、教会和 Verein 会办假期活动和托管（Ferienbetreuung、Ferienprogramm），名额常常几个月前就抢光。" } }
]);
LIFE.autos = LIFE.autos.concat([
  { id: "seepferd", once: 1, ic: "🏊", g: "life", cond: function (S) { return kidIn(S, 5, 7); }, t: "排了半年的游泳课，孩子终于拿到了 Seepferdchen 小海马徽章，缝在了泳衣上。", fx: { h: 6, m: -150 },
    tip: { k: "学游泳", t: "Seepferdchen 是孩子的第一个游泳徽章。游泳课常常要排很久，最好提前报名。" } },
  { id: "playFriends", ic: "🛝", g: "people", cond: function (S) { return kidIn(S, 1, 6); }, w: 2, t: "在游乐场认识的家长拉了一个群，周末约好一起去公园。", fx: { n: 4, h: 2 } },
  { id: "wasser", ic: "💦", g: "life", cond: function (S) { return kidIn(S, 2, 8); }, w: 1, t: "夏天最热的那天，你们在免费的戏水游乐场待了一下午。", fx: { h: 3, b: 2 } },
  { id: "strawberry", ic: "🍓", g: "life", cond: function (S) { return kidIn(S, 2, 10); }, w: 1, t: "去田里自己摘草莓。孩子摘一颗吃一颗，最后按重量付钱时你笑了。", fx: { h: 4, m: -18 } },
  { id: "karussell", ic: "🎠", g: "people", cond: function (S) { return kidIn(S, 2, 9); }, w: 1, t: "圣诞市场上，孩子坐了五圈旋转木马，你喝了一杯儿童热饮。", fx: { h: 3, m: -20 } },
  { id: "rodeln", ic: "🛷", g: "life", cond: function (S) { return kidIn(S, 3, 12); }, w: 1, t: "终于下了一场像样的雪。你们拖着雪橇去了公园的小山坡。", fx: { h: 5, b: 2 } },
  { id: "zooCard", once: 1, ic: "🦒", g: "money", cond: function (S) { return kidIn(S, 2, 10); }, t: "你算了算，买了一张动物园家庭年卡。去三次就回本。", fx: { m: -180, h: 3 } },
  { id: "zooAgain", ic: "🦒", g: "life", cond: function (S) { return S.used && S.used.a_zooCard && kidIn(S, 2, 12); }, w: 2, t: "年卡又用了一次。孩子已经能说出每只动物的名字了。", fx: { h: 3, d: 1 } }
]);

/* Month in which an event happens (1-12). Others get a random month; a year is played in month order. */
LIFE.season = {
  winter1: 12, xmas: 12, glueh: 12, karussell: 12, laterne: 11, karneval: 11, rodeln: 1, spring: 4, pollen: 4, spargel: 5,
  strawberry: 6, heat: 7, wasser: 7, ferien: 6, vacation: 3, sommerfest: 7, flu: 10, tax: 5, tax1: 5, elster: 4,
  nebenkosten: 9, school1: 9, kita: 8, abi: 6, klassenfahrt: 5, birthday: 1, kidBday: 3, bruecke: 5, energy: 2, rain: 8, garden: 6
};
