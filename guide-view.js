(function () {
  const MODULES_URL = "./modules.json";
  const SECTION_LABELS = {
    guide: "खेती गाइड",
    seeds: "बीज / वैरायटी",
    pgr: "पीजीआर (PGR)",
    protection: "क्रॉप प्रोटेक्शन"
  };

  async function fetchJson(url) {
    const clean = url.startsWith("./") || url.startsWith("http") ? url : `./${url}`;
    const sep = clean.includes("?") ? "&" : "?";
    const res = await fetch(`${clean}${sep}v=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${clean}`);
    return res.json();
  }

  async function loadModules() {
    try {
      const data = await fetchJson(MODULES_URL);
      return Array.isArray(data?.modules) ? data.modules : [];
    } catch (_) {
      return [{ id: "crops", title: "फ़सलें", manifest: "./crops/index.json" }];
    }
  }

  function normalizeCrops(data) {
    if (Array.isArray(data?.crops)) {
      return data.crops.map((c) => ({
        id: c.id || c.crop,
        label: c.label || c.title || c.name || c.id,
        match: c.match || [],
        indexPath: c.path || c.file || `crops/${c.id}/index.json`
      }));
    }
    if (data && typeof data === "object") {
      return Object.entries(data).map(([id, cfg]) => {
        const raw = cfg?.file || cfg?.path || `${id}/index.json`;
        return {
          id,
          label: cfg?.label || cfg?.title || cfg?.name || id,
          match: cfg?.match || [],
          indexPath: raw.startsWith("crops/") ? raw : `crops/${raw}`
        };
      });
    }
    return [];
  }

  function resolveUrl(baseFolder, file) {
    if (/^https?:\/\//i.test(file)) return file;
    if (file.startsWith("./") || file.startsWith("crops/") || file.startsWith("mandi/")) {
      return file.startsWith("./") ? file : `./${file}`;
    }
    return `${baseFolder}/${file}`.replace(/\/+/g, "/");
  }

  async function loadCropModule(cropQuery) {
    const modules = await loadModules();
    const cropMod = modules.find((m) => m.id === "crops") || { manifest: "./crops/index.json" };
    const rootData = await fetchJson(cropMod.manifest);
    const crops = normalizeCrops(rootData);

    const q = (cropQuery || "").trim().toLowerCase();
    const entry =
      crops.find(
        (c) =>
          String(c.id).toLowerCase() === q ||
          String(c.label || "").toLowerCase().includes(q) ||
          (c.match || []).some((m) => String(m).toLowerCase() === q)
      ) || { id: q || "rice", label: cropQuery, indexPath: `crops/${q || "rice"}/index.json` };

    const cropIndexUrl = resolveUrl(".", entry.indexPath);
    const cropFolder = cropIndexUrl.replace(/\/index\.json$/i, "");
    const cropIndex = await fetchJson(cropIndexUrl);

    const items = Array.isArray(cropIndex.items) ? cropIndex.items : [];
    const sections = {};

    for (const item of items) {
      const key = item.key || item.id;
      const file = item.file || item.path;
      if (!key || !file) continue;
      try {
        sections[key] = await fetchJson(resolveUrl(cropFolder, file));
      } catch (err) {
        sections[key] = { error: err.message };
      }
    }

    return {
      title: cropIndex.title || entry.label || entry.id,
      sections
    };
  }

  function rowsFromSection(data) {
    if (!data || data.error) return [];

    const listKeys = ["steps", "varieties", "schedules", "pests_diseases", "rows", "items"];
    const foundKey = listKeys.find((k) => Array.isArray(data[k]));
    if (foundKey) {
      if (!data[foundKey].length) return [];
      return data[foundKey].map((row) => {
        if (typeof row === "string") return ["जानकारी", row];
        if (row && typeof row === "object") {
          const left = row.title || row.name || row.stage || row.pest || row.disease || "विवरण";
          const right =
            row.detail || row.description || row.dose || row.action || row.control || JSON.stringify(row);
          return [left, right];
        }
        return ["विवरण", String(row)];
      });
    }

    return Object.entries(data)
      .filter(([k, v]) => !["crop", "section", "title"].includes(k) && v !== "" && v !== null && v !== undefined)
      .map(([k, v]) => [k, typeof v === "string" ? v : JSON.stringify(v)]);
  }

  function ensureView() {
    let el = document.getElementById("krishi-crop-view");
    if (!el) {
      el = document.createElement("section");
      el.id = "krishi-crop-view";
      el.style.cssText =
        "position:fixed;inset:0;z-index:9999;background:#eef3ee;color:#162418;overflow:auto;padding:14px 14px 80px;display:none;";
      document.body.appendChild(el);
    }
    return el;
  }

  function renderTable(sec) {
    const rows = rowsFromSection(sec);
    if (!rows.length) {
      return `<div style="background:#fff;padding:14px;border-radius:10px;border:1px solid #dce5dc;">इस सेक्शन में अभी डेटा नहीं जुड़ा है।</div>`;
    }
    const body = rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:10px;border:1px solid #dce5dc;font-weight:600;width:34%;vertical-align:top;">${k}</td><td style="padding:10px;border:1px solid #dce5dc;vertical-align:top;">${v}</td></tr>`
      )
      .join("");
    return `<table style="width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden;"><tbody>${body}</tbody></table>`;
  }

  async function openCropPage(cropId) {
    const modal = document.getElementById("modal-bg");
    if (modal) modal.classList.remove("open");

    const view = ensureView();
    view.style.display = "block";
    view.innerHTML = `<div style="max-width:860px;margin:0 auto;">लोड हो रहा है...</div>`;

    try {
      const mod = await loadCropModule(cropId);
      const keys = Object.keys(mod.sections || {});
      const draw = (activeKey) => {
        const tabs = keys
          .map((k) => {
            const label = mod.sections[k]?.title || SECTION_LABELS[k] || k;
            const on = k === activeKey;
            return `<button data-tab="${k}" style="padding:9px 14px;border-radius:8px;border:1px solid #1f5c34;background:${
              on ? "#1f5c34" : "#fff"
            };color:${on ? "#fff" : "#1f5c34"};font-weight:600;cursor:pointer;">${label}</button>`;
          })
          .join("");

        view.innerHTML = `
          <div style="max-width:860px;margin:0 auto;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
              <h2 style="margin:0;color:#1f5c34;">${mod.title}</h2>
              <button id="krishi-back" style="padding:8px 14px;border-radius:8px;border:none;background:#162418;color:#fff;cursor:pointer;">← वापस</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">${tabs}</div>
            <div>${renderTable(mod.sections[activeKey])}</div>
          </div>
        `;
        document.getElementById("krishi-back").onclick = () => {
          view.style.display = "none";
        };
        view.querySelectorAll("[data-tab]").forEach((btn) => {
          btn.onclick = () => draw(btn.getAttribute("data-tab"));
        });
      };
      draw(keys[0] || "guide");
    } catch (err) {
      view.innerHTML = `<div style="max-width:860px;margin:0 auto;background:#fff;padding:16px;border-radius:10px;">
        <p style="margin:0 0 10px;">डेटा लोड नहीं हो सका: ${err.message}</p>
        <button id="krishi-back-err" style="padding:8px 14px;border-radius:8px;border:none;background:#1f5c34;color:#fff;">वापस</button>
      </div>`;
      document.getElementById("krishi-back-err").onclick = () => {
        view.style.display = "none";
      };
    }
  }

  window.KrishiGuideView = { loadModules, loadCropModule, openCropPage };
  window.openCrop = openCropPage;
})();
