# FocusFlow — Pomodoro Focus Timer & Task Tracker

A polished, fully client-side productivity app: focus with the Pomodoro technique, track what you’re working on, and watch your focus habit grow.

🔗 **Live demo:** https://ayinde225.github.io/focusflow-pomodoro/

[![Deploy](https://github.com/Ayinde225/focusflow-pomodoro/actions/workflows/deploy.yml/badge.svg)](https://github.com/Ayinde225/focusflow-pomodoro/actions/workflows/deploy.yml)

![Made with React](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)
![Built with Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)

---

## Features

- **Pomodoro timer** with configurable focus (default 25 min), short break (5), long break (15) and a long-break every _N_ focus sessions (default 4). Start / pause / reset with auto-advance between modes and a clear mode indicator.
- **Drift-free countdown** computed from wall-clock timestamps, so the timer stays accurate even when the browser tab is backgrounded or throttled.
- **Soft session alerts** — a gentle Web Audio chime plus an optional system notification (via the Notifications API when permission is granted). Both degrade gracefully when unavailable.
- **Task list** — add tasks with an estimated number of pomodoros, mark an active task, auto-increment completed pomodoros as focus sessions finish, and complete or delete tasks.
- **Session stats** — total focus time today, sessions completed today, a **7-day bar chart** of focus minutes (hand-rolled inline SVG, no charting library) and your current **day streak**.
- **Circular progress ring** around the timer (SVG), a calm modern UI that’s light- and dark-mode friendly, and a fully **responsive** layout.
- Everything (settings, tasks and session history) **persists to `localStorage`** — no backend, no accounts, no tracking.

## Tech stack

- [React 18](https://react.dev/) + [Vite 5](https://vite.dev/) (`@vitejs/plugin-react`), plain JavaScript
- Pure, framework-free logic helpers in [`src/lib/`](./src/lib) (time formatting, session scheduling, stats aggregation, streak calculation)
- [Vitest](https://vitest.dev/) for unit tests
- Inline SVG for the progress ring and the focus chart — zero UI dependencies
- Deployed to GitHub Pages via GitHub Actions

## Getting started

```bash
# clone and install
git clone https://github.com/Ayinde225/focusflow-pomodoro.git
cd focusflow-pomodoro
npm install

# run the dev server
npm run dev

# create a production build
npm run build && npm run preview
```

## Testing

The pure logic (mm:ss formatting, next-mode scheduling including the long-break interval, per-day aggregation of sessions, streak calculation and today’s totals) is covered by Vitest:

```bash
npm test
```

## Project structure

```
src/
  lib/          pure, unit-tested helpers
    time.js         mm:ss + minute-label formatting
    scheduling.js   mode durations & next-mode logic
    stats.js        per-day aggregation, today totals, streak
    storage.js      localStorage helpers
    notify.js       Web Audio beep + Notifications API
  components/
    Timer.jsx       timer + mode tabs + controls
    ProgressRing.jsx circular SVG progress ring
    TaskList.jsx    task CRUD + active task
    Stats.jsx       stat cards + 7-day SVG chart
    Settings.jsx    persisted settings
  App.jsx         state, timestamp-based countdown, wiring
```

## Author

**Ayinde Abdul Aziz** — [@Ayinde225](https://github.com/Ayinde225)
