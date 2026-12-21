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

  { id: "parVisit", ic: "✈️", g: "people", cond: function (S) { return S.par >= 62 && S.par <= 80 && !S.f.parVisitAsked && S.y >= 2; }, chance: 0.6,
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
    title: "想停一停", text: "某个周一早上，你站在公司楼下，不想进去上班。",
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
  { id: "deUp", max: 8, ic: "🗣️", g: "people", cond: function (S) { return (S.f.deEarly && S.y <= 4) || (S.f.deApp && S.y <= 6); }, w: 3, t: function (S) { return S.f.deEarly ? "晚上的德语课没白上，你开始能听懂同事的玩笑了。" : "App 打卡又过了一年，你能看懂大部分的信了。"; }, fx: { d: 6 } },
  { id: "deDrift", max: 8, ic: "🗣️", g: "people", cond: function (S) { return S.y >= 2; }, w: 1, t: "天天泡在德语环境里，你的德语自己长了一点。", fx: { d: 3 } },
  { id: "werk", ic: "🧑‍💻", g: "money", cond: function (S) { return S.st === "stu" && S.job === 0 && S.y >= 0; }, once: 1, t: "你找到一份学生工，每周 20 小时，不多不少。", fx: { n: 4 }, fn: function (S) { S.job = 1; },
    tip: { k: "学生打工", t: "学期中每周不超过 20 小时才能保留学生医保优惠。非欧盟学生每年可以打工 140 个全天或 280 个半天。" } },
  { id: "tax1", once: 1, ic: "🧾", g: "money", cond: function (S) { return S.job >= 2; }, t: "同事拉着你第一次报税。路费、电脑和网费都能抵，明年会退一笔回来。你决定每年都报。", fx: { h: 2 }, set: ["taxHabit"],
    tip: { k: "报税", t: "上班族不是必须报税的也可以自愿报，最多追溯 4 年，很多人能退回一部分钱。" } },
  { id: "tax", max: 10, ic: "🧾", g: "money", cond: function (S) { return S.f.taxHabit; }, w: 2, t: "报税季到了。ELSTER 一晚上就填完了，你现在熟门熟路。", fx: { h: 1 } },
  { id: "raise", max: 6, ic: "📈", g: "money", cond: function (S) { return S.job >= 2; }, w: 2, t: "年度谈话，工资涨了 3%。", fx: { h: 2 }, fn: function (S) { S.raise = (S.raise || 0) + 0.03; } },
  { id: "promote", max: 5, ic: "🏅", g: "people", cond: function (S) { return S.job >= 1 && S.job < 4 && S.worked >= 2; }, w: 3, chance: function (S) { return 0.12 + S.s.d / 400 + S.s.n / 500 + (S.promo || 0); },
    t: function (S) { return "你升职了：" + LIFE.jobName[S.job + 1] + "。"; }, fx: { h: 8, n: 4 }, fn: function (S) { S.job++; S.promo = 0; } },
  { id: "phdDone", ic: "🎓", g: "people", cond: function (S) { return S.f.phd && S.y >= S.phdEnd; }, once: 1, t: "博士答辩通过，戴上了同事们手工做的博士帽。", fx: { h: 12, n: 6 }, fn: function (S) { S.f.phd = false; S.job = 3; S.worked = 2; } },
  { id: "strike", max: 5, ic: "🚄", g: "life", cond: function () { return true; }, w: 1, t: "德铁又罢工了。你在站台上背完了一整页德语单词。", fx: { h: -2, d: 1 } },
  { id: "late", ic: "⏱️", g: "life", cond: function () { return true; }, w: 1, t: "ICE 晚点 95 分钟。你在 DB Navigator 里申请了退款。", fx: { m: 20 },
    tip: { k: "火车晚点", t: "长途火车晚到 60 分钟以上退 25% 票价，120 分钟以上退 50%，DB Navigator 里就能申请。" } },
  { id: "homeTrip", max: 8, ic: "🛫", g: "people", cond: function (S) { return S.y >= 1; }, w: 2, t: function (S) { return S.kids.length ? "全家回国过年，机票买了四张，钱包瘦了一圈。" : "回国探亲，你在国内扫码付款卡了半天，被表妹笑了一路。"; }, fx: { m: -2200, h: 8 } },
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
  { id: "mortgage", max: 20, ic: "🏦", g: "money", cond: function (S) { return S.home === "own"; }, w: 2, t: function (S) { return S.loan > 0 ? "看着房贷还剩 " + Math.round(S.loan / 1000) + " 千欧，你算了算还要还几年。" : "房贷还清了！你把银行的最后一封信贴在了冰箱上。"; }, fx: { h: 1 } },
  { id: "zins", once: 1, ic: "📊", g: "money", cond: function (S) { return S.home === "own" && S.y - S.buyY >= 10; }, t: "房贷的固定利率期满了，新利率比十年前高。每月还款多了一截。", fx: { h: -4 }, fn: function (S) { S.loan0 = Math.round(S.loan0 * 1.1); },
    tip: { k: "房贷利率", t: "德国房贷常见 10 年或 15 年固定利率，期满前就可以和银行谈续约（Anschlussfinanzierung）。" } },
  { id: "houseWork", ic: "🛠️", g: "life", cond: function (S) { return S.home === "own"; }, w: 1, t: "暖气坏了。房东变成了你自己。", fx: { m: -1800, h: -2 } },
  { id: "wedding", once: 1, ic: "💍", g: "people", cond: function (S) { return S.partner && S.partnerY !== undefined && S.y - S.partnerY >= 2; }, t: "你们去 Standesamt 登记了。仪式很短，饭吃得很长。", fx: { h: 10, n: 6, m: -3000 },
    tip: { k: "登记结婚", t: "在德国结婚要先到户籍处（Standesamt）申请，外国文件通常要认证和翻译，提前几个月准备。" } },
  { id: "born", max: 3, ic: "🍼", g: "people", cond: function (S) { return kidAt(S, 0); }, w: 9, t: "孩子出生了。那一夜你一秒都没睡，却一点也不困。", fx: { h: 12, m: -1500, b: -4 }, set: ["hadKid"],
    tip: { k: "Kindergeld", t: "2026 年 Kindergeld 每个孩子每月 259 欧，向 Familienkasse 申请，最多追溯 6 个月。" } },
  { id: "kita", max: 3, ic: "🧸", g: "amt", cond: function (S) { return kidAt(S, 1); }, w: 9, t: function (S) { return S.s.n >= 40 ? "朋友推荐的 Kita 有了空位，孩子去了第一天就不想回家。" : "Kita 等候名单排了 14 家，最后靠 Jugendamt 找到了日托。"; }, fx: { h: 4 },
    tip: { k: "托育", t: "孩子满 1 岁起有法定的托育位置请求权，名额紧张时可以找 Jugendamt。越早上名单越好。" } },
  { id: "school1", max: 3, ic: "🎒", g: "people", cond: function (S) { return kidAt(S, 6); }, w: 9, t: "开学第一天，孩子抱着比自己还高的 Schultüte。你拍了 200 张照片。", fx: { h: 8, m: -200 } },
  { id: "kidDe", max: 3, ic: "🗨️", g: "people", cond: function (S) { return kidAt(S, 8); }, w: 9, t: function (S) { return (S.f.zh || S.f.zhHome) ? "孩子用中文跟爷爷奶奶视频了半小时，还教他们说「Guten Morgen」。" : "孩子开始只用德语回答你。视频时，爷爷奶奶只能笑着点头。"; }, fx: function (S) { return (S.f.zh || S.f.zhHome) ? { h: 8 } : { h: -6 }; } },
  { id: "kidHelp", ic: "📝", g: "people", cond: function (S) { return kidAt(S, 12); }, w: 9, t: "孩子帮你挑出了一封官方信里的语法错误。是信里的，不是你的。", fx: { h: 4, d: 2 } },
  { id: "kidTeen", ic: "🎧", g: "people", cond: function (S) { return kidAt(S, 15); }, w: 9, t: function (S) { return S.f.kidChose ? "孩子青春期了，但还愿意跟你聊天。你觉得当年让 TA 自己选学校是对的。" : "孩子青春期了，房门关着的时间越来越长。"; }, fx: function (S) { return S.f.kidChose ? { h: 6 } : { h: -3 }; } },
  { id: "abi", ic: "🎓", g: "people", cond: function (S) { return kidAt(S, 18); }, w: 9, t: "孩子毕业了，想去另一个城市读大学。你帮 TA 做了人生第一次 Anmeldung。", fx: { h: 6, m: -1500 } },
  { id: "parentsOld", max: 5, ic: "👵", g: "people", cond: function (S) { return S.par >= 66; }, w: 2, t: "视频里，爸妈的头发又白了一些。他们总说一切都好。", fx: { h: -3 } },
  { id: "parCameLater", once: 1, ic: "🥟", g: "people", cond: function (S) { return S.f.parCame && S.kids.length; }, t: "爸妈来的那几个月，孩子学会了包饺子，你学会了放手。", fx: { h: 8 } },
  { id: "burnout", once: 1, ic: "🔋", g: "trap", cond: function (S) { return (S.grind || 0) >= 2; }, t: "连续拼了几年，你终于病倒了。医生开了六周病假。", fx: { h: -22, m: -1000, b: -18 },
    tip: { k: "病假", t: "公立保险的病假证明由医生电子传给保险（eAU），你要当天告诉老板。病假超过 6 周后由医保付病假工资（Krankengeld）。" } },
  { id: "startupOut", once: 1, ic: "🚀", g: "money", cond: function (S) { return S.f.startup && S.y - S.startupY >= 2; }, t: function (S) { return S.startupWin ? "公司活下来了，还招了第三个员工。" : "公司没撑过第二年。你关掉了它，带着教训重新找了工作。"; },
    pre: function (S, R) { S.startupWin = R() < 0.4 + S.s.n / 300; }, fx: function (S) { return S.startupWin ? { m: 40000, h: 12, n: 10 } : { m: -5000, h: -10 }; }, fn: function (S) { S.job = S.startupWin ? 5 : 3; } },
  { id: "side", once: 1, ic: "🌱", g: "money", cond: function (S) { return S.f.side && S.y >= 8; }, t: "你的副业每月能赚点零花钱了，最重要的是，你很喜欢它。", fx: { m: 3000, h: 6 } },
  { id: "vereinLater", max: 5, ic: "⚽", g: "people", cond: function (S) { return S.f.verein; }, w: 1, t: "俱乐部的年度烧烤，你带去的烤串被一抢而空。", fx: { n: 4, h: 3, b: 2 } },
  { id: "friendBack", once: 1, ic: "🤝", g: "people", cond: function (S) { return S.s.n >= 50 && S.y >= 5 && S.job >= 2; }, t: "多年前你帮过的朋友内推你去了一家更好的公司。", fx: { m: 2000, h: 6 }, fn: function (S) { S.job = Math.min(5, S.job + 1); } },
  { id: "birthday", max: 5, ic: "🎂", g: "people", cond: function (S) { return S.age % 10 === 0; }, w: 9, t: function (S) { return S.age + " 岁生日。在德国的第 " + S.y + " 年。同事按德国习惯，等你自己带蛋糕来。"; }, fx: { h: 3 } },
  { id: "energy", ic: "🔥", g: "money", cond: function (S) { return S.y >= 2; }, w: 1, t: "年底的水电暖结算单来了，要补 400 欧。你仔细核对了一遍。", fx: { m: -400 },
    tip: { k: "水电暖结算", t: "收到 Nebenkostenabrechnung 可以要求看原始账单，有异议在 12 个月内提出。" } },
  { id: "scam", once: 1, ic: "☎️", g: "trap", cond: function (S) { return S.y >= 1; }, t: "一个自称「警方」的中文电话让你转账核查。你挂了，转手提醒了群里所有人。", fx: { n: 3 },
    tip: { k: "电话诈骗", t: "德国警察、海关和使馆都不会打电话让你转账。挂掉，自己打 110 或官方电话核实。" } },
  { id: "garden", ic: "🍅", g: "life", cond: function (S) { return S.y >= 5; }, w: 1, t: "你在阳台种的番茄结果了。比超市的难看，比超市的好吃。", fx: { h: 4 } },
  { id: "xmas", max: 5, ic: "🎄", g: "people", cond: function () { return true; }, w: 1, t: "圣诞市场上，你和朋友们一人一杯热红酒，杯子留下当了纪念。", fx: { h: 3, n: 2 } },
  { id: "spring", ic: "🌸", g: "life", cond: function () { return true; }, w: 1, t: "春天第一个晴天，全城的人都跑到草地上晒太阳。你也是。", fx: { h: 3, b: 1 } },
  { id: "depCourse", once: 1, ic: "📚", g: "people", cond: function (S) { return S.st === "dep" && S.s.d < 30; }, t: "你开始上职业德语课，为找工作做准备。", fx: { d: 10 } },
  { id: "depWork", once: 1, ic: "💼", g: "amt", cond: function (S) { return S.st === "dep" && S.y >= 1 && S.s.d >= 30; }, t: "你看清了居留卡上可以工作，投了简历，拿到了一份兼职。",
    fx: { h: 10, n: 6 }, fn: function (S) { S.job = 1; },
    tip: { k: "家属工作", t: "家庭团聚的居留通常允许工作，看清居留卡附页上关于 Erwerbstätigkeit 的写法。" } },
  { id: "depFull", once: 1, ic: "🌟", g: "people", cond: function (S) { return (S.st === "dep" || S.st === "pr") && S.job === 1 && S.y >= 3 && S.role.id === "fam"; }, t: "兼职转成了全职。你终于不只是「陪着来的那个人」了。", fx: { h: 12 }, fn: function (S) { S.job = 2; if (S.st === "dep") S.st = "work"; S.worked = 1; } },
  { id: "depPr", once: 1, ic: "🪪", g: "amt", cond: function (S) { return S.st === "dep" && S.y >= 5; }, t: "住满五年，你也拿到了自己的永居。从此不再跟另一半的居留绑在一起。", fx: { h: 10 }, fn: function (S) { S.st = "pr"; } },
  { id: "back", once: 1, ic: "🪑", g: "life", cond: function (S) { return S.job >= 2 && S.y >= 3; }, t: "久坐三年，腰开始疼了。医生给你开了六次理疗。", fx: { b: -4, m: -60 },
    tip: { k: "理疗", t: "医生开的理疗（Physiotherapie）公立医保报销，自付约 10% 加每张处方 10 欧。" } },
  { id: "pollen", once: 1, ic: "🌼", g: "life", cond: function (S) { return S.y === 1; }, t: "来德国第二个春天，你突然开始花粉过敏，喷嚏打到同事都笑了。", fx: { b: -3, h: -2 } },
  { id: "run", ic: "🏃", g: "life", cond: function (S) { return S.s.b < 65; }, w: 2, t: "体检报告不太好看。你开始每周去森林里跑两次步。", fx: { b: 6, h: 2 } },
  { id: "teeth", ic: "🦷", g: "money", cond: function (S) { return S.y >= 1; }, w: 1, t: "一年一次洗牙，100 欧。牙医说你刷牙太用力了。", fx: { m: -100, b: 1 },
    tip: { k: "洗牙", t: "公立医保一般不包洗牙（Professionelle Zahnreinigung），不少保险会补贴一部分，可以问问自己的保险。每年看一次牙医记得盖章（Bonusheft）。" } },
  { id: "bp", once: 1, ic: "🩺", g: "life", cond: function (S) { return S.age >= 50; }, chance: function () { return 0.5; }, t: "体检查出血压偏高。你戒了夜宵，每天饭后散步半小时。", fx: { b: -5, h: -2 } },
  { id: "bike", once: 1, ic: "🚲", g: "life", cond: function (S) { return S.y >= 2 && !S.f.car; }, t: "你开始骑车上下班，风雨无阻（下冰雹除外）。", fx: { b: 6, m: 200 } },
  { id: "retireSoon", once: 1, ic: "🕰️", g: "life", cond: function (S) { return S.age >= 64; }, t: "同事们开始给你倒数退休的日子。你把工位上的绿植送给了新来的实习生。", fx: { h: 4 } }
];

