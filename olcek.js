/* töre · bengü sahnelerini ekran genişliği ve yüksekliğine ölçekler (yalnız ≥900 px). Kayıt yok, istek yok. */
(function () {
  "use strict";
  var ust = function () { var u = document.querySelector(".ust"); return u ? u.offsetHeight : 0; };
  var guncelleFn = null;
  function olc() {
    var g = document.documentElement.clientWidth;
    var ustH = ust();
    var kW = g / 1440;
    var kH = Math.min(kW, Math.max(0.45, (window.innerHeight - ustH) / 810));
    document.querySelectorAll(".bengu .olcek").forEach(function (o) {
      var ic = o.firstElementChild;
      if (!ic) return;
      var akis = !!(ic.firstElementChild && ic.firstElementChild.classList.contains("s-akis"));
      o.style.setProperty("--k", akis ? kW : kH);
      o.style.setProperty("--y", ic.scrollHeight + "px");
    });
    if (guncelleFn) guncelleFn();
  }
  olc();
  addEventListener("resize", olc);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(olc);
  if (typeof ResizeObserver === "function") {
    var gozcu = new ResizeObserver(function () { olc(); });
    document.querySelectorAll(".bengu .olcek__ic").forEach(function (ic) { gozcu.observe(ic); });
  }
  document.addEventListener("toggle", function (e) {
    if (e.target && e.target.closest && e.target.closest(".bengu")) {
      olc();
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(olc);
    }
  }, true);

/* Slayt geçişi (bengü sayfaları): sağ kenarda yukarı/aşağı halkalar sahneden sahneye götürür.
   Bilgi al ve Katıl bantlarının tamamı tıklanır. Çapalar üst çubuk altına tam hizalanır. */
  var sahneler = Array.prototype.slice.call(document.querySelectorAll(".bengu .olcek"));
  if (!sahneler.length) return;
  document.querySelectorAll('.bengu [data-s="0"] > div[style*="height:170px"] > div').forEach(function (yarim) {
    var a = yarim.querySelector("a[href]");
    if (!a) return;
    yarim.style.cursor = "pointer";
    yarim.addEventListener("click", function (e) { if (!e.target.closest("a")) a.click(); });
  });
  var en = document.documentElement.lang === "en";
  var kutu = document.createElement("nav");
  kutu.className = "bgecis";
  kutu.setAttribute("aria-label", en ? "Slides" : "Slaytlar");
  function halka(yol, ad) {
    var b = document.createElement("button");
    b.type = "button"; b.setAttribute("aria-label", ad);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + yol + '"/></svg>';
    kutu.appendChild(b); return b;
  }
  var yukari = halka("M12 20V5M5.5 11.5 12 5l6.5 6.5", en ? "Previous slide" : "Önceki slayt");
  var asagi = halka("M12 4v15M5.5 13l6.5 6.5 6.5-6.5", en ? "Next slide" : "Sonraki slayt");
  document.body.appendChild(kutu);
  var hareketAz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function hedefY(el) {
    return Math.max(0, Math.ceil(el.getBoundingClientRect().top + window.scrollY - ust() - 0.001));
  }
  function simdiki() {
    var y = window.scrollY + ust() + 8, i = 0;
    sahneler.forEach(function (s, k) { if (s.getBoundingClientRect().top + window.scrollY <= y) i = k; });
    return i;
  }
  function git(i) {
    if (i <= 0) { window.scrollTo({ top: 0, behavior: hareketAz ? "auto" : "smooth" }); return; }
    window.scrollTo({ top: hedefY(sahneler[i]), behavior: hareketAz ? "auto" : "smooth" });
  }
  function guncelle() {
    var i = simdiki(), son = sahneler[sahneler.length - 1];
    var ilkMi = i === 0 && window.scrollY < 4;
    var dipte = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    var sonMu = i >= sahneler.length - 1 || son.getBoundingClientRect().top <= ust() + 8 || dipte;
    yukari.disabled = ilkMi;
    yukari.setAttribute("aria-disabled", ilkMi ? "true" : "false");
    asagi.disabled = sonMu;
    asagi.setAttribute("aria-disabled", sonMu ? "true" : "false");
  }
  guncelleFn = guncelle;
  yukari.addEventListener("click", function () {
    if (yukari.disabled) return;
    var i = simdiki(), bas = sahneler[i].getBoundingClientRect().top - ust();
    git(bas < -8 ? i : i - 1);
  });
  asagi.addEventListener("click", function () {
    if (asagi.disabled) return;
    var i = simdiki();
    if (i < sahneler.length - 1) git(i + 1);
  });
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var parca = a.getAttribute("href").slice(1);
    if (!parca) return;
    var hedef = document.getElementById(decodeURIComponent(parca));
    if (!hedef || !hedef.closest(".bengu")) return;
    e.preventDefault();
    window.scrollTo({ top: hedefY(hedef), behavior: hareketAz ? "auto" : "smooth" });
    if (window.history && window.history.pushState) window.history.pushState(null, "", "#" + parca);
  });
  function hashHizala() {
    if (!location.hash) return;
    var hedef = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!hedef || !hedef.closest(".bengu")) return;
    olc();
    window.scrollTo({ top: hedefY(hedef), behavior: "auto" });
    guncelle();
  }
  addEventListener("hashchange", hashHizala);
  addEventListener("load", hashHizala);
  addEventListener("scroll", guncelle, { passive: true });
  addEventListener("resize", guncelle);
  guncelle();
  if (location.hash) hashHizala();
})();
