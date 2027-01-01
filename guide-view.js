(() => {
  const CSS = `
    #ko-page-view{position:fixed;inset:0;z-index:999999;background:#f8fafc;overflow-y:auto;padding:14px;color:#0f172a;font-family:system-ui,sans-serif}
    #ko-topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#1e3a8a;color:#fff;padding:10px 14px;border-radius:10px;margin-bottom:14px;position:sticky;top:0;z-index:5}
    #ko-back-btn{background:#fff;color:#1e3a8a;border:0;border-radius:8px;padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer;flex-shrink:0}
    #ko-page-title{font-size:15px;font-weight:700;margin:0;text-align:right}
    .ko-sheet{background:#fff;border:2px solid #1e3a8a;border-radius:10px;padding:14px;margin-bottom:14px;box-shadow:0 4px 12px rgba(0,0,0,.06)}
    .ko-hdr{text-align:center;border-bottom:2px solid #1e3a8a;padding-bottom:8px;margin-bottom:10px}
    .ko-hdr h2{margin:0;font-size:19px;color:#1e3a8a}
    .ko-hdr p{margin:4px 0 0;font-size:12.5px;color:#475569}
    .ko-note{background:#fef9c3;border-left:4px solid #ca8a04;padding:9px 10px;font-size:12.5px;margin-bottom:12px}
    .ko-sec{font-size:15px;color:#1e3a8a;margin:14px 0 6px}
    .ko-wrap{overflow-x:auto;margin-bottom:10px}
    .ko-tbl{width:100%;border-collapse:collapse;min-width:560px;font-size:12.5px}
    .ko-tbl th{background:#1e3a8a;color:#fff;padding:7px 8px;border:1px solid #cbd5e1;text-align:left}
    .ko-tbl td{padding:7px 8px;border:1px solid #cbd5e1;vertical-align:top}
    .ko-tbl tr:nth-child(even) td{background:#f8fafc}
    #ko-raw-details{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:14px;line-height:1.6;font-size:14px}
    #ko-raw-details h3,#ko-raw-details h4{color:#1e3a8a;margin:12px 0 6px}
    #ko-raw-details ul{margin:6px 0 12px 18px}
  `;
  if (!document.getElementById("ko-page-style")) {
    const st = document.createElement("style");
    st.id = "ko-page-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  const CROPS = {
    rice: {
      title: "धान (Paddy) की वैज्ञानिक खेती - संपूर्ण गाइड",
      sections: [
        { t: "1. खेत की तैयारी और जुताई", r: [
          ["1","खेत की सफाई","पिछली फसल के अवशेष व खरपतवार हटाएँ।","मानसून से पहले"],
          ["2","पहली जुताई","मिट्टी पलटने वाले हल से जुताई करें।","मानसून से पहले, नमी में"],
          ["3","दूसरी जुताई","कल्टीवेटर से ढेले तोड़ें व मिट्टी भुरभुरी करें।","पहली जुताई के बाद"],
          ["4","समतलीकरण व मेड़बंदी","लेजर लेवलर से समतल करें व मेड़/निकासी बनाएँ।","बुवाई से पहले"]
        ]},
        { t: "2. बीज, बुवाई और खाद", r: [
          ["1","बीज उपचार","प्रमाणित बीज, 17% नमक घोल व अनुशंसित उपचार।","बुवाई से पहले"],
          ["2","बुवाई / रोपाई","सीड ड्रिल या 20-30 दिन की पौध (20x15 सेमी)।","मौसम के अनुसार"],
          ["3","खाद प्रबंधन","मिट्टी परीक्षण अनुसार बेसल + किस्तों में नत्रजन।","फसल चक्र में"]
        ]}
      ]
    },
    wheat: {
      title: "गेहूँ (Wheat) की वैज्ञानिक खेती - संपूर्ण गाइड",
      sections: [
        { t: "1. खेत की तैयारी और बुवाई", r: [
          ["1","खेत तैयारी","पलेवा के बाद 2-3 जुताई कर पाटा चलाएँ।","बुवाई से पहले"],
          ["2","बीज उपचार","प्रमाणित बीज को अनुशंसित फफूंदनाशक से उपचारित करें।","बुवाई से पहले"],
          ["3","कतार बुवाई","सीड ड्रिल से 18-20 सेमी कतार दूरी पर बोएँ।","नवंबर-दिसंबर (अनुकूल समय)"]
        ]},
        { t: "2. सिंचाई और पोषण", r: [
          ["1","बेसल खाद","मिट्टी परीक्षण अनुसार डीएपी/एनपीके व पोटाश दें।","बुवाई के समय"],
          ["2","CRI सिंचाई","बुवाई के 20-21 दिन बाद पहली सिंचाई करें।","20-21 DAS"]
        ]}
      ]
    },
    chickpea: {
      title: "चना (Chickpea) की वैज्ञानिक खेती - संपूर्ण गाइड",
      sections: [
        { t: "1. खेत तैयारी और बीज", r: [
          ["1","जल निकासी","भारी मिट्टी में अतिरिक्त पानी निकलने की व्यवस्था रखें।","बुवाई से पहले"],
          ["2","बीज उपचार","राइजोबियम व ट्राइकोडर्मा/फफूंदनाशक से उपचार करें।","बुवाई से पहले"],
          ["3","बुवाई","30 सेमी कतार दूरी व उचित नमी में बुवाई करें।","रबी मौसम में"]
        ]}
      ]
    }
  };

  let manualClosed = false;
  let lastSig = "";

  function detectKey(text) {
    if (text.includes("धान (Paddy)") || text.includes("Paddy")) return "rice";
    if (text.includes("गेहूँ") || text.includes("Wheat")) return "wheat";
    if (text.includes("चना") || text.includes("Chickpea")) return "chickpea";
    return null;
  }

  function findCloseButton() {
    const els = Array.from(document.querySelectorAll("button, a, div, span"));
    return els.find((el) => {
      if (el.closest("#ko-page-view")) return false;
      const t = (el.textContent || "").trim();
      const r = el.getBoundingClientRect();
      return (t === "बंद करें" || t === "Close") && r.width > 0 && r.height > 0;
    });
  }

  function findModalContainer(closeBtn) {
    let node = closeBtn.parentElement;
    let best = null;
    while (node && node !== document.body) {
      const r = node.getBoundingClientRect();
      const s = getComputedStyle(node);
      if (r.width >= 260 && r.height >= 220) best = node;
      if (s.position === "fixed" || node.tagName === "DIALOG") break;
      node = node.parentElement;
    }
    return best || closeBtn.parentElement;
  }

  function cloneCleanDetails(modal) {
    const clone = modal.cloneNode(true);
    clone.querySelectorAll("button").forEach((b) => {
      const t = (b.textContent || "").trim();
      if (t === "बंद करें" || t === "Close") b.remove();
    });
    return clone.innerHTML;
  }

  function buildSheetHTML(data) {
    return `
      <div class="ko-sheet">
        <div class="ko-hdr">
          <h2>${data.title}</h2>
          <p>भारत-स्तरीय सामान्य मार्गदर्शिका | सरकारी एवं कृषि विश्वविद्यालय स्रोतों पर आधारित</p>
        </div>
        <div class="ko-note">महत्त्वपूर्ण: स्थानीय कृषि विश्वविद्यालय/विभाग की नवीनतम अनुशंसा को प्राथमिकता दें।</div>
        ${data.sections.map(s => `
          <h3 class="ko-sec">${s.t}</h3>
          <div class="ko-wrap"><table class="ko-tbl">
            <thead><tr><th>क्रम</th><th>कृषि कार्य</th><th>वैज्ञानिक विधि</th><th>समय</th></tr></thead>
            <tbody>${s.r.map(row => `<tr>${row.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
          </table></div>
        `).join("")}
      </div>
    `;
  }

  function closeFullPage() {
    const closeBtn = findCloseButton();
    if (closeBtn) closeBtn.click();
    const view = document.getElementById("ko-page-view");
    if (view) view.remove();
    manualClosed = true;
    lastSig = "";
  }

  function syncPageView() {
    const closeBtn = findCloseButton();
    if (!closeBtn) {
      manualClosed = false;
      lastSig = "";
      const view = document.getElementById("ko-page-view");
      if (view) view.remove();
      return;
    }

    const modal = findModalContainer(closeBtn);
    const modalText = modal ? (modal.innerText || "") : "";
    const key = detectKey(modalText);
    if (!key || manualClosed) return;

    const detailsHtml = cloneCleanDetails(modal);
    const sig = key + "::" + detailsHtml.length + "::" + modalText.includes("लोड हो रहा है");

    let view = document.getElementById("ko-page-view");
    if (view && lastSig === sig) return;

    lastSig = sig;
    if (!view) {
      view = document.createElement("div");
      view.id = "ko-page-view";
      document.body.appendChild(view);
    }

    const data = CROPS[key] || { title: "फ़सल मार्गदर्शिका", sections: [] };
    const prevScroll = view.scrollTop || 0;

    view.innerHTML = `
      <div id="ko-topbar">
        <button id="ko-back-btn" type="button">← वापस फ़सलों पर</button>
        <p id="ko-page-title">${data.title}</p>
      </div>
      ${data.sections.length ? buildSheetHTML(data) : ""}
      <div id="ko-raw-details">${detailsHtml}</div>
    `;
    document.getElementById("ko-back-btn").onclick = closeFullPage;
    if (prevScroll > 0) view.scrollTop = prevScroll;
  }

  setInterval(syncPageView, 350);
  window.addEventListener("load", syncPageView);
})();
