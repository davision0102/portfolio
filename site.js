// Entrée du titre + révélation des images au scroll. Sans JS, tout reste visible.
(function () {
  var root = document.documentElement;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Photos de la page À propos : elles partent empilées au centre, puis se déploient.
  var stage = document.querySelector(".fan-free");
  if (stage) {
    var box = stage.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    stage.querySelectorAll(".ph").forEach(function (p) {
      var r = p.getBoundingClientRect();
      p.style.setProperty("--dx", Math.round(cx - (r.left + r.width / 2)) + "px");
      p.style.setProperty("--dy", Math.round(cy - (r.top + r.height / 2)) + "px");
    });
    stage.classList.add("fan-armed");
  }

  // Le titre de l'accueil, une fois par visite (ou en rechargeant) : la deuxième ligne se tape en entier, puis le curseur trace le cadre de « Figma ». « Bonjour », le texte, les pastilles et la vidéo n'arrivent qu'une fois le titre fini.
  (function () {
    var sel = document.querySelector(".home .hero-title .sel"), mark = document.querySelector(".home .hero-title mark");
    if (!sel || !mark || !sel.animate || !document.fonts) return;
    var nav = performance.getEntriesByType("navigation")[0];
    try { if (sessionStorage.getItem("intro") && !(nav && nav.type === "reload")) return; sessionStorage.setItem("intro", "1"); } catch (e) {}
    root.classList.add("intro");
    var wait = new Promise(function (ok) { setTimeout(ok, 500); });
    Promise.race([document.fonts.ready, wait]).then(play);

    function play() {
      var drag = "cubic-bezier(0.77, 0, 0.175, 1)", out = "cubic-bezier(0.23, 1, 0.32, 1)";
      var cur = sel.querySelector(".mp-cursor"), svg = cur.querySelector("svg"), em = parseFloat(getComputedStyle(sel).fontSize), w = svg.getBoundingClientRect().width / 24;
      // positions de la pointe du curseur, mesurées depuis sa place finale
      var tx = cur.offsetLeft + 4 * w, ty = cur.offsetTop + 2.5 * w;
      var at = function (x, y) { return "translate(" + (x - tx).toFixed(1) + "px," + (y - ty).toFixed(1) + "px)"; };
      var x0 = -.1 * em, y0 = .1 * em, x1 = sel.offsetWidth + .1 * em, y1 = sel.offsetHeight - .04 * em;

      // 1. toute la deuxième ligne se tape
      var line = mark.parentNode, before = line.innerHTML, letters = [];
      [].slice.call(line.childNodes).forEach(function (node) {
        var box = node === mark ? mark : document.createDocumentFragment(), text = node.textContent;
        if (node === mark) mark.textContent = "";
        text.split("").forEach(function (c) { var l = document.createElement("span"); l.textContent = c; letters.push(l); box.appendChild(l); });
        if (node !== mark) node.replaceWith(box);
      });
      root.classList.add("intro-on"); root.classList.remove("intro");
      var caret = document.createElement("span"), base = line.getBoundingClientRect(); caret.className = "caret"; caret.setAttribute("aria-hidden", "true");
      caret.style.top = (letters[0].getBoundingClientRect().top - base.top + .2 * em).toFixed(1) + "px";
      var stops = [0].concat(letters.map(function (l) { return l.getBoundingClientRect().right - base.left; }));
      line.appendChild(caret);
      var beat = [46, 38, 52, 40, 56, 42, 36, 50], t1 = 480, t = t1, times = [0];
      letters.forEach(function (l, i) {
        t += i ? beat[i % beat.length] : 0; times.push(t);
        l.animate([{ opacity: 0 }, { opacity: 0 }], { delay: t, duration: 1, fill: "backwards" });
      });
      var fin = t + 350;
      caret.animate(times.map(function (k, i) { return { offset: k / fin, transform: "translateX(" + stops[i].toFixed(1) + "px)", easing: "step-end" }; }).concat({ offset: 1, transform: "translateX(" + stops[stops.length - 1].toFixed(1) + "px)" }), { duration: fin, fill: "both" });
      caret.animate([{ opacity: 0, easing: "step-end" }, { opacity: 1, offset: (t1 - 250) / fin, easing: "step-end" }, { opacity: 0, offset: 1 }], { duration: fin, fill: "both" });
      mark.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { pseudoElement: "::before", delay: t + 60, duration: 340, easing: out, fill: "backwards" });

      // 2. le curseur trace le cadre de « Figma »
      var t0 = t + 80, T = 820, done = t0 + T;
      setTimeout(function () { root.classList.add("intro-cur"); }, t0); // la ligne laisse dépasser le curseur, une fois montée
      cur.animate([
        { offset: 0, opacity: 0, transform: at(x0 - 36, y0 + 44), easing: out },
        { offset: .2, opacity: 1, transform: at(x0, y0) },
        { offset: .25, opacity: 1, transform: at(x0, y0), easing: drag },
        { offset: .68, opacity: 1, transform: at(x1, y1) },
        { offset: .73, opacity: 1, transform: at(x1, y1), easing: drag },
        { offset: 1, opacity: 1, transform: "none" }
      ], { delay: t0, duration: T, fill: "backwards" });
      sel.animate([{ "--p": 0 }, { "--p": 1 }], { delay: t0 + .25 * T, duration: .43 * T, easing: drag, fill: "backwards" });
      var show = { delay: t0 + .25 * T, duration: 500, fill: "backwards" }, keep = [{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1 }];
      sel.animate(keep, Object.assign({ pseudoElement: "::before" }, show));
      sel.querySelectorAll("i").forEach(function (i) { i.animate(keep, show); });

      // 3. le reste de la page
      var hero = mark.closest(".hero"), come = function (el, wait) {
        if (el) el.animate([{ opacity: 0, translate: "0 10px" }, { opacity: 1, translate: "0 0" }], { delay: done + wait, duration: 420, easing: out, fill: "backwards" });
      };
      come(hero.querySelector(".hello"), 0);
      come(hero.querySelector(".hero-sub"), 260);
      var beside = matchMedia("(min-width: 1240px)").matches; // la carte vient après les pastilles à droite du titre, avant elles sinon
      hero.querySelectorAll(".chips .chip").forEach(function (el, i) { come(el, (beside ? 400 : 560) + i * 35); });
      come(hero.querySelector(".film-open"), beside ? 760 : 400);
      setTimeout(function () { line.innerHTML = before; root.classList.remove("intro-on", "intro-cur"); }, done + 50);
    }
  })();

  var go = function () { root.classList.add("ready"); };
  requestAnimationFrame(function () { requestAnimationFrame(go); });
  setTimeout(go, 120); // filet de sécurité si l'onglet est en arrière-plan

  var els = document.querySelectorAll(".clip-reveal");
  if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  els.forEach(function (e) { io.observe(e); });
})();

