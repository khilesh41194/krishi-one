(() => {
  const CSS = `
    .ko-sheet{background:#fff;border-radius:10px;padding:14px;color:#0f172a;font-family:system-ui,sans-serif;margin-top:12px}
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

  const RICE_SECTIONS = [
    { t: "1. खेत की तैयारी और जुताई", r: [
      ["1","खेत की सफाई","पिछली फसल के अवशेष, खरपतवार और अनावश्यक पौधों को हटाएँ।","मानसून से पहले"],
      ["2","पहली जुताई","मिट्टी पलटने वाले हल से जुताई करें।","मानसून से पहले, नमी में"],
      ["3","दूसरी जुताई","कल्टीवेटर से ढेले तोड़ें और मिट्टी भुरभुरी बनाएँ।","पहली जुताई के बाद"],
      ["4","तीसरी जुताई","कल्टीवेटर या हैरो से जुताई करें।","बुवाई से पहले"],
      ["5","खेत समतलीकरण","लेजर लैंड लेवलर से खेत समतल करें।","अंतिम जुताई के बाद"],
      ["6","मेड़बंदी","मजबूत मेड़ और जल निकासी द्वार बनाएँ।","बुवाई से पहले"],
      ["7","अंतिम खेत तैयारी","सीड ड्रिल या रोपाई के लिए बीज-बेड तैयार करें।","बुवाई से ठीक पहले"]
    ]},
    { t: "2. बीज का चयन और बीज उपचार", r: [
      ["1","किस्म का चयन","क्षेत्र की जलवायु, मिट्टी और अवधि के अनुसार किस्म चुनें।","बुवाई से 1-2 महीने पहले"],
      ["2","प्रमाणित बीज","प्रमाणित स्रोत से शुद्ध, स्वस्थ बीज लें।","बुवाई से पहले"],
      ["3","बीज की सफाई","टूटे, हल्के और रोगग्रस्त बीज अलग करें।","उपचार से पहले"],
      ["4","नमक घोल उपचार","17% नमक घोल से स्वस्थ बीज अलग करें।","बुवाई से पहले"],
      ["5","बीज धुलाई","साफ पानी से 2-3 बार धोएँ।","उपचार के तुरंत बाद"],
      ["6","बीज उपचार","अनुशंसित फफूंदनाशक या जैविक उपचार करें।","बुवाई से पहले"],
      ["7","अंकुरण परीक्षण","कम अंकुरण वाला बीज न लें।","बुवाई से 7-10 दिन पहले"]
    ]},
    { t: "3. धान की बुवाई एवं रोपाई", r: [
      ["1","बुवाई का समय","मानसून, तापमान और नमी के अनुसार तय करें।","क्षेत्रीय मानसून के अनुसार"],
      ["2","सूखी बुवाई","सीड ड्रिल से कतारों में बुवाई करें।","मानसून से पहले/शुरुआत में"],
      ["3","गीली बुवाई","ड्रम सीडर से कतारों में बोएँ।","पडलिंग के बाद"],
      ["4","बीज की गहराई","सूखी सीधी बुवाई में लगभग 2-3 सेमी।","बुवाई के समय"],
      ["5","नर्सरी बीज दर","मोटा दाना 50, पतला दाना 40 किग्रा/हेक्टेयर (संदर्भ)।","नर्सरी बुवाई के समय"],
      ["6","पौध की उम्र","लगभग 20-30 दिन की स्वस्थ पौध।","रोपाई के समय"],
      ["7","रोपाई की दूरी","20x15 सेमी (तकनीकी संदर्भ)।","रोपाई के समय"]
    ]},
    { t: "4. खाद एवं उर्वरक प्रबंधन", r: [
      ["1","मिट्टी परीक्षण","सूक्ष्म पोषक तत्वों की आवश्यकता तय करें।","बुवाई से पहले"],
      ["2","जैविक खाद","सड़ी गोबर खाद या कम्पोस्ट दें।","खेत तैयारी के समय"],
      ["3","फास्फोरस व पोटाश","मिट्टी परीक्षण के अनुसार बेसल दें।","बुवाई/रोपाई के समय"],
      ["4","नाइट्रोजन","किस्तों में दें।","फसल चक्र में"],
      ["5","जिंक","कमी की पुष्टि पर जिंक सल्फेट दें।","कमी के अनुसार"]
    ]}
  ];

  function buildSheet(title, subtitle, note, sections) {
    const div = document.createElement("div");
    div.className = "ko-sheet";
    div.innerHTML = `
      <div class="ko-hdr"><h2>${title}</h2><p>${subtitle}</p></div>
      <div class="ko-note">${note}</div>
      ${sections.map(s => `
        <h3 class="ko-sec">${s.t}</h3>
        <div class="ko-wrap"><table class="ko-tbl">
          <thead><tr><th>क्रम</th><th>कृषि कार्य</th><th>सरकारी वैज्ञानिक विधि</th><th>समय</th></tr></thead>
          <tbody>${s.r.map(row => `<tr>${row.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody>
        </table></div>
      `).join("")}
    `;
    return div;
  }

  function mountIfRice() {
    if (document.querySelector(".ko-sheet")) return;
    const text = document.body ? document.body.innerText : "";
    if (!text.includes("धान (Paddy)")) return;
    const sheet = buildSheet(
      "धान की वैज्ञानिक खेती - संपूर्ण गाइड",
      "भारत-स्तरीय सामान्य मार्गदर्शिका | सरकारी एवं कृषि विश्वविद्यालय स्रोतों पर आधारित",
      "महत्त्वपूर्ण: यह सामान्य मार्गदर्शिका है। स्थानीय कृषि विश्वविद्यालय/विभाग की नवीनतम अनुशंसा को प्राथमिकता दें।",
      RICE_SECTIONS
    );
    const main = document.querySelector("main") || document.body;
    main.appendChild(sheet);
  }

  window.addEventListener("load", () => setTimeout(mountIfRice, 400));
  const obs = new MutationObserver(() => mountIfRice());
  obs.observe(document.documentElement, { childList: true, subtree: true });
})();
