# Kumbh Suvidha (कुंभ सुविधा): Requirements Document

**Source:** Concept video `kumbh-suvidha.mp4` (~5 min, Hindi, narrated with on-screen captions) plus 16 screenshots of it.
**Proposer (per video end card):** Multigb Private Limited
**Target event:** Upcoming Haridwar Kumbh (हरिद्वार कुंभ के लिए प्रस्ताव)
**Tagline:** स्मार्ट कुंभ • सुरक्षित कुंभ • सुविधाजनक कुंभ (Smart Kumbh, Safe Kumbh, Convenient Kumbh)
**One-line pitch:** पार्किंग • घाट • शौचालय • खोया-पाया • मदद, सीधे श्रद्धालु के फ़ोन पर (Parking, ghats, toilets, lost & found and help, straight on the pilgrim's phone)

> Names, distances, IDs, phone numbers and counts in the video are marked "for example" (उदाहरण के लिए / नाम काल्पनिक). This document uses them only as illustrations.

---

## 1. Background and problem statement

### 1.1 Scale
| Event | Footfall | Source cited in video |
|---|---|---|
| Mahakumbh 2025, Prayagraj | 66 crore+ (official figure) | NIC / U.P. Govt |
| Haridwar, upcoming Kumbh | 15–20 crore (police planning estimate) | IG Kumbh Mela (The Hawk) |

Key message: *"इतनी भीड़ में जानकारी की छोटी-सी कमी भी बड़ी परेशानी बन जाती है."* In a crowd this size, even a small gap in information becomes a big problem.

### 1.2 Problems seen at past Kumbhs
| Problem | Data point | Source cited |
|---|---|---|
| Family separation | 50,000+ people separated from family (54,357 reunited per government) | U.P. Govt statement, Deccan Herald |
| Separation peak | 8,725 separated on a single day (Mauni Amavasya) | U.P. Govt statement |
| Stampede | 30 deaths, 60 injured at Sangam on 29 Jan 2025 | U.P. Police (DIG Kumbh) |
| Traffic | Reports of jams up to 300 km on roads to Prayagraj | Down To Earth |
| Sanitation | 1.5 lakh toilets built, yet open-defecation complaints reached NGT | Scroll; PIB |
| Haridwar stampedes | ~50 deaths (1986) and 7 deaths (2010) | Deccan Herald; UPI (1986) |

### 1.3 Root cause
**"सही समय पर सही जानकारी"**: pilgrims don't get the right information at the right time. The questions they can't answer:
- कौन सी पार्किंग खाली है? (Which parking lot has space?)
- किस घाट पर भीड़ कम है? (Which ghat is less crowded?)
- शौचालय कहाँ है? (Where is the toilet?)
- बिछड़ जाएँ तो कहाँ जाएँ? (Where do we go if we get separated?)

---

## 2. Solution overview

A **software-only digital platform** for pilgrims, with **no expensive hardware**.

| Not required (इसकी ज़रूरत नहीं) | Only required (बस इतना चाहिए) |
|---|---|
| Sensors | Software (cloud) |
| Cameras | Printed QR codes |
| LED boards | People's own phones |

All live status comes from **department staff, police and volunteers pressing a button on their phones**. This is a core design constraint.

### 2.1 Stakeholders / user roles
| Role | What they do |
|---|---|
| **Pilgrim (श्रद्धालु)** | Views parking, ghat crowd, toilets, notices and map; files complaints; reports missing persons; triggers SOS; shares meeting point |
| **Pilgrim's family** | Files missing-person reports; receives "found" notification; receives meeting-point link on WhatsApp |
| **Parking staff (पार्किंग कर्मचारी)** | Updates one parking lot's status (Empty / Filling / Full) |
| **Police / volunteers (पुलिस / स्वयंसेवक)** | Update ghat crowd level (Low / Medium / High) |
| **Help desk operators** | See missing-person reports on a screen; mark person found |
| **Medical post staff** | Receive SOS alerts with location; dispatch a team |
| **Sanitation contractor (सफ़ाई ठेकेदार)** | Receives toilet complaints routed to them |
| **Administration (प्रशासन)** | Central control-panel dashboard; sends notices; updates traffic diversions; monitors all alerts |

---

## 3. Access channels (श्रद्धालु कैसे जुड़ेंगे)

### CH-1: QR scan → web app (PWA)
- QR codes printed and placed at parking lots, ghats and help desks ("स्कैन करें • जानकारी पाएँ").
- Opens **directly in the browser, with no app download**.
- **Bilingual: Hindi and English.**

### CH-2: WhatsApp bot
- Pilgrim sends **"Hi"**; bot replies with a numbered menu:
  `🙏 कुंभ सुविधा में स्वागत है। 1 पार्किंग • 2 शौचालय • 3 घाट • 4 मदद`
- Reply with a number to get the nearest result, e.g. `1` → "नज़दीकी खाली पार्किंग: 600 मी".
- Serves people who won't open an app.

### CH-3: Android app
- Native "Kumbh Suvidha" app.
- **Offline support:** maps and information stay saved on the phone even on a weak network.

---

## 4. Functional requirements

### F1: Smart parking (सुविधा 1 • स्मार्ट पार्किंग)
**Pilgrim side**
- F1.1 List and map of all parking lots with distance from the user (e.g. Pantdweep 1.2 km, Rodi Belwala 0.8 km, Chamgadad Tapu 2.1 km, Bairagi Camp 3.4 km).
- F1.2 Filter by vehicle type: **Car / Bus / Two-wheeler** (कार • बस • दोपहिया).
- F1.3 Live status per lot, colour-coded: **खाली (Empty, green) / भर रही है (Filling, amber) / फुल (Full, red)**.
- F1.4 "Route to <parking>" button for turn-by-turn navigation.

**Staff side**
- F1.5 Parking staff app screen for their assigned lot with three large buttons: Empty / Filling / Full. **One tap updates status for everyone.**
- F1.6 No sensors and no barriers ("कोई सेंसर नहीं, कोई बैरियर नहीं").

**Outcome:** pilgrims go straight to an empty lot instead of wandering.

### F2: Ghat crowd level (सुविधा 2 • घाट पर भीड़)
- F2.1 Map of ghats along the Ganga (e.g. Birla Ghat, Subhash Ghat, Har Ki Pauri, Vishnu Ghat), each with a crowd badge: **कम (Low, green) / मध्यम (Medium, amber) / ज़्यादा (High, red)**.
- F2.2 Police / volunteers update crowd level from their phones (three-button selector).
- F2.3 **Auto-suggestion:** when a ghat is High, suggest the nearest less-crowded ghat (e.g. "हर की पैड़ी पर भीड़ ज़्यादा है → सुझाव: विष्णु घाट जाएँ") with a "Show route" button.

### F3: Toilets (सुविधा 3 • शौचालय)
**Find**
- F3.1 Nearby public toilets list and map with ID, distance and facilities (e.g. T-042: 150 m, Women/Men, accessible; T-063: 480 m, with bathing area).
- F3.2 "Route to T-042" navigation.

**Complain**
- F3.3 Each toilet has a **unique ID and a QR sticker on its door** ("समस्या है? स्कैन करें").
- F3.4 Scanning opens a one-tap complaint form, "क्या समस्या है?", with options at minimum: **गंदा है (Dirty)** and **पानी नहीं (No water)**.
- F3.5 Complaint auto-creates a ticket (e.g. #1287) with toilet ID, issue and timestamp.
- F3.6 Ticket is **routed to the sanitation contractor** and appears on the **administration dashboard** ("सफ़ाई ठेकेदार को भेजा गया").

### F4: Lost & found (सुविधा 4 • खोया-पाया)
**Family report**
- F4.1 Family files a missing-person report with **photo**, name, age, clothing description and last-seen location (e.g. Kamla Devi, 68, yellow saree, last seen Har Ki Pauri), then taps "Send report".
- F4.2 Report is **broadcast instantly to every help desk screen** (e.g. Help Desk 1 Har Ki Pauri, Help Desk 2 Railway Station, Help Desk 3 Bus Stand).
- F4.3 When found, **the family is notified** ("मिलते ही परिवार को सूचना").

**QR wristband (children and elderly)**
- F4.4 Paper QR wristbands ("कुंभ सुविधा • स्कैन करें") for children and elderly; low printing cost.
- F4.5 Scanning the band shows the **family's phone number (masked, e.g. 98XXX XXX10)** with a **"Call" button**.

### F5: SOS and family meeting point (सुविधा 5 • SOS और मिलन स्थल)
**SOS**
- F5.1 Big **SOS button** under "आपातकालीन मदद". One tap sends the pilgrim's **GPS location**; confirmation "लोकेशन भेज दी गई".
- F5.2 Alert goes to the **nearest help desk or medical post** (e.g. "मेडिकल पोस्ट 3 • अलर्ट: SOS मिला, लोकेशन: 120 मी दूर").
- F5.3 Responder has a **"Send team" (टीम भेजें)** action.

**Meeting point**
- F5.4 Family sets a meeting point in advance (e.g. "घंटाघर, हर की पैड़ी के पास: बिछड़ने पर सब यहीं मिलेंगे").
- F5.5 **One link shares it with the whole family on WhatsApp.**

### F6: Notices and unified map (सुविधा 6 • सूचनाएँ और नक़्शा)
**Important notices (ज़रूरी सूचनाएँ)**
- F6.1 **Traffic diversion:** which roads are closed or open.
- F6.2 **Snan dates:** major bathing festivals and timings.
- F6.3 **Weather:** rain, cold and river water-level warnings.
- F6.4 **Emergency alerts:** admin message pushed instantly to everyone's phone.

**Single map (एक ही नक़्शे पर)** with POI categories:
- F6.5 Drinking water, Bhandara (free food), Dharamshala, Shuttle bus, Hospital, Police chowki (plus parking, ghats, toilets, help desks and medical posts from F1–F5).

### F7: Administration dashboard (प्रशासन का डैशबोर्ड / कंट्रोल पैनल)
Web control panel for officials.
- F7.1 **Navigation:** Parking, Toilets, Notices, Traffic Diversion, Complaints, Lost & Found, SOS Alerts.
- F7.2 **KPI cards:** Parking empty (e.g. 7/12), Ghats with high crowd (2), Open complaints (14), Lost & found today (36).
- F7.3 **Parking and notice updates panel:** per-lot status chips (Empty/Full/Filling), plus buttons **"नई सूचना भेजें" (Send new notice)** and **"डायवर्जन अपडेट करें" (Update diversion)**.
- F7.4 **Live alerts feed** (single screen) with type tags and timestamps:
  - Toilet complaint: "T-042 • पानी नहीं, #1287 • 6:42" → tag **नई** (New)
  - Missing person: "खोई: कमला देवी, 68, हर की पैड़ी • 6:50" → tag **खोज जारी** (Search ongoing)
  - SOS: "मेडिकल पोस्ट 3 के पास, 120 मी • 6:53" → tag **SOS**
  - Toilet complaint: "T-017 • गंदा, #1288 • 6:55" → tag **नई**

---

## 5. Non-functional requirements

| ID | Requirement |
|---|---|
| NF-1 | **No hardware dependency:** no sensors, cameras, LED boards, digging, wiring or waiting for machines (खुदाई नहीं • वायरिंग नहीं • मशीन का इंतज़ार नहीं). |
| NF-2 | **Low cost, fast launch** (कम ख़र्च • जल्दी शुरू). Inputs are printed QR codes and wristbands, a cloud server, department staff and the software. |
| NF-3 | **Scale:** must serve a 15–20 crore pilgrim event with heavy peak load on snan days (e.g. Mauni Amavasya). |
| NF-4 | **Low connectivity:** Android app works offline with cached maps and info; WhatsApp fallback; lightweight web pages. |
| NF-5 | **Language:** Hindi first, English supported. |
| NF-6 | **Real-time:** staff status updates, SOS and lost-person broadcasts must reach users and dashboards within seconds. |
| NF-7 | **Simplicity:** staff screens are big buttons with a single tap per update; pilgrim flows need no registration for basic info. |
| NF-8 | **Privacy:** family phone numbers shown masked on wristband scan; missing-person data visible to help desks and admin only. |
| NF-9 | **Location services:** GPS for nearest-facility, distance, SOS and routing. |

---

## 6. System components (implied)

1. **Pilgrim web app (PWA)**, opened via QR, no install, Hindi/English
2. **Android app** with offline maps and data
3. **WhatsApp chatbot** (WhatsApp Business API) with a numbered menu and nearest-facility replies
4. **Field-staff app** (role-based): parking status, ghat crowd, help desk, medical post SOS response
5. **Admin control panel** (web): KPIs, live alerts, notices, diversions and master data
6. **Cloud backend:** facilities master data (parking, ghats, toilets, help desks, medical posts, POIs), real-time status, complaints and ticket routing, missing-person case management, SOS dispatch, notifications (push / WhatsApp / SMS)
7. **QR generation and printing:** location QRs, per-toilet stickers, personal wristbands linked to a family phone number

---

## 7. Key data entities (draft)

- **Facility**: id, type (parking / ghat / toilet / help_desk / medical_post / water / bhandara / dharamshala / shuttle / hospital / police), name, geo-location, attributes (vehicle types, gender, accessible, bathing area)
- **StatusUpdate**: facility_id, status (empty/filling/full or low/medium/high), updated_by, timestamp
- **Complaint**: ticket_no, toilet_id, issue (dirty / no_water / …), timestamp, assigned_contractor, state
- **MissingPersonReport**: photo, name, age, clothing, last_seen_location, reporter_phone, state (searching / found), timestamps
- **Wristband**: qr_id, wearer name (optional), family_phone (masked display)
- **SOSAlert**: geo-location, timestamp, nearest_post, assigned_team, state
- **MeetingPoint**: family_group, location, share_link
- **Notice**: type (diversion / snan_date / weather / emergency), message, validity, timestamp
- **User/Role**: pilgrim, parking_staff, police_volunteer, help_desk, medical, contractor, admin

---

## 8. Open questions / assumptions to confirm

1. Is the Android app native or a wrapped PWA? Is iOS in scope?
2. Which maps and routing provider (Google Maps, MapmyIndia, OSM), and how will offline tiles work?
3. WhatsApp Business API provider, and who owns and pays for the number?
4. How is the "found" notification delivered to the family (SMS, WhatsApp, call)?
5. Should staff status updates expire automatically after a time window?
6. How is the nearest-ghat suggestion calculated (distance only, or crowd plus distance)?
7. Authentication for staff and admin (OTP, department SSO?), and how roles and locations are assigned
8. Wristband registration flow: where and how are bands issued and linked to a phone number?
9. Integration with existing government systems (police control room, Kumbh Mela authority, 112)?
10. Data retention and privacy policy for missing-person photos and phone numbers
11. Number of parking lots, ghats, toilets, help desks and medical posts for Haridwar (master data source)
12. Languages beyond Hindi and English (e.g. Punjabi, Gujarati, Bengali, Marathi)?

---

## 9. Video storyline (for reference)

| Time | Scene | Narration (caption) summary |
|---|---|---|
| 0:00–0:14 | Title | Kumbh Suvidha: parking, ghat, toilets, lost & found, help on the pilgrim's phone |
| 0:14–0:34 | Scale | 66 crore+ at Mahakumbh 2025; Haridwar preparing for 15–20 crore |
| 0:34–0:54 | Past problems 1 | 50,000+ separated; 8,725 on Mauni Amavasya; 30 deaths in stampede |
| 0:54–1:18 | Past problems 2 | 300 km jams; NGT notice despite 1.5 lakh toilets; Haridwar stampedes 1986/2010 |
| 1:18–1:34 | Root cause | No right information at the right time |
| 1:34–1:54 | Solution | Digital platform, no costly hardware |
| 1:54–2:22 | Access | QR (no download) • WhatsApp "Hi" • Android app (offline) |
| 2:22–2:50 | F1 Parking | Live status, staff one-tap update, route to empty lot |
| 2:50–3:06 | F2 Ghats | Crowd level by police/volunteers, suggest less-crowded ghat |
| 3:06–3:30 | F3 Toilets | Nearby toilets; QR complaint routed to contractor and dashboard |
| 3:30–3:50 | F4 Lost & found | Report broadcast to help desks; QR wristband shows family number |
| 3:50–4:06 | F5 SOS | One-tap SOS with location; family meeting-point link |
| 4:06–4:22 | F6 Notices & map | Diversions, snan dates, weather, emergency; unified POI map |
| 4:22–4:42 | F7 Dashboard | Central control panel: updates, complaints, lost & found, SOS |
| 4:42–5:00 | Needs | QR codes and wristbands, cloud server, dept staff, software; no digging/wiring |
| 5:00–5:10 | Close | Smart • Safe • Convenient Kumbh; proposer Multigb Private Limited |
