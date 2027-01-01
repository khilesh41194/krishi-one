(() => {
  const CSS = `
    #ko-browser-view{position:fixed;inset:0;z-index:2147483647;background:#f8fafc;overflow-y:auto;padding:14px;color:#0f172a;font-family:system-ui,sans-serif}
    #ko-top{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#1e3a8a;color:#fff;padding:10px 14px;border-radius:10px;margin-bottom:14px;position:sticky;top:0;z-index:5}
    #ko-back{background:#fff;color:#1e3a8a;border:0;border-radius:8px;padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer;flex-shrink:0}
    #ko-title{font-size:15px;font-weight:700;margin:0;text-align:right}
    .ko-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin-bottom:16px}
    .ko-tile{background:#fff;border:2px solid #1e3a8a;border-radius:10px;padding:14px;text-align:left;cursor:pointer;font-weight:700;color:#1e3a8a}
    .ko-sheet{background:#fff;border:2px solid #1e3a8a;border-radius:10px;padding:14px;margin-bottom:20px}
    .ko-note{background:#fef9c3;border-left:4px solid #ca8a04;padding:9px 10px;font-size:12.5px;margin:10px 0}
    .ko-sec{font-size:15px;color:#1e3a8a;margin:14px 0 6px}
    .ko-wrap{overflow-x:auto}
    .ko-tbl{width:100%;border-collapse:collapse;min-width:600px;font-size:12.5px}
    .ko-tbl th{background:#1e3a8a;color:#fff;padding:7px 8px;border:1px solid #cbd5e1;text-align:left}
    .ko-tbl td{padding:7px 8px;border:1px solid #cbd5e1;vertical-align:top}
    .ko-hide{opacity:0 !important;pointer-events:none !important}
  `;
  if (!document.getElementById("ko-browser-style")) {
    const s = document.createElement("style");
    s.id = "ko-browser-style";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  let rootIndex = null;
  let activeCrop = null;
  let activeTab = null;
  let hiddenPopup = null;
  const cache = new Map();

  const fetchJson = async (url) => {
    if (cache.has(url)) return cache.get(url);
    const r = await fetch(`${url}?v=${Date.now()}`, { cache: "no-store" });
    if (!r.ok) return null;
    const d = await r.json();
    cache.set(url, d);
    return d;
  };

  const getRootIndex = async () => rootIndex || (rootIndex = await fetchJson("./crops/index.json"));

  const detectCrop = (text, idx) => {
    if (!text || !idx) return null;
    const low = text.toLowerCase();
    for (const [key, cfg] of Object.entries(idx)) {
      const terms = (cfg && cfg.match) || [key];
      if (terms.some((t) => low.includes(String(t).toLowerCase()))) return key;
    }
    return null;
  };

  const findCloseBtn = () => Array.from(document.querySelectorAll("button,a,div,span")).find((el) => {
    if (el.closest("#ko-browser-view")) return false;
    const t = (el.textContent || "").trim();
    const r = el.getBoundingClientRect();
    return (t === "बंद करें" || t === "Close") && r.width > 0 && r.height > 0;
  });

  const findModal = (btn) => {
    let n = btn.parentElement, best = null;
    while (n && n !== document.body) {
      const r = n.getBoundingClientRect(), st = getComputedStyle(n);
      if (r.width >= 260 && r.height >= 220) best = n;
      if (st.position === "fixed" || n.tagName === "DIALOG") break;
      n = n.parentElement;
    }
    return best || btn.parentElement;
  };

  const hideModal = (m) => {
    if (!m) return;
    m.classList.add("ko-hide");
    hiddenPopup = m;
    if (m.parentElement && m.parentElement !== document.body) m.parentElement.classList.add("ko-hide");
  };

  const closeAll = () => {
    const v = document.getElementById("ko-browser-view");
    if (v) v.remove();
    const b = findCloseBtn();
    if (b) b.click();
    document.querySelectorAll(".ko-hide").forEach((el) => el.classList.remove("ko-hide"));
    hiddenPopup = null;
    activeCrop = null;
    activeTab = null;
  };

  const renderGuide = (d) => {
    const defCols = d.columns || ["क्रम", "कृषि कार्य", "वैज्ञानिक विधि", "समय"];
    return `<div class="ko-sheet">
      <h2>${d.title \vert{}\vert{} ""}</h2><p>${d.subtitle || ""}</p>
      ${d.note ? `<div class="ko-note">${d.note}</div>` : ""}
      ${(d.sections || []).map((s) => {
        const cols = s.columns || defCols;
        return `<h3 class="ko-sec">${s.t}</h3><div class="ko-wrap"><table class="ko-tbl">
          <thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead> <tbody>${(s.r \vert{}\vert{} []).map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
        </table></div>${s.note ? `<div class="ko-note">${s.note}</div>` : ""}`;
      }).join("")}
    </div>`;
  };

  const renderSeeds = (d) => {
    const cats = d.categories || {};
    const labels = { hybrid: "हाइब्रिड", non_hybrid_op: "नॉन-हाइब्रिड / OP", research: "रिसर्च वैरायटी", gm: "GM सीड" };
    const cols = d.columns || ["वैरायटी", "अवधि", "उत्पादन", "क्षेत्र", "नोट"];
    return Object.entries(labels).map(([k, lbl]) => {
      const rows = cats[k] || [];
      return `<div class="ko-sheet"><h3 class="ko-sec">${lbl}</h3><div class="ko-wrap"><table class="ko-tbl">
        <thead><tr>${cols.map((c) => `<th>${c}</th>`).join("")}</tr></thead>
        <tbody>${rows.length ? rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${cols.length}">डेटा जोड़ने के लिए seeds.json अपडेट करें</td></tr>`}</tbody>
      </table></div></div>`;
    }).join("");
  };

  const renderItems = (d, mode) => {
    const items = d.items || [];
    if (!items.length) return `<div class
