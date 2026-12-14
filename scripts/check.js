// Build check: the admin page must show every life choice, life auto event and ending,
// and every ending must have a condition text. Prints the content fingerprint.
const fs = require("fs"), vm = require("vm"), path = require("path");
const root = path.join(__dirname, "..");
const ctx = {}; vm.createContext(ctx);
for (const f of ["data.js", "life.js", "de-money-2026.js", "money.js", "fp.js"]) vm.runInContext(fs.readFileSync(path.join(root, "src", f), "utf8"), ctx);
vm.runInContext("this.G = GAME; this.L = LIFE; this.FP = CONTENT_FP;", ctx);
const admin = fs.readFileSync(path.join(root, "admin", "index.html"), "utf8");
const grab = (name) => { const m = admin.match(new RegExp("const " + name + " = (\\{[\\s\\S]*?\\});\\n")); return m ? vm.runInNewContext("(" + m[1] + ")") : {}; };
const lanes = vm.runInNewContext("(" + admin.match(/const LANES = (\[[\s\S]*?\n\]);/)[1] + ")");
const inCh = new Set(lanes.flatMap(l => l.ch)), inAu = new Set(lanes.flatMap(l => l.au));
const YEND = grab("YEND"), LEND = grab("LEND"), C = grab("C");
const errs = [];
ctx.L.choices.forEach(c => { if (!inCh.has(c.id)) errs.push("life choice not in admin lanes: " + c.id); if (!C[c.id]) errs.push("life choice has no condition text (C): " + c.id); });
ctx.L.autos.forEach(a => { if (!inAu.has(a.id)) errs.push("life auto event not in admin lanes: " + a.id); });
[...inCh].forEach(id => { if (!ctx.L.choices.some(c => c.id === id)) errs.push("admin lane lists unknown choice: " + id); });
[...inAu].forEach(id => { if (!ctx.L.autos.some(a => a.id === id)) errs.push("admin lane lists unknown auto: " + id); });
ctx.G.endings.forEach(e => { if (!YEND[e.id]) errs.push("year ending has no condition text: " + e.id); });
ctx.L.endings.forEach(e => { if (!LEND[e.id]) errs.push("life ending has no condition text: " + e.id); });
if (errs.length) { console.error("Admin page is out of sync:\n  " + errs.join("\n  ")); process.exit(1); }
console.log("Admin check OK. Content fingerprint " + ctx.FP);
fs.writeFileSync(path.join(root, "dist", "CONTENT-FP.txt"), ctx.FP + "\n");
