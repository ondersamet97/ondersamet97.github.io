/* töre · ana sayfa (Türkçe ve İngilizce): ölçülü hareket. stil.css ve betik.js'e dokunmaz.
   1) Sorun bölümündeki "aynı soru iki kez" sahnesinde töre'nin bandı ekrana girince bir kez ışık alır;
   2) Sorun başlığı imleç üstünde gezdikçe su gibi dalgalanır, imleç durunca yatışır (SVG süzgeci);
   3) kapanış perdesinde saten doku yavaşça akar; perdenin köşesinde görünür bir duraklatma düğmesi var,
      perde ekrandan çıkınca doku bekler;
   4) geniş ekranda (1181 px ve üstü) sağ kenarda önceki / sonraki slayt düğmeleri.
   İlk ekranın satır satır girişi ve penceredeki soru-cevap yalnız CSS'tir (stil/secim.css).
   Hareket azaltma istenmişse hiçbiri çalışmaz; betik yoksa içerik tam ve durgun görünür.
   Biçim yalnız sınıflarla değişir (satır içi stil yok). Dışarıya istek yok, kayıt yok, çerez yok. */
(function () {
  "use strict";

  var azalt = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function hareketAz() { return !!(azalt && azalt.matches); }

  /* Düğme adları sayfanın dilinde (Türkçe ana sayfa ve İngilizce ana sayfa aynı betiği kullanır). */
  var ingilizce = /^en\b/i.test(document.documentElement.lang || "");
  var SOZ = ingilizce ? {
    durdur: "Pause the motion", surdur: "Resume the motion",
    onceki: "Previous: ", sonraki: "Next: ", bas: "Top of the page"
  } : {
    durdur: "Hareketi duraklatın", surdur: "Hareketi sürdürün",
    onceki: "Önceki: ", sonraki: "Sonraki: ", bas: "Sayfanın başı"
  };

  /* 1) töre'nin bandı ışık alır. Bant sayfa açılırken görünmüyorsa karanlıkta bekler; ekrana
        girince bir kez yanar. Görünüyorsa (ya da gözcü yoksa) baştan yanık kalır. */
  var bant = document.querySelector("[data-isik]");
  if (bant && !hareketAz() && "IntersectionObserver" in window &&
      bant.getBoundingClientRect().top > window.innerHeight * 0.85) {
    bant.classList.add("isik-bekliyor");
    var isikGozcu = new IntersectionObserver(function (kayitlar) {
      if (!kayitlar.some(function (k) { return k.isIntersecting; })) { return; }
      bant.classList.remove("isik-bekliyor");
      bant.classList.add("isik-yaniyor");
      isikGozcu.disconnect();
    }, { threshold: 0.45 });
    isikGozcu.observe(bant);
  }

  /* 2) Dalgalanan başlık. Yalnız ince imleçte (fare, kalem) ve geniş ekranda. İmlecin hızı dalgayı
        büyütür; her karede yatışır; yatışınca süzgeç kalkar ve yazı yeniden keskin olur. */
  var baslik = document.querySelector("[data-dalga]");
  var dalga = document.getElementById("sivi-dalga");
  var kayma = document.getElementById("sivi-kayma");
  var ince = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 640px)") : null;
  if (baslik && dalga && kayma && ince) {
    var hedef = 0, olcek = 0, faz = 0, akiyor = false, sonX = null, sonY = null;
    var adim = function () {
      olcek += (hedef - olcek) * 0.12;
      hedef *= 0.94;
      faz += 0.02;
      kayma.setAttribute("scale", olcek.toFixed(2));
      dalga.setAttribute("baseFrequency",
        (0.006 + Math.sin(faz) * 0.0015).toFixed(4) + " " + (0.028 + Math.cos(faz * 0.8) * 0.004).toFixed(4));
      if (olcek < 0.05 && hedef < 0.05) {
        akiyor = false;
        baslik.classList.remove("sivi-akiyor");
        kayma.setAttribute("scale", "0");
        return;
      }
      window.requestAnimationFrame(adim);
    };
    baslik.addEventListener("pointermove", function (olay) {
      if (olay.pointerType !== "mouse" && olay.pointerType !== "pen") { return; }
      if (!ince.matches || hareketAz()) { return; }
      var hiz = sonX === null ? 0 : Math.sqrt(Math.pow(olay.clientX - sonX, 2) + Math.pow(olay.clientY - sonY, 2));
      sonX = olay.clientX;
      sonY = olay.clientY;
      hedef = Math.min(16, hedef + hiz * 0.3);
      if (!akiyor) {
        akiyor = true;
        baslik.classList.add("sivi-akiyor");
        window.requestAnimationFrame(adim);
      }
    });
    baslik.addEventListener("pointerleave", function () { sonX = null; });
  }

  /* 3) Saten doku ve duraklatma düğmesi. Döngü yalnız bu betikle akar; düğme de onunla birlikte
        gelir. Hareket azaltma sonradan açılırsa doku durur ve düğme gizlenir. */
  var kapanis = document.querySelector(".sahne--kapanis");
  var saten = kapanis ? kapanis.querySelector(".saten") : null;
  if (kapanis && saten) {
    var dugme = null;
    var durdu = false;
    var simge = function (ad, yol) {
      var ns = "http://www.w3.org/2000/svg";
      var svg = document.createElementNS(ns, "svg");
      svg.setAttribute("viewBox", "0 0 16 16");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      svg.setAttribute("class", "saten-dugme__" + ad);
      var cizgi = document.createElementNS(ns, "path");
      cizgi.setAttribute("d", yol);
      svg.appendChild(cizgi);
      return svg;
    };
    var yaz = function () {
      var ad = durdu ? SOZ.surdur : SOZ.durdur;
      dugme.setAttribute("aria-pressed", durdu ? "true" : "false");
      dugme.setAttribute("aria-label", ad);
      dugme.title = ad;
    };
    var kur = function () {
      if (hareketAz()) {
        kapanis.classList.remove("saten-akar");
        if (dugme) { dugme.hidden = true; }
        return;
      }
      if (!dugme) {
        dugme = document.createElement("button");
        dugme.type = "button";
        dugme.className = "saten-dugme";
        dugme.appendChild(simge("dur", "M5.5 3.5v9M10.5 3.5v9"));
        dugme.appendChild(simge("oynat", "M5.5 3.3 12.5 8l-7 4.7z"));
        dugme.addEventListener("click", function () {
          durdu = !durdu;
          kapanis.classList.toggle("saten-durdu", durdu);
          yaz();
        });
        kapanis.appendChild(dugme);
      }
      dugme.hidden = false;
      yaz();
      kapanis.classList.add("saten-akar");
    };
    kur();
    if (azalt) {
      if (azalt.addEventListener) { azalt.addEventListener("change", kur); }
      else if (azalt.addListener) { azalt.addListener(kur); }
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (kayitlar) {
        kapanis.classList.toggle("saten-uyur", !kayitlar[kayitlar.length - 1].isIntersecting);
      }).observe(kapanis);
    }
  }

  /* 4) Önceki / sonraki slayt. Yalnız geniş ekranda (1181 px ve üstü); daha dar ekranda düğmeler gizli
        kalır (biçimleri de yalnız geniş ekranda tanımlı). Slaytlar index.html'de data-slayt taşıyan
        öğelerdir (sırayla; adları düğmelerin adında geçer). Bulunulan slayt IntersectionObserver ile
        izlenir: ekranın dikey ortasındaki ince şeridi kesen en son slayt. İlk ekranda düğmeler
        görünmez (orada "Bilgi al" var); ilk slaytta "önceki" sayfanın başına döner; son slaytta
        "sonraki" kalkar. Atlama scrollIntoView ile; yumuşak kayma yalnız hareket azaltma istenmemişse. */
  var genis = window.matchMedia ? window.matchMedia("(min-width: 1181px)") : null;
  var slaytlar = Array.prototype.slice.call(document.querySelectorAll("[data-slayt]"));
  if (genis && slaytlar.length && "IntersectionObserver" in window) {
    /* Slaytın adı (numarasız: slaytlarda numara gösterilmez). */
    var adi = function (i) { return slaytlar[i].getAttribute("data-slayt"); };
    var halka = function (sinif, yol) {
      var ns = "http://www.w3.org/2000/svg";
      var b = document.createElement("button");
      b.type = "button";
      b.className = sinif;
      var svg = document.createElementNS(ns, "svg");
      svg.setAttribute("class", "ok");
      svg.setAttribute("viewBox", "0 0 24 24");
      svg.setAttribute("aria-hidden", "true");
      svg.setAttribute("focusable", "false");
      var cizgi = document.createElementNS(ns, "path");
      cizgi.setAttribute("d", yol);
      svg.appendChild(cizgi);
      b.appendChild(svg);
      return b;
    };
    var gecis = document.createElement("div");
    gecis.className = "slayt-gecis";
    gecis.hidden = true;
    var onceki = halka("slayt-gecis__onceki", "M12 20V5M5.5 11.5 12 5l6.5 6.5");
    var sonraki = halka("slayt-gecis__sonraki", "M12 4v15M5.5 13l6.5 6.5 6.5-6.5");
    gecis.appendChild(onceki);
    gecis.appendChild(sonraki);
    document.body.appendChild(gecis);

    var simdiki = -1;
    var kesisen = slaytlar.map(function () { return false; });
    var etiketle = function (dugme, ad) {
      dugme.setAttribute("aria-label", ad);
      dugme.title = ad;
    };
    var guncelle = function () {
      var son = -1;
      for (var i = 0; i < kesisen.length; i++) { if (kesisen[i]) { son = i; } }
      if (son < 0) {
        /* Orta şerit hiçbir slaytın içinde değil: ya ilk ekrandayız ya da son slayttan sonrası (alt bilgi). */
        son = slaytlar[0].getBoundingClientRect().top > window.innerHeight / 2 ? -1 : slaytlar.length - 1;
      }
      simdiki = son;
      gecis.hidden = !genis.matches || simdiki < 0;
      if (gecis.hidden) { return; }
      etiketle(onceki, SOZ.onceki + (simdiki > 0 ? adi(simdiki - 1) : SOZ.bas));
      sonraki.hidden = simdiki >= slaytlar.length - 1;
      if (!sonraki.hidden) { etiketle(sonraki, SOZ.sonraki + adi(simdiki + 1)); }
    };
    /* Tıklamada bulunulan slayt konumdan hesaplanır (gözcü gecikse de doğru yere gidilir);
       kayma sürerken art arda basılırsa sayım gidilen slayttan devam eder. */
    var konum = function () {
      var orta = window.innerHeight / 2, k = -1;
      for (var i = 0; i < slaytlar.length; i++) { if (slaytlar[i].getBoundingClientRect().top <= orta) { k = i; } }
      return k;
    };
    var hedefte = null, birak = null;
    var git = function (i) {
      hedefte = i; clearTimeout(birak); birak = setTimeout(function () { hedefte = null; }, 1200);
      var davranis = hareketAz() ? "auto" : "smooth";
      if (i >= 0) { slaytlar[i].scrollIntoView({ behavior: davranis, block: "start" }); }
      else { window.scrollTo({ top: 0, behavior: davranis }); }
    };
    var taban = function () { return hedefte !== null ? hedefte : konum(); };
    onceki.addEventListener("click", function () { git(Math.max(taban() - 1, -1)); });
    sonraki.addEventListener("click", function () {
      var t = taban();
      if (t < slaytlar.length - 1) { git(t + 1); }
    });
    window.addEventListener("scrollend", function () { hedefte = null; });

    var slaytGozcu = new IntersectionObserver(function (kayitlar) {
      kayitlar.forEach(function (k) { kesisen[slaytlar.indexOf(k.target)] = k.isIntersecting; });
      guncelle();
    }, { rootMargin: "-49% 0px -50% 0px" });
    slaytlar.forEach(function (s) { slaytGozcu.observe(s); });
    if (genis.addEventListener) { genis.addEventListener("change", guncelle); }
    else if (genis.addListener) { genis.addListener(guncelle); }
  }
})();
