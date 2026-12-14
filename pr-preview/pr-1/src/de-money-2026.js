/* de-money-2026: German income tax and employee social insurance for 2026, as plain functions.
   No game logic here, so other Allo projects can reuse it (browser script or Node require).
   Sources: § 32a EStG (2026 tariff), Sozialversicherungs-Rechengrößenverordnung 2026,
   BMG average Zusatzbeitrag 2026 (2.9 %), Soli Freigrenze 2026, Kindergeld 2026.
   Simplified: no Kinderfreibetrag check, no Saxony care-insurance split, no private health insurance. */
var DE_MONEY = (function () {
  var P = {
    year: 2026,
    grundfreibetrag: 12348,
    sv: { kv: 7.3, kvZusatz: 1.45, pv: 1.8, pvChildless: 0.6, rv: 9.3, av: 1.3, bbgKv: 69750, bbgRv: 101400 },
    wkPausch: 1230,
    saPausch: 36,
    soliFree: 20350,
    churchRate: { default: 0.09, BY: 0.08, BW: 0.08 },
    kindergeld: 259,
    minijob: 603
  };
  /* Income tax for one zu versteuerndes Einkommen (§ 32a EStG 2026). */
  function est(x) {
    x = Math.floor(x);
    if (x <= P.grundfreibetrag) return 0;
    var t;
    if (x <= 17799) { var y = (x - P.grundfreibetrag) / 10000; t = (914.51 * y + 1400) * y; }
    else if (x <= 69878) { var z = (x - 17799) / 10000; t = (173.10 * z + 2397) * z + 1034.87; }
    else if (x <= 277825) t = 0.42 * x - 11135.63;
    else t = 0.45 * x - 19470.38;
    return Math.floor(t);
  }
  /* Splitting for married couples filing jointly. */
  function estJoint(x) { return 2 * est(x / 2); }
  function soli(tax, joint) {
    var free = P.soliFree * (joint ? 2 : 1);
    if (tax <= free) return 0;
    return Math.round(Math.min(0.055 * tax, 0.119 * (tax - free)));
  }
  /* Employee share of social insurance for a yearly gross. o.werkstudent: pension only. o.childless: 23+ without children. */
  function social(gross, o) {
    o = o || {};
    var R = P.sv;
    if (!gross) return { kv: 0, pv: 0, rv: 0, av: 0, sum: 0 };
    if (o.werkstudent) { var rv0 = Math.round(gross * R.rv / 100); return { kv: 0, pv: 0, rv: rv0, av: 0, sum: rv0 }; }
    var k = Math.min(gross, R.bbgKv), r = Math.min(gross, R.bbgRv);
    var kv = Math.round(k * (R.kv + R.kvZusatz) / 100);
    var pv = Math.round(k * (R.pv + (o.childless ? R.pvChildless : 0)) / 100);
    var rv = Math.round(r * R.rv / 100), av = Math.round(r * R.av / 100);
    return { kv: kv, pv: pv, rv: rv, av: av, sum: kv + pv + rv + av };
  }
  /* Taxable income from gross: work costs (at least the Pauschale), Sonderausgaben, deductible insurance. */
  function zve(gross, sv, workCosts) {
    if (!gross) return 0;
    var wk = Math.max(P.wkPausch, workCosts || 0);
    return Math.max(0, gross - wk - P.saPausch - (sv.rv + Math.round(sv.kv * 0.96) + sv.pv));
  }
  /* Tax for one or two earners. zves = [a, b]; married = joint filing. state = "BY"/"BW" for 8 % church tax. */
  function tax(zves, married, church, state) {
    var a = zves[0] || 0, b = zves[1] || 0, t, s;
    if (married) { t = estJoint(a + b); s = soli(t, true); }
    else { var ta = est(a), tb = est(b); t = ta + tb; s = soli(ta) + soli(tb); }
    var rate = P.churchRate[state] || P.churchRate.default;
    return { tax: t, soli: s, church: church ? Math.round(t * rate) : 0, total: t + s + (church ? Math.round(t * rate) : 0) };
  }
  /* Net pay for one earner, all lines. */
  function net(gross, o) {
    o = o || {};
    var sv = social(gross, o), z = zve(gross, sv, o.workCosts), t = tax([z, 0], false, o.church, o.state);
    return { gross: gross, sv: sv, zve: z, tax: t, net: gross - sv.sum - t.total };
  }
  return { P: P, est: est, estJoint: estJoint, soli: soli, social: social, zve: zve, tax: tax, net: net };
})();
if (typeof module !== "undefined" && module.exports) module.exports = DE_MONEY;
