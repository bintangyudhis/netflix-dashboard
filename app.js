// Dashboard Netflix Global Top 10: line, doughnut, bar, scatter, filter, tabel.
(function () {
  "use strict";
  const D = NETFLIX_DATA;
  const COLORS = {
    "Films (English)": "#e50914",
    "Films (Non-English)": "#f97316",
    "TV (English)": "#0284c7",
    "TV (Non-English)": "#0f766e"
  };
  const fmt = new Intl.NumberFormat("id-ID");
  const juta = v => fmt.format(Math.round(v / 1e6)) + " jt jam";

  if (typeof Chart !== "undefined") {
    Chart.defaults.font.family = "'Fira Sans', system-ui, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.devicePixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  }

  // Strip judul berjalan
  const stripTitles = ["Stranger Things", "Squid Game", "Wednesday", "Bridgerton", "Money Heist", "KPop Demon Hunters", "The Night Agent", "Emily in Paris"];
  const track = document.getElementById("logoTrack");
  const items = stripTitles.map(t => `<span class="logo-item"><b>▶</b> ${t}</span>`).join("");
  track.innerHTML = items + items + items + items;

  let barChart, scatterChart;
  const hasChart = typeof Chart !== "undefined";
  const lineChart = hasChart && new Chart(document.getElementById("lineChart"), {
    type: "line",
    data: {
      labels: D.quarters,
      datasets: Object.keys(COLORS).map(cat => ({
        label: D.labels[cat], data: D.trend[cat],
        borderColor: COLORS[cat], backgroundColor: COLORS[cat],
        borderWidth: 2.5, pointRadius: 0, pointHoverRadius: 4, tension: 0.35
      }))
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${fmt.format(c.parsed.y)} juta jam` } } },
      scales: { y: { title: { display: true, text: "Juta jam tayang" }, grid: { color: "rgba(12,45,72,.08)" } }, x: { ticks: { maxTicksLimit: 11 }, grid: { display: false } } }
    }
  });

  const pieChart = hasChart && new Chart(document.getElementById("pieChart"), {
    type: "doughnut",
    data: {
      labels: Object.keys(COLORS).map(c => D.labels[c]),
      datasets: [{ data: Object.keys(COLORS).map(c => Math.round(D.share[c] / 1e6)), backgroundColor: Object.values(COLORS), borderColor: "#fff", borderWidth: 3 }]
    },
    options: {
      responsive: true, maintainAspectRatio: false, cutout: "58%",
      plugins: { legend: { position: "bottom" }, tooltip: { callbacks: { label: c => ` ${c.label}: ${fmt.format(c.parsed)} juta jam (${(c.parsed / (D.meta.totalHours / 1e6) * 100).toFixed(1).replace(".", ",")}%)` } } }
    }
  });

  function filtered(category) {
    return category === "all" ? D.top : D.top.filter(t => t.category === category);
  }

  function renderBar(category) {
    const rows = filtered(category).slice(0, 12);
    document.getElementById("barTitle").textContent = category === "all"
      ? "12 judul terpopuler sepanjang masa"
      : "12 judul terpopuler, " + D.labels[category];
    const config = {
      type: "bar",
      data: { labels: rows.map(t => t.title), datasets: [{ data: rows.map(t => Math.round(t.hours / 1e6)), backgroundColor: rows.map(t => COLORS[t.category]), borderRadius: 8 }] },
      options: {
        indexAxis: "y", responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${fmt.format(c.parsed.x)} juta jam tayang` } } },
        scales: { x: { title: { display: true, text: "Juta jam tayang" }, grid: { color: "rgba(12,45,72,.08)" } }, y: { grid: { display: false } } }
      }
    };
    if (!hasChart) return;
    if (barChart) { barChart.data = config.data; barChart.update(); }
    else barChart = new Chart(document.getElementById("barChart"), config);
  }

  function renderScatter(category) {
    const rows = filtered(category).slice(0, 60);
    const config = {
      type: "scatter",
      data: { datasets: [{ label: "Judul", data: rows.map(t => ({ x: t.weeks, y: Math.round(t.hours / 1e6), title: t.title })), backgroundColor: rows.map(t => COLORS[t.category] + "cc"), pointRadius: 5 }] },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.raw.title}: ${c.parsed.x} minggu, ${fmt.format(c.parsed.y)} juta jam` } } },
        scales: {
          x: { title: { display: true, text: "Minggu di Top 10" }, grid: { color: "rgba(12,45,72,.08)" } },
          y: { title: { display: true, text: "Juta jam tayang" }, grid: { color: "rgba(12,45,72,.08)" } }
        }
      }
    };
    if (!hasChart) return;
    if (scatterChart) { scatterChart.data = config.data; scatterChart.update(); }
    else scatterChart = new Chart(document.getElementById("scatterChart"), config);
  }

  function renderTable(category, query) {
    let rows = filtered(category);
    if (query) rows = rows.filter(t => t.title.toLowerCase().includes(query.toLowerCase()));
    rows = rows.slice(0, 20);
    document.getElementById("tableBody").innerHTML = rows.map((t, i) =>
      `<tr><td>${i + 1}</td><td><strong>${t.title}</strong></td><td>${D.labels[t.category]}</td><td>${t.best}</td><td>${t.weeks}</td><td>${juta(t.hours)}</td><td>${t.views ? fmt.format(Math.round(t.views / 1e6)) + " jt" : "–"}</td></tr>`
    ).join("");
    document.getElementById("tableEmpty").hidden = rows.length > 0;
    document.getElementById("tableCount").textContent = rows.length + " judul teratas ditampilkan";
  }

  const select = document.getElementById("categorySelect");
  const search = document.getElementById("searchInput");
  function refresh() {
    renderBar(select.value);
    renderScatter(select.value);
    renderTable(select.value, search.value.trim());
  }
  select.addEventListener("change", refresh);
  search.addEventListener("input", () => renderTable(select.value, search.value.trim()));
  refresh();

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