/* ---------- endings ---------- */
LIFE.endings = [
  { id: "l_now", g: "B", name: "人生进行中", c: "玩家按下了「到此为止」。结局卡写的是那一刻的自己：几岁、在德国第几年、有什么。", test: function (S) { return S.stopEarly; } },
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
  { id: "aufenthalt", max: 4, ic: "🪪", g: "amt", cond: function (S) { return S.st === "work" || S.st === "dep"; }, w: 1, t: "居留卡要延期了。外管局的邮件三周后才回，好在旧卡到期前拿到了新卡。", fx: { h: -4 },
    tip: { k: "居留延期", t: "居留到期前就要申请延期，最好提前几个月。按时递交申请后，就算还没批下来，一般也会给一张证明（Fiktionsbescheinigung）让你合法停留。" } },
  { id: "steuerklasse", once: 1, ic: "💶", g: "money", cond: function (S) { return S.used && S.used.a_wedding; }, t: "结婚后，你们研究了好几个晚上的税卡组合。", fx: { m: 600, d: 1 },
    tip: { k: "税卡", t: "结婚后夫妻可以选 IV/IV 或 III/V 这类税卡组合（Steuerklasse），只影响每月预扣，年底报税时会多退少补。" } },
  { id: "haftUse", once: 1, ic: "💥", g: "money", cond: function (S) { return S.f.haft || S.f.noHaft; }, chance: function () { return 0.5; }, t: function (S) { return S.f.haft ? "你不小心把朋友的笔记本电脑碰到了地上。责任险赔了，你只交了一封邮件。" : "你不小心把朋友的笔记本电脑碰到了地上。没有责任险，你自己掏了钱。"; }, fx: function (S) { return S.f.haft ? { h: 2 } : { m: -900, h: -3 }; } },
  { id: "dogWalk", max: 8, ic: "🐕", g: "life", cond: function (S) { return S.f.dog; }, w: 3, t: "每天早晚遛狗，风雨无阻。公园里遛狗的人都认识你了。", fx: { b: 4, n: 3, h: 2, m: -600 } },
  { id: "catLife", max: 6, ic: "🐈", g: "life", cond: function (S) { return S.f.cat; }, w: 2, t: "猫把你买的猫窝当成了摆设，天天睡在纸箱里。", fx: { h: 4, m: -400 } },
  { id: "creatorUp", max: 6, ic: "📸", g: "people", cond: function (S) { return S.f.creator; }, w: 3, t: function (S) { return S.s.n >= 60 ? "你那篇「德国看病全流程」火了，私信里全是感谢。" : "你又更新了一篇，涨了 30 个粉。"; }, fx: { n: 4, h: 2 } },
  { id: "etfUp", max: 12, ic: "📈", g: "money", cond: function (S) { return S.f.etf; }, w: 3, t: "今年行情不错，定投账户涨了一截。", fx: { m: 2500, h: 2 } },
  { id: "etfDown", max: 6, ic: "📉", g: "money", cond: function (S) { return S.f.etf; }, w: 1, t: "今年行情很差，账户一片绿。你忍住了没有卖。", fx: { m: -1500, h: -3 } },
  { id: "dtTrip", max: 5, ic: "🚆", g: "life", cond: function (S) { return S.f.dt; }, w: 2, t: "周末拿着德国票坐区域火车去了一个小镇，一分钱车票都没多花。", fx: { h: 4 } },
  { id: "bikeRain", max: 5, ic: "🚲", g: "life", cond: function (S) { return S.f.bikeC; }, w: 2, t: "骑车上班第三年，你已经能分辨十几种雨了。", fx: { b: 3, h: -1 } },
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
  { id: "kidCall", max: 6, ic: "📞", g: "people", cond: function (S) { return kidIn(S, 20, 60); }, w: 2, t: "孩子周日打来视频电话，三种语言混着说。", fx: { h: 4 } },
  { id: "grandVideo", max: 5, ic: "📹", g: "people", cond: function (S) { return S.kids.length > 0 && S.par < 85; }, w: 1, t: "每周日早上，孩子和国内的爷爷奶奶或外公外婆视频。屏幕两边都在笑。", fx: { h: 3 } },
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
      { t: "去郊外的农场", fx: { m: -20, h: 5, b: 2 }, r: function (S) { return "摸了小羊，在农场小店买了鸡蛋，回来的路上孩子在" + (S.own && S.own.car ? "车里" : "火车上") + "睡着了。"; } },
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
  { id: "redCircle", once: 1, ic: "📕", g: "people", cond: function (S) { return S.kids.length > 0 && kidIn(S, 0, 6); }, t: "游乐场认识的家长加了你小红书，把你拉进了「德国带娃」小红圈。Kita 排队、儿科、周末去哪，群里总有人刚经历过。", fx: { n: 6, h: 4 } },
  { id: "seepferd", once: 1, ic: "🏊", g: "life", cond: function (S) { return kidIn(S, 5, 7); }, t: "排了半年的游泳课，孩子终于拿到了 Seepferdchen 小海马徽章，缝在了泳衣上。", fx: { h: 6, m: -150 },
    tip: { k: "学游泳", t: "Seepferdchen 是孩子的第一个游泳徽章。游泳课常常要排很久，最好提前报名。" } },
  { id: "playFriends", ic: "🛝", g: "people", cond: function (S) { return kidIn(S, 1, 6); }, w: 2, t: "在游乐场认识的家长拉了一个群，周末约好一起去公园。", fx: { n: 4, h: 2 } },
  { id: "wasser", ic: "💦", g: "life", cond: function (S) { return kidIn(S, 2, 8); }, w: 1, t: "夏天最热的那天，你们在免费的戏水游乐场待了一下午。", fx: { h: 3, b: 2 } },
  { id: "strawberry", ic: "🍓", g: "life", cond: function (S) { return kidIn(S, 2, 10); }, w: 1, t: "去田里自己摘草莓。孩子摘一颗吃一颗，最后按重量付钱时你笑了。", fx: { h: 4, m: -18 } },
  { id: "karussell", ic: "🎠", g: "people", cond: function (S) { return kidIn(S, 2, 9); }, w: 1, t: "圣诞市场上，孩子坐了五圈旋转木马，你喝了一杯儿童热饮。", fx: { h: 3, m: -20 } },
  { id: "rodeln", ic: "🛷", g: "life", cond: function (S) { return kidIn(S, 3, 12); }, w: 1, t: "终于下了一场像样的雪。你们拖着雪橇去了公园的小山坡。", fx: { h: 5, b: 2 } },
  { id: "zooCard", once: 1, ic: "🦒", g: "money", cond: function (S) { return kidIn(S, 2, 10); }, t: "你算了算，买了一张动物园家庭年卡。去三次就回本。", fx: { m: -180, h: 3 } },
  { id: "zooAgain", max: 5, ic: "🦒", g: "life", cond: function (S) { return S.used && S.used.a_zooCard && kidIn(S, 2, 12); }, w: 2, t: "年卡又用了一次。孩子已经能说出每只动物的名字了。", fx: { h: 3, d: 1 } }
]);

/* Month in which an event happens (1-12). Others get a random month; a year is played in month order. */
LIFE.season = {
  winter1: 12, xmas: 12, glueh: 12, karussell: 12, laterne: 11, karneval: 11, rodeln: 1, spring: 4, pollen: 4, spargel: 5,
  strawberry: 6, heat: 7, wasser: 7, ferien: 6, vacation: 3, sommerfest: 7, flu: 10, tax: 5, tax1: 5, elster: 4,
  nebenkosten: 9, school1: 9, kita: 8, abi: 6, klassenfahrt: 5, birthday: 1, kidBday: 3, bruecke: 5, energy: 2, rain: 8, garden: 6
};

