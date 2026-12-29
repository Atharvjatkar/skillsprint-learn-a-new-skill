'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const {
  createServer,
  calculateLevel,
  evaluateQuizAnswers,
  XP_PER_LEVEL
} = require('../server');

describe('SkillSprint Unit Helpers', () => {
  it('calculateLevel computes level and progress cleanly', () => {
    const lv1 = calculateLevel(0);
    assert.equal(lv1.level, 1);
    assert.equal(lv1.xpInLevel, 0);
    assert.equal(lv1.xpForNextLevel, XP_PER_LEVEL);

    const lv2 = calculateLevel(XP_PER_LEVEL + 30);
    assert.equal(lv2.level, 2);
    assert.equal(lv2.xpInLevel, 30);
    assert.equal(lv2.progressPercent, 20);
  });

  it('evaluateQuizAnswers grades both MCQ and short-answer questions', () => {
    const sampleLesson = {
      quiz: [
        {
          id: 'q1',
          type: 'mcq',
          prompt: 'Pick B',
          options: ['A', 'B'],
          answerIndex: 1,
          explanation: 'B is right'
        },
        {
          id: 'q2',
          type: 'short',
          prompt: 'What converts string to int?',
          keywords: ['int(', 'int'],
          sampleAnswer: 'int("42")',
          explanation: 'Use int()'
        }
      ]
    };

    const fullPass = evaluateQuizAnswers(sampleLesson, { q1: 1, q2: 'Use int("42")' });
    assert.equal(fullPass.correctCount, 2);
    assert.equal(fullPass.scorePercent, 100);
    assert.equal(fullPass.passed, true);

    const partial = evaluateQuizAnswers(sampleLesson, { q1: 0, q2: 'use int()' });
    assert.equal(partial.correctCount, 1);
    assert.equal(partial.scorePercent, 50);
    assert.equal(partial.passed, false);
  });
});

