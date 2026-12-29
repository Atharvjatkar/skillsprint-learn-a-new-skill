# SkillSprint — Daily Micro-Lessons & Socratic Mastery

> **Track 4: Learn a New Skill** — *RESOLUTION 04: "Build a tutor or practice app for learning something new."*

SkillSprint is a zero-dependency interactive learning studio built with Node.js v22 and **Sarvam AI**. It turns any learning ambition into tailored 3-lesson micro-curricula, timed 15-minute practice drills, mastery quizzes with XP & level progression, and a non-spoiling Socratic tutor.

---

## Sarvam AI Deep Integration

| Sarvam Capability | Model / Endpoint | Role in SkillSprint |
| --- | --- | --- |
| **Custom Curriculum Architect** | `sarvam-105b` (`/v1/chat/completions`) | Generates tailored 3-lesson micro-sprints (concepts, examples, takeaways, drill steps, hints) for any custom skill created via `+ New` (`POST /api/skills`). |
| **Socratic Tutor** | `sarvam-105b-conversations` (`/v1/chat/completions`) | Guides learners with hints, mental models, and follow-up questions without spoiling quiz answers (`POST /api/tutor/ask`). |
| **Learner Mastery Calibrator** | `sarvam-prism` (`/v2/systemone`) | Evaluates learner attempts submitted to the tutor (`conceptual_mastery`, `next_step`, `depth_score`). |
| **Multilingual Audio Lessons** | `sarvam-translate:v1` & `bulbul:v4-flash` | Translates and reads active micro-lessons aloud in English, Hindi, Tamil, Telugu, Bengali, or Marathi (**Listen (Bulbul v4)**). |
| **Voice & Copilot Drawer** | `saaras:v4`, `sarvam-105b-conversations` | Embedded **Sarvam AI Studio** drawer (`public/sarvam-widget.js`) for voice practice and quick drills (`/api/sarvam/*`). |

When `SARVAM_API_KEY` is unset or offline, SkillSprint falls back cleanly to its built-in Socratic and curriculum generators.

---

## Features

- **Preloaded & AI-Generated Skill Paths**: Includes **Python Basics**, **Conversational Hindi**, and **UI Design**, plus `+ New` to generate custom 3-lesson sprints for any topic.
- **15-Minute Practice Drill Mode**: Sprint timer (with 1-min demo mode toggle), step checklists, practice notes, and confidence rating.
- **Interactive Mastery Quiz**: Grades MCQs and applied short answers (`60%+` pass, `80%+` mastery XP bonus).
- **XP, Levels & Streak Progression**: Persisted locally in `data/store.json`.
- **Zero External Dependencies**: Pure Node.js v22 built-ins.

---

## Quick Start

```bash
npm start
```

Open **http://localhost:3004** in your browser.

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3004` | HTTP server port |
| `SARVAM_API_KEY` | *(unset)* | Enables Sarvam 105B, Prism, Translate & Bulbul v4 (also auto-loaded from `.env`). |

---

## 2-Minute Demo Walkthrough

1. **Generate a Custom AI Skill**: Click **+ New**, enter e.g. `SQL Joins` (`Data & AI`, `Intermediate`), and submit **Generate 3-Lesson Sprint** — `sarvam-105b` builds a tailored 3-lesson curriculum.
2. **Listen in Any Language**: In **1. Micro-Lesson**, select `Hindi` or `English` and click **Listen (Bulbul v4)** to hear the lesson concept narrated.
3. **Complete a Practice Drill**: Switch to **2. 15-Min Drill**, toggle **1-min demo timer**, write practice notes, and click **Complete & Log Drill (+XP)**.
4. **Ask the Socratic Tutor**: On the right rail, enter an attempt and question — `sarvam-105b-conversations` responds with a Socratic nudge while `sarvam-prism` assesses mastery depth.
5. **Pass Mastery Check**: Switch to **3. Mastery Check** and click **Evaluate Answers** to level up.

---

## Running Tests

```bash
npm test
# Optional live Sarvam SDK check:
python sarvam_test.py
```

---

## Project Structure

```text
04-learn-a-new-skill/
├── package.json
├── README.md
├── server.js                 # HTTP server, curriculum/XP/quiz engine, Sarvam AI + fallback
├── sarvam-suite.js           # Unified Sarvam AI client
├── sarvam_test.py            # Python SDK live sanity check
├── .env.example
├── data/store.json
├── public/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── sarvam-widget.js
└── tests/app.test.js
```
