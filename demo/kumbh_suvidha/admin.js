/* Kumbh Suvidha: administration control panel (mock). */
(function () {
  const S = () => KS.state;
  const t = k => KS.t(k);
  const L = o => KS.L(o);
  const I = (n, s, w) => KS.icon(n, s, w);
  const tx = (hi, en) => (KS.lang() === "en" ? en : hi);
  const $ = id => document.getElementById(id);

  const ui = { tab: "overview", cFilter: "open", ntype: "emergency", flash: null, toast: null };
  const statusColor = s => ({ empty: "var(--green)", low: "var(--green)", filling: "var(--amber)", medium: "var(--amber)", full: "var(--red)", high: "var(--red)", nopark: "var(--closed)" }[s]);
  const nextStatus = { empty: "filling", filling: "full", full: "empty", nopark: "empty" };

  const TABS = [
    ["overview", "grid", () => tx("ओवरव्यू", "Overview")],
    ["parking", "car", () => t("parking")],
    ["ghats", "waves", () => tx("घाट", "Ghats")],
    ["complaints", "toilet", () => tx("शौचालय शिकायतें", "Toilet complaints")],
    ["lost", "users", () => t("lost")],
    ["sos", "alert", () => tx("SOS अलर्ट", "SOS alerts")],
    ["notices", "bell", () => tx("सूचनाएँ व डायवर्जन", "Notices & diversions")],
    ["qr", "qr", () => tx("QR व रिस्टबैंड", "QR & wristbands")]
  ];

  function counts() {
    const s = S();
    return {
      parkEmpty: s.parking.filter(p => p.status === "empty").length,
      parkTotal: s.parking.length,
      ghatHigh: s.ghats.filter(g => g.crowd === "high").length,
      openC: s.complaints.filter(c => c.status !== "resolved").length,
      newC: s.complaints.filter(c => c.status === "new").length,
      lostToday: s.lost.length,
      searching: s.lost.filter(l => l.status === "searching").length,
      sosNew: s.sos.filter(x => x.status === "new").length
    };
  }

  function toast(msg) {
    ui.toast = msg; render();
    clearTimeout(toast._t); toast._t = setTimeout(() => { ui.toast = null; render(); }, 2600);
  }

  // ---------- Views ----------
  const V = {};

  V.overview = () => {
    const c = counts();
    return `
      <div class="note-r">${tx("आँकड़े उदाहरण के लिए", "Figures for illustration")}</div>
      <div class="kpis">
        ${kpi(tx("पार्किंग खाली", "Parking empty"), `${c.parkEmpty} / ${c.parkTotal}`, "var(--green)", "parking", tx("खाली पार्किंग / कुल", "empty / total"))}
        ${kpi(tx("घाट पर भीड़ ज़्यादा", "Ghats crowded"), c.ghatHigh, "var(--red)", "ghats", tx("सुझाव अपने-आप जा रहा है", "auto-suggestion active"))}
        ${kpi(tx("खुली शिकायतें", "Open complaints"), c.openC, "var(--saffron-d)", "complaints", `${c.newC} ${tx("नई", "new")}`)}
        ${kpi(tx("खोया-पाया (आज)", "Lost & found (today)"), c.lostToday, "var(--blue)", "lost", `${c.searching} ${tx("खोज जारी", "searching")}`)}
        ${kpi(tx("सक्रिय SOS", "Active SOS"), c.sosNew, "var(--red)", "sos", tx("मेडिकल पोस्ट को भेजा", "sent to medical posts"))}
      </div>
      <div class="grid3">
        <div class="panel">
          <h3>${tx("पार्किंग और सूचना अपडेट", "Parking & notice updates")}<small>${tx("स्टेटस पर क्लिक करके बदलें", "click a status to change")}</small></h3>
          <div class="rows">${S().parking.map(p => `
            <div class="ri"><div class="grow"><div class="t">${L(p)}</div><div class="s">${tx("अपडेट", "updated")} <span class="num">${p.at}</span></div></div>
            <span class="pill ${p.status} tap" data-act="cyclePark" data-arg="${p.id}">${t(p.status)}</span></div>`).join("")}</div>
          <button class="btn btn-saffron block" style="margin-top:12px" data-act="tab" data-arg="notices">${I("bell", 18)} ${tx("नई सूचना भेजें", "Send new notice")}</button>
          <button class="btn btn-blue block" style="margin-top:8px" data-act="tab" data-arg="notices">${I("alert", 18)} ${tx("डायवर्जन अपडेट करें", "Update diversion")}</button>
        </div>
        <div class="panel">
          <h3>${tx("लाइव अलर्ट", "Live alerts")}<small><span class="chip live" style="padding:3px 9px"><i></i>${tx("लाइव", "Live")}</span></small></h3>
          <div class="rows">${alerts().slice(0, 7).map(a => `
            <div class="ri ${ui.flash === a.key ? "flash" : ""}" style="cursor:pointer" data-act="tab" data-arg="${a.tab}">
              <div class="ico ${a.cls}">${I(a.icon, 18)}</div>
              <div class="grow"><div class="t" style="font-size:14px">${a.title}</div><div class="s">${a.sub}</div></div>
              <span class="pill ${a.pill}">${a.pillText}</span></div>`).join("") || `<div class="empty-st">${tx("कोई अलर्ट नहीं", "No alerts")}</div>`}</div>
        </div>
        <div class="panel">
          <h3>${tx("मेला क्षेत्र • लाइव नक़्शा", "Mela area • live map")}<small>${tx("घाट + पार्किंग", "ghats + parking")}</small></h3>
          <div class="map-box">${opsMap()}</div>
          <div class="legend"><span><i class="dot" style="background:var(--green)"></i>${t("empty")} / ${t("low")}</span><span><i class="dot" style="background:var(--amber)"></i>${t("filling")} / ${t("medium")}</span><span><i class="dot" style="background:var(--red)"></i>${t("full")} / ${t("high")}</span></div>
          ${S().ghats.filter(g => g.crowd === "high").map(g => { const s = KS.nearestLowGhat(g.id); return s ? `<div class="chip" style="margin-top:10px;background:var(--green-l);color:var(--green);white-space:normal">${I("nav", 14)} ${L(g)} → ${tx("सुझाव", "suggest")}: ${L(s)}</div>` : ""; }).join("")}
        </div>
      </div>`;
  };
  function kpi(k, v, color, tab, d) {
    return `<div class="kpi" data-act="tab" data-arg="${tab}"><div class="k">${k}</div><div class="v" style="color:${color}">${v}</div><div class="d">${d}</div></div>`;
  }
  function alerts() {
    const s = S(), out = [];
    s.complaints.filter(c => c.status !== "resolved").forEach(c => out.push({ key: "c" + c.no, time: c.time, tab: "complaints", icon: "toilet", cls: "a", title: `${tx("शौचालय", "Toilet")} ${c.toilet} • ${t(c.issue)}`, sub: `${tx("शिकायत", "Complaint")} #${c.no} • ${c.time}`, pill: c.status, pillText: t(c.status) }));
    s.lost.filter(l => l.status === "searching").forEach(l => out.push({ key: "l" + l.id, time: l.time, tab: "lost", icon: "users", cls: "b", title: `${tx("खोई/खोए", "Missing")}: ${L(l.name)}, ${l.age}`, sub: `${L(KS.PLACES[l.lastSeen])} • ${l.time}`, pill: "searching", pillText: t("searching") }));
    s.sos.forEach(x => out.push({ key: "s" + x.id, time: x.time, tab: "sos", icon: "alert", cls: "r", title: `SOS • ${L(x.place)}`, sub: `${x.dist} ${t("m")} • ${x.time}`, pill: x.status === "new" ? "sos" : "dispatched", pillText: x.status === "new" ? "SOS" : t("dispatched") }));
    return out.sort((a, b) => b.time.localeCompare(a.time));
  }
  const GPOS = { birla: [55, 232], subhash: [135, 228], hkp: [218, 214], vishnu: [300, 188] };
  const PPOS = { gaughat: [70, 80], chamgadad: [40, 160], bairagi: [160, 125], rodi: [245, 110], pantdweep: [330, 70], alaknanda: [360, 130] };
  function opsMap() {
    const g = S().ghats, p = S().parking;
    return `<svg viewBox="0 0 400 300" font-family="Hind, sans-serif">
      <rect width="400" height="300" fill="#fbf3e4"/>
      <path d="M0 70 L400 40 M0 200 L400 170 M110 0 L140 300 M270 0 L290 300" stroke="#efdcbf" stroke-width="8" fill="none"/>
      <path d="M0 250 C 80 225, 140 260, 210 235 S 330 185, 400 165 L400 215 C 330 230, 280 280, 210 280 L0 300 Z" fill="var(--river)"/>
      <text x="330" y="232" font-size="13" font-weight="700" fill="var(--blue)">${tx("गंगा", "Ganga")}</text>
      ${p.map(x => { const [mx, my] = PPOS[x.id] || [x.x, x.y]; return `<g transform="translate(${mx},${my})"><rect x="-11" y="-11" width="22" height="22" rx="6" fill="${statusColor(x.status)}"/><text x="0" y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="Poppins">P</text><text x="0" y="24" text-anchor="middle" font-size="10" fill="var(--muted)">${L(x).split(" ")[0]}</text></g>`; }).join("")}
      ${g.map(x => { const [mx, my] = GPOS[x.id] || [x.x, x.y]; return `<g transform="translate(${mx},${my})"><circle r="9" fill="${statusColor(x.crowd)}" stroke="#fff" stroke-width="2"/>${x.crowd === "high" ? `<circle r="10" fill="none" stroke="var(--red)" stroke-width="2"><animate attributeName="r" from="10" to="22" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" from=".7" to="0" dur="1.6s" repeatCount="indefinite"/></circle>` : ""}<text x="0" y="-14" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ink)">${L(x)}</text></g>`; }).join("")}
    </svg>`;
  }

  V.parking = () => `
    <div class="panel">
      <h3>${tx("सभी पार्किंग", "All parking lots")}<small>${tx("कर्मचारी फ़ोन से स्टेटस भेजते हैं • यहाँ से ओवरराइड कर सकते हैं", "Staff send status from phone • override here")}</small></h3>
      <table><thead><tr><th>${tx("पार्किंग", "Parking")}</th><th>${tx("वाहन", "Vehicles")}</th><th>${tx("क्षमता", "Capacity")}</th><th>${tx("भरा", "Filled")}</th><th>${tx("स्टेटस", "Status")}</th><th>${tx("बदलें", "Set")}</th><th>${tx("आख़िरी अपडेट", "Last update")}</th></tr></thead>
      <tbody>${S().parking.map(p => { const pct = Math.round(p.filled / p.cap * 100); return `
        <tr class="${ui.flash === "p" + p.id ? "flash" : ""}"><td><b>${L(p)}</b><div style="font-size:12px;color:var(--muted)">${p.dist} ${t("km")} ${tx("हर की पैड़ी से", "from Har Ki Pauri")}</div></td>
        <td><div class="vt-chips">${KS.VT.map(v => { const s = KS.vstat(p, v); return `<span class="pill ${s} tap" title="${tx("क्लिक करके बदलें", "Click to change")}" data-act="cycleVeh" data-arg="${p.id}|${v}">${t(v)}: ${t(s)}</span>`; }).join("")}</div></td><td class="num">${p.cap.toLocaleString("en-IN")}</td>
        <td><div class="bar"><i style="width:${pct}%;background:${statusColor(p.status)}"></i></div><span style="font-size:12px" class="num">${pct}%</span></td>
        <td><span class="pill ${p.status}">${t(p.status)}</span></td>
        <td><div class="seg">${[["empty", "g"], ["filling", "a"], ["full", "r"]].map(([s, c]) => `<button class="${c} ${p.status === s ? "on" : ""}" data-act="setPark" data-arg="${p.id}|${s}">${t(s)}</button>`).join("")}</div></td>
        <td class="num">${p.at} <div style="font-size:11.5px;color:var(--muted);font-family:Hind">${tx("कर्मचारी ऐप", "Staff app")}</div></td></tr>`; }).join("")}</tbody></table>
    </div>
    <div class="grid2">
      <div class="panel"><h3>${tx("कैसे काम करता है", "How it works")}</h3>
        <div class="rows">
          <div class="ri"><div class="ico g">${I("phone", 18)}</div><div class="grow"><div class="t">${tx("कर्मचारी एक बटन दबाता है", "Staff taps one button")}</div><div class="s">${tx("खाली / भर रही है / फुल: कोई सेंसर या बैरियर नहीं", "Empty / Filling / Full: no sensors or barriers")}</div></div></div>
          <div class="ri"><div class="ico b">${I("cloud", 18)}</div><div class="grow"><div class="t">${tx("क्लाउड पर तुरंत अपडेट", "Instantly updated in the cloud")}</div><div class="s">${tx("ऐप, वेब (QR) और WhatsApp: तीनों पर एक साथ", "App, web (QR) and WhatsApp: all at once")}</div></div></div>
          <div class="ri"><div class="ico">${I("nav", 18)}</div><div class="grow"><div class="t">${tx("श्रद्धालु सीधे खाली पार्किंग तक", "Pilgrims go straight to an empty lot")}</div><div class="s">${tx("फुल पार्किंग पर नज़दीकी खाली का सुझाव", "Full lot → nearest empty suggested")}</div></div></div>
        </div></div>
      <div class="panel"><h3>${tx("नक़्शा", "Map")}</h3><div class="map-box">${opsMap()}</div></div>
    </div>`;

  V.ghats = () => {
    const highs = S().ghats.filter(g => g.crowd === "high");
    const lvl = { low: 1, medium: 2, high: 3 };
    return `
    ${highs.length ? `<div class="alert-bar">${highs.map(g => { const s = KS.nearestLowGhat(g.id); return `
      <div class="ab-item"><span class="ab-ic">${I("alert", 18)}</span><div class="grow"><b>${L(g)} ${tx("पर भीड़ ज़्यादा", "is crowded")}</b><span>${tx("श्रद्धालुओं को अपने-आप सुझाव", "Pilgrims are automatically told")}: <b class="ok">${s ? L(s) : "—"}</b> ${tx("(नज़दीकी कम भीड़ वाला घाट)", "(nearest low-crowd ghat)")}</span></div></div>`; }).join("")}</div>` : ""}
    <div class="ghat-layout">
      <div>
        <div class="sec-h">${tx("घाटों पर भीड़", "Crowd at ghats")}<small>${tx("पुलिस / स्वयंसेवक फ़ोन से अपडेट करते हैं • यहाँ से बदल भी सकते हैं", "Police / volunteers update from phone • you can override here")}</small></div>
        <div class="ghat-grid">${S().ghats.map(g => `
          <div class="gcard ${g.crowd} ${ui.flash === "g" + g.id ? "flash" : ""}">
            <div class="gc-top"><div><div class="gc-name">${L(g)}</div><div class="gc-sub">${tx("अपडेट", "Updated")} <span class="num">${g.at}</span></div></div><span class="pill ${g.crowd}">${t(g.crowd)}</span></div>
            <div class="meter">${[1, 2, 3].map(i => `<i class="${i <= lvl[g.crowd] ? "on" : ""}"></i>`).join("")}</div>
            <div class="seg full">${[["low", "g"], ["medium", "a"], ["high", "r"]].map(([s, c]) => `<button class="${c} ${g.crowd === s ? "on" : ""}" data-act="setGhat" data-arg="${g.id}|${s}">${t(s)}</button>`).join("")}</div>
          </div>`).join("")}</div>
        <div class="panel" style="margin-top:12px"><h3>${tx("कैसे काम करता है", "How it works")}</h3>
          <div class="steps3">
            <div class="st"><span class="n">1</span><div class="ico b">${I("shield", 18)}</div><b>${tx("पुलिस / स्वयंसेवक टैप करते हैं", "Police / volunteer taps")}</b><small>${tx("कम • मध्यम • ज़्यादा", "Low • Medium • High")}</small></div>
            <div class="st"><span class="n">2</span><div class="ico">${I("phone", 18)}</div><b>${tx("सबके फ़ोन पर रंग", "Colour on every phone")}</b><small>${tx("ऐप, वेब और WhatsApp", "App, web and WhatsApp")}</small></div>
            <div class="st"><span class="n">3</span><div class="ico g">${I("nav", 18)}</div><b>${tx("भीड़ होने पर सुझाव", "Suggestion when crowded")}</b><small>${tx("नज़दीकी कम भीड़ वाला घाट", "Nearest low-crowd ghat")}</small></div>
          </div></div>
      </div>
      <div class="panel"><h3>${tx("लाइव नक़्शा", "Live map")}<small>${tx("घाट + पार्किंग", "ghats + parking")}</small></h3><div class="map-box">${opsMap()}</div>
        <div class="legend"><span><i class="dot" style="background:var(--green)"></i>${t("low")}</span><span><i class="dot" style="background:var(--amber)"></i>${t("medium")}</span><span><i class="dot" style="background:var(--red)"></i>${t("high")}</span></div></div>
    </div>`;
  };

  V.complaints = () => {
    const f = ui.cFilter;
    const list = S().complaints.filter(c => f === "all" ? true : f === "open" ? c.status !== "resolved" : c.status === f).sort((a, b) => b.no - a.no);
    return `
    <div class="panel">
      <h3>${tx("शौचालय शिकायतें (QR से)", "Toilet complaints (via QR)")}<small>${tx("स्टिकर स्कैन → शिकायत → ठेकेदार", "sticker scan → complaint → contractor")}</small></h3>
      <div class="tabs">${[["open", tx("खुली", "Open")], ["new", t("new")], ["assigned", t("assigned")], ["resolved", t("resolved")], ["all", tx("सब", "All")]].map(([k, l]) => `<button class="${f === k ? "on" : ""}" data-act="cFilter" data-arg="${k}">${l}</button>`).join("")}</div>
      <table><thead><tr><th>${tx("शिकायत", "Ticket")}</th><th>${tx("शौचालय", "Toilet")}</th><th>${tx("समस्या", "Problem")}</th><th>${tx("समय", "Time")}</th><th>${tx("ठेकेदार", "Contractor")}</th><th>${tx("स्थिति", "Status")}</th><th></th></tr></thead>
      <tbody>${list.map(c => `<tr class="${ui.flash === "c" + c.no ? "flash" : ""}"><td class="num"><b>#${c.no}</b></td><td class="num">${c.toilet}</td><td>${t(c.issue)}</td><td class="num">${c.time}</td><td>${c.contractor || "—"}</td><td><span class="pill ${c.status}">${t(c.status)}</span></td>
        <td style="text-align:right">${c.status === "new" ? `<button class="btn btn-saffron btn-sm" data-act="assign" data-arg="${c.no}">${tx("ठेकेदार को भेजें", "Send to contractor")}</button>` : c.status === "assigned" ? `<button class="btn btn-green btn-sm" data-act="resolve" data-arg="${c.no}">${tx("हल हुआ", "Mark resolved")}</button>` : `<span style="color:var(--green)">${I("check", 18, 2.5)}</span>`}</td></tr>`).join("") || `<tr><td colspan="7" class="empty-st">${tx("कोई शिकायत नहीं", "No complaints")}</td></tr>`}</tbody></table>
    </div>
    <div class="grid2">
      <div class="panel"><h3>${tx("शौचालय की स्थिति", "Toilet status")}</h3><div class="rows">${S().toilets.map(x => `<div class="ri"><div class="ico g">${I("toilet", 18)}</div><div class="grow"><div class="t num">${x.id}</div><div class="s">${x.tags.map(t).join(" • ")}</div></div><span class="pill ${x.status === "ok" ? "ok" : "new"}">${x.status === "ok" ? tx("ठीक", "OK") : tx("शिकायत", "Issue")}</span></div>`).join("")}</div></div>
      <div class="panel"><h3>${tx("शिकायत का रास्ता", "Complaint flow")}</h3><div class="rows">
        <div class="ri"><div class="ico">${I("qr", 18)}</div><div class="grow"><div class="t">${tx("दरवाज़े पर QR स्टिकर", "QR sticker on the door")}</div><div class="s">${tx("हर शौचालय का अपना ID (जैसे T-042)", "Each toilet has its own ID (e.g. T-042)")}</div></div></div>
        <div class="ri"><div class="ico a">${I("phone", 18)}</div><div class="grow"><div class="t">${tx("श्रद्धालु एक टैप में शिकायत करता है", "Pilgrim complains in one tap")}</div><div class="s">${tx("गंदा है / पानी नहीं / लाइट नहीं / टूटा हुआ", "Dirty / no water / no light / broken")}</div></div></div>
        <div class="ri"><div class="ico g">${I("send", 18)}</div><div class="grow"><div class="t">${tx("सफ़ाई ठेकेदार और डैशबोर्ड पर", "To contractor and dashboard")}</div><div class="s">${tx("समय के साथ: जवाबदेही तय", "Time-stamped: accountability")}</div></div></div>
      </div></div>
    </div>`;
  };

  V.lost = () => {
    const list = S().lost.slice().sort((a, b) => (a.status === b.status ? b.id - a.id : a.status === "searching" ? -1 : 1));
    const kv = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
    return `
    <div class="sec-h">${tx("आज की रिपोर्ट", "Today's reports")}<small>${tx("नाम काल्पनिक", "Names are fictional")}</small></div>
    <div class="lost-grid">${list.map(r => `
      <div class="lcard ${r.status} ${ui.flash === "l" + r.id ? "flash" : ""}">
        <div class="lc-top"><div class="ph">${I("user", 24, 1.8)}</div><div class="grow"><div class="lc-name">${L(r.name)}, <span class="num">${r.age}</span></div><div class="lc-sub">${L(r.clothes)}</div></div></div>
        <div class="kvs">${kv(tx("आख़िरी बार", "Last seen"), L(KS.PLACES[r.lastSeen]))}${kv(tx("समय", "Time"), `<span class="num">${r.time}</span>`)}${kv(tx("परिवार", "Family"), `<span class="num">${r.phone}</span>`)}</div>
        <div class="lc-desks"><span>${I("monitor", 13)} ${tx("3 हेल्प डेस्क पर", "On 3 help desks")}</span><span class="pill ${r.status}">${t(r.status)}</span></div>
        ${r.status === "searching" ? `<button class="btn btn-green btn-sm block" data-act="found" data-arg="${r.id}">${I("check", 16, 2.5)} ${tx("मिल गए: परिवार को सूचना", "Found: notify family")}</button>` : `<div class="lc-done">${I("check", 15, 2.5)} ${L(KS.DESKS[r.foundAt] || KS.DESKS.desk2)}</div>`}
      </div>`).join("")}</div>
    <div class="grid2">
      <div class="panel"><h3>${tx("रिपोर्ट कैसे पहुँचती है", "How a report travels")}</h3>
        <div class="steps3">
          <div class="st"><span class="n">1</span><div class="ico">${I("camera", 18)}</div><b>${tx("परिवार रिपोर्ट करता है", "Family reports")}</b><small>${tx("फ़ोटो + विवरण • ऐप, वेब या डेस्क", "Photo + details • app, web or desk")}</small></div>
          <div class="st"><span class="n">2</span><div class="ico b">${I("monitor", 18)}</div><b>${tx("हर हेल्प डेस्क पर", "On every help desk")}</b><small>${tx("तुरंत, सभी स्क्रीन पर", "Instantly, on every screen")}</small></div>
          <div class="st"><span class="n">3</span><div class="ico g">${I("bell", 18)}</div><b>${tx("परिवार को सूचना", "Family notified")}</b><small>SMS / WhatsApp / ${tx("ऐप", "app")}</small></div>
        </div></div>
      <div class="panel"><h3>${tx("QR रिस्टबैंड • बच्चे और बुज़ुर्ग", "QR wristband • children & elderly")}<button class="btn btn-outline btn-sm" data-act="tab" data-arg="qr">${I("printer", 14)} ${tx("बैंड प्रिंट करें", "Print bands")}</button></h3>
        <div class="wb-demo">
          <div class="wb-band">${wristband("demo", "#KS-1001")}<small>${tx("काग़ज़ का बैंड: छपाई का मामूली ख़र्च", "Paper band: minimal print cost")}</small></div>
          <div class="wb-arrow">${I("chevron", 22)}</div>
          <div class="wb-result"><div class="wr-k">${tx("स्कैन करने पर", "On scan")}</div><div class="wr-n num">98XXX XXX10</div><div class="wr-s">${tx("परिवार का नंबर (छुपा हुआ)", "Family number (masked)")}</div><div class="btn btn-green btn-sm block">${I("phone", 14)} ${tx("कॉल करें", "Call")}</div></div>
        </div></div>
    </div>`;
  };
  function wristband(seed, code) {
    return `<div class="wband"><div class="qrw">${KS.qr("band-" + seed, 44)}</div><div><b>${t("appName")}</b><span>${tx("स्कैन करें", "Scan me")} • ${code}</span></div></div>`;
  }

  V.sos = () => `
    <div class="grid2" style="margin-top:0">
      <div class="panel"><h3>${tx("SOS अलर्ट", "SOS alerts")}<small>${tx("नज़दीकी मेडिकल पोस्ट / हेल्प डेस्क को", "routed to nearest medical post / help desk")}</small></h3>
        <div class="rows">${S().sos.slice().sort((a, b) => b.id - a.id).map(x => `
          <div class="ri ${ui.flash === "s" + x.id ? "flash" : ""}"><div class="ico r">${I("alert", 18)}</div>
          <div class="grow"><div class="t">SOS • ${L(x.place)}</div><div class="s">${tx("मेडिकल पोस्ट 3", "Medical Post 3")} • <span class="num">${x.dist}</span> ${t("m")} • <span class="num">${x.time}</span></div></div>
          ${x.status === "new" ? `<button class="btn btn-red btn-sm" data-act="dispatch" data-arg="${x.id}">${tx("टीम भेजें", "Send team")}</button>` : `<span class="pill dispatched">${t("dispatched")}</span>`}</div>`).join("") || `<div class="empty-st">${tx("कोई SOS नहीं", "No SOS")}</div>`}</div>
      </div>
      <div class="panel"><h3>${tx("लोकेशन", "Location")}</h3><div class="map-box">${opsMap().replace("</svg>", S().sos.filter(x => x.status === "new").map((x, i) => `<g transform="translate(${236 + i * 14},${150 - i * 10})"><circle r="8" fill="var(--red)"/><circle r="9" fill="none" stroke="var(--red)" stroke-width="2"><animate attributeName="r" from="9" to="24" dur="1.2s" repeatCount="indefinite"/><animate attributeName="opacity" from=".8" to="0" dur="1.2s" repeatCount="indefinite"/></circle></g>`).join("") + "</svg>")}</div>
        <div style="font-size:13px;color:var(--muted);margin-top:10px">${tx("श्रद्धालु एक टच में SOS दबाता है: GPS लोकेशन नज़दीकी पोस्ट तक पहुँचती है।", "Pilgrim taps SOS once: GPS location reaches the nearest post.")}</div></div>
    </div>`;

  const NT = { emergency: ["bell", "var(--red)"], diversion: ["alert", "var(--red)"], snan: ["clock", "var(--saffron-d)"], weather: ["cloud", "var(--blue)"] };
  const SAMPLE = {
    emergency: ["हर की पैड़ी पर भीड़ ज़्यादा है। कृपया विष्णु घाट जाएँ।", "Har Ki Pauri is crowded. Please go to Vishnu Ghat."],
    diversion: ["ऋषिकेश रोड पर भारी वाहन 10 बजे तक बंद।", "Heavy vehicles barred on Rishikesh Road till 10 AM."],
    snan: ["कल बसंत पंचमी स्नान • ब्रह्म मुहूर्त 04:30 से।", "Basant Panchami snan tomorrow • from 04:30."],
    weather: ["गंगा जल स्तर बढ़ रहा है। घाट की सीढ़ियों से दूर रहें।", "Ganga water level rising. Stay away from ghat steps."]
  };
  V.notices = () => `
    <div class="grid2" style="margin-top:0;grid-template-columns:1.2fr 1fr">
      <div class="panel"><h3>${tx("नई सूचना भेजें", "Send a new notice")}<small>${tx("सबके फ़ोन पर तुरंत", "instantly to every phone")}</small></h3>
        <div class="type-grid">${Object.keys(NT).map(k => `<button class="${ui.ntype === k ? "on" : ""}" data-act="ntype" data-arg="${k}"><span style="color:${NT[k][1]}">${I(NT[k][0], 20)}</span>${t(k)}</button>`).join("")}</div>
        <div class="field"><label>${tx("संदेश (हिंदी)", "Message (Hindi)")}</label><textarea id="nHi">${SAMPLE[ui.ntype][0]}</textarea></div>
        <div class="field"><label>${tx("संदेश (English)", "Message (English)")}</label><textarea id="nEn">${SAMPLE[ui.ntype][1]}</textarea></div>
        <div class="field"><label>${tx("किसे", "Audience")}</label><select id="nAud"><option>${tx("सभी श्रद्धालु (ऐप + वेब + WhatsApp)", "All pilgrims (app + web + WhatsApp)")}</option><option>${tx("हर की पैड़ी ज़ोन", "Har Ki Pauri zone")}</option><option>${tx("पार्किंग ज़ोन", "Parking zones")}</option></select></div>
        <button class="btn btn-saffron block" style="margin-top:14px" data-act="sendNotice">${I("send", 18)} ${tx("सूचना भेजें", "Send notice")}</button>
      </div>
      <div class="panel"><h3>${tx("फ़ोन पर ऐसा दिखेगा", "How it looks on the phone")}</h3>
        <div class="phone-prev"><div style="font-size:12px;color:#e9c9a5;margin-bottom:8px;text-align:center" class="num">${KS.now()}</div>
          <div class="n">${KS.logo(30)}<div><b>${t(ui.ntype)}</b><span>${tx(SAMPLE[ui.ntype][0], SAMPLE[ui.ntype][1])}</span></div></div></div>
        <h3 style="margin-top:18px">${tx("रास्ते (डायवर्जन)", "Roads (diversions)")}<small>${tx("क्लिक करके खोलें / बंद करें", "click to open / close")}</small></h3>
        <div class="rows">${S().diversions.map(d => `<div class="ri"><div class="ico ${d.open ? "g" : "r"}">${I(d.open ? "check" : "x", 18)}</div><div class="grow"><div class="t" style="font-size:14px">${L(d)}</div></div><span class="pill ${d.open ? "open" : "closed"} tap" data-act="toggleDiv" data-arg="${d.id}">${d.open ? t("open") : t("closed")}</span></div>`).join("")}</div>
      </div>
    </div>
    <div class="panel" style="margin-top:16px"><h3>${tx("भेजी गई सूचनाएँ", "Notices sent")}</h3>
      <div class="rows">${S().notices.slice().sort((a, b) => b.id - a.id).map(n => `<div class="ri ${ui.flash === "n" + n.id ? "flash" : ""}"><div class="ico" style="color:${NT[n.type][1]}">${I(NT[n.type][0], 18)}</div><div class="grow"><div class="t" style="font-size:14px">${t(n.type)}</div><div class="s" style="color:var(--ink)">${L(n)}</div></div><span class="num" style="color:var(--muted);font-size:12.5px">${n.time}</span></div>`).join("")}</div>
    </div>`;

  // ---------- QR items ----------
  const POSTERS = [
    { id: "P-PD", kind: "parking", hi: "पार्किंग • पंतद्वीप", en: "Parking • Pantdweep" },
    { id: "G-HKP", kind: "ghat", hi: "घाट • हर की पैड़ी", en: "Ghat • Har Ki Pauri" },
    { id: "H-02", kind: "desk", hi: "हेल्प डेस्क 2 • रेलवे स्टेशन", en: "Help Desk 2 • Railway Stn" },
    { id: "B-01", kind: "bus", hi: "बस अड्डा", en: "Bus Stand" }
  ];
  function qrItems() {
    const posters = POSTERS.concat(ui.customQr || []).map(p => ({ type: "poster", key: p.id, label: tx(p.hi, p.en), seed: "poster-" + p.id }));
    const toilets = S().toilets.map(x => ({ type: "toilet", key: x.id, label: x.id, seed: "toilet-" + x.id }));
    const bands = [1, 2, 3, 4].map(i => ({ type: "band", key: "KS-" + (1000 + i), label: "#KS-" + (1000 + i), seed: "band" + i }));
    return { posters, toilets, bands };
  }
  function printHtml(item) {
    const qr = KS.qr(item.seed, item.type === "band" ? 70 : 220);
    if (item.type === "poster") return `<div style="width:300px;margin:20px auto;background:#3d1f0f;color:#fff;border-radius:18px;padding:22px;text-align:center;font-family:Hind,sans-serif"><div style="font-size:22px;font-weight:700">${t("appName")}</div><div style="color:#f3c58e;font-size:14px">${item.label}</div><div style="background:#fff;border-radius:12px;padding:10px;display:inline-block;margin:14px 0 10px;line-height:0">${qr}</div><div style="color:#f3c58e;font-size:14px">${tx("स्कैन करें • जानकारी पाएँ", "Scan • get information")}</div><div style="font-size:12px;color:#d9b997;margin-top:4px">${tx("कोई ऐप डाउनलोड नहीं • हिंदी और English", "No app download • Hindi & English")}</div></div>`;
    if (item.type === "toilet") return `<div style="width:280px;margin:20px auto;border:3px dashed #e8c59a;border-radius:18px;padding:18px;text-align:center;font-family:Hind,sans-serif"><div style="font:800 32px Poppins,sans-serif">${item.label}</div><div style="line-height:0;margin:10px 0">${qr}</div><div style="font-size:15px">${tx("समस्या है? स्कैन करें", "Problem? Scan")}</div><div style="font-size:12px;color:#7d5c46">${t("appName")}</div></div>`;
    return `<div style="width:340px;height:86px;margin:20px auto;border-radius:43px;background:#e3873a;color:#fff;display:flex;align-items:center;gap:14px;padding:0 20px;font-family:Hind,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact"><div style="background:#fff;border-radius:10px;padding:4px;line-height:0">${qr}</div><div><div style="font-size:19px;font-weight:700">${t("appName")}</div><div style="font-size:14px">${tx("स्कैन करें", "Scan me")} • ${item.label}</div></div></div>`;
  }
  function printItems(items, title) {
    const f = document.createElement("iframe");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(f);
    const d = f.contentDocument;
    d.open();
    d.write(`<!DOCTYPE html><html><head><title>${title}</title><link href="https://fonts.googleapis.com/css2?family=Hind:wght@400;700&family=Poppins:wght@800&display=swap" rel="stylesheet"><style>*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{margin:0}.pg{display:flex;flex-wrap:wrap;justify-content:center}</style></head><body><div class="pg">${items.map(printHtml).join("")}</div></body></html>`);
    d.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(() => f.remove(), 1500); }, 600);
  }
  function downloadItem(item) {
    const svg = KS.qr(item.seed, 600).replace("<svg ", '<svg xmlns:xlink="http://www.w3.org/1999/xlink" ');
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    a.download = `kumbh-suvidha-${item.key}.svg`;
    document.body.appendChild(a); a.click(); a.remove();
  }
  const itemBtns = (type, key, compact) => compact ? `<div class="qa icon"><button title="${tx("प्रिंट करें", "Print")}" data-act="printOne" data-arg="${type}|${key}">${I("printer", 15)}</button><button title="${tx("डाउनलोड (SVG)", "Download (SVG)")}" data-act="dlOne" data-arg="${type}|${key}">${I("download", 15)}</button></div>` : `<div class="qa"><button title="${tx("प्रिंट करें", "Print")}" data-act="printOne" data-arg="${type}|${key}">${I("printer", 15)} ${tx("प्रिंट", "Print")}</button><button title="${tx("डाउनलोड (SVG)", "Download (SVG)")}" data-act="dlOne" data-arg="${type}|${key}">${I("download", 15)} SVG</button></div>`;

  V.qr = () => {
    const { posters, toilets, bands } = qrItems();
    return `
    <div class="qr-toolbar panel">
      <div class="grow"><b>${tx("नया QR बनाएँ", "Create a new QR")}</b><div class="s">${tx("किसी भी पार्किंग, घाट, हेल्प डेस्क या स्टॉप के लिए पोस्टर", "Poster for any parking, ghat, help desk or stop")}</div></div>
      <select id="qrKind"><option value="parking">${t("parking")}</option><option value="ghat">${tx("घाट", "Ghat")}</option><option value="desk">${tx("हेल्प डेस्क", "Help desk")}</option><option value="bus">${tx("शटल / बस स्टॉप", "Shuttle / bus stop")}</option></select>
      <input id="qrName" placeholder="${tx("जगह का नाम, जैसे: गऊघाट", "Place name, e.g. Gau Ghat")}">
      <button class="btn btn-saffron btn-sm" data-act="addQr">${I("plus", 15)} ${tx("जोड़ें", "Add")}</button>
    </div>
    <div class="panel" style="margin-top:14px"><h3>${tx("जगहों के QR पोस्टर", "Location QR posters")}<span class="h-act"><small>${posters.length} ${tx("पोस्टर", "posters")}</small><button class="btn btn-outline btn-sm" data-act="printAll" data-arg="poster">${I("printer", 14)} ${tx("सब प्रिंट करें", "Print all")}</button></span></h3>
      <div class="qr-grid">${posters.map(p => `
        <div class="qitem"><div class="poster"><b>${t("appName")}</b><small>${p.label}</small><div class="qrw">${KS.qr(p.seed, 96)}</div><small>${tx("स्कैन करें • जानकारी पाएँ", "Scan • get information")}</small></div>${itemBtns("poster", p.key)}</div>`).join("")}</div>
    </div>
    <div class="grid2">
      <div class="panel"><h3>${tx("शौचालय स्टिकर", "Toilet stickers")}<span class="h-act"><small>${tx("हर शौचालय का अपना ID", "unique ID per toilet")}</small><button class="btn btn-outline btn-sm" data-act="printAll" data-arg="toilet">${I("printer", 14)} ${tx("सब", "All")}</button></span></h3>
        <div class="stk-grid">${toilets.map(x => `<div class="qitem"><div class="stk"><div class="id">${x.label}</div><div class="qrl">${KS.qr(x.seed, 72)}</div><small>${tx("समस्या है? स्कैन करें", "Problem? Scan")}</small></div>${itemBtns("toilet", x.key, true)}</div>`).join("")}</div></div>
      <div class="panel"><h3>${tx("QR रिस्टबैंड", "QR wristbands")}<span class="h-act"><small>${tx("बच्चे और बुज़ुर्ग", "children & elderly")}</small><button class="btn btn-outline btn-sm" data-act="printAll" data-arg="band">${I("printer", 14)} ${tx("सब", "All")}</button></span></h3>
        <div class="band-list">${bands.map((b, i) => `<div class="band-row">${wristband(i + 1, b.label)}${itemBtns("band", b.key)}</div>`).join("")}</div>
        <div class="s" style="margin-top:8px">${tx("काग़ज़ का बैंड: छपाई का मामूली ख़र्च • परिवार के नंबर से लिंक", "Paper band: minimal print cost • linked to the family's number")}</div></div>
    </div>
    <div class="need-bar"><span>${I("check", 16, 2.5)}</span><div class="grow"><b>${tx("बस इतना चाहिए", "That's all it needs")}:</b> ${tx("छपे हुए QR और रिस्टबैंड • क्लाउड सर्वर • विभाग के कर्मचारी • कुंभ सुविधा सॉफ़्टवेयर। न खुदाई, न वायरिंग।", "printed QR & wristbands • cloud server • department staff • Kumbh Suvidha software. No digging, no wiring.")}</div></div>`;
  };
  // ---------- Render ----------
  function render() {
    const c = counts();
    const badges = { complaints: c.newC, lost: c.searching, sos: c.sosNew, ghats: c.ghatHigh };
    const tab = TABS.find(x => x[0] === ui.tab);
    const scroll = $("content") ? $("content").scrollTop : 0;
    document.body.innerHTML = `
      <div class="layout">
        <aside class="side">
          <div class="brand">${KS.logo(42)}<div><b>${t("appName")}</b><span>${tx("कंट्रोल पैनल", "Control panel")}</span></div></div>
          <nav class="nav">${TABS.map(([id, ic, l]) => `<button class="${ui.tab === id ? "on" : ""}" data-act="tab" data-arg="${id}">${I(ic, 19)} ${l()}${badges[id] ? `<span class="badge">${badges[id]}</span>` : ""}</button>`).join("")}</nav>
          <div class="foot">${tx("मेला प्रशासन • नियंत्रण कक्ष", "Mela administration • control room")}<br>${tx("हरिद्वार कुंभ", "Haridwar Kumbh")}
            <button data-act="exit">${tx("← फ़ोन व्यू पर वापस", "← Back to phone view")}</button></div>
        </aside>
        <div class="main">
          <div class="topbar">
            <div class="grow"><h1>${tab[2]()}</h1><div class="sub">${tx("प्रशासन का डैशबोर्ड • सब कुछ एक स्क्रीन पर", "Administration dashboard • everything on one screen")}</div></div>
            <span class="chip">${I("clock", 14)} ${tx("मौनी अमावस्या स्नान • आज", "Mauni Amavasya snan • today")}</span>
            <span class="chip live"><i></i>${tx("लाइव", "Live")} • <span class="num">${KS.now()}</span></span>
            <div class="lang-toggle"><button class="${KS.lang() === "hi" ? "on" : ""}" data-act="lang" data-arg="hi">हिं</button><button class="${KS.lang() === "en" ? "on" : ""}" data-act="lang" data-arg="en">EN</button></div>
          </div>
          <div class="content" id="content">${V[ui.tab]()}</div>
        </div>
      </div>
      ${ui.toast ? `<div class="toast">${I("check", 18, 2.5)} ${ui.toast}</div>` : ""}`;
    if (render._tab === ui.tab) $("content").scrollTop = scroll;
    render._tab = ui.tab;
  }

  function flash(key) { ui.flash = key; setTimeout(() => { if (ui.flash === key) ui.flash = null; }, 1700); }

  const ACT = {
    tab: v => { ui.tab = v; render(); KS.emit("screen_navigated", "admin"); },
    lang: v => KS.setLang(v),
    cyclePark: id => ACT.setPark(id + "|" + nextStatus[S().parking.find(p => p.id === id).status]),
    setPark: arg => {
      const [id, st] = arg.split("|"); const time = KS.tick(); flash("p" + id);
      KS.update(s => { const p = s.parking.find(x => x.id === id); KS.setVehicle(p, "all", st, time); });
      const p = S().parking.find(x => x.id === id);
      toast(`${L(p)} → ${t(st)}`);
      KS.emit("parking_status", { lot: L(p), status: t(st), raw: st, from: "admin" });
    },
    cycleVeh: arg => {
      const [id, v] = arg.split("|"); const time = KS.tick(); flash("p" + id);
      const order = { empty: "filling", filling: "full", full: "nopark", nopark: "empty" };
      const nx = order[KS.vstat(S().parking.find(p => p.id === id), v)];
      KS.update(s => { KS.setVehicle(s.parking.find(x => x.id === id), v, nx, time); });
      const p = S().parking.find(x => x.id === id);
      toast(`${L(p)} • ${t(v)} → ${t(nx)}`);
      KS.emit("parking_status", { lot: L(p) + " (" + t(v) + ")", status: t(nx), raw: nx, vehicle: v, from: "admin" });
    },
    setGhat: arg => {
      const [id, c] = arg.split("|"); const time = KS.tick(); flash("g" + id);
      KS.update(s => { const g = s.ghats.find(x => x.id === id); g.crowd = c; g.at = time; });
      const g = S().ghats.find(x => x.id === id);
      toast(`${L(g)} → ${t(c)}`);
      KS.emit("ghat_crowd", { ghat: L(g), crowd: t(c), raw: c, suggestion: c === "high" ? L(KS.nearestLowGhat(id)) : "" });
    },
    cFilter: v => { ui.cFilter = v; render(); },
    assign: no => { flash("c" + no); KS.update(s => { const c = s.complaints.find(x => x.no === +no); c.status = "assigned"; c.contractor = "Ganga Sanitation"; }); toast(tx(`शिकायत #${no} सफ़ाई ठेकेदार को भेजी गई`, `Complaint #${no} sent to sanitation contractor`)); KS.emit("complaint_assigned", { no }); },
    resolve: no => { flash("c" + no); KS.update(s => { const c = s.complaints.find(x => x.no === +no); c.status = "resolved"; const open = s.complaints.some(x => x.toilet === c.toilet && x.status !== "resolved"); const tl = s.toilets.find(x => x.id === c.toilet); if (tl && !open) tl.status = "ok"; }); toast(tx(`शिकायत #${no} हल`, `Complaint #${no} resolved`)); },
    found: id => { flash("l" + id); KS.update(s => { const r = s.lost.find(x => x.id === +id); r.status = "found"; r.foundAt = "desk1"; }); const r = S().lost.find(x => x.id === +id); toast(tx(`${L(r.name)} मिल गए • परिवार को सूचना`, `${L(r.name)} found • family notified`)); KS.emit("lost_found", { name: L(r.name), desk: L(KS.DESKS.desk1) }); },
    dispatch: id => { flash("s" + id); KS.update(s => { s.sos.find(x => x.id === +id).status = "dispatched"; }); toast(tx("मेडिकल टीम रवाना", "Medical team dispatched")); KS.emit("sos_dispatched", { id }); },
    ntype: v => { ui.ntype = v; render(); },
    sendNotice: () => {
      const hi = $("nHi").value.trim(), en = $("nEn").value.trim() || hi;
      if (!hi) return;
      let id; const type = ui.ntype;
      KS.update(s => { id = ++s.seq.notice; s.notices.push({ id, type, time: KS.tick(), hi, en }); });
      flash("n" + id); toast(tx("सूचना सबके फ़ोन पर भेजी गई", "Notice sent to every phone"));
      KS.emit("notice_sent", { type: t(type), text: tx(hi, en), hi, en, rawType: type });
    },
    toggleDiv: id => { KS.update(s => { const d = s.diversions.find(x => x.id === id); d.open = !d.open; }); const d = S().diversions.find(x => x.id === id); toast(`${L(d)} → ${d.open ? t("open") : t("closed")}`); KS.emit("diversion_updated", { road: L(d), open: d.open }); },
    print: () => window.print(),
    printOne: arg => { const [type, key] = arg.split("|"); const it = Object.values(qrItems()).flat().find(x => x.type === type && x.key === key); if (it) printItems([it], "Kumbh Suvidha " + key); },
    dlOne: arg => { const [type, key] = arg.split("|"); const it = Object.values(qrItems()).flat().find(x => x.type === type && x.key === key); if (it) { downloadItem(it); toast(tx("QR डाउनलोड हुआ", "QR downloaded") + ": " + key); } },
    printAll: type => { const all = qrItems(); const items = type === "poster" ? all.posters : type === "toilet" ? all.toilets : all.bands; printItems(items, "Kumbh Suvidha QR"); },
    addQr: () => { const name = ($("qrName").value || "").trim(); if (!name) { $("qrName").focus(); return; } const kind = $("qrKind").value; const lbl = { parking: ["पार्किंग", "Parking"], ghat: ["घाट", "Ghat"], desk: ["हेल्प डेस्क", "Help desk"], bus: ["स्टॉप", "Stop"] }[kind]; ui.customQr = ui.customQr || []; ui.customQr.push({ id: "C-" + (ui.customQr.length + 1), kind, hi: lbl[0] + " • " + name, en: lbl[1] + " • " + name }); render(); toast(tx("नया QR पोस्टर बना", "New QR poster created") + ": " + name); },
    exit: () => { try { window.parent.postMessage({ action: "exit_admin_to_console", device: "phone", screen: "home" }, "*"); } catch (e) {} }
  };

  document.addEventListener("click", e => {
    const a = e.target.closest("[data-act]");
    if (a && ACT[a.dataset.act]) ACT[a.dataset.act](a.dataset.arg, a, e);
  });

  window.addEventListener("message", e => {
    const d = e.data || {};
    if (d.type === "THEME_SYNC") { document.body.classList.toggle("dark", !!d.isDark); return; }
    if (d.action === "switch_desktop_tab") { ui.tab = (d.payload === "schedular" || !d.payload) ? "overview" : d.payload; render(); return; }
    if (d.action === "navigate_tab" || d.type === "ADMIN_TAB") {
      const v = String(d.payload || d.tab || "").replace(/^admin-?/, "") || "overview";
      if (V[v]) { ui.tab = v; render(); } return;
    }
    if (d.action === "reset_state") { KS.reset(); ui.tab = "overview"; return; }
  });
  window.switchDesktopTab = v => { ui.tab = V[v] ? v : "overview"; render(); };

  KS.subscribe(render);
  const h = (location.hash || "").replace("#", "");
  if (V[h]) ui.tab = h;
  render();
})();
