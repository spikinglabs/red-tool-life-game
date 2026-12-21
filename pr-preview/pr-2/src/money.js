/* 来都来了，德国 · the game's money assumptions (salaries, rents, living costs, children), in today's euros.
   Tax and social insurance come from the reusable module de-money-2026.js (DE_MONEY).
   Rents are rough asking rents for new contracts in 2026, Kaltmiete €/m² (set per city in data.js).
   Child costs: Destatis EVS 2018 spend per child; Kindergeld 2026 = 259 € a month.
   This is a game: it simplifies (no Kinderfreibetrag check, no private health insurance, no inflation). */
var MONEY = {
  year: 2026,
  /* gross salary a year by job level (LIFE.jobName): 0 none, 1 small job, 2 junior, 3 core, 4 senior, 5 lead */
  gross: [0, 38000, 48000, 60000, 72000, 90000],
  werkstudent: 15000,   /* student job, 20 h a week */
  partTime: 18000,      /* 家属 starting part-time */
  phd: 40000,           /* doctoral post, usually part of a TV-L E13 */
  partner: { fam: 62000, kid: 20000, other: 45000 }, /* the other adult's gross */
  sperrkonto: 11904,    /* blocked account for students: 992 € a month */
  familySupport: 6000,  /* students after year one: help from home a year */
  extraWk: 1000,        /* extra work costs a filer can claim (commute, home office) */
  kidMonth: [679, 786, 953], /* under 6, 6-11, 12-17; second child and later ~ two thirds */
  nkPerM2: 3.0,         /* Nebenkosten (heating, water, building) € per m² a month */
  living: { student: 650, single: 1050, couple: 1800 }, /* a month, everything except housing and children */
  lifestyle: { share: 0.35, single: 35000, couple: 50000 }, /* people spend about a third of net pay above this on a better life */
  raiseCap: 0.3,        /* pay rises on top of promotions add up to at most +30 % */
  size: { single: 50, couple: 70, perKid: 12 },
  ownPriceFactor: 28 * 12, /* flat price = yearly cold rent × 28 */
  loanRate: 0.037, loanPay: 0.06 /* interest a year; yearly payment as share of the first loan */
};

/* Who earns what. S is a run (life mode) or a run-like object (year mode). */
MONEY.myGross = function (S) {
  var raise = 1 + Math.min(S.raise || 0, MONEY.raiseCap);
  if (S.st === "stu") return S.job >= 1 ? Math.round(MONEY.werkstudent * raise) : 0;
  if (S.st === "seek" && S.job === 0) return MONEY.werkstudent; /* part-time job while looking */
  if (S.f && S.f.phd) return MONEY.phd;
  if (S.job === 1 && S.role && S.role.id === "fam") return MONEY.partTime;
  return Math.round((MONEY.gross[S.job] || 0) * raise);
};
MONEY.partnerGross = function (S) {
  if (!S.partner) return 0;
  var id = S.role && S.role.id;
  var g = id === "fam" ? MONEY.partner.fam : id === "kid" ? MONEY.partner.kid : MONEY.partner.other;
  if (id !== "fam" && id !== "kid" && S.partnerY !== undefined && S.y === S.partnerY) return 0; /* the year you meet */
  return Math.round(g * (1 + Math.min(S.raise || 0, MONEY.raiseCap) / 2));
};
MONEY.married = function (S) {
  return !!S.partner && (S.partnerY === undefined || !!(S.used && S.used.a_wedding));
};
MONEY.kidsAtHome = function (S) { return (S.kids || []).filter(function (k) { return k >= 0 && k < 19; }); };
MONEY.flatSize = function (S) {
  var z = MONEY.size;
  return (S.partner ? z.couple : z.single) + z.perKid * Math.min(3, MONEY.kidsAtHome(S).length);
};
/* housing a month */
MONEY.housing = function (S) {
  var kalt = S.city.kalt;
  if (S.home === "wg") return { kind: "WG 房租", m: Math.round(kalt * 26 + 150) };
  var size = MONEY.flatSize(S);
  if (S.home === "own") {
    var nk = Math.round((MONEY.nkPerM2 + 0.5) * size);
    var pay = S.loan > 0 ? Math.round(Math.min(S.loan * (1 + MONEY.loanRate), S.loan0 * MONEY.loanPay) / 12) : 0;
    return { kind: pay ? "房贷和杂费" : "物业和杂费", m: nk + pay, loanMonth: pay, nk: nk };
  }
  return { kind: "房租（含杂费）", m: Math.round((kalt + MONEY.nkPerM2) * size) };
};
/* the flat you can buy: price and loan */
MONEY.buy = function (S, down) {
  var price = Math.round(S.city.kalt * MONEY.flatSize(S) * MONEY.ownPriceFactor / 1000) * 1000;
  var costs = Math.round(price * 0.1); /* Grunderwerbsteuer, notary, land register, agent */
  return { price: price, costs: costs, loan: Math.max(0, price + costs - down) };
};
MONEY.kidCost = function (S) {
  var total = 0;
  MONEY.kidsAtHome(S).forEach(function (k, i) {
    var m = k < 6 ? MONEY.kidMonth[0] : k < 12 ? MONEY.kidMonth[1] : MONEY.kidMonth[2];
    total += m * (i === 0 ? 1 : 0.67);
  });
  return Math.round(total);
};
MONEY.kgOf = function (S) { return MONEY.kidsAtHome(S).filter(function (k) { return k < 18; }).length * DE_MONEY.P.kindergeld; };

