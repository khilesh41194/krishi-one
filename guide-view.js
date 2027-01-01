(function () {
  const ROOT_CANDIDATES = [
    "./crops/index.json",
    "./crops-index.json",
    "./crops.json"
  ];

  async function fetchJson(url) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
    return res.json();
  }

  function normalizeRoot(data) {
    if (Array.isArray(data?.crops)) {
      return data.crops.map((c) => ({
        id: c.id || c.crop,
        label: c.label || c.title || c.id,
        match: c.match || [],
        indexPath: c.path || c.file || `crops/${c.id}/index.json`
      }));
    }
    if (data && typeof data === "object") {
      return Object.entries(data).map(([id, cfg]) => {
        const rawFile = cfg?.file || cfg?.path || `${id}/index.json`;
        const indexPath = rawFile.startsWith("crops/") ? rawFile : `crops/${rawFile}`;
        return {
          id,
          label: cfg?.label || cfg?.title || id,
          match: cfg?.match || [],
          indexPath
        };
      });
    }
    return [];
  }

  async function loadRootIndex() {
    for (const url of ROOT_CANDIDATES) {
      try {
        const raw = await fetchJson(url);
        const crops = normalizeRoot(raw);
        if (crops.length) return { crops, source: url };
      } catch (_) {}
    }
    throw new Error("Root crop index not found");
  }

  function resolveCropKey(crops, query) {
    const q = (query || "").trim().toLowerCase();
    if (!q) return crops[0]?.id;
    const hit = crops.find(
      (c) =>
        c.id.toLowerCase() === q ||
        (c.label || "").toLowerCase().includes(q) ||
        (c.match || []).some((m) => String(m).toLowerCase() === q)
    );
    return hit ? hit.id : crops[0]?.id;
  }

  function resolveSectionUrl(cropFolder, itemFile) {
    if (/^https?:\/\//i.test(itemFile)) return itemFile;
    if (itemFile.startsWith("crops/") || itemFile.startsWith("./crops/")) {
      return itemFile.replace(/^\.\//, "./");
    }
    return `${cropFolder}/${itemFile}`.replace(/\/+/g, "/");
  }

  async function loadCropModule(cropQuery) {
    const { crops } = await loadRootIndex();
    const cropId = resolveCropKey(crops, cropQuery);
    const entry = crops.find((c) => c.id === cropId);
    if (!entry) throw new Error(`Crop not found: ${cropQuery}`);

    const cropIndexUrl = entry.indexPath.startsWith("./")
      ? entry.indexPath
      : `./${entry.indexPath}`;
    const cropFolder = cropIndexUrl.replace(/\/index\.json$/i, "");

    const cropIndex = await fetchJson(cropIndexUrl);
    const items = Array.isArray(cropIndex.items) ? cropIndex.items : [];

    const sections = {};
    for (const item of items) {
      const key = item.key || item.id;
      const file = item.file || item.path;
      if (!key || !file) continue;
      const url = resolveSectionUrl(cropFolder, file);
      try {
        sections[key] = await fetchJson(url);
      } catch (err) {
        sections[key] = { error: err.message, url };
      }
    }

    return {
      crops,
      crop: cropIndex.crop || entry.id,
      title: cropIndex.title || entry.label,
      folder: cropFolder,
      items,
      sections
    };
  }

  window.KrishiGuideView = {
    loadRootIndex,
    loadCropModule
  };
})();
