(() => {
  const CSS = `
    .ko-sheet{background:#fff;border-radius:10px;padding:14px;color:#0f172a;font-family:system-ui,sans-serif}
    .ko-hdr{text-align:center;border-bottom:2px solid #1e3a8a;padding-bottom:8px;margin-bottom:10px}
    .ko-hdr h2{margin:0;font-size:19px}
    .ko-hdr p{margin:4px 0 0;font-size:13px;color:#475569}
    .ko-note{background:#fef9c3;border-left:4px solid #ca8a04;padding:10px;font-size:13px;margin-bottom:14px}
    .ko-sec{font-size:16px;color:#1e3a8a;margin:16px 0 8px}
    .ko-wrap{overflow-x:auto;margin-bottom:12px}
    .ko-tbl{width:100%;border-collapse:collapse;min-width:600px;font-size:13px}
    .ko-tbl th{background:#1e3a8a;color:#fff;padding:8px;border:1px solid #cbd5e1;text-align:left}
    .ko-tbl td{padding:8px;border:1px solid #cbd5e1;vertical-align:top}
    .ko-tbl tr:nth-child(even) td{background:#f8fafc}
  `;
  const style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  window.renderGuideSheet = function (targetEl, crop) {
    if (!targetEl || !crop || !crop.guideSheet) return false;
    const g = crop.guideSheet;
    targetEl.innerHTML = `
      <div class="ko-sheet">
        <div class="ko-hdr"><h2>${g.title || crop.name || ""}</h2><p>${g.subtitle || ""}</p></div>
        ${g.note ? `<div class="ko-note">${g.note}</div>` : ""}
        ${(g.sections || []).map(s => `
          <h3 class="ko-sec">${s.heading || ""}</h3>
          <div class="ko-wrap"><table class="ko-tbl">
            <thead><tr><th>क्रम</th><th>कृषि कार्य</th><th>सरकारी वैज्ञानिक विधि</th><th>समय</th></tr></thead>
            <tbody>${(s.rows || []).map(r => `<tr>${r.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
          </table></div>
        `).join("")}
      </div>`;
    return true;
  };
})();
