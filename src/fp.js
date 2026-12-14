/* Content fingerprint: a short code computed from everything in GAME, LIFE and MONEY (text, numbers and
   the condition functions). The game footer, the admin page and the build all show it, so a
   matching code means they come from the same content. */
var CONTENT_FP = (function () {
  function ser(v) {
    if (typeof v === "function") return "f:" + String(v);
    if (Array.isArray(v)) return "[" + v.map(ser).join(",") + "]";
    if (v && typeof v === "object") return "{" + Object.keys(v).sort().map(function (k) { return JSON.stringify(k) + ":" + ser(v[k]); }).join(",") + "}";
    return JSON.stringify(v);
  }
  var s = ser(typeof GAME !== "undefined" ? GAME : null) + "|" + ser(typeof LIFE !== "undefined" ? LIFE : null) + "|" + ser(typeof MONEY !== "undefined" ? MONEY : null) + "|" + ser(typeof DE_MONEY !== "undefined" ? DE_MONEY : null);
  var h = 0x811c9dc5;
  for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  var A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", out = "";
  for (var j = 0; j < 6; j++) { out += A[h % A.length]; h = Math.floor(h / A.length) + (j * 7919); }
  return out;
})();
