/* Perfect Season ads. Paste the AdSense publisher code below (starts with ca-pub-).
   Leave it empty and no ads load anywhere. */
window.PS_ADS = { client: "", slot: "" };
(function () {
  var c = window.PS_ADS.client;
  if (!c || !/^ca-pub-\d+$/.test(c)) return;
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + c;
  s.crossOrigin = "anonymous";
  document.head.appendChild(s);
  function fill() {
    document.querySelectorAll(".adslot:not([data-done])").forEach(function (el) {
      if (!el.offsetParent) return;
      el.dataset.done = "1";
      el.hidden = false;
      var ins = document.createElement("ins");
      ins.className = "adsbygoogle";
      ins.style.display = "block";
      ins.setAttribute("data-ad-client", c);
      if (window.PS_ADS.slot) ins.setAttribute("data-ad-slot", window.PS_ADS.slot);
      ins.setAttribute("data-ad-format", "auto");
      ins.setAttribute("data-full-width-responsive", "true");
      el.appendChild(ins);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
  }
  document.addEventListener("DOMContentLoaded", fill);
  setInterval(fill, 2000);
})();
