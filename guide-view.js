(() => {
  const CSS = `
    #ko-page-view{position:fixed;inset:0;z-index:2147483647;background:#f8fafc;overflow-y:auto;padding:14px;color:#0f172a;font-family:system-ui,sans-serif}
    #ko-topbar{display:flex;align-items:center;justify-content:space-between;gap:10px;background:#1e3a8a;color:#fff;padding:10px 14px;border-radius:10px;margin-bottom:14px;position:sticky;top:0;z-index:5}
    #ko-back-btn{background:#fff;color:#1e3a8a;border:0;border-radius:8px;padding:7px 12px;font-weight:700;font-size:13px;cursor:pointer;flex-shrink:0}
    #ko-page-title{font-size:15px;font-weight:700;margin:0;text-align:right}
    .ko-sheet{background:#fff;border:2px solid #1e3a8a;border-radius:10px;padding:14px;margin-bottom:24px;box-shadow:0 4px 12px rgba(0,0,0,.06)}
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
    .ko-hide-popup{opacity:0 !important;pointer-events:none !important}
  `;
  if (!document.getElementById("ko-page-style")) {
    const st = document.createElement("style");
    st.id = "ko-page-style";
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  const CROPS = {
    rice: {
      title: "धान (Paddy) की वैज्ञानिक खेती - संपूर्ण गाइड (A to Z)",
      sections: [
        { t: "1. किस्में व बीज दर", r: [
          ["1","किस्म चयन","जलवायु, मिट्टी, सिंचाई, अवधि और रोग प्रतिरोधकता अनुसार अनुशंसित किस्म चुनें।","बुवाई से 1-2 महीने पहले"],
          ["2","नर्सरी बीज दर","मोटे दाने: ~50 किग्रा/हेक्टेयर; पतले दाने: ~40 किग्रा/हेक्टेयर (संदर्भ)।","नर्सरी से पहले"]
        ]},
        { t: "2. बीज उपचार व अंकुरण", r: [
          ["1","बीज चयन","प्रमाणित स्रोत से शुद्ध, स्वस्थ व भारी बीज लें; हल्के/टूटे बीज अलग करें।","बुवाई से पहले"],
          ["2","नमक घोल उपचार","17% नमक घोल से उपचार कर तुरंत 2-3 बार साफ पानी से धोकर सुखाएँ।","बुवाई से पहले"],
          ["3","फफूंद/जैविक उपचार","कृषि विश्वविद्यालय की अनुशंसित मात्रा में बीज उपचार करें।","बुवाई से पहले"],
          ["4","अंकुरण जांच","बुवाई से 7-10 दिन पहले अंकुरण परीक्षण करें।","7-10 दिन पूर्व"]
        ]},
        { t: "3. खेत की तैयारी और जुताई", r: [
          ["1","सफाई","पिछली फसल के अवशेष व खरपतवार हटाएँ।","मानसून से पहले"],
          ["2","पहली जुताई","मिट्टी पलटने वाले हल से जुताई करें।","मानसून से पहले, नमी में"],
          ["3","दूसरी जुताई","कल्टीवेटर/हैरो से ढेले तोड़ें व मिट्टी भुरभुरी करें।","पहली जुताई के बाद"],
          ["4","समतलीकरण व मेड़बंदी","लेजर लैंड लेवलर से समतल करें, मजबूत मेड़ व जल निकासी बनाएँ।","बुवाई से पहले"]
        ]},
        { t: "4. बुवाई एवं रोपाई", r: [
          ["1","सीधी बुवाई (DSR)","सूखी बुवाई में 2-3 सेमी गहराई; गीली ड्रम सीडर में 20 सेमी कतार दूरी।","मानसून आरंभ में"],
          ["2","नर्सरी व रोपाई","मुख्य खेत के ~1/10 भाग में नर्सरी; 20-30 दिन की पौध (20x15 सेमी)।","मौसम के अनुसार"]
        ]},
        { t: "5. खाद एवं उर्वरक प्रबंधन", r: [
          ["1","मृदा परीक्षण व गोबर","मिट्टी जांच अनुसार सूक्ष्म पोषक तत्व तय करें; सड़ी गोबर खाद/कम्पोस्ट दें।","खेत तैयारी में"],
          ["2","फास्फोरस व पोटाश","अनुशंसा अनुसार मुख्यतः बेसल (बुवाई/रोपाई के समय) दें।","बुवाई/रोपाई समय"],
          ["3","नाइट्रोजन व जिंक","किस्तों में नत्रजन (कल्ले निकलने से पहले); कमी पर जिंक सल्फेट दें।","फसल चक्र में"]
        ]},
        { t: "6. खरपतवार नियंत्रण", r: [
          ["1","प्रारंभिक नियंत्रण","बुवाई के तुरंत बाद प्री-इमर्जेंस (लेबल/अनुशंसा अनुसार) व 7-15 दिन जांच।","0-15 दिन"],
          ["2","निराई-गुड़ाई","15-25 दिन पर पहली और 25-35 दिन पर दूसरी निराई करें।","15-35 दिन"]
        ]},
        { t: "7. सिंचाई एवं जल प्रबंधन", r: [
          ["1","स्थापना अवस्था","शुरुआती 10-15 दिन नमी बनाए रखें, जलभराव से बचाएँ।","0-15 दिन"],
          ["2","क्रांतिक अवस्था","कल्ले व बालियाँ निकलते समय अनुशंसा अनुसार ~3-5 सेमी पानी रखें।","संवेदनशील चरण"]
        ]},
        { t: "8. रोग व कीट प्रबंधन", r: [
          ["1","रोग निगरानी","ब्लास्ट, शीथ ब्लाइट, बैक्टीरियल लीफ ब्लाइट की जांच व अनुशंसित उपचार।","पूरी फसल अवधि"],
          ["2","कीट निगरानी","तना छेदक, पत्ती मोड़क, भूरा माहू की 7-15 दिन जांच; ETL पर नियंत्रण।","पूरी फसल अवधि"]
        ]},
        { t: "9. कटाई, मड़ाई एवं भंडारण", r: [
          ["1","कटाई व मड़ाई","80-85% दाने सुनहरे होने पर कटाई व तुरंत मड़ाई करें।","परिपक्वता पर"],
          ["2","सुखाना व भंडारण","12-14% नमी तक सुखाकर साफ बोरों में सूखी, कीट-मुक्त जगह रखें।","कटाई के बाद"]
        ]}
      ]
    },
    wheat: {
      title: "गेहूँ (Wheat) की वैज्ञानिक खेती - संपूर्ण गाइड (A to Z)",
      sections: [
        { t: "1. खेत तैयारी व बीज", r: [
          ["1","खेत तैयारी","पलेवा के बाद 2-3 जुताई कर पाटा चलाएँ।","बुवाई से पहले"],
          ["2","बीज उपचार","प्रमाणित बीज को अनुशंसित फफूंदनाशक से उपचारित करें।","बुवाई से पहले"],
          ["3","कतार बुवाई","सीड ड्रिल से 18-20 सेमी कतार दूरी पर बुवाई करें।","नवंबर-दिसंबर"]
        ]},
        { t: "2. पोषण, सिंचाई व कटाई", r: [
          ["1","खाद प्रबंधन","मृदा परीक्षण अनुसार बेसल डीएपी/एनपीके, पोटाश व टॉप ड्रेसिंग।","बुवाई व पहली सिंचाई"],
          ["2","सिंचाई","CRI (20-21 DAS) सहित 4-6 संवेदनशील अवस्थाओं पर सिंचाई।","रबी अवधि"],
          ["3","कटाई व भंडारण","दाने सख्त होने पर कटाई; 10-12% नमी पर सुरक्षित भंडारण।","मार्च-अप्रैल"]
        ]}
      ]
    },
    chickpea: {
      title: "चना (Chickpea) की वैज्ञानिक खेती - संपूर्ण गाइड (A to Z)",
      sections: [
        { t: "1. खेत तैयारी व बीज", r: [
          ["1","जल निकासी","भारी मिट्टी में अतिरिक्त पानी निकलने की नाली रखें।","बुवाई से पहले"],
          ["2","बीज उपचार","राइजोबियम, पीएसबी व ट्राइकोडर्मा/फफूंदनाशक से उपचार करें।","बुवाई से पहले"],
          ["3","बुवाई","30 सेमी कतार दूरी व उचित नमी में बुवाई करें।","रबी मौसम में"]
        ]},
        { t: "2. प्रबंधन व कटाई", r: [
          ["1","खाद व सिंचाई","बेसल पोषण; शाखा बनते व फली भरते समय आवश्यकतानुसार हल्की सिंचाई।","रबी अवधि"],
          ["2","रोग-कीट व कटाई","उकठा (Wilt) व फली छेदक प्रबंधन; फलियां सूखने पर कटाई व भंडारण।","फसल अवधि"]
        ]}
      ]
    }
  };

  let activeKey = null;
  let hiddenPopupEl = null;

  function detectKey(text) {
    if (!text) return null;
    if (text.includes("धान (Paddy)") || /\bPaddy\b/i.test(text)) return "rice";
    if (text.includes("गेहूँ") || /\bWheat\b/i.test(text)) return "wheat";
    if (text.includes("चना") || /\bChickpea\b/i.test(text)) return "chickpea";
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

  function hidePopup(modal) {
    if (!modal) return;
    modal.classList.add("ko-hide-popup");
    hiddenPopupEl = modal;
    const parent = modal.parentElement;
    if (parent && parent !== document.body) {
      const ps = getComputedStyle(parent);
      if (ps.position === "fixed" || ps.backgroundColor.includes("rgba")) {
        parent.classList.add("ko-hide-popup");
      }
    }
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
    const view = document.getElementById("ko-page-view");
    if (view) view.remove();
    const closeBtn = findCloseButton();
    if (closeBtn) closeBtn.click();
    document.querySelectorAll(".ko-hide-popup").forEach((el) => el.classList.remove("ko-hide-popup"));
    hiddenPopupEl = null;
    activeKey = null;
  }

  function openFullPage(key) {
    const data = CROPS[key] || { title: "फ़सल मार्गदर्शिका", sections: [] };
    let view = document.getElementById("ko-page-view");
    if (!view) {
      view = document.createElement("div");
      view.id = "ko-page-view";
      document.body.appendChild(view);
    }
    view.innerHTML = `
      <div id="ko-topbar">
        <button id="ko-back-btn" type="button">← वापस फ़सलों पर</button>
        <p id="ko-page-title">${data.title}</p>
      </div>
      ${data.sections.length ? buildSheetHTML(data) : ""}
    `;
    document.getElementById("ko-back-btn").onclick = closeFullPage;
  }

  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest("#ko-page-view")) return;
    const card = e.target && e.target.closest("button, a, [role='button'], div, section");
    if (!card) return;
    const key = detectKey((card.innerText || "").slice(0, 120));
    if (!key) return;
    if (card.closest("main") || card.textContent.includes("किस्में • खाद")) {
      activeKey = key;
      openFullPage(key);
    }
  }, true);

  function syncPageView() {
    const closeBtn = findCloseButton();
    if (closeBtn) {
      const modal = findModalContainer(closeBtn);
      const key = detectKey(modal ? (modal.innerText || "") : "") || activeKey;
      hidePopup(modal);
      if (key) {
        activeKey = key;
        openFullPage(key);
      }
      return;
    }
    if (!activeKey && hiddenPopupEl) {
      document.querySelectorAll(".ko-hide-popup").forEach((el) => el.classList.remove("ko-hide-popup"));
      hiddenPopupEl = null;
    }
  }

  setInterval(syncPageView, 150);
  window.addEventListener("load", syncPageView);
})();