// Bouton « Copier mon email » (fonctionne aussi sans animations).
(function () {
  var en = document.documentElement.lang === "en";
  document.querySelectorAll(".copy-mail").forEach(function (btn) {
    var label = btn.querySelector(".copy-label"), status = document.querySelector(".copy-status"), mail = btn.dataset.mail, t, orig = label.textContent;
    btn.addEventListener("click", function () {
      var done = function (ok) {
        label.textContent = ok ? (en ? "Email copied ✓" : "Email copié ✓") : orig;
        if (status) status.textContent = ok ? mail + (en ? " copied." : " a été copié.") : (en ? "Couldn\u2019t copy. Email me at " : "Copie impossible : écris-moi à ") + mail;
        clearTimeout(t); t = setTimeout(function () { label.textContent = orig; if (status) status.textContent = ""; }, 2500);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(mail).then(function () { done(true); }, function () { window.location.href = "mailto:" + mail; });
      else { window.location.href = "mailto:" + mail; }
    });
  });
})();

// Bouton clair / sombre : mémorise le choix, sinon suit le réglage de l'appareil.
(function () {
  var root = document.documentElement, btn = document.querySelector(".ft-theme");
  if (!btn) return;
  var meta = document.querySelectorAll('meta[name="theme-color"]');
  var en = root.lang === "en";
  var label = function () {
    var dark = root.getAttribute("data-theme") === "dark";
    btn.setAttribute("aria-label", en ? (dark ? "Switch to light mode" : "Switch to dark mode") : (dark ? "Passer en mode clair" : "Passer en mode sombre"));
    var l = btn.querySelector(".ft-theme-label"); if (l) l.textContent = en ? (dark ? "Light mode" : "Dark mode") : (dark ? "Mode clair" : "Mode sombre");
    meta.forEach(function (m) { m.setAttribute("content", dark ? "#0b0f1a" : "#ffffff"); });
  };
  label();
  btn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    label();
  });
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  var follow = function (e) {
    var saved; try { saved = localStorage.getItem("theme"); } catch (err) {}
    if (saved !== "light" && saved !== "dark") { root.setAttribute("data-theme", e.matches ? "dark" : "light"); label(); }
  };
  if (mq.addEventListener) mq.addEventListener("change", follow);
})();