/* ---------- v6: variants for repeating events, so a long life does not read the same line twice ---------- */
LIFE.variants = {
  strike: ["罢工又来了。你和陌生人拼了一辆出租车，下车时已经约好周末一起爬山。", "火车停在半路。乘务员发了免费的矿泉水和小饼干，整节车厢像在开派对。", "今天的罢工你提前一晚就知道了，在家办公，顺便把阳台擦了。", "SEV 替代巴士绕了一个小时。你认识了三个新村子的名字。"],
  late: ["火车「因前车延误」晚了 40 分钟。你已经能用德语跟着广播一起念了。", "换乘只有 4 分钟，火车晚了 6 分钟。你在站台上看着它开走。", "火车准点到了。你愣了一下，拍了张照片发到群里。"],
  homeTrip: [function (S) { return S.kids.length ? "回国过暑假，孩子第一次吃到了路边摊，从此念念不忘。" : "回国一趟，你在饭桌上被问了三十遍「什么时候回来」。"; },
    function (S) { return "回国住了三周。走的时候，妈妈往箱子里塞了五斤香肠和一包花椒。"; },
    function (S) { return "这次回国，你发现小区门口的店全换了，只有那家面馆还在。"; }],
  tax: ["报税时你发现可以抵扣在家办公的天数，多退了一笔。", "今年报税拖到了截止日前一周。你发誓明年早点。", "退税通知来了，你拿这笔钱买了一台新吸尘器。"],
  deDrift: ["你已经会用「Genau」「Na ja」「Doch」接住大部分对话了。", "你发现自己开始在中文句子里夹德语单词了：「这个 Termin 要 verschieben 一下。」", "你看德语新闻不再需要字幕了。至少天气预报不用。"],
  glueh: ["同事组织了圣诞小礼物交换（Wichteln），你抽到了一双袜子。", "公司圣诞聚餐，老板讲了一个很长的笑话，全组很配合地笑了。"],
  xmas: ["平安夜，德国朋友邀请你去家里吃烤鹅。你带去了饺子，被抢光了。", "圣诞节全城安静得像按了暂停键。你在家包了一下午饺子。", "你今年第一次自己买了一棵真的圣诞树。掉了一地松针。"],
  sperr: ["楼下有人放了一个「zu verschenken」的箱子，你拿走了一套很好看的碗。", "你在 Kleinanzeigen 上 5 欧买了一张书桌，卖家还帮你搬上了楼。"],
  bruecke: ["五月有三个公众假期，你几乎没怎么上班。", "复活节假期，你们去了海边。风大得能把人吹走。", "十月三日统一日加上周末，你去了一趟从没去过的城市。"],
  aufenthalt: ["外管局终于有了线上预约。你抢到号时愣了半天。", "居留延期的信里少了一页材料，你又跑了一趟。", "这次办居留，工作人员很友好，还夸了你的德语。"],
  heat: ["夏天 34 度，你学会了德国人的办法：早上开窗，白天拉上百叶窗。", "热到晚上睡不着。你把毛巾泡湿挂在窗前，假装是空调。"],
  handwerker: ["洗衣机坏了，师傅来了三次才修好，每次都说「下次带零件」。", "家里的灯不亮了。你第一次自己换了一个灯座，很骄傲。", "热水器坏了一周。你在健身房洗了一周澡。"],
  energy: ["今年的电费结算退回 120 欧。你怀疑是不是算错了，但没有声张。", "电价涨了，你把家里的灯全换成了 LED，还买了一个节能插座。", "你换了一家电力公司，一年省了 200 欧。"],
  nebenkosten: [function (S) { return "物业结算里有一项「花园维护」，可你们楼根本没有花园。你写信问了一下，退回 90 欧。"; }],
  birthday: [function (S) { return S.age + " 岁生日。朋友们给你唱了中文和德语两个版本的生日歌。"; }, function (S) { return S.age + " 岁了。你给自己买了一个蛋糕，在阳台上吃完了。"; }],
  spring: ["复活节到了，你和朋友在公园里藏彩蛋，大人比孩子还认真。", "春天到了，楼下的树开满了花。你终于明白德国人为什么这么爱晒太阳。", "夏令时开始，你又少睡了一个小时。"],
  spargel: ["Spargel 季，你第一次自己削了白芦笋，削掉了一半。", "同事带你去吃了一顿芦笋宴，从汤到甜点全是芦笋。"],
  raise: ["年度谈话，老板说你今年表现很好，工资涨了 3%。", "公司按集体合同统一涨薪 3%。你第一次知道了 Tarifvertrag 这个词。", "你准备了一页纸的成绩清单去谈涨薪，最后涨了 3%。"],
  garden: ["阳台上的辣椒结果了，辣得你直跳。", "你在阳台上种了香菜，邻居问你这是什么草。", "你的罗勒被鸟吃光了。你决定明年种辣椒，鸟不吃。"],
  paket: ["快递员把包裹放在了「安全的地方」：垃圾桶后面。", "你在 Packstation 取包裹，柜门死活打不开，后面排了五个人。", "邻居帮你收了包裹，你回送了一盒月饼。"],
  missed: ["国内的好朋友结婚了，你在视频里参加了婚礼。", "老家的同学群很热闹，你看着那些熟悉的名字，翻了一晚上聊天记录。"],
  parentsOld: ["爸妈学会了用视频通话的美颜功能，每次都很好看。", "妈妈在电话里说爸爸住院了几天，现在已经好了。你挂了电话，坐了很久。", "爸妈说小区里一起跳舞的阿姨们都知道你在德国。"],
  vereinLater: ["俱乐部的周年庆，你被选进了组委会。", "Verein 的比赛你们组拿了第三名，奖品是一箱苹果汁。"],
  run: ["你报名了城市马拉松的 10 公里组，跑完了，腿疼了三天。", "雨天也去跑步，你开始理解德国人对户外运动的执着。"],
  teeth: ["牙医建议你做一个牙齿护理（PZR），医保报了一部分。", "你终于找到了一位会说英语的牙医，像中了奖。"],
  kidHelp: ["孩子帮你打电话约了牙医，德语比你还溜。", "孩子帮你看懂了家长会的通知，还顺便纠正了你的发音。"],
  kidCall: ["孩子打电话来问你红烧肉怎么做。你激动地写了一页菜谱。", "孩子发来一张照片：在异地自己包的饺子，奇形怪状。"],
  grandVideo: ["爷爷奶奶在视频里教孩子写毛笔字，隔着屏幕握不了手，但孩子写得很认真。", "孩子给外公外婆唱了一首德语儿歌，老人听不懂，但一直在笑。"],
  dtTrip: ["拿着德国票坐了一天区域火车去波罗的海。值了。", "你们坐区域火车去了附近的城堡，回来时火车上全是骑行的人。"],
  bikeRain: ["今天骑车遇上了冰雹，你在公交站躲了十分钟。", "你的自行车被偷了。你在 Polizei 报了案，然后买了一辆二手的和一把更重的锁。"],
  dogWalk: ["狗狗在公园里交了一个新朋友，你也认识了它的主人。", "冬天遛狗，早上七点天还是黑的。你买了一个发光的狗项圈。"],
  catLife: ["猫半夜在你脸上踩来踩去，因为它觉得是时候吃早饭了。", "带猫去打疫苗，它在兽医那里叫得像受了天大的委屈。"],
  sommerfest: ["公司组织了一次团队徒步，最后变成了啤酒花园聚会。", "部门出游去划船，你和老板掉进了同一条河。"],
  promoRumor: ["同事在茶水间偷偷告诉你，隔壁组要招人。", "你在食堂听到新老板的传闻。结果比传闻好多了。"],
  playFriends: ["游乐场的家长群里，有人分享了一个超好的 Kita 空位消息。", "孩子在游乐场交了一个好朋友，你也和对方家长成了朋友。"],
  wasser: ["你们去湖边游泳，孩子第一次在湖里看到小鱼。"],
  strawberry: ["秋天去果园摘苹果，孩子一边摘一边啃。"],
  karussell: ["圣诞市场上孩子要买一个超大的姜饼心，上面写着「Ich hab dich lieb」。"],
  rodeln: ["雪下了一整夜。孩子们在院子里堆了一个巨大的雪人，戴着你的帽子。"],
  zooAgain: ["动物园的小象出生了，你们专门去看了一次。"],
  flu: ["秋天，家庭医生提醒你该打新冠和流感疫苗了，你一次打了两针。"],
  etfUp: ["账户今年涨了不少。你看了一眼，然后继续定投。"],
  etfDown: ["行情跌了，同事在午饭时唉声叹气。你想起定投就是要坚持。"],
  kidSick: ["孩子得了手足口病，你请了三天假在家照顾。", "孩子半夜发烧，你打了 116 117，值班医生在电话里帮你判断不用去急诊。"],
  tuv: ["车过 TÜV 一次通过，检测员还夸了一句车保养得好。"],
  houseWork: ["屋顶漏水了。修屋顶的师傅说要等到春天。", "你自己刷了一面墙，颜色比想象中深了三个号。"],
  elternabend: [function (S) { return "家长会选家长代表，你被推选上了。从此每周都有新的家长群消息。"; }]
};

