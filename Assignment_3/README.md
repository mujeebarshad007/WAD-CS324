# Assignment 3 — WASEELA

WASEELA is a front-end directory concept that helps households browse local AC technicians, electricians, and plumbers. Worker profiles show service areas, experience, languages, skills, and contact details.

This project continues Assignment 2 by organizing the site into the required Assignment 3 folders and adding JavaScript-generated worker listings, shared navigation and footer elements, image lazy loading, worker filtering and sorting, shortlist interactions, and an individual form-validation page.

# Folder Structure

```text
Assignment3/
├── assets/
│   └── images/
│       ├── ac technician1.jpg
│       ├── electrician.jpg
│       ├── plumber.jpeg
│       └── wave.png
├── bonuses/
│   └── 034_Mujeeb_bonus.js
├── formValidation/
│   ├── 034_Mujeeb.html
│   ├── 034_Mujeeb.css
│   └── 034_Mujeeb.js
├── pages/
│   ├── html/
│   │   ├── Create-Profile.html
│   │   └── Find-worker.html
│   ├── css/
│   │   ├── create-profile.css
│   │   ├── find-worker.css
│   │   └── shared.css
│   └── js/
│       ├── Script.js
│       └── shared.js
├── index.html
├── index.css
├── index.js
└── README.md
```

# Demo URLs

| Roll No. | Name   | Role         | Vercel URL         | GitHub URL             |
| -------- | ------ | ------------ | ------------------ | ---------------------- |
| 034      | Mujeeb | Solo student | [Vercel site](https://wad-cs324-two.vercel.app/) | [GitHub Pages site](https://mujeebarshad007.github.io/WAD-CS324/) |

Replace the pending entries with the live Vercel URL and the Assignment 3 GitHub repository URL before submission.

# Contributions

- **034 Mujeeb — Individual student:** developed the WASEELA Assignment 3 project with AI assistance, reviewed the implementation, and is responsible for understanding and explaining it during the viva.
- **Part 1:** dynamic worker directory cards and service-area rows, shared navbar and footer, responsive hamburger menu, and lazy-loaded images.
- **Part 2:** service and area filters, worker sorting, and shortlist interactions using event delegation, `.find()`, and `.reduce()`.
- **Part 3:** individual worker-registration form with client-side validation for required fields, email, phone, experience, service selection, and availability.

# Bonus Tasks

## Bonus 1: GitHub Open-Source Collaboration

- Not attempted: this is an individual project, so there are no group members to contribute through pull requests. Confirm with the instructor whether this bonus may be skipped for a solo submission.

## Bonus 2: Persistent Navbar

- Implemented a light/dark theme toggle in the shared navbar. The selected theme is saved with `localStorage` and persists across page refreshes and navigation.

## Bonus 3: Individual Bonus Implementations As I am alone so this is self done

- **034 Mujeeb — Repair Call Planner:**
  lets a user choose a service and area, describe a repair, and view a matching worker's contact details or a no-match message. Implemented in `bonuses/034_Mujeeb_bonus.js` and added to the Find Worker page.
