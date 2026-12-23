/* Customer ordering demo. ?live=1 links it to the cafe screen; without it the order moves by itself. */
(function () {
  "use strict";
  var LIVE = /[?&]live=1/.test(location.search), $ = function (i) { return document.getElementById(i); }, som = LM.som, esc = LM.esc;
  if (LIVE) document.body.classList.add("in");
  $("big").innerHTML = LM.lettering("Lag‘mon 2", { draw: true });

  var FEE = 10000, cart = [], order = null, timer = 0, how = "home", pay = "cash";
  var HOT = ["Achchiqsiz", "Yengil", "O‘rtacha", "Achchiq", "Juda achchiq"], HOTC = ["#5d8a2c", "#d98a1f", "#df6420", "#d42c1f", "#a01208"];
  var THICK = [["Ingichka", 3], ["O‘rtacha", 6], ["Keng", 11]];
  var EX = [{ id: "beef", name: "Qo‘shimcha go‘sht", price: 15000 }, { id: "egg", name: "Tuxum", price: 5000 }, { id: "herb", name: "Ko‘proq ko‘kat", price: 0 }];

  function st() { return LIVE ? LM.live.get() : { stop: {}, price: {} }; }
  function price(id) { return st().price[id] || LM.byId[id].price; }
  function off(id) { return !!st().stop[id]; }
  function count(id) { return cart.reduce(function (a, l) { return a + (l.id === id ? l.n : 0); }, 0); }
  function sub() { return cart.reduce(function (a, l) { return a + unit(l) * l.n; }, 0); }
  function unit(l) { return price(l.id) + (l.extra || 0); }
  function fee() { return how === "home" ? FEE : 0; }

  /* ---------- dialogs ---------- */
  document.querySelectorAll("[data-close]").forEach(function (b) { b.innerHTML = LM.icon("arrow-left"); b.onclick = function () { b.closest("dialog").close(); }; });

  /* ---------- menu ---------- */
  $("tabs").innerHTML = LM.CATS.map(function (c, i) { return '<a href="#c-' + c.id + '"' + (i ? "" : ' class="on"') + ">" + c.name + "</a>"; }).join("");
  function menu() {
    $("menu").innerHTML = LM.CATS.map(function (c) {
      var it = LM.MENU.filter(function (m) { return m.cat === c.id; }), odd = it.length % 2;
      return '<section class="cat" id="c-' + c.id + '"><h2>' + c.name + '</h2><div class="grid">' + it.map(function (m, i) {
        var n = count(m.id), o = off(m.id), wide = odd && i === 0;
        return '<article class="dish' + (wide ? " wide" : "") + (o ? " off" : "") + '" data-id="' + m.id + '"><button class="open" type="button"' + (o ? " disabled" : "") + '><img src="' + LM.img(m.id) + '" width="900" height="900" loading="lazy" alt=""><b>' + m.name + "</b><small>" + m.desc + '</small></button><div class="buy"><span class="num">' + som(price(m.id)) + "</span>" +
          (o ? '<span class="gone">Tugadi</span>' : n && m.id !== "lagmon" ? '<span class="step"><button type="button" data-d="-1" aria-label="' + m.name + ', kamaytirish">' + LM.icon("minus", "s") + '</button><span class="num">' + n + '</span><button type="button" data-d="1" aria-label="' + m.name + ', ko‘paytirish">' + LM.icon("plus", "s") + "</button></span>" : '<button class="add" type="button" aria-label="' + m.name + ', savatga">' + LM.icon("plus") + "</button>") + "</div></article>";
      }).join("") + "</div></section>";
    }).join("");
    spy();
  }
  var io; function spy() {
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (!e.isIntersecting) return; document.querySelectorAll("#tabs a").forEach(function (a) { var on = a.hash === "#" + e.target.id; a.classList.toggle("on", on); if (on) $("tabs").scrollTo({ left: a.offsetLeft - 60, behavior: LM.calm() ? "auto" : "smooth" }); }); }); }, { rootMargin: "-20% 0px -70% 0px" });
    document.querySelectorAll(".cat").forEach(function (c) { io.observe(c); });
  }
  $("menu").addEventListener("click", function (e) {
    var art = e.target.closest(".dish"); if (!art) return; var id = art.dataset.id, b = e.target.closest("button"); if (!b) return;
    if (b.dataset.d) { bumpLine(id, +b.dataset.d); menu(); refocus(id, b.dataset.d); return; }
    if (b.classList.contains("add")) { if (id === "lagmon") return openBuild(); fly(art.querySelector("img")); put({ id: id, n: 1 }); menu(); refocus(id, "1"); return; }
    id === "lagmon" ? openBuild() : openDish(id);
  });
  function refocus(id, d) { var x = document.querySelector('.dish[data-id="' + id + '"] [data-d="' + d + '"]') || document.querySelector('.dish[data-id="' + id + '"] .add'); if (x) x.focus({ preventScroll: true }); }
  function bumpLine(id, d) { var l = cart.filter(function (c) { return c.id === id; })[0]; if (l) { l.n += d; if (l.n < 1) cart.splice(cart.indexOf(l), 1); } bar(); }
  function put(l) {
    var same = cart.filter(function (c) { return c.id === l.id && (c.note || "") === (l.note || ""); })[0];
    if (same) same.n += l.n; else cart.push(l); bar(true);
  }
  function bar(bump) {
    var n = cart.reduce(function (a, l) { return a + l.n; }, 0), b = $("bar"); b.classList.toggle("on", n > 0); b.inert = !n;
    b.querySelector(".l").innerHTML = LM.icon("shopping-bag") + "Savat, " + n + " ta"; b.querySelector(".r").textContent = som(sub()) + " so‘m";
    if (bump) { b.classList.remove("bump"); b.offsetWidth; b.classList.add("bump"); }
  }
  function fly(im) {
    if (LM.calm() || !im.animate) return; var a = im.getBoundingClientRect(), s = Math.min(a.width, 150), f = document.createElement("img"); f.src = im.src; f.className = "fly"; f.alt = "";
    var x = a.left + a.width / 2 - s / 2, y = a.top + a.height / 2 - s / 2, app = document.querySelector(".app").getBoundingClientRect(); f.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + x + "px;top:" + y + "px"; document.body.appendChild(f);
    f.animate([{ transform: "none", opacity: 1 }, { transform: "translate(" + (app.left + 60 - x - s / 2) + "px," + (innerHeight - 50 - y - s / 2) + "px) scale(.16) rotate(200deg)", opacity: .9 }], { duration: 650, easing: "cubic-bezier(.22,1,.36,1)" }).onfinish = function () { f.remove(); };
  }

  /* ---------- single dish ---------- */
  var dd = null;
  function openDish(id) { var m = LM.byId[id]; dd = id; $("ddName").textContent = m.name; $("ddImg").src = LM.img(id); $("ddImg").alt = m.name; $("ddDesc").textContent = m.desc + "."; $("ddAdd").querySelector(".num").textContent = som(price(id)) + " so‘m"; $("dDish").showModal(); }
  $("ddAdd").onclick = function () { if (off(dd)) { $("dDish").close(); return LM.toast("Bu taom hozir tugadi"); } put({ id: dd, n: 1 }); $("dDish").close(); menu(); };

  /* ---------- build your own lagman ---------- */
  var B = { hot: 1, thick: 1, ex: {} };
  $("hot").innerHTML = HOT.map(function (h, i) { return '<button type="button" aria-label="' + h + '" style="--c:' + HOTC[i] + '">' + LM.icon(i ? "pepper" : "leaf") + "</button>"; }).join("");
  $("thick").innerHTML = THICK.map(function (t) { return '<button type="button"><svg class="w" viewBox="0 -2 72 24" aria-hidden="true"><path d="M8 10C18 2 26 2 36 10S54 18 64 10" fill="none" stroke="#a8661d" stroke-width="' + (t[1] + 2) + '" stroke-linecap="round"/><path d="M8 10C18 2 26 2 36 10S54 18 64 10" fill="none" stroke="#f3c566" stroke-width="' + t[1] + '" stroke-linecap="round"/></svg>' + t[0] + "</button>"; }).join("");
  $("extras").innerHTML = EX.map(function (x) { return '<button type="button" data-x="' + x.id + '"><img src="../assets/img/top-' + x.id + '.webp" alt=""><span>' + x.name + '</span><span class="num">' + (x.price ? "+" + som(x.price) : "bepul") + "</span>" + LM.icon("check") + "</button>"; }).join("");
  function extra() { return EX.reduce(function (a, x) { return a + (B.ex[x.id] ? x.price : 0); }, 0); }
  function drawB() {
    $("hotName").textContent = HOT[B.hot];
    Array.prototype.forEach.call($("hot").children, function (b, i) { b.setAttribute("aria-pressed", i === B.hot); b.classList.toggle("lit", B.hot === 0 ? i === 0 : i > 0 && i <= B.hot); });
    Array.prototype.forEach.call($("thick").children, function (b, i) { b.setAttribute("aria-pressed", i === B.thick); });
    document.querySelectorAll("#extras button").forEach(function (b) { b.setAttribute("aria-pressed", !!B.ex[b.dataset.x]); });
    $("heat").style.opacity = [0, .06, .2, .36, .5][B.hot]; $("glow").style.opacity = [0, 0, .1, .26, .46][B.hot];
    $("g-chili").classList.toggle("on", B.hot >= 3); $("g-beef").classList.toggle("on", !!B.ex.beef); $("g-egg").classList.toggle("on", !!B.ex.egg); $("g-herb").classList.toggle("on", !!B.ex.herb);
    $("addBuilt").querySelector(".num").textContent = som(price("lagmon") + extra()) + " so‘m";
  }
  $("hot").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; B.hot = Array.prototype.indexOf.call(this.children, b); kick(B.hot * 3); drawB(); };
  $("thick").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; B.thick = Array.prototype.indexOf.call(this.children, b); kick(6); drawB(); };
  $("extras").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; B.ex[b.dataset.x] = !B.ex[b.dataset.x]; kick(5); drawB(); };
  var ang = 0, vel = 0, hold = null, spinOn = false;
  function kick(v) { if (!LM.calm()) vel += v * .12; }
  function spin() { if (!spinOn) return; if (!hold) { ang += vel + (LM.calm() ? 0 : .035); vel *= .955; } $("spin").style.transform = "rotate(" + ang.toFixed(2) + "deg)"; requestAnimationFrame(spin); }
  function deg(e) { var r = $("stage").getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; }
  $("stage").addEventListener("pointerdown", function (e) { hold = { a: deg(e) }; vel = 0; try { this.setPointerCapture(e.pointerId); } catch (x) {} });
  $("stage").addEventListener("pointermove", function (e) { if (!hold) return; var d = deg(e) - hold.a; if (d > 180) d -= 360; if (d < -180) d += 360; ang += d; vel = d * .6; hold.a = deg(e); });
  ["pointerup", "pointercancel"].forEach(function (n) { $("stage").addEventListener(n, function () { hold = null; }); });
  $("stage").addEventListener("dragstart", function (e) { e.preventDefault(); });
  function openBuild() { if (off("lagmon")) return LM.toast("Lag‘mon hozir tugadi"); drawB(); $("dBuild").showModal(); $("dBuild").scrollTop = 0; spinOn = true; spin(); }
  $("dBuild").addEventListener("close", function () { spinOn = false; });
  $("build").onclick = openBuild;
  $("addBuilt").onclick = function () {
    var ex = EX.filter(function (x) { return B.ex[x.id]; }).map(function (x) { return x.name.toLowerCase(); });
    put({ id: "lagmon", n: 1, extra: extra(), note: [HOT[B.hot], THICK[B.thick][0].toLowerCase() + " xamir"].concat(ex).join(", ") });
    $("dBuild").close(); menu(); LM.toast("Lag‘moningiz savatda");
  };

  /* ---------- cart ---------- */
  function seg(el, items, cur) { el.innerHTML = items.map(function (i) { return '<button type="button" data-v="' + i[0] + '" aria-pressed="' + (i[0] === cur) + '">' + LM.icon(i[2], "s") + i[1] + "</button>"; }).join(""); }
  function drawCart() {
    $("lines").innerHTML = cart.map(function (l, i) { var m = LM.byId[l.id]; return '<div class="line"><img src="' + LM.img(l.id, 1) + '" width="72" height="72" alt=""><div><b>' + m.name + "</b>" + (l.note ? "<small>" + esc(l.note) + "</small>" : "") + '<small class="num">' + som(unit(l) * l.n) + ' so‘m</small></div><span class="step"><button type="button" data-i="' + i + '" data-d="-1" aria-label="Kamaytirish">' + LM.icon(l.n > 1 ? "minus" : "trash", "s") + '</button><span class="num">' + l.n + '</span><button type="button" data-i="' + i + '" data-d="1" aria-label="Ko‘paytirish">' + LM.icon("plus", "s") + "</button></span></div>"; }).join("");
    seg($("how"), [["home", "Yetkazib berish", "motorcycle"], ["self", "Olib ketish", "storefront"]], how); seg($("pay"), [["cash", "Naqd", "money"], ["card", "Karta", "credit-card"]], pay);
    $("fAddr").style.display = how === "home" ? "" : "none";
    $("sum").innerHTML = '<div class="m"><span>Taomlar</span><span>' + som(sub()) + "</span></div>" + (fee() ? '<div class="m"><span>Yetkazish (namuna)</span><span>' + som(fee()) + "</span></div>" : "") + '<div class="t"><span>Jami</span><span>' + som(sub() + fee()) + " so‘m</span></div>";
    $("send").querySelector(".num").textContent = som(sub() + fee()) + " so‘m";
  }
  $("toCart").onclick = function () { drawCart(); $("dCart").showModal(); };
  $("lines").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var i = +b.dataset.i; cart[i].n += +b.dataset.d; if (cart[i].n < 1) cart.splice(i, 1); bar(); menu(); if (!cart.length) return $("dCart").close(); drawCart(); };
  $("how").onclick = function (e) { var b = e.target.closest("button"); if (b) { how = b.dataset.v; drawCart(); } };
  $("pay").onclick = function (e) { var b = e.target.closest("button"); if (b) { pay = b.dataset.v; drawCart(); } };
  var tel = $("tel");
  function digits() { return tel.value.replace(/\D/g, "").replace(/^998/, "").slice(0, 9); }
  tel.addEventListener("input", function () { var d = digits(); tel.value = "+998 " + [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" "); if (d.length === 9) $("fTel").classList.remove("bad"); });
  $("addr").addEventListener("input", function () { if (this.value.trim()) $("fAddr").classList.remove("bad"); });
  if (LIVE) { $("addr").value = "Puskay, maktab yonidagi uy"; tel.value = "+998 90 123 45 67"; }
  $("form").addEventListener("submit", function (e) {
    e.preventDefault(); var a = how === "home" && !$("addr").value.trim(), t = digits().length !== 9;
    $("fAddr").classList.toggle("bad", a); $("fTel").classList.toggle("bad", t); $("addr").setAttribute("aria-invalid", a); tel.setAttribute("aria-invalid", t);
    if (a) return $("addr").focus(); if (t) return tel.focus();
    var gone = cart.filter(function (l) { return off(l.id); })[0]; if (gone) return LM.toast(LM.byId[gone.id].name + " tugadi, savatdan olib tashlang");
    place();
  });

  /* ---------- order on its way ---------- */
  var FLOW = ["new", "cook", "ready", "way", "done"], AT = { new: .05, cook: .27, ready: .46, way: .78, done: 1 };
  var TXT = {
    new: ["Buyurtma yuborildi", "Kafe uni hozir ko‘rib chiqadi."], cook: ["Oshpaz ish boshladi", "Xamir cho‘zilmoqda, taom olovda."],
    ready: ["Taom tayyor", "Kuryer uni olib ketmoqda."], way: ["Kuryer yo‘lda", "Eshik oldida kutib oling."], done: ["Yoqimli ishtaha", "Buyurtma yetkazildi."]
  };
  function place() {
    var o = { ts: Date.now(), items: cart.map(function (l) { return { id: l.id, n: l.n, price: unit(l), note: l.note || "" }; }), fee: fee(), total: sub() + fee(), how: how, addr: how === "home" ? $("addr").value.trim() : "Olib ketadi", tel: tel.value, pay: pay, status: "new" };
    if (LIVE) LM.live.change(function (s) { s.no += 1; o.no = s.no; o.id = "o" + s.no; s.orders.push(o); }); else { o.no = 42; o.id = "o42"; }
    order = o; cart = []; bar(); menu(); $("dCart").close(); road(); follow(); $("dRoad").showModal(); $("dRoad").scrollTop = 0;
    if (!LIVE) { clearInterval(timer); timer = setInterval(function () { var i = FLOW.indexOf(order.status) + 1; if (i >= FLOW.length) return clearInterval(timer); order.status = FLOW[i]; follow(); }, 4500); }
  }
  var P = "M34 158C70 40 118 34 146 104S214 214 252 122S326 26 366 84", pos = 0, len = 0;
  function road() {
    var lay = [[21, "#2b241a"], [18, "#3b3226"], [9.5, "#2b241a"], [8, "#000"], [5.6, "#3b3226"]], lit = [[21, "#a8661d"], [18.5, "#f3c566"], [9.8, "#a8661d"], [8, "#1a0a02"], [5.8, "#fbdc98"]];
    $("road").innerHTML = '<svg viewBox="0 0 400 200" role="img" aria-label="Kafedan uygacha yo‘l"><g fill="none" stroke-linecap="round">' + lay.map(function (l) { return '<path d="' + P + '" stroke="' + l[1] + '" stroke-width="' + l[0] + '"/>'; }).join("") + '<g id="lit">' + lit.map(function (l) { return '<path d="' + P + '" stroke="' + l[1] + '" stroke-width="' + l[0] + '"/>'; }).join("") + '</g></g><g id="rider"><circle r="25" fill="#d42c1f"/><svg x="-15" y="-15" width="30" height="30" fill="#fff"><use id="rIcon" href="' + LM.ROOT + 'icons.svg#cooking-pot"/></svg></g><g fill="#fff8ec"><svg x="4" y="172" width="26" height="26"><use href="' + LM.ROOT + 'icons.svg#storefront"/></svg><svg x="370" y="116" width="26" height="26"><use href="' + LM.ROOT + 'icons.svg#house"/></svg></g></svg>';
    var p = $("lit").children; len = p[0].getTotalLength(); pos = 0; Array.prototype.forEach.call(p, function (q) { q.style.strokeDasharray = len + " " + len * 2; }); setPos(0.01);
  }
  function setPos(f) { pos = f; var p = $("lit").children, q = p[0].getPointAtLength(len * f); Array.prototype.forEach.call(p, function (e) { e.style.strokeDashoffset = len * (1 - f); }); $("rider").setAttribute("transform", "translate(" + q.x.toFixed(1) + " " + q.y.toFixed(1) + ")"); }
  var mv = 0; function goTo(f) {
    cancelAnimationFrame(mv); if (LM.calm()) return setPos(f); var a = pos, t0 = performance.now(), T = 1800;
    (function go(t) { var u = Math.min(1, (t - t0) / T); u = u < 0 ? 0 : u; setPos(a + (f - a) * (1 - Math.pow(1 - u, 4))); if (u < 1) mv = requestAnimationFrame(go); })(t0);
  }
  function follow() {
    if (!order) return; var s = order.status, i = FLOW.indexOf(s), self = order.how === "self", tx = TXT[s].slice();
    if (self && s === "ready") tx = ["Taom tayyor", "Kelib olib ketishingiz mumkin."]; if (self && s === "done") tx = ["Yoqimli ishtaha", "Buyurtma topshirildi."];
    $("rNo").textContent = "Buyurtma " + order.no; $("rState").textContent = tx[0]; $("rSub").textContent = tx[1];
    var L = [["new", "Yuborildi", "check"], ["cook", "Tayyorlanmoqda", "cooking-pot"], ["ready", "Tayyor", "fork-knife"], ["way", "Yo‘lda", "motorcycle"], ["done", self ? "Topshirildi" : "Yetkazildi", "house"]].filter(function (x) { return !(self && x[0] === "way"); });
    $("rSteps").innerHTML = L.map(function (x) { var k = FLOW.indexOf(x[0]), c = k < i || s === "done" ? "done" : k === i ? "now" : ""; return '<li class="' + c + '"><span class="o">' + LM.icon(c === "done" ? "check" : x[2], "s") + "</span>" + x[1] + "</li>"; }).join("");
    if ($("rIcon")) $("rIcon").setAttribute("href", LM.ROOT + "icons.svg#" + { new: "receipt", cook: "cooking-pot", ready: "fork-knife", way: "motorcycle", done: "check" }[s]);
    goTo(AT[s]);
    $("track").classList.add("on"); $("track").textContent = L.filter(function (x) { return x[0] === s; }).map(function (x) { return x[1]; })[0] || "Yo‘lda"; $("topsub").textContent = "Buyurtma " + order.no;
    $("tgm").style.display = LIVE ? "none" : "";
    $("msg").innerHTML = "<b>Lag‘mon 2 buyurtmalar</b>Yangi buyurtma " + order.no + "\n\n" + order.items.map(function (l) { return l.n + " x " + LM.byId[l.id].name + (l.note ? " (" + esc(l.note) + ")" : "") + ", " + som(l.price * l.n); }).join("\n") + "\n\nJami: " + som(order.total) + " so‘m, " + (order.pay === "cash" ? "naqd" : "karta") + "\nManzil: " + esc(order.addr) + "\nTelefon: " + esc(order.tel);
  }
  $("track").onclick = function () { $("dRoad").showModal(); };

  /* ---------- live changes from the cafe ---------- */
  if (LIVE) LM.live.on(function (s) {
    if (order) { var o = s.orders.filter(function (x) { return x.id === order.id; })[0]; if (!o && !s.orders.length) { order = null; $("track").classList.remove("on"); $("topsub").textContent = "Namuna menyu va narxlar"; if ($("dRoad").open) $("dRoad").close(); } else if (o && o.status !== order.status) { order = o; follow(); if (!$("dRoad").open) LM.toast(TXT[o.status][0]); } }
    menu(); bar(); if ($("dCart").open) drawCart(); if ($("dBuild").open) drawB();
  });
  menu(); bar();
})();