/* ---------- v6: more automatic events across a life ---------- */
LIFE.autos = LIFE.autos.concat([
  /* first years */
  { id: "bank", once: 1, ic: "🏦", g: "amt", cond: function (S) { return S.y === 0; }, t: "开银行账户时，银行要你的住址登记，登记住址的房东要你的银行账户。你在中间转了两周。", fx: { h: -3, d: 1 } },
  { id: "handy", once: 1, ic: "📱", g: "life", cond: function (S) { return S.y === 0; }, t: "办手机卡时店员说了一长串德语。你点头说 Ja，然后签了一个 24 个月的合约。", fx: { m: -120, d: 1 } },
  { id: "doctorFirst", once: 1, ic: "🩺", g: "life", cond: function (S) { return S.y === 0; }, t: "第一次看医生，医生听完说：「多喝水，多休息。」你愣在原地，以为还有下文。", fx: { h: -1, b: 1 } },
  { id: "bread", once: 1, ic: "🥖", g: "life", cond: function (S) { return S.y <= 1; }, t: "你在面包店指着一块面包说「这个」，店员说了五个问题。你最后买到了一块完全不同的面包。", fx: { d: 2, h: 1 } },
  { id: "drugstore", once: 1, ic: "🧴", g: "life", cond: function (S) { return S.y <= 1; }, t: "你发现药妆店（dm、Rossmann）卖的是日用品，不是药。药只在 Apotheke 买。", fx: { d: 1 },
    tip: { k: "买药", t: "处方药和大部分非处方药只在药房（Apotheke）卖。晚上和周末有值班药房（Notdienst），门口和网上都能查到。" } },
  { id: "recycleMachine", once: 1, ic: "♻️", g: "life", cond: function (S) { return S.y <= 1; }, t: "超市回收机吞了你的瓶子，没给收据。你按了求助按钮，店员拿钥匙打开机器，帮你补了一张。", fx: { h: 1 } },
  { id: "firstSnow", once: 1, ic: "❄️", g: "life", cond: function (S) { return S.y <= 1; }, t: "第一场雪，楼里的告示说：房客要轮流铲门口的雪。你买了一把铲子。", fx: { b: 1, m: -25 },
    tip: { k: "铲雪", t: "很多地方规定住户或房东要在工作日早上清扫门前人行道的雪和冰，具体看城市规定和租房合同里的 Hausordnung。" } },
  { id: "silence", once: 1, ic: "🤫", g: "people", cond: function (S) { return S.y <= 1; }, t: "电梯里遇到邻居，你们一起沉默了七层楼。到了门口，对方说了一句「Schönen Tag noch」。", fx: { d: 1 } },
  /* work */
  { id: "meeting", ic: "💼", g: "people", cond: function (S) { return S.job >= 2; }, w: 1, t: "会议开了一小时，结论是「下周再开一次会」。", fx: { h: -1 } },
  { id: "duzen", once: 1, ic: "🤝", g: "people", cond: function (S) { return S.job >= 2 && S.y >= 2; }, t: "部门老大在年会上说：「以后我们都用 du 吧。」你练了一年的 Sie 白练了。", fx: { n: 4, d: 1 } },
  { id: "kollegeBaby", ic: "🎁", g: "people", cond: function (S) { return S.job >= 2; }, w: 1, t: "同事要休育儿假了，办公室传着一张贺卡，每个人都写了一句话。你写了中文的「一切顺利」。", fx: { n: 2, m: -10 } },
  { id: "homeoffice", ic: "🏠", g: "life", cond: function (S) { return S.job >= 2; }, w: 1, t: "在家办公第三天，你发现自己一天没出门，只和快递员说过话。", fx: { h: -2, b: -1 } },
  { id: "kantine", ic: "🍛", g: "life", cond: function (S) { return S.job >= 2; }, w: 1, t: "公司食堂周三有咖喱香肠，整个部门十一点半就开始排队。", fx: { h: 1 } },
  { id: "jubilaeum", once: 1, ic: "🏅", g: "people", cond: function (S) { return S.worked >= 10; }, t: "入职十周年，公司送了一束花和一张卡片。你想起刚来时连邮件都要查字典。", fx: { h: 6, n: 3 } },
  { id: "intern", ic: "🎓", g: "people", cond: function (S) { return S.job >= 3; }, w: 1, t: "你带的实习生拿到了正式合同。走之前送了你一盆多肉。", fx: { n: 4, h: 3 } },
  { id: "conference", ic: "🎤", g: "people", cond: function (S) { return S.job >= 3; }, w: 1, t: "你第一次在行业会议上演讲。手心全是汗，但讲完有人来要你的联系方式。", fx: { n: 6, h: 2, d: 1 } },
  { id: "itBroken", ic: "💻", g: "life", cond: function (S) { return S.job >= 2; }, w: 1, t: "公司电脑强制更新了 40 分钟。你喝了三杯咖啡。", fx: { h: -1 } },
  /* friends and culture */
  { id: "stammtisch", ic: "🍺", g: "people", cond: function (S) { return S.y >= 1; }, w: 1, t: "你去了一次语言交换的 Stammtisch，用德语聊了两小时，用英语救场了三次。", fx: { d: 3, n: 3 } },
  { id: "potluck", ic: "🥟", g: "people", cond: function (S) { return S.y >= 1; }, w: 1, t: "朋友家的 Potluck 聚会，你带去的凉拌黄瓜被问了十次怎么做。", fx: { n: 4, h: 3 } },
  { id: "friendLeaves", ic: "👋", g: "people", cond: function (S) { return S.y >= 3; }, w: 1, t: "一起来德国的朋友决定回国了。你帮 TA 卖掉了家具，在机场抱了很久。", fx: { n: -4, h: -4 } },
  { id: "friendBaby", ic: "👶", g: "people", cond: function (S) { return S.y >= 4; }, w: 1, t: "朋友家添了宝宝。你去看望时带了一锅鸡汤，德国朋友说这是「中国的月子餐」。", fx: { n: 3, h: 2 } },
  { id: "museumNight", ic: "🏛️", g: "life", cond: function (S) { return S.y >= 1; }, w: 1, t: "博物馆长夜（Lange Nacht der Museen），一张票逛了六个博物馆，回家已经凌晨一点。", fx: { h: 4, m: -20 } },
  { id: "openAir", ic: "🎶", g: "life", cond: function (S) { return S.y >= 1; }, w: 1, t: "夏天的露天音乐会，大家坐在草地上，自带的毯子和野餐篮比音乐还丰富。", fx: { h: 4 } },
  { id: "tatort", once: 1, ic: "📺", g: "people", cond: function (S) { return S.s.d >= 40; }, t: "你开始和同事一起追周日晚上的 Tatort。周一早上的话题终于能插上嘴了。", fx: { d: 3, n: 3 } },
  { id: "football", ic: "⚽", g: "people", cond: function (S) { return S.y >= 1; }, w: 1, t: "大赛期间，全城的酒吧都在放球赛。你不太懂规则，但跟着欢呼得最大声。", fx: { n: 3, h: 3 } },
  { id: "chineseNY", ic: "🧧", g: "people", cond: function (S) { return S.y >= 1; }, w: 1, t: "春节，你请德国同事吃饺子、发红包。同事们学会了说「新年快乐」，发音五花八门。", fx: { n: 5, h: 4, m: -80 } },
  { id: "midAutumn", ic: "🥮", g: "people", cond: function (S) { return S.y >= 1; }, w: 1, t: "中秋节，亚超的月饼贵得惊人。你自己烤了一盘，形状各异。", fx: { h: 3, m: -15 } },
  { id: "asiaShop", ic: "🛒", g: "life", cond: function (S) { return S.y >= 0; }, w: 1, t: "亚超新到了一批老干妈和速冻汤圆。你推了满满一车。", fx: { h: 4, m: -60 } },
  /* travel */
  { id: "euroTrip", max: 6, ic: "✈️", g: "life", cond: function (S) { return S.y >= 1 && S.st !== "seek"; }, w: 1, t: function (S) { return ["周末飞去巴塞罗那，回来皮肤晒成了两个色。", "坐夜车去了维也纳，早上醒来已经在另一个国家了。", "开车去了阿尔卑斯山，看到雪山时整车人都安静了。", "坐火车去了阿姆斯特丹，自行车比人还多。"][S.y % 4]; }, fx: { m: -700, h: 7 } },
  { id: "schengen", once: 1, ic: "🛂", g: "amt", cond: function (S) { return S.y >= 1 && S.st !== "stu"; }, t: "第一次带着居留卡去邻国玩，过境时什么都没查。你反而有点失望。", fx: { h: 2 },
    tip: { k: "申根旅行", t: "持德国居留卡，可以在申根国家短期旅行，180 天内最多 90 天，记得带护照和居留卡。" } },
  { id: "camping", ic: "⛺", g: "life", cond: function (S) { return S.y >= 2; }, w: 1, t: "第一次去露营，半夜下雨，帐篷漏水。第二天早上的咖啡格外香。", fx: { h: 4, b: 2, m: -150 } },
  /* home and everyday */
  { id: "washMachine", ic: "🧺", g: "life", cond: function (S) { return S.home !== "own"; }, w: 1, t: "地下室的公用洗衣机有人忘了拿衣服。你把它们叠好放在了上面。", fx: { n: 1 } },
  { id: "quietHours", ic: "🔨", g: "people", cond: function (S) { return S.y >= 1; }, w: 1, t: "周日上午邻居在装修，钻墙声响了一小时。整栋楼都在等谁去敲门。", fx: { h: -2 } },
  { id: "fireAlarm", once: 1, ic: "🚨", g: "life", cond: function (S) { return S.y >= 1; }, t: "炒辣椒触发了烟雾报警器。你站在椅子上用毛巾扇了五分钟。", fx: { h: -1 },
    tip: { k: "烟雾报警器", t: "德国所有联邦州都要求住宅的卧室、儿童房和走廊装烟雾报警器（Rauchmelder）。" } },
  { id: "keyLocked", once: 1, ic: "🔑", g: "money", cond: function (S) { return S.y >= 1; }, t: "你把钥匙锁在了屋里。开锁师傅十分钟就打开了，收了 180 欧。", fx: { m: -180, h: -3 } },
  { id: "flohMarkt2", ic: "🧸", g: "life", cond: function (S) { return S.y >= 2; }, w: 1, t: "周末逛跳蚤市场，你花 3 欧买了一个旧咖啡壶，回家发现还能用。", fx: { h: 2, m: -3 } },
  { id: "noise", ic: "🎉", g: "people", cond: function (S) { return S.y >= 1 && S.home !== "own"; }, w: 1, t: "楼上开派对开到凌晨。第二天早上，你的门口多了一盒巧克力和一张道歉卡。", fx: { h: 1, n: 1 } },
  /* language */
  { id: "deMistake", ic: "😅", g: "people", cond: function (S) { return S.s.d >= 20 && S.s.d < 60; }, w: 1, t: function (S) { return ["你想说「我吃饱了」，脱口而出「Ich bin voll」。同事笑着解释，这句话在德国一般是「我喝醉了」。", "你在药店说要买「Schmerzen」，药剂师温柔地问：「是止痛药吗？」", "你在面包店说要两个「Küchen」（厨房），店员笑着递给你两块「Kuchen」（蛋糕）。"][S.y % 3]; }, fx: { d: 2, h: 1 } },
  { id: "dialect", once: 1, ic: "🗣️", g: "people", cond: function (S) { return S.s.d >= 50; }, t: "你终于能听懂标准德语了，然后去了一趟巴伐利亚乡下，发现一个字也听不懂。", fx: { d: 1, h: 1 } },
  { id: "deTest", once: 1, ic: "📝", g: "amt", cond: function (S) { return S.s.d >= 55 && S.y >= 2; }, t: "你考过了 B2 德语考试。拿到证书那天，你把它拍照发给了爸妈。", fx: { h: 6, d: 3 } },
  /* health and age */
  { id: "glassesLater", once: 1, ic: "🧓", g: "life", cond: function (S) { return S.age >= 55; }, t: "你发现自己开始说「我们那时候」了。说完自己笑了。", fx: { h: 1 } },
  { id: "kurAuf", once: 1, ic: "🌲", g: "life", cond: function (S) { return S.age >= 50 && S.s.b < 70; }, t: "医生给你开了一次三周的疗养（Reha/Kur）。森林、温泉和早睡，你像换了一个人。", fx: { b: 12, h: 8 } },
  { id: "eyeTest", ic: "👁️", g: "life", cond: function (S) { return S.age >= 40; }, w: 1, t: "眼科查了眼压，医生说一切正常，但建议少看手机。你回家刷了一晚上手机。", fx: { b: 1 } },
  { id: "grandkid", once: 1, ic: "👶", g: "people", cond: function (S) { return kidIn(S, 28, 40); }, t: "孩子打来电话，说你要当爷爷奶奶或者外公外婆了。你激动得忘了挂电话。", fx: { h: 15 } },
  { id: "retireTalk", ic: "🏖️", g: "people", cond: function (S) { return S.age >= 58; }, w: 1, t: "午饭时同事们开始聊退休后去哪儿住：海边、山里、西班牙。你说还没想好。", fx: { h: 1 } },
  { id: "deParents", once: 1, ic: "🍰", g: "people", cond: function (S) { return S.y >= 3 && S.s.n >= 40; }, t: "德国朋友的爸妈请你去家里喝下午茶，Kaffee und Kuchen，蛋糕有四种。", fx: { n: 5, h: 4, d: 2 } },
  /* the world outside */
  { id: "bahnNew", once: 1, ic: "🚄", g: "life", cond: function (S) { return S.y >= 5; }, t: "新开的高铁线路让你回城快了一小时。你在车上第一次觉得德铁很棒。", fx: { h: 3 } },
  { id: "election", ic: "🗳️", g: "people", cond: function (S) { return S.y >= 2 && S.st !== "cit"; }, w: 1, t: "选举季，街上挂满了海报。你还不能投票，但跟同事讨论得很认真。", fx: { d: 1, n: 1 } },
  { id: "flood", once: 1, ic: "🌊", g: "people", cond: function (S) { return S.y >= 3; }, t: "邻近的小镇遭了水灾。你和同事周末去帮忙清理淤泥，回来鞋全废了。", fx: { n: 6, h: 2, b: -2 } }
]);

