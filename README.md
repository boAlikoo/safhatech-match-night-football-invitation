# MATCH NIGHT: Event & Invitation Website demo

MATCH NIGHT is Safhatech's fifth Digital Invitation design: a personal invitation for a football watch party at home, in a garden, on a rooftop or in a rented space. Its tagline is "One match. One night. All together." It uses the Event & Invitation master's data structure and behavior, the same engine as Lea & Elias, ÉTOILE, THE NEXT CHAPTER and CONFETTI CLUB. Its own identity is in deep black, pitch green, electric lime and warm white.

It is not a sports news site, a ticketing platform or a score service. There are no teams, tournaments, logos, live scores or team pickers. The match is described only in the host's own words in the data files, so the same design works for a final, a derby, a league game or a friendly.

The demo content is a garden watch party hosted by Omar Saleh, a fictional host. The people, venue, dates and details are all fictional.

## Run locally

Use Node.js 22 LTS or newer from this folder.

```sh
npm ci
npm run dev
```

`npm run dev` validates the data first. Before handover, run `npm run validate`, `npm test` and `npm run lint`. `npm run build` validates the data and builds into `dist/`. Use `npm run preview` to review that build.

## What it includes

- **Hero:**
  - Black, with lime pitch markings drawn in behind the text.
  - Shows the event type, the headline in large condensed italic capitals (each sentence on its own line, the last one in lime), and the hosts.
  - A broadcast-style strip shows the date, the kick-off time and the venue, followed by an RSVP button.
  - The hero photo is framed like a screen, with green and lime blocks behind it.
- **Invitation message:** the personal message in large type, signed with the host's name, and a second photo.
- **Matchday:** the title, text and photo. The evening's plan is a fixture list, with each time in a black block and lime figures.
- **Team sheet (match and watch-party details):**
  - A numbered sheet on a mown-pitch background, laid out like a team sheet.
  - It lists the date, kick-off time, venue and location, dress code, parking, accessibility and guest notes.
  - Venue rows follow `sections.venue`, and guest details follow `sections.guestInfo`.
- **Gallery:** a horizontal highlights reel with numbered captions and previous/next buttons. Each photo opens the full-screen viewer. Arrow keys move between photos and are mirrored in Arabic.
- **Countdown:** a scoreboard counting down to kick-off in the venue's timezone. After kick-off it shows the "game has started" message instead.
- **RSVP:** name, attendance, number of guests (up to `maxGuests`) and a message.
  - It validates the form and enforces the deadline.
  - A review dialog prepares the WhatsApp message. In demo mode you can only copy it; nothing is sent.
- **Location:** the venue photo with a black card showing the name, location and description. A directions button appears only when a Google Maps link is set.
- **Footer:** the closing line, the hosts, the date and the venue. A contact link appears when a live WhatsApp number is set.
- **Language and layout:** English and Arabic with a right-to-left layout. The language choice is saved in the browser. The layout works at phone, tablet and desktop widths.
- **Motion:**
  - The pitch markings draw in and the headline slides in once.
  - Sections fade up as you scroll.
  - Fixture rows and gallery photos move slightly on hover.
  - All motion is switched off when the visitor's system asks for reduced motion.

There is no RSVP inbox, database or payment. Replies only reach the hosts if a guest sends the WhatsApp draft on a live invitation.

## How it works

- **Content:**
  - `src/data/` holds everything editable: event, schedule, venue, guest information, gallery, settings and theme.
  - `src/locales/` holds the interface text, using the master's 40 keys.
  - The schema is the master's and is documented in `DATA_STRUCTURE.md`.
- **Behavior:** these files are the master's, unchanged:
  - `src/utils/`
  - `src/components/Rsvp.jsx` and `src/components/Dialogs.jsx`
  - `src/content.js` and `src/main.jsx`
  - `scripts/` and the tests
- **MATCH NIGHT's own files:** the layout in `src/App.jsx`, the styles in `src/index.css`, the fonts in `public/fonts/`, the images in `public/images/`, and `index.html`.
- **Content mapping:**
  - `heading` is the hero headline. It is split into lines at each full stop, question mark or exclamation mark, and the last line is shown in lime.
  - `localDateTime` is the kick-off time, used for the countdown and the "game has started" message.
  - `celebrationTitle` and `celebrationIntro` head the Matchday section, and `schedule.json` fills its fixture list.
  - `heroFallback` is the photo beside the message. It appears there only when a `personalPhoto` is set; otherwise it is the hero photo.
  - The theme's optional `botanical` image holds the pitch markings (`/images/pitch-lines.svg`) used in the hero, Matchday and footer.
  - The theme's `coral` colour is the darker mowing stripe on the team sheet.
- **Browser storage:** only the language choice is saved, under `safhatech:event:omar-match-night:language`.

## Stack

React and React DOM, built with Vite. Tailwind CSS is the base and Lucide React supplies the icons. The fonts are self-hosted under the SIL Open Font License: Archivo (headings and text, with its width axis used for the condensed display type) and Cairo (Arabic). Their licence files are in `public/fonts/`.

## Deploy

When you're approved to deploy, use this folder as the project root. Install with `npm ci`, build with `npm run build`, and publish `dist/`. It is a single page, so no route rewrites or environment variables are needed.

## Photography

The photos are from Pexels and are used under the [Pexels license](https://www.pexels.com/license/). They were cropped and converted to WebP. Frames showing national flags or team crests were avoided so the design is not tied to a team. The people shown are models, not the fictional hosts. For a real invitation, use the customer's own photos. `pitch-lines.svg` and `event-favicon.svg` were drawn for this design.

| File in `public/images/` | Pexels photo ID |
| --- | --- |
| `goal-celebration.webp` | 36766083 |
| `floodlit-ball.webp` | 16826135 |
| `nervous-minute.webp` | 36766059 |
| `garden-screen.webp` | 3131971 |
| `half-time-toast.webp` | 36766088 |
| `pizza-and-penalties.webp` | 36766055 |
| `full-time-selfie.webp` | 36766093 |
| `night-pitch.webp` | 16826138 |
| `pre-match-chat.webp` | 36766086 |
