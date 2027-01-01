# Tutorly — Premium Online Tutoring MVP

A minimal-viable-product for **Tutorly**, a premium online tutoring marketplace that connects students with verified subject tutors. Built with **React**, **Vite**, and **Framer Motion**.

> *"Find The Right Tutor For Your Learning Journey"*

## Preview

### Desktop
![Tutorly desktop view](screenshots/desktop.png)

### Mobile
![Tutorly mobile view](screenshots/mobile.png)

## About

Tutorly is a marketplace MVP designed to make finding and booking qualified tutors fast, trustworthy, and premium-feeling. This repository contains the frontend prototype — an agency-styled landing page with a verified-tutor grid and WhatsApp-based contact flow — plus the product spec driving the full build.

## Features (Current Prototype)

- Hero section with persuasive copy and primary CTA
- Navigation bar with brand and quick action
- **Verified Tutors** grid showcasing tutor name and subject
- WhatsApp Contact CTA on each tutor card
- Mobile-first, responsive layout
- Clean minimal palette and premium typography

## Planned Features (Full MVP Roadmap)

Outlined in `WEBSITE_AI_GENERATION_PROMPT.txt`:

- Student registration / login
- Tutor registration / login
- Tutor listings
- Subject and level filters
- Detailed tutor profiles
- WhatsApp contact CTA
- Availability calendar
- Booking requests
- Student tutoring job posts
- Admin approval dashboard

**Intentionally excluded from MVP scope:** payments, in-app chat, ratings, video classes, native mobile apps.

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | React |
| Build tool | Vite |
| Animations | Framer Motion |
| Styling | Vanilla CSS |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS version recommended)
- npm (comes with Node)

### Install and Run

```bash
git clone https://github.com/<your-username>/tutorly-mvp.git
cd tutorly-mvp
npm install
npm run dev
```

Open the local Vite URL printed in the terminal (usually `http://localhost:5173`).

## Project Structure

```
tutorly-mvp/
├── src/
│   ├── App.jsx                         # Main app component (nav, hero, tutor grid)
│   ├── main.jsx                        # React entry point
│   └── style.css                       # Global styles
├── screenshots/
│   ├── desktop.png                     # Desktop preview
│   └── mobile.png                      # Mobile preview
├── index.html                          # Vite entry HTML
├── package.json                        # Dependencies and scripts
├── WEBSITE_AI_GENERATION_PROMPT.txt    # Product spec and design direction
└── README.md
```

## Design Direction

- **Palette:** minimal (dark button `#111827` on soft background `#f8fafc`)
- **Typography:** premium and readable
- **Layout:** mobile-first, responsive grid
- **Motion:** smooth 3D and calm interactive animations via Framer Motion
- **Tone:** persuasive, trustworthy, agency-styled

## Roadmap

- [x] Landing page prototype
- [x] Verified tutors grid
- [ ] Student / tutor auth
- [ ] Tutor profile pages
- [ ] Subject and level filtering
- [ ] Availability calendar
- [ ] Booking request flow
- [ ] Student job-post board
- [ ] Admin approval dashboard

## Contributing

This is an MVP in active iteration. Feedback, issues, and pull requests are welcome.

## License

MIT — feel free to learn from or build on this project.