/* ---------- v6: more choices ---------- */
LIFE.choices = LIFE.choices.concat([
  { id: "wgDrama", ic: "🧽", g: "people", cond: function (S) { return S.home === "wg"; }, chance: 0.8,
    title: "WG 的值日表", text: "冰箱里有一盒酸奶已经放了三个月。WG 群里沉默了一周，大家都在等别人先开口。",
    opts: [
      { t: "开个 WG 会议", need: function (S) { return S.s.d >= 25; }, fx: { n: 4, d: 2, h: 2 }, r: "会议开了两小时，定下了新的值日表。酸奶是房东上次来留下的。" },
      { t: "默默扔掉，写张纸条", fx: { h: 1 }, r: "第二天冰箱上多了一张回复：「Danke!」后面画了一个笑脸。" },
      { t: "开始找自己的房子", fx: { h: -2, m: -200 }, r: "你开始在房屋网站上刷房源。", fn: function (S) { if (S.job >= 1) S.home = "rent"; } }
    ] },
  { id: "invite", ic: "🍽️", g: "people", cond: function (S) { return S.y >= 1; }, every: 5, chance: 0.5,
    title: "邀请同事来家里吃饭？", text: "同事说很想尝尝「真正的中国菜」。",
    opts: [
      { t: "做一桌八个菜", fx: { m: -120, n: 8, h: 3, b: -1 }, r: "你忙了一整天。他们吃到最后一粒米，还要了菜谱。" },
      { t: "一起包饺子", fx: { m: -40, n: 6, h: 5 }, r: "饺子什么形状都有，有一个像小船，被所有人拍了照。" },
      { t: "去中餐馆", fx: { m: -150, n: 3 }, r: "你点了一桌菜单上没有的菜。同事说这是他们吃过最好吃的中餐。" }
    ] },
  { id: "car2", ic: "🚗", g: "money", cond: function (S) { return S.f.car && S.y >= 8; }, every: 10, chance: 0.4,
    title: "旧车该换了", text: "修车师傅说：「这车还能开，但下次 TÜV 难说。」",
    opts: [
      { t: "换一辆电动车", fx: { m: -12000, h: 4 }, r: "你开始研究充电桩地图。第一个月的充电费让你很开心。" },
      { t: "再开两年", fx: { m: -800, h: -1 }, r: "你换了刹车和轮胎，车又能跑了。" },
      { t: "卖了车，用公交和共享汽车", fx: { m: 3000, b: 2 }, r: "你发现没车的日子也挺好，周末去哪儿都坐火车。", fn: function (S) { S.f.car = false; } }
    ] },
  { id: "speech", ic: "🎙️", g: "people", cond: function (S) { return S.job >= 2 && S.s.d >= 45; }, chance: 0.4,
    title: "全员大会上要你讲五分钟", text: "老板说你的项目做得好，想让你在全员大会上讲讲。用德语。",
    opts: [
      { t: "好，用德语讲", fx: { d: 5, n: 8, h: -3 }, r: "你在镜子前练了二十遍。讲完时大家鼓掌，有人说「Sehr gut!」", fn: function (S) { S.promo = (S.promo || 0) + 0.08; } },
      { t: "用英语讲", fx: { n: 4 }, r: "讲得很流利，就是后排几位年纪大的同事有点跟不上。" },
      { t: "请同事替你讲", fx: { h: 2, n: -2 }, r: "同事讲得很好，提了你的名字。" }
    ] },
  { id: "deFriend", ic: "🫂", g: "people", cond: function (S) { return S.y >= 2 && S.s.n >= 30; }, every: 8, chance: 0.4,
    title: "德国同事约你周末爬山", text: "早上 7 点在火车站集合，全程 18 公里，自带干粮。",
    opts: [
      { t: "去！", fx: { b: 6, n: 6, d: 3, h: 2 }, r: "爬到山顶，大家拿出黄油面包和苹果，你拿出了卤蛋。卤蛋被抢光了。" },
      { t: "约个短一点的", fx: { n: 3, b: 2 }, r: "你们走了 6 公里，在山脚的啤酒花园待了一下午。" },
      { t: "周末只想躺着", fx: { h: 2 }, r: "你在床上看了一部电视剧。" }
    ] },
  { id: "parentsMove", ic: "🧳", g: "people", cond: function (S) { return S.par >= 68 && S.par <= 82 && S.st !== "seek" && !S.f.parCame; }, chance: 0.25,
    title: "要不要接爸妈来德国住？", text: "爸妈年纪大了。你想过接他们来，但语言、医保和签证都是难题。",
    opts: [
      { t: "先来住三个月试试", fx: { m: -3000, h: 6 }, r: "爸妈很喜欢附近的公园，但吃不惯面包，三个月后还是回去了。" },
      { t: "每年回国陪他们一个月", fx: { m: -2500, h: 4, n: -2 }, r: "你和公司商量好，每年把假期攒在一起回国。" },
      { t: "请国内的亲戚多照应", fx: { h: -3 }, r: "表哥每周去看他们一次，给你发照片。" }
    ],
    tip: { k: "父母来德国", t: "父母长期来德国团聚的门槛很高，通常要证明特殊困难；短期探亲用申根签证，180 天内最多 90 天，要买覆盖申根的医疗保险。" } },
  { id: "hobby", ic: "🎨", g: "life", cond: function (S) { return S.y >= 2; }, every: 7, chance: 0.4,
    title: "下班后学点什么？", text: "Volkshochschule 的新课表出来了，从陶艺到意大利语都有，价格很便宜。",
    opts: [
      { t: "陶艺课", fx: { m: -150, h: 6 }, r: "你做的第一个碗是歪的，但你每天都用它吃饭。" },
      { t: "合唱团", fx: { m: -60, n: 5, d: 3, h: 4 }, r: "你在圣诞音乐会上唱了一首德语歌，没跑调。" },
      { t: "攀岩", fx: { m: -200, b: 6, n: 3 }, r: "你的手臂酸了一周，但第一次登顶时大喊了一声。" }
    ],
    tip: { k: "Volkshochschule", t: "各城市的 Volkshochschule（VHS，成人教育中心）有很多便宜的兴趣课和语言课，很多也开融合课。" } },
  { id: "moveCity", ic: "🗺️", g: "life", cond: function (S) { return S.home === "rent" && S.y >= 6 && S.y <= 25; }, every: 12, chance: 0.2,
    title: "换个城市生活？", text: "你在别的城市找到了一个不错的机会。那边房租更便宜，但朋友都在这里。",
    opts: [
      { t: "搬去莱比锡", need: function (S) { return S.city.k !== "莱比锡"; }, fx: { m: -2500, n: -8, h: 2 }, r: "新城市，新开始，房租便宜了三分之一。", fn: function (S) { S.city = GAME.cities.filter(function (c) { return c.k === "莱比锡"; })[0] || S.city; } },
      { t: "搬去汉堡", need: function (S) { return S.city.k !== "汉堡"; }, fx: { m: -2500, n: -8, h: 2 }, r: "你开始习惯毛毛雨和港口的汽笛声。", fn: function (S) { S.city = GAME.cities.filter(function (c) { return c.k === "汉堡"; })[0] || S.city; } },
      { t: "留在这里", fx: { n: 3, h: 1 }, r: "你决定留下。这里已经是你的家了。" }
    ] }
]);

/* ---------- v7: repeating choices draw `show` options from a bigger pool each time.
   Options can need a situation, can be picked only once (once: 1), and leave flags that later events pick up. ---------- */
