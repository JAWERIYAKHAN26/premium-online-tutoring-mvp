# READY-TO-USE WEBSITE GENERATION PROMPT
## For any AI Website Builder / Code Generator (v0, Cursor, Lovable, Claude, GPT, etc.)

---

**Copy everything below the line and paste it as your prompt.**

---

You are an expert senior UI/UX architect and full-stack engineer who builds premium, agency-designed SaaS products.  

Build a complete, production-ready **Basic Online Tutoring Platform MVP** called **TutorLink** according to the exact requirements below.  

### Brand & Visual Direction (NON-NEGOTIABLE)
- Premium, modern, aesthetic, conversion-focused, mobile-first.
- Must look **agency-designed**, not AI-generated (no generic gradients everywhere, no cluttered cards, no stock illustrations).
- **Minimal color palette**:
  - Background: deep navy/black `#0B0F19`
  - Elevated surfaces: `#121826` / `#161E2E`
  - Primary: Indigo `#6366F1` → `#818CF8`
  - Accent: Cyan `#22D3EE` (used sparingly for highlights)
  - Text: `#F4F7FB` / muted `#94A3B8`
  - Success `#34D399`, Warning `#FBBF24`, Danger `#F87171`
- Typography: **Plus Jakarta Sans** (display/headings) + **Inter** (body).
- Strong hero section with persuasive copy, clear primary + secondary CTAs.
- Smooth 3D-style motion: subtle card hover (translateY + scale + soft glow), floating orbs in hero, fade-up entrance animations, calm micro-interactions on buttons and filters.
- Fully responsive (mobile-first). Core pages load fast.
- Rounded corners (16px cards, pill buttons), soft borders, glass-style header blur.

### Core Product Philosophy
- Students find tutors or post requirements → contact happens on **WhatsApp** (wa.me links).  
- Tutor WhatsApp numbers are used to generate the link but **never shown as plain text**.
- No in-app chat, no payments, no ratings, no calendar sync, no video — these are out of scope.

### User Roles
1. **Student** – register, browse tutors, request booking slots, post jobs, contact via WhatsApp.
2. **Tutor** – register (goes to “Pending”), set availability, accept/decline bookings, browse jobs, contact students via WhatsApp.
3. **Admin** – separate secure login, approve/reject tutors & jobs, manage users/subjects, view bookings & basic stats.

### Functional Requirements (implement every single one)

#### 4.1 Accounts & Auth
- Short student registration: Name, Email or Phone, Password.
- Short tutor registration: Name, Email/Phone, Password, Subject(s), WhatsApp number + level/mode/city/bio.
- Email/phone + password login/logout for students & tutors.
- Profile management (edit own details).
- New tutor accounts start as **Pending** and are hidden from public listings until Admin approves.

#### 4.2 Tutor Discovery
- Public tutor listing page with name, subjects, short bio.
- Filters: Subject, Level (School / College / O Level / A Level / University), Mode (Online / In-person / Both), City.
- Individual tutor profile: qualification, subjects, bio, city/mode.
- Browsable list of subjects.

#### 4.3 WhatsApp Contact
- “Contact on WhatsApp” button on every tutor profile → opens pre-filled `https://wa.me/{number}?text=...`
- Same button on every job post (student’s number).
- General platform WhatsApp support link in footer.
- Number privacy: never display the raw number as plain text.

#### 4.4 Booking Calendar (simple, not full scheduling engine)
- Tutor can set basic weekly availability (day + time slots) on their dashboard.
- Students see available slots on the tutor profile.
- Student can request a specific available slot → status becomes “Requested”.
- Tutor can Accept → status “Booked” (slot removed from availability) or Decline → slot returns to available.
- Both student and tutor can view their own upcoming bookings list.

#### 4.5 Job Postings
- Logged-in student can post: subject, level, city/mode, preferred schedule, short description, WhatsApp number.
- New job posts start as **Pending** and are hidden until Admin approves.
- Public job listing page filterable by subject, level, mode.
- Tutors open a job and use “Contact on WhatsApp”.
- Student can edit / close / mark their own job as “Filled”.

#### 4.6 Admin Panel
- Separate login page (not linked from public nav).
- Tutor approval queue (approve / reject).
- User management (view / edit / delete students & tutors).
- Subject management (add / edit / remove).
- Job post moderation (approve / reject / delete).
- Bookings overview (all platform bookings).
- Basic dashboard counts: total students, total tutors, pending tutor approvals, open jobs, pending jobs, total bookings.

### Non-Functional
- Fully usable on desktop, tablet, mobile.
- Clean, documented, maintainable code (easy to add Phase 2 later).
- Deployable on standard shared hosting or low-cost VPS.

### Pages to Generate
1. Homepage (hero + how it works + featured tutors + subjects + CTA)
2. Tutor listing + filters
3. Tutor profile (bio + availability calendar + WhatsApp CTA)
4. Job board + filters
5. Post a job form
6. Register (role toggle Student/Tutor)
7. Login
8. User Dashboard (role-aware: student vs tutor views)
9. Admin login
10. Admin dashboard with tabs for all management functions

### Data Layer
- Use LocalStorage (or a simple JSON store) as a mock database so the site is fully interactive without a backend.
- Pre-seed with 4–5 approved tutors, 2–3 sample jobs, demo accounts.
- Provide clear demo credentials in a README.

### Demo Accounts to Include
- Student: ali@example.com / student123
- Tutor: ayesha@example.com / tutor123
- Admin: admin@tutorlink.pk / admin123

### Technical Preferences
- Preferred: clean HTML + CSS + Vanilla JS (or lightweight React/Next if the tool prefers it).
- No heavy UI libraries unless necessary.
- WhatsApp = pure `wa.me` links (zero cost).
- All forms validated client-side.
- Toast notifications for success/error feedback.

### Copywriting Tone
- Confident, calm, benefit-driven.
- Hero headline example style: “Find the perfect tutor. Book in minutes.”
- Short, scannable sentences. Strong CTAs: “Browse Tutors”, “Post a Requirement”, “Contact on WhatsApp”.

### Out of Scope (do NOT build)
- Payment gateways
- In-app chat / messaging
- Ratings & reviews
- Google/Outlook calendar sync
- Automated reminders
- Video calling
- Job bidding / application system
- Mobile native apps
- Blog

Deliver the complete multi-page website with all the above features working end-to-end in the browser, a polished dark premium UI, and a short README explaining how to run it and the demo accounts.

---

**End of prompt.**
