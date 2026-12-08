/* töre · bengü sahnelerini ekran genişliğine ölçekler (yalnız ≥900 px). Kayıt yok, istek yok. */
(function () {
  "use strict";
  function olc() {
    var g = document.documentElement.clientWidth;
    var k = g / 1440;
    document.querySelectorAll(".bengu .olcek").forEach(function (o) {
      var ic = o.firstElementChild;
      o.style.setProperty("--k", k);
      o.style.setProperty("--y", ic.scrollHeight + "px");
    });
  }
  olc();
  addEventListener("resize", olc);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(olc);
})();