function picked(S, cid) { var n = 0; for (var k in (S.picked || {})) if (k.indexOf(cid + ":") === 0) n++; return n; }
LIFE.override = {
  kurs: { id: "kurs", ic: "🧑‍🏫", g: "people", cond: function (S) { return S.job >= 2; }, every: 4, chance: 0.45, show: 3,
    title: "五天的进修假",
    text: function (S) {
      if (S.f.skillData) return "人事又提醒你用进修假了。上次学的数据分析已经天天在用，这次想往哪儿走？";
      if (S.f.firstAid) return "又到了申请进修假的时候。抽屉里那个急救包还在，这回想学点别的。";
      return "人事说今年你还有五天进修假，课自己挑，公司报销。";
    },
    opts: [
      { t: "学数据分析", once: 1, fx: { m: -300, h: -1 }, set: ["skillData"], r: "Excel 透视表之后，你学会了 Python。", fn: function (S) { S.promo = (S.promo || 0) + 0.08; } },
      { t: "进阶：机器学习入门", once: 1, need: function (S) { return S.f.skillData; }, fx: { h: -2, d: 1 }, set: ["skillML"], r: "你第一次训练出一个能用的模型，预测下个月的仓库库存。", fn: function (S) { S.promo = (S.promo || 0) + 0.1; } },
      { t: "德语 C1 强化班", need: function (S) { return S.s.d < 80; }, fx: { d: 7, m: -200, h: -2 }, set: ["deC1"], r: "五天全德语，第五天你开始用德语自言自语。" },
      { t: "急救员培训", once: 1, fx: { b: 2, n: 3, h: 2 }, set: ["firstAid"], r: "你成了办公室的急救员，抽屉里多了一个急救包。" },
      { t: "项目管理认证", once: 1, need: function (S) { return S.job >= 3; }, fx: { h: -3, m: -400 }, set: ["pm"], r: "考试那天你画了一张巨大的甘特图，考官说很少见这么认真的。", fn: function (S) { S.promo = (S.promo || 0) + 0.1; } },
      { t: "学用 AI 工具", once: 1, fx: { h: 1 }, set: ["ai"], r: "你学会了让 AI 帮你写会议纪要。第一次用时它把你的名字写成了「Herr Tee」。" },
      { t: "北海边的写作营", once: 1, fx: { h: 8, m: -500 }, set: ["writer"], r: "五天里你写完了一篇关于第一年在德国的短文，海风把稿纸吹走了两次。" },
      { t: "木工入门", once: 1, need: function (S) { return S.home !== "wg"; }, fx: { h: 5, m: -350 }, set: ["diy"], r: "你做的第一个小板凳有点晃，但你每天都坐。" },
      { t: "给带娃父母的时间管理课", need: function (S) { return S.kids.length > 0; }, fx: { h: 5 }, r: "老师说：「先把自己的时间排进日历。」你把周四晚上写上了「我」。" }
    ],
    tip: { k: "进修假", t: "大多数联邦州有 Bildungsurlaub，一般每年 5 个工作日带薪进修，巴伐利亚和萨克森没有。要提前向公司申请，课程要经过认可。" } },

  vacation: { id: "vacation", ic: "🏖️", g: "life", cond: function (S) { return S.y >= 1 && S.job >= 1; }, every: 3, chance: 0.6, show: 3,
    title: "今年的年假怎么过",
    text: function (S) { return S.f.parTrip && S.par < 80 ? "爸妈还在念叨上次一起坐火车游欧洲的事。今年的年假，你打算怎么过？" : "同事三月就把八月的假请好了。你的日历还是一片空白。"; },
    opts: [
      { t: "回国三周", fx: { m: -2500, h: 8, n: -2 }, r: "吃遍了想念的馆子，回来胖了三公斤。" },
      { t: "去南欧的海边", fx: { m: -1800, h: 10, b: 3 }, r: "晒黑了，同事说你终于像休过假的人了。" },
      { t: "在家躺两周", fx: { h: 5, b: 2 }, r: "睡到自然醒，阳台上的番茄红了。" },
      { t: "不休了，攒着", fx: { m: 300, h: -6, b: -3 }, r: "年底 HR 提醒你，假期快过期了。" },
      { t: "接爸妈来，一起坐火车游欧洲", once: 1, need: function (S) { return S.par < 75 && S.st !== "seek"; }, fx: { m: -4500, h: 12, d: 1 }, set: ["parTrip"], r: "爸爸在威尼斯迷了路，妈妈在巴黎买了一条丝巾。回来后他们给每个亲戚都看了照片。" },
      { t: "阿尔卑斯山徒步一周", fx: { m: -900, b: 8, h: 7 }, set: ["hiker"], r: "住山间小屋，睡上下铺，早上五点被牛铃叫醒。" },
      { t: "开车环游黑森林", need: function (S) { return S.f.car; }, fx: { m: -1200, h: 7 }, r: "你在一个小镇吃到了正宗的黑森林蛋糕，奶油比蛋糕还多。" },
      { t: "带娃去农场度假", need: function (S) { return kidIn(S, 2, 12); }, fx: { m: -1100, h: 9, b: 3 }, r: "孩子每天早上帮忙喂鸡，晚上倒头就睡。你也是。" },
      { t: "去看已经回国的老朋友", need: function (S) { return S.useCount && S.useCount.friendLeaves; }, fx: { m: -2000, h: 9, n: 3 }, r: "你们在老家的大排档坐到凌晨，像回到了刚到德国的那年。" },
      { t: "北海小岛骑车", fx: { m: -700, b: 5, h: 6 }, r: "岛上没有汽车，风大到骑车像在爬坡。晚上的海鲜很新鲜。" }
    ],
    tip: { k: "年假", t: "法律规定每周上五天班的人每年至少有 20 天带薪年假，很多公司给 25 到 30 天。没休完的假一般当年作废，有特殊原因才能顺延到第二年 3 月 31 日前。" } },

  credit: { id: "credit", ic: "🗂️", g: "people", cond: function (S) { return S.job >= 2; }, every: 6, chance: 0.4, show: 3,
    title: "功劳被抢了",
    text: function (S) { return picked(S, "credit") ? "又来了。这次是另一个同事，在全组面前把你的方案讲成了 TA 的主意。上次的经验还记得吗？" : "你做了三个月的方案，同事在会上讲成了自己的主意。"; },
    opts: [
      { t: "会后单独找 TA 聊", fx: { n: 3, h: -2 }, r: "TA 有点尴尬，下次汇报时提了你的名字。" },
      { t: "在下次会上用德语讲清楚", need: function (S) { return S.s.d >= 50; }, fx: { n: 4, h: 3 }, r: "你把时间线讲得一清二楚。老板记住你了。", fn: function (S) { S.promo = (S.promo || 0) + 0.08; } },
      { t: "算了，不想惹事", fx: { h: -5 }, r: "那个周末你吃了一整盒冰淇淋。" },
      { t: "在周报里写清楚每一步", fx: { d: 2, n: 1 }, set: ["weekly"], r: "从此你的周报比谁都详细。老板开始转发你的周报当模板。" },
      { t: "约老板一对一聊", need: function (S) { return S.s.n >= 40; }, fx: { n: 2, h: 2 }, r: "老板听完点点头：「我知道是你做的。」你松了一口气。", fn: function (S) { S.promo = (S.promo || 0) + 0.05; } },
      { t: "用项目工具把分工全记下来", need: function (S) { return S.f.pm; }, fx: { n: 4, h: 2 }, r: "考证时学的那套派上了用场：每张卡片都写着负责人。没人再抢得走。" },
      { t: "下次主动请 TA 一起署名", fx: { n: 6, h: -1 }, r: "你们后来成了搭档。TA 说欠你一顿饭，现在已经欠了五顿。" }
    ] },

  headhunt: { id: "headhunt", ic: "📞", g: "money", cond: function (S) { return S.job >= 3 && S.worked >= 2; }, every: 5, chance: 0.4, show: 3,
    title: "猎头打来电话",
    text: function (S) { return S.f.jumped ? "又一个猎头。上次跳槽后你已经干满了两年，对方开的条件比上次还好。" : "另一个城市的公司，工资高 20%，要尽快答复。"; },
    opts: [
      { t: "跳！", fx: { n: -6, h: -3, m: -1500 }, set: ["jumped"], r: "新公司，新同事，又是一次搬家。工资涨了 15%。", fn: function (S) { S.worked = 0; S.raise = (S.raise || 0) + 0.15; } },
      { t: "拿 offer 跟老板谈涨薪", need: function (S) { return S.s.d >= 40 || S.s.n >= 50; }, fx: { h: 2 }, r: "老板沉默了五秒，然后说「我们看看」。下个月工资涨了 6%。", fn: function (S) { S.raise = (S.raise || 0) + 0.06; } },
      { t: "留下，现在挺好", fx: { h: 4 }, r: "你挂了电话，去茶水间泡了杯茶。" },
      { t: "去创业公司，拿期权", once: 1, fx: { h: 3, n: 2 }, set: ["options"], r: "工资没涨多少，但你拿到了一份期权协议，和一个会议室里的懒人沙发。", fn: function (S) { S.worked = 0; S.optY = S.y; S.raise = (S.raise || 0) + 0.03; } },
      { t: "只接受全远程", once: 1, need: function (S) { return S.s.d >= 40 || S.job >= 4; }, fx: { h: 5, n: -3 }, set: ["remote"], r: "对方同意了。你的通勤时间从一小时变成了从卧室走到书房的二十步。", fn: function (S) { S.worked = 0; S.raise = (S.raise || 0) + 0.08; } },
      { t: "去一家大公司", fx: { h: -2, n: 2 }, set: ["jumped"], r: "大楼有十二层，食堂有四个窗口。你的工位号是 7.214。", fn: function (S) { S.worked = 0; S.raise = (S.raise || 0) + 0.1; } }
    ] },

  kidHobby: { id: "kidHobby", ic: "⚽", g: "people", cond: function (S) { return kidIn(S, 6, 13); }, every: 3, chance: 0.6, show: 4,
    title: "孩子周末学什么",
    text: function (S) { return S.f.kidSport || S.f.kidMusic || S.f.kidCode ? "新学期了，孩子说想换点新花样，也可能继续学下去。" : "同学们周六都有安排。孩子问你：「我能学点什么？」"; },
    opts: [
      { t: "去 Verein 踢球", fx: { m: -200, n: 5, h: 2 }, set: ["kidSport"], r: "每周六你站在场边喊加油，和其他家长成了朋友。" },
      { t: "学钢琴", fx: { m: -1400, h: -1 }, set: ["kidMusic"], r: "家里每天傍晚响起同一首练习曲。" },
      { t: "周末中文学校", fx: { m: -500, h: -2 }, set: ["zhWeekend"], r: "孩子抱怨周六不能睡懒觉，但写会了自己的中文名字。" },
      { t: "什么都不报，自己玩", fx: { h: 4 }, r: "孩子在院子里挖了一个坑，说是在找恐龙。" },
      { t: "游泳队", need: function (S) { return S.used && S.used.a_seepferd; }, fx: { m: -300, b: 2, h: 2 }, set: ["kidSport"], r: "拿到小海马徽章之后，孩子要去游泳队。每周三晚上你闻起来都是氯水味。" },
      { t: "儿童编程营", need: function (S) { return kidIn(S, 9, 13); }, fx: { m: -450, d: 1 }, set: ["kidCode"], r: function (S) { return S.f.skillData ? "孩子写了一个小游戏。你看了代码，比你当年进修课上写的还整齐。" : "孩子写了一个会跳的小人，给全家演示了十遍。"; } },
      { t: "童子军 Pfadfinder", fx: { m: -150, n: 3, b: 2 }, set: ["kidScout"], r: "孩子学会了打绳结和生火，回家后要求在阳台上搭帐篷。" },
      { t: "跟爷爷奶奶视频学书法", need: function (S) { return S.par < 85; }, fx: { h: 5, m: -30 }, set: ["kidCalli"], r: "每周日早上，屏幕那头的爷爷奶奶比孩子还认真。" },
      { t: "儿童剧团", fx: { m: -250, d: 2, h: 3 }, set: ["kidStage"], r: "孩子在圣诞剧里演一棵树。全场最认真的一棵树。" }
    ] },

  hobby: { id: "hobby", ic: "🎨", g: "life", cond: function (S) { return S.y >= 2; }, every: 7, chance: 0.4, show: 3,
    title: "下班后学点什么？",
    text: function (S) { return S.f.hobbyPhoto || S.f.choir || S.f.climb ? "Volkshochschule 的新课表又来了。你上次报的课还在坚持，要不要再加一门？" : "Volkshochschule 的新课表出来了，从陶艺到意大利语都有，价格很便宜。"; },
    opts: [
      { t: "陶艺课", fx: { m: -150, h: 6 }, r: "你做的第一个碗是歪的，但你每天都用它吃饭。" },
      { t: "合唱团", fx: { m: -60, n: 5, d: 3, h: 4 }, set: ["choir"], r: "你在圣诞音乐会上唱了一首德语歌，没跑调。" },
      { t: "攀岩", fx: { m: -200, b: 6, n: 3 }, set: ["climb"], r: "你的手臂酸了一周，但第一次登顶时大喊了一声。" },
      { t: "摄影", fx: { m: -500, h: 5 }, set: ["hobbyPhoto"], r: "你买了一台二手相机，开始拍城里的老门牌。" },
      { t: "意大利语", fx: { m: -120, h: 3 }, r: "你学会了在意大利餐馆点菜。服务员用德语回答了你。" },
      { t: "在 VHS 教中文", once: 1, need: function (S) { return S.s.d >= 50; }, fx: { m: 600, n: 6, h: 4 }, set: ["teachZh"], r: "第一节课来了 14 个学生，有一位 70 岁的老先生说想读懂唐诗。" },
      { t: "社区花园", need: function (S) { return S.home !== "own"; }, fx: { b: 4, n: 4, h: 4 }, set: ["gardenClub"], r: "你分到了一小块地，种了小葱和豆角。邻居们都来问这是什么菜。" },
      { t: "学萨克斯", fx: { m: -700, h: 4, n: -1 }, r: "楼下邻居送来一张纸条：「练得越来越好了。」你不确定这是不是夸奖。" }
    ],
    tip: { k: "Volkshochschule", t: "各城市的 Volkshochschule（VHS，成人教育中心）有很多便宜的兴趣课和语言课，很多也开融合课。" } },

  neighbor: { id: "neighbor", ic: "🚪", g: "people", cond: function (S) { return S.y >= 1; }, every: 6, chance: 0.4, show: 3,
    title: function (S) { return S.f.neighborFriend ? "邻居又来敲门了" : "楼下邻居的纸条"; },
    text: function (S) { return S.f.neighborFriend ? "楼下的邻居站在门口：「周六院子里有个小聚会，你们来吗？能带点饺子吗？」" : "门上贴了一张纸条：「晚上十点以后请不要用洗衣机。」"; },
    opts: [
      { t: "送一盒巧克力，道歉", fx: { m: -10, n: 4, d: 1 }, r: "邻居后来帮你收了好几次快递。" },
      { t: "敲门，一起喝杯咖啡", need: function (S) { return S.s.d >= 35; }, fx: { n: 7, d: 2 }, set: ["neighborFriend"], r: "原来 TA 早上五点要上班。你们聊了一小时。" },
      { t: "当没看见", fx: { n: -4, h: -2 }, r: "楼道里碰见时，空气都是冷的。" },
      { t: "写一张更礼貌的回信贴回去", fx: { d: 3, n: 2 }, r: "你查了半小时词典写了三行字。第二天纸条下面多了一个笑脸。" },
      { t: "请邻居来家里吃饺子", need: function (S) { return S.s.n >= 30 || S.f.neighborFriend; }, fx: { m: -30, n: 8, h: 4 }, set: ["neighborFriend"], r: "邻居一口气吃了二十个，临走问能不能学包。" },
      { t: "带一盘饺子去院子聚会", need: function (S) { return S.f.neighborFriend; }, fx: { n: 6, h: 5, d: 2 }, r: "饺子十分钟就没了。你认识了整栋楼的人，连三楼那只猫的名字都知道了。" }
    ],
    tip: { k: "安静时间", t: "很多房子的 Hausordnung 规定晚上 22 点到早上 6 点、以及周日要安静。具体看你的租房合同和楼里的规定。" } },

  invite: { id: "invite", ic: "🍽️", g: "people", cond: function (S) { return S.y >= 1; }, every: 5, chance: 0.5, show: 3,
    title: "邀请同事来家里吃饭？",
    text: function (S) { return picked(S, "invite") ? "上次请客之后，同事们一直问你下次什么时候。" : "同事说很想尝尝「真正的中国菜」。"; },
    opts: [
      { t: "做一桌八个菜", fx: { m: -120, n: 8, h: 3, b: -1 }, r: "你忙了一整天。他们吃到最后一粒米，还要了菜谱。" },
      { t: "一起包饺子", fx: { m: -40, n: 6, h: 5 }, r: "饺子什么形状都有，有一个像小船，被所有人拍了照。" },
      { t: "去中餐馆", fx: { m: -150, n: 3 }, r: "你点了一桌菜单上没有的菜。同事说这是他们吃过最好吃的中餐。" },
      { t: "火锅局", fx: { m: -80, n: 7, h: 4 }, r: "同事第一次吃毛肚，表情从害怕到惊喜只用了五秒。" },
      { t: "阳台烧烤，换他们教你做德国菜", fx: { m: -60, n: 5, d: 3 }, r: "你学会了做土豆沙拉，每家的做法都不一样，大家争了一晚上。" },
      { t: "带孩子的周末下午茶", need: function (S) { return kidIn(S, 2, 12); }, fx: { m: -40, n: 6, h: 3 }, r: "孩子们在客厅搭了一个纸箱城堡，大人们在厨房聊到天黑。" }
    ] }
};
LIFE.choices = LIFE.choices.map(function (c) { return LIFE.override[c.id] || c; });