// Sur ordinateur, la flèche de la souris devient un curseur « Vous », comme dans un fichier Figma partagé.
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var root = document.documentElement;
  var c = document.createElement("div");
  c.className = "you-cursor";
  c.setAttribute("aria-hidden", "true");
  c.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 2.5 20 10l-7 2.2L9.8 19z"/></svg><b>' + (root.lang === "en" ? "You" : "Vous") + "</b>";
  document.body.appendChild(c);
  var x = 0, y = 0, raf = 0;
  var place = function () { raf = 0; c.style.transform = "translate(" + x + "px," + y + "px)"; };
  var show = function (on) { c.classList.toggle("on", on); root.classList.toggle("has-you", on); };
  document.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") { show(false); return; }
    x = e.clientX; y = e.clientY;
    if (!raf) raf = requestAnimationFrame(place);
    c.classList.toggle("link", !!(e.target.closest && e.target.closest("a, button, label, summary, [role=button]")));
    show(true);
  });
  root.addEventListener("mouseleave", function () { show(false); });
  window.addEventListener("blur", function () { show(false); });
})();

/* DiveIn prototype video: plays only when visible, never on its own with reduced motion */
(function () {
  var fig = document.querySelector(".dv-video");
  if (!fig) return;
  var v = fig.querySelector("video"), btn = fig.querySelector(".dv-video-btn");
  var fr = document.documentElement.lang === "fr";
  var userPaused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var visible = false;
  function label() { btn.textContent = v.paused ? (fr ? "Lecture" : "Play") : "Pause"; btn.setAttribute("aria-pressed", v.paused ? "true" : "false"); }
  function sync() { if (visible && !userPaused) { v.play().catch(function () {}); } else { v.pause(); } }
  v.addEventListener("play", label); v.addEventListener("pause", label);
  btn.addEventListener("click", function () { userPaused = !v.paused; if (userPaused) { v.pause(); } else { v.play().catch(function () {}); } });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; sync(); }, { threshold: .4 }).observe(v);
  } else { visible = true; sync(); }
  label();
})();

/* Mollo video: the stage around the video takes the colour of the current scene */
(function () {
  var stage = document.querySelector(".mo-stage"), v = stage && stage.querySelector("video");
  if (!v || !v.requestVideoFrameCallback) return;
  var c = document.createElement("canvas"); c.width = c.height = 1;
  var g = c.getContext("2d", { willReadFrequently: true });
  function paint() {
    g.drawImage(v, 4, 4, 8, 8, 0, 0, 1, 1);
    var p = g.getImageData(0, 0, 1, 1).data;
    stage.style.backgroundColor = "rgb(" + p[0] + "," + p[1] + "," + p[2] + ")";
    v.requestVideoFrameCallback(paint);
  }
  v.requestVideoFrameCallback(paint);
})();

