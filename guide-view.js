(() => {
  const CSS = `
    .ko-sheet{background:#fff;border:2px solid #1e3a8a;border-radius:10px;padding:14px;margin:12px;color:#0f172a;font-family:system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.08)}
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
  `;
  if (!document.getElementById("ko-guide-style")) {
    const st = document.createElement("style");
    st.id = "ko-guide-style";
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

  function isCropDetailPage() {
    const cards = document.querySelectorAll("a, button, [role='button'], .card, .crop-card");
    let cardMatches = 0;
    cards.forEach((el) => {
      const t = (el.innerText || "").trim();
      if (t.includes("धान (Paddy)") && t.includes("गेहूँ (Wheat)")) cardMatches++;
    });
    const bodyText = document.body ? document.body.innerText : "";
    const hasSearchBar = bodyText.includes("फ़सल या किस्म खोजें");
    const hasListDetail = bodyText.includes("किस्में • खाद • रोग/कीट");
    if (cardMatches > 0 || (hasSearchBar && hasListDetail)) return false;

    const headings = Array.from(document.querySelectorAll("h1, h2, h3, [data-testid='crop-title']"));
    const headText = headings.map((h) => h.innerText || "").join(" ");
    const combined = headText || bodyText;
    if (combined.includes("धान (Paddy)")) return "rice";
    if (combined.includes("गेहूँ (Wheat)") || combined.includes("गेहूँ")) return "wheat";
    if (combined.includes("चना (Chickpea)") || combined.includes("चना")) return "chickpea";
    return null;
  }

  function buildSheet(data) {
    const div = document.createElement("div");
    div.className = "ko-sheet";
    div.innerHTML = `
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
    `;
    return div;
  }

  function syncSheet() {
    const key = isCropDetailPage();
    const existing = document.querySelector(".ko-sheet");
    if (!key) {
      if (existing) existing.remove();
      return;
    }
    if (existing && existing.dataset.cropKey === key) return;
    if (existing) existing.remove();
    const sheet = buildSheet(CROPS[key]);
    sheet.dataset.cropKey = key;
    const host = document.querySelector("main") || document.body;
    host.prepend(sheet);
  }

  setInterval(syncSheet, 700);
  window.addEventListener("load", syncSheet);
})();