/* Later events that remember those choices. */
LIFE.autos = LIFE.autos.concat([
  { id: "dataUse", once: 1, ic: "📊", g: "money", cond: function (S) { return S.f.skillData && S.job >= 2; }, t: "你用进修时学的 Python 写了个小脚本，把每月报表从两天缩到半小时。老板问你是怎么做到的。", fx: { h: 4, n: 3 }, fn: function (S) { S.promo = (S.promo || 0) + 0.08; } },
  { id: "mlUse", once: 1, ic: "🤖", g: "money", cond: function (S) { return S.f.skillML; }, t: "你做的库存预测模型上线了，仓库少压了一大批货。你的名字第一次出现在了公司通讯里。", fx: { h: 5, n: 5 } },
  { id: "aiUse", once: 1, ic: "✨", g: "life", cond: function (S) { return S.f.ai; }, t: "AI 工具帮你把周报从两小时缩到二十分钟。省下的时间你拿去和同事喝咖啡了。", fx: { h: 3, n: 2 } },
  { id: "firstAidUse", once: 1, ic: "⛑️", g: "people", cond: function (S) { return S.f.firstAid; }, t: "地铁站有人突然晕倒。你第一个蹲下去检查呼吸、让旁边的人打 112。急救课没白上。", fx: { h: 6, n: 4 },
    tip: { k: "急救电话", t: "急救和消防打 112，警察打 110。值班医生（不紧急但看病）打 116 117。" } },
  { id: "pmUse", once: 1, ic: "📌", g: "people", cond: function (S) { return S.f.pm && S.job >= 3; }, t: "项目按时上线，你画的那张甘特图被别的组借去当了模板。", fx: { n: 5, h: 3 } },
  { id: "writerPub", once: 1, ic: "📰", g: "people", cond: function (S) { return S.f.writer && S.s.d >= 45; }, t: "写作营里写的那篇短文，你翻译成德语投给了城市杂志。居然登出来了，稿费 80 欧。", fx: { h: 8, n: 4, m: 80, d: 2 } },
  { id: "diyShelf", once: 1, ic: "🪚", g: "life", cond: function (S) { return S.f.diy; }, t: "你自己做了一个书架，木工课老师来看了说：「专业的。」那个晃的小板凳也修好了。", fx: { h: 5, m: -120 } },
  { id: "parTripMemory", once: 1, ic: "🖼️", g: "people", cond: function (S) { return S.f.parTrip && S.par >= 72; }, t: "视频里，妈妈把那年游欧洲的照片做成了相册，摆在客厅最显眼的地方。", fx: { h: 6 } },
  { id: "optionsEnd", once: 1, ic: "🎲", g: "money", cond: function (S) { return S.f.options && S.y - (S.optY || 0) >= 4; }, t: function (S) { return S.optY % 2 ? "创业公司被一家大公司收购了。期权换成了一笔钱，你请全组吃了一顿饭。" : "创业公司没撑住，关门了。期权协议被你夹进了相册，当作一段经历。"; }, fx: function (S) { return S.optY % 2 ? { m: 18000, h: 8 } : { h: -6 }; }, fn: function (S) { if (!(S.optY % 2)) { S.worked = 0; } } },
  { id: "remoteLife", once: 1, ic: "🏡", g: "life", cond: function (S) { return S.f.remote && S.home === "rent"; }, t: "全远程之后，你们搬到了城郊。房租便宜了，窗外是一片田，早上有鹿。", fx: { h: 6, b: 3, n: -3 }, fn: function (S) { S.city = Object.assign({}, S.city, { kalt: Math.round(S.city.kalt * 0.75 * 10) / 10 }); } },
  { id: "hikerAgain", once: 1, ic: "🥾", g: "life", cond: function (S) { return S.f.hiker; }, t: "你在阿尔卑斯山认识的徒步伙伴发来消息：明年夏天要不要一起走一段更长的路？", fx: { h: 4, n: 3, b: 2 } },
  { id: "kidSportWin", once: 1, ic: "🏆", g: "people", cond: function (S) { return S.f.kidSport && kidIn(S, 8, 16); }, t: "孩子的球队拿了区里的冠军。颁奖的时候，孩子在人群里找到你，用力挥手。", fx: { h: 8, n: 3 } },
  { id: "kidConcert", once: 1, ic: "🎹", g: "people", cond: function (S) { return S.f.kidMusic && kidIn(S, 8, 16); }, t: "音乐学校的汇报演出，孩子弹完鞠了一躬。你想起那几年每天傍晚的练习曲。", fx: { h: 8 } },
  { id: "kidCodeWin", once: 1, ic: "💡", g: "people", cond: function (S) { return S.f.kidCode && kidIn(S, 11, 18); }, t: "孩子在青少年编程比赛 Jugend forscht 的地区赛上拿了奖，项目是一个提醒垃圾分类日的小程序。", fx: { h: 8, n: 2 } },
  { id: "kidScoutCamp", once: 1, ic: "🔥", g: "people", cond: function (S) { return S.f.kidScout && kidIn(S, 8, 15); }, t: "孩子跟童子军去露营了一周，回来晒黑了，还会用打火石生火。", fx: { h: 5 } },
  { id: "kidCalliGift", once: 1, ic: "🖌️", g: "people", cond: function (S) { return S.f.kidCalli && kidIn(S, 8, 18); }, t: "孩子写了一幅「福」字寄回国给爷爷奶奶，被裱起来挂在了客厅。", fx: { h: 7 } },
  { id: "kidStageShow", once: 1, ic: "🎭", g: "people", cond: function (S) { return S.f.kidStage && kidIn(S, 9, 17); }, t: "这次孩子在剧里演主角了，台词全是德语，一句没忘。你在台下哭得比谁都厉害。", fx: { h: 8, d: 1 } },
  { id: "choirConcert", once: 1, ic: "🎼", g: "people", cond: function (S) { return S.f.choir; }, t: "合唱团在教堂办了圣诞音乐会，你站在第二排。团员们说明年想唱一首中文歌，让你来教。", fx: { h: 6, n: 4, d: 2 } },
  { id: "photoShow", once: 1, ic: "📷", g: "people", cond: function (S) { return S.f.hobbyPhoto; }, t: "你拍的老门牌系列在社区图书馆展出了。有位老人站在一张照片前说：「这是我出生的那栋楼。」", fx: { h: 8, n: 4 } },
  { id: "teachZhStudent", once: 1, ic: "🀄", g: "people", cond: function (S) { return S.f.teachZh; }, t: "你在 VHS 的中文学生里，那位 70 岁的老先生给你寄来一张卡片，用中文写着「床前明月光」。", fx: { h: 8, n: 3 } },
  { id: "gardenHarvest", once: 1, ic: "🫛", g: "people", cond: function (S) { return S.f.gardenClub; }, t: "社区花园丰收节，你的豆角最受欢迎。有人问你能不能分点种子。", fx: { h: 5, n: 4 } },
  { id: "neighborHelp", once: 1, ic: "🫶", g: "people", cond: function (S) { return S.f.neighborFriend; }, t: "你回国两周，楼下的邻居帮你浇花、收信，回来时冰箱里还多了一块蛋糕。", fx: { h: 6, n: 3 } },
  { id: "weeklyPraise", once: 1, ic: "📝", g: "people", cond: function (S) { return S.f.weekly && S.job >= 2; }, t: "你那份详细的周报被老板拿去给新同事当范本。年度谈话时，老板说你的工作「一眼就看得清」。", fx: { n: 4, h: 3 }, fn: function (S) { S.promo = (S.promo || 0) + 0.05; } }
]);

/* ---------- v8: what you own. S.own = { car, bike, ev }, S.lic = "cn" (Chinese licence), "none" or "de".
   Car events read these, so you need a licence before a car, and once you have a car you are asked about changing it, not buying one. ---------- */
