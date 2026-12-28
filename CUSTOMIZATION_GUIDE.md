# Customize a MATCH NIGHT invitation

Copy this `Source-Code/` folder for each watch party, leaving out `node_modules`, `dist` and any Git metadata.

All everyday changes are in `src/data/`, `src/locales/` and `public/`. Keep `src/utils/`, `src/components/` and `scripts/` as they are, because they are the shared invitation behavior. The full field list is in `DATA_STRUCTURE.md`.

Every text field has an English and an Arabic version: `{ "en": "…", "ar": "…" }`.

The design has no fields for teams or tournaments. Describe the match in the host's own words in `heading`, `message` and the schedule. Avoid club crests, official logos or tournament branding unless the customer has the right to use them.

## 1. The host, kick-off and hero: `src/data/event.json`

| Field | What it controls | Example |
| --- | --- | --- |
| `id` | Stable lowercase ID, used for the saved language | `omar-match-night` |
| `initials` | Monogram in the header | `OS` |
| `name` | The message signature and the page title | `Omar Saleh` |
| `hosts` | The line under the headline, the team-sheet header and the footer | `Hosted by Omar & Rana` |
| `type` | The lime label above the headline, the team-sheet title, the countdown title and the page title | `Match night` |
| `heading` | The hero headline (see below) | `The final. Big screen. Your seat is saved.` |
| `message` | The invitation message (also the page description) | `One match. One night. All together. …` |
| `cta` | Hero button text (links to RSVP) | `Save my seat` |
| `localDateTime`, `timezone` | Kick-off time at the venue, no offset | `2027-07-18T21:00`, `Asia/Beirut` |
| `pastMessage` | Shown instead of the countdown after kick-off | `Kick-off! The game has started. …` |
| `celebrationTitle`, `celebrationIntro` | The Matchday heading and text above the fixture list | `How the night plays out` |
| `celebrationPhoto` | Matchday photo (optional) | `/images/nervous-minute.webp` |
| `personalPhoto` | Hero photo. Set it to `null` to use `heroFallback` in the hero | `/images/goal-celebration.webp` |
| `heroFallback` | Required backup hero photo. Also shown beside the message when a `personalPhoto` is set | `/images/floodlit-ball.webp` |
| `rsvpIntro`, `closing` | The RSVP introduction and the footer's large closing line | |
| `logo` | Optional monogram image instead of `initials` | `null` |

### The headline

The headline is split into lines at each `.`, `?`, `!` or `؟`, and the last line is shown in lime. Short sentences work best:

| Match | `heading.en` | `heading.ar` |
| --- | --- | --- |
| A final | `The final. Big screen. Your seat is saved.` | `النهائي. شاشة كبيرة. ومقعدك محجوز.` |
| A derby | `Derby night. Bring your voice.` | `ليلة الديربي. هاتوا أصواتكم.` |
| Any game | `Match night at ours.` | `سهرة المباراة عندنا.` |

A headline with no full stop stays on one line, in white.

### Images

Images are objects with a path and bilingual alt text:

```json
"personalPhoto": { "src": "/images/goal-celebration.webp", "alt": { "en": "Friends celebrating a goal on the sofa", "ar": "أصدقاء يحتفلون بهدف على الأريكة" } }
```

Photo sizes:

| Photo | Size | Notes |
| --- | --- | --- |
| Hero | About 1600 × 1000 (landscape) | Cropped to a 4:3 screen frame, so keep faces in the middle |
| Hero fallback and message photo | About 1600 × 1000 | Shown as a tall 4:5 crop beside the message, so keep the subject centred |
| Matchday | About 1600 × 1000 (landscape) | |
| Venue | About 1600 × 1000 (landscape) | |
| Gallery | About 1600 × 1000 (landscape) | Cropped to 4:3 in the reel |

Save photos as WebP, around 50–200 KB each. Avoid photos with national flags, club crests or sponsor logos.

## 2. The plan for the night: `src/data/schedule.json`

```json
{ "id": "kick-off", "time": "21:00", "title": { "en": "Kick-off", "ar": "صافرة البداية" },
  "description": { "en": "Phones down, eyes on the screen", "ar": "الهواتف جانباً، والعيون على الشاشة" },
  "order": 2, "visible": true }
```

- **Times:** 24-hour `HH:MM`. Use `null` for an untimed item, such as the final whistle, which shows "Afterwards".
- **Icons:** optional; one of `rings`, `dinner` or `music`. `dinner` suits half-time food and `music` suits after the game.
- **Order and visibility:** `order` sets the order, and `visible: false` hides an item without deleting it.
- **Length:** 3–6 items read best. They show in two columns on wide screens.

