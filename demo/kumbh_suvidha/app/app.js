/* Kumbh Suvidha: pilgrim + field-staff phone app (mock). */
(function () {
  const S = () => KS.state;
  const t = k => KS.t(k);
  const L = o => KS.L(o);
  const I = (n, s, w) => KS.icon(n, s, w);
  const tx = (hi, en) => (KS.lang() === "en" ? en : hi);
  const $app = document.getElementById("app");

  const PILGRIM = ["home", "parking", "ghat", "toilet", "lost", "sos", "map", "notices"];
  const ROLE_HOME = { pilgrim: "home", "parking-staff": "staff-parking", police: "staff-ghat", helpdesk: "helpdesk", medical: "medical" };

  const ui = {
    screen: "home", vtype: "car", toiletTab: "near", toiletSel: "T-042", cToilet: "T-042", cstep: 0, issue: "water", myTicket: null,
    lostTab: "report", photo: false, myLost: null, bandScanned: false, mySos: null, layer: "all",
    wa: [], waTyping: false, staffLot: "rodi", staffVt: "all", staffGhat: "hkp", staffLog: [], sheet: null, toast: null
  };

  // ---------- helpers ----------
  const statusColor = s => ({ empty: "var(--green)", low: "var(--green)", filling: "var(--amber)", medium: "var(--amber)", full: "var(--red)", high: "var(--red)", nopark: "var(--closed)" }[s]);
  const dist = km => `<span class="num">${km}</span> ${t("km")}`;
  const ghatById = id => S().ghats.find(g => g.id === id);
  const lotById = id => S().parking.find(p => p.id === id);
  // ---------- Real map for route sheets (OpenStreetMap tiles + OSM routing; SVG stays as offline fallback) ----------
  // Approximate Haridwar coordinates for the demo places.
  const GEO = {
    you: [29.9545, 78.1655],
    hkp: [29.9564, 78.1708], subhash: [29.9558, 78.1700], vishnu: [29.9548, 78.1690], birla: [29.9530, 78.1676],
    pantdweep: [29.9600, 78.1745], rodi: [29.9505, 78.1700], chamgadad: [29.9445, 78.1725], bairagi: [29.9290, 78.1520],
    alaknanda: [29.9585, 78.1725], gaughat: [29.9540, 78.1685],
    toilet: [29.9556, 78.1668], poi: [29.9523, 78.1668]
  };
  const gmapsUrl = sh => `https://www.google.com/maps/dir/?api=1&origin=${GEO.you.join(",")}&destination=${sh.to.join(",")}&travelmode=${sh.prof === "car" ? "driving" : "walking"}`;
  let leafletP = null, routeMapObj = null;
  function loadLeaflet() {
    if (window.L && window.L.map) return Promise.resolve(window.L);
    if (leafletP) return leafletP;
    leafletP = new Promise((res, rej) => {
      const css = document.createElement("link"); css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(css);
      const js = document.createElement("script"); js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      js.onload = () => res(window.L); js.onerror = () => { leafletP = null; rej(); };
      document.head.appendChild(js);
      setTimeout(() => rej(), 8000);
    });
    return leafletP;
  }
  function mountRouteMap() {
    const sh = ui.sheet, el = document.getElementById("routeMap");
    if (!sh || !sh.to || !el) return;
    const src = () => document.getElementById("routeSrc");
    loadLeaflet().then(LF => {
      if (ui.sheet !== sh || !document.body.contains(el)) return;
      if (routeMapObj) { try { routeMapObj.remove(); } catch (e) {} }
      el.innerHTML = ""; el.classList.add("live");
      const map = routeMapObj = LF.map(el, { zoomControl: false, attributionControl: true, scrollWheelZoom: false, preferCanvas: true });
      LF.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      map.attributionControl.setPrefix(false);
      LF.marker(GEO.you, { icon: LF.divIcon({ className: "", html: `<div class="rm-you"></div>`, iconSize: [18, 18], iconAnchor: [9, 9] }) }).addTo(map).bindTooltip(tx("आप", "You"), { permanent: true, direction: "right", offset: [8, 0], className: "rm-tip" });
      LF.marker(sh.to, { icon: LF.divIcon({ className: "", html: `<div class="rm-dest">${I("pin", 16, 2.4)}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }) }).addTo(map);
      map.fitBounds(LF.latLngBounds([GEO.you, sh.to]), { padding: [28, 28] });
      const draw = pts => {
        LF.polyline(pts, { color: "#3e6e4e", weight: 9, opacity: 0.25, lineCap: "round" }).addTo(map);
        LF.polyline(pts, { color: "#3e6e4e", weight: 4.5, opacity: 0.95, dashArray: "1 9", lineCap: "round" }).addTo(map);
        map.fitBounds(LF.latLngBounds(pts), { padding: [28, 28] });
      };
      const setInfo = () => {
        const dEl = document.getElementById("routeDist");
        if (dEl && sh.realM) dEl.innerHTML = `<span class="num">${fmtDist(sh.realM)}</span> • ~<span class="num">${sh.mins}</span> ${t("min")} ${sh.mode}`;
        if (src()) src().innerHTML = `${I("map", 13)} ${sh.realM ? tx("असली रास्ता • OpenStreetMap", "Real route • OpenStreetMap") : tx("सीधी दूरी दिखाई गई", "Straight-line view")}`;
      };
      if (sh.geo) { draw(sh.geo); setInfo(); return; }
      const prof = sh.prof === "car" ? "routed-car" : "routed-foot";
      const url = `https://routing.openstreetmap.de/${prof}/route/v1/driving/${GEO.you[1]},${GEO.you[0]};${sh.to[1]},${sh.to[0]}?overview=full&geometries=geojson`;
      fetch(url).then(r => r.json()).then(j => {
        const rt = j.routes && j.routes[0]; if (!rt) throw 0;
        sh.geo = rt.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        sh.realM = rt.distance; sh.m = rt.distance; sh.mins = Math.max(1, Math.round(rt.duration / 60)); sh.d = fmtDist(rt.distance);
        if (ui.sheet === sh && routeMapObj === map) { draw(sh.geo); setInfo(); }
      }).catch(() => { if (routeMapObj === map) { draw([GEO.you, sh.to]); setInfo(); } });
    }).catch(() => { if (src()) src().innerHTML = `${I("wifiOff", 13)} ${tx("ऑफ़लाइन नक़्शा", "Offline map")}`; });
  }

  // status option card used on staff screens (one-tap updates)
  const optBtn = (act, val, tone, icon, label, sub, on) => `<button class="opt-btn ${tone} ${on ? "on" : ""}" data-act="${act}" data-arg="${val}" aria-pressed="${on}">
      <span class="ob-ic">${I(icon, 20, 2.4)}</span><span class="ob-tx"><b>${label}</b><small>${sub}</small></span><span class="ob-radio">${on ? I("check", 14, 3.2) : ""}</span></button>`;
  const nearestEmpty = (type) => S().parking.filter(p => (type ? KS.vstat(p, type) : KS.lotStatus(p)) === "empty").sort((a, b) => a.dist - b.dist)[0];
  const backBtn = (to = "home") => `<button class="icon-btn" data-go="${to}">${I("back", 20)}</button>`;
  const langToggle = () => `<div class="lang-toggle"><button class="${KS.lang() === "hi" ? "on" : ""}" data-act="lang" data-arg="hi">हिं</button><button class="${KS.lang() === "en" ? "on" : ""}" data-act="lang" data-arg="en">EN</button></div>`;
  const topbar = (title, sub, opts = {}) => `
    <div class="topbar ${opts.cls || ""}">
      ${opts.back === false ? "" : backBtn(opts.back || "home")}
      ${opts.icon ? `<div class="avatar ${opts.iconCls || ""}" style="width:38px;height:38px">${I(opts.icon, 20)}</div>` : ""}
      <div class="grow"><div class="t-title">${title}</div>${sub ? `<div class="t-sub">${sub}</div>` : ""}</div>
      ${opts.right || langToggle()}
    </div>`;

  function toast(msg, icon = "check") {
    ui.toast = { msg, icon };
    render();
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { ui.toast = null; render(); }, 2600);
  }

  // ---------- Screens ----------
  const SCREENS = {};

  SCREENS.onboarding = () => ({
    raw: `
      <div class="onb fade-in">
        <div class="center">
          <div style="display:inline-block">${KS.logo(86)}</div>
          <h1>${tx("कुंभ सुविधा", "Kumbh Suvidha")}</h1>
          <div class="tg">${tx("पार्किंग • घाट • शौचालय • खोया-पाया • मदद", "Parking • Ghats • Toilets • Lost & Found • Help")}</div>
          <div style="font-size:13px;color:#f0d6b8;margin-top:6px">${tx("सीधे श्रद्धालु के फ़ोन पर", "Straight on the pilgrim's phone")}</div>
          <div class="chan">
            <span>${I("qr", 14)} ${tx("QR स्कैन", "QR scan")}</span>
            <span>${I("message", 14)} WhatsApp</span>
            <span>${I("wifiOff", 14)} ${tx("ऑफ़लाइन ऐप", "Offline app")}</span>
          </div>
        </div>
        <div class="langs">
          <p>${tx("अपनी भाषा चुनें", "Choose your language")} • Choose language</p>
          <button class="lang-btn ${KS.lang() === "hi" ? "primary" : ""}" data-act="start" data-arg="hi">हिंदी</button>
          <button class="lang-btn ${KS.lang() === "en" ? "primary" : ""}" data-act="start" data-arg="en">English</button>
          <div class="note">${tx("QR से खुला • कोई ऐप डाउनलोड नहीं • कोई रजिस्ट्रेशन नहीं", "Opened from QR • no app download • no registration")}</div>
        </div>
        ${skyline()}
      </div>`
  });

  SCREENS.home = () => {
    const em = S().notices.slice().sort((a, b) => b.id - a.id).find(n => n.type === "emergency");
    const np = nearestEmpty();
    const lowG = KS.nearestLowGhat("hkp");
    const top = `
      <div class="hdr-dark">
        <div class="topbar">
          ${KS.logo(38)}
          <div class="grow"><div class="t-title">${t("appName")}</div><div class="t-sub">${tx("हरिद्वार कुंभ", "Haridwar Kumbh")}</div></div>
          ${langToggle()}
          <button class="icon-btn" data-go="notices">${I("bell", 18)}</button>
        </div>
        <div class="hero">
          <div class="greet">🙏 ${tx("जय गंगा मैया • सुप्रभात", "Jai Ganga Maiya • Good morning")}</div>
          <div class="h1" style="margin-top:2px">${tx("आज आपको क्या चाहिए?", "What do you need today?")}</div>
          <div class="loc">${I("pin", 14)} ${tx("हर की पैड़ी के पास • GPS चालू", "Near Har Ki Pauri • GPS on")}</div>
        </div>
      </div>`;
    const body = `
      ${em ? `<div class="banner red" data-go="notices" style="cursor:pointer">${I("alert", 20)}<div><b>${t("emergency")} • <span class="num">${em.time}</span></b><span>${L(em)}</span></div></div>` : ""}
      <div class="quick mt12">
        <div class="q" data-go="parking" style="cursor:pointer"><div class="k">${tx("नज़दीकी खाली पार्किंग", "Nearest empty parking")}</div><div class="v">${np ? L(np) : "—"}</div><div class="d"><i class="dot" style="background:var(--green)"></i>${np ? dist(np.dist) : ""}</div></div>
        <div class="q" data-go="ghat" style="cursor:pointer"><div class="k">${tx("कम भीड़ वाला घाट", "Least crowded ghat")}</div><div class="v">${lowG ? L(lowG) : "—"}</div><div class="d"><i class="dot" style="background:var(--green)"></i>${t("low")} ${tx("भीड़", "crowd")}</div></div>
      </div>
      <div class="sec">${tx("सुविधाएँ", "Services")}<small>${tx("लाइव • स्टाफ़ द्वारा अपडेट", "Live • updated by staff")}</small></div>
      <div class="tiles">
        ${tile("parking", "car", t("parking"), "#fbe3c8", "var(--saffron-d)")}
        ${tile("ghat", "waves", t("ghat"), "var(--blue-l)", "var(--blue)")}
        ${tile("toilet", "toilet", t("toilet"), "var(--green-l)", "var(--green)")}
        ${tile("lost", "users", t("lost"), "var(--amber-l)", "#9a6a10")}
        ${tile("map", "map", t("map"), "var(--cream-2)", "var(--brown-700)")}
        ${tile("notices", "bell", t("notices"), "var(--red-l)", "var(--red)")}
      </div>
      <div class="card mt12 row" data-go="whatsapp" style="cursor:pointer">
        <div class="avatar" style="background:#dff5e6;color:var(--wa)">${I("message", 20)}</div>
        <div class="grow"><div style="font-weight:700">${tx("WhatsApp पर भी", "Also on WhatsApp")}</div><div class="small muted">${tx("बस 'Hi' भेजें: ऐप की ज़रूरत नहीं", "Just send 'Hi': no app needed")}</div></div>
        ${I("chevron", 18)}
      </div>
      <div class="meet mt12">
        <div class="row between"><div><div class="k">${t("meeting")}</div><div class="v">${L(S().meeting)}</div><div class="small muted">${t("meetingSub")}</div></div><div style="color:var(--blue)">${I("users", 34, 1.6)}</div></div>
        <button class="btn btn-outline mt8" style="font-size:13.5px;padding:10px;color:var(--blue)" data-act="shareMeet">${I("share", 16)} ${t("shareWa")}</button>
      </div>
      <div class="banner blue mt12">${I("wifiOff", 20)}<div><b>${tx("कमज़ोर नेटवर्क में भी चलेगा", "Works even on a weak network")}</b><span>${tx("नक़्शे और ज़रूरी जानकारी फ़ोन में सेव है", "Maps and key info are saved on the phone")}</span></div></div>`;
    return { top, body, nav: true, dark: true };
  };
  function tile(go, icon, label, bg, fg) {
    return `<button class="tile" data-go="${go}"><div class="ti" style="background:${bg};color:${fg}">${I(icon, 24)}</div>${label}</button>`;
  }

  SCREENS.parking = () => {
    const rank = p => KS.vstat(p, ui.vtype) === "nopark" ? 1 : 0;
    const list = S().parking.slice().sort((a, b) => rank(a) - rank(b) || a.dist - b.dist);
    const best = nearestEmpty(ui.vtype);
    const body = `
      <div class="chips">
        ${["car", "bus", "bike"].map(v => `<button class="chip ${ui.vtype === v ? "on" : ""}" data-act="vtype" data-arg="${v}">${I(v, 16)} ${t(v)}</button>`).join("")}
      </div>
      <div class="legend"><span><i class="dot" style="background:var(--green)"></i>${t("empty")}</span><span><i class="dot" style="background:var(--amber)"></i>${t("filling")}</span><span><i class="dot" style="background:var(--red)"></i>${t("full")}</span><span><i class="dot" style="background:var(--closed)"></i>${t("nopark")}</span><span style="margin-left:auto">${tx("नाम व दूरी उदाहरण के लिए", "Names & distances are examples")}</span></div>
      <div class="list mt12">
        ${list.map(p => {
          const vs = KS.vstat(p, ui.vtype);
          if (vs === "nopark") return `<div class="li park-closed">
            <div class="avatar" style="background:var(--cream-2);color:var(--closed)">${I(ui.vtype, 20)}</div>
            <div class="grow"><div class="t">${L(p)}</div><div class="s">${tx(`${t(ui.vtype)} के लिए पार्किंग नहीं`, `No parking for ${t(ui.vtype).toLowerCase()}s`)} • <span class="num">${p.at}</span></div></div>
            <span class="pill nopark">${t("nopark")}</span>
          </div>`;
          const pct = vs === p.status ? Math.round((p.filled / p.cap) * 100) : { empty: 35, filling: 75, full: 100 }[vs];
          return `<div class="li tap" data-act="parkSheet" data-arg="${p.id}">
            <div class="avatar" style="background:${vs === "empty" ? "var(--green-l)" : vs === "full" ? "var(--red-l)" : "var(--amber-l)"};color:${statusColor(vs)}">${I(ui.vtype, 20)}</div>
            <div class="grow"><div class="t">${L(p)}</div><div class="s">${dist(p.dist)} • ${tx("अपडेट", "updated")} <span class="num">${p.at}</span></div>
              <div class="bar"><i style="width:${pct}%;background:${statusColor(vs)}"></i></div></div>
            <span class="pill ${vs}">${t(vs)}</span>
          </div>`;
        }).join("") || `<div class="li muted">${tx("इस वाहन के लिए पार्किंग नहीं", "No parking for this vehicle")}</div>`}
      </div>
      <div class="banner green mt12">${I("check", 18)}<div><span>${tx("स्टेटस पार्किंग कर्मचारी अपने फ़ोन से एक बटन दबाकर अपडेट करते हैं: कोई सेंसर नहीं, कोई बैरियर नहीं।", "Parking staff update status with one tap on their phone: no sensors, no barriers.")}</span></div></div>
      ${best ? `<button class="btn btn-green mt12" data-act="parkSheet" data-arg="${best.id}">${I("nav", 18)} ${L(best)} ${t("routeTo")}</button>` : ""}`;
    return { top: topbar(t("parking"), tx("हर पार्किंग का लाइव स्टेटस", "Live status of every parking"), { icon: "car" }), body, nav: true };
  };

  SCREENS.ghat = () => {
    const highs = S().ghats.filter(g => g.crowd === "high");
    const body = `
      <div class="map-box">${ghatMap()}</div>
      <div class="legend"><span><i class="dot" style="background:var(--green)"></i>${t("low")}</span><span><i class="dot" style="background:var(--amber)"></i>${t("medium")}</span><span><i class="dot" style="background:var(--red)"></i>${t("high")}</span><span style="margin-left:auto">${tx("स्थिति उदाहरण के लिए", "Status for illustration")}</span></div>
      ${highs.map(h => { const s = KS.nearestLowGhat(h.id); return s ? `
        <div class="card mt12" style="border:2px solid var(--green)">
          <div style="color:var(--red);font-weight:700;font-size:13.5px">${L(h)} ${tx("पर भीड़ ज़्यादा है", "is crowded")}</div>
          <div style="font-size:21px;font-weight:700;margin-top:2px">${tx("सुझाव", "Suggestion")}: ${L(s)} ${tx("जाएँ", "")}</div>
          <button class="btn btn-green mt8" data-act="routeGhat" data-arg="${s.id}">${I("nav", 18)} ${t("showRoute")}</button>
        </div>` : ""; }).join("")}
      <div class="sec">${tx("सभी घाट", "All ghats")}<small>${tx("पुलिस / स्वयंसेवक द्वारा अपडेट", "Updated by police / volunteers")}</small></div>
      <div class="list">
        ${S().ghats.map(g => `<div class="li"><div class="avatar b">${I("waves", 20)}</div><div class="grow"><div class="t">${L(g)}</div><div class="s">${tx("अपडेट", "updated")} <span class="num">${g.at}</span></div></div><span class="pill ${g.crowd}">${t(g.crowd)}</span></div>`).join("")}
      </div>`;
    return { top: topbar(tx("किस घाट पर कितनी भीड़", "Crowd at each ghat"), tx("लाइव • हरा, पीला या लाल", "Live • green, amber or red"), { icon: "waves", iconCls: "b" }), body, nav: true };
  };

  function ghatMap() {
    const g = S().ghats;
    const pill = x => {
      const w = KS.lang() === "en" ? 56 : 46;
      return `<g transform="translate(${x.x},${x.y})">
        <rect x="${-w / 2}" y="-30" width="${w}" height="20" rx="10" fill="${statusColor(x.crowd)}"/>
        <text x="0" y="-16" text-anchor="middle" font-size="11" font-weight="700" fill="${x.crowd === "medium" ? "#3a2405" : "#fff"}">${t(x.crowd)}</text>
        <text x="0" y="6" text-anchor="middle" font-size="12.5" font-weight="700" fill="var(--ink)">${L(x)}</text>
        ${x.crowd === "high" ? `<circle cx="0" cy="-20" r="16" fill="none" stroke="var(--red)" stroke-width="2" opacity=".6"><animate attributeName="r" from="14" to="26" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" from=".6" to="0" dur="1.6s" repeatCount="indefinite"/></circle>` : ""}
      </g>`;
    };
    return `<svg viewBox="0 0 360 250" font-family="Hind, sans-serif">
      <path d="M0 215 C 70 190, 120 225, 190 200 S 300 150, 360 130 L360 175 C 300 195, 260 240, 190 240 S 70 240, 0 250 Z" fill="var(--river)"/>
      <path d="M10 232 C 80 212, 130 238, 195 220 S 300 172, 350 155" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="7 7" opacity=".9"/>
      <text x="300" y="196" font-size="13" font-weight="700" fill="var(--blue)">${tx("गंगा", "Ganga")}</text>
      <g transform="translate(180,180)"><circle r="7" fill="var(--blue)"/><circle r="13" fill="var(--blue)" opacity=".2"/></g>
      <text x="192" y="184" font-size="10.5" fill="var(--blue)" font-weight="700">${tx("आप", "You")}</text>
      ${g.map(pill).join("")}
    </svg>`;
  }

  SCREENS.toilet = () => {
    const tabs = `<div class="chips"><button class="chip ${ui.toiletTab === "near" ? "on" : ""}" data-act="toiletTab" data-arg="near">${I("pin", 15)} ${tx("नज़दीकी शौचालय", "Nearby toilets")}</button><button class="chip ${ui.toiletTab === "complain" ? "on" : ""}" data-act="toiletTab" data-arg="complain">${I("qr", 15)} ${tx("QR से शिकायत", "Complain via QR")}</button></div>`;
    let body = tabs;
    if (ui.toiletTab === "near") {
      const sel = S().toilets.find(x => x.id === ui.toiletSel);
      body += `<div class="list mt12">${S().toilets.map(x => `
        <div class="li tap ${x.id === ui.toiletSel ? "sel" : ""}" data-act="toiletSel" data-arg="${x.id}">
          <div class="avatar g">${I("toilet", 20)}</div>
          <div class="grow"><div class="t">${tx("शौचालय", "Toilet")} <span class="num">${x.id}</span></div><div class="s"><span class="num">${x.dist}</span> ${t("m")} • ${x.tags.map(t).join(" • ")}</div>
          ${x.status === "issue" ? `<div class="s" style="color:var(--saffron-d);font-weight:600">${tx("शिकायत दर्ज • सफ़ाई जारी", "Complaint filed • cleaning in progress")}</div>` : ""}</div>
          ${x.id === ui.toiletSel ? `<span style="color:var(--green)">${I("check", 20)}</span>` : I("chevron", 18)}
        </div>`).join("")}</div>
        <div class="banner amber mt12">${I("qr", 20)}<div><b>${tx("हर शौचालय पर QR स्टिकर", "QR sticker on every toilet")}</b><span>${tx("गंदगी हो या पानी न हो: स्कैन करके शिकायत करें", "Dirty or no water? Scan to complain")}</span></div></div>
        <button class="btn btn-blue mt12" data-act="routeToilet">${I("nav", 18)} <span class="num">${sel.id}</span> ${t("routeTo")}</button>`;
    } else {
      if (ui.cstep === 0) {
        body += `
          <div class="small muted mt12" style="text-align:center">${tx("स्टिकर चुनें (डेमो)", "Pick a sticker (demo)")}</div>
          <div class="chips mt8" style="justify-content:center">${S().toilets.map(x => `<button class="chip ${ui.cToilet === x.id ? "on" : ""}" data-act="cToilet" data-arg="${x.id}">${x.id}</button>`).join("")}</div>
          <div class="sticker mt12">
            <div style="color:var(--saffron-d);font-weight:700;font-size:13px">${tx("शौचालय के दरवाज़े पर स्टिकर", "Sticker on the toilet door")}</div>
            <div class="id">${ui.cToilet}</div>
            <div class="qr scan-anim">${KS.qr("toilet-" + ui.cToilet, 150)}</div>
            <div class="small muted">${tx("समस्या है? स्कैन करें", "Problem? Scan")}</div>
          </div>
          <button class="btn btn-saffron mt12" data-act="scanToilet">${I("camera", 18)} ${tx("स्कैन करें", "Scan")}</button>`;
      } else if (ui.cstep === 1) {
        body += `
          <div class="card mt12" style="text-align:center">
            <div class="small muted">${tx("शौचालय", "Toilet")}</div><div style="font:800 26px Poppins">${ui.cToilet}</div>
            <div style="font-weight:700;font-size:19px;margin-top:6px">${tx("क्या समस्या है?", "What is the problem?")}</div>
            <div class="opt-grid">${["dirty", "water", "light", "broken"].map(k => `<button class="opt ${ui.issue === k ? "on" : ""}" data-act="issue" data-arg="${k}">${t(k)}</button>`).join("")}</div>
          </div>
          <button class="btn btn-saffron mt12" data-act="submitComplaint">${I("send", 18)} ${tx("शिकायत भेजें", "Send complaint")}</button>
          <div class="small muted mt8" style="text-align:center">${tx("कोई नाम या नंबर नहीं चाहिए", "No name or number needed")}</div>`;
      } else {
        const c = S().complaints.find(x => x.no === ui.myTicket) || {};
        const st = c.status || "new";
        body += `
          <div class="card mt12" style="border:2px solid var(--saffron)">
            <div style="color:var(--saffron-d);font-weight:700;font-size:13px">${tx("शिकायत दर्ज हो गई", "Complaint registered")}</div>
            <div style="font:800 26px Poppins">#${c.no}</div>
            <div class="mt8">${tx("शौचालय", "Toilet")}: <b class="num">${c.toilet}</b></div>
            <div>${tx("समस्या", "Problem")}: <b>${t(c.issue)}</b></div>
            <div>${tx("समय", "Time")}: <b class="num">${c.time}</b></div>
            <div class="steps mt8">
              <div class="step done"><div class="sd">${I("check", 13, 3)}</div>${tx("शिकायत दर्ज", "Complaint filed")}</div>
              <div class="step done"><div class="sd">${I("check", 13, 3)}</div>${tx("प्रशासन के डैशबोर्ड पर पहुँची", "Reached admin dashboard")}</div>
              <div class="step ${st !== "new" ? "done" : "wait"}"><div class="sd">${st !== "new" ? I("check", 13, 3) : I("clock", 13, 2.5)}</div>${tx("सफ़ाई ठेकेदार को भेजा गया", "Sent to sanitation contractor")}</div>
              <div class="step ${st === "resolved" ? "done" : "wait"}"><div class="sd">${st === "resolved" ? I("check", 13, 3) : I("clock", 13, 2.5)}</div>${tx("समस्या हल", "Problem resolved")}</div>
            </div>
          </div>
          <button class="btn btn-outline mt12" data-act="newComplaint">${tx("नई शिकायत", "New complaint")}</button>`;
      }
    }
    return { top: topbar(t("toilet"), tx("नज़दीकी शौचालय • QR से शिकायत", "Nearby toilets • QR complaints"), { icon: "toilet", iconCls: "g" }), body, nav: true };
  };

  SCREENS.lost = () => {
    const tabs = `<div class="chips">
      ${[["report", "user", tx("रिपोर्ट दर्ज करें", "File report")], ["status", "activity", tx("खोज की स्थिति", "Search status")], ["band", "qr", tx("QR रिस्टबैंड", "QR wristband")]].map(([k, ic, l]) => `<button class="chip ${ui.lostTab === k ? "on" : ""}" data-act="lostTab" data-arg="${k}">${I(ic, 15)} ${l}</button>`).join("")}
    </div>`;
    let body = tabs;
    if (ui.lostTab === "report") {
      body += `
        <div class="card mt12">
          <div style="color:var(--saffron-d);font-weight:700;font-size:13.5px">${tx("परिवार रिपोर्ट दर्ज करता है", "Family files a report")}</div>
          <div class="row mt8" style="align-items:flex-start">
            <div class="photo-box ${ui.photo ? "ok" : ""}" data-act="photo">${ui.photo ? I("check", 30, 2.5) : I("camera", 28, 1.8)}</div>
            <div class="small" style="padding-top:6px">${tx("फ़ोटो", "Photo")}<br>${ui.photo ? `<b style="color:var(--green)">✓ ${tx("जोड़ी गई", "Attached")}</b>` : `<span class="muted">${tx("टैप करके जोड़ें", "Tap to add")}</span>`}</div>
          </div>
          <div class="field"><label>${tx("नाम", "Name")}</label><input id="fName" value="${tx("कमला देवी", "Kamla Devi")}"></div>
          <div class="row"><div class="field grow"><label>${tx("उम्र", "Age")}</label><input id="fAge" value="68" inputmode="numeric"></div>
            <div class="field grow"><label>${tx("कपड़े", "Clothes")}</label><input id="fClothes" value="${tx("पीली साड़ी", "Yellow saree")}"></div></div>
          <div class="field"><label>${tx("आख़िरी बार कहाँ देखा", "Last seen at")}</label><select id="fSeen">${Object.entries(KS.PLACES).map(([k, v]) => `<option value="${k}">${L(v)}</option>`).join("")}</select></div>
          <div class="field"><label>${tx("परिवार का फ़ोन", "Family phone")}</label><input id="fPhone" value="98XXX XXX10"></div>
          <button class="btn btn-saffron mt12" data-act="submitLost">${I("send", 18)} ${tx("रिपोर्ट भेजें", "Send report")}</button>
        </div>
        <div class="small muted mt8" style="text-align:center">${tx("नाम काल्पनिक", "Names are fictional")}</div>`;
    } else if (ui.lostTab === "status") {
      const r = S().lost.find(x => x.id === ui.myLost) || S().lost.find(x => x.status === "searching") || S().lost[0];
      const found = r.status === "found";
      body += `
        <div class="card mt12">
          <div class="row" style="align-items:flex-start">
            <div class="avatar" style="width:64px;height:64px;border-radius:16px">${I("user", 32, 1.6)}</div>
            <div class="grow"><div style="font-weight:700;font-size:18px">${L(r.name)}, <span class="num">${r.age}</span></div>
              <div class="small muted">${L(r.clothes)} • ${tx("आख़िरी बार", "Last seen")}: ${L(KS.PLACES[r.lastSeen])}</div>
              <div class="small muted">${tx("रिपोर्ट", "Reported")} <span class="num">${r.time}</span></div></div>
            <span class="pill ${r.status}">${t(r.status)}</span>
          </div>
        </div>
        ${found ? `<div class="banner green mt12">${I("check", 22, 2.5)}<div><b>${tx("मिल गए!", "Found!")} ${L(KS.DESKS[r.foundAt] || KS.DESKS.desk2)}</b><span>${tx("परिवार को सूचना भेजी गई। कृपया हेल्प डेस्क पर पहुँचें।", "Family has been notified. Please come to the help desk.")}</span></div></div>
          <button class="btn btn-green mt12" data-act="callDesk">${I("phone", 18)} ${tx("हेल्प डेस्क को कॉल करें", "Call help desk")}</button>` : ""}
        <div class="sec">${tx("हर हेल्प डेस्क की स्क्रीन पर", "On every help desk screen")}<small>${tx("तुरंत", "instantly")}</small></div>
        <div class="list">${Object.entries(KS.DESKS).map(([k, d]) => `
          <div class="li"><div class="avatar b">${I("monitor", 20)}</div><div class="grow"><div class="t" style="font-size:14.5px">${L(d)}</div><div class="s" style="color:var(--red)">${tx("खोज", "Missing")}: ${L(r.name)}, <span class="num">${r.age}</span></div></div><span style="color:var(--green)">${I("check", 18, 2.5)}</span></div>`).join("")}
        </div>
        <div class="banner ${found ? "green" : "blue"} mt12">${I(found ? "check" : "bell", 18)}<div><span>${tx("मिलते ही परिवार को सूचना", "Family notified as soon as found")}</span></div></div>`;
    } else {
      body += `
        <div class="card mt12" style="text-align:center">
          <div style="color:var(--saffron-d);font-weight:700;font-size:13.5px">${tx("QR रिस्टबैंड • बच्चे और बुज़ुर्ग", "QR wristband • children & elderly")}</div>
          <div class="band mt12"><div class="qrw ${ui.bandScanned ? "" : "scan-anim"}">${KS.qr("band-aarav", 64)}</div><div style="text-align:left"><b>${t("appName")}</b>${tx("स्कैन करें", "Scan me")}</div></div>
          <div class="small muted mt8">${tx("काग़ज़ का बैंड: छपाई का मामूली ख़र्च", "Paper band: minimal printing cost")}</div>
        </div>
        ${ui.bandScanned ? `
          <div class="card mt12" style="background:#eef5f0;border-color:#cfe3d5;text-align:center">
            <div class="small muted">${tx("परिवार का नंबर", "Family number")}</div>
            <div style="font:800 30px Poppins;letter-spacing:1px">98XXX XXX10</div>
            <div class="small muted">${tx("नंबर छुपा हुआ है: कॉल सीधे जुड़ती है", "Number is masked: call connects directly")}</div>
            <button class="btn btn-green mt12" data-act="callFamily">${I("phone", 18)} ${tx("कॉल करें", "Call")}</button>
          </div>
          <div class="banner blue mt12">${I("monitor", 18)}<div><span>${tx("नज़दीकी हेल्प डेस्क: हेल्प डेस्क 1 • हर की पैड़ी (200 मी)", "Nearest help desk: Help Desk 1 • Har Ki Pauri (200 m)")}</span></div></div>`
        : `<button class="btn btn-saffron mt12" data-act="scanBand">${I("camera", 18)} ${tx("बैंड स्कैन करें", "Scan band")}</button>`}`;
    }
    return { top: topbar(t("lost"), tx("बिछड़े अपनों को जल्दी मिलाएँ", "Reunite families faster"), { icon: "users" }), body, nav: true };
  };

  SCREENS.sos = () => {
    const s = S().sos.find(x => x.id === ui.mySos);
    const sent = !!s, disp = s && s.status === "dispatched";
    const top = `<div class="hdr-red">${topbar(tx("आपातकालीन मदद", "Emergency help"), tx("एक टच में मदद बुलाएँ", "Call for help in one touch"), { icon: "alert", iconCls: "r" })}</div>`;
    const body = `
      <div class="sos-wrap">
        <button class="sos-btn ${sent ? "sent" : ""}" data-act="${sent ? "noop" : "sos"}">${sent ? I("check", 70, 3) : "SOS"}</button>
        <div style="font-weight:700;font-size:17px;margin-top:22px">${sent ? tx("मदद आ रही है", "Help is on the way") : tx("एक टच में मदद बुलाएँ", "Tap once to call for help")}</div>
        ${sent ? `<div style="color:var(--green);font-weight:700;font-size:14px">✓ ${tx("लोकेशन भेज दी गई", "Location sent")}</div>` : `<div class="small muted">${tx("आपकी लोकेशन नज़दीकी हेल्प डेस्क / मेडिकल पोस्ट को जाएगी", "Your location goes to the nearest help desk / medical post")}</div>`}
      </div>
      ${sent ? `<div class="card mt12"><div class="steps">
        <div class="step done"><div class="sd">${I("check", 13, 3)}</div><div>${tx("लोकेशन भेज दी गई", "Location sent")} • <span class="num">${s.time}</span></div></div>
        <div class="step done"><div class="sd">${I("check", 13, 3)}</div><div>${tx("मेडिकल पोस्ट 3 को सूचना", "Medical Post 3 alerted")} • <span class="num">${s.dist}</span> ${t("m")} ${tx("दूर", "away")}</div></div>
        <div class="step ${disp ? "done" : "wait"}"><div class="sd">${disp ? I("check", 13, 3) : I("clock", 13, 2.5)}</div><div>${disp ? tx("टीम रवाना • 2 मिनट में पहुँचेगी", "Team on the way • arriving in 2 min") : tx("टीम भेजी जा रही है…", "Dispatching team…")}</div></div>
      </div><button class="btn btn-outline mt12" data-act="cancelSos">${tx("SOS रद्द करें", "Cancel SOS")}</button></div>` : ""}
      <div class="row mt12" style="gap:10px">
        <button class="btn btn-outline" data-act="call112" style="flex:1">${I("phone", 16)} <span class="num">112</span></button>
        <button class="btn btn-outline" data-act="call108" style="flex:1">${I("hospital", 16)} <span class="num">108</span> ${tx("एम्बुलेंस", "Ambulance")}</button>
      </div>
      <div class="meet mt12">
        <div class="row between"><div><div class="k">${t("meeting")}</div><div class="v">${L(S().meeting)}</div><div class="small muted">${t("meetingSub")}</div></div><div style="color:var(--blue)">${I("users", 34, 1.6)}</div></div>
        <button class="btn btn-wa mt8" style="font-size:13.5px;padding:10px" data-act="shareMeet">${I("share", 16)} ${t("shareWa")}</button>
      </div>`;
    return { top, body, nav: true };
  };

  const POIS = [
    { k: "water", ic: "droplet", c: "var(--blue)", x: 120, y: 120, hi: "पीने का पानी • स्टैंड 4", en: "Drinking water • Stand 4", d: 90 },
    { k: "water", ic: "droplet", c: "var(--blue)", x: 250, y: 70, hi: "पीने का पानी • स्टैंड 9", en: "Drinking water • Stand 9", d: 310 },
    { k: "food", ic: "utensils", c: "var(--saffron-d)", x: 80, y: 80, hi: "भंडारा • शांतिकुंज सेवा", en: "Bhandara • Shantikunj Seva", d: 400 },
    { k: "food", ic: "utensils", c: "var(--saffron-d)", x: 300, y: 120, hi: "भंडारा • अखाड़ा सेवा", en: "Bhandara • Akhara Seva", d: 650 },
    { k: "stay", ic: "home", c: "#9a6a10", x: 40, y: 140, hi: "धर्मशाला • गीता भवन", en: "Dharamshala • Gita Bhawan", d: 700 },
    { k: "shuttle", ic: "bus", c: "var(--blue)", x: 190, y: 40, hi: "शटल बस स्टॉप • पंतद्वीप", en: "Shuttle stop • Pantdweep", d: 520 },
    { k: "hospital", ic: "hospital", c: "var(--red)", x: 330, y: 60, hi: "अस्पताल • मेला अस्पताल", en: "Hospital • Mela Hospital", d: 1100 },
    { k: "hospital", ic: "hospital", c: "var(--red)", x: 160, y: 90, hi: "मेडिकल पोस्ट 3", en: "Medical Post 3", d: 120 },
    { k: "police", ic: "shield", c: "var(--blue)", x: 230, y: 130, hi: "पुलिस चौकी • हर की पैड़ी", en: "Police chowki • Har Ki Pauri", d: 180 }
  ];

  SCREENS.map = () => {
    const layers = [["all", "grid", tx("सब", "All")], ["water", "droplet", tx("पीने का पानी", "Water")], ["food", "utensils", tx("भंडारा", "Bhandara")], ["stay", "home", tx("धर्मशाला", "Dharamshala")], ["shuttle", "bus", tx("शटल बस", "Shuttle")], ["hospital", "hospital", tx("अस्पताल", "Hospital")], ["police", "shield", tx("पुलिस चौकी", "Police")]];
    const pois = POIS.filter(p => ui.layer === "all" || p.k === ui.layer).sort((a, b) => a.d - b.d);
    const body = `
      <div class="chips">${layers.map(([k, ic, l]) => `<button class="chip ${ui.layer === k ? "on" : ""}" data-act="layer" data-arg="${k}">${I(ic, 15)} ${l}</button>`).join("")}</div>
      <div class="map-box mt12">
        <svg viewBox="0 0 360 230" font-family="Hind, sans-serif">
          <rect width="360" height="230" fill="#fbf3e4"/>
          <path d="M0 60 L360 30 M0 150 L360 110 M100 0 L130 230 M240 0 L260 230" stroke="#efdcbf" stroke-width="7" fill="none"/>
          <path d="M0 200 C 80 175, 140 210, 200 190 S 300 150, 360 140 L360 190 C 300 200, 260 230, 200 230 L0 230 Z" fill="var(--river)"/>
          <text x="20" y="222" font-size="12" font-weight="700" fill="var(--blue)">${tx("गंगा", "Ganga")}</text>
          ${pois.map(p => `<g transform="translate(${p.x},${p.y})"><circle r="14" fill="#fff" stroke="${p.c}" stroke-width="2"/><g transform="translate(-8,-8)" style="color:${p.c}">${KS.icon(p.ic, 16, 2.2)}</g></g>`).join("")}
          <g transform="translate(200,160)"><circle r="7" fill="var(--blue)"/><circle r="14" fill="var(--blue)" opacity=".2"/></g>
          <text x="210" y="164" font-size="10.5" font-weight="700" fill="var(--blue)">${tx("आप", "You")}</text>
        </svg>
      </div>
      <div class="banner blue mt8">${I("wifiOff", 18)}<div><span>${t("offline")}</span></div></div>
      <div class="sec">${tx("आपके पास", "Near you")}<small>${tx("दूरी उदाहरण", "example distances")}</small></div>
      <div class="list">${pois.map(p => `<div class="li"><div class="avatar" style="color:${p.c}">${I(p.ic, 20)}</div><div class="grow"><div class="t" style="font-size:14.5px">${tx(p.hi, p.en)}</div><div class="s"><span class="num">${p.d}</span> ${t("m")}</div></div><button class="icon-btn" data-act="routePoi">${I("nav", 16)}</button></div>`).join("")}</div>`;
    return { top: topbar(tx("एक ही नक़्शे पर", "All on one map"), tx("पानी • भंडारा • धर्मशाला • शटल • अस्पताल • पुलिस", "Water • food • stay • shuttle • hospital • police"), { icon: "map" }), body, nav: true };
  };

  const NICON = { emergency: ["bell", "var(--red)", "r"], diversion: ["alert", "var(--red)", "r"], snan: ["clock", "var(--saffron-d)", ""], weather: ["cloud", "var(--blue)", "b"] };
  SCREENS.notices = () => {
    const ns = S().notices.slice().sort((a, b) => b.id - a.id);
    const body = `
      <div class="list">${ns.map(n => { const [ic, c, cls] = NICON[n.type]; return `
        <div class="li" style="align-items:flex-start"><div class="avatar ${cls}" style="color:${c}">${I(ic, 20)}</div>
          <div class="grow"><div class="row between"><div class="t" style="font-size:14.5px">${t(n.type)}</div><span class="small muted num">${n.time}</span></div><div class="s" style="color:var(--ink);font-size:13.5px;margin-top:2px">${L(n)}</div></div></div>`; }).join("")}</div>
      <div class="sec">${tx("रास्तों की स्थिति", "Road status")}<small>${tx("प्रशासन द्वारा अपडेट", "updated by administration")}</small></div>
      <div class="list">${S().diversions.map(d => `<div class="li"><div class="avatar ${d.open ? "g" : "r"}">${I(d.open ? "check" : "x", 20)}</div><div class="grow"><div class="t" style="font-size:14.5px">${L(d)}</div></div><span class="pill ${d.open ? "empty" : "full"}">${d.open ? t("open") : t("closed")}</span></div>`).join("")}</div>
      <div class="sec">${tx("प्रमुख स्नान पर्व", "Major snan festivals")}<small>${tx("तिथियाँ प्रशासन घोषित करेगा", "dates announced by administration")}</small></div>
      <div class="card">${[["मकर संक्रांति", "Makar Sankranti"], ["मौनी अमावस्या", "Mauni Amavasya"], ["बसंत पंचमी", "Basant Panchami"], ["माघ पूर्णिमा", "Magh Purnima"], ["महाशिवरात्रि", "Mahashivratri"], ["चैत्र / बैसाखी स्नान", "Chaitra / Baisakhi snan"]].map((x, i) => `<div class="log-li"><span style="color:var(--saffron-d)">${I("clock", 16)}</span><div class="grow">${tx(x[0], x[1])}</div>${i === 1 ? `<span class="pill new">${tx("आज", "Today")}</span>` : ""}</div>`).join("")}</div>`;
    return { top: topbar(tx("ज़रूरी सूचनाएँ", "Important notices"), tx("डायवर्जन • स्नान • मौसम • आपातकालीन", "Diversions • snan • weather • emergency"), { icon: "bell", iconCls: "r" }), body, nav: true };
  };

  // ---------- WhatsApp ----------
  SCREENS.whatsapp = () => {
    if (!ui.wa.length) ui.wa = [];
    const msgs = ui.wa.map(m => `<div class="msg ${m.out ? "out" : "in"}">${m.text}<div class="tm num">${m.time}${m.out ? " ✓✓" : ""}</div></div>`).join("");
    const started = ui.wa.length > 0;
    return {
      raw: `
        <div class="statusbar" style="background:#075e54;color:#fff">${statusInner()}</div>
        <div class="wa-top"><button data-go="home" style="color:#fff">${I("back", 22)}</button><div class="av">${KS.logo(34)}</div><div class="grow"><div class="n">${t("appName")} ✓</div><div class="s">${ui.waTyping ? tx("टाइप कर रहा है…", "typing…") : tx("आधिकारिक सेवा • बिज़नेस अकाउंट", "Official service • business account")}</div></div></div>
        <div class="wa-body" id="waBody">
          <div style="text-align:center;margin:6px 0 10px"><span style="background:#fff3c4;color:#5b4a12;font-size:11.5px;padding:4px 10px;border-radius:8px">${tx("ऐप नहीं खोलते? कोई बात नहीं: बस 'Hi' भेजें", "Don't use apps? No problem: just send 'Hi'")}</span></div>
          ${msgs}
          ${ui.waTyping ? `<div class="msg in"><span class="typing"><i></i><i></i><i></i></span></div>` : ""}
        </div>
        <div class="wa-quick"><div class="qr-row">
          ${!started ? `<button data-act="wa" data-arg="Hi">Hi 👋</button>` : ["1", "2", "3", "4"].map(n => `<button data-act="wa" data-arg="${n}">${n}</button>`).join("") + `<button data-act="wa" data-arg="Hi">${tx("मेनू", "Menu")}</button>`}
        </div></div>`
    };
  };
  function waReply(inp) {
    const np = nearestEmpty("car");
    const fill = S().parking.filter(p => p.status === "filling").sort((a, b) => a.dist - b.dist)[0];
    const lowG = KS.nearestLowGhat("hkp");
    const menu = tx("🙏 कुंभ सुविधा में स्वागत है।\n1 पार्किंग • 2 शौचालय\n3 घाट • 4 मदद\n\nनंबर लिखकर भेजें।", "🙏 Welcome to Kumbh Suvidha.\n1 Parking • 2 Toilets\n3 Ghats • 4 Help\n\nReply with a number.");
    if (/^hi|^मेनू|^menu/i.test(inp)) return menu;
    if (inp === "1") return tx(`🅿️ नज़दीकी खाली पार्किंग: ${np ? L(np) + " • " + np.dist + " किमी" : "अभी कोई नहीं"}\n${fill ? "🟡 भर रही है: " + L(fill) + "\n" : ""}📍 रास्ता: ks.in/p/${np ? np.id : ""}`, `🅿️ Nearest empty parking: ${np ? L(np) + " • " + np.dist + " km" : "none right now"}\n${fill ? "🟡 Filling: " + L(fill) + "\n" : ""}📍 Route: ks.in/p/${np ? np.id : ""}`);
    if (inp === "2") return tx("🚻 नज़दीकी शौचालय: T-042 • 150 मी\n(महिला/पुरुष • दिव्यांग सुलभ)\nसमस्या हो तो दरवाज़े पर लगा QR स्कैन करें।", "🚻 Nearest toilet: T-042 • 150 m\n(Women/Men • accessible)\nProblem? Scan the QR on the door.");
    if (inp === "3") return S().ghats.map(g => `${g.crowd === "high" ? "🔴" : g.crowd === "medium" ? "🟡" : "🟢"} ${L(g)}: ${t(g.crowd)}`).join("\n") + (lowG ? tx(`\n\n👉 सुझाव: ${L(lowG)} जाएँ`, `\n\n👉 Suggestion: go to ${L(lowG)}`) : "");
    if (inp === "4") return tx(`🆘 मदद\n• आपात स्थिति: 112 / 108\n• खोया-पाया: नज़दीकी हेल्प डेस्क\n• मिलन स्थल: ${L(S().meeting)}\n• SOS ऐप: ks.in/sos`, `🆘 Help\n• Emergency: 112 / 108\n• Lost & found: nearest help desk\n• Meeting point: ${L(S().meeting)}\n• SOS: ks.in/sos`);
    return menu;
  }

  // ---------- Staff: parking ----------
  SCREENS["staff-parking"] = () => {
    const p = lotById(ui.staffLot);
    const cur = ui.staffVt === "all" ? KS.lotStatus(p) : KS.vstat(p, ui.staffVt);
    const top = `<div class="hdr-staff">${topbar(tx("पार्किंग कर्मचारी", "Parking staff"), `${L(p)} • ${tx("ड्यूटी पर", "on duty")}`, { back: false, icon: "car", iconCls: "g", right: langToggle() })}</div>`;
    const body = `
      <div class="small muted" style="margin:2px 2px 6px">${tx("डेमो: पार्किंग बदलें", "Demo: switch lot")}</div>
      <div class="chips">${S().parking.map(x => `<button class="chip ${x.id === ui.staffLot ? "on" : ""}" data-act="staffLot" data-arg="${x.id}">${L(x)}</button>`).join("")}</div>
      <div style="font-weight:700;font-size:15px;margin-top:14px">${tx("1. वाहन चुनें", "1. Choose vehicle")}</div>
      <div class="vt-grid">
        ${["all", ...KS.VT].map(v => { const s = v === "all" ? KS.lotStatus(p) : KS.vstat(p, v); return `<button class="vt-tile ${ui.staffVt === v ? "on" : ""}" data-act="staffVt" data-arg="${v}">
          <span class="vt-ic">${I(v === "all" ? "car" : v, 20)}</span><b>${v === "all" ? t("allVeh") : t(v)}</b><span class="pill ${s}">${t(s)}</span></button>`; }).join("")}
      </div>
      <div class="card mt12 big-status">
        <div class="lbl">${tx("अभी का स्टेटस", "Current status")} • ${ui.staffVt === "all" ? t("allVeh") : t(ui.staffVt)}</div>
        <div class="val" style="color:${statusColor(cur)}">${t(cur)}</div>
        <div class="small muted">${tx("आख़िरी अपडेट", "Last update")} <span class="num">${p.at}</span></div>
      </div>
      <div style="font-weight:700;font-size:15px;margin-top:16px">${tx("2. एक बटन दबाएँ: स्टेटस सबको दिख जाता है", "2. Tap one button: everyone sees the status")}</div>
      <div class="ob-grid two">
        ${optBtn("setPark", "empty", "g", "check", t("empty"), tx("जगह उपलब्ध है", "Space available"), cur === "empty")}
        ${optBtn("setPark", "filling", "a", "clock", t("filling"), tx("जल्दी भर रही है", "Filling up fast"), cur === "filling")}
        ${optBtn("setPark", "full", "r", "alert", t("full"), tx("वाहन दूसरी जगह भेजें", "Send vehicles elsewhere"), cur === "full")}
        ${optBtn("setPark", "nopark", "k", "x", ui.staffVt === "all" ? tx("पार्किंग बंद", "Lot closed") : t("nopark"), ui.staffVt === "all" ? tx("कोई वाहन नहीं", "No vehicles allowed") : tx(`${t(ui.staffVt)} यहाँ नहीं`, `No ${t(ui.staffVt).toLowerCase()}s here`), cur === "nopark")}
      </div>
      <div class="banner green mt12">${I("check", 18)}<div><span>${tx("कोई सेंसर नहीं, कोई बैरियर नहीं", "No sensors, no barriers")}</span></div></div>
      ${ui.staffLog.length ? `<div class="sec">${tx("मेरे अपडेट", "My updates")}</div><div class="card">${ui.staffLog.slice(0, 5).map(l => `<div class="log-li"><span class="num muted">${l.time}</span><div class="grow">${l.text}</div></div>`).join("")}</div>` : ""}`;
    return { top, body, nav: false };
  };

  // ---------- Staff: ghat (police / volunteer) ----------
  SCREENS["staff-ghat"] = () => {
    const g = ghatById(ui.staffGhat);
    const sug = g.crowd === "high" ? KS.nearestLowGhat(g.id) : null;
    const top = `<div class="hdr-blue">${topbar(tx("पुलिस / स्वयंसेवक", "Police / volunteer"), `${L(g)} • ${tx("फ़ोन से अपडेट", "update from phone")}`, { back: false, icon: "shield", iconCls: "b", right: langToggle() })}</div>`;
    const body = `
      <div class="chips">${S().ghats.map(x => `<button class="chip ${x.id === ui.staffGhat ? "on" : ""}" data-act="staffGhat" data-arg="${x.id}">${L(x)}</button>`).join("")}</div>
      <div class="card mt12 big-status">
        <div class="lbl">${L(g)} • ${tx("भीड़", "crowd")}</div>
        <div class="val" style="color:${statusColor(g.crowd)}">${t(g.crowd)}</div>
        <div class="small muted">${tx("आख़िरी अपडेट", "Last update")} <span class="num">${g.at}</span></div>
      </div>
      <div style="font-weight:700;font-size:15px;margin-top:16px">${tx("भीड़ कितनी है? एक बटन दबाएँ", "How crowded is it? Tap one")}</div>
      <div class="ob-grid">
        ${optBtn("setGhat", "low", "g", "users", t("low"), tx("आराम से स्नान हो सकता है", "Easy to bathe"), g.crowd === "low")}
        ${optBtn("setGhat", "medium", "a", "users", t("medium"), tx("भीड़ है, आगे बढ़ते रहें", "Busy, keep people moving"), g.crowd === "medium")}
        ${optBtn("setGhat", "high", "r", "alert", t("high"), tx("श्रद्धालुओं को दूसरे घाट भेजें", "Divert pilgrims to another ghat"), g.crowd === "high")}
      </div>
      ${sug ? `<div class="banner green mt12">${I("nav", 18)}<div><b>${tx("श्रद्धालुओं को अपने-आप सुझाव", "Pilgrims get an automatic suggestion")}</b><span>${L(g)} ${tx("की जगह", "instead go to")} ${L(sug)} ${tx("जाएँ", "")}</span></div></div>` : ""}
      <div class="banner blue mt12">${I("shield", 18)}<div><span>${tx("कोई कैमरा नहीं: ड्यूटी पर तैनात स्टाफ़ ही अपडेट करता है", "No cameras: on-duty staff do the updates")}</span></div></div>`;
    return { top, body, nav: false };
  };

  // ---------- Help desk ----------
  SCREENS.helpdesk = () => {
    const act = S().lost.filter(x => x.status === "searching").sort((a, b) => b.id - a.id);
    const done = S().lost.filter(x => x.status === "found");
    const top = `<div class="hdr-dark">${topbar(tx("हेल्प डेस्क 2", "Help Desk 2"), tx("रेलवे स्टेशन • खोया-पाया", "Railway Station • Lost & found"), { back: false, icon: "monitor", right: langToggle() })}</div>`;
    const body = `
      <div class="sec" style="margin-top:4px">${tx("खोज जारी", "Active searches")} <span class="pill searching">${act.length}</span></div>
      ${act.map(r => `
        <div class="card" style="border-left:4px solid var(--red)">
          <div class="row" style="align-items:flex-start">
            <div class="avatar" style="width:56px;height:56px">${I("user", 28, 1.6)}</div>
            <div class="grow"><div style="font-weight:700;font-size:17px">${L(r.name)}, <span class="num">${r.age}</span></div>
              <div class="small">${L(r.clothes)}</div><div class="small muted">${tx("आख़िरी बार", "Last seen")}: ${L(KS.PLACES[r.lastSeen])} • <span class="num">${r.time}</span></div></div>
          </div>
          <button class="btn btn-green mt8" data-act="markFound" data-arg="${r.id}">${I("check", 18, 2.5)} ${tx("मिल गए: परिवार को सूचना भेजें", "Found: notify family")}</button>
        </div>`).join("") || `<div class="card muted" style="text-align:center">${tx("कोई सक्रिय खोज नहीं", "No active searches")}</div>`}
      <button class="btn btn-saffron mt12" data-act="deskBand">${I("qr", 18)} ${tx("रिस्टबैंड स्कैन करें", "Scan a wristband")}</button>
      <div class="sec">${tx("आज मिलाए गए", "Reunited today")}</div>
      <div class="list">${done.map(r => `<div class="li"><div class="avatar g">${I("check", 20)}</div><div class="grow"><div class="t" style="font-size:14.5px">${L(r.name)}, <span class="num">${r.age}</span></div><div class="s">${L(KS.DESKS[r.foundAt] || KS.DESKS.desk2)}</div></div><span class="pill found">${t("found")}</span></div>`).join("")}</div>`;
    return { top, body, nav: false };
  };

  // ---------- Medical post ----------
  SCREENS.medical = () => {
    const list = S().sos.slice().sort((a, b) => b.id - a.id);
    const top = `<div class="hdr-red">${topbar(tx("मेडिकल पोस्ट 3", "Medical Post 3"), tx("SOS अलर्ट • हर की पैड़ी क्षेत्र", "SOS alerts • Har Ki Pauri zone"), { back: false, icon: "hospital", iconCls: "r", right: langToggle() })}</div>`;
    const body = list.map(s => `
      <div class="card" style="border:2px solid ${s.status === "new" ? "var(--red)" : "var(--line)"};margin-bottom:12px">
        <div class="row between"><div style="color:var(--red);font-weight:700;font-size:13px">${tx("मेडिकल पोस्ट 3 • अलर्ट", "Medical Post 3 • alert")}</div><span class="pill ${s.status === "new" ? "sos" : "dispatched"}">${s.status === "new" ? "SOS" : t("dispatched")}</span></div>
        <div style="font-weight:800;font-size:22px;margin-top:2px">${tx("SOS मिला", "SOS received")}</div>
        <div class="row mt8" style="gap:6px;color:var(--red)">${I("pin", 18)}<span style="color:var(--ink)">${tx("लोकेशन", "Location")}: <b class="num">${s.dist}</b> ${t("m")} ${tx("दूर", "away")} • <span class="num">${s.time}</span></span></div>
        ${s.status === "new" ? `<button class="btn btn-red mt12" data-act="dispatch" data-arg="${s.id}">${tx("टीम भेजें", "Send team")}</button>` : `<div class="banner green mt8">${I("check", 16)}<div><span>${tx("टीम रवाना हो चुकी है", "Team is on the way")}</span></div></div>`}
      </div>`).join("") || `<div class="card muted" style="text-align:center">${tx("कोई SOS नहीं", "No SOS")}</div>`;
    return { top, body, nav: false };
  };

  // ---------- Sheets ----------
  function sheetHtml() {
    if (!ui.sheet) return "";
    let inner = "";
    if (ui.sheet.type === "route") {
      const { name, d, mins, mode, warn } = ui.sheet;
      inner = `
        <div style="font-weight:700;font-size:19px">${name}</div>
        <div class="small muted" id="routeDist"><span class="num">${d}</span> • ~<span class="num">${mins}</span> ${t("min")} ${mode}</div>
        ${warn ? `<div class="banner red mt8">${I("alert", 18)}<div><span>${warn}</span></div></div>` : ""}
        <div class="map-box mt12 route-map" id="routeMap"><svg viewBox="0 0 340 170">
          <rect width="340" height="170" fill="#fbf3e4"/>
          <path d="M0 40 L340 20 M0 120 L340 100 M90 0 L110 170 M230 0 L250 170" stroke="#efdcbf" stroke-width="8" fill="none"/>
          <path d="M40 140 C 90 130, 100 90, 150 85 S 240 60, 290 40" fill="none" stroke="var(--green)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 10"/>
          <path d="M40 140 C 90 130, 100 90, 150 85 S 240 60, 290 40" fill="none" stroke="var(--green)" stroke-width="5" stroke-linecap="round" opacity=".35"/>
          <circle cx="40" cy="140" r="8" fill="var(--blue)"/><text x="52" y="152" font-size="11" font-weight="700" fill="var(--blue)">${tx("आप", "You")}</text>
          ${destPin(ui.sheet.kind, 290, 40, 13)}
        </svg></div>
        ${ui.sheet.to ? `<div class="map-foot"><span id="routeSrc">${I("map", 13)} ${tx("असली नक़्शा लोड हो रहा है…", "Loading live map…")}</span><a href="${gmapsUrl(ui.sheet)}" target="_blank" rel="noopener">${tx("Google Maps में खोलें", "Open in Google Maps")} ↗</a></div>` : ""}
        <button class="btn btn-green mt12" data-act="startNav">${I("nav", 18)} ${tx("नेविगेशन शुरू करें", "Start navigation")}</button>
        <button class="btn btn-outline mt8" data-act="closeSheet">${tx("बंद करें", "Close")}</button>`;
    } else if (ui.sheet.type === "band") {
      inner = `<div style="text-align:center"><div class="band-qr-full"><div class="qrbox">${KS.qr("band-x", 180)}</div><div class="band-tag">${I("qr", 14)} <b>${t("appName")}</b> • ${tx("रिस्टबैंड", "Wristband")}</div></div>
        <div class="small muted mt12">${tx("परिवार का नंबर", "Family number")}</div><div style="font:800 28px Poppins">97XXX XXX44</div>
        <button class="btn btn-green mt12" data-act="callFamily">${I("phone", 18)} ${tx("परिवार को कॉल करें", "Call family")}</button>
        <button class="btn btn-outline mt8" data-act="closeSheet">${tx("बंद करें", "Close")}</button></div>`;
    }
    return `<div class="sheet-wrap" data-act="closeSheetBg"><div class="sheet"><div class="grab"></div>${inner}</div></div>`;
  }

  // ---------- Shell ----------
  function statusInner() {
    return `<span class="num">${KS.now()}</span><span class="sb-r">${I("signal", 14)}<span style="font-size:11px">4G</span>${I("battery", 18)}</span>`;
  }

  // ---------- Turn-by-turn navigation ----------
  const DEST = { parking: ["P", "var(--green)"], toilet: ["toilet", "var(--green)"], ghat: ["waves", "var(--blue)"], poi: ["pin", "var(--saffron-d)"] };
  function destPin(kind, x, y, r) {
    const [ic, c] = DEST[kind] || DEST.poi;
    const inner = ic === "P" ? `<text y="${r * 0.42}" text-anchor="middle" font-size="${r * 1.25}" font-weight="800" fill="#fff" font-family="Poppins, sans-serif">P</text>` : `<g transform="translate(${-r * 0.6},${-r * 0.6})" style="color:#fff">${KS.icon(ic, r * 1.2, 2.4)}</g>`;
    return `<g transform="translate(${x},${y})"><circle r="${r + 5}" fill="${c}" opacity=".2"/><circle r="${r}" fill="${c}" stroke="#fff" stroke-width="2.5"/>${inner}</g>`;
  }
  const NAV_PTS = [[80, 530], [80, 470], [200, 470], [200, 300], [300, 300], [300, 150]];
  const NAV_LEN = NAV_PTS.slice(1).map((p, i) => Math.hypot(p[0] - NAV_PTS[i][0], p[1] - NAV_PTS[i][1]));
  const NAV_TOT = NAV_LEN.reduce((a, b) => a + b, 0);
  function navSteps(n) {
    const dest = n.name;
    return [
      { dir: "up", hi: "सीधे चलें • स्टेशन रोड", en: "Head straight on Station Road" },
      { dir: "right", hi: "दाएँ मुड़ें • घंटाघर की ओर", en: "Turn right towards Clock Tower" },
      { dir: "left", hi: "बाएँ मुड़ें • अपर रोड", en: "Turn left onto Upper Road" },
      { dir: "right", hi: "दाएँ मुड़ें • घाट मार्ग", en: "Turn right onto Ghat Road" },
      { dir: "left", hi: "बाएँ मुड़ें • मंज़िल सामने", en: "Turn left • destination ahead" },
      { dir: "flag", hi: "आप पहुँच गए: " + dest, en: "You have arrived: " + dest }
    ];
  }
  const ARROW = {
    up: '<path d="M12 20V5M6 11l6-6 6 6"/>',
    right: '<path d="M6 20v-7a4 4 0 0 1 4-4h9M15 5l4 4-4 4"/>',
    left: '<path d="M18 20v-7a4 4 0 0 0-4-4H5M9 5 5 9l4 4"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
  };
  const arrowSvg = (d, sz) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${ARROW[d]}</svg>`;
  function fmtDist(m) { return m >= 1000 ? (m / 1000).toFixed(1) + " " + t("km") : Math.max(10, Math.round(m / 10) * 10) + " " + t("m"); }
  function navState() {
    const n = ui.nav, steps = navSteps(n), i = n.step;
    const done = NAV_LEN.slice(0, i).reduce((a, b) => a + b, 0);
    const left = n.m * (1 - done / NAV_TOT);
    const nextLeg = i < NAV_LEN.length ? n.m * NAV_LEN[i] / NAV_TOT : 0;
    const cur = steps[Math.min(i + 1, steps.length - 1)];
    return { steps, i, left, nextLeg, cur, arrived: i >= NAV_PTS.length - 1, mins: Math.max(1, Math.round(n.mins * left / n.m)) };
  }
  SCREENS.navigate = () => {
    const n = ui.nav;
    if (!n) return SCREENS.home();
    const st = navState();
    const [mx, my] = NAV_PTS[st.i];
    const routeD = "M" + NAV_PTS.map(p => p.join(" ")).join(" L");
    const raw = `
      <div class="nav-scr">
        <svg class="nav-map" viewBox="18 0 360 640" preserveAspectRatio="xMidYMid slice" font-family="Hind, sans-serif">
          <rect width="360" height="640" fill="#f6ecdb"/>
          <g fill="#efe1c9">
            <rect x="96" y="320" width="88" height="130" rx="8"/><rect x="216" y="320" width="64" height="130" rx="8"/><rect x="96" y="160" width="88" height="120" rx="8"/>
            <rect x="0" y="490" width="62" height="150" rx="8"/><rect x="100" y="490" width="80" height="100" rx="8"/><rect x="0" y="320" width="62" height="130" rx="8"/>
          </g>
          <rect x="216" y="168" width="64" height="112" rx="8" fill="#dcebd3"/>
          <path d="M318 0 C 330 120, 312 260, 340 400 S 350 560, 360 640 L360 0 Z" fill="var(--river)"/>
          <text x="331" y="250" font-size="12" font-weight="700" fill="var(--blue)" transform="rotate(80 331 250)">${tx("गंगा", "Ganga")}</text>
          <g stroke="#fffaf0" stroke-width="16" stroke-linecap="round" fill="none">
            <path d="M0 470 H360 M0 300 H320 M0 140 H330 M80 0 V640 M200 0 V640 M300 0 V640"/>
          </g>
          <g font-size="10" fill="#9a7a5e" font-weight="600">
            <text x="86" y="620" transform="rotate(-90 86 620)">${tx("स्टेशन रोड", "Station Rd")}</text>
            <text x="96" y="492">${tx("अपर रोड", "Upper Rd")}</text>
            <text x="214" y="326">${tx("घाट मार्ग", "Ghat Rd")}</text>
            <text x="222" y="230">${tx("पार्क", "Park")}</text>
          </g>
          <path d="${routeD}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${routeD}" fill="none" stroke="var(--green)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".35"/>
          <path id="navDone" d="M${NAV_PTS.slice(st.i).map(p => p.join(" ")).join(" L")}" fill="none" stroke="var(--green)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
          <g transform="translate(200,470)"><rect x="8" y="10" width="62" height="20" rx="10" fill="#fff" stroke="#e6d3b5"/><text x="39" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="var(--brown-700)">${tx("घंटाघर", "Clock Tower")}</text></g>
          ${destPin(n.kind, ...NAV_PTS[NAV_PTS.length - 1], 15)}
          <g id="navMe" style="transform:translate(${mx}px,${my}px)"><circle r="22" fill="var(--blue)" opacity=".15"/><circle r="11" fill="var(--blue)" stroke="#fff" stroke-width="3.5"/></g>
        </svg>
        <div class="statusbar nav-sb">${statusInner()}</div>
        <div class="nav-top ${st.arrived ? "arrived" : ""}" id="navTop">${navTopHtml(st)}</div>
        <div class="nav-side">
          <button class="nav-fab" data-act="navMute" title="${tx("आवाज़", "Voice")}">${I(n.muted ? "volumeX" : "volume", 20)}</button>
          <button class="nav-fab" data-act="navSkip" title="${tx("अगला मोड़ (डेमो)", "Next turn (demo)")}">${I("chevron", 20)}</button>
        </div>
        <div class="nav-bottom" id="navBottom">${navBottomHtml(st)}</div>
      </div>`;
    return { raw };
  };
  function navTopHtml(st) {
    if (st.arrived) return `<div class="nt-ic">${arrowSvg("flag", 30)}</div><div class="grow"><div class="nt-d">${tx("आप पहुँच गए", "You have arrived")}</div><div class="nt-t">${ui.nav.name}</div></div>`;
    const nx = st.steps[st.i + 2];
    return `<div class="nt-ic">${arrowSvg(st.cur.dir, 30)}</div><div class="grow"><div class="nt-d num">${fmtDist(st.nextLeg)}</div><div class="nt-t">${tx(st.cur.hi, st.cur.en)}</div></div>
      ${nx ? `<div class="nt-next"><small>${tx("फिर", "Then")}</small>${arrowSvg(nx.dir, 18)}</div>` : ""}`;
  }
  function navBottomHtml(st) {
    const n = ui.nav;
    if (st.arrived) return `<div class="nb-row"><div class="nb-dest"><div class="nb-ico">${I(n.kind === "parking" ? "car" : n.kind === "toilet" ? "toilet" : n.kind === "ghat" ? "waves" : "pin", 22)}</div><div class="grow"><b>${n.name}</b><span>${tx("सुरक्षित पहुँचे • जय गंगा मैया 🙏", "Arrived safely • Jai Ganga Maiya 🙏")}</span></div></div></div>
      <button class="btn btn-green mt12" data-act="navEnd">${I("check", 18, 2.5)} ${tx("हो गया", "Done")}</button>`;
    return `<div class="nb-row">
        <div class="grow"><div class="nb-eta"><span class="num">${st.mins}</span> ${t("min")}</div><div class="nb-sub"><span class="num">${fmtDist(st.left)}</span> • ${n.mode} • ${tx("ऑफ़लाइन नक़्शा", "offline map")}</div></div>
        <button class="btn btn-red btn-end" data-act="navEnd">${tx("बंद करें", "End")}</button>
      </div>
      <div class="nb-prog"><i style="width:${Math.round(100 * st.i / (NAV_PTS.length - 1))}%"></i></div>
      <div class="nb-to">${I("pin", 14)} ${n.name}</div>`;
  }
  function navUpdate() {
    if (ui.screen !== "navigate" || !ui.nav) return;
    const top = document.getElementById("navTop");
    if (!top) { render(); return; }
    const st = navState();
    const [mx, my] = NAV_PTS[st.i];
    document.getElementById("navMe").style.transform = `translate(${mx}px,${my}px)`;
    document.getElementById("navDone").setAttribute("d", "M" + NAV_PTS.slice(st.i).map(p => p.join(" ")).join(" L"));
    top.className = "nav-top" + (st.arrived ? " arrived" : "");
    top.innerHTML = navTopHtml(st);
    document.getElementById("navBottom").innerHTML = navBottomHtml(st);
    if (st.arrived) { stopNavTimer(); KS.emit("navigation_arrived", { name: ui.nav.name }); }
  }
  function startNavTimer() {
    stopNavTimer();
    startNavTimer.id = setInterval(() => { if (!ui.nav) return stopNavTimer(); ui.nav.step++; navUpdate(); }, 3000);
  }
  function stopNavTimer() { if (startNavTimer.id) { clearInterval(startNavTimer.id); startNavTimer.id = null; } }

  function skyline() {
    return `<svg class="skyline" viewBox="0 0 390 190" preserveAspectRatio="none"><g fill="#1e0e05">
      <path d="M20 190V95l14-28 14 28v95z"/><path d="M70 190v-60h40v-55l22-42 22 42v55h40v60z"/><path d="M200 190v-80l14-26 14 26v80z"/>
      <path d="M250 190v-50h20V85l18-38 18 38v55h20v50z"/><path d="M340 190v-75l14-26 14 26v75z"/></g>
      <path d="M0 172 C 80 160, 160 182, 240 168 S 340 160, 390 168 V190 H0Z" fill="#3b6f97" opacity=".9"/></svg>`;
  }

  function render() {
    const fn = SCREENS[ui.screen] || SCREENS.home;
    const r = fn();
    const navItems = [["home", "home", t("home")], ["map", "map", t("map")], ["sos", null, "SOS"], ["notices", "bell", t("notices")], ["lost", "users", t("help")]];
    let html;
    if (r.raw) {
      html = (ui.screen === "onboarding" ? `<div class="statusbar" style="position:absolute;top:0;left:0;right:0;z-index:45;color:#fdf4e3">${statusInner()}</div>` : "") + r.raw;
    } else {
      const darkStatus = r.dark || /hdr-(dark|staff|blue|red)/.test(r.top);
      const sbBg = r.dark || r.top.includes("hdr-dark") ? "var(--brown-800)" : r.top.includes("hdr-staff") ? "var(--green)" : r.top.includes("hdr-blue") ? "var(--blue)" : r.top.includes("hdr-red") ? "var(--red)" : "transparent";
      html = `
        <div class="statusbar" style="background:${sbBg};color:${darkStatus ? "#fff" : "var(--ink)"}">${statusInner()}</div>
        ${r.top}
        <div class="screen ${r.nav ? "" : "no-nav"} fade-in" id="scr">${r.body}</div>
        ${r.nav ? `<nav class="bottom-nav">${navItems.map(([id, ic, l]) => id === "sos" ? `<button data-go="sos"><span class="sos-fab">SOS</span></button>` : `<button class="${ui.screen === id ? "on" : ""}" data-go="${id}">${I(ic, 22)}${l}</button>`).join("")}</nav>` : ""}`;
    }
    const scrollTop = document.getElementById("scr")?.scrollTop || 0;
    const keep = render._last === ui.screen;
    $app.innerHTML = html + sheetHtml() + pushHtml() + (ui.toast ? `<div class="toast-in">${I(ui.toast.icon, 18)}<span>${ui.toast.msg}</span></div>` : "");
    if (keep) { const s = document.getElementById("scr"); if (s) s.scrollTop = scrollTop; const s2 = document.querySelector(".fade-in"); if (s2) s2.classList.remove("fade-in"); }
    render._last = ui.screen;
    const wb = document.getElementById("waBody"); if (wb) wb.scrollTop = wb.scrollHeight;
    if (push.cur) requestAnimationFrame(() => document.getElementById("pushEl")?.classList.add("show"));
    if (ui.sheet && ui.sheet.type === "route") mountRouteMap(); else if (routeMapObj) { try { routeMapObj.remove(); } catch (e) {} routeMapObj = null; }
  }

  function go(id, silent) {
    if (!SCREENS[id]) return;
    if (id !== "navigate") stopNavTimer();
    ui.screen = id; ui.sheet = null;
    if (id !== "onboarding") try { localStorage.setItem("ks_onb_done", "1"); } catch (e) {}
    render();
    if (!silent) KS.emit("screen_navigated", id);
  }

  // ---------- Push notification ----------
  const push = { cur: null };
  function pushHtml() {
    if (!push.cur) return "";
    return `<div class="push" id="pushEl" data-act="openPush">${KS.logo(34)}<div class="grow"><div class="row between"><div class="pa">${t("appName").toUpperCase()} • ${tx("अभी", "now")}</div></div><div class="pt">${push.cur.title}</div><div class="pd">${push.cur.desc}</div></div></div>`;
  }
  function showPush(title, desc, action) {
    push.cur = { title, desc, action };
    render();
    clearTimeout(showPush._t);
    showPush._t = setTimeout(() => { push.cur = null; render(); }, 7000);
  }

  // ---------- Actions ----------
  const ACT = {
    lang: l => KS.setLang(l),
    start: l => { KS.setLang(l); go("home"); },
    vtype: v => { ui.vtype = v; render(); },
    parkSheet: id => {
      const p = lotById(id);
      const pv = KS.vstat(p, ui.vtype);
      const alt = pv === "full" ? nearestEmpty(ui.vtype) : null;
      ui.sheet = { type: "route", name: L(p), d: p.dist + " " + t("km"), mins: Math.round(p.dist * 5 + 2), mode: tx("(गाड़ी से)", "(by vehicle)"), kind: "parking", m: p.dist * 1000, to: GEO[p.id] || GEO.pantdweep, prof: "car", warn: pv === "full" ? tx(`यह पार्किंग फुल है${alt ? ": सुझाव " + L(alt) + " (खाली)" : ""}`, `This parking is full${alt ? ": try " + L(alt) + " (empty)" : ""}`) : "" };
      render();
    },
    routeGhat: id => { const g = ghatById(id); ui.sheet = { type: "route", name: L(g), d: "650 " + t("m"), mins: 9, mode: tx("(पैदल)", "(walking)"), kind: "ghat", m: 650, to: GEO[g.id] || GEO.hkp, prof: "foot" }; render(); },
    routeToilet: () => { const x = S().toilets.find(y => y.id === ui.toiletSel); ui.sheet = { type: "route", name: tx("शौचालय ", "Toilet ") + x.id, d: x.dist + " " + t("m"), mins: Math.max(2, Math.round(x.dist / 80)), mode: tx("(पैदल)", "(walking)"), kind: "toilet", to: GEO.toilet, prof: "foot", m: x.dist }; render(); },
    routePoi: () => { ui.sheet = { type: "route", name: tx("नज़दीकी सुविधा", "Nearest facility"), d: "300 " + t("m"), mins: 4, mode: tx("(पैदल)", "(walking)"), kind: "poi", m: 300, to: GEO.poi, prof: "foot" }; render(); },
    startNav: () => { const sh = ui.sheet; ui.nav = { ...sh, step: 0, from: ui.screen, muted: false }; go("navigate", true); startNavTimer(); },
    navEnd: () => { stopNavTimer(); const back = (ui.nav && ui.nav.from) || "home"; ui.nav = null; go(back, true); },
    navMute: () => { if (!ui.nav) return; ui.nav.muted = !ui.nav.muted; render(); },
    navSkip: () => { if (!ui.nav) return; ui.nav.step = Math.min(NAV_PTS.length - 1, ui.nav.step + 1); navUpdate(); },
    closeSheet: () => { ui.sheet = null; render(); },
    closeSheetBg: (a, el, e) => { if (e.target === el) { ui.sheet = null; render(); } },
    toiletTab: v => { ui.toiletTab = v; render(); },
    toiletSel: v => { ui.toiletSel = v; render(); },
    cToilet: v => { ui.cToilet = v; render(); },
    scanToilet: () => { ui.cstep = 1; render(); },
    issue: v => { ui.issue = v; render(); },
    submitComplaint: () => {
      let no;
      KS.update(s => {
        no = ++s.seq.complaint;
        s.complaints.push({ no, toilet: ui.cToilet, issue: ui.issue, time: KS.tick(), status: "new", contractor: "" });
        const tl = s.toilets.find(x => x.id === ui.cToilet); if (tl) tl.status = "issue";
      });
      ui.myTicket = no; ui.cstep = 2; render();
      KS.emit("complaint_filed", { no, toilet: ui.cToilet, issue: t(ui.issue) });
    },
    newComplaint: () => { ui.cstep = 0; render(); },
    lostTab: v => { ui.lostTab = v; render(); },
    photo: () => { ui.photo = !ui.photo; render(); },
    submitLost: () => {
      const v = id => (document.getElementById(id) || {}).value || "";
      let id;
      KS.update(s => {
        id = ++s.seq.lost;
        const nm = v("fName"), cl = v("fClothes");
        s.lost.push({ id, name: { hi: nm, en: nm }, age: parseInt(v("fAge")) || 0, clothes: { hi: cl, en: cl }, lastSeen: v("fSeen") || "hkp", time: KS.tick(), status: "searching", phone: v("fPhone"), foundAt: "" });
      });
      ui.myLost = id; ui.lostTab = "status"; render();
      KS.emit("lost_reported", { id, name: v("fName"), age: v("fAge"), place: L(KS.PLACES[v("fSeen")]) });
    },
    scanBand: () => { ui.bandScanned = true; render(); },
    callFamily: () => { ui.sheet = null; toast(tx("कॉल जुड़ रही है… (नंबर छुपा हुआ)", "Connecting call… (masked number)"), "phone"); },
    callDesk: () => toast(tx("हेल्प डेस्क 2 को कॉल…", "Calling Help Desk 2…"), "phone"),
    sos: () => {
      let id;
      KS.update(s => { id = ++s.seq.sos; s.sos.push({ id, post: "mp3", dist: 120, time: KS.tick(), status: "new", place: { hi: "हर की पैड़ी, घंटाघर के पास", en: "Har Ki Pauri, near Clock Tower" } }); });
      ui.mySos = id; render();
      KS.emit("sos_triggered", { id, dist: 120 });
    },
    cancelSos: () => { KS.update(s => { s.sos = s.sos.filter(x => x.id !== ui.mySos); }); ui.mySos = null; render(); },
    call112: () => toast(tx("112 पर कॉल…", "Calling 112…"), "phone"),
    call108: () => toast(tx("108 एम्बुलेंस को कॉल…", "Calling 108 ambulance…"), "phone"),
    shareMeet: () => { toast(tx("मिलन स्थल का लिंक WhatsApp पर भेजा गया", "Meeting point link shared on WhatsApp"), "share"); KS.emit("meeting_shared", {}); },
    layer: v => { ui.layer = v; render(); },
    wa: inp => {
      ui.wa.push({ out: true, text: inp, time: KS.now() });
      ui.waTyping = true; render();
      setTimeout(() => { ui.waTyping = false; ui.wa.push({ out: false, text: waReply(inp), time: KS.now() }); render(); }, 750);
      KS.emit("whatsapp_query", { text: inp });
    },
    staffLot: v => { ui.staffLot = v; render(); },
    staffVt: v => { ui.staffVt = v; render(); },
    setPark: st => {
      const time = KS.tick();
      const vt = ui.staffVt;
      KS.update(s => { const p = s.parking.find(x => x.id === ui.staffLot); KS.setVehicle(p, vt, st, time); });
      const p = lotById(ui.staffLot);
      ui.staffLog.unshift({ time, text: `${L(p)} • ${vt === "all" ? t("allVeh") : t(vt)} → ${t(st)}` });
      toast(tx("स्टेटस अपडेट: सबके फ़ोन पर दिख रहा है", "Status updated: visible on every phone"));
      KS.emit("parking_status", { lot: L(p) + (vt === "all" ? "" : " (" + t(vt) + ")"), status: t(st), raw: st, vehicle: vt });
    },
    staffGhat: v => { ui.staffGhat = v; render(); },
    setGhat: c => {
      const time = KS.tick();
      KS.update(s => { const g = s.ghats.find(x => x.id === ui.staffGhat); g.crowd = c; g.at = time; });
      const g = ghatById(ui.staffGhat);
      toast(tx("भीड़ का स्तर अपडेट हुआ", "Crowd level updated"));
      KS.emit("ghat_crowd", { ghat: L(g), crowd: t(c), raw: c, suggestion: c === "high" ? L(KS.nearestLowGhat(g.id)) : "" });
    },
    markFound: id => {
      KS.update(s => { const r = s.lost.find(x => x.id === +id); r.status = "found"; r.foundAt = "desk2"; });
      const r = S().lost.find(x => x.id === +id);
      toast(tx("परिवार को सूचना भेजी गई", "Family notified"));
      KS.emit("lost_found", { name: L(r.name), desk: L(KS.DESKS.desk2) });
    },
    deskBand: () => { ui.sheet = { type: "band" }; render(); },
    dispatch: id => {
      KS.update(s => { const x = s.sos.find(y => y.id === +id); x.status = "dispatched"; });
      toast(tx("टीम रवाना", "Team dispatched"));
      KS.emit("sos_dispatched", { id });
    },
    openPush: () => { const a = push.cur && push.cur.action; push.cur = null; if (a && SCREENS[a]) go(a); else render(); },
    noop: () => {}
  };

  document.addEventListener("click", e => {
    const g = e.target.closest("[data-go]");
    if (g) { go(g.dataset.go); return; }
    const a = e.target.closest("[data-act]");
    if (a && ACT[a.dataset.act]) ACT[a.dataset.act](a.dataset.arg, a, e);
  });

  // ---------- Console bridge ----------
  window.addEventListener("message", e => {
    const d = e.data || {};
    if (d.type === "THEME_SYNC") { document.body.classList.toggle("dark", !!d.isDark); return; }
    if (d.type === "NAVIGATE" || d.action === "navigate_tab" || d.action === "navigate") { const id = d.screenId || d.payload; if (SCREENS[id]) go(id, true); return; }
    if (d.type === "TRIGGER_PUSH") { showPush(d.title, d.desc, d.action); return; }
    if (d.action === "reset_state") { KS.reset(); Object.assign(ui, { cstep: 0, myTicket: null, myLost: null, mySos: null, bandScanned: false, photo: false, wa: [], staffLog: [] }); go("onboarding", true); return; }
    if (d.action === "switch_role") { const h = ROLE_HOME[d.payload]; if (h) go(h, true); return; }
    // walkthrough demo hooks
    const demo = d.type;
    if (demo === "DEMO_PARKING_FULL") { ui.staffLot = "rodi"; ui.staffVt = "all"; go("staff-parking", true); setTimeout(() => ACT.setPark("full"), 700); }
    if (demo === "DEMO_PARKING_EMPTY") { ui.staffLot = "rodi"; ui.staffVt = "all"; go("staff-parking", true); setTimeout(() => ACT.setPark("empty"), 700); }
    if (demo === "DEMO_GHAT_HIGH") { ui.staffGhat = "hkp"; go("staff-ghat", true); setTimeout(() => ACT.setGhat("high"), 700); }
    if (demo === "DEMO_COMPLAINT") { ui.toiletTab = "complain"; ui.cstep = 0; ui.cToilet = "T-042"; go("toilet", true); setTimeout(() => ACT.scanToilet(), 1200); setTimeout(() => ACT.issue("water"), 2200); setTimeout(() => ACT.submitComplaint(), 3400); }
    if (demo === "DEMO_LOST") { ui.lostTab = "report"; ui.photo = false; go("lost", true); setTimeout(() => ACT.photo(), 900); setTimeout(() => ACT.submitLost(), 2600); }
    if (demo === "DEMO_BAND") { ui.lostTab = "band"; ui.bandScanned = false; go("lost", true); setTimeout(() => ACT.scanBand(), 1500); }
    if (demo === "DEMO_SOS") { ui.mySos = null; go("sos", true); setTimeout(() => ACT.sos(), 1200); }
    if (demo === "DEMO_WA") { ui.wa = []; go("whatsapp", true); setTimeout(() => ACT.wa("Hi"), 600); setTimeout(() => ACT.wa("1"), 2600); setTimeout(() => ACT.wa("3"), 4800); }
  });

  KS.subscribe(() => render());

  // initial screen: hash from console, else onboarding on first visit
  const h = (location.hash || "").replace("#m-screen-", "").replace("#", "");
  let first = "onboarding";
  try { if (localStorage.getItem("ks_onb_done")) first = "home"; } catch (e) {}
  ui.screen = SCREENS[h] ? h : first;
  render();
  KS.emit("screen_navigated", ui.screen);
})();
