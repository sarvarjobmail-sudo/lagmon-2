/* Table menu opened from the QR code: /menyu/?stol=5 */
(function () {
  "use strict";
  var $ = function (i) { return document.getElementById(i); }, som = LM.som, KEY = "lagmon2.til";
  var n = parseInt(new URLSearchParams(location.search).get("stol"), 10), stol = n > 0 && n < 100 ? n : 0;

  /* Uzbek names and prices live in shared.js; the other two languages are here. */
  var UI = {
    uz: { short: "UZ", full: "O‘zbekcha", table: "stol", turn: "Stolni aylantiring", prev: "Oldingi taom", next: "Keyingi taom", wheel: "Taomlar", cur: "so‘m", ig: "Rasmga oling va bizni belgilang", note: "Namuna menyu. Narxlar va rasmlar haqiqiysiga almashtiriladi." },
    ru: { short: "RU", full: "Русский", table: "Стол", turn: "Покрутите стол", prev: "Предыдущее блюдо", next: "Следующее блюдо", wheel: "Блюда", cur: "сум", ig: "Сделайте фото и отметьте нас", note: "Образец меню. Цены и фото будут заменены на настоящие." },
    en: { short: "EN", full: "English", table: "Table", turn: "Turn the table", prev: "Previous dish", next: "Next dish", wheel: "Dishes", cur: "soum", ig: "Take a photo and tag us", note: "Sample menu. Prices and photos will be replaced with real ones." }
  };
  var CAT = {
    ru: { lagmon: "Лагманы", gosht: "Мясные блюда", xamir: "Блюда из теста", qoshimcha: "Салат, хлеб, чай" },
    en: { lagmon: "Lagman noodles", gosht: "Meat", xamir: "Dumplings", qoshimcha: "Salad, bread, tea" }
  };
  var T = {
    ru: {
      lagmon: ["Лагман", "Тянутая вручную лапша, говядина, красный бульон"], qovurma: ["Жареный лагман", "Обжарен на огне, сверху яйцо"],
      qurtoba: ["Куртоба", "Говядина, лук и зелень на тонкой лепёшке"], tovada: ["Мясо на сковороде", "Подаётся на раскалённой чугунной сковороде"],
      shashlik: ["Шашлык из баранины", "Три шампура, с луком"], barak: ["Тухум барак", "Хорезмские вареники с яйцом, подаются с катыком"],
      achichuk: ["Ачичук", "Помидоры, лук, острый перец"], non: ["Лепёшка из тандыра", "Горячая, одна штука"], choy: ["Зелёный чай", "Один чайник"]
    },
    en: {
      lagmon: ["Lagman", "Hand pulled noodles, beef, red broth"], qovurma: ["Fried lagman", "Fried over open fire, egg on top"],
      qurtoba: ["Qurtoba", "Beef, onion and herbs on thin flatbread"], tovada: ["Meat in a hot pan", "Served sizzling in cast iron"],
      shashlik: ["Lamb skewers", "Three skewers, with onion"], barak: ["Tuxum barak", "Egg dumplings from Khorezm, with yogurt"],
      achichuk: ["Achichuk", "Tomato, onion, hot chili"], non: ["Tandoor bread", "Hot, one piece"], choy: ["Green tea", "One pot"]
    }
  };
  var lang = "uz"; try { var saved = localStorage.getItem(KEY); if (UI[saved]) lang = saved; } catch (e) {}
  function name(m) { return lang === "uz" ? m.name : T[lang][m.id][0]; }
  function desc(m) { return lang === "uz" ? m.desc : T[lang][m.id][1]; }
  function cat(c) { return lang === "uz" ? c.name : CAT[lang][c.id]; }

  var wheel = $("wheel"), M = LM.MENU, now = 0, figs = [];
  wheel.innerHTML = M.map(function (m, i) { return '<figure data-i="' + i + '"><img src="' + LM.img(m.id, i ? 1 : 0) + '" width="900" height="900" alt=""></figure>'; }).join("");
  figs = [].slice.call(wheel.children);
  /* plates start as small pictures; the sharp one loads only when it is next in line, so slow phones are not flooded */
  var sharp = { 0: 1 };
  function load(i) { if (!M[i] || sharp[i]) return; sharp[i] = 1; var p = new Image(); p.onload = function () { figs[i].firstChild.src = p.src; }; p.src = LM.img(M[i].id); }
  function near() { load(now); load(now + 1); load(now - 1); }
  if (figs[0].firstChild.complete) setTimeout(near, 0); else figs[0].firstChild.onload = near;
  $("prev").innerHTML = LM.icon("arrow-left"); $("next").innerHTML = LM.icon("arrow-right");

  /* ---------- words ---------- */
  function words() {
    var u = UI[lang], open = [].map.call(document.querySelectorAll("#cats details[open]"), function (d) { return d.dataset.id; }); document.documentElement.lang = lang;
    $("langs").innerHTML = Object.keys(UI).map(function (k) { return '<button type="button" lang="' + k + '" data-l="' + k + '" aria-pressed="' + (k === lang) + '" aria-label="' + UI[k].full + '">' + UI[k].short + "</button>"; }).join("");
    if (stol) { var tb = $("table"), sp = tb.querySelector("span"); sp.textContent = u.table; if (lang === "uz") tb.appendChild(sp); else tb.insertBefore(sp, tb.firstChild); }
    $("hint").innerHTML = LM.icon("hand-grabbing", "s") + u.turn;
    $("prev").setAttribute("aria-label", u.prev); $("next").setAttribute("aria-label", u.next); wheel.setAttribute("aria-label", u.wheel);
    figs.forEach(function (f, i) { f.firstChild.alt = name(M[i]); });
    $("ig").innerHTML = LM.icon("instagram-logo") + u.ig; $("note").textContent = u.note;
    $("tabs").innerHTML = LM.CATS.map(function (c, i) { return '<a href="#c-' + c.id + '"' + (i ? "" : ' class="on"') + ">" + cat(c) + "</a>"; }).join("");
    $("cats").innerHTML = LM.CATS.map(function (c) {
      return '<section class="cat" id="c-' + c.id + '"><h2>' + cat(c) + "</h2>" + M.filter(function (m) { return m.cat === c.id; }).map(function (m) {
        return '<details data-id="' + m.id + '"><summary><img src="' + LM.img(m.id, 1) + '" width="64" height="64" alt="" loading="lazy"><b>' + name(m) + '</b><span class="num">' + som(m.price) + '</span></summary><div class="big"><img data-src="' + LM.img(m.id) + '" width="900" height="900" alt="' + LM.esc(name(m)) + '"><p>' + desc(m) + "</p></div></details>";
      }).join("") + "</section>";
    }).join("");
    open.forEach(function (id) { document.querySelector('#cats [data-id="' + id + '"]').open = true; });
    say(); spy();
  }
  function say(move) {
    var m = M[now], s = $("say");
    s.innerHTML = "<h1>" + name(m) + '</h1><div class="num">' + som(m.price) + " " + UI[lang].cur + "</div><p>" + desc(m) + "</p>";
    if (move) { s.classList.remove("in"); s.offsetWidth; s.classList.add("in"); }
    $("prev").disabled = now === 0; $("next").disabled = now === M.length - 1;
  }

  /* ---------- the turning table: plain sideways scroll, plates roll with it ---------- */
  var W = 1, still = LM.calm();
  function roll() {
    var x = wheel.scrollLeft / W, i = Math.max(0, Math.min(M.length - 1, Math.round(x)));
    if (!still) figs.forEach(function (f, k) {
      var d = Math.max(-1.6, Math.min(1.6, k - x)), a = Math.abs(d);
      f.firstChild.style.transform = "translate3d(" + (-d * 6).toFixed(1) + "%," + (a * a * 14).toFixed(1) + "%,0) rotate(" + (d * 48).toFixed(1) + "deg) scale(" + (1 - a * .26).toFixed(3) + ")";
      f.firstChild.style.opacity = (1 - Math.min(1, a) * .45).toFixed(2);
    });
    if (i !== now) { now = i; say(true); near(); }
  }
  function size() { W = figs[0].getBoundingClientRect().width || 1; wheel.scrollLeft = now * W; roll(); }
  /* goal remembers where the arrows are heading, so quick taps add up and an interrupted turn still lands */
  var goal = null, land = 0;
  function go(i) {
    goal = Math.max(0, Math.min(M.length - 1, i)); wheel.scrollTo({ left: goal * W, behavior: still ? "auto" : "smooth" });
    clearTimeout(land); land = setTimeout(function () { if (goal !== null && Math.abs(wheel.scrollLeft - goal * W) > 2) wheel.scrollTo({ left: goal * W, behavior: "auto" }); goal = null; }, 900);
  }
  function step(d) { go((goal === null ? now : goal) + d); }
  function free() { goal = null; clearTimeout(land); }
  wheel.addEventListener("touchstart", free, { passive: true }); wheel.addEventListener("wheel", free, { passive: true });
  var tick = 0; wheel.addEventListener("scroll", function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; roll(); }); if (wheel.scrollLeft > 24) $("hint").classList.add("off"); }, { passive: true });
  $("prev").onclick = function () { step(-1); }; $("next").onclick = function () { step(1); };
  wheel.addEventListener("keydown", function (e) { var d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  /* mouse can drag it too; touch uses the phone's own scrolling */
  var g = null;
  wheel.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse" || e.button) return; free(); g = { x: e.clientX, l: wheel.scrollLeft, i: now }; wheel.classList.add("drag"); wheel.setPointerCapture(e.pointerId); });
  wheel.addEventListener("pointermove", function (e) { if (g) wheel.scrollLeft = g.l - (e.clientX - g.x); });
  ["pointerup", "pointercancel"].forEach(function (t) { wheel.addEventListener(t, function (e) {
    if (!g) return; var dx = e.clientX - g.x, to = Math.abs(dx) < 6 ? g.i + (e.clientX > wheel.getBoundingClientRect().right - wheel.clientWidth * .16 ? 1 : e.clientX < wheel.getBoundingClientRect().left + wheel.clientWidth * .16 ? -1 : 0) : Math.abs(dx) > 48 && now === g.i ? g.i - Math.sign(dx) : now;
    g = null; go(to); setTimeout(function () { wheel.classList.remove("drag"); }, still ? 0 : 420);
  }); });

  /* ---------- list ---------- */
  document.addEventListener("toggle", function (e) { var d = e.target; if (d.tagName !== "DETAILS" || !d.open) return; var im = d.querySelector("img[data-src]"); if (im) { im.src = im.dataset.src; im.removeAttribute("data-src"); } }, true);
  $("langs").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; lang = b.dataset.l; try { localStorage.setItem(KEY, lang); } catch (x) {} words(); document.querySelector('[data-l="' + lang + '"]').focus({ preventScroll: true }); });
  /* the lit tab follows the section on screen; the end of the page counts as the last section.
     A tapped tab stays lit until the guest scrolls by hand. */
  var eye = null, end = null, held = false;
  $("tabs").addEventListener("click", function (e) { var a = e.target.closest("a"); if (a) { held = true; lit(a.hash.slice(1)); } });
  ["pointerdown", "wheel", "keydown"].forEach(function (t) { addEventListener(t, function () { held = false; }, { capture: true, passive: true }); });
  function lit(id) { document.querySelectorAll(".tabs a").forEach(function (a) { var on = a.hash === "#" + id; if (on && !a.classList.contains("on")) $("tabs").scrollTo({ left: a.offsetLeft - 16, behavior: still ? "auto" : "smooth" }); a.classList.toggle("on", on); }); }
  function spy() {
    if (eye) { eye.disconnect(); end.disconnect(); } if (!("IntersectionObserver" in window)) return;
    var cs = [].slice.call(document.querySelectorAll(".cat")), seen = {}, bottom = false;
    function pick() { if (held) return; var on = bottom && scrollY > 40 ? cs[cs.length - 1] : cs.filter(function (c) { return seen[c.id]; })[0]; if (on) lit(on.id); }
    eye = new IntersectionObserver(function (es) { es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; }); pick(); }, { rootMargin: "-80px 0px -70% 0px" });
    end = new IntersectionObserver(function (es) { bottom = es[0].isIntersecting; pick(); });
    cs.forEach(function (c) { eye.observe(c); }); end.observe($("note"));
  }

  $("table").innerHTML = stol ? LM.lettering(String(stol), { draw: true, gold: true }) + "<span></span>" : LM.lettering("Lag‘mon 2", { draw: true });
  $("table").classList.toggle("none", !stol);
  words(); size(); addEventListener("resize", size);
})();
