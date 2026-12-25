// Dashboard Netflix Global Top 10: line, doughnut, bar, scatter, filter, tabel.
(function () {
  "use strict";
  const D = NETFLIX_DATA;
  const COLORS = {
    "Films (English)": "#e50914",
    "Films (Non-English)": "#3db8ad",
    "TV (English)": "#f0b64a",
    "TV (Non-English)": "#6aa6ff"
  };
  const fmt = new Intl.NumberFormat("id-ID");
  const juta = v => fmt.format(Math.round(v / 1e6)) + " jt jam";

  if (typeof Chart !== "undefined") {
    Chart.defaults.font.family = "'Fira Sans', system-ui, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.color = "#a7a7b3";
    Chart.defaults.devicePixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  }


  let barChart, scatterChart;
  const hasChart = typeof Chart !== "undefined";
  const lineChart = hasChart && new Chart(document.getElementById("lineChart"), {
    type: "line",
    data: {
      labels: D.quarters,
      datasets: Object.keys(COLORS).map(cat => ({
        label: D.labels[cat], data: D.trend[cat], category: cat,
        borderColor: COLORS[cat],
        backgroundColor: ctx => {
          const { chart } = ctx, area = chart.chartArea;
          if (!area) return COLORS[cat] + "33";
          const g = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
          g.addColorStop(0, COLORS[cat] + "55"); g.addColorStop(1, COLORS[cat] + "00");
          return g;
        },
        fill: true, borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 5,
        pointHoverBackgroundColor: COLORS[cat], pointHoverBorderColor: "#fff", tension: 0.35
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${fmt.format(c.parsed.y)} juta jam` } } },
      scales: { y: { title: { display: true, text: "Juta jam tayang" }, grid: { color: "rgba(255,255,255,.08)" } }, x: { ticks: { maxTicksLimit: 11 }, grid: { display: false } } }
    }
  });

  const pieChart = hasChart && new Chart(document.getElementById("pieChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(COLORS).map(c => D.labels[c]),
      datasets: [{ data: Object.keys(COLORS).map(c => Math.round(D.share[c] / 1e6)), backgroundColor: Object.values(COLORS), borderColor: "#12151b", borderWidth: 3, hoverOffset: 10 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: "58%",
      plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: c => ` ${c.label}: ${fmt.format(c.parsed)} juta jam (${(c.parsed / (D.meta.totalHours / 1e6) * 100).toFixed(1).replace(".", ",")}%)` } } }
    }
  });

  function filtered(category) {
    return category === "all" ? D.top : (D.topByCategory[category] || []);
  }

  function renderBar(category) {
    renderBarRows(filtered(category), category === "all"
      ? "12 judul terpopuler sepanjang masa"
      : "12 judul terpopuler, " + D.labels[category]);
  }
  let barMetric = "hours", scatterMetric = "weeks", currentRows = D.top;
  function seasonRows() {
    return D.seasonTop.filter(t =>
      (formatSel === "all" || t.category.startsWith(formatSel)) &&
      (langSel === "all" || t.category.includes(`(${langSel})`)));
  }
  function renderBarRows(allRows, title) {
    currentRows = allRows;
    const sRows = [...seasonRows()].sort((a, b) => b[barMetric] - a[barMetric]);
    const rows = sRows.slice(0, 12);
    document.getElementById("barTitle").textContent = barMetric === "views" ? "Top 12 Judul menurut Views 2021-2026" : "Top 12 Judul menurut Jam Tayang 2021-2026";
    const foot = document.getElementById("barFoot");
    if (foot && rows[0]) foot.innerHTML = barMetric === "views"
      ? `<strong>${rows[0].title}</strong> memuncaki peringkat dengan <strong>${(rows[0].views / 1e6).toFixed(1).replace(".", ",")} juta views</strong> dan bertahan ${rows[0].weeks} minggu di Top 10.`
      : `<strong>${rows[0].title}</strong> memuncaki peringkat dengan <strong>${fmt.format(Math.round(rows[0].hours / 1e6))} juta jam tayang</strong> dan bertahan ${rows[0].weeks} minggu di Top 10.`;
    const config = {
      type: "bar",
      data: { labels: rows.map(t => t.title), datasets: [{ data: rows.map(t => Math.round(t[barMetric] / 1e6)), backgroundColor: rows.map(t => t.category.startsWith("Films") ? "#e50914" : COLORS[t.category]), borderRadius: 6 }] },
      options: {
        indexAxis: "y", responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${fmt.format(c.parsed.x)} juta ${barMetric === "views" ? "views" : "jam tayang"}` } } },
        scales: { x: { title: { display: true, text: barMetric === "views" ? "Juta views" : "Juta jam tayang" }, grid: { color: "rgba(255,255,255,.08)" } }, y: { grid: { display: false } } }
      }
    };
    if (!hasChart) return;
    if (barChart) { barChart.data = config.data; barChart.options = config.options; barChart.update(); }
    else barChart = new Chart(document.getElementById("barChart"), config);
  }

  function renderScatter(category) { renderScatterRows(filtered(category)); }
  function renderScatterRows(allRows) {
    const rows = seasonRows().slice(0, 90);
    const titleEl = document.getElementById("scatterTitle");
    if (titleEl) titleEl.textContent = scatterMetric === "runtime" ? "Durasi vs Views 2021-2026" : "Minggu di Top 10 vs Jam Tayang 2021-2026";
    const sFoot = document.getElementById("scatterFoot");
    const longest = [...rows].sort((a, b) => b.weeks - a.weeks)[0];
    if (sFoot && longest) sFoot.innerHTML = `<strong>${longest.title}</strong> mencatat daya tahan terlama pada filter ini dengan <strong>${longest.weeks} minggu</strong> di Top 10 Global.`;
    const config = {
      type: "scatter",
      data: { datasets: [
        { label: "Serial TV", data: rows.filter(t => t.category.startsWith("TV")).map(t => ({ x: scatterMetric === "runtime" ? t.runtime : t.weeks, y: Math.round((scatterMetric === "runtime" ? t.views : t.hours) / 1e6), title: t.title })), backgroundColor: "rgba(240,182,74,.85)", pointRadius: 5 },
        { label: "Film", data: rows.filter(t => t.category.startsWith("Films")).map(t => ({ x: scatterMetric === "runtime" ? t.runtime : t.weeks, y: Math.round((scatterMetric === "runtime" ? t.views : t.hours) / 1e6), title: t.title })), backgroundColor: "rgba(255,45,55,.9)", pointRadius: 5 }
      ] },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { position: "top", align: "start" }, tooltip: { callbacks: { label: c => ` ${c.raw.title}: ${c.parsed.x} ${scatterMetric === "runtime" ? "jam durasi" : "minggu"}, ${fmt.format(c.parsed.y)} juta ${scatterMetric === "runtime" ? "views" : "jam"}` } } },
        scales: {
          x: { title: { display: true, text: scatterMetric === "runtime" ? "Durasi, jam" : "Kumulatif Minggu di Top 10" }, grid: { color: "rgba(255,255,255,.08)" } },
          y: { title: { display: true, text: scatterMetric === "runtime" ? "Views, juta" : "Jam Tayang, juta jam" }, grid: { color: "rgba(255,255,255,.08)" } }
        }
      }
    };
    if (!hasChart) return;
    if (scatterChart) { scatterChart.data = config.data; scatterChart.options = config.options; scatterChart.update(); }
    else scatterChart = new Chart(document.getElementById("scatterChart"), config);
  }

  function renderTable(category, query) { renderTableRows(filtered(category), query); }
  function renderTableRows(allRows, query) {
    let rows = allRows;
    if (query) rows = rows.filter(t => t.title.toLowerCase().includes(query.toLowerCase()));
    rows = rows.slice(0, 20);
    document.getElementById("tableBody").innerHTML = rows.map((t, i) =>
      `<tr><td>${i + 1}</td><td><strong>${t.title}</strong></td><td><span class="badge ${t.category.startsWith("TV") ? "badge-tv" : "badge-film"}">${D.labels[t.category]}</span></td><td>${t.best}</td><td>${t.weeks}</td><td>${juta(t.hours)}</td><td>${t.views ? fmt.format(Math.round(t.views / 1e6)) + " jt" : "–"}</td></tr>`
    ).join("");
    document.getElementById("tableEmpty").hidden = rows.length > 0;
    document.getElementById("tableCount").textContent = rows.length + " judul teratas ditampilkan";
  }

  const select = document.getElementById("categorySelect");
  const search = document.getElementById("searchInput");
  function activeCategories() {
    return Object.keys(COLORS).filter(cat =>
      (formatSel === "all" || cat.startsWith(formatSel)) &&
      (langSel === "all" || cat.includes(`(${langSel})`)));
  }
  function updateTrendPie() {
    if (!hasChart) return;
    const cats = activeCategories();
    lineChart.data.datasets = cats.map(cat => ({
      label: D.labels[cat], data: D.trend[cat], category: cat,
      borderColor: COLORS[cat],
      backgroundColor: ctx => {
        const { chart } = ctx, area = chart.chartArea;
        if (!area) return COLORS[cat] + "33";
        const g = chart.ctx.createLinearGradient(0, area.top, 0, area.bottom);
        g.addColorStop(0, COLORS[cat] + "55"); g.addColorStop(1, COLORS[cat] + "00");
        return g;
      },
      fill: true, borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 5,
      pointHoverBackgroundColor: COLORS[cat], pointHoverBorderColor: "#fff", tension: 0.35
    }));
    lineChart.update();
    pieChart.data.labels = cats.map(c => D.labels[c]);
    pieChart.data.datasets[0].data = cats.map(c => Math.round(D.share[c] / 1e6));
    pieChart.data.datasets[0].backgroundColor = cats.map(c => COLORS[c]);
    pieChart.update();
    const total = cats.reduce((s, c) => s + D.share[c], 0);
    const topCat = cats.reduce((a, c) => D.share[c] > D.share[a] ? c : a, cats[0]);
    const note = document.getElementById("pieNote");
    if (note) note.textContent = cats.length === 4
      ? "Porsi jam tayang 2021 sampai 2026. TV Inggris paling besar, 41,8 persen."
      : `Menampilkan ${cats.map(c => D.labels[c]).join(" dan ")}. Total ${(total / 1e9).toFixed(1).replace(".", ",")} miliar jam, terbesar ${D.labels[topCat]}.`;
  }
  function refresh() {
    renderBar(select.value);
    renderScatter(select.value);
    renderTable(select.value, search.value.trim());
    updateTrendPie();
  }
  let formatSel = "all", langSel = "all";
  function applySegmented() {
    select.value = (formatSel === "all" || langSel === "all") ? "all" : `${formatSel} (${langSel})`;
    // format atau bahasa saja: saring dari data gabungan
    if ((formatSel === "all") !== (langSel === "all")) {
      const rows = activeCategories()
        .flatMap(cat => D.topByCategory[cat] || [])
        .sort((a, b) => b.hours - a.hours);
      renderBarRows(rows, "12 judul terpopuler, " + (formatSel === "all" ? (langSel === "English" ? "Inggris" : "Non-Inggris") : (formatSel === "Films" ? "Film" : "TV")));
      renderScatterRows(rows);
      renderTableRows(rows, search.value.trim());
      updateTrendPie();
      return;
    }
    refresh();
  }
  document.querySelectorAll("#formatSeg button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#formatSeg button").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); formatSel = b.dataset.format; applySegmented();
  }));
  document.querySelectorAll("#langSeg button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#langSeg button").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); langSel = b.dataset.lang; applySegmented();
  }));
  document.getElementById("resetFilter").addEventListener("click", () => {
    formatSel = "all"; langSel = "all";
    document.querySelectorAll(".segmented button").forEach(x => x.classList.toggle("active", x.dataset.format === "all" || x.dataset.lang === "all"));
    search.value = ""; select.value = "all"; refresh();
  });
  document.querySelectorAll("#barMetric button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#barMetric button").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); barMetric = b.dataset.metric; renderBarRows(currentRows, "");
    if (barChart) barChart.options = barChart.options;
  }));
  document.querySelectorAll("#scatterMetric button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll("#scatterMetric button").forEach(x => x.classList.remove("active"));
    b.classList.add("active"); scatterMetric = b.dataset.metric; renderScatterRows(currentRows);
  }));
  select.addEventListener("change", refresh);
  search.addEventListener("input", () => renderTable(select.value, search.value.trim()));
  refresh();


  // Poster asli judul teratas di hero
  const posterFiles = {
    "Stranger Things": "stranger-things", "Squid Game": "squid-game",
    "Bridgerton": "bridgerton", "Wednesday": "wednesday",
    "Love Is Blind": "love-is-blind", "The Night Agent": "the-night-agent",
    "Ginny & Georgia": "ginny-georgia", "You": "you"
  };
  const posterRow = document.getElementById("posterRow");
  if (posterRow) {
    posterRow.innerHTML = D.top.slice(0, 8).map((t, i) =>
      `<figure class="poster"><img src="assets/posters/${posterFiles[t.title]}.webp" alt="Poster ${t.title}" width="236" height="354" loading="${i < 4 ? "eager" : "lazy"}" decoding="async"><span class="poster-rank">${i + 1}</span><figcaption>${t.title}<small>${fmt.format(Math.round(t.hours / 1e6))} jt jam tayang</small></figcaption></figure>`).join("");
  }

  // Globe 3D ringan: proyeksi ortografik di canvas, tanpa library 3D
  (function globe() {
    const canvas = document.getElementById("globeCanvas");
    if (!canvas || !D.countries) return;
    const ctx = canvas.getContext("2d");
    const info = document.getElementById("globeInfo");
    let rot = -100 * Math.PI / 180, targetRot = null, hoverCountry = null, tilt = 0.32, zoom = 1, paused = false, metric = "unique", dragging = false, lastX = 0, lastY = 0, moved = 0;
    let visible = true, selected = null, pillars = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    function resize() {
      const r = canvas.parentElement.getBoundingClientRect();
      canvas.width = r.width * dpr; canvas.height = r.height * dpr;
    }
    resize(); window.addEventListener("resize", resize);
    function project(lon, lat, R, cx, cy) {
      const lam = lon * Math.PI / 180 + rot, phi = lat * Math.PI / 180;
      const x = Math.cos(phi) * Math.sin(lam);
      const y = Math.sin(phi) * Math.cos(tilt) - Math.cos(phi) * Math.cos(lam) * Math.sin(tilt);
      const z = Math.sin(phi) * Math.sin(tilt) + Math.cos(phi) * Math.cos(lam) * Math.cos(tilt);
      return { x: cx + R * x, y: cy - R * y, z };
    }
    function draw() {
      const W = canvas.width, H = canvas.height;
      const R = Math.min(W, H) * 0.36 * zoom, cx = W / 2, cy = H / 2;
      ctx.clearRect(0, 0, W, H);
      const grad = ctx.createRadialGradient(cx - R * .4, cy - R * .4, R * .1, cx, cy, R);
      grad.addColorStop(0, "#2b2b38"); grad.addColorStop(.7, "#14141c"); grad.addColorStop(1, "#0a0a10");
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = grad; ctx.fill();
      ctx.strokeStyle = "rgba(229,9,20,.5)"; ctx.lineWidth = 1.4 * dpr; ctx.stroke();
      ctx.lineWidth = .7 * dpr;
      for (const poly of D.landPolys) {
        const isSel = selected && poly.iso === selected.iso3;
        const isHover = hoverCountry && poly.iso === hoverCountry.iso3;
        ctx.fillStyle = isSel ? "rgba(229,9,20,.75)" : isHover ? "rgba(140,190,255,.75)" : "rgba(96,116,155,.55)";
        ctx.strokeStyle = isSel ? "rgba(255,120,130,.8)" : "rgba(160,180,220,.35)";
        let started = false; ctx.beginPath();
        for (const [lon, lat] of poly.pts) {
          const p = project(lon, lat, R, cx, cy);
          if (p.z <= 0) { started = false; continue; }
          if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y);
        }
        ctx.fill(); ctx.stroke();
      }
      for (const [lon, lat] of D.landDots) {
        const p = project(lon, lat, R, cx, cy);
        const alpha = Math.max(0, Math.min(.55, (p.z + .25) * .7));
        if (alpha <= .02) continue;
        ctx.fillStyle = `rgba(245,245,247,${alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.15 * dpr, 0, 7); ctx.fill();
      }
      pillars = [];
      const metricVal = c => metric === "unique" ? c.uniqueTitles : c.recordWeeks;
      const maxTop = Math.max(...D.countries.map(metricVal));
      const sorted = [...D.countries].map(c => ({ c, p: project(c.lon, c.lat, R, cx, cy) })).sort((a, b) => a.p.z - b.p.z);
      for (const { c, p } of sorted) {
        const h = (12 + 66 * metricVal(c) / maxTop) * dpr;
        const dx = (p.x - cx) / R, dy = (p.y - cy) / R;
        const tipX = p.x + dx * h, tipY = p.y + dy * h;
        const active = selected && selected.name === c.name;
        const fade = active ? 1 : Math.max(.14, Math.min(1, (p.z + .55) / 1.1));
        ctx.globalAlpha = fade;
        ctx.strokeStyle = active ? "#ffffff" : (c.recordCategory === "TV" ? "#f0b64a" : "#ff2d37");
        ctx.lineWidth = (active ? 3.4 : 2.2) * dpr;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(tipX, tipY); ctx.stroke();
        ctx.beginPath(); ctx.arc(tipX, tipY, (active ? 4.6 : 3.2) * dpr, 0, 7);
        ctx.fillStyle = active ? "#ffffff" : (c.recordCategory === "TV" ? "#f0b64a" : "#ff2d37"); ctx.fill();
        ctx.globalAlpha = 1;
        pillars.push({ c, x: tipX, y: tipY, z: p.z });
      }
    }
    function loop() {
      if (targetRot !== null && !dragging) {
        let diff = targetRot - rot;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        rot += diff * 0.08;
        if (Math.abs(diff) < 0.002) targetRot = null;
      } else if (visible && !dragging && !paused && !document.hidden) rot += 0.003;
      if (visible) draw();
      requestAnimationFrame(loop);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(canvas);
    }
    requestAnimationFrame(loop);
    canvas.addEventListener("pointerdown", e => { dragging = true; targetRot = null; moved = 0; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
    const tooltip = document.getElementById("globeTooltip");
    canvas.addEventListener("pointermove", e => {
      if (!dragging) {
        const rect = canvas.getBoundingClientRect();
        const mx = (e.clientX - rect.left) * dpr, my = (e.clientY - rect.top) * dpr;
        let best = null, bd = 1e9;
        for (const pl of pillars) { const d = Math.hypot(pl.x - mx, pl.y - my); if (d < bd) { bd = d; best = pl; } }
        if (best && bd < 70 * dpr && tooltip) {
          tooltip.hidden = false;
          tooltip.style.left = (e.clientX - rect.left + 14) + "px";
          tooltip.style.top = (e.clientY - rect.top + 14) + "px";
          hoverCountry = best.c;
          tooltip.innerHTML = metric === "unique"
            ? `<strong>${indoNames[best.c.name] || best.c.name}</strong><span>Judul TV: ${fmt.format(best.c.tvUnique)} judul</span><span>Judul Film: ${fmt.format(best.c.filmUnique)} judul</span>`
            : `<strong>${indoNames[best.c.name] || best.c.name}</strong><span>Rekor TV: ${best.c.tvRecord} minggu</span><span>Rekor Film: ${best.c.filmRecord} minggu</span>`;
          canvas.style.cursor = "pointer";
        } else { hoverCountry = null; if (tooltip) tooltip.hidden = true; canvas.style.cursor = "grab"; }
        return;
      }
      if (tooltip) tooltip.hidden = true;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      rot += dx * 0.005; tilt = Math.max(-1.1, Math.min(1.1, tilt + dy * 0.004));
      lastX = e.clientX; lastY = e.clientY;
    });
    canvas.addEventListener("pointerup", e => {
      dragging = false;
      if (moved > 6) return;
      const r = canvas.getBoundingClientRect();
      const mx = (e.clientX - r.left) * dpr, my = (e.clientY - r.top) * dpr;
      // 1) klik pilar
      let best = null, bestD = 70 * dpr;
      for (const p of pillars) {
        const d = Math.hypot(p.x - mx, p.y - my);
        if (d < bestD) { bestD = d; best = p.c; }
      }
      if (best) { selectCountry(best); return; }
      // 2) klik area daratan: balikkan proyeksi ke lon/lat, ambil negara terdekat
      const W = canvas.width, H = canvas.height;
      const R = Math.min(W, H) * 0.36 * zoom, cx = W / 2, cy = H / 2;
      const x = (mx - cx) / R, y = (cy - my) / R;
      const rho2 = x * x + y * y;
      if (rho2 > 1) return;
      const z = Math.sqrt(1 - rho2);
      const sinPhi = y * Math.cos(tilt) + z * Math.sin(tilt);
      const phi = Math.asin(Math.max(-1, Math.min(1, sinPhi)));
      const lam = Math.atan2(x, z * Math.cos(tilt) - y * Math.sin(tilt));
      const clickLat = phi * 180 / Math.PI;
      let clickLon = (lam - rot) * 180 / Math.PI;
      clickLon = ((clickLon + 540) % 360) - 180;
      let near = null, nearD = 1e9;
      for (const c of D.countries) {
        const dLon = Math.min(Math.abs(c.lon - clickLon), 360 - Math.abs(c.lon - clickLon));
        const d = Math.hypot(dLon * Math.cos(clickLat * Math.PI / 180), c.lat - clickLat);
        if (d < nearD) { nearD = d; near = c; }
      }
      if (near && nearD < 14) selectCountry(near);
    });
    const flagEmoji = iso => iso.replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
    const indoNames = { Indonesia: "Indonesia", "South Korea": "Korea Selatan", Japan: "Jepang", "United States": "Amerika Serikat", "United Kingdom": "Inggris Raya", India: "India", Brazil: "Brasil" };
    function selectCountry(c) {
      selected = c;
      paused = true; const pb=document.getElementById("globePause"); if(pb) pb.textContent="▶";
      const latTxt = Math.abs(c.lat).toFixed(1).replace(".", ",") + "°" + (c.lat < 0 ? "S" : "N");
      const lonTxt = Math.abs(c.lon).toFixed(1).replace(".", ",") + "°" + (c.lon < 0 ? "W" : "E");
      const detail = document.getElementById("globeDetail");
      if (detail) detail.innerHTML = `
        <div class="country-head"><span class="country-flag">${flagEmoji(c.iso)}</span>
          <div><h3>${indoNames[c.name] || c.name}</h3><p class="country-coords">${latTxt} ${lonTxt}</p></div>
          <span class="period-badge">2021-2026</span></div>
        <div class="country-stats">
          <div><p>Judul Unik Top 10</p><strong>${fmt.format(c.uniqueTitles)} judul</strong></div>
          <div><p>Rekor Bertahan</p><strong>${c.recordWeeks} minggu</strong></div>
        </div>
        <p class="top5-title">Judul Terlama di ${indoNames[c.name] || c.name}</p>
        ${c.top5.map((t, i) => `<div class="top5-row"><span class="rank">#${i + 1}</span><span class="ttl">${t.title}</span><span class="badge ${t.category === "TV" ? "badge-tv" : "badge-film"}">${t.category}</span><span class="wks">${t.weeks} mgg</span></div>`).join("")}`;
      document.querySelectorAll(".chip").forEach(ch => ch.classList.toggle("active", ch.dataset.name === c.name));
    }
    const zi = document.getElementById("globeZoomIn"), zo = document.getElementById("globeZoomOut"), pz = document.getElementById("globePause");
    if (zi) zi.addEventListener("click", () => { zoom = Math.min(1.45, zoom + 0.12); });
    if (zo) zo.addEventListener("click", () => { zoom = Math.max(0.7, zoom - 0.12); });
    if (pz) pz.addEventListener("click", () => { paused = !paused; pz.textContent = paused ? "▶" : "⏸"; });
    document.querySelectorAll("#globeMetric button").forEach(b => b.addEventListener("click", () => {
      document.querySelectorAll("#globeMetric button").forEach(x => x.classList.remove("active"));
      b.classList.add("active"); metric = b.dataset.metric;
      const title = document.getElementById("globeTitle");
      if (title) title.textContent = metric === "unique" ? "Peta 3D 94 Negara: Judul Unik 2021-2026" : "Peta 3D 94 Negara: Rekor Minggu 2021-2026";
    }));
    const chips = document.getElementById("countryChips");
    if (chips) {
      const featured = ["Indonesia", "South Korea", "Japan", "United States", "United Kingdom", "India", "Brazil"];
      chips.innerHTML = featured.map(name => `<button class="chip" data-name="${name}">${indoNames[name] || name}</button>`).join("");
      chips.addEventListener("click", e => {
        const btn = e.target.closest(".chip");
        if (!btn) return;
        const c = D.countries.find(x => x.name === btn.dataset.name);
        if (c) selectCountry(c);
      });
    }
    const idn = D.countries.find(c => c.name === "Indonesia");
    if (idn) selectCountry(idn);
  })();


  // Tilt 3D ringan mengikuti kursor, mati di sentuh dan reduced motion
  if (window.matchMedia("(hover: hover)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".hero, .kpi, .insight, .method-card").forEach(el => {
      const max = el.classList.contains("hero") ? 2.2 : 5;
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5;
        const y = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateY(${x * max}deg) rotateX(${-y * max}deg)`;
        const n = el.querySelector(".hero-n");
        if (n) n.style.transform = `translateY(-54%) skewX(-6deg) translate(${x * -18}px, ${y * -12}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }
  // Menu navbar aktif mengikuti posisi scroll
  const navLinks = document.querySelectorAll(".masthead nav a");
  if ("IntersectionObserver" in window && navLinks.length) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ["overview", "chart", "globe", "tabel", "sumber"].forEach(id => {
      const el = document.getElementById(id);
      if (el) spy.observe(el);
    });
  }

  // Count-up KPI
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll("[data-count]").forEach(el => {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || "0", 10);
      let start = null;
      function step(ts) {
        if (!start) start = ts;
        const p = Math.min((ts - start) / 1100, 1);
        const v = target * (1 - Math.pow(1 - p, 3));
        el.textContent = dec ? v.toFixed(dec).replace(".", ",") : fmt.format(Math.round(v));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // Reveal saat scroll
  const targets = document.querySelectorAll(".kpi, .card, .insight");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    targets.forEach(el => el.classList.add("reveal"));
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    targets.forEach(el => io.observe(el));
  }

  // Animasi berhenti saat tab disembunyikan
  document.addEventListener("visibilitychange", () => {
    document.documentElement.classList.toggle("anim-paused", document.hidden);
  });
})();
