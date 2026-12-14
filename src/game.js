/* 勇闯德国模拟器: game engine. Plain ES2017, no modules, no inline handlers
   (Xiaohongshu 小工具 rules: Android WebView / Chrome 61). */
(function () {
  "use strict";
  var G = window.GAME;
  var app = document.getElementById("app");
  var CODE_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  var STAT = [
    { k: "m", name: "存款", c: "#b8860b" },
    { k: "d", name: "德语", c: "#1d4f91" },
    { k: "h", name: "心态", c: "#c8102e" },
    { k: "n", name: "人脉", c: "#1f7a4d" }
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
  var run = null;
  function newRun(code) {
    var rng = rngFrom(seedOf(code));
    var role = pick(rng, G.roles);
    var city = pick(rng, G.cities);
    var trait = pick(rng, G.traits);
    var name = pick(rng, G.names);
    var friend = pick(rng, G.friendNames);
    var good = G.perks.filter(function (p) { return p.good; });
    var p1 = pick(rng, G.perks);
    var rest = G.perks.filter(function (p) { return p.id !== p1.id && (p1.good || p.good); });
    var p2 = pick(rng, rest);
    if (!good.length) p2 = p1;
    var s = { m: role.m, d: role.d, h: role.h, n: role.n };
    var perks = [p1.id, p2.id];
    if (has(perks, "classmate")) s.n += 20;
    if (has(perks, "b1")) s.d += 25;
    if (has(perks, "fund")) s.m += 2000;
    for (var k in trait.fx) s[k] += trait.fx[k];
    var legacy = store.data.legacy;
    if (legacy && legacy.stat) s[legacy.stat] += legacy.stat === "m" ? 500 : 8;
    s.d = clamp(s.d, 0, 100); s.h = clamp(s.h, 0, 100); s.n = clamp(s.n, 0, 100);
    run = {
      code: code, rng: rng, role: role, city: city, trait: trait, name: name, friend: friend, perks: perks,
      legacy: legacy, s: s, start: copy(s), flags: {}, used: {}, usedMoments: {}, month: 1, queue: [],
      pits: 0, tips: [], log: [], monthMood: [], monthStart: copy(s), laoganma: false, ended: null
    };
    planMonth();
  }
  function eligible(ev, m) {
    if (run.used[ev.id]) return false;
    if (m < ev.when[0] || m > ev.when[1]) return false;
    if (ev.who && !has(ev.who, run.role.id)) return false;
    if (ev.need) for (var i = 0; i < ev.need.length; i++) if (!run.flags[ev.need[i]]) return false;
    return true;
  }
  function planMonth() {
    var m = run.month, rng = run.rng, q = [];
    var pool = G.events.filter(function (e) { return eligible(e, m); });
    pool.filter(function (e) { return e.force; }).forEach(function (e) { q.push({ type: "event", ev: e }); run.used[e.id] = 1; });
    var want = 2;
    while (q.length < want) {
      var left = pool.filter(function (e) { return !run.used[e.id]; });
      if (!left.length) break;
      var e = pickW(rng, left, function (x) {
        var w = 1;
        if (x.who) w += 2;
        if (x.need) w += 2;
        if (x.when[1] === m) w += 3;
        if (x.id === "friend1") w += 6;
        return w;
      });
      run.used[e.id] = 1; q.push({ type: "event", ev: e });
    }
    var moments = G.moments.filter(function (x, i) { return !run.usedMoments[i] && m >= x.m[0] && m <= x.m[1] && (!x.who || has(x.who, run.role.id)); });
    if (moments.length && rng() < 0.85) {
      var special = moments.filter(function (x) { return x.m[0] === x.m[1]; });
      var mo = special.length && rng() < 0.7 ? pick(rng, special) : pick(rng, moments);
      run.usedMoments[G.moments.indexOf(mo)] = 1;
      q.splice(rng() < 0.5 ? 0 : q.length, 0, { type: "moment", mo: mo });
    }
    q.push({ type: "monthEnd" });
    run.queue = q;
  }

  function applyFx(fx) {
    var out = {}, note = "";
    for (var k in fx) {
      var v = fx[k];
      if (k === "n" && v > 0 && has(run.perks, "social")) v = Math.round(v * 1.5);
      if (k === "d" && v > 0 && has(run.perks, "shy")) v = Math.max(1, Math.round(v * 0.7));
      if (k === "h" && v < 0 && has(run.perks, "zen")) v = Math.round(v / 2);
      if (k === "h" && v <= -10 && has(run.perks, "laoganma") && !run.laoganma) { v = Math.round(v / 2); run.laoganma = true; note = "挖了一勺老干妈，心态损失减半。"; }
      if (k === "h" && has(run.perks, "shy") && v > 0) v += 1;
      out[k] = v;
      run.s[k] += v;
      if (k !== "m") run.s[k] = clamp(run.s[k], 0, 100);
    }
    return { fx: out, note: note };
  }

  /* ---------- rendering ---------- */
  function top(inner) {
    return '<div class="flag"></div><header class="bar"><span class="brand"><span class="logo" aria-hidden="true"></span>勇闯德国</span>' + (inner || "") + "</header>";
  }
  function statsHTML(delta) {
    return '<div class="stats">' + STAT.map(function (st) {
      var v = run.s[st.k];
      var val = st.k === "m" ? euro(v) : v;
      var pct = st.k === "m" ? clamp(v / 100, 0, 100) : v;
      var d = delta && delta[st.k] ? '<i class="dl ' + (delta[st.k] > 0 ? "up" : "down") + '">' + (delta[st.k] > 0 ? "+" : "") + (st.k === "m" ? euro(delta[st.k]) : delta[st.k]) + "</i>" : "";
      return '<div class="st" style="--c:' + st.c + '"><b>' + st.name + "</b><span>" + val + d + '</span><em><u style="width:' + pct + '%"></u></em></div>';
    }).join("") + "</div>";
  }
  function roadHTML() {
    var h = '<div class="road" aria-label="第 ' + run.month + ' 个月，共 12 个月">';
    for (var i = 1; i <= 12; i++) {
      var cls = i < run.month ? (run.monthMood[i - 1] >= 0 ? "done good" : "done bad") : i === run.month ? "now" : "";
      h += '<span class="' + cls + '">' + i + "</span>";
    }
    return h + "</div>";
  }
  function hud() {
    return top('<span class="month"><b>' + run.month + "</b>月 · " + esc(run.city.k) + "</span>") + roadHTML() + statsHTML(run.lastDelta);
  }
  function show(html, cls) {
    app.className = cls || "";
    app.innerHTML = html;
    window.scrollTo(0, 0);
    var f = app.querySelector("[data-focus]"); if (f && f.focus) try { f.focus({ preventScroll: true }); } catch (e) { /* old webview */ }
  }

  /* Start screen */
  function startScreen(msg) {
    var seen = store.data.endings.length;
    show(top() +
      '<main class="start">' +
      '<p class="kicker">落地第一年 · 12 个月</p>' +
      '<h1><mark>勇闯德国</mark>模拟器</h1>' +
      '<p class="lead">抢 Termin、找房、分垃圾、等外管局。随机身份，随机城市，每一局都不一样。你能活成什么样？</p>' +
      '<div class="signrow" aria-hidden="true"><span style="--c:#1d4f91">🏛️ 办事</span><span style="--c:#1f7a4d">🏠 生活</span><span style="--c:#b8860b">💶 钱包</span><span style="--c:#8a4b2a">🤝 人</span><span style="--c:#c8102e">⚠️ 坑</span></div>' +
      '<button class="btn big" data-act="new" data-focus>抽一张落地卡 →</button>' +
      '<div class="codebox"><label for="code">朋友的挑战码</label><div><input id="code" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="如 K7MD3Q"><button class="btn ghost" data-act="code">同一局开玩</button></div>' +
      (msg ? '<p class="err">' + esc(msg) + "</p>" : "") + "</div>" +
      (run && run.ended ? "" : "") +
      '<p class="meta">' + (seen ? "已解锁结局 " + seen + " / " + G.endings.length + " · " : "") + "每个坑背后，都有一条真实的德国生活路标。</p>" +
      (store.data.legacy ? '<p class="legacy">📜 上一位新来的给你留了张纸条：「' + esc(store.data.legacy.text) + "」</p>" : "") +
      "</main>" + foot(), "s-start");
  }
  function foot() {
    return '<footer class="foot"><button class="sound" data-act="sound" aria-pressed="' + sound.on + '">' + (sound.on ? "♪ 声音开" : "♪ 声音关") + "</button><span>Allo Land · 德国生活有路标</span></footer>";
  }

  /* Draw screen: reveal the landing card */
  function drawScreen() {
    var r = run;
    var perkHTML = r.perks.map(function (id) {
      var p = G.perks.filter(function (x) { return x.id === id; })[0];
      return '<li class="' + (p.good ? "good" : "bad") + '"><b>' + esc(p.name) + "</b><span>" + esc(p.text) + "</span></li>";
    }).join("");
    show(top('<span class="month">挑战码 ' + r.code + "</span>") +
      '<main class="draw">' +
      '<div class="land card flip">' +
      '<div class="land-head"><span class="big-ic">' + r.role.icon + '</span><div><small>你的身份</small><h2>' + esc(r.role.name) + "</h2></div></div>" +
      '<p class="who">你叫 <b>' + esc(r.name) + "</b>，" + esc(r.trait.k) + "：" + esc(r.trait.t) + "。</p>" +
      '<p>' + esc(r.role.line) + "</p>" +
      '<div class="city"><span>📍 ' + esc(r.city.k) + "</span>" + esc(r.city.line) + "</div>" +
      '<h3>随身锦囊</h3><ul class="perks">' + perkHTML + "</ul>" +
      (r.legacy ? '<p class="legacy">📜 前人纸条：「' + esc(r.legacy.text) + "」开局" + statName(r.legacy.stat) + "有加成。</p>" : "") +
      "</div>" + statsHTML() +
      '<button class="btn big" data-act="go" data-focus>落地！✈️</button>' +
      '<button class="btn ghost" data-act="new">换一张</button>' +
      "</main>", "s-draw");
    sfx.flip();
  }
  function statName(k) { var s = STAT.filter(function (x) { return x.k === k; })[0]; return s ? s.name : ""; }

  /* Main loop: take the next item from the month's queue */
  function next() {
    if (run.ended) return;
    var it = run.queue.shift();
    if (!it) { planMonth(); return next(); }
    if (it.type === "event") return eventScreen(it.ev);
    if (it.type === "moment") return momentScreen(it.mo);
    if (it.type === "monthEnd") return monthEnd();
  }

  function eventScreen(ev) {
    run.cur = ev;
    run.lastDelta = null;
    var g = G.groups[G.eventGroup[ev.id] || "life"];
    var choices = ev.choices.map(function (c, i) {
      if (c.need) for (var j = 0; j < c.need.length; j++) if (!run.flags[c.need[j]]) return "";
      return '<button class="choice" data-act="pick" data-i="' + i + '"><span>' + esc(fill(c.t)) + "</span>" + (c.mini ? '<em class="mini-tag">小游戏</em>' : "") + "<i>→</i></button>";
    }).join("");
    show(hud() +
      '<main class="play"><article class="card ev pop" style="--g:' + g.c + '">' +
      '<div class="ev-top"><span class="chip">' + g.k + '</span><span class="ev-ic">' + (G.eventIcon[ev.id] || "📍") + "</span></div>" +
      "<h2>" + esc(fill(ev.title)) + "</h2><p>" + esc(fill(ev.text)) + "</p></article>" +
      '<div class="choices">' + choices + "</div></main>" + foot(), "s-play");
  }

  function choose(i) {
    var ev = run.cur, c = ev.choices[i];
    sfx.tap(); buzz("light");
    if (c.mini) return miniGame(c.mini, function (won) { resolve(ev, won ? c.win : c.lose, won); });
    if (c.chance !== undefined) {
      var ok = run.rng() < c.chance;
      return resolve(ev, ok ? c : c.fail, ok);
    }
    resolve(ev, c, null);
  }

  function resolve(ev, out, won) {
    if (ev.id === "anmeldung" && won) run.flags.terminwin = true;
    var fx = copy(out.fx || {});
    if (has(run.perks, "lost") && (ev.id === "train" || ev.id === "train2")) fx.h = (fx.h || 0) - 4;
    var res = applyFx(fx);
    (out.set || []).forEach(function (f) { run.flags[f] = true; });
    var bad = (res.fx.h || 0) < 0 || (res.fx.m || 0) <= -100;
    if (bad) run.pits++;
    run.lastDelta = res.fx;
    if (ev.tip && !has(run.tips, ev.id)) run.tips.push(ev.id);
    (bad ? sfx.bad : sfx.good)();
    var g = G.groups[G.eventGroup[ev.id] || "life"];
    var tip = ev.tip ? '<aside class="tip pop2"><b>📍 路标 · ' + esc(ev.tip.k) + "</b><p>" + esc(ev.tip.t) + "</p></aside>" : "";
    show(hud() +
      '<main class="play"><article class="card ev result" style="--g:' + g.c + '">' +
      '<div class="ev-top"><span class="chip">' + g.k + '</span><span class="ev-ic">' + (G.eventIcon[ev.id] || "📍") + "</span></div>" +
      "<h2>" + esc(fill(ev.title)) + '</h2><p class="res">' + esc(fill(out.r)) + "</p>" +
      (res.note ? '<p class="note">🌶️ ' + esc(res.note) + "</p>" : "") + "</article>" + tip +
      '<button class="btn big" data-act="next" data-focus>继续 →</button></main>' + foot(), "s-play");
    checkFail();
  }

  function momentScreen(mo) {
    run.lastDelta = applyFx(mo.fx || {}).fx;
    show(hud() +
      '<main class="play"><article class="card moment pop"><span class="mo-ic">' + mo.ic + '</span><small>小插曲</small><p>' + esc(mo.t) + "</p></article>" +
      '<button class="btn big" data-act="next" data-focus>嗯 →</button></main>' + foot(), "s-play");
    sfx.flip();
    checkFail();
  }

  function monthEnd() {
    var pay = run.role.pay + run.city.rent;
    var lines = [];
    var fx = { m: pay, h: -3 };
    lines.push([run.role.payText, pay]);
    lines.push(["想家，心态 -3", null]);
    if (run.city.rent) lines.push([run.city.k + (run.city.rent < 0 ? "房租偏贵" : "房租友好") + "（已算在内）", null]);
    if (has(run.perks, "cooker")) { fx.h = 0; lines.push(["电饭煲的米饭香抵掉了想家", null]); }
    var res = applyFx(fx);
    var ms = run.monthStart;
    var mood = (run.s.h - ms.h) + (run.s.d - ms.d) / 2 + (run.s.n - ms.n) / 2 + (run.s.m - ms.m) / 200;
    run.monthMood.push(mood);
    run.lastDelta = res.fx;
    var done = run.month;
    run.month++;
    run.monthStart = copy(run.s);
    if (checkFail()) return;
    if (done >= 12) return ending();
    show(hud() +
      '<main class="play"><article class="card month-end pop"><small>' + done + ' 月结算</small><h2>' + (mood >= 0 ? "这个月，稳住了 ✅" : "这个月，有点难 🌧️") + "</h2>" +
      "<ul>" + lines.map(function (l) { return "<li><span>" + esc(l[0]) + "</span>" + (l[1] !== null ? "<b>" + (l[1] >= 0 ? "+" : "") + euro(l[1]) + "</b>" : "") + "</li>"; }).join("") + "</ul>" +
      '<p class="next-m">下一站：' + (done + 1) + " 月</p></article>" +
      '<button class="btn big" data-act="next" data-focus>进入 ' + (done + 1) + " 月 →</button></main>" + foot(), "s-play");
  }

  function checkFail() {
    if (run.ended) return true;
    if (run.s.m < 0 || run.s.h <= 0) { setTimeout(ending, 0); run.ended = "pending"; return true; }
    return false;
  }

  /* ---------- mini-games ---------- */
  function miniGame(kind, done) {
    if (kind === "termin") return miniTermin(done);
    if (kind === "trash") return miniTrash(done);
    if (kind === "letter") return miniLetter(done);
    done(true);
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
    var e = null;
    for (var i = 0; i < G.endings.length; i++) if (G.endings[i].test(run.s, run.flags, run.role.id, run.start)) { e = G.endings[i]; break; }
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
    var learned = run.tips.map(function (id) { var ev = G.events.filter(function (x) { return x.id === id; })[0]; return "<li><b>" + esc(ev.tip.k) + "</b>" + esc(ev.tip.t) + "</li>"; }).join("");
    show(top('<span class="month">挑战码 ' + run.code + "</span>") +
      '<main class="end">' +
      '<img class="endcard pop" alt="结局卡：' + esc(e.name) + '" src="' + img + '">' +
      '<div class="end-btns">' +
      '<button class="btn big" data-act="save" hidden>保存结局卡到相册</button>' +
      '<button class="btn big alt" data-act="post" hidden>发笔记晒结局</button>' +
      '<button class="btn big" data-act="new">再闯一次 →</button>' +
      '<button class="btn ghost" data-act="same">用同一个挑战码重玩</button>' +
      '</div><p class="hint">把挑战码 <b>' + run.code + "</b> 发到评论区，朋友输入后就是同一个开局。看看谁活得更好。</p>" +
      '<p class="legacy">📜 你给下一位新来的留了张纸条：「' + esc(run.legacyOut.text) + "」</p>" +
      (learned ? '<section class="learned"><h3>📍 这一局你解锁的路标（' + run.tips.length + "）</h3><ul>" + learned + "</ul></section>" : "") +
      '<p class="meta">已解锁结局 ' + store.data.endings.length + " / " + G.endings.length + "。路标内容核对于 2026 年 12 月，规定会变，办事前请以官方为准。</p>" +
      "</main>" + foot(), "s-end");
    tool(9420, ["saveImageToPhotosAlbum"]).then(function (t) { if (t) app.querySelector('[data-act="save"]').hidden = false; });
    tool(9430, ["postNote"]).then(function (t) { if (t) app.querySelector('[data-act="post"]').hidden = false; });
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
    c.fillStyle = "#f6f5f2"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#000"; c.fillRect(0, 0, W, 12); c.fillStyle = "#dd0000"; c.fillRect(0, 12, W, 12); c.fillStyle = "#ffce00"; c.fillRect(0, 24, W, 12);
    txt("勇闯德国模拟器", 72, 120, 40, 800, "#17191b");
    txt("落地第一年 · 结局卡", 72, 170, 28, 400, "#5b6066");
    // grade sign
    rr(W - 72 - 150, 70, 150, 150, 26); c.fillStyle = "#ffcc00"; c.fill(); c.lineWidth = 6; c.strokeStyle = "#17191b"; c.stroke();
    txt(e.g, W - 72 - 75, 185, 110, 800, "#17191b", "center");
    // title plate
    rr(72, 250, W - 144, 250, 30); c.fillStyle = e.fail ? "#c8102e" : "#17191b"; c.fill();
    txt(e.fail ? "结局" : "解锁结局", 112, 310, 30, 700, "#ffcc00");
    var tsize = e.name.length > 10 ? 64 : 84;
    txt(e.name, 112, 405, tsize, 800, "#ffffff");
    wrap(e.c, 112, 460, W - 224, 28, 38, "#e8e6df");
    // who
    txt(run.role.icon + " " + run.name + " · " + run.role.name + " · " + run.city.k, 72, 575, 36, 700, "#17191b");
    txt("锦囊：" + run.perks.map(function (id) { return G.perks.filter(function (p) { return p.id === id; })[0].name; }).join("、") + "  ·  " + run.trait.k, 72, 625, 28, 400, "#5b6066");
    // stats
    var y = 690;
    STAT.forEach(function (st, i) {
      var x = 72 + (i % 2) * 476, yy = y + Math.floor(i / 2) * 150;
      rr(x, yy, 460, 130, 22); c.fillStyle = "#ffffff"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#17191b"; c.stroke();
      txt(st.name, x + 28, yy + 48, 28, 700, st.c);
      var v = run.s[st.k];
      txt(st.k === "m" ? euro(v) : String(v), x + 28, yy + 102, 48, 800, "#17191b");
      if (st.k !== "m") { rr(x + 230, yy + 80, 200, 18, 9); c.fillStyle = "#ecebe6"; c.fill(); rr(x + 230, yy + 80, Math.max(18, 2 * v), 18, 9); c.fillStyle = st.c; c.fill(); }
    });
    // road of 12 months
    y = 1045;
    txt("我的 12 个月", 72, y, 30, 700, "#17191b");
    var n = run.monthMood.length;
    c.lineWidth = 8; c.strokeStyle = "#17191b"; c.beginPath(); c.moveTo(100, y + 70); c.lineTo(100 + 11 * 80, y + 70); c.stroke();
    for (var i = 0; i < 12; i++) {
      var cx = 100 + i * 80, good = run.monthMood[i] >= 0, reached = i < n;
      c.beginPath(); c.arc(cx, y + 70, 26, 0, Math.PI * 2);
      c.fillStyle = !reached ? "#dddbd5" : good ? "#1f7a4d" : "#c8102e"; c.fill();
      c.lineWidth = 4; c.strokeStyle = "#17191b"; c.stroke();
      txt(String(i + 1), cx, y + 80, 24, 700, reached ? "#ffffff" : "#5b6066", "center");
    }
    txt("踩坑 " + run.pits + " 次  ·  解锁路标 " + run.tips.length + " 条", 72, y + 155, 32, 700, "#17191b");
    // code + footer
    rr(72, 1240, W - 144, 120, 24); c.fillStyle = "#ffcc00"; c.fill(); c.lineWidth = 4; c.strokeStyle = "#17191b"; c.stroke();
    txt("挑战码 " + run.code, 112, 1300, 44, 800, "#17191b");
    txt("输入挑战码，和我玩同一个开局", 112, 1340, 26, 400, "#17191b");
    txt("现实里少踩坑：小红书搜 Allo Land", W / 2, 1405, 26, 700, "#5b6066", "center");
    run.cardData = cv.toDataURL("image/png");
    return run.cardData;
  }

  async function saveCard() {
    var t = await tool(9420, ["saveImageToPhotosAlbum"]); if (!t) return;
    try {
      var path = run.cardData;
      if (typeof t.writeTempFile === "function") { var r = await t.writeTempFile({ data: run.cardData }); if (r && r.filePath) path = r.filePath; }
      await t.saveImageToPhotosAlbum({ filePath: path });
      toast("已保存到相册");
    } catch (e) { toast("没保存成功，可以直接截图"); }
  }
  async function postCard() {
    var t = await tool(9430, ["postNote"]); if (!t) return;
    try {
      var path = run.cardData;
      if (typeof t.writeTempFile === "function") { var r = await t.writeTempFile({ data: run.cardData }); if (r && r.filePath) path = r.filePath; }
      await t.postNote({
        title: ("我在德国活成了「" + run.ended.name + "」").slice(0, 20),
        content: "勇闯德国模拟器，我的结局是「" + run.ended.name + "」。\n" + run.role.name + " · " + run.city.k + " · 踩坑 " + run.pits + " 次\n挑战码 " + run.code + "，输入就是同一个开局，来比比谁活得更好！\n#勇闯德国模拟器 #德国生活",
        pageType: "photo_publish",
        mediaInfo: { image_resources: [{ url: path }] }
      });
    } catch (e) { toast("没打开发布页，可以先保存图片再发"); }
  }
  function toast(s) {
    var t = document.createElement("div"); t.className = "toast"; t.textContent = s; document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2200);
  }

  /* ---------- input ---------- */
  app.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-act]") : null; if (!b) return;
    var a = b.getAttribute("data-act");
    if (a === "sound") { sound.on = !sound.on; b.textContent = sound.on ? "♪ 声音开" : "♪ 声音关"; b.setAttribute("aria-pressed", sound.on); if (sound.on) sfx.tap(); return; }
    if (a === "new") { sfx.tap(); newRun(newCode()); return drawScreen(); }
    if (a === "same") { sfx.tap(); newRun(run.code); return drawScreen(); }
    if (a === "code") {
      var v = (document.getElementById("code").value || "").toUpperCase().replace(/\s/g, "");
      if (!codeOk(v)) return startScreen("挑战码是 6 位字母和数字，再看一下？");
      sfx.tap(); newRun(v); return drawScreen();
    }
    if (a === "go" || a === "next") { sfx.tap(); return next(); }
    if (a === "pick") { if (b.disabled) return; app.querySelectorAll(".choice").forEach(function (x) { x.disabled = true; }); return choose(+b.getAttribute("data-i")); }
    if (a === "save") return saveCard();
    if (a === "post") return postCard();
  });

  /* NodeList.forEach / Element.closest exist in Chrome 61; keep a guard for odd webviews. */
  if (window.NodeList && !NodeList.prototype.forEach) NodeList.prototype.forEach = Array.prototype.forEach;

  fitTop();
  store.load().then(function () { startScreen(); }, function () { startScreen(); });
  startScreen();

  window.__game = { newRun: newRun, get run() { return run; }, next: next, choose: choose };
})();
