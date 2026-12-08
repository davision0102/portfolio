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

/* Carrousel des projets à la une : carte du centre mise en avant, défilement à la main */
(function () {
  document.querySelectorAll(".car-track").forEach(function (track) {
    var nav = track.parentElement.querySelector(".car-nav");
    var cards = Array.prototype.slice.call(track.querySelectorAll(".case-card"));
    if (!nav || !cards.length) return;
    var btns = nav.querySelectorAll(".car-btn");
    var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var current = 0, ticking = false;
    function offsetFor(card) {
      return card.offsetLeft + card.offsetWidth / 2 - track.clientWidth / 2;
    }
    function nearest() {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, dist = Infinity;
      cards.forEach(function (c, i) {
        var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
        if (d < dist) { dist = d; best = i; }
      });
      return best;
    }
    function update() {
      ticking = false;
      current = nearest();
      cards.forEach(function (c, i) { c.classList.toggle("is-active", i === current); });
      nav.hidden = cards.length < 2;
      btns[0].disabled = current === 0;
      btns[1].disabled = current === cards.length - 1;
    }
    function go(i, smooth) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      track.scrollTo({ left: offsetFor(cards[i]), behavior: smooth && !reduce ? "smooth" : "auto" });
    }
    btns.forEach(function (b) {
      b.addEventListener("click", function () { go(current + Number(b.dataset.dir), true); });
    });
    track.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", function () { go(current, false); update(); });
    go(Number(track.dataset.start) || 0, false);
    update();
    requestAnimationFrame(function () { track.classList.add("ready"); });
  });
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
