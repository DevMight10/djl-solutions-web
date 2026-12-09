/* DJL Solutions S.A. — comportamiento de la página */
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, text) {
    var n = document.createElementNS(NS, tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- Menú móvil ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  toggle.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
  links.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      links.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Revelado al hacer scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (r, i) {
      r.style.transitionDelay = Math.min((i % 5) * 60, 240) + "ms";
      io.observe(r);
    });
  } else {
    reveals.forEach(function (r) { r.classList.add("in"); });
  }

  /* ---------- Resaltar sección activa en el menú ---------- */
  var sections = [
    { id: "empresa", link: "empresa" }, { id: "ubicacion", link: "empresa" }, { id: "organigrama", link: "empresa" },
    { id: "estrategia", link: "estrategia" }, { id: "valores", link: "estrategia" },
    { id: "cambio", link: "cambio" }, { id: "kotter", link: "cambio" }, { id: "resultados", link: "cambio" },
    { id: "analisis", link: "analisis" }, { id: "conclusiones", link: "conclusiones" }
  ];
  function spy() {
    var y = window.scrollY + 120, current = null;
    sections.forEach(function (s) {
      var n = document.getElementById(s.id);
      if (n && n.offsetTop <= y) current = s.link;
    });
    document.querySelectorAll(".nav-links a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + current);
    });
  }
  window.addEventListener("scroll", spy, { passive: true });
  spy();

  /* ---------- Pestañas genéricas ---------- */
  function tabs(btnSelector, getPanel, onShow) {
    var btns = document.querySelectorAll(btnSelector);
    function show(btn) {
      btns.forEach(function (b) { b.setAttribute("aria-selected", b === btn ? "true" : "false"); });
      var group = btn.parentElement.querySelectorAll(".tab-btn");
      group.forEach(function (b) {
        var p = getPanel(b);
        if (p) p.classList.toggle("on", b === btn);
      });
      if (onShow) onShow(btn);
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { show(b); }); });
    return show;
  }

  // Objetivos SMART
  tabs(".smart-tabs .tab-btn", function (b) { return document.getElementById(b.dataset.target); });

  // Herramientas de análisis (con soporte de #hash: #analisis-bcg, etc.)
  var showAn = tabs(".an-tabs .tab-btn", function (b) { return document.getElementById("an-" + b.dataset.an); }, function (btn) {
    if (btn.dataset.an === "oceano") drawCanvas();
    if (btn.dataset.an === "bcg") drawBcg();
  });
  function fromHash() {
    var m = location.hash.match(/^#analisis-(\w+)$/);
    if (m) {
      var b = document.querySelector('.an-tabs .tab-btn[data-an="' + m[1] + '"]');
      if (b) { showAn(b); document.getElementById("analisis").scrollIntoView(); }
    }
  }
  window.addEventListener("hashchange", fromHash);
  fromHash();

  // Teclado: flechas para moverse entre pestañas
  document.querySelectorAll(".smart-tabs, .an-tabs").forEach(function (group) {
    group.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var all = Array.prototype.slice.call(group.querySelectorAll(".tab-btn"));
      var i = all.indexOf(document.activeElement);
      if (i < 0) return;
      var next = all[(i + (e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length];
      next.focus(); next.click();
    });
  });

  /* ---------- Gantt: las barras crecen al aparecer ---------- */
  var bars = document.querySelectorAll(".g-bar");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    bars.forEach(function (b) { b.style.transform = "scaleX(0)"; b.style.transition = "transform .9s cubic-bezier(.2,.8,.2,1)"; });
    var gio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          bars.forEach(function (b, i) { setTimeout(function () { b.style.transform = "scaleX(1)"; }, i * 140); });
          gio.disconnect();
        }
      });
    }, { threshold: 0.3 });
    var g = document.querySelector(".gantt");
    if (g) gio.observe(g);
  }

  /* ============================================================
     Lienzo estratégico (océano azul)
     ============================================================ */
  var canvasDone = false;
  function drawCanvas() {
    if (canvasDone) return;
    canvasDone = true;
    var svg = document.getElementById("canvas-svg");
    var W = 640, H = 380, L = 40, R = 16, T = 16, B = 96;
    var factors = ["Precio", "Facilidad de uso", "Lenguaje simple", "Acompañamiento", "Personalización", "Integración con sistemas antiguos", "IA aplicada", "Complejidad técnica"];
    var series = [
      { name: "ERP grandes", color: "#7B8CA3", dash: "6 5", v: [5, 2, 1, 3, 3, 4, 2, 5] },
      { name: "Plataformas globales (Wix, Shopify)", color: "#E4605A", dash: "6 5", v: [2, 4, 3, 1, 2, 1, 3, 2] },
      { name: "Freelancers", color: "#F5B342", dash: "6 5", v: [1, 3, 3, 1, 4, 2, 1, 3] },
      { name: "DJL Solutions", color: "#0F9B8A", dash: "", v: [2, 5, 5, 5, 4, 5, 4, 1], bold: true }
    ];
    var iw = W - L - R, ih = H - T - B;
    function x(i) { return L + (iw * i) / (factors.length - 1); }
    function y(v) { return T + ih - ((v - 1) / 4) * ih; }

    for (var g = 1; g <= 5; g++) {
      svg.appendChild(el("line", { x1: L, x2: W - R, y1: y(g), y2: y(g), stroke: "#E3E8EE", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: L - 10, y: y(g) + 4, "text-anchor": "end", "font-size": 12, fill: "#5A6A7E", "font-family": "Instrument Sans, sans-serif" }, g));
    }
    factors.forEach(function (f, i) {
      svg.appendChild(el("line", { x1: x(i), x2: x(i), y1: T, y2: T + ih, stroke: "#EEF1F5", "stroke-width": 1 }));
      var t = el("text", { x: x(i), y: T + ih + 18, "text-anchor": "end", "font-size": 12, fill: "#33445A", "font-family": "Instrument Sans, sans-serif", transform: "rotate(-30 " + x(i) + " " + (T + ih + 18) + ")" }, f);
      svg.appendChild(t);
    });

    series.forEach(function (s, idx) {
      var pts = s.v.map(function (v, i) { return x(i) + "," + y(v); }).join(" ");
      var line = el("polyline", { points: pts, fill: "none", stroke: s.color, "stroke-width": s.bold ? 4.5 : 2.5, "stroke-linejoin": "round", "stroke-linecap": "round" });
      if (s.dash) line.setAttribute("stroke-dasharray", s.dash);
      // animación de trazado
      var len = 1200;
      line.style.strokeDasharray = s.dash ? s.dash : len;
      if (!s.dash) {
        line.style.strokeDashoffset = len;
        line.style.transition = "stroke-dashoffset 1.6s ease " + (0.2 + idx * 0.1) + "s";
        requestAnimationFrame(function () { requestAnimationFrame(function () { line.style.strokeDashoffset = 0; }); });
      }
      svg.appendChild(line);
      if (s.bold) s.v.forEach(function (v, i) {
        svg.appendChild(el("circle", { cx: x(i), cy: y(v), r: 5.5, fill: "#fff", stroke: s.color, "stroke-width": 3 }));
      });
    });

    var legend = document.getElementById("canvas-legend");
    legend.innerHTML = "";
    series.forEach(function (s) {
      var sp = document.createElement("span");
      var i = document.createElement("i"); i.style.background = s.color;
      sp.appendChild(i); sp.appendChild(document.createTextNode(s.name));
      if (s.bold) sp.style.fontWeight = "700";
      legend.appendChild(sp);
    });
  }

  /* ============================================================
     Matriz BCG
     ============================================================ */
  var bcgDone = false;
  function drawBcg() {
    if (bcgDone) return;
    bcgDone = true;
    var svg = document.getElementById("bcg-svg");
    var L = 50, T = 24, W = 560, H = 460, iw = W - L - 12, ih = H - T - 66;
    var midX = L + iw / 2, midY = T + ih / 2;

    var quads = [
      { x: L, y: T, w: iw / 2, h: ih / 2, fill: "#DDF7F2", label: "ESTRELLAS", sub: "Invertir para crecer" },
      { x: midX, y: T, w: iw / 2, h: ih / 2, fill: "#FDF0D4", label: "INTERROGANTES", sub: "Evaluar y probar" },
      { x: L, y: midY, w: iw / 2, h: ih / 2, fill: "#E3EEFB", label: "VACAS LECHERAS", sub: "Generan caja" },
      { x: midX, y: midY, w: iw / 2, h: ih / 2, fill: "#EEF1F5", label: "PERROS", sub: "Mantener o reorientar" }
    ];
    quads.forEach(function (q) {
      svg.appendChild(el("rect", { x: q.x, y: q.y, width: q.w, height: q.h, fill: q.fill, rx: 6, stroke: "#fff", "stroke-width": 3 }));
      svg.appendChild(el("text", { x: q.x + 14, y: q.y + 24, "font-size": 13, "font-weight": 800, fill: "#0E1A2B", "letter-spacing": "1.2", "font-family": "Bricolage Grotesque, sans-serif" }, q.label));
      svg.appendChild(el("text", { x: q.x + 14, y: q.y + 41, "font-size": 12, fill: "#5A6A7E", "font-family": "Instrument Sans, sans-serif" }, q.sub));
    });

    // Ejes
    svg.appendChild(el("text", { x: L + iw / 2, y: H - 30, "text-anchor": "middle", "font-size": 13, "font-weight": 600, fill: "#33445A", "font-family": "Instrument Sans, sans-serif" }, "Cuota de mercado relativa"));
    svg.appendChild(el("text", { x: L + 4, y: H - 10, "font-size": 12, fill: "#5A6A7E", "font-family": "Instrument Sans, sans-serif" }, "Alta"));
    svg.appendChild(el("text", { x: L + iw - 4, y: H - 10, "text-anchor": "end", "font-size": 12, fill: "#5A6A7E", "font-family": "Instrument Sans, sans-serif" }, "Baja"));
    var yl = el("text", { x: 14, y: T + ih / 2, "text-anchor": "middle", "font-size": 13, "font-weight": 600, fill: "#33445A", "font-family": "Instrument Sans, sans-serif", transform: "rotate(-90 14 " + (T + ih / 2) + ")" }, "Crecimiento del mercado");
    svg.appendChild(yl);

    // share: 0..1 (1 = alta cuota → izquierda); growth: 0..1 (1 = alto crecimiento → arriba)
    var items = [
      { n: "Facturación e inventario", cat: "Vaca lechera", share: 0.78, growth: 0.24, r: 34, color: "#5B9BE6",
        d: "Mercado maduro y demanda constante por la facturación electrónica obligatoria. Genera el flujo de caja base." },
      { n: "App para vendedores de TikTok", cat: "Estrella", share: 0.70, growth: 0.76, r: 30, color: "#2DD4BF",
        d: "Nicho en rápido crecimiento con pocos competidores locales. Requiere inversión para sostener el liderazgo." },
      { n: "IA para sistemas existentes", cat: "Interrogante", share: 0.26, growth: 0.73, r: 26, color: "#F5B342",
        d: "Mercado muy nuevo y con gran potencial. Hay que probar casos reales antes de apostar fuerte." },
      { n: "Turnos y reservas", cat: "Interrogante", share: 0.38, growth: 0.62, r: 22, color: "#F5B342",
        d: "Crecimiento medio-alto con clínicas, salones y consultorios. Aún sin participación consolidada." },
      { n: "Páginas web", cat: "Perro", share: 0.18, growth: 0.20, r: 18, color: "#9AA7B8",
        d: "Mercado saturado y con bajo margen. Se mantiene como puerta de entrada hacia los demás productos." }
    ];
    var list = document.getElementById("bcg-list");
    list.innerHTML = "";
    var bubbles = [], rows = [];

    items.forEach(function (it, i) {
      var cx = L + (1 - it.share) * iw, cy = T + (1 - it.growth) * ih;
      var g = el("g", { style: "cursor:pointer" });
      var c = el("circle", { cx: cx, cy: cy, r: 0, fill: it.color, "fill-opacity": .92, stroke: "#fff", "stroke-width": 3 });
      c.style.transition = "r .7s cubic-bezier(.2,.9,.3,1.3) " + (0.1 + i * 0.1) + "s";
      g.appendChild(c);
      g.appendChild(el("text", { x: cx, y: cy + 5, "text-anchor": "middle", "font-size": 15, "font-weight": 800, fill: "#0E1A2B", "font-family": "Bricolage Grotesque, sans-serif", "pointer-events": "none" }, i + 1));
      svg.appendChild(g);
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.setAttribute("r", it.r); c.style.r = it.r + "px"; }); });
      bubbles.push(c);

      var row = document.createElement("div");
      row.className = "bcg-item";
      row.innerHTML = '<div class="dot" style="background:' + it.color + '">' + (i + 1) + '</div><div><b>' + it.n + '</b><em>' + it.cat + '</em><p>' + it.d + '</p></div>';
      list.appendChild(row);
      rows.push(row);

      function on() { row.classList.add("hl"); c.setAttribute("stroke", "#0E1A2B"); }
      function off() { row.classList.remove("hl"); c.setAttribute("stroke", "#fff"); }
      g.addEventListener("mouseenter", on); g.addEventListener("mouseleave", off);
      row.addEventListener("mouseenter", on); row.addEventListener("mouseleave", off);
    });
  }

  // Si la página se abre ya en una pestaña concreta
  var active = document.querySelector(".an-tabs .tab-btn[aria-selected='true']");
  if (active && active.dataset.an === "oceano") drawCanvas();
  if (active && active.dataset.an === "bcg") drawBcg();
})();
