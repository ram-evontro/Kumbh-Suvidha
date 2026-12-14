# Kumbh Suvidha (कुंभ सुविधा): clickable presentation demo

Built from the concept video and `../REQUIREMENTS.md`, in the same presentation-console style as the
Knight Security demo (`shared-console/` is copied unchanged from `knightsecurity/demo/shared-console`).
Static HTML/JS only; all data is mock and lives in the browser's localStorage, so an action on the phone
(complaint, SOS, staff status) shows up on the admin panel and vice versa.

## Run

```sh
cd demo
python3 -m http.server 5190
```

- Presentation console (phone + insights + walkthrough): http://localhost:5190/kumbh_suvidha/
- Pilgrim / staff phone app on its own: http://localhost:5190/kumbh_suvidha/app/index.html
- Admin control panel on its own: http://localhost:5190/kumbh_suvidha/desktop.html

Serve from `demo/` (the console loads `../shared-console/`). Fonts load from Google Fonts (needs internet).

## Presenting

- **Run Demo Walkthrough** (left panel): 17 auto-playing steps that follow the video's storyline and
  perform the actions (WhatsApp chat, staff marks parking Full, QR toilet complaint, lost report, SOS, admin panel).
- **Select User Role**: Pilgrim, Parking staff, Police/volunteer, Help desk, Medical post.
- **Broadcast Alert to Pilgrims**: pushes a notification onto the phone; tap it to open the related screen.
- **Walkthrough Screens**: jump to any of the 15 screens. #15 opens the desktop admin panel.
- **Reset State** restores the sample data. **हिं / EN** toggles language in the app and admin.

## Layout

```
shared-console/          console shell (from Knight Security)
kumbh_suvidha/
  index.html             console config: roles, metrics, pushes, walkthrough, insights, FAQs
  app/                   phone app: pilgrim screens + staff screens (index.html, app.js, app.css)
  desktop.html           admin control panel (admin.html is a copy), admin.js, admin.css
  shared/core.js         mock data, localStorage store, Hindi/English strings, icons, QR graphics
```

Names, distances, phone numbers and counts are examples, as in the video. QR codes are illustrative (not scannable).