## 3. Venue and guest details: `src/data/venue.json`, `guestInfo.json`

- **Venue:** `heading`, `name`, `location` and `description` are required, and `image` is optional.
- **Directions:** `mapsUrl` takes an HTTPS Google Maps link. Leave it as an empty string to hide the directions button. There is no embedded map, and no coordinates are needed.
- **Parking and accessibility:** both are optional and appear on the team sheet.
- **Guest details:** in `guestInfo.json`, `dressCode`, `requirements` and `notes` appear on the team sheet. "Wear your colours" works well as a dress code.

The venue appears in the hero strip, the team sheet, the Location section and the footer when `sections.venue` is on. All guest details follow `sections.guestInfo`. Only publish verified venue information.

## 4. Gallery: `src/data/gallery.json`

```json
{ "id": "night-pitch", "src": "/images/night-pitch.webp", "alt": { "en": "Players on a floodlit pitch at night", "ar": "لاعبون على ملعب مضاء ليلاً" },
  "caption": { "en": "Under the lights", "ar": "تحت الأضواء" } }
```

The bilingual `caption` is optional. When it is set, it shows under the photo in the reel and in the viewer. Set `sections.gallery` to `false` to hide the gallery and its menu link.

## 5. RSVP and sections: `src/data/settings.json`

```json
{ "schemaVersion": 1, "defaultLanguage": "en", "demo": true, "whatsapp": "", "maxGuests": 4,
  "rsvpDeadline": "2027-07-17T18:00",
  "sections": { "countdown": true, "celebration": true, "venue": true, "guestInfo": true, "gallery": true, "rsvp": true } }
```

- **`maxGuests`:** the largest party, including the guest who fills in the form (1–50). Match it to the seats or space available.
- **`rsvpDeadline`:** uses the event's timezone and must be at or before kick-off. An empty string disables it.
- **Demo mode:** keep `demo: true` and `whatsapp: ""` for portfolio demos.
- **Live invitation:**
  - Set `demo` to `false`.
  - Enter the host's verified WhatsApp number as international digits without `+`.
  - Guests review their reply and choose whether to send it, and the footer contact link appears.
  - The site stores no replies.
- **Sections:** turn any section off with `false`. `celebration` controls the Matchday section and its fixture list.

## 6. Colors and fonts: `src/data/theme.json`

| Key | Value | Used for |
| --- | --- | --- |
| `primary` | `#151a18` deep black | Hero, header, countdown, gallery buttons, location card, footer, fixture times |
| `secondary` | `#176b45` pitch green | Team-sheet stripes, the RSVP band, the venue block in the hero strip |
| `coral` | `#125a3a` darker pitch green | The second mowing stripe on the team sheet |
| `accent` | `#c9f36a` electric lime | Buttons, headline accent, labels, scoreboard figures, pitch markings |
| `background` | `#f5f4ec` warm white | Page background, the RSVP form, text on dark bands |
| `surface` | `#e9e8dd` | The Matchday background |
| `text`, `border` | | Body text and fine lines |

`headingFont`, `bodyFont` and `arabicFont` name the fonts declared in `public/fonts/site-fonts.css`. Archivo is a variable font with a width axis, which the design uses for its condensed capitals. A replacement heading font without a width axis still works, but looks wider. To change a font, add its `.woff2` and licence to `public/fonts/`, declare it in `site-fonts.css`, and update `theme.json`.

`contentWidth` and `gutter` set the page width and side spacing. `botanical` points to the pitch markings (`/images/pitch-lines.svg`). Replace that file to change them, or remove the key to hide them.

- **Contrast:** keep `primary` very dark and `background` light, because text sits on both. Keep `accent` bright, because it is used for text and figures on black.
- **Stripes:** keep `secondary` and `coral` close in tone, so the team sheet looks like mown grass, not a pattern.

## 7. Text, metadata and icon

- **Interface text:** labels such as "Matchday", "Location", "Dress code" and the RSVP labels are in `src/locales/en.json` and `ar.json`. Keep the same keys in both files.
- **Page metadata:** update the title, description and `og:image` in `index.html`. The page also updates them from `event.json` after it loads.
- **Browser icon:** replace `public/images/event-favicon.svg`.

## 8. Check before sharing

1. Run `npm run validate`, `npm test`, `npm run lint` and `npm run build`.
2. Preview the page in both languages at phone and desktop sizes.
3. Complete a test RSVP through the review dialog.
