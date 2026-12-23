/* Lag'mon 2: menu data, helpers, noodle lettering and the live order link */
(function (w) {
  "use strict";
  var ROOT = (document.currentScript && document.currentScript.src || "").replace(/shared\.js.*$/, "");

  /* ---------- menu ----------
     Only Qurtoba (70 000) comes from the cafe's own page. Every other price is a sample. */
  var CATS = [
    { id: "lagmon", name: "Lag‘monlar" },
    { id: "gosht", name: "Go‘shtli taomlar" },
    { id: "xamir", name: "Xamirli taomlar" },
    { id: "qoshimcha", name: "Salat, non, choy" }
  ];
  var MENU = [
    { id: "lagmon", cat: "lagmon", name: "Lag‘mon", price: 38000, desc: "Qo‘lda cho‘zilgan xamir, mol go‘shti, qizil sho‘rva" },
    { id: "qovurma", cat: "lagmon", name: "Qovurma lag‘mon", price: 42000, desc: "Olovda qovurilgan, ustida tuxum" },
    { id: "qurtoba", cat: "gosht", name: "Qurtoba", price: 70000, real: true, desc: "Yupqa non ustida mol go‘shti, piyoz va ko‘kat" },
    { id: "tovada", cat: "gosht", name: "Tovada go‘sht", price: 85000, desc: "Qizib turgan cho‘yan tovada keladi" },
    { id: "shashlik", cat: "gosht", name: "Qo‘y shashlik", price: 54000, desc: "Uch six, piyoz bilan" },
    { id: "barak", cat: "xamir", name: "Tuxum barak", price: 50000, desc: "Xorazmcha, qatiq bilan" },
    { id: "achichuk", cat: "qoshimcha", name: "Achichuk", price: 16000, desc: "Pomidor, piyoz, achchiq qalampir" },
    { id: "non", cat: "qoshimcha", name: "Tandir non", price: 5000, desc: "Issiq, bir dona" },
    { id: "choy", cat: "qoshimcha", name: "Ko‘k choy", price: 6000, desc: "Bir choynak" }
  ];
  var byId = {}; MENU.forEach(function (m) { byId[m.id] = m; });

  function som(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0"); }
  function img(id, small) { return ROOT + "img/" + id + (small ? "-s" : "") + ".webp"; }
  function icon(n, cls) { return '<svg class="i ' + (cls || "") + '" aria-hidden="true"><use href="' + ROOT + "icons.svg#" + n + '"/></svg>'; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function calm() { return w.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches; }

  var tEl, tT;
  function toast(m) {
    if (!tEl) { tEl = document.createElement("div"); tEl.className = "toast"; tEl.setAttribute("role", "status"); document.body.appendChild(tEl); }
    tEl.textContent = m; requestAnimationFrame(function () { tEl.classList.add("show"); });
    clearTimeout(tT); tT = setTimeout(function () { tEl.classList.remove("show"); }, 3200);
  }

  /* ---------- noodle lettering: each stroke is three strands side by side ---------- */
  var RING = "M100 150A50 50 0 1 0 0 150A50 50 0 1 0 100 150";
  var G = {
    L: { w: 88, s: ["M0 20V160Q0 200 40 200H88"] },
    a: { w: 100, s: [RING, "M100 100V200"] },
    g: { w: 100, s: [RING, "M100 100V232Q100 272 60 272H14"] },
    "‘": { w: 12, s: ["M12 22Q0 34 2 54"], thin: true },
    m: { w: 176, s: ["M0 200V100", "M0 146Q0 100 44 100Q88 100 88 146V200", "M88 146Q88 100 132 100Q176 100 176 146V200"] },
    o: { w: 100, s: [RING] },
    n: { w: 98, s: ["M0 200V100", "M0 148Q0 100 49 100Q98 100 98 148V200"] },
    "0": { w: 104, s: ["M52 20Q104 20 104 72V148Q104 200 52 200Q0 200 0 148V72Q0 20 52 20"] },
    "1": { w: 44, s: ["M0 56L44 20V200"] },
    "2": { w: 112, s: ["M0 68Q0 20 52 20Q104 20 104 68Q104 98 76 126L4 200H112"], red: true },
    "3": { w: 104, s: ["M4 20H98L50 90Q104 90 104 145Q104 200 52 200Q14 200 0 168"] },
    "4": { w: 116, s: ["M80 200V20L0 146H116"] },
    "5": { w: 104, s: ["M98 20H14L6 100Q24 84 52 84Q104 84 104 142Q104 200 50 200Q14 200 0 170"] },
    "6": { w: 104, s: ["M84 20Q0 62 0 144Q0 200 52 200Q104 200 104 147Q104 94 52 94Q14 94 2 130"] },
    "7": { w: 108, s: ["M0 20H108L38 200"] },
    "8": { w: 104, s: ["M52 104Q8 104 8 62Q8 20 52 20Q96 20 96 62Q96 104 52 104Q0 104 0 152Q0 200 52 200Q104 200 104 152Q104 104 52 104"] },
    "9": { w: 104, s: ["M20 200Q104 158 104 76Q104 20 52 20Q0 20 0 73Q0 126 52 126Q90 126 102 90"] }
  };
  var GOLD = [[60, "#000"], [49, "#a8661d"], [45, "#f3c566"], [23.5, "#a8661d"], [20, "#1a0a02"], [14.5, "#a8661d"], [11, "#fbdc98"]];
  var RED = [[60, "#000"], [49, "#6d0f0a"], [45, "#de3324"], [23.5, "#6d0f0a"], [20, "#1a0202"], [14.5, "#6d0f0a"], [11, "#ff6a52"]];
  function lettering(text, o) {
    o = o || {}; var x = 0, out = "", t = o.delay || 0;
    for (var k = 0; k < text.length; k++) {
      var c = text[k]; if (c === " ") { x += 34; continue; }
      var g = G[c]; if (!g) continue;
      out += '<g transform="translate(' + x + ' 0)">';
      g.s.forEach(function (d) {
        var L = g.red && !o.gold ? RED : GOLD, dur = d.length > 40 ? .5 : .35;
        L.forEach(function (l) { out += '<path pathLength="1" d="' + d + '" stroke="' + l[1] + '" stroke-width="' + (g.thin ? l[0] * .62 : l[0]).toFixed(1) + '" style="--w:' + t.toFixed(2) + "s;--d:" + dur + 's"/>'; });
        t += o.draw ? .045 : 0;
      });
      out += "</g>"; x += g.w + (g.thin ? 46 : (text[k + 1] === "‘" ? 38 : 56));
    }
    var W = x - 56, low = /g/.test(text) ? 300 : 228;
    return '<svg class="nl' + (o.draw && !calm() ? " draw" : "") + '" viewBox="-26 -8 ' + (W + 52) + " " + (low + 8) + '" role="img" aria-label="' + esc(text) + '">' + out + "</svg>";
  }

  /* ---------- live link between the customer phone and the cafe screen ---------- */
  var KEY = "lagmon2.live", chan = null, mem = null, subs = [];
  try { chan = new BroadcastChannel(KEY); } catch (e) {}
  function fresh() { return { rev: 0, no: 41, stop: {}, price: {}, orders: [] }; }
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY)); if (v && v.orders) return v; } catch (e) {} return mem || fresh(); }
  function emit(s) { subs.forEach(function (f) { f(s); }); }
  function write(s) {
    s.rev = Date.now() + Math.random(); mem = s;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    if (chan) chan.postMessage(s);
    emit(s);
  }
  function take(s) { if (!s || !s.orders || (mem && mem.rev === s.rev)) return; mem = s; emit(s); }
  if (chan) chan.onmessage = function (e) { take(e.data); };
  w.addEventListener("storage", function (e) { if (e.key === KEY && e.newValue) { try { take(JSON.parse(e.newValue)); } catch (x) {} } });
  var live = {
    get: read,
    change: function (f) { var s = read(); f(s); write(s); return s; },
    on: function (f) { subs.push(f); },
    reset: function () { write(fresh()); }
  };

  // the name must never stay hidden: if a slow phone stalls the drawing, show it finished
  setTimeout(function () { document.querySelectorAll(".nl.draw").forEach(function (n) { n.classList.remove("draw"); }); }, 1900);

  w.LM = { ROOT: ROOT, CATS: CATS, MENU: MENU, byId: byId, som: som, img: img, icon: icon, esc: esc, toast: toast, lettering: lettering, live: live, calm: calm,
    PHONE: "+998991168050", PHONE_TXT: "+998 99 116 80 50", TG: "https://t.me/Lagmon_2", IG: "https://www.instagram.com/lagmon_2/" };
})(window);