describe('SkillSprint HTTP Server & API', () => {
  let server;
  let baseUrl;
  let tempDir;
  let dataFile;

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'skillsprint-test-'));
    dataFile = path.join(tempDir, 'store.json');
    server = createServer({ dataFile, sarvamApiKey: '' });

    await new Promise((resolve) => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('serves static HTML, CSS, and JS assets from public/', async () => {
    const htmlRes = await fetch(`${baseUrl}/`);
    assert.equal(htmlRes.status, 200);
    assert.match(htmlRes.headers.get('content-type'), /text\/html/);
    const html = await htmlRes.text();
    assert.match(html, /SkillSprint/);

    const cssRes = await fetch(`${baseUrl}/styles.css`);
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers.get('content-type'), /text\/css/);

    const jsRes = await fetch(`${baseUrl}/app.js`);
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers.get('content-type'), /application\/javascript/);

    const missingRes = await fetch(`${baseUrl}/does-not-exist.txt`);
    assert.equal(missingRes.status, 404);
  });

  it('returns health check and seeded preloaded skill paths', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.ok, true);
    assert.equal(health.aiEnabled, false);

    const stateRes = await fetch(`${baseUrl}/api/state`);
    assert.equal(stateRes.status, 200);
    const state = await stateRes.json();
    assert.equal(state.profile.level, 1);
    assert.equal(state.profile.xp, 0);

    const titles = state.skills.map((s) => s.title);
    assert.deepEqual(titles, ['Python Basics', 'Conversational Hindi', 'UI Design']);
  });

  it('validates and creates a custom skill sprint, then allows deleting it', async () => {
    const badRes = await fetch(`${baseUrl}/api/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'A' })
    });
    assert.equal(badRes.status, 400);

    const createRes = await fetch(`${baseUrl}/api/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'SQL Joins',
        category: 'Data & AI',
        difficulty: 'Intermediate',
        dailyMinutes: 15,
        goal: 'Write INNER, LEFT, and GROUP BY queries confidently.'
      })
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.skill.title, 'SQL Joins');
    assert.equal(created.skill.isCustom, true);
    assert.equal(created.skill.lessons.length, 3);
    assert.equal(created.xpEarned, 10);

    const getRes = await fetch(`${baseUrl}/api/skills/${created.skill.id}`);
    assert.equal(getRes.status, 200);

    const delBuiltInRes = await fetch(`${baseUrl}/api/skills/python-basics`, {
      method: 'DELETE'
    });
    assert.equal(delBuiltInRes.status, 400);

    const delCustomRes = await fetch(`${baseUrl}/api/skills/${created.skill.id}`, {
      method: 'DELETE'
    });
    assert.equal(delCustomRes.status, 200);
  });

  it('evaluates quiz answers, awards XP & mastery, and levels up across drills', async () => {
    // Submit perfect quiz for Python Lesson 1 (py-1)
    const quizRes = await fetch(`${baseUrl}/api/quiz/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skillId: 'python-basics',
        lessonId: 'py-1',
        answers: {
          'py-1-q1': 1,
          'py-1-q2': 2,
          'py-1-q3': 'Use int("42") + 8'
        }
      })
    });
    assert.equal(quizRes.status, 200);
    const quizData = await quizRes.json();
    assert.equal(quizData.scorePercent, 100);
    assert.equal(quizData.passed, true);
    // 15 base + 3*20 correct + 25 mastery bonus = 100 XP
    assert.equal(quizData.xpEarned, 100);
    assert.equal(quizData.lesson.completed, true);
    assert.equal(quizData.skill.masteryPercent, 33);

    // Complete a 15-minute practice drill with detailed notes (+50 XP) -> reaches 160 XP -> Level 2!
    const drillRes = await fetch(`${baseUrl}/api/drills/complete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skillId: 'python-basics',
        lessonId: 'py-1',
        durationSeconds: 900,
        confidence: 5,
        notes: 'Practiced snake_case variables and f-string formatting for 15 minutes.'
      })
    });
    assert.equal(drillRes.status, 200);
    const drillData = await drillRes.json();
    assert.equal(drillData.xpEarned, 50);
    assert.equal(drillData.leveledUp, true);
    assert.equal(drillData.newLevel, 2);
    assert.equal(drillData.state.profile.totalDrillsCompleted, 1);
  });

  it('provides built-in Socratic tutor feedback and persists store across server restarts', async () => {
    const emptyRes = await fetch(`${baseUrl}/api/tutor/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skillId: 'conversational-hindi', lessonId: 'hi-1', question: '   ' })
    });
    assert.equal(emptyRes.status, 400);

    const tutorRes = await fetch(`${baseUrl}/api/tutor/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        skillId: 'conversational-hindi',
        lessonId: 'hi-1',
        question: 'When should I use aap instead of tum?',
        attempt: 'I think aap is more polite for new people.'
      })
    });
    assert.equal(tutorRes.status, 200);
    const tutorData = await tutorRes.json();
    assert.equal(tutorData.entry.provider, 'built-in-socratic');
    assert.match(tutorData.entry.reply, /Concept Clue:/);
    assert.equal(tutorData.xpEarned, 5);

    // Verify persistence on disk by spawning a second server instance with same dataFile
    const server2 = createServer({ dataFile, sarvamApiKey: '' });
    await new Promise((resolve) => server2.listen(0, '127.0.0.1', resolve));
    const url2 = `http://127.0.0.1:${server2.address().port}`;
    try {
      const stateRes2 = await fetch(`${url2}/api/state`);
      const state2 = await stateRes2.json();
      assert.ok(state2.profile.xp >= 165);
      assert.equal(state2.tutorHistory.length, 1);
      assert.equal(state2.recentDrills.length, 1);

      const resetRes = await fetch(`${url2}/api/reset`, { method: 'POST' });
      assert.equal(resetRes.status, 200);
      const resetData = await resetRes.json();
      assert.equal(resetData.state.profile.xp, 0);
      assert.equal(resetData.state.recentDrills.length, 0);
    } finally {
      await new Promise((resolve) => server2.close(resolve));
    }
  });

  it('creates custom skill sprints and exposes Sarvam capabilities', async () => {
    const createRes = await fetch(`${baseUrl}/api/skills`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'PostgreSQL Indexing',
        category: 'Data & AI',
        difficulty: 'Intermediate',
        dailyMinutes: 15,
        goal: 'Optimize slow queries using B-Tree and GIN indexes'
      })
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    assert.equal(created.skill.lessons.length, 3);
    assert.equal(created.skill.curriculumProvider, 'built-in');

    const capRes = await fetch(`${baseUrl}/api/sarvam/capabilities`);
    assert.equal(capRes.status, 200);
    const cap = await capRes.json();
    assert.equal(cap.ok, true);
  });
});
