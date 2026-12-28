# SkillSprint

**Track 4: Learn a New Skill** — *RESOLUTION 04: "Build a tutor or practice app for learning something new."*

SkillSprint is a zero-dependency interactive learning studio built with Node.js v22 and vanilla web technologies. It turns ambitious learning goals into focused daily micro-lessons, timed 15-minute practice drills, mastery checks with XP progression, and Socratic tutor guidance.

## Features

- **Preloaded Skill Paths**: Start immediately with curated 3-lesson tracks in **Python Basics**, **Conversational Hindi**, and **UI Design**.
- **Custom Skill Creator**: Spin up a personalized skill sprint for any topic, difficulty level, and learning goal—automatically structured into micro-lessons, drills, and mastery quizzes.
- **15-Minute Practice Drill Mode**: Built-in sprint timer (15:00 default with a 1-minute demo mode toggle), step-by-step drill checklists, practice scratchpad, and confidence logging.
- **Interactive Quiz & Evaluation Engine**: Evaluates both multiple-choice and applied short-answer responses, providing instant rubric feedback and updating skill mastery percentages.
- **XP, Level & Streak Progression**: Earn XP across quizzes, mastery milestones, and completed practice drills, persisted locally in `data/store.json`.
- **Socratic Tutor Q&A**: Context-aware tutor panel that guides you with hints, mental models, and follow-up questions rather than spoiling answers. Supports **Sarvam AI** (`SARVAM_API_KEY`) with a rich built-in Socratic curriculum fallback.

## Requirements

- Node.js **v22+** (uses built-in `http`, `fs`, `path`, `crypto`, `node:test`, `node:assert`; zero external npm dependencies).

## Quick Start

```bash
cd 04-learn-a-new-skill
npm start
```

Then open [http://localhost:3004](http://localhost:3004) in your browser.

### Optional Environment Variables

- `PORT`: Server port (default: `3004`)
- `SARVAM_API_KEY`: Optional Sarvam AI API key (`https://api.sarvam.ai/v1/chat/completions`, `sarvam-m`) for live LLM Socratic tutor responses. If omitted or unavailable, SkillSprint seamlessly uses its built-in Socratic curriculum tutor.

## Running Tests

```bash
npm test
```

Or directly:

```bash
node --test
```

## Project Structure

```text
04-learn-a-new-skill/
├── package.json
├── README.md
├── server.js          # HTTP server, REST API, curriculum engine, XP/quiz evaluator, persistence
├── data/
│   └── store.json     # Auto-created persistent learner progress & custom skills
├── public/
│   ├── index.html     # Interactive learning studio UI
│   ├── styles.css     # Studio styling & responsive layout
│   └── app.js         # Client state, drill timer, quiz runner, tutor panel, custom skill modal
└── tests/
    └── app.test.js    # API, static assets, quiz evaluation, XP/level, and isolation tests
```
