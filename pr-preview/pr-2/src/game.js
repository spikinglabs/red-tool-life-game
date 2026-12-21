/* Termin 人生 (Allo Land game): engine. Plain ES2017, no modules, no inline handlers
   (Xiaohongshu 小工具 rules: Android WebView / Chrome 61). */
(function () {
  "use strict";
  var G = window.GAME;
  var NAME = G.title, NAME_A = G.titleA, NAME_B = G.titleB;
  var app = document.getElementById("app");
  var CODE_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  var STAT = [
    { k: "m", name: "存款", c: "#b8860b" },
    { k: "d", name: "德语", c: "#1d4f91" },
    { k: "h", name: "心态", c: "#c8102e" },
    { k: "n", name: "人脉", c: "#1f7a4d" },
    { k: "b", name: "健康", c: "#0e7c86" }
  ];

  /* ---------- small helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function has(list, x) { return list.indexOf(x) !== -1; }
  function copy(o) { var r = {}; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r[k] = o[k]; return r; }
  function euro(v) { var s = Math.abs(Math.round(v)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); return (v < 0 ? "-" : "") + "€" + s; }
  function rngFrom(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function newCode() { var s = ""; for (var i = 0; i < 6; i++) s += CODE_ABC[Math.floor(Math.random() * CODE_ABC.length)]; return s; }
  function codeOk(c) { if (!/^[A-Z0-9]{6}$/.test(c)) return false; for (var i = 0; i < 6; i++) if (CODE_ABC.indexOf(c[i]) < 0) return false; return true; }
  function seedOf(code) { var h = 2166136261; for (var i = 0; i < code.length; i++) { h ^= code.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
  function pickW(rng, list, wf) {
    var tot = 0, i; for (i = 0; i < list.length; i++) tot += wf(list[i]);
    var x = rng() * tot; for (i = 0; i < list.length; i++) { x -= wf(list[i]); if (x <= 0) return list[i]; }
    return list[list.length - 1];
  }
  function fill(s) { return String(s).replace(/\{F\}/g, run ? run.friend : "朋友"); }

  /* ---------- platform (window.xhs.miniTool), always optional ---------- */
  var buildVersion = null;
  function readBV(lo) { var e = lo && lo.miniToolEnv; var v = e && e.buildVersion; if (typeof v !== "number" && typeof v !== "string") return null; if (!/^[1-9]\d{6,}$/.test(String(v))) return null; return Number(v); }
  async function getBV() {
    if (buildVersion !== null) return buildVersion;
    var x = window.xhs; var v = readBV(x && x.launchOptions);
    if (v === null && x && x.miniTool && typeof x.miniTool.getLaunchOptions === "function") {
      try { v = readBV(await x.miniTool.getLaunchOptions()); } catch (e) { v = null; }
    }
    buildVersion = v; return v;
  }
  async function tool(minVer, names) {
    var v = await getBV(); if (v === null || Math.floor(v / 1000) < minVer) return null;
    var t = window.xhs && window.xhs.miniTool; if (!t) return null;
    for (var i = 0; i < names.length; i++) if (typeof t[names[i]] !== "function") return null;
    return t;
  }
  function buzz(kind) { tool(9500, ["vibrateShort"]).then(function (t) { if (t) t.vibrateShort({ type: kind || "light" }).catch(function () {}); }).catch(function () {}); }
  var store = {
    data: { endings: [], tips: [], runs: 0, legacy: null },
    load: async function () {
      var t = await tool(9460, ["getStorage", "setStorage"]); if (!t) return;
      try { var r = await t.getStorage({ key: "save1" }); if (r && r.data) { var d = JSON.parse(r.data); if (d && d.endings) store.data = d; } } catch (e) { /* keep defaults */ }
    },
    save: async function () {
      var t = await tool(9460, ["setStorage"]); if (!t) return false;
      try { var r = await t.setStorage({ key: "save1", data: JSON.stringify(store.data) }); return !!r && r.errMsg === "setStorage:ok"; } catch (e) { return false; }
    }
  };
  async function fitTop() {
    var t = await tool(9490, ["getWindowInfo"]); if (!t) return;
    try {
      var w = await t.getWindowInfo(); var b = w && w.menuButtons; var cap = b && (b.capsule || b.back);
      if (cap && cap.bottom) document.documentElement.style.setProperty("--top", Math.ceil(cap.bottom + 6) + "px");
    } catch (e) { /* keep CSS default */ }
  }

  /* ---------- sound: tiny WebAudio blips, no files ---------- */
  var sound = { on: true, ctx: null };
  function tone(freqs, dur, type, gap) {
    if (!sound.on) return;
    try {
      if (!sound.ctx) { var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; sound.ctx = new AC(); }
      var c = sound.ctx; var t0 = c.currentTime + 0.01;
      freqs.forEach(function (f, i) {
        var o = c.createOscillator(); var g = c.createGain();
        o.type = type || "triangle"; o.frequency.value = f;
        var s = t0 + i * (gap || 0.09);
        g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.18, s + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, s + dur);
        o.connect(g); g.connect(c.destination); o.start(s); o.stop(s + dur + 0.02);
      });
    } catch (e) { /* no sound */ }
  }
  var sfx = {
    tap: function () { tone([660], 0.08, "sine"); },
    good: function () { tone([523, 659, 784], 0.18); },
    bad: function () { tone([392, 311], 0.22, "sawtooth", 0.12); },
    flip: function () { tone([880, 1175], 0.1, "sine", 0.05); },
    end: function () { tone([523, 659, 784, 1047, 1319], 0.3, "triangle", 0.11); }
  };

  /* ---------- run state ---------- */
  var L = window.LIFE;
  var run = null;
  var clock = { timer: null, paused: false, speed: 1, ff: false };
  var SPEEDS = [{ k: "慢", ms: 2100 }, { k: "中", ms: 1200 }, { k: "快", ms: 480 }];

  function newRun(code, mode) {
    var rng = rngFrom(seedOf(code + (mode === "life" ? "L" : "")));
    var role = pick(rng, G.roles);
    var city = pick(rng, G.cities);
    var trait = pick(rng, G.traits);
    var name = pick(rng, G.surnames) + pick(rng, G.given);
    var friend = pick(rng, G.friendNames);
    var p1 = pick(rng, G.perks);
    var p2 = pick(rng, G.perks.filter(function (p) { return p.id !== p1.id && (p1.good || p.good); }));
    var s = { m: role.m, d: role.d, h: role.h, n: role.n, b: role.b };
    var perks = [p1.id, p2.id];
    if (has(perks, "classmate")) s.n += 20;
    if (has(perks, "b1")) s.d += 25;
    if (has(perks, "fund")) s.m += 2000;
    for (var k in trait.fx) s[k] += trait.fx[k];
    var legacy = store.data.legacy;
    if (legacy && legacy.stat) s[legacy.stat] += legacy.stat === "m" ? 500 : 8;
    s.d = clamp(s.d, 0, 100); s.h = clamp(s.h, 0, 100); s.n = clamp(s.n, 0, 100); s.b = clamp(s.b, 0, 100);
    run = {
      mode: mode, code: code, rng: rng, role: role, city: city, trait: trait, name: name, friend: friend, perks: perks,
      legacy: legacy, s: s, start: copy(s), f: {}, used: {}, usedMoments: {}, month: 1, queue: [],
      pits: 0, tips: [], monthMood: [], monthStart: copy(s), laoganma: false, ended: null, ms: [], decisions: 0,
      hist: [], own: { car: 0, bike: 0, ev: 0 }, lic: rng() < 0.55 ? "cn" : "none", raise: 0, loan: 0, loan0: 0, refund: 0, tot: { gross: 0, tax: 0, sv: 0, housing: 0, living: 0, kids: 0, save: 0 }
    };
    if (mode === "life") {
      var st = L.start[role.id];
      for (var x in st) if (x !== "m") run[x] = Array.isArray(st[x]) ? st[x].slice() : st[x];
      run.s.m += st.m - role.m; run.start = copy(run.s);
      run.startInfo = { home: run.home, st: run.st, job: run.job, partner: run.partner, kids: run.kids.length, lic: run.lic };
      run.y = 0; run.worked = 0; run.grind = 0; run.yearStart = copy(s); run.yearMood = [];
      if (role.id === "stu") run.s.m += 0;
      run.ms.push({ y: 0, t: "落地" + city.k });
      run.snap = snapState();
    } else {
      run.dMonths = pickDecisionMonths(rng);
    }
    run.hist.push({ t: mode === "life" ? "2026" : "落地", s: copy(run.s) });
    planNext();
  }
  function pickDecisionMonths(rng) {
    var ms = [1], pool = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    while (ms.length < 8) { var i = Math.floor(rng() * pool.length); ms.push(pool.splice(i, 1)[0]); }
    return ms;
  }

  /* ----- year mode planning ----- */
  function eligible(ev, m) {
    if (run.used[ev.id]) return false;
    if (m < ev.when[0] || m > ev.when[1]) return false;
    if (ev.who && !has(ev.who, run.role.id)) return false;
    if (ev.cond && !ev.cond(run)) return false;
    if (ev.need) for (var i = 0; i < ev.need.length; i++) if (!run.f[ev.need[i]]) return false;
    return true;
  }
  function takeEvent(m, preferMini) {
    var pool = G.events.filter(function (e) { return eligible(e, m); });
    if (!pool.length) return null;
    var forced = pool.filter(function (e) { return e.force; });
    var e = forced.length ? forced[0] : pickW(run.rng, pool, function (x) {
      var w = 1;
      if (x.who) w += 2;
      if (x.need) w += 2;
      if (x.when[1] === m) w += 3;
      if (x.id === "friend1") w += 6;
      if (preferMini && x.choices.some(function (c) { return c.mini; })) w += 4;
      return w;
    });
    run.used[e.id] = 1;
    return e;
  }
  function planMonthYear() {
    var m = run.month, rng = run.rng, q = [];
    q.push({ type: "divider", t: m + " 月", sub: run.city.k });
    var isDecision = has(run.dMonths, m);
    var autos = isDecision ? 1 : 2;
    for (var i = 0; i < autos; i++) { var a = takeEvent(m, false); if (a) q.push({ type: "auto", ev: a }); }
    var moments = G.moments.filter(function (x, i) { return !run.usedMoments[i] && m >= x.m[0] && m <= x.m[1] && (!x.who || has(x.who, run.role.id)); });
    if (moments.length && rng() < 0.9) {
      var special = moments.filter(function (x) { return x.m[0] === x.m[1]; });
      var mo = special.length && rng() < 0.7 ? pick(rng, special) : pick(rng, moments);
      run.usedMoments[G.moments.indexOf(mo)] = 1;
      q.splice(1 + Math.floor(rng() * q.length), 0, { type: "moment", mo: mo });
    }
    if (isDecision) { var d = takeEvent(m, true); if (d) q.push({ type: "decide", ev: d }); }
    q.push({ type: "monthEnd" });
    run.queue = q;
  }

  /* ----- life mode planning ----- */
  function lifeOk(x) {
    var g = x.id && L.ages && L.ages[x.id];
    if (g && (run.age < g[0] || run.age > g[1])) return false;
    try { return x.cond(run); } catch (e) { return false; }
  }
  function planYearLife() {
    var rng = run.rng, q = [];
    q.push({ type: "divider", t: (2026 + run.y) + " · " + run.age + " 岁", sub: "在德国第 " + (run.y + 1) + " 年" });
    /* A repeating event happens at most a.max times a life (default 3). */
    var uc = run.useCount || {};
    var autos = L.autos.filter(function (a) { return !(a.once && run.used["a_" + a.id]) && (uc[a.id] || 0) < (a.max || (a.once ? 1 : 3)) && lifeOk(a); });
    var nAuto = run.y === 0 ? 4 : 3 + (rng() < 0.5 ? 1 : 0);
    var picked = [];
    for (var i = 0; i < nAuto && autos.length; i++) {
      var a = pickW(rng, autos, function (x) { var u = (run.useCount && run.useCount[x.id]) || 0; return ((x.w || 2) + (x.once ? 2 : 0)) / (1 + u * 0.8); });
      autos.splice(autos.indexOf(a), 1);
      if (a.chance && rng() > a.chance(run)) continue;
      picked.push(a);
    }
    picked.forEach(function (a) { q.push({ type: "lauto", a: a }); });
    if (rng() < 0.45) {
      var moments = G.moments.filter(function (x, i) { return !run.usedMoments[i] && (!x.who || has(x.who, run.role.id)); });
      if (moments.length) { var mo = pick(rng, moments); run.usedMoments[G.moments.indexOf(mo)] = 1; q.splice(1 + Math.floor(rng() * q.length), 0, { type: "moment", mo: mo }); }
    }
    /* Up to two choices a year: a forced one (a life stage) first, then everyday ones by chance.
       A choice with every: N can come back N years after it was last asked. */
    var ch = L.choices.filter(function (c) {
      var u = run.used["c_" + c.id];
      return (!u || (c.every && run.y + 1 - u >= c.every)) && lifeOk(c);
    });
    var isF = function (c) { return typeof c.force === "function" ? lifeOk({ cond: c.force }) : c.force; };
    var forced = ch.filter(isF);
    var cs = [];
    if (forced.length) cs.push(forced[0]);
    var pool = ch.filter(function (c) { return c !== cs[0]; });
    var want = cs.length ? (rng() < 0.35 ? 1 : 0) : (rng() < 0.3 ? 2 : 1);
    for (var j = 0; j < pool.length * 2 && want > 0 && pool.length; j++) {
      var k = Math.floor(rng() * pool.length);
      if (rng() < ((typeof pool[k].chance === "function" ? pool[k].chance(run) : pool[k].chance) || 0.5)) { cs.push(pool[k]); pool.splice(k, 1); want--; }
    }
    cs.forEach(function (c) { q.push({ type: "ldecide", c: c }); });
    /* Give every line of the year a month, seasonal ones where they belong, and play them in order. */
    var SEASON = L.season || {};
    q.slice(1).forEach(function (it) {
      var id = it.a ? it.a.id : it.c ? it.c.id : null;
      it.mon = (id && SEASON[id]) || 1 + Math.floor(rng() * 11);
    });
    var head = q.shift();
    q.sort(function (a, b) { return a.mon - b.mon; });
    q.unshift(head);
    q.push({ type: "yearEnd", mon: 12 });
    run.queue = q;
  }
  function planNext() { if (run.mode === "life") planYearLife(); else planMonthYear(); }

  function snapState() { return { st: run.st, job: run.job, home: run.home, partner: run.partner, kids: run.kids.length, married: !!run.used.a_wedding }; }
  function milestones() {
    var a = run.snap, b = snapState(), y = run.y;
    function add(t) { run.ms.push({ y: y, t: t }); }
    if (b.job >= 2 && a.job < 2) add("第一份正式工作");
    if (b.st === "pr" && a.st !== "pr") add("拿到永居");
    if (b.st === "cit" && a.st !== "cit") add("入籍");
    if (b.home === "own" && a.home !== "own") add("买房");
    if (b.partner && !a.partner) add("遇见 TA");
    if (b.married && !a.married) add("结婚");
    if (b.kids > a.kids) add("孩子出生");
    if (b.job === 5 && a.job < 5) add(run.startupWin ? "公司站稳" : "带团队");
    run.snap = b;
  }

  function applyFx(fx) {
    var out = {}, note = "";
    for (var k in fx) {
      var v = fx[k];
      if (k === "n" && v > 0 && has(run.perks, "social")) v = Math.round(v * 1.5);
      if (k === "d" && v > 0 && has(run.perks, "shy")) v = Math.max(1, Math.round(v * 0.7));
      if (k === "h" && v < 0 && has(run.perks, "zen")) v = Math.round(v / 2);
      if (k === "h" && v <= -10 && has(run.perks, "laoganma") && !run.laoganma) { v = Math.round(v / 2); run.laoganma = true; note = "挖了一勺老干妈，心态损失减半。"; }
      if (!v) continue;
      out[k] = v;
      run.s[k] += v;
      if (k !== "m") run.s[k] = clamp(run.s[k], 0, 100);
    }
    return { fx: out, note: note };
  }

  /* ---------- rendering ---------- */
  function top(inner) {
    return '<div class="flag"></div><header class="bar"><span class="brand"><span class="logo" aria-hidden="true"></span>' + NAME + '</span>' + (inner || "") + "</header>";
  }
  function statsHTML() {
    return STAT.map(function (st) {
      var v = run.s[st.k];
      var val = st.k === "m" ? (Math.abs(v) >= 10000 ? (v < 0 ? "-" : "") + "€" + (Math.abs(v) / 1000).toFixed(Math.abs(v) >= 100000 ? 0 : 1) + "k" : euro(v)) : v;
      var pct = st.k === "m" ? clamp(v / (run.mode === "life" ? 1000 : 100), 0, 100) : v;
      return '<div class="st" data-act="chart" data-k="' + st.k + '" role="button" style="--c:' + st.c + '"><b>' + st.name + "</b><span>" + val + '</span><em><u style="width:' + pct + '%"></u></em></div>';
    }).join("");
  }
  function roadHTML() {
    if (run.mode === "life") {
      var parts = [L.stName[run.st] || "", L.jobName[run.job]];
      if (run.home === "own") parts.push("有房");
      parts = parts.concat(L.assetList(run));
      if (run.partner) parts.push("有 TA");
      if (run.kids.length) parts.push(run.kids.filter(function (k) { return k >= 0; }).length + " 个孩子");
      return '<div class="lifebar"><b>' + (2026 + run.y) + "</b><span>" + (run.lifeMonth || 1) + " 月 · " + run.age + " 岁 · 第 " + (run.y + 1) + " 年</span><i>" + esc(parts.join(" · ")) + "</i></div>";
    }
    var h = '<div class="road">';
    for (var i = 1; i <= 12; i++) {
      var cls = i < run.month ? (run.monthMood[i - 1] >= 0 ? "done good" : "done bad") : i === run.month ? "now" : "";
      h += '<span class="' + cls + '">' + i + "</span>";
    }
    return h + "</div>";
  }
  function show(html, cls) {
    app.className = cls || "";
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }
  function foot() {
    return '<footer class="foot"><button class="sound" data-act="sound" aria-pressed="' + sound.on + '">' + (sound.on ? "♪ 声音开" : "♪ 声音关") + "</button><span>Allo Land · 德国生活有路标</span></footer>" + '<p class="fpv">内容版 ' + (typeof CONTENT_FP === "string" ? CONTENT_FP : "-") + "</p>";
  }

  /* Start screen */
  function startScreen(msg) {
    stopClock();
    var seen = store.data.endings.length;
    show(top() +
      '<main class="start">' +
      '<p class="kicker">随机身份 · 随机城市 · 每局不同</p>' +
      '<h1><mark>' + NAME_A + '</mark>' + NAME_B + '</h1>' +
      '<p class="lead">抢 Termin、找房、分垃圾、等外管局。日子自己往前走，关键时刻才轮到你拿主意。</p>' +
      '<div class="modes">' +
      '<button class="mode" data-act="new" data-mode="year"><span>✈️</span><b>落地第一年</b><small>12 个月，约 3 分钟，有小游戏</small></button>' +
      '<button class="mode dark" data-act="new" data-mode="life"><span>🧭</span><b>德漂人生</b><small>一年一年过到退休，早年的选择会影响后来</small></button>' +
      "</div>" +
      '<div class="codebox"><label for="code">朋友的挑战码</label><div><input id="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="如 K7MD3Q"><button class="btn ghost" data-act="code">同一局</button></div>' +
      '<p class="small">第一年和德漂人生都能用同一个码，各是各的开局。</p>' +
      (msg ? '<p class="err">' + esc(msg) + "</p>" : "") + "</div>" +
      '<div class="signrow" aria-hidden="true"><span style="--c:#1d4f91">🏛️ 办事</span><span style="--c:#1f7a4d">🏠 生活</span><span style="--c:#b8860b">💶 钱包</span><span style="--c:#8a4b2a">🤝 人</span><span style="--c:#c8102e">⚠️ 坑</span></div>' +
      '<p class="meta">' + (seen ? "已解锁结局 " + seen + " / " + (G.endings.length + L.endings.length) + " · " : "") + "每个坑背后，都有一条真实的德国生活路标。</p>" +
      (store.data.legacy ? '<p class="legacy">📜 上一位新来的给你留了张纸条：「' + esc(store.data.legacy.text) + "」</p>" : "") +
      "</main>" + foot(), "s-start");
  }

  function drawScreen() {
    var r = run;
    var perkHTML = r.perks.map(function (id) {
      var p = G.perks.filter(function (x) { return x.id === id; })[0];
      return '<li class="' + (p.good ? "good" : "bad") + '"><b>' + esc(p.name) + "</b><span>" + esc(p.text) + "</span></li>";
    }).join("");
    var lifeLine = r.mode === "life" ? '<p class="who">' + r.age + " 岁落地，" + (r.partner ? "和另一半一起" : "一个人") + (r.kids.length ? "，带着孩子" : "") + "。爸妈在国内，" + r.par + " 岁。</p>" : "";
    show(top('<span class="month">' + (r.mode === "life" ? "德漂人生" : "第一年") + " · " + r.code + "</span>") +
      '<main class="draw">' +
      '<div class="land card flip">' +
      '<div class="land-head"><span class="big-ic">' + r.role.icon + '</span><div><small>你的身份</small><h2>' + esc(r.role.name) + "</h2></div></div>" +
      '<label class="myname"><span>你叫</span><input id="myname" type="text" maxlength="8" autocomplete="off" placeholder="' + esc(r.name) + '" value="' + esc(store.data.myName || "") + '"></label>' +
      '<p class="hint">可以填你自己的名字，不填就叫 ' + esc(r.name) + '。名字只存在你的手机里。</p>' +
      '<p class="who">' + esc(r.trait.k) + "：" + esc(r.trait.t) + "。</p>" +
      "<p>" + esc(r.role.line) + "</p>" + lifeLine +
      '<div class="city"><span>📍 ' + esc(r.city.k) + "</span>" + esc(r.city.line) + "</div>" +
      '<h3>随身锦囊</h3><ul class="perks">' + perkHTML + "</ul>" +
      (r.legacy ? '<p class="legacy">📜 前人纸条：「' + esc(r.legacy.text) + "」开局" + statName(r.legacy.stat) + "有加成。</p>" : "") +
      "</div>" + '<div class="stats">' + statsHTML() + "</div>" +
      '<button class="btn big" data-act="go">落地！✈️</button>' +
      '<button class="btn ghost" data-act="new" data-mode="' + r.mode + '">换一张</button>' +
      "</main>", "s-draw");
    sfx.flip();
  }
  function statName(k) { var s = STAT.filter(function (x) { return x.k === k; })[0]; return s ? s.name : ""; }

  /* Play screen: HUD on top, the decision sheet, the timeline feed, controls at the bottom. */
  function playScreen() {
    show('<div class="flag"></div><div class="hud">' + top('<span class="month" id="when"></span>') + '<div id="road"></div><div class="stats" id="stats"></div></div>' +
      '<div id="sheet"></div><ol class="feed" id="feed"></ol>' +
      '<nav class="ctl"><button data-act="pause" id="pauseBtn" aria-label="暂停">❚❚</button>' +
      '<button data-act="speed" id="speedBtn"><b>' + SPEEDS[clock.speed].k + "</b><small>速度</small></button>" +
      '<button data-act="skip" id="skipBtn"><b>⏭</b><small>下个抉择</small></button>' +
      (run.mode === "life" ? '<button data-act="stop" id="stopBtn"><b>🏁</b><small>到此为止</small></button>' : "") +
      '<button data-act="sound" class="sound2">' + (sound.on ? "♪" : "♪̸") + "<small>声音</small></button></nav>", "s-play");
    refreshHud();
  }
  function refreshHud() {
    var w = document.getElementById("when"); if (!w) return;
    w.innerHTML = run.mode === "life" ? "📍 " + esc(run.city.k) : "<b>" + run.month + "</b>月 · " + esc(run.city.k);
    document.getElementById("road").innerHTML = roadHTML();
    document.getElementById("stats").innerHTML = statsHTML();
  }
  function deltaHTML(fx) {
    var h = "";
    STAT.forEach(function (st) {
      var v = fx && fx[st.k]; if (!v) return;
      h += '<i class="dl ' + (v > 0 ? "up" : "down") + '" style="--c:' + st.c + '">' + st.name + " " + (v > 0 ? "+" : "") + (st.k === "m" ? euro(v) : v) + "</i>";
    });
    return h ? '<span class="dls">' + h + "</span>" : "";
  }
  function whenTag() {
    if (!run) return "";
    if (run.mode === "life") return (2026 + run.y) + "年" + (run.lifeMonth || 1) + "月 · " + run.age + "岁";
    return "2026年" + Math.min(run.month, 12) + "月";
  }
  function addLine(o) {
    var feed = document.getElementById("feed"); if (!feed) return;
    var li = document.createElement("li");
    var g = G.groups[o.g || "life"] || G.groups.life;
    if (o.divider) {
      li.className = "divider";
      li.innerHTML = "<b>" + esc(o.t) + "</b><span>" + esc(o.sub || "") + "</span>";
    } else {
      li.className = "line" + (o.moment ? " mom" : "") + (o.choice ? " chosen" : "") + (clock.ff ? "" : " in");
      li.style.setProperty("--g", g.c);
      li.innerHTML = '<span class="ic">' + (o.ic || "📍") + "</span><div>" + '<time class="when">' + esc(whenTag()) + "</time>" +
        (o.title ? "<b>" + esc(o.title) + "</b>" : "") +
        (o.pick ? '<em class="pick">你选了：' + esc(o.pick) + "</em>" : "") +
        "<p>" + esc(o.t) + "</p>" + (o.note ? '<p class="note">🌶️ ' + esc(o.note) + "</p>" : "") + deltaHTML(o.fx) +
        (o.tip ? '<aside class="tip"><b>📍 路标 · ' + esc(o.tip.k) + "</b><p>" + esc(o.tip.t) + "</p></aside>" : "") + "</div>";
    }
    feed.insertBefore(li, feed.firstChild);
    while (feed.children.length > 80) feed.removeChild(feed.lastChild);
  }
  function noteTip(id, tip) { if (tip && !has(run.tips, id)) run.tips.push(id); }

  /* ---------- the clock ---------- */
  function stopClock() { if (clock.timer) clearTimeout(clock.timer); clock.timer = null; }
  function schedule() {
    stopClock();
    if (!run || run.ended || clock.paused || run.waiting) return;
    if (clock.ff) { var n = 0; while (clock.ff && !run.waiting && !run.ended && n++ < 400) beat(); clock.ff = false; updateCtl(); return; }
    clock.timer = setTimeout(function () { beat(); schedule(); }, SPEEDS[clock.speed].ms);
  }
  function updateCtl() {
    var p = document.getElementById("pauseBtn"); if (p) { p.textContent = clock.paused ? "▶" : "❚❚"; p.setAttribute("aria-label", clock.paused ? "继续" : "暂停"); }
    var s = document.getElementById("speedBtn"); if (s) s.innerHTML = "<b>" + SPEEDS[clock.speed].k + "</b><small>速度</small>";
  }

  function beat() {
    if (run.ended) return;
    var it = run.queue.shift();
    if (!it) { planNext(); it = run.queue.shift(); }
    if (it.mon) run.lifeMonth = it.mon;
    if (it.type === "divider") { addLine({ divider: true, t: it.t, sub: it.sub }); if (!clock.ff) tone([523], 0.06, "sine"); }
    else if (it.type === "moment") { var r0 = applyFx(it.mo.fx || {}); addLine({ ic: it.mo.ic, moment: true, t: it.mo.t, fx: r0.fx, note: r0.note }); }
    else if (it.type === "auto") autoYear(it.ev);
    else if (it.type === "decide") decideYear(it.ev);
    else if (it.type === "monthEnd") monthEnd();
    else if (it.type === "lauto") autoLife(it.a);
    else if (it.type === "ldecide") decideLife(it.c);
    else if (it.type === "yearEnd") yearEnd();
    refreshHud();
    checkFail();
  }

  /* year mode: an event the character handles alone */
  function autoYear(ev) {
    var opts = ev.choices.filter(function (c) { if (!c.need) return true; for (var j = 0; j < c.need.length; j++) if (!run.f[c.need[j]]) return false; return true; });
    var c = pickW(run.rng, opts, function (x) { return x === opts[0] ? 2 : 1; });
    var out = c;
    if (c.mini) out = run.rng() < 0.5 ? c.win : c.lose;
    else if (c.chance !== undefined) out = run.rng() < c.chance ? c : c.fail;
    finishYearEvent(ev, c, out, false);
  }
  function finishYearEvent(ev, c, out, byPlayer) {
    var fx = copy(out.fx || {});
    if (has(run.perks, "lost") && (ev.id === "train" || ev.id === "train2")) fx.h = (fx.h || 0) - 4;
    var res = applyFx(fx);
    (out.set || []).forEach(function (f) { run.f[f] = true; });
    if ((res.fx.h || 0) < 0 || (res.fx.m || 0) <= -100) run.pits++;
    noteTip(ev.id, ev.tip);
    addLine({ g: G.eventGroup[ev.id], ic: G.eventIcon[ev.id], title: fill(ev.title), pick: fill(c.t), t: fill(out.r), fx: res.fx, note: res.note, tip: ev.tip, choice: byPlayer });
    if (byPlayer) ((res.fx.h || 0) < 0 ? sfx.bad : sfx.good)();
  }
  function decideYear(ev) {
    run.waiting = true;
    var g = G.groups[G.eventGroup[ev.id] || "life"];
    var opts = ev.choices.map(function (c, i) {
      if (c.need) for (var j = 0; j < c.need.length; j++) if (!run.f[c.need[j]]) return "";
      if (c.who && c.who.indexOf(run.role.id) < 0) return "";
      return '<button class="choice" data-act="pick" data-i="' + i + '"><span>' + esc(fill(c.t)) + "</span>" + (c.mini ? '<em class="mini-tag">小游戏</em>' : "") + "<i>→</i></button>";
    }).join("");
    openSheet(g, G.eventIcon[ev.id], fill(ev.title), fill(ev.text), opts);
    run.curEv = ev;
  }
  function chooseYear(i) {
    var ev = run.curEv, c = ev.choices[i];
    closeSheet();
    var done = function (out, won) {
      if (ev.id === "anmeldung" && won) run.f.terminwin = true;
      finishYearEvent(ev, c, out, true);
      (run.pickLog = run.pickLog || []).push({ y: 0, mon: run.month, c: ev.id, title: fill(ev.title), t: fill(c.t) });
      run.decisions++;
      resume();
    };
    if (c.mini) return miniGame(c.mini, function (won) { done(won ? c.win : c.lose, won); });
    if (c.chance !== undefined) { var ok = run.rng() < c.chance; return done(ok ? c : c.fail, ok); }
    done(c, null);
  }
  function monthEnd() {
    var hh = yearHousehold(), r = MONEY.year(hh), mo = function (v) { return Math.round(v / 12); };
    var pay = mo(r.save);
    var fx = { m: pay, h: has(run.perks, "cooker") ? 0 : -3 };
    var bits = [];
    if (r.gross) bits.push("税前 " + euro(mo(r.gross)) + "，税和社保 -" + euro(mo(r.sv + r.tax + r.soli + r.church)).slice(1));
    if (r.support) bits.push((hh.st === "stu" ? "冻结账户和 Minijob " : "") + "+" + euro(mo(r.support)).slice(0));
    bits.push(r.housingKind + " -" + euro(mo(r.housing)).slice(0));
    bits.push("生活 -" + euro(mo(r.living)));
    if (r.kids) bits.push("孩子 -" + euro(mo(r.kids - r.kindergeld)) + "（已扣 Kindergeld）");
    var payText = bits.join("，") + "，" + (pay >= 0 ? "存下 " + euro(pay) : "倒贴 " + euro(-pay));
    var res = applyFx(fx);
    var ms = run.monthStart;
    var mood = (run.s.h - ms.h) + (run.s.b - ms.b) / 2 + (run.s.d - ms.d) / 2 + (run.s.n - ms.n) / 2 + (run.s.m - ms.m) / 200;
    run.monthMood.push(mood);
    addLine({ ic: mood >= 0 ? "✅" : "🌧️", g: "money", title: run.month + " 月结算 · " + (mood >= 0 ? "稳住了" : "有点难"), t: payText + (has(run.perks, "cooker") ? "，电饭煲的米饭香抵掉了想家。" : "，想家心态 -3。"), fx: res.fx });
    run.hist.push({ t: run.month + "月", s: copy(run.s) });
    run.month++;
    run.monthStart = copy(run.s);
    if (run.month > 12 && !checkFail()) { run.ended = "pending"; setTimeout(ending, 600); }
  }

  /* Year mode uses the life-mode start of the role as its household. */
  function yearHousehold() {
    var st = L.start[run.role.id], o = { mode: "year", role: run.role, city: run.city, f: run.f, y: 0, raise: 0 };
    for (var k in st) o[k] = st[k];
    return o;
  }

  /* life mode */
  function autoLife(a) {
    if (a.once) run.used["a_" + a.id] = 1;
    if (a.pre) a.pre(run, run.rng);
    /* Repeating events rotate through text variants (LIFE.variants) and get rarer each time they happen. */
    run.useCount = run.useCount || {}; run.tOff = run.tOff || {};
    var tv = [a.t].concat((L.variants && L.variants[a.id]) || []), u = run.useCount[a.id] || 0;
    if (!u) run.tOff[a.id] = Math.floor(run.rng() * tv.length);
    run.useCount[a.id] = u + 1;
    var tt = tv[(u + run.tOff[a.id]) % tv.length];
    var t = typeof tt === "function" ? tt(run) : tt;
    var fx = typeof a.fx === "function" ? a.fx(run) : a.fx;
    var res = applyFx(fx || {});
    (a.set || []).forEach(function (f) { run.f[f] = true; });
    if (a.fn) a.fn(run, run.rng);
    if ((res.fx.h || 0) <= -5 || (res.fx.m || 0) <= -1000) run.pits++;
    noteTip("a_" + a.id, a.tip);
    addLine({ g: a.g, ic: a.ic, t: t, fx: res.fx, note: res.note, tip: a.tip });
    milestones();
  }
  function decideLife(c) {
    if (!lifeOk(c)) return;
    run.waiting = true;
    run.curC = c;
    var g = G.groups[c.g || "life"];
    /* c.show: draw that many options from the pool, skipping ones already picked before (o.once) and ones that do not fit now. */
    run.picked = run.picked || {};
    var ok = c.opts.map(function (o, i) { return i; }).filter(function (i) {
      var o = c.opts[i];
      return !(o.need && !o.need(run)) && !(o.once && run.picked[c.id + ":" + i]);
    });
    if (c.show && ok.length > c.show) {
      for (var k = ok.length - 1; k > 0; k--) { var j = Math.floor(run.rng() * (k + 1)); var tmp = ok[k]; ok[k] = ok[j]; ok[j] = tmp; }
      var keep = c.opts.map(function (o, i) { return i; }).filter(function (i) { return c.opts[i].always && ok.indexOf(i) >= 0; });
      ok = keep.concat(ok.filter(function (i) { return keep.indexOf(i) < 0; })).slice(0, c.show).sort(function (a, b) { return a - b; });
    }
    var opts = ok.map(function (i) {
      var o = c.opts[i];
      return '<button class="choice" data-act="pick" data-i="' + i + '"><span>' + esc(typeof o.t === "function" ? o.t(run) : o.t) + "</span><i>→</i></button>";
    }).join("");
    var tx = typeof c.text === "function" ? c.text(run) : c.text;
    var ti = typeof c.title === "function" ? c.title(run) : c.title;
    openSheet(g, c.ic, ti, tx, opts);
  }
  function chooseLife(i) {
    var c = run.curC, o = c.opts[i];
    closeSheet();
    run.used["c_" + c.id] = run.y + 1;
    run.picked = run.picked || {}; run.picked[c.id + ":" + i] = run.y + 1;
    (run.pickLog = run.pickLog || []).push({ y: run.y, mon: run.lifeMonth, c: c.id, title: typeof c.title === "function" ? c.title(run) : c.title, t: typeof o.t === "function" ? o.t(run) : o.t });
    var res = applyFx((typeof o.fx === "function" ? o.fx(run) : o.fx) || {});
    (o.set || []).forEach(function (f) { run.f[f] = true; });
    var t = o.r;
    if (o.fn) { var r2 = o.fn(run, run.rng); if (typeof r2 === "string") t = r2; }
    if (o.leave) run.leave = o.leave;
    run.decisions++;
    noteTip("c_" + c.id, c.tip);
    addLine({ g: c.g, ic: c.ic, title: typeof c.title === "function" ? c.title(run) : c.title, pick: typeof o.t === "function" ? o.t(run) : o.t, t: typeof t === "function" ? t(run) : t, fx: res.fx, note: res.note, tip: c.tip, choice: true });
    ((res.fx.h || 0) < 0 ? sfx.bad : sfx.good)();
    milestones();
    refreshHud();
    if (run.leave) { run.ms.push({ y: run.y, t: "回国" }); run.ended = "pending"; setTimeout(ending, 700); return; }
    resume();
  }
  function yearEnd() {
    var r = MONEY.year(run);
    var refundNow = run.refund || 0;
    run.refund = r.refundNext;
    if (run.home === "own" && run.loan > 0) {
      var interest = Math.round(run.loan * MONEY.loanRate);
      run.loan = Math.max(0, run.loan + interest - r.loanYear);
      r.interest = interest;
    }
    var T = run.tot;
    T.gross += r.gross; T.tax += r.tax + r.soli + r.church; T.sv += r.sv; T.housing += r.housing; T.living += r.living; T.kids += r.kids - r.kindergeld;
    var pay = r.save + refundNow;
    T.save += pay;
    var fx = { m: pay };
    var hh = -4;
    if (run.partner) hh += 2;
    if (run.s.n >= 50) hh += 2;
    if (has(run.perks, "cooker")) hh += 1;
    if (hh) fx.h = hh;
    var bb = run.age >= 65 ? -3 : run.age >= 55 ? -2 : run.age >= 40 ? -1 : 0;
    if (run.f.verein) bb += 1;
    if (bb) fx.b = bb;
    var res = applyFx(fx);
    var mood = (run.s.h - run.yearStart.h) + (run.s.b - run.yearStart.b) / 2 + (run.s.d - run.yearStart.d) / 2 + (run.s.n - run.yearStart.n) / 2 + (run.s.m - run.yearStart.m) / 2000;
    run.yearMood.push(mood);
    addLine({ ic: "📒", g: "money", title: (2026 + run.y) + " 年终", t: LIFE_YEAR_TEXT(r, refundNow, pay), fx: res.fx });
    run.y++; run.age++; run.par++;
    run.hist.push({ t: (2026 + run.y) + "", s: copy(run.s) });
    run.kids = run.kids.map(function (k) { return k + 1; });
    if (run.st === "work" || run.job >= 2) run.worked = (run.worked || 0) + 1;
    run.yearStart = copy(run.s);
    if (run.age >= 67 && !checkFail()) {
      if (!run.f.retireAsked) run.f.retDE = true;
      run.ms.push({ y: run.y, t: "退休" });
      run.ended = "pending"; setTimeout(ending, 600);
    }
  }
  function moneySummary() {
    var T = run.tot; if (!T || !T.gross) return "";
    var rows = [["税前收入", T.gross], ["所得税", -T.tax], ["社保", -T.sv], ["住房", -T.housing], ["生活", -T.living], ["孩子（扣掉 Kindergeld）", -T.kids]];
    return '<div class="money card"><h3>这些年的钱</h3>' + rows.filter(function (x) { return x[1]; }).map(function (x) {
      return "<p><span>" + x[0] + "</span><b class=\"" + (x[1] < 0 ? "down" : "up") + "\">" + euro(x[1]) + "</b></p>";
    }).join("") + '<p class="hint">按 2026 年的税率、社保和物价算，不算通胀。</p></div>';
  }
  function LIFE_YEAR_TEXT(r, refundNow, pay) {
    var b = [];
    if (r.gross) {
      b.push("税前 " + euro(r.gross) + (r.g2 ? "（你 " + euro(r.g1) + " + TA " + euro(r.g2) + "）" : ""));
      b.push("社保 -" + euro(r.sv));
      b.push("所得税" + (r.soli ? "和团结税" : "") + (r.church ? "和教会税" : "") + " -" + euro(r.tax + r.soli + r.church) + (r.married ? "（夫妻合并报税）" : ""));
    }
    if (r.support) b.push((run.y === 0 ? "冻结账户" : "家里支持") + " +" + euro(r.support));
    if (refundNow) b.push("去年报税退回 +" + euro(refundNow));
    b.push(r.housingKind + " -" + euro(r.housing) + (r.interest ? "（其中利息 " + euro(r.interest) + "，还欠 " + euro(run.loan) + "）" : ""));
    b.push("生活 -" + euro(r.living));
    if (r.kids) b.push("孩子 -" + euro(r.kids) + "，Kindergeld +" + euro(r.kindergeld));
    return b.join("；") + "。" + (pay >= 0 ? "这一年存下 " + euro(pay) + "。" : "这一年倒贴 " + euro(-pay) + "。");
  }

  function openSheet(g, ic, title, text, opts) {
    stopClock();
    var sh = document.getElementById("sheet");
    sh.innerHTML = '<article class="card ev decide pop" style="--g:' + g.c + '"><div class="ev-top"><span class="chip">' + esc(whenTag()) + " · 要做个决定 · " + g.k + '</span><span class="ev-ic">' + (ic || "📍") + "</span></div><h2>" + esc(title) + "</h2><p>" + esc(text) + '</p><div class="choices">' + opts + "</div></article>";
    tone([392, 523], 0.25, "sine", 0.15); buzz("light");
    sh.scrollIntoView ? window.scrollTo(0, 0) : null;
  }
  function closeSheet() { var sh = document.getElementById("sheet"); if (sh) sh.innerHTML = ""; sfx.tap(); buzz("light"); }
  function resume() { run.waiting = false; refreshHud(); if (!checkFail()) schedule(); }

  function checkFail() {
    if (!run || run.ended) return true;
    if (run.s.m < 0 || run.s.h <= 0 || run.s.b <= 0) { run.ended = "pending"; stopClock(); setTimeout(ending, 700); return true; }
    return false;
  }

  /* ---------- mini-games ---------- */
  function miniGame(kind, done) {
    if (kind === "termin") return miniTermin(done);
    if (kind === "trash") return miniTrash(done);
    if (kind === "letter") return miniLetter(done);
    done(true);
  }

  /* Curves: every stat month by month (第一年) or year by year (德漂人生). Opens from any stat box. */
  function chartSVG(k) {
    var st = STAT.filter(function (x) { return x.k === k; })[0];
    var pts = run.hist.slice();
    var last = pts[pts.length - 1];
    if (!last || JSON.stringify(last.s) !== JSON.stringify(run.s)) pts.push({ t: "现在", s: copy(run.s) });
    var W = 320, H = 190, L0 = 44, R0 = 10, T0 = 12, B0 = 28;
    var vals = pts.map(function (p) { return p.s[k]; });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (k !== "m") { lo = Math.min(lo, 0); hi = Math.max(hi, 100); }
    if (lo > 0 && k === "m") lo = 0;
    if (hi === lo) hi = lo + 1;
    var n = pts.length, x = function (i) { return L0 + (n === 1 ? (W - L0 - R0) / 2 : i * (W - L0 - R0) / (n - 1)); };
    var y = function (v) { return T0 + (hi - v) * (H - T0 - B0) / (hi - lo); };
    var fmt = function (v) { return k === "m" ? (Math.abs(v) >= 10000 ? (v < 0 ? "-" : "") + "€" + Math.round(Math.abs(v) / 1000) + "k" : euro(v)) : String(v); };
    var g = "";
    [lo, (lo + hi) / 2, hi].forEach(function (v) {
      g += '<line x1="' + L0 + '" x2="' + (W - R0) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e2e0d9" stroke-width="1"/>' +
        '<text x="' + (L0 - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="10" fill="#6b6f74">' + fmt(Math.round(v)) + "</text>";
    });
    if (k === "m" && lo < 0) g += '<line x1="' + L0 + '" x2="' + (W - R0) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#c8102e" stroke-dasharray="3 3"/>';
    var step = Math.max(1, Math.ceil(n / 6));
    pts.forEach(function (p, i) { if ((i % step === 0 && i < n - 2) || i === 0 || i === n - 1) g += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="#6b6f74">' + esc(p.t) + "</text>"; });
    var d = pts.map(function (p, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(p.s[k]).toFixed(1); }).join(" ");
    var area = d + " L" + x(n - 1).toFixed(1) + " " + y(Math.max(lo, 0)).toFixed(1) + " L" + x(0).toFixed(1) + " " + y(Math.max(lo, 0)).toFixed(1) + " Z";
    g += '<path d="' + area + '" fill="' + st.c + '" opacity=".12"/>';
    g += '<path d="' + d + '" fill="none" stroke="' + st.c + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>';
    var iMax = vals.indexOf(Math.max.apply(null, vals)), iMin = vals.indexOf(Math.min.apply(null, vals));
    pts.forEach(function (p, i) { if (n <= 14 || i === n - 1 || i === iMax || i === iMin) g += '<circle cx="' + x(i) + '" cy="' + y(p.s[k]) + '" r="' + (i === n - 1 ? 5 : 3) + '" fill="' + (i === n - 1 ? st.c : "#fff") + '" stroke="' + st.c + '" stroke-width="2"/>'; });
    var first = vals[0], now = vals[vals.length - 1];
    var sum = "最高 " + fmt(Math.max.apply(null, vals)) + "（" + pts[iMax].t + "）· 最低 " + fmt(Math.min.apply(null, vals)) + "（" + pts[iMin].t + "）· 比开局 " + (now - first >= 0 ? "+" : "") + fmt(now - first);
    return '<svg viewBox="0 0 ' + W + " " + H + '" class="chart" role="img" aria-label="' + st.name + '曲线">' + g + "</svg><p class=\"chart-sum\">" + esc(sum) + "</p>";
  }
  function openChart(k) {
    var wasPaused = clock.paused;
    if (!run.ended) { clock.paused = true; stopClock(); }
    var o = overlay("");
    function draw(kk) {
      o.firstChild.innerHTML = '<div class="chart-tabs">' + STAT.map(function (st) {
        return '<button data-k="' + st.k + '" class="' + (st.k === kk ? "on" : "") + '" style="--c:' + st.c + '">' + st.name + "</button>";
      }).join("") + "</div>" + chartSVG(kk) + '<button class="btn" data-close="1">' + (run.ended ? "关闭" : "关闭，继续") + "</button>";
    }
    draw(k);
    o.addEventListener("click", function (e) {
      var t = e.target.closest ? e.target.closest("[data-k],[data-close]") : null;
      if (!t && e.target !== o) return;
      if (t && t.getAttribute("data-k")) { sfx.tap(); return draw(t.getAttribute("data-k")); }
      o.parentNode.removeChild(o);
      if (!run.ended && !run.waiting) { clock.paused = wasPaused; updateCtl(); if (!wasPaused) schedule(); }
    });
  }

  function overlay(html) {
    var o = document.createElement("div");
    o.className = "ov";
    o.innerHTML = '<div class="ov-in pop">' + html + "</div>";
    document.body.appendChild(o);
    return o;
  }

  function miniTermin(done) {
    var late = has(run.perks, "late");
    var win = late ? 650 : 950;
    var days = ["一", "二", "三", "四", "五"];
    var cells = "";
    for (var i = 0; i < 20; i++) cells += '<button class="slot" data-k="' + i + '"><small>周' + days[i % 5] + "</small>" + (i + 3) + "</button>";
    var o = overlay('<h3>🏛️ 抢 Termin！</h3><p class="mini-h">号会一闪而过，看到<b class="gold">黄色</b>就点。' + (late ? "（早起困难户：号闪得更快）" : "") + '</p><div class="timer"><u></u></div><div class="slots">' + cells + "</div>");
    var slots = o.querySelectorAll(".slot");
    var lit = -1, over = false, t0 = Date.now(), total = 7000;
    var bar = o.querySelector(".timer u");
    function light() {
      if (over) return;
      if (lit >= 0) slots[lit].classList.remove("lit");
      lit = Math.floor(Math.random() * 20);
      slots[lit].classList.add("lit");
      tone([1200], 0.05, "sine");
      setTimeout(function () { if (!over && lit >= 0) { slots[lit].classList.remove("lit"); lit = -1; } }, win);
    }
    var iv = setInterval(light, win + 450);
    setTimeout(light, 600);
    var tick = setInterval(function () { var p = 1 - (Date.now() - t0) / total; bar.style.width = clamp(p * 100, 0, 100) + "%"; if (p <= 0) finish(false); }, 100);
    function finish(ok) {
      if (over) return; over = true; clearInterval(iv); clearInterval(tick);
      o.querySelector(".ov-in").insertAdjacentHTML("beforeend", '<p class="mini-r ' + (ok ? "ok" : "no") + '">' + (ok ? "抢到了！" : "号被别人抢走了…") + "</p>");
      buzz(ok ? "medium" : "heavy");
      setTimeout(function () { document.body.removeChild(o); done(ok); }, 900);
    }
    o.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".slot") : null; if (!b || over) return;
      if (b.classList.contains("lit")) { b.classList.add("got"); finish(true); }
      else { b.classList.add("miss"); tone([200], 0.08, "square"); setTimeout(function () { b.classList.remove("miss"); }, 300); }
    });
  }

  function miniTrash(done) {
    var items = G.trashItems.slice(), list = [];
    for (var i = 0; i < 4; i++) list.push(items.splice(Math.floor(Math.random() * items.length), 1)[0]);
    var idx = 0, right = 0, over = false, timer = null;
    var bins = G.bins.map(function (b) { return '<button class="bin" data-b="' + b.id + '" style="--c:' + b.c + ";--i:" + b.ink + '"><b>' + b.k + "</b><small>" + b.s + "</small></button>"; }).join("");
    var o = overlay('<h3>🗑️ 垃圾分类挑战</h3><p class="mini-h">4 件垃圾，每件 5 秒。答对 3 件就算赢。</p><div class="timer"><u></u></div><div class="item"></div><p class="trash-fb" aria-live="polite"></p><div class="bins">' + bins + "</div>");
    var itemEl = o.querySelector(".item"), fb = o.querySelector(".trash-fb"), bar = o.querySelector(".timer u");
    function showItem() {
      if (idx >= list.length) return end();
      var it = list[idx];
      itemEl.innerHTML = '<span class="pop">' + it.ic + "</span><b>" + it.t + "</b><small>" + (idx + 1) + " / 4</small>";
      var t0 = Date.now();
      clearInterval(timer);
      timer = setInterval(function () { var p = 1 - (Date.now() - t0) / 5000; bar.style.width = clamp(p * 100, 0, 100) + "%"; if (p <= 0) answer(null); }, 80);
    }
    function answer(b) {
      clearInterval(timer);
      var it = list[idx]; var ok = b === it.b;
      if (ok) right++;
      var correct = G.bins.filter(function (x) { return x.id === it.b; })[0];
      fb.textContent = ok ? "✅ 对！" : "❌ " + it.t + " 应该进" + correct.k + "（" + correct.s + "）";
      fb.className = "trash-fb " + (ok ? "ok" : "no");
      (ok ? sfx.good : sfx.bad)();
      idx++;
      setTimeout(function () { fb.textContent = ""; showItem(); }, ok ? 500 : 1300);
    }
    function end() {
      if (over) return; over = true;
      var won = right >= 3;
      o.querySelector(".ov-in").insertAdjacentHTML("beforeend", '<p class="mini-r ' + (won ? "ok" : "no") + '">答对 ' + right + " / 4</p>");
      setTimeout(function () { document.body.removeChild(o); done(won); }, 1000);
    }
    o.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".bin") : null; if (!b || over || idx >= list.length || fb.textContent) return;
      answer(b.getAttribute("data-b"));
    });
    showItem();
  }

  function miniLetter(done) {
    var L = G.letters[Math.floor(Math.random() * G.letters.length)];
    var body = L.de.map(function (w, i) { return i % 2 ? '<button class="word" data-w="' + esc(w) + '">' + esc(w) + "</button>" : esc(w); }).join("");
    var o = overlay('<h3>📜 解码官方信</h3><p class="mini-h">' + esc(L.q) + " 点信里的词，12 秒。</p><div class=\"timer\"><u></u></div>" +
      '<div class="letter"><small>Stadt · Bürgeramt · Az. 4711/26</small><p>Sehr geehrte Damen und Herren,</p><p>' + body + "</p><p>Mit freundlichen Grüßen</p></div>");
    var over = false, t0 = Date.now(), bar = o.querySelector(".timer u");
    var tick = setInterval(function () { var p = 1 - (Date.now() - t0) / 12000; bar.style.width = clamp(p * 100, 0, 100) + "%"; if (p <= 0) finish(false, null); }, 100);
    function finish(ok, el) {
      if (over) return; over = true; clearInterval(tick);
      if (el) el.classList.add(ok ? "ok" : "no");
      o.querySelector(".ov-in").insertAdjacentHTML("beforeend", '<p class="mini-r ' + (ok ? "ok" : "no") + '">' + (ok ? "解码成功！" : "不是这个…") + '</p><p class="mini-x">' + esc(L.x) + '</p><button class="btn" data-x="1">好 →</button>');
      (ok ? sfx.good : sfx.bad)();
      o.querySelector("[data-x]").addEventListener("click", function () { document.body.removeChild(o); done(ok); });
    }
    o.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest(".word") : null; if (!b || over) return;
      finish(b.getAttribute("data-w") === L.a, b);
    });
  }


  /* ---------- ending ---------- */
  function ending() {
    if (run.ended && run.ended !== "pending") return;
    stopClock();
    var list = run.mode === "life" ? L.endings : G.endings, e = null;
    for (var i = 0; i < list.length; i++) {
      var ok = run.mode === "life" ? list[i].test(run) : list[i].test(run.s, run.f, run.role.id, run.start);
      if (ok) { e = list[i]; break; }
    }
    if (e.id === "l_now") {
      var have = [run.home === "own" ? "有了自己的房子" : run.home === "wg" ? "还住在 WG" : "租着房"].concat(L.assetList(run).map(function (x) { return x === "有车" ? "有一辆车" : x === "自行车" ? "有一辆自行车" : x === "德国驾照" ? "拿了德国驾照" : x; }));
      if (run.partner) have.push("身边有 TA"); if (run.kids.length) have.push(run.kids.length + " 个孩子");
      e = { id: e.id, g: e.g, name: run.age + " 岁，还在路上", c: (run.y ? "在德国 " + run.y + " 年多，" : "来德国还不到一年，") + L.jobName[run.job] + "，" + have.join("，") + "。后面的故事，下次接着写。" };
    }
    run.ended = e;
    sfx.end(); buzz("medium");
    if (!has(store.data.endings, e.id)) store.data.endings.push(e.id);
    run.tips.forEach(function (t) { if (!has(store.data.tips, t)) store.data.tips.push(t); });
    store.data.runs++;
    var best = ["d", "h", "n"].sort(function (a, b) { return run.s[b] - run.s[a]; })[0];
    var notes = { d: "德语每天学一点，外管局都会对你客气三分。", h: "周日关门就去散步，火车晚点就吃个 Brezel。", n: "有事别硬扛，群里问一句，总有人帮你。" };
    run.legacyOut = { stat: best, text: notes[best] };
    store.data.legacy = run.legacyOut;
    store.save();
    var img = cardImage(e);
    var tipList = run.tips.map(function (id) {
      var tip = null;
      if (id.indexOf("a_") === 0) { var a = L.autos.filter(function (x) { return "a_" + x.id === id; })[0]; tip = a && a.tip; }
      else if (id.indexOf("c_") === 0) { var c = L.choices.filter(function (x) { return "c_" + x.id === id; })[0]; tip = c && c.tip; }
      else { var ev = G.events.filter(function (x) { return x.id === id; })[0]; tip = ev && ev.tip; }
      return tip ? "<li><b>" + esc(tip.k) + "</b>" + esc(tip.t) + "</li>" : "";
    }).join("");
    show(top('<span class="month">' + (run.mode === "life" ? "德漂人生" : "第一年") + " · " + run.code + "</span>") +
      '<main class="end">' +
      '<div class="cards">' + allCards().map(function (src, i) { return '<img class="endcard' + (i ? "" : " pop") + '" alt="' + ["结局卡：" + esc(e.name), "开局对比结局", "数值曲线", "重点时刻"][i] + '" src="' + src + '">'; }).join("") + "</div>" +
      '<p class="meta cards-hint">左右滑动看 ' + run.cards.length + " 张卡片，发笔记时会一起带上</p>" +
      (run.mode === "life" ? moneySummary() : "") +
      '<div class="end-btns">' +
      '<button class="btn big" data-act="save" hidden>保存全部卡片到相册</button>' +
      '<button class="btn big alt" data-act="post" hidden>发笔记晒结局（多图）</button>' +
      '<button class="btn big" data-act="dl" hidden>下载全部 ' + run.cards.length + ' 张卡片</button>' +
      '<button class="btn big alt" data-act="share" hidden>分享卡片（多图）</button>' +
      '<button class="btn" data-act="chart" data-k="m">📈 看这' + (run.mode === "life" ? "些年" : "一年") + '的数值曲线</button>' +
      '<button class="btn big" data-act="new" data-mode="' + run.mode + '">再闯一次 →</button>' +
      '<button class="btn ghost" data-act="new" data-mode="' + (run.mode === "life" ? "year" : "life") + '">' + (run.mode === "life" ? "试试「落地第一年」" : "试试「德漂人生」长线模式") + "</button>" +
      '<button class="btn ghost" data-act="same">用同一个挑战码重玩</button>' +
      '<button class="btn ghost" data-act="home">回到首页</button>' +
      '</div><p class="hint">把挑战码 <b>' + run.code + "</b> 发到评论区，朋友输入后就是同一个开局。看看谁活得更好。</p>" +
      '<p class="legacy">📜 你给下一位新来的留了张纸条：「' + esc(run.legacyOut.text) + "」</p>" +
      (tipList ? '<section class="learned"><h3>📍 这一局你解锁的路标（' + run.tips.length + "）</h3><ul>" + tipList + "</ul></section>" : "") +
      '<p class="meta">已解锁结局 ' + store.data.endings.length + " / " + (G.endings.length + L.endings.length) + "。路标内容核对于 2026 年 12 月，规定会变，办事前请以官方为准。</p>" +
      "</main>" + foot(), "s-end");
    tool(9420, ["saveImageToPhotosAlbum"]).then(function (t) { if (t) app.querySelector('[data-act="save"]').hidden = false; });
    tool(9430, ["postNote"]).then(function (t) { if (t) app.querySelector('[data-act="post"]').hidden = false; });
    /* Web version (no 小工具 container): offer real downloads with distinct file names, and the system share sheet when it takes files. */
    (function () {
      if (window.xhs && window.xhs.miniTool) return;
      var dl = app.querySelector('[data-act="dl"]'); if (dl) dl.hidden = false;
      try { var f = cardFiles(); var sh = app.querySelector('[data-act="share"]'); if (sh && navigator.canShare && navigator.canShare({ files: f })) sh.hidden = false; } catch (e) { /* no file sharing */ }
    })();
  }

  function cardImage(e) {
    var W = 1080, H = 1440, cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    var c = cv.getContext("2d");
    var font = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei",sans-serif';
    function rr(x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
    function txt(s, x, y, size, weight, color, align) { c.font = (weight || 400) + " " + size + "px " + font; c.fillStyle = color || "#17191b"; c.textAlign = align || "left"; c.fillText(s, x, y); }
    function wrap(s, x, y, maxW, size, lh, color) {
      c.font = "400 " + size + "px " + font; c.fillStyle = color || "#5b6066"; c.textAlign = "left";
      var line = "", yy = y;
      for (var i = 0; i < s.length; i++) { var t = line + s[i]; if (c.measureText(t).width > maxW && line) { c.fillText(line, x, yy); line = s[i]; yy += lh; } else line = t; }
      if (line) c.fillText(line, x, yy); return yy;
    }
    var life = run.mode === "life";
    c.fillStyle = "#f6f5f2"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#000"; c.fillRect(0, 0, W, 12); c.fillStyle = "#dd0000"; c.fillRect(0, 12, W, 12); c.fillStyle = "#ffce00"; c.fillRect(0, 24, W, 12);
    txt(NAME, 72, 120, 40, 800, "#17191b");
    txt(life ? "德漂人生 · 在德国 " + run.y + " 年" : "落地第一年 · 结局卡", 72, 170, 28, 400, "#5b6066");
    rr(W - 72 - 150, 70, 150, 150, 26); c.fillStyle = "#ffcc00"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#17191b"; c.stroke();
    txt(e.g, W - 72 - 75, 185, 110, 800, "#17191b", "center");
    var fail = e.g === "C";
    rr(72, 250, W - 144, 250, 30); c.fillStyle = fail ? "#c8102e" : "#17191b"; c.fill();
    txt(fail ? "结局" : "解锁结局", 112, 310, 30, 700, "#ffcc00");
    txt(e.name, 112, 405, e.name.length > 10 ? 60 : 80, 800, "#ffffff");
    wrap(e.c, 112, 455, W - 224, 27, 36, "#e8e6df");
    var who = run.role.icon + " " + run.name + " · " + run.role.name + " · " + run.city.k;
    if (life) who += " · " + run.age + " 岁";
    txt(who, 72, 570, 34, 700, "#17191b");
    var sub = life ? [L.stName[run.st], L.jobName[run.job], run.home === "own" ? "有房" : "租房"].concat(L.assetList(run)).concat([run.partner ? "有 TA" : "单身", run.kids.length ? run.kids.length + " 个孩子" : ""]).filter(Boolean).join(" · ")
      : "锦囊：" + run.perks.map(function (id) { return G.perks.filter(function (p) { return p.id === id; })[0].name; }).join("、") + "  ·  " + run.trait.k;
    txt(sub, 72, 618, 28, 400, "#5b6066");
    var y = 670;
    var boxes = [["m", 72, 670, 460], ["b", 548, 670, 460], ["d", 72, 810, 300], ["h", 390, 810, 300], ["n", 708, 810, 300]];
    boxes.forEach(function (bx) {
      var st = STAT.filter(function (q) { return q.k === bx[0]; })[0], x = bx[1], yy = bx[2], w = bx[3];
      rr(x, yy, w, 122, 22); c.fillStyle = "#ffffff"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#17191b"; c.stroke();
      txt(st.name, x + 24, yy + 44, 28, 700, st.c);
      var v = run.s[st.k];
      txt(st.k === "m" ? euro(v) : String(v), x + 24, yy + 98, 46, 800, "#17191b");
      if (st.k !== "m") { var bw = w - 150; rr(x + 126, yy + 78, bw, 16, 8); c.fillStyle = "#ecebe6"; c.fill(); rr(x + 126, yy + 78, Math.max(16, bw * v / 100), 16, 8); c.fillStyle = st.c; c.fill(); }
    });
    y = 990;
    if (!life) {
      txt("我的 12 个月", 72, y + 10, 30, 700, "#17191b");
      var n = run.monthMood.length;
      c.lineWidth = 8; c.strokeStyle = "#17191b"; c.beginPath(); c.moveTo(100, y + 80); c.lineTo(100 + 11 * 80, y + 80); c.stroke();
      for (var i = 0; i < 12; i++) {
        var cx = 100 + i * 80, reached = i < n;
        c.beginPath(); c.arc(cx, y + 80, 26, 0, Math.PI * 2);
        c.fillStyle = !reached ? "#dddbd5" : run.monthMood[i] >= 0 ? "#1f7a4d" : "#c8102e"; c.fill();
        c.lineWidth = 4; c.strokeStyle = "#17191b"; c.stroke();
        txt(String(i + 1), cx, y + 90, 24, 700, reached ? "#ffffff" : "#5b6066", "center");
      }
    } else {
      txt("我的德漂路线", 72, y - 5, 30, 700, "#17191b");
      var span = Math.max(1, run.y), x0 = 100, x1 = W - 100, ly = y + 95;
      // year segments coloured by how the year went
      var segW = (x1 - x0) / Math.max(1, run.yearMood.length);
      run.yearMood.forEach(function (m, i) { c.fillStyle = m >= 0 ? "#1f7a4d" : "#c8102e"; c.fillRect(x0 + i * segW, ly - 6, Math.ceil(segW), 12); });
      c.lineWidth = 3; c.strokeStyle = "#17191b"; c.strokeRect(x0, ly - 6, x1 - x0, 12);
      var ms = run.ms.slice(0, 1).concat(run.ms.slice(1).slice(-6));
      var gap = ms.length > 1 ? (x1 - x0) / (ms.length - 1) : 0;
      ms.forEach(function (m, i) {
        var cx = ms.length > 1 ? x0 + gap * i : (x0 + x1) / 2;
        c.beginPath(); c.arc(cx, ly, 16, 0, Math.PI * 2); c.fillStyle = "#ffcc00"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#17191b"; c.stroke();
        var up = i % 2 === 0;
        c.font = "700 24px " + font; var hw = c.measureText(m.t).width / 2;
        var lx = clamp(cx, 40 + hw, W - 40 - hw);
        txt(m.t, lx, up ? ly - 32 : ly + 46, 24, 700, "#17191b", "center");
        txt((2026 + m.y) + "", lx, up ? ly - 58 : ly + 70, 20, 400, "#5b6066", "center");
      });
    }
    txt("踩坑 " + run.pits + " 次  ·  解锁路标 " + run.tips.length + " 条  ·  做了 " + run.decisions + " 个决定", 72, 1205, 30, 700, "#17191b");
    rr(72, 1240, W - 144, 120, 24); c.fillStyle = "#ffcc00"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#17191b"; c.stroke();
    txt("挑战码 " + run.code, 112, 1300, 44, 800, "#17191b");
    txt("首页输入挑战码，选「" + (life ? "德漂人生" : "落地第一年") + "」，和我玩同一个开局", 112, 1340, 26, 400, "#17191b");
    txt("现实里少踩坑：小红书搜 Allo Land", W / 2, 1405, 26, 700, "#5b6066", "center");
    run.cardData = cv.toDataURL("image/png");
    return run.cardData;
  }


  /* Extra share cards: 开局 vs 结局, the stat curves, and the key moments. Same size and look as the ending card. */
  function cardKit() {
    var W = 1080, H = 1440, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d"), font = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei",sans-serif';
    var k = { W: W, H: H, cv: cv, c: c, font: font };
    k.rr = function (x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    k.txt = function (s, x, y, size, weight, color, align) { c.font = (weight || 400) + " " + size + "px " + font; c.fillStyle = color || "#17191b"; c.textAlign = align || "left"; c.fillText(s, x, y); };
    k.fit = function (s, maxW, size, weight) { c.font = (weight || 400) + " " + size + "px " + font; if (c.measureText(s).width <= maxW) return s; while (s.length > 1 && c.measureText(s + "…").width > maxW) s = s.slice(0, -1); return s + "…"; };
    k.frame = function (n, title, sub) {
      c.fillStyle = "#f6f5f2"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#000"; c.fillRect(0, 0, W, 12); c.fillStyle = "#dd0000"; c.fillRect(0, 12, W, 12); c.fillStyle = "#ffce00"; c.fillRect(0, 24, W, 12);
      k.txt(NAME, 72, 120, 40, 800); k.txt(sub, 72, 170, 28, 400, "#5b6066");
      k.rr(W - 72 - 110, 76, 110, 110, 22); c.fillStyle = "#ffcc00"; c.fill(); c.lineWidth = 5; c.strokeStyle = "#17191b"; c.stroke();
      k.txt(n, W - 72 - 55, 150, 52, 800, "#17191b", "center");
      k.txt(title, 72, 280, 64, 800);
      k.txt("挑战码 " + run.code + " · 小红书搜 Allo Land", W / 2, H - 50, 26, 700, "#5b6066", "center");
    };
    return k;
  }
  function statFmt(kk, v) { return kk === "m" ? (Math.abs(v) >= 10000 ? (v < 0 ? "-" : "") + "€" + (Math.abs(v) / 1000).toFixed(Math.abs(v) >= 100000 ? 0 : 1) + "k" : euro(v)) : String(v); }
  function situation(info, end) {
    var life = run.mode === "life";
    if (!life) return end ? ["第 12 个月", run.f.flat ? "有自己的房子" : run.f.wg ? "住 WG" : "", run.f.anm ? "已登记住址" : "", run.f.friend ? "交到了朋友" : ""].filter(Boolean)
      : ["刚落地", run.trait.k].concat(run.perks.map(function (id) { return G.perks.filter(function (p) { return p.id === id; })[0].name; }));
    var homeName = function (h) { return h === "own" ? "有房" : h === "wg" ? "住 WG" : "租房"; };
    if (!end) return [L.stName[info.st], L.jobName[info.job], homeName(info.home), info.lic === "cn" ? "国内有驾照" : "没有驾照", info.partner ? "有 TA" : "单身", info.kids ? info.kids + " 个孩子" : ""].filter(Boolean);
    return [L.stName[run.st], L.jobName[run.job], homeName(run.home)].concat(L.assetList(run)).concat([run.partner ? "有 TA" : "单身", run.kids.length ? run.kids.length + " 个孩子" : ""]).filter(Boolean);
  }
  function cardCompare() {
    var k = cardKit(), c = k.c, W = k.W, life = run.mode === "life";
    var age0 = life ? run.age - run.y : null;
    k.frame("2", "开局 vs 结局", run.role.icon + " " + run.name + " · " + run.role.name + " · " + run.city.k);
    var cols = [
      { h: "开局", when: life ? "2026 · " + age0 + " 岁" : "落地第 1 个月", s: run.start, lines: situation(run.startInfo || {}, false), bg: "#ffffff" },
      { h: "结局", when: life ? (2026 + run.y) + " · " + run.age + " 岁" : "第 12 个月", s: run.s, lines: situation(null, true), bg: "#fff6d1" }
    ];
    cols.forEach(function (col, i) {
      var x = 72 + i * 480, w = 456, y = 340;
      k.rr(x, y, w, 900, 28); c.fillStyle = col.bg; c.fill(); c.lineWidth = 4; c.strokeStyle = "#17191b"; c.stroke();
      k.txt(col.h, x + 32, y + 72, 48, 800); k.txt(col.when, x + 32, y + 118, 28, 400, "#5b6066");
      var yy = y + 175;
      STAT.forEach(function (st) {
        var v = col.s[st.k];
        k.txt(st.name, x + 32, yy, 28, 700, st.c); k.txt(statFmt(st.k, v), x + w - 32, yy, 34, 800, "#17191b", "right");
        if (st.k !== "m") { k.rr(x + 32, yy + 16, w - 64, 12, 6); c.fillStyle = "#ecebe6"; c.fill(); k.rr(x + 32, yy + 16, Math.max(12, (w - 64) * clamp(v, 0, 100) / 100), 12, 6); c.fillStyle = st.c; c.fill(); }
        else if (i === 1) { var dm = run.s.m - run.start.m; k.txt((dm >= 0 ? "+" : "") + statFmt("m", dm), x + w - 32, yy + 36, 22, 700, dm >= 0 ? "#1f7a4d" : "#c8102e", "right"); }
        yy += 82;
      });
      yy += 10;
      col.lines.slice(0, 7).forEach(function (t) { k.rr(x + 32, yy - 32, w - 64, 46, 23); c.fillStyle = "#f6f5f2"; c.fill(); k.txt(k.fit(t, w - 100, 26, 700), x + 52, yy, 26, 700, "#17191b"); yy += 56; });
    });
    k.txt("→", W / 2, 790, 60, 800, "#17191b", "center");
    return k.cv.toDataURL("image/png");
  }
  function cardCurves() {
    var k = cardKit(), c = k.c, W = k.W, life = run.mode === "life";
    k.frame("3", "这些" + (life ? "年" : "月") + "的曲线", life ? "2026 到 " + (2026 + run.y) + " · 每年一个点" : "落地第一年 · 每月一个点");
    var pts = run.hist.slice(); var last = pts[pts.length - 1];
    if (!last || JSON.stringify(last.s) !== JSON.stringify(run.s)) pts.push({ t: life ? String(2026 + run.y) : "结束", s: copy(run.s) });
    var boxes = [["m", 72, 330, 936, 300], ["b", 72, 660, 456, 260], ["d", 552, 660, 456, 260], ["h", 72, 950, 456, 260], ["n", 552, 950, 456, 260]];
    boxes.forEach(function (bx) {
      var kk = bx[0], x = bx[1], y = bx[2], w = bx[3], h = bx[4], st = STAT.filter(function (q) { return q.k === kk; })[0];
      k.rr(x, y, w, h, 24); c.fillStyle = "#fff"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#17191b"; c.stroke();
      var vals = pts.map(function (p) { return p.s[kk]; }), first = vals[0], now = vals[vals.length - 1];
      k.txt(st.name, x + 24, y + 46, 30, 800, st.c);
      k.txt(statFmt(kk, first) + " → " + statFmt(kk, now), x + w - 24, y + 46, 28, 800, "#17191b", "right");
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
      if (kk !== "m") { lo = 0; hi = 100; } else { lo = Math.min(lo, 0); }
      if (hi === lo) hi = lo + 1;
      var px0 = x + 24, px1 = x + w - 24, py0 = y + 70, py1 = y + h - 44, n = pts.length;
      var X = function (i) { return n === 1 ? (px0 + px1) / 2 : px0 + i * (px1 - px0) / (n - 1); }, Y = function (v) { return py0 + (hi - v) * (py1 - py0) / (hi - lo); };
      c.strokeStyle = "#e2e0d9"; c.lineWidth = 2; c.beginPath(); c.moveTo(px0, py1); c.lineTo(px1, py1); c.stroke();
      if (kk === "m" && lo < 0) { c.setLineDash([8, 6]); c.strokeStyle = "#c8102e"; c.beginPath(); c.moveTo(px0, Y(0)); c.lineTo(px1, Y(0)); c.stroke(); c.setLineDash([]); }
      c.beginPath(); vals.forEach(function (v, i) { if (i) c.lineTo(X(i), Y(v)); else c.moveTo(X(i), Y(v)); });
      c.lineWidth = 6; c.lineJoin = "round"; c.lineCap = "round"; c.strokeStyle = st.c; c.stroke();
      c.lineTo(X(n - 1), Y(Math.max(lo, 0))); c.lineTo(X(0), Y(Math.max(lo, 0))); c.closePath(); c.globalAlpha = 0.12; c.fillStyle = st.c; c.fill(); c.globalAlpha = 1;
      c.beginPath(); c.arc(X(n - 1), Y(now), 9, 0, Math.PI * 2); c.fillStyle = st.c; c.fill();
      k.txt(pts[0].t, px0, y + h - 14, 20, 400, "#5b6066"); k.txt(pts[n - 1].t, px1, y + h - 14, 20, 400, "#5b6066", "right");
      var iMax = vals.indexOf(Math.max.apply(null, vals));
      if (kk === "m" && iMax > 0 && iMax < n - 1) k.txt("最高 " + statFmt("m", vals[iMax]) + "（" + pts[iMax].t + "）", (px0 + px1) / 2, y + h - 14, 20, 700, "#5b6066", "center");
    });
    if (life && run.tot && run.tot.gross) {
      var T = run.tot;
      k.txt(k.fit("一共挣了 " + statFmt("m", T.gross) + "，交税 " + statFmt("m", T.tax) + "，社保 " + statFmt("m", T.sv) + "，住房 " + statFmt("m", T.housing), W - 144, 26, 700), 72, 1270, 26, 700, "#17191b");
    }
    return k.cv.toDataURL("image/png");
  }
  function cardMoments() {
    var k = cardKit(), c = k.c, W = k.W, life = run.mode === "life";
    k.frame("4", "重点时刻", life ? "在德国 " + run.y + " 年 · 做了 " + run.decisions + " 个决定" : "落地第一年 · 做了 " + run.decisions + " 个决定");
    var items = [];
    (run.ms || []).forEach(function (m) { items.push({ y: m.y, mon: 0, big: true, a: m.t, b: "" }); });
    var picks = (run.pickLog || []).slice();
    var room = Math.max(0, 13 - items.length);
    if (picks.length > room) { var step = picks.length / room, sel = []; for (var i = 0; i < room; i++) sel.push(picks[Math.floor(i * step)]); picks = sel; }
    picks.forEach(function (p) { items.push({ y: p.y, mon: p.mon || 0, big: false, a: p.title || "", b: p.t }); });
    items.sort(function (a, b) { return a.y - b.y || a.mon - b.mon || (b.big ? 1 : 0) - (a.big ? 1 : 0); });
    items = items.slice(0, 14);
    var y = 360, x0 = 120, rowH = Math.min(68, Math.floor(860 / Math.max(1, items.length)));
    c.lineWidth = 6; c.strokeStyle = "#17191b"; c.beginPath(); c.moveTo(x0, y - 20); c.lineTo(x0, y + rowH * (items.length - 1) + 10); c.stroke();
    items.forEach(function (it, i) {
      var yy = y + i * rowH;
      c.beginPath(); c.arc(x0, yy - 10, it.big ? 16 : 10, 0, Math.PI * 2); c.fillStyle = it.big ? "#ffcc00" : "#ffffff"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#17191b"; c.stroke();
      var when = life ? String(2026 + it.y) : (it.mon ? it.mon + " 月" : "");
      k.txt(when, x0 - 30, yy, 22, 700, "#5b6066", "right");
      if (it.big) k.txt(k.fit(it.a, W - x0 - 120, 34, 800), x0 + 40, yy, 34, 800, "#17191b");
      else k.txt(k.fit(it.a + "：" + it.b, W - x0 - 120, 28, 400), x0 + 40, yy, 28, 400, "#17191b");
    });
    if (!items.length) k.txt("这一局还没来得及发生大事。", 72, 400, 32, 400, "#5b6066");
    return k.cv.toDataURL("image/png");
  }
  function allCards() {
    if (!run.cards) { try { run.cards = [run.cardData, cardCompare(), cardCurves(), cardMoments()]; } catch (e) { run.cards = [run.cardData]; } }
    return run.cards;
  }
  async function tempPath(t, data) {
    if (typeof t.writeTempFile === "function") { var r = await t.writeTempFile({ data: data }); if (r && r.filePath) return r.filePath; }
    return data;
  }
  var CARD_KEYS = ["ending", "start-vs-end", "curves", "moments"];
  function cardName(i) { return "laidoulaile-deguo-" + run.code + "-" + (i + 1) + "-" + (CARD_KEYS[i] || "card") + ".png"; }
  function dataBlob(data) {
    var b = atob(data.split(",")[1]), u = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return new Blob([u], { type: "image/png" });
  }
  function cardFiles() { return allCards().map(function (d, i) { return new File([dataBlob(d)], cardName(i), { type: "image/png" }); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function downloadCards() {
    var cards = allCards();
    for (var i = 0; i < cards.length; i++) {
      var url = URL.createObjectURL(dataBlob(cards[i])), a = document.createElement("a");
      a.href = url; a.download = cardName(i); a.style.display = "none"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(URL.revokeObjectURL.bind(URL, url), 60000);
      await wait(400);
    }
    toast("已开始下载 " + cards.length + " 张卡片，浏览器问是否允许多个下载时选允许");
  }
  async function shareCards() {
    try { await navigator.share({ files: cardFiles(), title: NAME, text: "我在德国活成了「" + run.ended.name + "」，挑战码 " + run.code }); }
    catch (e) { if (!e || e.name !== "AbortError") toast("没打开分享，可以点「下载全部卡片」"); }
  }
  async function saveCard() {
    var t = await tool(9420, ["saveImageToPhotosAlbum"]); if (!t) return;
    try {
      var cards = allCards();
      for (var i = 0; i < cards.length; i++) await t.saveImageToPhotosAlbum({ filePath: await tempPath(t, cards[i]) });
      toast("已保存 " + cards.length + " 张卡片到相册");
    } catch (e) { toast("没保存成功，可以直接截图"); }
  }
  async function postCard() {
    var t = await tool(9430, ["postNote"]); if (!t) return;
    try {
      var cards = allCards(), imgs = [];
      for (var i = 0; i < cards.length; i++) imgs.push({ url: await tempPath(t, cards[i]) });
      var modeName = run.mode === "life" ? "德漂人生" : "落地第一年";
      await t.postNote({
        title: ("我在德国活成了「" + run.ended.name + "」").slice(0, 20),
        content: NAME + " · " + modeName + "，我的结局是「" + run.ended.name + "」。\n" + run.role.name + " · " + run.city.k + " · 踩坑 " + run.pits + " 次\n挑战码 " + run.code + "（选" + modeName + "），输入就是同一个开局，来比比谁活得更好！\n#" + NAME.replace(/\s/g, "") + " #德国生活",
        pageType: "photo_publish",
        mediaInfo: { image_resources: imgs }
      });
    } catch (e) { toast("没打开发布页，可以先保存图片再发"); }
  }
  function toast(s) {
    var t = document.createElement("div"); t.className = "toast"; t.textContent = s; document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2200);
  }

  /* ---------- input ---------- */
  var pendingMode = "year";
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-act]") : null; if (!b || !app.contains(b)) return;
    var a = b.getAttribute("data-act");
    if (a === "sound") { sound.on = !sound.on; if (b.classList.contains("sound2")) b.innerHTML = (sound.on ? "♪" : "♪̸") + "<small>声音</small>"; else { b.textContent = sound.on ? "♪ 声音开" : "♪ 声音关"; b.setAttribute("aria-pressed", sound.on); } if (sound.on) sfx.tap(); return; }
    if (a === "new") { sfx.tap(); var m = b.getAttribute("data-mode") || "year"; newRun(newCode(), m); return drawScreen(); }
    if (a === "same") { sfx.tap(); newRun(run.code, run.mode); return drawScreen(); }
    if (a === "home") { sfx.tap(); return startScreen(); }
    if (a === "chart") { sfx.tap(); return openChart(b.getAttribute("data-k") || "m"); }
    if (a === "code") {
      var v = (document.getElementById("code").value || "").toUpperCase().replace(/\s/g, "");
      if (!codeOk(v)) return startScreen("挑战码是 6 位字母和数字，再看一下？");
      sfx.tap();
      var o = document.createElement("div");
      o.className = "ov"; o.innerHTML = '<div class="ov-in pop"><h3>挑战码 ' + v + '</h3><p class="mini-h">朋友玩的是哪个模式？</p><button class="btn big" data-m="year">落地第一年</button><button class="btn" data-m="life">德漂人生</button></div>';
      document.body.appendChild(o);
      o.addEventListener("click", function (ev) { var t = ev.target.closest ? ev.target.closest("[data-m]") : null; if (!t) return; document.body.removeChild(o); newRun(v, t.getAttribute("data-m")); drawScreen(); });
      return;
    }
    if (a === "go") {
      var inp = document.getElementById("myname");
      var typed = inp ? String(inp.value || "").replace(/[<>&"'\s]/g, "").slice(0, 8) : "";
      if (typed) run.name = typed;
      if (typed !== (store.data.myName || "")) { store.data.myName = typed; store.save(); }
      sfx.tap(); clock.paused = false; playScreen(); return schedule(); }
    if (a === "pick") {
      if (b.disabled) return;
      app.querySelectorAll(".choice").forEach(function (x) { x.disabled = true; });
      var i = +b.getAttribute("data-i");
      return run.mode === "life" ? chooseLife(i) : chooseYear(i);
    }
    if (a === "pause") { clock.paused = !clock.paused; updateCtl(); sfx.tap(); if (clock.paused) stopClock(); else schedule(); return; }
    if (a === "speed") { clock.speed = (clock.speed + 1) % SPEEDS.length; updateCtl(); sfx.tap(); if (!clock.paused) schedule(); return; }
    if (a === "skip") { if (run.waiting) return; sfx.tap(); clock.paused = false; clock.ff = true; updateCtl(); return schedule(); }
    if (a === "stop") {
      if (!run || run.ended) return;
      /* First tap asks, second tap within 3 s ends the life here and shows the summary. */
      if (!b.getAttribute("data-sure")) { b.setAttribute("data-sure", "1"); b.innerHTML = "<b>🏁</b><small>再点结束</small>"; sfx.tap();
        setTimeout(function () { if (b.isConnected) { b.removeAttribute("data-sure"); b.innerHTML = "<b>🏁</b><small>到此为止</small>"; } }, 3000); return; }
      run.stopEarly = true; run.ms.push({ y: run.y, t: "先玩到这" }); closeSheet(); run.waiting = false; run.ended = "pending"; stopClock(); return ending();
    }
    if (a === "save") return saveCard();
    if (a === "post") return postCard();
    if (a === "dl") return downloadCards();
    if (a === "share") return shareCards();
  });

  if (window.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = Array.prototype.forEach;

  fitTop();
  store.load().then(function () { if (!run) startScreen(); }, function () { if (!run) startScreen(); });
  startScreen();

  window.__game = { newRun: newRun, get run() { return run; }, clock: clock };
})();
