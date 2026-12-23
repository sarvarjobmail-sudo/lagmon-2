/* Cafe staff demo. ?live=1 adds online orders coming from the customer phone. */
(function () {
  "use strict";
  var LIVE = /[?&]live=1/.test(location.search), $ = function (i) { return document.getElementById(i); }, som = LM.som, esc = LM.esc, ic = LM.icon, MIN = 60000;
  var view = "zal", sel = null, fresh = null, asTable = false, pay = null, tid = 1;
  var own = { stop: {}, price: {}, orders: [] };
  function S() { return LIVE ? LM.live.get() : own; }
  function price(id) { return S().price[id] || LM.byId[id].price; }
  function name(id) { return LM.byId[id].name; }
  function ago(m) { return Date.now() - m * MIN; }

  /* ---------- sample day ---------- */
  var tables = []; for (var i = 1; i <= 12; i++) tables.push({ n: i, seats: [4, 4, 2, 6, 4, 8, 2, 4, 6, 4, 4, 10][i - 1], lines: [], open: 0 });
  function T(n) { return tables[n - 1]; }
  function seat(n, m, ls) { var t = T(n); t.open = ago(m); t.lines = ls.map(function (l) { return { id: l[0], n: l[1], st: l[2] }; }); }
  seat(2, 34, [["lagmon", 2, "served"], ["achichuk", 1, "served"], ["non", 2, "served"], ["choy", 1, "served"]]);
  seat(4, 9, [["qurtoba", 2, "cook"], ["barak", 1, "cook"], ["choy", 2, "served"]]);
  seat(6, 21, [["shashlik", 4, "ready"], ["achichuk", 2, "served"], ["non", 4, "served"]]);
  seat(9, 3, [["qovurma", 3, "new"], ["choy", 1, "new"]]);
  seat(11, 48, [["tovada", 2, "served"], ["lagmon", 2, "served"], ["choy", 2, "served"], ["non", 3, "served"]]);
  var tickets = [
    { id: tid++, t: 9, ts: ago(3), st: "new", lines: [{ id: "qovurma", n: 3 }, { id: "choy", n: 1 }] },
    { id: tid++, t: 4, ts: ago(9), st: "cook", lines: [{ id: "qurtoba", n: 2 }, { id: "barak", n: 1 }] },
    { id: tid++, t: 6, ts: ago(14), st: "ready", lines: [{ id: "shashlik", n: 4 }] }
  ];
  var sales = [], seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
  // before noon there is little to show, so the sample is a finished day
  var NOW = new Date().getHours(), HR = NOW < 12 || NOW > 22 ? 22 : NOW, upto = HR - 1, BUSY = [4, 7, 13, 14, 9, 6, 5, 8, 13, 15, 11, 7, 4];
  for (var h = 10; h <= upto; h++) for (var c = 0; c < BUSY[h - 10]; c++) {
    var ls = [{ id: ["lagmon", "lagmon", "lagmon", "qovurma", "qurtoba", "shashlik", "barak", "tovada"][Math.floor(rnd() * 8)], n: 1 + Math.floor(rnd() * 3) }];
    if (rnd() > .4) ls.push({ id: "non", n: 1 + Math.floor(rnd() * 3) }); if (rnd() > .35) ls.push({ id: "choy", n: 1 }); if (rnd() > .6) ls.push({ id: "achichuk", n: 1 });
    sale(h, ls.map(function (l) { return { id: l.id, n: l.n, price: LM.byId[l.id].price }; }), rnd() > .45 ? "cash" : "card");
  }
  function sale(hour, lines, way, extra) { sales.push({ h: hour, lines: lines, way: way, sum: lines.reduce(function (a, l) { return a + l.n * l.price; }, 0) + (extra || 0) }); }
  function rev() { return sales.reduce(function (a, s) { return a + s.sum; }, 0); }
  function sum(t) { return t.lines.reduce(function (a, l) { return a + l.n * price(l.id); }, 0); }
  function state(t) { if (!t.open) return "free"; var h = function (s) { return t.lines.some(function (l) { return l.st === s; }); }; return h("ready") ? "ready" : h("draft") ? "draft" : h("new") || h("cook") ? "cook" : t.lines.length ? "eat" : "draft"; }
  var LBL = { free: ["Bo‘sh", ""], draft: ["Yozilmoqda", ""], cook: ["Oshxonada", "fire"], ready: ["Taom tayyor", "bell"], eat: ["Stolda", ""] };

  /* ---------- drawing ---------- */
  function draw() {
    var a = document.activeElement, k = a && a.dataset ? a.dataset.k : null, sc = document.querySelector(".sc"), st = sc ? sc.scrollTop : 0, ms = $("main").scrollTop, fl = document.querySelector(".floor"), fs = fl ? fl.scrollTop : 0;
    var on = S().orders, nw = on.filter(function (o) { return o.status === "new"; }), kn = tickets.filter(function (t) { return t.st === "new"; }).length;
    var N = [["zal", "Zal", "armchair", 0], ["osh", "Oshxona", "cooking-pot", kn]]; if (LIVE) N.push(["onl", "Onlayn", "device-mobile", nw.length]); N.push(["mnu", "Menyu", "list-checks", 0], ["his", "Hisobot", "chart-bar", 0]);
    $("nav").innerHTML = N.map(function (n) { return '<button type="button" data-k="nav-' + n[0] + '" data-go="' + n[0] + '"' + (view === n[0] ? ' aria-current="page"' : "") + ">" + ic(n[2]) + n[1] + (n[3] ? "<i>" + n[3] + "</i>" : "") + "</button>"; }).join("");
    $("rev").textContent = som(rev()) + " so‘m";
    var news = nw.length && view !== "onl" ? '<div class="news" role="status">' + ic("device-mobile") + "<div><b>Yangi onlayn buyurtma " + nw[0].no + "</b><span>" + nw[0].items.map(function (l) { return l.n + " x " + name(l.id); }).join(", ") + ", " + som(nw[0].total) + ' so‘m</span></div><button class="b" type="button" data-k="acc" data-acc="' + nw[0].id + '">Qabul qilish</button></div>' : "";
    $("main").innerHTML = view === "zal" ? hall(news) : news + { osh: kitchen, onl: online, mnu: menu, his: report }[view]();
    sc = document.querySelector(".sc"); if (sc) sc.scrollTop = st; $("main").scrollTop = ms; fl = document.querySelector(".floor"); if (fl) fl.scrollTop = fs;
    if (k) { var e = document.querySelector('[data-k="' + k + '"]'); if (e) e.focus({ preventScroll: true }); }
    fresh = null; tick();
  }
  function clock(ts) { return '<span class="clk num" data-ts="' + ts + '">' + ic("clock") + "<span></span></span>"; }
  function tick() { document.querySelectorAll("[data-ts]").forEach(function (e) { var s = Math.max(0, Math.floor((Date.now() - e.dataset.ts) / 1000)), m = Math.floor(s / 60); e.lastElementChild.textContent = m + ":" + ("0" + s % 60).slice(-2); e.classList.toggle("late", m >= 12); }); }
  setInterval(tick, 1000);

  function hall(news) {
    var busy = tables.filter(function (t) { return t.open; }).length;
    return '<div class="hall"><div class="floor">' + news + "<h1>Zal</h1><p class=\"cap\">" + busy + " ta stol band, " + (12 - busy) + ' tasi bo‘sh</p><div class="tables">' + tables.map(function (t) {
      var s = state(t), im = []; t.lines.forEach(function (l) { for (var i = 0; i < l.n && im.length < 6; i++) im.push('<img src="' + LM.img(l.id, 1) + '" alt=""' + (fresh === t.n + l.id && i === l.n - 1 ? ' class="new"' : "") + ">"); });
      return '<button type="button" class="tb ' + (s === "free" ? "free" : "") + '" data-k="t' + t.n + '" data-t="' + t.n + '" aria-pressed="' + (sel === t.n) + '" aria-label="' + t.n + " stol, " + LBL[s][0] + '"><span class="desk"><b>' + t.n + '</b><span class="p">' + im.join("") + '</span></span><span class="in"><span class="tag ' + s + '">' + (LBL[s][1] ? ic(LBL[s][1]) : "") + LBL[s][0] + '</span><span class="num">' + (s === "free" ? t.seats + " kishi" : som(sum(t))) + "</span></span></button>";
    }).join("") + '</div></div><aside class="panel' + (sel ? " on" : "") + '" aria-label="Tanlangan stol">' + (sel ? panel(T(sel)) : '<div class="void"><img src="' + LM.img("lagmon") + '" alt=""><h2>Stolni tanlang</h2><p class="cap">Bo‘sh stolni bosing, taom qo‘shing va oshxonaga yuboring.</p></div>') + "</aside></div>";
  }
  var LS = { draft: "", new: "Oshxonada navbatda", cook: "Pishmoqda", ready: "Tayyor, olib boring", served: "Stolda" };
  function panel(t) {
    var dr = t.lines.filter(function (l) { return l.st === "draft"; }), s = state(t);
    return '<div class="ph"><button class="back" type="button" data-k="back" data-back aria-label="Zalga qaytish">' + ic("arrow-left") + "</button><h2>" + t.n + " stol</h2>" + (t.open ? clock(t.open) : '<span class="cap">' + t.seats + " kishilik</span>") + '</div><div class="sc">' +
      t.lines.map(function (l, i) { return '<div class="ln"><div><b>' + name(l.id) + "</b>" + (LS[l.st] ? "<small>" + LS[l.st] + "</small>" : "") + "</div>" + (l.st === "draft" ? '<div class="stp"><button type="button" data-k="m' + i + '" data-li="' + i + '" data-d="-1" aria-label="Kamaytirish">' + ic("minus", "s") + '</button><span class="num">' + l.n + '</span><button type="button" data-k="p' + i + '" data-li="' + i + '" data-d="1" aria-label="Ko‘paytirish">' + ic("plus", "s") + "</button></div>" : '<span class="num">' + l.n + " ta</span>") + '<span class="num">' + som(l.n * price(l.id)) + "</span></div>"; }).join("") +
      '<div class="pickd">' + LM.MENU.map(function (m) { var o = S().stop[m.id]; return '<button type="button" data-k="a' + m.id + '" data-add="' + m.id + '"' + (o ? " disabled" : "") + '><img src="' + LM.img(m.id, 1) + '" alt=""><span>' + m.name + '</span><span class="num">' + (o ? "Tugadi" : som(price(m.id))) + "</span></button>"; }).join("") + '</div></div><div class="ft"><div class="tot"><span>Jami</span><span class="num">' + som(sum(t)) + " so‘m</span></div>" +
      (s === "ready" ? '<button class="b blk w" type="button" data-k="srv" data-serve>Stolga berildi</button>' : "") +
      (dr.length ? '<button class="b red w" type="button" data-k="snd" data-send>' + ic("cooking-pot", "s") + "Oshxonaga yuborish</button>" : '<button class="b ' + (s === "eat" ? "red" : "") + ' w" type="button" data-k="pay" data-pay' + (t.lines.length ? "" : " disabled") + ">" + ic("receipt", "s") + "Hisobni yopish</button>") + "</div>";
  }
  var seen = {};
  function ticket(t) {
    var act = t.st === "new" ? ["Boshlash", "red"] : t.st === "cook" ? ["Tayyor", "blk"] : [t.o ? "Kuryerga berildi" : "Stolga berildi", ""], o = t.o && S().orders.filter(function (x) { return x.id === t.o; })[0]; if (o && o.how === "self" && t.st === "ready") act[0] = "Mijoz olib ketdi";
    var key = t.id + t.st, cls = seen[key] ? " still" : ""; seen[key] = 1;
    return '<article class="tk' + cls + '"><header><b>' + (t.o ? "Onlayn " + t.no : t.t + " stol") + "</b>" + clock(t.ts) + "</header><ul>" + t.lines.map(function (l) { return "<li><span class=\"num\">" + l.n + "</span><span>" + name(l.id) + "</span>" + (l.note ? "<small>" + esc(l.note) + "</small>" : "") + "</li>"; }).join("") + '</ul><button class="b ' + act[1] + ' w" type="button" data-k="k' + t.id + '" data-tk="' + t.id + '">' + act[0] + "</button></article>";
  }
  function col(title, arr, empty) { return '<section class="col"><h2>' + title + '<span class="num">' + arr.length + "</span></h2>" + (arr.join("") || '<p class="none">' + empty + "</p>") + "</section>"; }
  function kitchen() {
    var by = function (s) { return tickets.filter(function (t) { return t.st === s; }).map(ticket); };
    return "<h1>Oshxona</h1><p class=\"cap\">12 daqiqadan oshgan buyurtma vaqti qizil bo‘ladi</p><div class=\"cols\">" + col("Yangi", by("new"), "Yangi buyurtma yo‘q") + col("Pishmoqda", by("cook"), "Olovda hech narsa yo‘q") + col("Tayyor", by("ready"), "Olib ketiladigan taom yo‘q") + "</div>";
  }
  function online() {
    var os = S().orders, card = function (o) {
      var b = o.status === "new" ? '<button class="b red w" type="button" data-k="o' + o.id + '" data-acc="' + o.id + '">Qabul qilish</button>' : o.status === "ready" ? '<button class="b blk w" type="button" data-k="o' + o.id + '" data-way="' + o.id + '">' + (o.how === "self" ? "Mijoz olib ketdi" : "Kuryerga berildi") + "</button>" : o.status === "way" ? '<button class="b blk w" type="button" data-k="o' + o.id + '" data-done="' + o.id + '">Yetkazildi, to‘landi</button>' : "";
      return '<article class="tk still"><header><b>Buyurtma ' + o.no + "</b>" + (o.status === "done" ? '<span class="tag ready">' + ic("check") + "Yopildi</span>" : clock(o.ts)) + "</header><ul>" + o.items.map(function (l) { return '<li><span class="num">' + l.n + "</span><span>" + name(l.id) + "</span>" + (l.note ? "<small>" + esc(l.note) + "</small>" : "") + "</li>"; }).join("") + '</ul><p class="meta">' + esc(o.addr) + "<br>" + esc(o.tel) + "<br><b class=\"num\">" + som(o.total) + " so‘m, " + (o.pay === "cash" ? "naqd" : "karta") + "</b></p>" + b + "</article>";
    }, f = function (l) { return os.filter(function (o) { return l.indexOf(o.status) > -1; }).slice().reverse().map(card); };
    return "<h1>Onlayn buyurtmalar</h1><p class=\"cap\">Mijoz telefondan yuborgan buyurtma shu yerga tushadi</p><div class=\"cols\">" + col("Yangi", f(["new"]), "Telefondan buyurtma bering, shu yerda chiqadi") + col("Tayyorlanmoqda", f(["cook", "ready"]), "Hozircha bo‘sh") + col("Yo‘lda va yopilgan", f(["way", "done"]), "Hozircha bo‘sh") + "</div>";
  }
  function menu() {
    return "<h1>Menyu</h1><p class=\"cap\">" + (LIVE ? "Narx yoki “tugadi” belgisi mijoz telefonida darhol o‘zgaradi" : "Taom tugasa o‘chirib qo‘ying, ofitsiant uni tanlay olmaydi") + '</p><div class="mn">' + LM.MENU.map(function (m) {
      var o = !!S().stop[m.id]; return '<div class="mi' + (o ? " off" : "") + '"><img src="' + LM.img(m.id, 1) + '" width="72" height="72" alt=""><div><div class="n"><b>' + m.name + '</b><button class="sw" type="button" role="switch" data-k="s' + m.id + '" data-stop="' + m.id + '" aria-checked="' + !o + '" aria-label="' + m.name + '">' + (o ? "Tugadi" : "Bor") + '</button></div><div class="stp"><button type="button" data-k="d' + m.id + '" data-pr="' + m.id + '" data-d="-1000" aria-label="' + m.name + ', arzonroq">' + ic("minus", "s") + '</button><span class="num">' + som(price(m.id)) + '</span><button type="button" data-k="u' + m.id + '" data-pr="' + m.id + '" data-d="1000" aria-label="' + m.name + ', qimmatroq">' + ic("plus", "s") + "</button></div></div></div>";
    }).join("") + "</div>";
  }
  function report() {
    var total = rev(), n = sales.length, by = {}, d = {}, cash = 0, a = 10, b = 22; sales.forEach(function (s) { by[s.h] = (by[s.h] || 0) + s.sum; if (s.way === "cash") cash += s.sum; s.lines.forEach(function (l) { var x = d[l.id] = d[l.id] || { n: 0, s: 0 }; x.n += l.n; x.s += l.n * l.price; }); });
    var hs = []; for (var h = a; h <= b; h++) hs.push(h); var mx = Math.max.apply(0, hs.map(function (h) { return by[h] || 0; })), stp = mx > 1000000 ? 500000 : 200000, top = Math.ceil(mx / stp) * stp || stp;
    var sm = innerWidth <= 820, W = sm ? Math.max(280, innerWidth - 64) : 640, H = 240, L = sm ? 32 : 44, B = 24, cw = (W - L) / hs.length, bw = Math.min(24, cw - 8), y = function (v) { return 16 + (H - 16 - B) * (1 - v / top); };
    var grid = ""; for (var g = 0; g <= top; g += stp) grid += '<line x1="' + L + '" x2="' + W + '" y1="' + y(g) + '" y2="' + y(g) + '" stroke="' + (g ? "#e6e4df" : "#8b847b") + '"/><text x="' + (L - 8) + '" y="' + (y(g) + 4) + '" text-anchor="end">' + (g ? (g / 1000000).toFixed(1).replace(".", ",") : "0") + "</text>";
    var bars = hs.map(function (h, i) { var v = by[h] || 0, x = L + cw * i + (cw - bw) / 2, t = y(v), z = y(0), r = Math.min(4, z - t); return '<g tabindex="0" role="img" aria-label="Soat ' + h + ": " + som(v) + ' so‘m" data-tip="Soat ' + h + ":00, " + som(v) + ' so‘m" data-x="' + (x + bw / 2) / W + '" data-y="' + t / H + '">' + (v ? '<path class="bar" d="M' + x + " " + z + "V" + (t + r) + "Q" + x + " " + t + " " + (x + r) + " " + t + "H" + (x + bw - r) + "Q" + (x + bw) + " " + t + " " + (x + bw) + " " + (t + r) + "V" + z + 'Z"/>' : "") + '<rect class="hit" x="' + (L + cw * i) + '" y="0" width="' + cw + '" height="' + H + '"/><text x="' + (x + bw / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + (sm && (h - a) % 2 ? "" : h) + "</text>" + (v === mx ? '<text class="v" x="' + (x + bw / 2) + '" y="' + (t - 6) + '" text-anchor="middle">' + (v / 1000000).toFixed(2).replace(".", ",") + "</text>" : "") + "</g>"; }).join("");
    var best = Object.keys(d).sort(function (p, q) { return d[q].s - d[p].s; }).slice(0, 5);
    return '<h1>Bugungi hisobot</h1><div class="kp"><div><span>Tushum</span><b class="num">' + som(total) + ' so‘m</b></div><div><span>Yopilgan cheklar</span><b class="num">' + n + '</b></div><div><span>O‘rtacha chek</span><b class="num">' + som(Math.round(total / n / 100) * 100) + '</b></div></div><div class="two"><section class="box"><div class="hd"><h2>Soatlar bo‘yicha, mln so‘m</h2><button class="b" type="button" data-k="tbl" data-tbl>' + (asTable ? "Grafik" : "Jadval") + "</button></div>" +
      (asTable ? "<table><tr><th>Soat</th><th>Tushum, so‘m</th></tr>" + hs.map(function (h) { return '<tr><td class="num">' + h + ':00</td><td class="num">' + som(by[h] || 0) + "</td></tr>"; }).join("") + "</table>" : '<div class="plot"><svg viewBox="0 0 ' + W + " " + H + '">' + grid + bars + '</svg><div class="tip num" id="tip"></div></div>') + '</section><section class="box"><div class="hd"><h2>Eng ko‘p tushum bergan</h2></div><div class="best">' + best.map(function (i) { return '<div><img src="' + LM.img(i, 1) + '" width="48" height="48" alt=""><span><b>' + name(i) + '</b><small class="num">' + d[i].n + ' ta sotildi</small></span><span class="num">' + som(d[i].s) + "</span></div>"; }).join("") + '</div><p class="cap num" style="margin-top:16px">Naqd ' + som(cash) + ", karta " + som(total - cash) + "</p></section></div>";
  }

  /* ---------- payment ---------- */
  function payUI() {
    var t = T(pay.t), s = sum(t), notes = [Math.ceil(s / 50000) * 50000, Math.ceil(s / 100000) * 100000, Math.ceil(s / 200000) * 200000].filter(function (v, i, a) { return a.indexOf(v) === i; });
    $("dPay").innerHTML = "<h2>" + t.n + ' stol hisobi</h2><div class="big num">' + som(s) + '</div><p class="cap">so‘m</p><div class="split"><span>Necha kishiga bo‘lamiz?</span><div class="stp"><button type="button" data-p="-1" aria-label="Kamaytirish">' + ic("minus", "s") + '</button><span class="num">' + pay.by + '</span><button type="button" data-p="1" aria-label="Ko‘paytirish">' + ic("plus", "s") + "</button></div></div>" + (pay.by > 1 ? '<p class="num" style="font-weight:600">Har biriga ' + som(Math.ceil(s / pay.by / 100) * 100) + " so‘m</p>" : "") +
      '<div class="ways"><button class="b" type="button" data-w="cash" aria-pressed="' + (pay.way === "cash") + '">' + ic("money") + 'Naqd</button><button class="b" type="button" data-w="card" aria-pressed="' + (pay.way === "card") + '">' + ic("credit-card") + "Karta</button></div>" +
      (pay.way === "cash" ? '<div class="chg"><span class="cap">Mijoz berdi</span><div class="cs">' + notes.map(function (v) { return '<button class="b num" type="button" data-c="' + v + '" aria-pressed="' + (pay.got === v) + '">' + som(v) + "</button>"; }).join("") + "</div>" + (pay.got ? '<p class="num" style="margin-top:12px;font-size:20px;line-height:28px;font-weight:600">Qaytim ' + som(pay.got - s) + " so‘m</p>" : "") + "</div>" : "") +
      '<button class="b red w" type="button" data-ok style="margin-top:16px">To‘landi, chek chiqarish</button><button class="b w" type="button" data-no style="margin-top:8px">Bekor qilish</button>';
  }
  $("dPay").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) { if (e.target === this) this.close(); return; } var q = b.dataset;
    if (q.p) pay.by = Math.max(1, Math.min(20, pay.by + +q.p)); else if (q.w) { pay.way = q.w; } else if (q.c) pay.got = +q.c; else if ("no" in q) return this.close(); else if ("ok" in q) { this.close(); return closeBill(); }
    var sel2 = q.p ? '[data-p="' + q.p + '"]' : q.w ? '[data-w="' + q.w + '"]' : '[data-c="' + q.c + '"]'; payUI(); var f = this.querySelector(sel2); if (f) f.focus();
  });
  function closeBill() {
    var t = T(pay.t), ls = t.lines.map(function (l) { return { id: l.id, n: l.n, price: price(l.id) }; }), s = sum(t), nw = new Date();
    sale(HR, ls, pay.way); t.lines = []; t.open = 0; tickets = tickets.filter(function (k) { return k.t !== t.n; }); sel = null; draw();
    $("dRec").innerHTML = '<div class="slot"></div><div class="clip"><div class="paper"><img src="../assets/img/logo.webp" width="72" height="72" alt=""><p class="c">Lag‘mon 2<br>+998 99 116 80 50</p><hr><div class="l"><span>' + t.n + ' stol</span><span class="num">' + ("0" + nw.getHours()).slice(-2) + ":" + ("0" + nw.getMinutes()).slice(-2) + "</span></div><hr>" + ls.map(function (l) { return '<div class="l"><span>' + l.n + " x " + name(l.id) + '</span><span class="num">' + som(l.n * l.price) + "</span></div>"; }).join("") + '<hr><div class="l t"><span>Jami</span><span class="num">' + som(s) + '</span></div><div class="l"><span>To‘lov</span><span>' + (pay.way === "cash" ? "Naqd" : "Karta") + '</span></div><p class="c" style="margin-top:12px">Namuna chek. Yana keling!</p></div></div><button class="b blk w" type="button">Yopish</button>';
    $("dRec").querySelector("button").onclick = function () { $("dRec").close(); }; $("dRec").showModal();
  }

  /* ---------- actions ---------- */
  function setOrder(id, f) { if (LIVE) LM.live.change(function (s) { s.orders.forEach(function (o) { if (o.id === id) f(o); }); }); }
  function mark(t, from, to) { t.lines.forEach(function (l) { if (from.indexOf(l.st) > -1) l.st = to; }); }
  function deliver(k) {
    tickets = tickets.filter(function (x) { return x !== k; });
    if (k.o) handOver(k.o); else mark(T(k.t), ["ready"], "served");
  }
  function handOver(id) { var self; S().orders.forEach(function (o) { if (o.id === id) self = o.how === "self"; }); tickets = tickets.filter(function (x) { return x.o !== id; }); self ? finish(id) : setOrder(id, function (o) { o.status = "way"; }); }
  function finish(id) { var o = S().orders.filter(function (x) { return x.id === id; })[0]; if (!o || o.status === "done") return; sale(HR, o.items, o.pay, o.fee); setOrder(id, function (x) { x.status = "done"; }); }
  function accept(id) { var o = S().orders.filter(function (x) { return x.id === id; })[0]; if (!o || o.status !== "new") return; tickets.push({ id: tid++, o: id, no: o.no, ts: Date.now(), st: "new", lines: o.items }); setOrder(id, function (x) { x.status = "cook"; }); view = "osh"; }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".app button"); if (!b) return; var q = b.dataset, t = sel && T(sel);
    if (q.go) { view = q.go; sel = null; $("main").scrollTop = 0; }
    else if (q.t) sel = sel === +q.t && innerWidth > 820 ? null : +q.t;
    else if ("back" in q) sel = null;
    else if (q.add) { if (!t.open) t.open = Date.now(); var l = t.lines.filter(function (x) { return x.id === q.add && x.st === "draft"; })[0]; if (l) l.n++; else t.lines.push({ id: q.add, n: 1, st: "draft" }); fresh = t.n + q.add; }
    else if (q.li) { var x = t.lines[+q.li]; x.n += +q.d; if (x.n < 1) t.lines.splice(+q.li, 1); if (!t.lines.length) t.open = 0; }
    else if ("send" in q) { var dr = t.lines.filter(function (y) { return y.st === "draft"; }); tickets.push({ id: tid++, t: t.n, ts: Date.now(), st: "new", lines: dr.map(function (y) { return { id: y.id, n: y.n }; }) }); mark(t, ["draft"], "new"); LM.toast(t.n + " stol buyurtmasi oshxonada"); if (innerWidth <= 820) sel = null; }
    else if ("serve" in q) { tickets.filter(function (y) { return y.t === t.n && y.st === "ready"; }).forEach(deliver); mark(t, ["ready"], "served"); }
    else if ("pay" in q) { pay = { t: t.n, by: 1, way: "cash", got: 0 }; payUI(); $("dPay").showModal(); return; }
    else if (q.tk) {
      var k = tickets.filter(function (y) { return y.id === +q.tk; })[0]; if (!k) return;
      if (k.st === "new") { k.st = "cook"; if (k.t) sync(k, "new", "cook"); } else if (k.st === "cook") { k.st = "ready"; if (k.t) sync(k, "cook", "ready"); else setOrder(k.o, function (o) { o.status = "ready"; }); } else deliver(k);
    }
    else if (q.acc) accept(q.acc); else if (q.way) handOver(q.way); else if (q.done) finish(q.done);
    else if (q.stop) { var v = !S().stop[q.stop]; LIVE ? LM.live.change(function (s) { s.stop[q.stop] = v; }) : own.stop[q.stop] = v; }
    else if (q.pr) { var np = Math.max(1000, price(q.pr) + +q.d); LIVE ? LM.live.change(function (s) { s.price[q.pr] = np; }) : own.price[q.pr] = np; }
    else if ("tbl" in q) asTable = !asTable; else return;
    draw();
  });
  function sync(k, from, to) { var ids = k.lines.map(function (l) { return l.id; }); T(k.t).lines.forEach(function (l) { if (l.st === from && ids.indexOf(l.id) > -1) l.st = to; }); }
  var wide = innerWidth > 820; addEventListener("resize", function () { if (view === "his" || wide !== innerWidth > 820) { wide = innerWidth > 820; draw(); } });
  function tip(e) { var g = e.target.closest && e.target.closest("[data-tip]"), p = $("tip"); if (!p) return; if (!g) return p.classList.remove("on"); p.textContent = g.dataset.tip; p.style.left = Math.min(82, Math.max(18, g.dataset.x * 100)) + "%"; p.style.top = "calc(" + g.dataset.y * 100 + "% - 8px)"; p.classList.add("on"); }
  $("main").addEventListener("pointerover", tip); $("main").addEventListener("focusin", tip); $("main").addEventListener("pointerdown", tip);
  if (LIVE) LM.live.on(function (s) { if (!s.orders.length) tickets = tickets.filter(function (t) { return !t.o; }); draw(); });
  draw();
})();