/* Projects wheel: the cards sit side by side on the rim of a large wheel. A sideways gesture turns it (one swipe, one project), the page scroll stays free. On small screens, the same cards are swiped sideways */
(function () {
  var deck = document.querySelector(".deck");
  if (!deck) return;
  var cards = [].slice.call(deck.querySelectorAll(".case-card")), tabs = [].slice.call(deck.querySelectorAll(".deck-nav button"));
  var n = cards.length, angle = 36 * Math.PI / 180, gap = 24, depth = 2000;
  var pos = 0, aim = 0, last = 0, running = false, idle, from = null, push = 0;
  var fits = matchMedia("(min-width: 1025px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)");
  function front() { return ((Math.round(aim) % n) + n) % n; }
  var track = deck.querySelector(".deck-cards");
  function left(c) { return c.offsetLeft + c.offsetWidth / 2 - track.clientWidth / 2; }
  function mark(k) { tabs.forEach(function (t, i) { if (i === k) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); }); }
  function goTo(i, smooth) {
    if (!fits.matches) { track.scrollTo({ left: left(cards[i]), behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "auto" }); return; }
    clearTimeout(idle); from = null;
    var d = ((i - front()) % n + n) % n;
    aim = Math.round(aim) + (d > n / 2 ? d - n : d);
    ask();
  }
  function draw() {
    var radius = (cards[0].offsetWidth + gap) / (2 * Math.sin(angle / 2));
    cards.forEach(function (c, i) {
      var d = ((i - pos) % n + n) % n;
      if (d > n / 2) d -= n;
      var a = d * angle, off = Math.abs(d);
      c.style.transform = off < .0005 ? "none" : "perspective(" + depth + "px) translate3d(" + (Math.sin(a) * radius).toFixed(2) + "px,0," + ((Math.cos(a) - 1) * radius).toFixed(2) + "px) rotateY(" + (d * 36).toFixed(3) + "deg)";
      c.style.visibility = off > 1.6 ? "hidden" : "";
      c.style.zIndex = off < .5 ? 2 : 1;
      c.style.setProperty("--veil", (Math.min(1, off) * .5).toFixed(3));
    });
    mark(front());
  }
  function tick(now) {
    if (!fits.matches) { running = false; return; }
    var to = aim, dt = Math.min(48, now - last || 16);
    last = now;
    pos += (to - pos) * (1 - Math.exp(-dt / 150));
    if (Math.abs(to - pos) < .0008) { pos = to; running = false; }
    draw();
    if (running) requestAnimationFrame(tick);
  }
  function ask() { if (!running) { running = true; last = 0; requestAnimationFrame(tick); } }
  function setup() {
    document.documentElement.classList.toggle("deck-on", fits.matches);
    if (!fits.matches) cards.forEach(function (c) { c.removeAttribute("style"); });
    ask();
  }
  cards.forEach(function (c, i) {
    var a = c.querySelector("a");
    a.addEventListener("click", function (e) { if (fits.matches && i !== front()) { e.preventDefault(); goTo(i, true); } });
    a.addEventListener("focus", function () { if (fits.matches && i !== front() && a.matches(":focus-visible")) goTo(i, true); });
  });
  tabs.forEach(function (t, i) { t.addEventListener("click", function () { goTo(i, true); }); });
  deck.addEventListener("wheel", function (e) {
    if (!fits.matches || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    var force = Math.abs(e.deltaX);
    if (from !== null && Math.abs(aim - from) === 1 && force > 20 && force > push * 1.6) from = aim; // second swipe before the first one has faded
    if (from === null) from = Math.round(aim);
    push = force;
    aim = Math.max(from - 1, Math.min(from + 1, aim + e.deltaX / 360));
    ask();
    clearTimeout(idle); idle = setTimeout(function () {
      var d = aim - from;
      aim = from + (Math.abs(d) > .2 ? Math.sign(d) : 0);
      from = null; ask();
    }, 110);
  }, { passive: false });
  deck.addEventListener("keydown", function (e) {
    if (!fits.matches || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault(); aim = Math.round(aim) + (e.key === "ArrowRight" ? 1 : -1); ask();
  });
  track.addEventListener("scroll", function () {
    if (fits.matches) return;
    var best = 0;
    cards.forEach(function (c, i) { if (Math.abs(left(c) - track.scrollLeft) < Math.abs(left(cards[best]) - track.scrollLeft)) best = i; });
    mark(best);
  }, { passive: true });
  addEventListener("resize", ask);
  fits.addEventListener("change", setup);
  setup();
})();

// Petit mot des fêtes sur l'accueil : une fois par visite (ou en rechargeant la page). Il attend que le visiteur bouge avant de compter ses 3 secondes, et disparaît du site après le 4 janvier 2027.
(function () {
  if (!document.body.classList.contains("home") || document.body.classList.contains("deck-page") || new Date() >= new Date(2027, 0, 5)) return;
  var nav = performance.getEntriesByType("navigation")[0], reload = nav && nav.type === "reload";
  try { if (!reload && sessionStorage.getItem("fetes")) return; } catch (e) {}
  var en = document.documentElement.lang === "en", box = document.createElement("div"), timer;
  box.className = "toast";
  box.setAttribute("role", "status");
  document.body.appendChild(box);
  function close() {
    clearTimeout(timer);
    try { sessionStorage.setItem("fetes", "1"); } catch (e) {}
    box.classList.remove("on");
    setTimeout(function () { box.remove(); }, 300);
  }
  function wait() { clearTimeout(timer); timer = setTimeout(close, 3000); }
  function hold() { clearTimeout(timer); }
  setTimeout(function () {
    box.innerHTML = '<img src="' + document.querySelector(".avatar").src + '" alt="" width="36" height="36"><p>' + (en ? "Wishing you happy holidays." : "Je vous souhaite de belles fêtes.") + '</p><button type="button" aria-label="' + (en ? "Close" : "Fermer") + '"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button>';
    box.querySelector("button").addEventListener("click", close);
    box.addEventListener("mouseenter", hold); box.addEventListener("mouseleave", wait);
    box.addEventListener("focusin", hold); box.addEventListener("focusout", wait);
    box.offsetWidth;
    box.classList.add("on");
    var signs = ["pointermove", "pointerdown", "scroll", "keydown"];
    function here() { signs.forEach(function (n) { removeEventListener(n, here); }); if (!box.matches(":hover")) wait(); }
    signs.forEach(function (n) { addEventListener(n, here, { passive: true }); });
  }, document.documentElement.matches(".intro, .intro-on") ? 3600 : 1200); // après l'animation du titre
})();

// La vidéo « Mon histoire » : elle se charge au clic, et se ferme avec la croix, Échap ou un clic à côté.
(function () {
  var film = document.querySelector(".film"), open = document.querySelector(".film-open");
  if (!film || !open || !film.showModal) return;
  var v = film.querySelector("video"), outside = false;
  // sur un téléphone tenu droit, la version verticale
  var phone = matchMedia("(max-width: 600px) and (orientation: portrait)"), wide = { src: v.getAttribute("src"), poster: v.getAttribute("poster") }, tall = v.dataset.tall;
  function pick() {
    var up = !!tall && phone.matches;
    if (up === film.classList.contains("film-tall")) return;
    film.classList.toggle("film-tall", up);
    v.poster = up ? tall + ".jpg" : wide.poster; v.src = up ? tall + ".mp4" : wide.src;
  }
  open.addEventListener("click", function () {
    pick(); film.showModal(); v.focus({ preventScroll: true });
    if (v.ended) v.currentTime = 0;
    v.play().catch(function () {});
    tease();
  });
  film.querySelector(".film-close").addEventListener("click", function () { film.close(); });
  // au doigt : nos boutons, et toucher la vidéo la met en pause ou la relance
  var bar = film.querySelector(".film-bar");
  if (bar && matchMedia("(pointer: coarse)").matches) {
    var stop = bar.querySelector(".film-pause"), time = bar.querySelector(".film-time"), full = bar.querySelector(".film-full");
    var flip = function () { if (v.paused) v.play().catch(function () {}); else v.pause(); };
    var state = function () { stop.classList.toggle("stopped", v.paused); stop.setAttribute("aria-label", v.paused ? "Lire la vidéo" : "Mettre en pause"); };
    var at = function () { if (!v.duration) return; time.value = v.currentTime / v.duration * 100; time.style.setProperty("--at", time.value + "%"); };
    v.controls = false; bar.hidden = false; state();
    v.addEventListener("click", function () { if (!document.fullscreenElement) flip(); });
    stop.addEventListener("click", flip);
    ["play", "pause", "ended"].forEach(function (n) { v.addEventListener(n, state); });
    v.addEventListener("timeupdate", at);
    time.addEventListener("input", function () { if (v.duration) v.currentTime = time.value / 100 * v.duration; time.style.setProperty("--at", time.value + "%"); });
    full.addEventListener("click", function () {
      if (v.requestFullscreen) v.requestFullscreen().catch(function () {});
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });
    document.addEventListener("fullscreenchange", function () { v.controls = document.fullscreenElement === v; });
  }
  // le clic doit commencer et finir à côté : glisser depuis la barre de lecture ne ferme pas
  film.addEventListener("pointerdown", function (e) { outside = e.target === film; });
  film.addEventListener("click", function (e) { if (outside && e.target === film) film.close(); });
  film.addEventListener("close", function () { v.pause(); tease(); });

  // l'extrait muet de la carte : seulement quand on la voit, jamais si les animations sont désactivées
  var bit = open.querySelector("video"), seen = false, shown = !document.documentElement.matches(".intro, .intro-on"), calm = matchMedia("(prefers-reduced-motion: reduce)");
  function tease() { if (seen && shown && !film.open && !calm.matches) bit.play().catch(function () {}); else bit.pause(); }
  if (!shown) setTimeout(function () { shown = true; tease(); }, 2900); // en même temps que la carte
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; tease(); }, { threshold: .3 }).observe(open);
})();
