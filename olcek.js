/* töre · bengü sahnelerini ekran genişliğine ölçekler (yalnız ≥900 px). Kayıt yok, istek yok. */
(function () {
  "use strict";
  function olc() {
    var g = document.documentElement.clientWidth;
    var k = g / 1440;
    document.querySelectorAll(".bengu .olcek").forEach(function (o) {
      var ic = o.firstElementChild;
      if (!ic) return;
      o.style.setProperty("--k", k);
      o.style.setProperty("--y", ic.scrollHeight + "px");
    });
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
})();

/* Slayt geçişi (bengü sayfaları): sağ kenarda yukarı/aşağı halkalar sahneden sahneye götürür.
   Bilgi al ve Katıl bantlarının tamamı tıklanır. Zorunlu kaydırma yok. */
(function () {
  "use strict";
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
  var ust = function () { var u = document.querySelector(".ust"); return u ? u.offsetHeight : 0; };
  function simdiki() {
    var y = window.scrollY + ust() + 8, i = 0;
    sahneler.forEach(function (s, k) { if (s.getBoundingClientRect().top + window.scrollY <= y) i = k; });
    return i;
  }
  function git(i) {
    if (i < 0) { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    var hedef = sahneler[i].getBoundingClientRect().top + window.scrollY - ust();
    window.scrollTo({ top: hedef, behavior: "smooth" });
  }
  function guncelle() {
    var i = simdiki(), son = sahneler[sahneler.length - 1];
    yukari.hidden = window.scrollY < 4;
    asagi.hidden = i >= sahneler.length - 1 || son.getBoundingClientRect().top <= ust() + 8;
  }
  yukari.addEventListener("click", function () {
    var i = simdiki(), bas = sahneler[i].getBoundingClientRect().top - ust();
    git(bas < -8 ? i : i - 1);
  });
  asagi.addEventListener("click", function () { git(simdiki() + 1); });
  addEventListener("scroll", guncelle, { passive: true });
  addEventListener("resize", guncelle);
  guncelle();
})();