function setCars(S, n) { S.own = S.own || { car: 0, bike: 0, ev: 0 }; S.own.car = Math.max(0, n); S.f.car = S.own.car > 0; if (!S.own.car) S.own.ev = 0; if (n > 0) S.carY = S.y; }
function hasLic(S) { return S.lic === "de" || S.f.license; }
LIFE.assetList = function (S) {
  var o = S.own || {}, a = [];
  if (o.car) a.push(o.car > 1 ? o.car + " 辆车" : o.ev ? "电动车" : "有车");
  if (o.bike) a.push("自行车");
  if (S.lic === "de" || S.f.license) a.push("德国驾照");
  return a;
};
LIFE.override2 = {
  license: { id: "license", ic: "🚦", g: "money", cond: function (S) { return !hasLic(S) && (S.y >= 1 || S.lic === "cn"); }, every: 4, show: 3,
    force: function (S) { return S.lic === "cn" && S.y === 0; }, chance: function (S) { return S.lic === "cn" && S.y === 0 ? 0.95 : 0.5; },
    title: function (S) { return S.lic === "cn" ? (S.y === 0 ? "中国驾照还能开半年" : "中国驾照早就不能开了") : "要不要在德国学车"; },
    text: function (S) {
      if (S.lic === "cn" && S.y === 0) return "你在国内有驾照。登记住址后它在德国只能用 6 个月，之后要换成德国驾照。";
      if (S.lic === "cn") return "过了那 6 个月，国内的驾照在德国就不能开了。想开车，就得去考理论和路考。好几年没摸方向盘了。";
      return picked(S, "license") ? "上次没考。现在周末想出城，又想起了学车的事。" : "你在国内没学过车。在德国从零开始学，要上驾校。";
    },
    opts: [
      { t: "趁现在，马上去换", need: function (S) { return S.lic === "cn" && S.y === 0; }, fx: { h: -4, d: 2 }, r: "", fn: function (S, R) {
        S.lic = "de"; S.f.license = true;
        if (R() < 0.8 + S.s.d / 500) { S.s.m -= 1300; return "不用上满驾校课时，你只约了几节课熟悉右侧优先和环岛。理论用英语考，路考一次过。一共花了约 1300 欧。"; }
        S.s.m -= 1700; return "路考时你忘了右侧优先，考官踩了副驾的刹车。补了两节课重考，一共 1700 欧。"; } },
      { t: "去考理论和路考", need: function (S) { return S.lic === "cn" && S.y > 0; }, fx: { h: -6, d: 2 }, r: "", fn: function (S, R) {
        S.lic = "de"; S.f.license = true;
        if (R() < 0.5 + S.s.d / 300) { S.s.m -= 1800; return "手生了，你多约了十节课才找回感觉。路考一次过，一共花了 1800 欧。"; }
        S.s.m -= 2600; S.s.h -= 4; return "好几年没开车，路考时紧张得把雨刷当成了转向灯。补课、重考，一共花了 2600 欧。"; } },
      { t: "报驾校，从零学起", need: function (S) { return S.lic !== "cn"; }, fx: { h: -8, d: 3 }, r: "", fn: function (S, R) {
        S.lic = "de"; S.f.license = true;
        if (R() < 0.35 + S.s.d / 300) { S.s.m -= 3500; return "急救课、视力、一千多道理论题、二十多节练车课加夜间和高速的特别课，一次全过。花了 3500 欧，和小半年的周末。"; }
        S.s.m -= 4300; S.s.h -= 6; return "路考第一次没过，考官说你在右边有路口时没让右。补课、重考，一共花了 4300 欧。"; } },
      { t: "先拿中国驾照开着，半年后再说", need: function (S) { return S.lic === "cn" && S.y === 0; }, fx: { h: 3, m: -250 }, r: "你租车去了一趟海边。半年一过，这本驾照在德国就不能再开了。" },
      { t: "先不考，公共交通也能活", fx: { h: 1 }, r: "你办了德国票，周末坐区域火车出城。" },
      { t: "等德语再好一点再考", need: function (S) { return S.s.d < 50; }, fx: { d: 2 }, r: "你先把交通标志的德语名字背了一遍。" }
    ],
    tip: { k: "驾照", t: "外国驾照在德国登记常住后最多用 6 个月。中国不在免考名单上，换德国驾照要过急救课、视力、理论和路考，但不用上满驾校规定的课时；从零学车要上完整驾校课程，平均约 3500 欧。理论可用英语等 12 种语言考，没有中文。" } },

  car: { id: "car", ic: "🚗", g: "money", cond: function (S) { return S.y >= 1 && hasLic(S) && !(S.own && S.own.car); }, every: 5, chance: 0.5, show: 3,
    title: function (S) { return S.f.hadCar ? "又想买车了" : "买不买车"; },
    text: function (S) { return S.f.hadCar ? "卖车之后过了几年没车的日子。最近周末出城越来越多。" : "德国驾照到手了。周末想去郊外，公共交通要换三次车。"; },
    opts: [
      { t: "买辆二手车", fx: { m: -9000, h: 6 }, r: "你开着它去了阿尔卑斯山。", fn: function (S) { setCars(S, 1); S.f.hadCar = true; } },
      { t: "买辆小电动车", need: function (S) { return S.s.m >= 30000; }, fx: { m: -26000, h: 5 }, r: "你开始研究充电桩地图。", fn: function (S) { setCars(S, 1); S.own.ev = 1; S.f.hadCar = true; } },
      { t: "全新的家用车", need: function (S) { return S.s.m >= 45000 && S.kids.length; }, fx: { m: -36000, h: 6 }, r: "后排装了两个儿童座椅，后备箱能放下推车和一周的菜。", fn: function (S) { setCars(S, 1); S.f.hadCar = true; } },
      { t: "办德国票，偶尔租车", fx: { m: -760, h: 2 }, set: ["dt"], r: "全国短途车随便坐，晚点也算风景。" },
      { t: "加入共享汽车", need: function (S) { return S.city.kalt >= 13; }, fx: { m: -400, h: 2 }, set: ["carShare"], r: "手机一点，楼下就有车。搬家那天你租了一辆小货车。" }
    ],
    tip: { k: "用车", t: "Deutschlandticket 2026 年每月 63 欧，全国短途公共交通都能坐。私家车每两年做一次 TÜV。" } },

  car2: { id: "car2", ic: "🚗", g: "money", cond: function (S) { return S.own && S.own.car >= 1 && S.y - (S.carY || 0) >= 5; }, every: 5, chance: 0.45, show: 3,
    title: function (S) { return S.own.car > 1 ? "家里两辆车" : "车的事"; },
    text: function (S) { return S.own.car > 1 ? "两辆车的保险、税、TÜV 加起来，你算了一笔账。" : "修车师傅说：「这车还能开，但下次 TÜV 难说。」"; },
    opts: [
      { t: "换一辆电动车", need: function (S) { return !S.own.ev; }, fx: { m: -14000, h: 4 }, r: "旧车卖了，新车装上了家用充电盒。第一个月的电费账单让你很开心。", fn: function (S) { S.own.ev = 1; S.carY = S.y; } },
      { t: "换辆二手的", fx: { m: -6000, h: 2 }, r: "旧车折了点钱，换了一辆车况更好的二手车。", fn: function (S) { S.carY = S.y; } },
      { t: "修修再开两年", fx: { m: -800, h: -1 }, r: "你换了刹车和轮胎，车又能跑了。" },
      { t: "买第二辆车", need: function (S) { return S.own.car === 1 && S.partner && S.kids.length && S.s.m >= 15000; }, fx: { m: -9000, h: 3 }, r: "一个接送孩子，一个上班。停车位变成了新问题。", fn: function (S) { setCars(S, 2); } },
      { t: "卖掉一辆", need: function (S) { return S.own.car > 1; }, fx: { m: 5000, h: 2 }, r: "少了一辆车，家里的时间表重新排了一遍，但省了不少钱。", fn: function (S) { setCars(S, 1); } },
      { t: "卖了车，用公交和共享汽车", need: function (S) { return S.own.car === 1; }, fx: { m: 3000, b: 2 }, r: "你发现没车的日子也挺好，周末去哪儿都坐火车。", fn: function (S) { setCars(S, 0); } }
    ] },

  dticket: { id: "dticket", ic: "🎫", g: "money", cond: function (S) { return S.y >= 1 && !S.f.commute; }, chance: 0.6,
    title: "以后怎么上班", text: function (S) { return S.own && S.own.car ? "通勤 40 分钟。车停在楼下，公交站也不远。" : "通勤 40 分钟。公交、自行车，各有各的好。"; },
    opts: [
      { t: "办 Deutschlandticket", fx: { m: -760, n: 1 }, set: ["commute", "dt"], r: "全国的短途公交随便坐，周末说走就走。" },
      { t: function (S) { return S.own && S.own.bike ? "骑家里那辆自行车" : "买辆好自行车"; }, fx: function (S) { return S.own && S.own.bike ? { b: 6 } : { m: -900, b: 6 }; }, set: ["commute", "bikeC"], r: "腿粗了一圈，雨衣成了你最常穿的外套。", fn: function (S) { S.own.bike = Math.max(1, S.own.bike || 0); } },
      { t: "开车", need: function (S) { return S.own && S.own.car; }, fx: { m: -2400, h: 2 }, set: ["commute"], r: "早上堵在 A 字头的高速上听播客。" }
    ],
    tip: { k: "德国票", t: "Deutschlandticket 2026 年每月 63 欧，全国短途公交和区域火车都能坐，按月订阅，可以月月取消。很多公司会补贴（Jobticket）。" } }
};
LIFE.choices = LIFE.choices.map(function (c) { return LIFE.override2[c.id] || c; });
LIFE.autos = LIFE.autos.map(function (a) {
  if (a.id === "bike") return { id: "bike", once: 1, ic: "🚲", g: "life", cond: function (S) { return S.y >= 2 && !(S.own && (S.own.car || S.own.bike)); }, t: "你在跳蚤市场买了一辆二手自行车，开始骑车上下班，风雨无阻（下冰雹除外）。", fx: { b: 6, m: 150 }, fn: function (S) { S.own.bike = 1; } };
  if (a.id === "euroTrip") return { id: "euroTrip", max: 6, ic: "✈️", g: "life", cond: a.cond, w: 1, t: function (S) { var car = S.own && S.own.car; return ["周末飞去巴塞罗那，回来皮肤晒成了两个色。", "坐夜车去了维也纳，早上醒来已经在另一个国家了。", car ? "开车去了阿尔卑斯山，看到雪山时整车人都安静了。" : "坐火车去了阿尔卑斯山脚下，看到雪山时整节车厢都安静了。", "坐火车去了阿姆斯特丹，自行车比人还多。"][S.y % 4]; }, fx: { m: -700, h: 7 } };
  return a;
});
LIFE.autos = LIFE.autos.concat([
  { id: "bikeKid", once: 1, ic: "🚲", g: "people", cond: function (S) { return S.own && S.own.bike && kidIn(S, 1, 5); }, t: "你给自行车后座装了儿童座椅。孩子坐在后面，一路数路过的狗。", fx: { h: 5, b: 2, m: -120 } },
  { id: "evCharge", once: 1, ic: "🔌", g: "life", cond: function (S) { return S.own && S.own.ev; }, t: "公司停车场装了充电桩。你算了算，一年的油钱省下了一次短途旅行。", fx: { h: 3, m: 600 } },
  { id: "carShareMove", once: 1, ic: "🚐", g: "life", cond: function (S) { return S.f.carShare && !(S.own && S.own.car); }, t: "朋友搬家，你用共享汽车 App 租了一辆小货车，搬完只花了 40 欧。", fx: { n: 4, m: -40 } },
  { id: "twoCars", once: 1, ic: "🅿️", g: "life", cond: function (S) { return S.own && S.own.car > 1; }, t: "两辆车，一个停车位。你开始研究住户停车证（Bewohnerparkausweis）。", fx: { h: -2, m: -120 } }
]);

/* ---------- v8: a few imagined future years. They only happen once the calendar reaches them, so a long life looks like the future it is set in. ---------- */
function yr(S) { return 2026 + S.y; }
LIFE.autos = LIFE.autos.concat([
  { id: "f_amtApp", once: 1, ic: "📱", g: "amt", cond: function (S) { return yr(S) >= 2031; }, t: "搬家后的登记终于能在手机上办了，五分钟搞定。你想起当年半夜刷 Termin 的日子。", fx: { h: 4 } },
  { id: "f_robobus", once: 1, ic: "🚐", g: "life", cond: function (S) { return yr(S) >= 2032; }, t: "城里开始试运行无人驾驶小巴。你坐了一次，它在环岛前犹豫了很久，最后很有礼貌地让了右。", fx: { h: 3 } },
  { id: "f_heat", once: 1, ic: "🌡️", g: "life", cond: function (S) { return yr(S) >= 2033 && S.home !== "wg"; }, t: "又一个破纪录的夏天，连着两周 38 度。你终于在卧室装了空调。", fx: { m: -1800, b: -1 } },
  { id: "f_aiTax", once: 1, ic: "🤖", g: "money", cond: function (S) { return yr(S) >= 2034 && S.job >= 1; }, t: "AI 助手把一整年的收据整理好，报税表自动填完了。你只需要检查和签字。", fx: { h: 4, m: 200 } },
  { id: "f_noPetrol", once: 1, ic: "⛽", g: "money", cond: function (S) { return yr(S) >= 2035 && S.own && S.own.car && !S.own.ev; }, t: "车行里的新车几乎都是电动的了。你算了算，这辆油车大概是你的最后一辆。", fx: { h: -1 } },
  { id: "f_4day", once: 1, ic: "📅", g: "people", cond: function (S) { return yr(S) >= 2037 && S.job >= 2; }, t: function (S) { return "公司开始试行四天工作制。" + (kidIn(S, 0, 12) ? "周五成了你的带娃日。" : "周五你去爬山、去游泳，或者什么都不干。"); }, fx: { h: 7, b: 3 } },
  { id: "f_rhine", once: 1, ic: "🚢", g: "life", cond: function (S) { return yr(S) >= 2038; }, t: "夏天莱茵河的水位又低到货船半载。新闻里讨论的是怎么和越来越热的夏天相处。", fx: { h: -1 } },
  { id: "f_subtitles", once: 1, ic: "👓", g: "people", cond: function (S) { return yr(S) >= 2040 && S.job >= 1; }, t: "新来的同事戴着实时字幕眼镜开会，第一天就听懂了所有内容。你想起自己当年第一次开组会，一半靠猜。", fx: { h: 2, n: 2 } },
  { id: "f_holo", once: 1, ic: "📞", g: "people", cond: function (S) { return yr(S) >= 2042 && S.par >= 70; }, t: "新的视频通话像真人坐在对面。妈妈开口第一句话还是：「吃饭了没？」", fx: { h: 5 } },
  { id: "f_aiDoctor", once: 1, ic: "🩺", g: "life", cond: function (S) { return yr(S) >= 2044 && S.age >= 45; }, t: "家庭医生用 AI 看了你的体检数据，十分钟就给出了建议：多走路，少熬夜。和三十年前一样。", fx: { b: 3 } },
  { id: "f_selfPark", once: 1, ic: "🅿️", g: "life", cond: function (S) { return yr(S) >= 2046 && S.own && S.own.car; }, t: "你的车第一次自己停进了窄窄的车位。你站在旁边，有点失落。", fx: { h: 2 } },
  { id: "f_newcomer", once: 1, ic: "🧳", g: "people", cond: function (S) { return yr(S) >= 2048 && S.y >= 15; }, t: "公司来了个刚落地的年轻人，问你在哪儿办登记。你笑了：「现在手机上就行。不过，周日超市还是不开。」", fx: { h: 5, n: 3 } },
  { id: "f_pflege", once: 1, ic: "🦾", g: "people", cond: function (S) { return yr(S) >= 2050 && S.age >= 50; }, t: "楼下的老邻居家来了一个护理机器人，会提醒吃药，也会陪着下棋。邻居说它棋下得太好，不好玩。", fx: { h: 2, n: 1 } },
  { id: "f_oldest", once: 1, ic: "🏅", g: "people", cond: function (S) { return yr(S) >= 2052 && S.job >= 1 && S.y >= 20; }, t: "你成了组里在德国待得最久的人。新同事把你当成了活的德国生活路标。", fx: { h: 5, n: 4 } },
  { id: "f_mars", once: 1, ic: "🚀", g: "life", cond: function (S) { return yr(S) >= 2055; }, t: "新闻说第一批人类要去火星了。你想：再远，也不过是又一次「来都来了」。", fx: { h: 3 } }
]);

/* v9 age gates (L, 2026-12-21: "60 岁还在讨论买车，60 岁还在被抢功劳").
   [youngest, oldest] age at which a choice or auto may appear; game.js lifeOk() checks this table before cond.
   Career moves stop in the 50s, first licence / first car by the late 50s, no more WG after 40. */
LIFE.ages = {
  hunt: [0, 58], path: [0, 52], startup: [0, 55], move: [0, 55], moveCity: [0, 58], grind: [0, 60],
  credit: [0, 52], headhunt: [0, 57], kurs: [0, 60], speech: [0, 62], layoff: [0, 63],
  license: [0, 52], car: [0, 55], car2: [0, 60], buy: [0, 58], wgDrama: [0, 40],
  tax1: [0, 45], depWork: [0, 55], conference: [0, 58], intern: [28, 64], pollen: [0, 45]
};
