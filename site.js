(function () {
  var supported = ["en", "zh", "ja"];
  var htmlLang = { en: "en", zh: "zh-Hant", ja: "ja" };
  var params = new URLSearchParams(window.location.search);
  var saved = null;
  try { saved = window.localStorage.getItem("guruarena-lang"); } catch (e) {}
  var initial = params.get("lang") || saved || "en";
  if (supported.indexOf(initial) === -1) initial = "en";

  function apply(lang) {
    document.documentElement.lang = htmlLang[lang];

    document.querySelectorAll("[data-lang-block]").forEach(function (el) {
      el.hidden = el.getAttribute("data-lang-block") !== lang;
    });
    document.querySelectorAll("[data-lang-label]").forEach(function (el) {
      el.hidden = el.getAttribute("data-lang-label") !== lang;
    });
    document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-set-lang") === lang));
    });
    try { window.localStorage.setItem("guruarena-lang", lang); } catch (e) {}
  }

  apply(initial);
  document.querySelectorAll("[data-set-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var lang = btn.getAttribute("data-set-lang");
      if (supported.indexOf(lang) !== -1) apply(lang);
    });
  });
})();