/* The whole household for one year. Returns every line so the game can show it. */
MONEY.year = function (S) {
  var g1 = MONEY.myGross(S), g2 = MONEY.partnerGross(S);
  var kidsN = (S.kids || []).length;
  var o1 = { werkstudent: S.st === "stu", childless: !kidsN && (S.age || 30) >= 23 };
  var o2 = { childless: !kidsN };
  var D = DE_MONEY;
  var sv1 = D.social(g1, o1), sv2 = D.social(g2, o2);
  var married = MONEY.married(S), church = !!(S.f && S.f.church);
  var z = [D.zve(g1, sv1), D.zve(g2, sv2)];
  var t = D.tax(z, married, church);
  /* filing a return with real work costs: the refund comes the next year */
  var refund = 0;
  if (S.f && S.f.taxHabit) {
    var wk = D.P.wkPausch + MONEY.extraWk;
    refund = t.total - D.tax([D.zve(g1, sv1, wk), D.zve(g2, sv2, wk)], married, church).total;
  }
  var support = 0;
  if (S.st === "stu") support = (S.y || 0) === 0 ? MONEY.sperrkonto : MONEY.familySupport;
  var minijob = S.st === "stu" && S.job === 0 ? D.P.minijob * 12 : 0;
  var house = MONEY.housing(S);
  var living = (S.st === "stu" && !S.partner ? MONEY.living.student : S.partner ? MONEY.living.couple : MONEY.living.single) * 12;
  var LS = MONEY.lifestyle, netPre = g1 + g2 - sv1.sum - sv2.sum - t.total;
  living += Math.round(Math.max(0, netPre - (S.partner ? LS.couple : LS.single)) * LS.share);
  var kids = MONEY.kidCost(S) * 12, kg = MONEY.kgOf(S) * 12;
  var gross = g1 + g2;
  var sv = sv1.sum + sv2.sum;
  var taxAll = t.tax + t.soli + t.church;
  var net = gross - sv - taxAll;
  var r = {
    g1: g1, g2: g2, gross: gross, sv: sv, svParts: { kv: sv1.kv + sv2.kv, pv: sv1.pv + sv2.pv, rv: sv1.rv + sv2.rv, av: sv1.av + sv2.av },
    tax: t.tax, soli: t.soli, church: t.church, net: net, married: married, refundNext: refund,
    support: support + minijob, housing: house.m * 12, housingKind: house.kind, loanYear: (house.loanMonth || 0) * 12,
    living: living, kids: kids, kindergeld: kg
  };
  r.save = net + r.support + kg - r.housing - living - kids;
  return r;
};
