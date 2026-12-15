/* yilongchen.com — progressive enhancements. Every page still works without JS. */
(function () {
  "use strict";

  window.__siteReady = true;
  var root = document.documentElement;
  var body = document.body;
  var T = {};
  try { T = JSON.parse(document.getElementById("i18n").textContent); } catch (e) {}
  var isCN = body.getAttribute("data-lang") !== "en";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var el = function (tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  };

  /* ---------- theme toggle ---------- */
  var themeBtn = $("#theme-toggle");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var cur = root.getAttribute("data-theme");
      if (!cur) cur = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      var next = cur === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
    });
  }

  /* ---------- mobile menu ---------- */
  var menuBtn = $("#menu-btn"), links = $("#nav-links");
  if (menuBtn && links) {
    menuBtn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) {
      if (!links.contains(e.target) && !menuBtn.contains(e.target)) {
        links.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- scroll: progress bar, nav border, back-to-top ---------- */
  var bar = $(".progress span"), nav = $(".nav"), toTop = $(".to-top");
  function onScroll() {
    var h = root.scrollHeight - root.clientHeight;
    var y = window.scrollY || root.scrollTop;
    if (bar) bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    if (nav) nav.classList.toggle("scrolled", y > 8);
    if (toTop) toTop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  // The nav is sticky, so jumping to "#top" would not move; scroll the window instead.
  if (toTop) {
    toTop.addEventListener("click", function (e) {
      e.preventDefault();
      if ("scrollBehavior" in root.style) window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
      else window.scrollTo(0, 0); // older browsers without smooth scrolling
    });
  }

  /* ---------- reveal on scroll ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("in");
        if (en.target._onIn) en.target._onIn();
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function watch(node, cb) {
    if (cb) node._onIn = cb;
    if (io) io.observe(node); else { node.classList.add("in"); if (cb) cb(); }
  }
  $$(".reveal").forEach(function (n) { watch(n); });

  /* ---------- count-up numbers ---------- */
  $$(".count").forEach(function (n) {
    var to = parseInt(n.getAttribute("data-to"), 10) || 0;
    var suffix = n.getAttribute("data-suffix") || "";
    if (reduceMotion || to === 0) return;
    n.textContent = "0" + suffix;
    watch(n, function () {
      var start = null, dur = 1400;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        n.textContent = Math.round(to * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  });

  /* ---------- hero photo tilt ---------- */
  var frame = $(".hero-photo .frame");
  if (frame && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    var hp = frame.parentNode;
    hp.addEventListener("mousemove", function (e) {
      var r = hp.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.setProperty("--ry", (x * 12).toFixed(2) + "deg");
      frame.style.setProperty("--rx", (-y * 12).toFixed(2) + "deg");
    });
    hp.addEventListener("mouseleave", function () {
      frame.style.setProperty("--ry", "0deg");
      frame.style.setProperty("--rx", "0deg");
    });
  }

  /* ---------- hero network animation (nodes = data, links = relations) ---------- */
  var cv = $("#net");
  if (cv && cv.getContext && !reduceMotion) {
    var ctx = cv.getContext("2d"), pts = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var mouse = { x: -9999, y: -9999 };
    var colorNode = "79,70,229", colorLink = "13,148,136";
    function readColors() {
      var cs = getComputedStyle(root);
      colorNode = cs.getPropertyValue("--net-node").trim() || colorNode;
      colorLink = cs.getPropertyValue("--net-link").trim() || colorLink;
    }
    function resize() {
      var r = cv.getBoundingClientRect();
      W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(90, (W * H) / 14000));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35, r: Math.random() * 1.8 + 0.8 });
      }
      readColors();
    }
    var visible = true;
    function frameLoop() {
      if (visible) {
        ctx.clearRect(0, 0, W, H);
        var maxD = 130;
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          var mdx = p.x - mouse.x, mdy = p.y - mouse.y, md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 120) { p.x += mdx / md * 0.8; p.y += mdy / md * 0.8; }
          for (var j = i + 1; j < pts.length; j++) {
            var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
            if (d < maxD) {
              ctx.strokeStyle = "rgba(" + colorLink + "," + (0.22 * (1 - d / maxD)).toFixed(3) + ")";
              ctx.lineWidth = 1;
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
          ctx.fillStyle = "rgba(" + colorNode + ",0.55)";
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
        }
      }
      requestAnimationFrame(frameLoop);
    }
    resize();
    window.addEventListener("resize", resize);
    cv.parentNode.addEventListener("mousemove", function (e) {
      var r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    cv.parentNode.addEventListener("mouseleave", function () { mouse.x = mouse.y = -9999; });
    if (themeBtn) themeBtn.addEventListener("click", function () { setTimeout(readColors, 0); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(cv);
    }
    requestAnimationFrame(frameLoop);
  }

  /* ---------- lightbox for images inside content ---------- */
  var lb = null;
  function openLightbox(src, alt) {
    if (!lb) {
      lb = el("div", "lightbox");
      lb.appendChild(el("img"));
      lb.addEventListener("click", function () { lb.classList.remove("open"); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") lb.classList.remove("open"); });
      body.appendChild(lb);
    }
    var img = lb.querySelector("img");
    img.src = src; img.alt = alt || "";
    requestAnimationFrame(function () { lb.classList.add("open"); });
  }
  $$(".prose img").forEach(function (img) {
    img.loading = "lazy";
    img.addEventListener("click", function () { openLightbox(img.src, img.alt); });
  });

  var content = $("#content");

  /* ---------- publications ---------- */
  var ME = /Yilong Chen|陈一龙/;
  function analyzePub(li) {
    var strong = $$("strong", li).filter(function (s) { return ME.test(s.textContent); })[0];
    var text = li.textContent.replace(/^\s+/, "");
    var first = text.search(ME) === 0;
    var marks = "";
    if (strong) {
      marks = strong.textContent;
      var sib = strong.nextSibling;
      while (sib && sib.nodeType === 3 && !sib.textContent.trim()) sib = sib.nextSibling;
      if (sib && sib.nodeName === "SUP") marks += sib.textContent;
    }
    return { first: first && marks.indexOf("#") < 0, cofirst: marks.indexOf("#") >= 0, corr: marks.indexOf("*") >= 0 };
  }

  if (body.classList.contains("page-publications") && content) {
    var groups = [];
    $$("h3", content).forEach(function (h) {
      if (h.closest(".books")) return; // books are listed separately, not per year
      var ul = h.nextElementSibling;
      while (ul && ul.tagName !== "UL" && ul.tagName !== "H3") ul = ul.nextElementSibling;
      if (!ul || ul.tagName !== "UL") return;
      ul.classList.add("pubs");
      groups.push({ h: h, ul: ul, year: h.textContent.trim(), items: $$(":scope > li", ul) });
    });
    var all = [];
    groups.forEach(function (g) { g.items.forEach(function (li) { all.push({ li: li, g: g }); }); });
    var total = all.length;
    all.forEach(function (o, i) {
      var li = o.li, a = analyzePub(li);
      o.key = (a.first || a.cofirst);
      o.text = li.textContent.toLowerCase();
      li.setAttribute("data-no", total - i);
      if (o.key) li.classList.add("first");
      var badges = [];
      if (a.first) badges.push('<span class="badge first">' + T.pubs.first_badge + "</span>");
      if (a.cofirst) badges.push('<span class="badge first">' + T.pubs.cofirst_badge + "</span>");
      if (a.corr) badges.push('<span class="badge corr">' + T.pubs.corr_badge + "</span>");
      if (badges.length) li.appendChild(el("div", "badges", badges.join("")));
    });

    // Toolbar: per-year chart + search + filters
    var tools = el("div", "pub-tools");
    var chart = el("div", "pub-chart");
    var max = Math.max.apply(null, groups.map(function (g) { return g.items.length; }).concat([1]));
    var keyN = all.filter(function (o) { return o.key; }).length;
    chart.appendChild(el("div", "pub-chart-head",
      "<span>" + T.pubs.per_year + "</span><span class=\"legend\"><span><i style=\"background:var(--grad)\"></i>" + T.pubs.first +
      " · " + keyN + "</span><span><i style=\"background:color-mix(in srgb, var(--accent-2) 30%, transparent)\"></i>" + T.pubs.all + " · " + total + "</span></span>"));
    var bars = el("div", "bars");
    groups.slice().reverse().forEach(function (g) {
      var k = g.items.filter(function (li) { return li.classList.contains("first"); }).length;
      var b = el("button", "bar");
      b.type = "button";
      b.setAttribute("data-year", g.year);
      b.title = g.year + ": " + g.items.length;
      var h = (g.items.length / max) * 120;
      b.innerHTML = '<span class="n">' + g.items.length + '</span><span class="col" style="height:' + h + 'px">' +
        '<span class="seg-a" style="height:' + (k / g.items.length * 100) + '%"></span><span class="seg-b" style="flex:1"></span></span><span class="y">' + g.year + "</span>";
      bars.appendChild(b);
    });
    chart.appendChild(bars);
    tools.appendChild(chart);

    var filter = el("div", "pub-filter");
    filter.innerHTML = '<label class="search"><svg><use href="#i-search"/></svg><input type="search" placeholder="' + T.pubs.search + '" aria-label="' + T.pubs.search + '"></label>' +
      '<button type="button" class="chip on" data-f="all">' + T.pubs.all + '</button>' +
      '<button type="button" class="chip" data-f="key">' + T.pubs.first + '</button>' +
      '<span class="pub-count"><b>' + total + "</b> " + T.pubs.shown + "</span>";
    tools.appendChild(filter);
    var none = el("div", "pub-none", T.pubs.none);
    none.hidden = true;

    var artHead = $(".articles-head h2", content);
    if (artHead) artHead.setAttribute("data-count", total);
    var firstH = groups.length ? groups[0].h : null;
    if (firstH) { content.insertBefore(tools, firstH); content.insertBefore(none, firstH); }
    watch(chart, function () { chart.classList.add("in"); });

    var state = { q: "", f: "all", year: null };
    var input = $("input", filter), countEl = $(".pub-count b", filter);
    function apply() {
      var shown = 0, q = state.q.trim().toLowerCase();
      all.forEach(function (o) {
        var ok = (!q || o.text.indexOf(q) >= 0) && (state.f === "all" || o.key) && (!state.year || o.g.year === state.year);
        o.li.hidden = !ok;
        if (ok) shown++;
      });
      groups.forEach(function (g) {
        var vis = g.items.filter(function (li) { return !li.hidden; }).length;
        g.h.hidden = g.ul.hidden = vis === 0;
        g.h.setAttribute("data-count", vis);
      });
      countEl.textContent = shown;
      none.hidden = shown > 0;
      bars.classList.toggle("filtered", !!state.year);
      $$(".bar", bars).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-year") === state.year); });
    }
    input.addEventListener("input", function () { state.q = input.value; apply(); });
    $$(".chip", filter).forEach(function (c) {
      c.addEventListener("click", function () {
        state.f = c.getAttribute("data-f");
        $$(".chip", filter).forEach(function (x) { x.classList.toggle("on", x === c); });
        apply();
      });
    });
    $$(".bar", bars).forEach(function (b) {
      b.addEventListener("click", function () {
        var y = b.getAttribute("data-year");
        state.year = state.year === y ? null : y;
        apply();
      });
    });
    apply();
  }

  /* ---------- latest publications on the home page ---------- */
  var latest = $("#latest");
  if (latest && window.fetch && window.DOMParser) {
    fetch(latest.getAttribute("data-src")).then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (html) {
      var doc = new DOMParser().parseFromString(html, "text/html");
      var items = $$("#content > h3 + ul > li", doc).slice(0, 3);
      if (!items.length) return;
      var ol = $(".latest-list", latest);
      items.forEach(function (li, i) {
        var n = el("li", "card reveal", li.innerHTML);
        n.style.setProperty("--d", i);
        ol.appendChild(n);
        watch(n);
      });
      latest.hidden = false;
    }).catch(function () {});
  }

  /* ---------- fundings: cards + timeline ---------- */
  if (body.classList.contains("page-fundings") && content) {
    // Level comes from the section heading above each list; it drives colour and order.
    var LEVELS = [
      { re: /国家|national/i, cls: "lv1" },
      { re: /省部|provincial/i, cls: "lv2" },
      { re: /厅局|市|municipal|departmental/i, cls: "lv3" },
      { re: /校|院|institution/i, cls: "lv4" }
    ];
    var levelOf = function (text) {
      for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].re.test(text)) return i;
      return -1;
    };
    var reCN = /^([^《·]+?)\s*(?:·\s*([^《]+?))?\s*《(.+)》\s*[(（](.+?)[)）]\s*[，,]\s*(.+?)\s*[，,]\s*(\d{4})\.(\d{1,2})\s*[-–]\s*(\d{4})\.(\d{1,2})/;
    var reEN = /^(\d{4})\.(\d{1,2})\s*[-–]\s*(\d{4})\.(\d{1,2}):\s*(.+?),\s*Fund(?:ed with|ing)\s*(\S+)\s*by\s*(.+?)\s*\(Grant No\.\s*(.+?)\)\s*$/;
    var projects = [];
    $$("ul", content).forEach(function (ul) {
      var lis = $$(":scope > li", ul), parsed = [];
      var head = ul.previousElementSibling;
      while (head && head.tagName !== "H3") head = head.previousElementSibling;
      var lv = head ? levelOf(head.textContent) : -1;
      if (head && lv >= 0) { head.classList.add("lv-head", LEVELS[lv].cls); head.setAttribute("data-count", lis.length); }
      lis.forEach(function (li) {
        var s = li.textContent.trim(), m, p = null;
        if ((m = s.match(reCN))) p = { agency: m[1], kind: m[2], title: m[3], grant: m[4], amount: m[5], s: +m[6] + (m[7] - 1) / 12, e: +m[8] + m[9] / 12, period: m[6] + "." + m[7] + " – " + m[8] + "." + m[9] };
        else if ((m = s.match(reEN))) p = { agency: m[7], kind: "", title: m[5], grant: m[8], amount: m[6], s: +m[1] + (m[2] - 1) / 12, e: +m[3] + m[4] / 12, period: m[1] + "." + m[2] + " – " + m[3] + "." + m[4] };
        if (p) { p.li = li; p.lv = lv; p.level = head ? head.textContent.trim() : ""; parsed.push(p); }
      });
      if (!parsed.length || parsed.length !== lis.length) return; // leave unknown formats untouched
      ul.classList.add("funds");
      if (lv >= 0) ul.classList.add(LEVELS[lv].cls);
      parsed.forEach(function (p) {
        var now = new Date(), t = now.getFullYear() + now.getMonth() / 12;
        var pct = Math.max(0, Math.min(1, (t - p.s) / (p.e - p.s))) * 100;
        p.li.innerHTML =
          '<div class="f-top"><span class="f-level">' + p.level + '</span><span class="f-period">' + p.period + "</span></div>" +
          '<div class="f-agency">' + p.agency + (p.kind ? " · " + p.kind : "") + "</div>" +
          '<div class="f-title">' + p.title + "</div>" +
          '<div class="f-bar" title="' + Math.round(pct) + '%"><i style="width:' + pct + '%"></i></div>' +
          '<div class="f-meta"><b>' + p.amount + "</b><code>" + T.funds.grant + " " + p.grant + "</code></div>";
        projects.push(p);
      });
    });

    // Hide section headings that have no projects listed yet (e.g. an empty "PI" section).
    $$("h3", content).forEach(function (h) {
      var n = h.nextElementSibling;
      while (n && n.tagName === "HR") n = n.nextElementSibling;
      if (!n || n.tagName === "H3") {
        h.hidden = true;
        var hr = h.nextElementSibling;
        if (hr && hr.tagName === "HR") hr.hidden = true;
      }
    });

    if (projects.length) {
      var minY = Math.floor(Math.min.apply(null, projects.map(function (p) { return p.s; })));
      var maxY = Math.ceil(Math.max.apply(null, projects.map(function (p) { return p.e; })));
      var span = maxY - minY || 1;
      var pos = function (v) { return ((v - minY) / span * 100) + "%"; };
      var g = el("div", "gantt");
      var inner = el("div", "gantt-inner");
      var axis = el("div", "gantt-axis"), rows = el("div", "gantt-rows");
      for (var y = minY; y <= maxY; y++) {
        var lab = el("span", null, y); lab.style.left = pos(y); axis.appendChild(lab);
        var gl = el("i", "gantt-grid"); gl.style.left = pos(y); rows.appendChild(gl);
      }
      // Rows grouped by level (most important first), then by start date.
      projects.slice().sort(function (a, b) { return (a.lv - b.lv) || (a.s - b.s); }).forEach(function (p, i) {
        var row = el("div", "gantt-row"), b = el("div", "gantt-bar " + (p.lv >= 0 ? LEVELS[p.lv].cls : ""), p.grant);
        b.style.left = pos(p.s);
        b.style.width = ((p.e - p.s) / span * 100) + "%";
        b.style.transitionDelay = (i * 70) + "ms";
        b.title = p.title + " (" + p.period + ")";
        b.addEventListener("mouseenter", function () { p.li.classList.add("hl"); });
        b.addEventListener("mouseleave", function () { p.li.classList.remove("hl"); });
        b.addEventListener("click", function () { p.li.scrollIntoView({ behavior: "smooth", block: "center" }); });
        p.li.addEventListener("mouseenter", function () { b.classList.add("hl"); });
        p.li.addEventListener("mouseleave", function () { b.classList.remove("hl"); });
        row.appendChild(b); rows.appendChild(row);
      });
      var nowD = new Date(), nowV = nowD.getFullYear() + nowD.getMonth() / 12;
      if (nowV > minY && nowV < maxY) {
        var today = el("div", "gantt-today"); today.style.left = pos(nowV); today.setAttribute("data-label", T.funds.today); rows.appendChild(today);
      }
      inner.appendChild(axis); inner.appendChild(rows);
      var legend = [];
      $$("h3.lv-head", content).forEach(function (h) {
        var c = LEVELS[levelOf(h.textContent)].cls;
        legend.push('<span><i class="' + c + '"></i>' + h.textContent.trim() + " · " + h.getAttribute("data-count") + "</span>");
      });
      g.appendChild(el("div", "gantt-title", "<span>" + T.funds.timeline + '</span><span class="gantt-legend">' + legend.join("") + "</span>"));
      g.appendChild(inner);
      var anchor = $("h3", content) || content.firstChild;
      content.insertBefore(g, anchor);
      watch(g, function () { g.classList.add("in"); });
    }
  }

  /* ---------- patents: group each heading with its details into a card ---------- */
  if (body.classList.contains("page-patents") && content) {
    $$("h5", content).forEach(function (h) {
      var box = h.nextElementSibling;
      if (!box || !box.classList.contains("piccontainer")) return;
      var a = $("a[name]", h), name = a ? a.getAttribute("name") : "";
      var isPatent = /^(专利|Patent)/.test(name);
      var card = el("section", "ip-card reveal " + (isPatent ? "pat" : "sw"));
      if (name) card.id = name;
      h.setAttribute("data-kind", isPatent ? (isCN ? "发明专利" : "Patent") : (isCN ? "软件著作权" : "Software"));
      h.parentNode.insertBefore(card, h);
      card.appendChild(h);
      card.appendChild(box);
      watch(card);
    });
  }
})();
