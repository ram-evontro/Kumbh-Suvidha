/* Kumbh Suvidha demo core: shared mock state, i18n and icons.
   Used by both the pilgrim/staff phone app (app/) and the admin panel (desktop.html).
   All data is mock. State lives in localStorage so a change on the phone shows on the admin panel. */
(function () {
  const KEY = "kumbh_suvidha_demo_v1";
  const SOURCE = "kumbh_app";

  // ---------- Seed data (names/distances are examples, as in the concept video) ----------
  function seed() {
    return {
      lang: "hi",
      clock: 6 * 60 + 56, // demo clock in minutes (06:56)
      seq: { complaint: 1288, lost: 4, sos: 1, notice: 4 },
      parking: [
        { id: "pantdweep", hi: "पंतद्वीप पार्किंग", en: "Pantdweep Parking", dist: 1.2, types: ["car", "bus"], cap: 1800, filled: 620, status: "empty", by: "staff-pd", at: "06:51", x: 300, y: 150 },
        { id: "rodi", hi: "रोड़ी बेलवाला", en: "Rodi Belwala", dist: 0.8, types: ["car", "bike"], cap: 1200, filled: 1200, status: "full", by: "staff-rb", at: "06:48", x: 250, y: 330 },
        { id: "chamgadad", hi: "चमगादड़ टापू", en: "Chamgadad Tapu", dist: 2.1, types: ["car", "bus", "bike"], cap: 2500, filled: 2480, status: "full", by: "staff-ct", at: "06:40", x: 120, y: 300 },
        { id: "bairagi", hi: "बैरागी कैंप", en: "Bairagi Camp", dist: 3.4, types: ["bus", "car"], cap: 3000, filled: 2100, status: "filling", by: "staff-bc", at: "06:44", x: 70, y: 400 },
        { id: "alaknanda", hi: "अलकनंदा घाट पार्किंग", en: "Alaknanda Ghat Parking", dist: 1.6, types: ["bike", "car"], cap: 900, filled: 300, status: "empty", by: "staff-ag", at: "06:50", x: 330, y: 260 },
        { id: "gaughat", hi: "गऊघाट पार्किंग", en: "Gau Ghat Parking", dist: 2.6, types: ["bike"], cap: 600, filled: 410, status: "filling", by: "staff-gg", at: "06:46", x: 180, y: 90 }
      ],
      ghats: [
        { id: "birla", hi: "बिरला घाट", en: "Birla Ghat", crowd: "low", x: 70, y: 175, at: "06:49" },
        { id: "subhash", hi: "सुभाष घाट", en: "Subhash Ghat", crowd: "medium", x: 140, y: 140, at: "06:50" },
        { id: "hkp", hi: "हर की पैड़ी", en: "Har Ki Pauri", crowd: "high", x: 215, y: 110, at: "06:53" },
        { id: "vishnu", hi: "विष्णु घाट", en: "Vishnu Ghat", crowd: "low", x: 290, y: 80, at: "06:47" }
      ],
      toilets: [
        { id: "T-042", dist: 150, tags: ["mf", "accessible"], status: "issue" },
        { id: "T-017", dist: 320, tags: ["mf"], status: "issue" },
        { id: "T-063", dist: 480, tags: ["bath"], status: "ok" },
        { id: "T-071", dist: 610, tags: ["mf", "accessible", "bath"], status: "ok" }
      ],
      complaints: [
        { no: 1287, toilet: "T-042", issue: "water", time: "06:42", status: "new", contractor: "" },
        { no: 1288, toilet: "T-017", issue: "dirty", time: "06:55", status: "new", contractor: "" },
        { no: 1284, toilet: "T-071", issue: "light", time: "06:30", status: "assigned", contractor: "Ganga Sanitation" },
        { no: 1281, toilet: "T-063", issue: "dirty", time: "06:12", status: "resolved", contractor: "Ganga Sanitation" },
        { no: 1279, toilet: "T-042", issue: "dirty", time: "05:58", status: "resolved", contractor: "Ganga Sanitation" }
      ],
      lost: [
        { id: 1, name: { hi: "कमला देवी", en: "Kamla Devi" }, age: 68, clothes: { hi: "पीली साड़ी", en: "Yellow saree" }, lastSeen: "hkp", time: "06:50", status: "searching", phone: "98XXX XXX10", foundAt: "" },
        { id: 2, name: { hi: "आरव (बच्चा)", en: "Aarav (child)" }, age: 7, clothes: { hi: "नीली टी-शर्ट", en: "Blue T-shirt" }, lastSeen: "subhash", time: "06:21", status: "found", phone: "97XXX XXX44", foundAt: "desk2" },
        { id: 3, name: { hi: "रामप्यारी", en: "Rampyari" }, age: 74, clothes: { hi: "सफ़ेद साड़ी, लाल शॉल", en: "White saree, red shawl" }, lastSeen: "rail", time: "06:35", status: "searching", phone: "99XXX XXX27", foundAt: "" },
        { id: 4, name: { hi: "मोहन लाल", en: "Mohan Lal" }, age: 81, clothes: { hi: "भूरा कुर्ता, छड़ी", en: "Brown kurta, walking stick" }, lastSeen: "bus", time: "05:50", status: "found", phone: "94XXX XXX61", foundAt: "desk3" }
      ],
      sos: [
        { id: 1, post: "mp3", dist: 120, time: "06:53", status: "new", place: { hi: "मेडिकल पोस्ट 3 के पास", en: "Near Medical Post 3" } }
      ],
      notices: [
        { id: 4, type: "emergency", time: "06:54", hi: "हर की पैड़ी पर भीड़ ज़्यादा है। कृपया विष्णु घाट या बिरला घाट जाएँ।", en: "Har Ki Pauri is crowded. Please go to Vishnu Ghat or Birla Ghat." },
        { id: 3, type: "diversion", time: "06:30", hi: "दिल्ली-हरिद्वार हाईवे: भारी वाहन बहादराबाद से डायवर्ट। ललतारौ पुल केवल पैदल।", en: "Delhi–Haridwar highway: heavy vehicles diverted at Bahadrabad. Laltarao bridge pedestrians only." },
        { id: 2, type: "snan", time: "06:00", hi: "आज मौनी अमावस्या स्नान • ब्रह्म मुहूर्त 04:30 से। अगला: बसंत पंचमी।", en: "Today: Mauni Amavasya snan • from 04:30 (Brahma muhurta). Next: Basant Panchami." },
        { id: 1, type: "weather", time: "05:30", hi: "सुबह घना कोहरा और ठंड (7°C)। गंगा जल स्तर सामान्य।", en: "Dense fog and cold (7°C) this morning. Ganga water level normal." }
      ],
      diversions: [
        { id: "d1", hi: "दिल्ली-हरिद्वार हाईवे (बहादराबाद)", en: "Delhi–Haridwar Highway (Bahadrabad)", open: false },
        { id: "d2", hi: "ललतारौ पुल", en: "Laltarao Bridge", open: false },
        { id: "d3", hi: "ऋषिकेश रोड", en: "Rishikesh Road", open: true },
        { id: "d4", hi: "नजीबाबाद रोड", en: "Najibabad Road", open: true }
      ],
      meeting: { hi: "घंटाघर, हर की पैड़ी के पास", en: "Clock Tower, near Har Ki Pauri" },
      family: { members: 5 }
    };
  }

  const PLACES = {
    hkp: { hi: "हर की पैड़ी", en: "Har Ki Pauri" },
    subhash: { hi: "सुभाष घाट", en: "Subhash Ghat" },
    vishnu: { hi: "विष्णु घाट", en: "Vishnu Ghat" },
    birla: { hi: "बिरला घाट", en: "Birla Ghat" },
    rail: { hi: "रेलवे स्टेशन", en: "Railway Station" },
    bus: { hi: "बस अड्डा", en: "Bus Stand" }
  };
  const DESKS = {
    desk1: { hi: "हेल्प डेस्क 1 • हर की पैड़ी", en: "Help Desk 1 • Har Ki Pauri" },
    desk2: { hi: "हेल्प डेस्क 2 • रेलवे स्टेशन", en: "Help Desk 2 • Railway Station" },
    desk3: { hi: "हेल्प डेस्क 3 • बस अड्डा", en: "Help Desk 3 • Bus Stand" }
  };

  // ---------- i18n ----------
  const T = {
    appName: ["कुंभ सुविधा", "Kumbh Suvidha"],
    tagline: ["स्मार्ट कुंभ • सुरक्षित कुंभ • सुविधाजनक कुंभ", "Smart Kumbh • Safe Kumbh • Convenient Kumbh"],
    proposal: ["प्रस्ताव", "Proposal"],
    parking: ["पार्किंग", "Parking"], ghat: ["घाट पर भीड़", "Ghat crowd"], toilet: ["शौचालय", "Toilets"],
    lost: ["खोया-पाया", "Lost & Found"], sos: ["SOS", "SOS"], map: ["नक़्शा", "Map"], notices: ["सूचनाएँ", "Notices"],
    home: ["होम", "Home"], help: ["मदद", "Help"],
    empty: ["खाली", "Empty"], filling: ["भर रही है", "Filling"], full: ["फुल", "Full"],
    low: ["कम", "Low"], medium: ["मध्यम", "Medium"], high: ["ज़्यादा", "High"],
    car: ["कार", "Car"], bus: ["बस", "Bus"], bike: ["दोपहिया", "Two-wheeler"], nopark: ["पार्किंग नहीं", "No parking"], allVeh: ["सभी वाहन", "All vehicles"],
    km: ["किमी", "km"], m: ["मी", "m"], min: ["मिनट", "min"],
    route: ["रास्ता", "Route"], showRoute: ["रास्ता दिखाएँ", "Show route"], routeTo: ["तक रास्ता", "Route to"],
    updatedBy: ["अपडेट", "Updated"], ago: ["पहले", "ago"],
    dirty: ["गंदा है", "Dirty"], water: ["पानी नहीं", "No water"], light: ["लाइट नहीं", "No light"], broken: ["टूटा हुआ", "Broken"],
    mf: ["महिला/पुरुष", "Women/Men"], accessible: ["दिव्यांग सुलभ", "Accessible"], bath: ["स्नानघर सहित", "With bathing area"],
    searching: ["खोज जारी", "Searching"], found: ["मिल गए", "Found"],
    new: ["नई", "New"], assigned: ["भेजी गई", "Assigned"], resolved: ["हल", "Resolved"], dispatched: ["टीम रवाना", "Team sent"],
    emergency: ["आपातकालीन अलर्ट", "Emergency alert"], diversion: ["ट्रैफ़िक डायवर्जन", "Traffic diversion"],
    snan: ["स्नान की तिथियाँ", "Snan dates"], weather: ["मौसम", "Weather"],
    meeting: ["परिवार का मिलन स्थल", "Family meeting point"], meetingSub: ["बिछड़ने पर सब यहीं मिलेंगे", "If separated, everyone meets here"],
    shareWa: ["एक लिंक: पूरे परिवार को WhatsApp पर भेजें", "One link: send to the whole family on WhatsApp"],
    offline: ["कमज़ोर नेटवर्क में भी • नक़्शे फ़ोन में सेव", "Works on weak network • maps saved on phone"],
    open: ["खुला", "Open"], closed: ["बंद", "Closed"]
  };

  // ---------- Store ----------
  let state = load();
  const listeners = [];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return Object.assign(seed(), JSON.parse(raw));
    } catch (e) {}
    return seed();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
    listeners.forEach(fn => fn(state));
  }
  window.addEventListener("storage", e => {
    if (e.key === KEY) { state = load(); listeners.forEach(fn => fn(state)); }
  });

  function tick() { // advance demo clock one minute, return HH:MM
    state.clock += 1;
    return fmt(state.clock);
  }
  function fmt(mins) {
    const h = Math.floor(mins / 60) % 24, m = mins % 60;
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }

  const KS = {
    SOURCE,
    get state() { return state; },
    PLACES, DESKS,
    t(key) { const v = T[key]; return v ? v[state.lang === "en" ? 1 : 0] : key; },
    L(obj) { if (!obj) return ""; if (typeof obj === "string") return obj; return obj[state.lang] || obj.hi || obj.en; },
    lang() { return state.lang; },
    setLang(l) { state.lang = l; save(); },
    now() { return fmt(state.clock); },
    tick,
    // ---- per-vehicle parking status: empty | filling | full | nopark (no parking for that vehicle)
    VT: ["car", "bus", "bike"],
    vstat(p, v) { if (p.vs && p.vs[v]) return p.vs[v]; return p.types.includes(v) ? p.status : "nopark"; },
    lotStatus(p) {
      const st = KS.VT.map(v => KS.vstat(p, v)).filter(x => x !== "nopark");
      if (!st.length) return "nopark";
      return st.includes("empty") ? "empty" : st.includes("filling") ? "filling" : "full";
    },
    // v = "car" | "bus" | "bike" | "all"; mutate inside KS.update
    setVehicle(p, v, st, time) {
      p.vs = Object.fromEntries(KS.VT.map(x => [x, KS.vstat(p, x)]));
      if (v === "all") {
        const open = KS.VT.filter(x => p.vs[x] !== "nopark");
        (open.length && st !== "nopark" ? open : KS.VT).forEach(x => { p.vs[x] = st; });
      } else p.vs[v] = st;
      p.types = KS.VT.filter(x => p.vs[x] !== "nopark");
      p.status = KS.lotStatus(p);
      p.at = time;
      p.filled = Math.round(p.cap * ({ empty: 0.35, filling: 0.75, full: 1, nopark: 0 }[p.status]));
    },
    update(fn) { fn(state); save(); },
    subscribe(fn) { listeners.push(fn); },
    reset() { state = seed(); save(); },
    // send telemetry to the presentation console (if embedded)
    emit(action, payload) {
      try { window.parent && window.parent !== window && window.parent.postMessage({ source: SOURCE, action, payload }, "*"); } catch (e) {}
    },
    nearestLowGhat(fromId) {
      const g = state.ghats, from = g.find(x => x.id === fromId) || g[0];
      const cands = g.filter(x => x.crowd === "low" && x.id !== fromId);
      cands.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
      return cands[0] || null;
    },
    // illustrative (non-scannable) QR pattern
    qr(seedStr, size = 120, fg = "#2a1408") {
      const n = 25, c = size / n;
      let h = 0; for (const ch of String(seedStr)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const rnd = () => ((h = (h * 1103515245 + 12345) >>> 0) / 4294967296);
      let r = "";
      const finder = (x, y) => `<rect x="${x * c}" y="${y * c}" width="${7 * c}" height="${7 * c}" fill="${fg}"/><rect x="${(x + 1) * c}" y="${(y + 1) * c}" width="${5 * c}" height="${5 * c}" fill="#fff"/><rect x="${(x + 2) * c}" y="${(y + 2) * c}" width="${3 * c}" height="${3 * c}" fill="${fg}"/>`;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const inF = (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9);
        if (!inF && rnd() > 0.52) r += `<rect x="${(x * c).toFixed(2)}" y="${(y * c).toFixed(2)}" width="${c.toFixed(2)}" height="${c.toFixed(2)}" fill="${fg}"/>`;
      }
      return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect width="${size}" height="${size}" fill="#fff"/>${r}${finder(0, 0)}${finder(n - 7, 0)}${finder(0, n - 7)}</svg>`;
    }
  };

  // ---------- Icons (lucide-style strokes) ----------
  const P = {
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9L18 10l-2.7-3.6A2 2 0 0 0 13.7 6H8.3a2 2 0 0 0-1.6.9L4 10l-1.5.6C1.7 10.9 1 11.6 1 12.5V16c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 17h6"/>',
    bus: '<path d="M8 6v6"/><path d="M15 6v6"/><path d="M2 12h19.6"/><path d="M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2 0-.4-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3"/><circle cx="7" cy="18" r="2"/><path d="M9 18h5"/><circle cx="16" cy="18" r="2"/>',
    bike: '<circle cx="18.5" cy="17.5" r="3.5"/><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
    waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    home: '<path d="M3 9.5 12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
    hospital: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 8v8"/><path d="M8 12h8"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.7 9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.5 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.5 4.5 0 1 1 0 9Z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
    user: '<circle cx="12" cy="8" r="5"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    nav: '<path d="M3 11 22 2l-9 19-2-8-8-2z"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4"/><path d="m15.4 6.5-6.8 4"/>',
    qr: '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
    wifiOff: '<path d="M12 20h.01"/><path d="M8.5 16.4a5 5 0 0 1 7 0"/><path d="M5 12.9a10 10 0 0 1 5.2-2.7"/><path d="M19 12.9a10 10 0 0 0-2.1-1.6"/><path d="M2 8.8a15 15 0 0 1 4.2-2.6"/><path d="M22 8.8a15 15 0 0 0-11.3-3.8"/><path d="m2 2 20 20"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    volumeX: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="m22 9-6 6M16 9l6 6"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    message: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    map: '<path d="M14.1 5.1a2 2 0 0 0 1.8 0l3.7-1.9A1 1 0 0 1 21 4.1v12.8a1 1 0 0 1-.6.9l-4.5 2.3a2 2 0 0 1-1.8 0l-4.2-2.1a2 2 0 0 0-1.8 0l-3.7 1.9A1 1 0 0 1 3 19V6.1a1 1 0 0 1 .6-.9l4.5-2.3a2 2 0 0 1 1.8 0z"/><path d="M15 5.8v15"/><path d="M9 3.2v15"/>',
    grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
    toilet: '<circle cx="7" cy="4.5" r="1.8"/><circle cx="17" cy="4.5" r="1.8"/><path d="M5 9h4l1 6H8v6H6v-6H4z"/><path d="M15 9h4v6h-1v6h-2v-6h-1z"/><path d="M12 3v18"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
    send: '<path d="M14.5 21.7a.5.5 0 0 0 .9 0l6.5-19a.5.5 0 0 0-.6-.6l-19 6.5a.5.5 0 0 0 0 .9l7.9 3.2a2 2 0 0 1 1.1 1.1z"/><path d="m21.9 2.1-10.9 10.9"/>',
    printer: '<path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    signal: '<path d="M2 20h.01"/><path d="M7 20v-4"/><path d="M12 20v-8"/><path d="M17 20V8"/><path d="M22 4v16"/>',
    battery: '<rect width="16" height="10" x="2" y="7" rx="2"/><path d="M22 11v2"/><path d="M6 11v2"/><path d="M10 11v2"/>'
  };
  KS.icon = function (name, size = 20, sw = 2) {
    return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${P[name] || ""}</svg>`;
  };
  KS.logo = function (size = 40) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="#e3873a" stroke="#fdf4e3" stroke-width="2"/><path d="M24 11c-6 0-10.5 4.5-10.5 10.2 0 7.3 10.5 15.8 10.5 15.8s10.5-8.5 10.5-15.8C34.5 15.5 30 11 24 11z" fill="#fff"/></svg>`;
  };

  window.KS = KS;
})();
