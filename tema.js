/* töre · açık ve koyu tema (Önder, 4 Aralık 2026).
   Bütün sayfaların varsayılanı koyu (Önder, 4 Aralık 2026 07.00); isteyen açığa geçer.
   Ziyaretçi üst şeritteki düğmeyle seçerse seçimi yalnız bu tarayıcıda saklanır
   (localStorage "tore-tema"); çerez yok, dışarıya istek yok.
   Bu dosya <head> içinde, stillerden önce yüklenir: sayfa yanlış temada parlayıp dönmez.
   Betik yoksa sayfa koyu temada açılır. */
(function () {
  "use strict";

  var kok = document.documentElement;
  var ANAHTAR = "tore-tema";
  var ingilizce = /^en/i.test(kok.lang || "");

  var okunan = null;
  try { okunan = window.localStorage.getItem(ANAHTAR); } catch (e) { /* depolama kapalı */ }
  if (okunan !== "acik" && okunan !== "koyu") { okunan = null; }

  var acikMi = function () {
    if (okunan) { return okunan === "acik"; }
    return false;
  };

  var dugme = null;
  var SOZ = ingilizce
    ? { acik: "Switch to light theme", koyu: "Switch to dark theme" }
    : { acik: "Açık temaya geç", koyu: "Koyu temaya geç" };

  var benguMu = function () {
    return document.body && document.body.classList.contains("bengu-sayfa");
  };

  var uygula = function () {
    var acik = benguMu() ? false : acikMi();
    kok.classList.toggle("acik", acik);
    var renk = document.querySelector('meta[name="theme-color"]');
    if (renk) { renk.setAttribute("content", acik ? "#F5F1E8" : "#0E1D38"); }
    if (dugme) {
      var soz = acik ? SOZ.koyu : SOZ.acik;
      dugme.setAttribute("aria-label", soz);
      dugme.title = soz;
    }
  };
  uygula();

  if (!document.body && typeof MutationObserver === "function") {
    var gozcu = new MutationObserver(function () {
      if (!document.body) { return; }
      gozcu.disconnect();
      uygula();
    });
    gozcu.observe(kok, { childList: true });
  }

  /* Düğme, sayfa çözümlenir çözümlenmez (ertelenmiş betikler ve şerit ölçümünden önce)
     dil düğmesinin soluna yerleşir. Güneş: açığa geç; ay: koyuya geç. */
  var ns = "http://www.w3.org/2000/svg";
  var yol = function (svg, d) {
    var p = document.createElementNS(ns, "path");
    p.setAttribute("d", d);
    svg.appendChild(p);
  };
  var yerlestir = function () {
    if (dugme) { return; }
    var sag = document.querySelector(".ust__sag");
    if (!sag) { return; }
    dugme = document.createElement("button");
    dugme.type = "button";
    dugme.className = "ust__tema";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("class", "ust__tema-gunes");
    yol(svg, "M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z");
    yol(svg, "M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6");
    var ay = document.createElementNS(ns, "svg");
    ay.setAttribute("viewBox", "0 0 24 24");
    ay.setAttribute("aria-hidden", "true");
    ay.setAttribute("focusable", "false");
    ay.setAttribute("class", "ust__tema-ay");
    yol(ay, "M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1Z");
    dugme.appendChild(svg);
    dugme.appendChild(ay);
    dugme.addEventListener("click", function () {
      okunan = acikMi() ? "koyu" : "acik";
      try { window.localStorage.setItem(ANAHTAR, okunan); } catch (e) { /* yalnız bu sayfada geçerli */ }
      uygula();
    });
    var once = sag.querySelector(".ust__dil") || sag.querySelector(".ust__cekmece");
    sag.insertBefore(dugme, once);
    uygula();
  };
  if (document.readyState === "loading") {
    document.addEventListener("readystatechange", yerlestir);
    document.addEventListener("DOMContentLoaded", uygula);
  } else {
    yerlestir();
  }
})();
