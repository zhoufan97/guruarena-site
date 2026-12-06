(function () {
  "use strict";

  var supported = ["en", "zh", "ja"];
  var htmlLang = { en: "en", zh: "zh-Hant", ja: "ja" };
  var copyText = {
    en: { copy: "Copy", copied: "Copied" },
    zh: { copy: "複製", copied: "已複製" },
    ja: { copy: "コピー", copied: "コピーしました" }
  };
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(window.location.search);
  var saved = null;
  try { saved = window.localStorage.getItem("guruarena-lang"); } catch (e) {}
  var initial = params.get("lang") || saved || "en";
  if (supported.indexOf(initial) === -1) initial = "en";
  var current = initial;
  var hasApplied = false;

  function updateCopyLabels() {
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      if (btn.getAttribute("data-copied") === "true") return;
      btn.textContent = copyText[current].copy;
    });
  }

  function apply(lang) {
    current = lang;
    document.documentElement.lang = htmlLang[lang];

    document.querySelectorAll("[data-lang-block]").forEach(function (el) {
      var show = el.getAttribute("data-lang-block") === lang;
      el.hidden = !show;
      if (show && !reduceMotion && hasApplied) {
        el.classList.remove("lang-enter");
        void el.offsetWidth;
        el.classList.add("lang-enter");
      }
    });
    document.querySelectorAll("[data-lang-label]").forEach(function (el) {
      el.hidden = el.getAttribute("data-lang-label") !== lang;
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-set-lang") === lang));
    });

    updateCopyLabels();
    try { window.localStorage.setItem("guruarena-lang", lang); } catch (e) {}
    hasApplied = true;
  }

  apply(initial);

  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var lang = btn.getAttribute("data-set-lang");
      if (supported.indexOf(lang) !== -1 && lang !== current) apply(lang);
    });
  });

  /* Header state + reading progress */
  var header = document.getElementById("siteHeader");
  var progress = document.getElementById("scrollProgress");
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var doc = document.documentElement;
      var top = window.scrollY || doc.scrollTop || 0;
      var max = doc.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
      if (progress) progress.style.width = (pct * 100).toFixed(2) + "%";
      if (header) header.classList.toggle("scrolled", top > 12);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Reveal on scroll */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    revealEls.forEach(function (el) {
      var siblings = Array.prototype.slice.call(el.parentNode.children).filter(function (n) {
        return n.hasAttribute && n.hasAttribute("data-reveal");
      });
      var i = siblings.indexOf(el);
      if (i > -1) el.style.setProperty("--reveal-delay", Math.min(i * 65, 260) + "ms");
    });
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    revealEls.forEach(function (el) { observer.observe(el); });
  }

  /* Card spotlight + hero parallax */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px");
        card.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
      });
    });

    var hero = document.querySelector(".hero");
    var visual = document.getElementById("heroVisual");
    if (hero && visual) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        visual.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
        visual.style.setProperty("--rx", (-y * 5).toFixed(2) + "deg");
      });
      hero.addEventListener("pointerleave", function () {
        visual.style.setProperty("--ry", "0deg");
        visual.style.setProperty("--rx", "0deg");
      });
    }
  }

  /* Only one FAQ open at a time */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (!item.open) return;
      var list = item.parentNode.querySelectorAll(".faq-item[open]");
      list.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* Copy support email */
  function legacyCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var finish = function () {
        btn.setAttribute("data-copied", "true");
        btn.classList.add("copied");
        btn.textContent = copyText[current].copied;
        window.setTimeout(function () {
          btn.removeAttribute("data-copied");
          btn.classList.remove("copied");
          btn.textContent = copyText[current].copy;
        }, 1800);
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(finish).catch(function () {
          legacyCopy(text);
          finish();
        });
      } else {
        legacyCopy(text);
        finish();
      }
    });
  });

  /* Remove the fade-in class after it finishes */
  document.addEventListener("animationend", function (e) {
    if (e.animationName === "pageIn" && e.target.classList) {
      e.target.classList.remove("lang-enter");
    }
  });
})();
