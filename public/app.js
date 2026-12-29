(() => {
  'use strict';

  const state = {
    profile: null,
    skills: [],
    recentDrills: [],
    tutorHistory: [],
    aiEnabled: false,
    activeSkillId: null,
    activeLessonId: null,
    activeTab: 'lesson',
    confidence: 4,
    timer: {
      totalSeconds: 15 * 60,
      remainingSeconds: 15 * 60,
      running: false,
      intervalId: null,
      demoMode: false
    }
  };

  const els = {
    hudLevel: document.getElementById('hud-level'),
    hudXpText: document.getElementById('hud-xp-text'),
    hudXpBar: document.getElementById('hud-xp-bar'),
    hudStreak: document.getElementById('hud-streak'),
    hudDrills: document.getElementById('hud-drills'),
    tutorModeBadge: document.getElementById('tutor-mode-badge'),
    btnReset: document.getElementById('btn-reset'),

    skillsList: document.getElementById('skills-list'),
    activeCategory: document.getElementById('active-category'),
    activeDifficulty: document.getElementById('active-difficulty'),
    activeDaily: document.getElementById('active-daily'),
    activeSkillTitle: document.getElementById('active-skill-title'),
    activeSkillGoal: document.getElementById('active-skill-goal'),
    activeMastery: document.getElementById('active-mastery'),
    lessonStepper: document.getElementById('lesson-stepper'),

    tabButtons: document.querySelectorAll('.tab-btn'),
    tabPanels: {
      lesson: document.getElementById('tab-lesson'),
      drill: document.getElementById('tab-drill'),
      quiz: document.getElementById('tab-quiz')
    },

    lessonBadge: document.getElementById('lesson-badge'),
    lessonTitle: document.getElementById('lesson-title'),
    lessonDuration: document.getElementById('lesson-duration'),
    lessonLangSelect: document.getElementById('lesson-lang-select'),
    btnListenLesson: document.getElementById('btn-listen-lesson'),
    lessonSummary: document.getElementById('lesson-summary'),
    lessonConcept: document.getElementById('lesson-concept'),
    lessonExampleTitle: document.getElementById('lesson-example-title'),
    lessonExampleCode: document.getElementById('lesson-example-code'),
    lessonTakeaways: document.getElementById('lesson-takeaways'),
    btnCopyExample: document.getElementById('btn-copy-example'),
    btnGoDrill: document.getElementById('btn-go-drill'),
    btnGoQuiz: document.getElementById('btn-go-quiz'),

    toggleDemoTimer: document.getElementById('toggle-demo-timer'),
    timerDisplay: document.getElementById('timer-display'),
    drillObjective: document.getElementById('drill-objective'),
    btnTimerStart: document.getElementById('btn-timer-start'),
    btnTimerPause: document.getElementById('btn-timer-pause'),
    btnTimerReset: document.getElementById('btn-timer-reset'),
    drillTitle: document.getElementById('drill-title'),
    drillSteps: document.getElementById('drill-steps'),
    drillPromptLabel: document.getElementById('drill-prompt-label'),
    drillNotes: document.getElementById('drill-notes'),
    confidenceButtons: document.querySelectorAll('.conf-btn'),
    btnCompleteDrill: document.getElementById('btn-complete-drill'),
    recentDrillsList: document.getElementById('recent-drills-list'),

    quizBestBadge: document.getElementById('quiz-best-badge'),
    quizForm: document.getElementById('quiz-form'),
    btnSubmitQuiz: document.getElementById('btn-submit-quiz'),
    quizResults: document.getElementById('quiz-results'),

    tutorContextLabel: document.getElementById('tutor-context-label'),
    tutorThread: document.getElementById('tutor-thread'),
    tutorForm: document.getElementById('tutor-form'),
    tutorAttempt: document.getElementById('tutor-attempt'),
    tutorQuestion: document.getElementById('tutor-question'),
    promptChips: document.querySelectorAll('.prompt-chip'),

    skillModal: document.getElementById('skill-modal'),
    btnOpenModal: document.getElementById('btn-open-modal'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    btnCancelModal: document.getElementById('btn-cancel-modal'),
    createSkillForm: document.getElementById('create-skill-form'),
    newSkillTitle: document.getElementById('new-skill-title'),
    newSkillCategory: document.getElementById('new-skill-category'),
    newSkillDifficulty: document.getElementById('new-skill-difficulty'),
    newSkillMinutes: document.getElementById('new-skill-minutes'),
    newSkillGoal: document.getElementById('new-skill-goal'),

    toast: document.getElementById('toast')
  };

  let toastTimeout = null;

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, 3400);
  }

  async function api(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  function getActiveSkill() {
    return state.skills.find((s) => s.id === state.activeSkillId) || state.skills[0] || null;
  }

  function getActiveLesson() {
    const skill = getActiveSkill();
    if (!skill) return null;
    return skill.lessons.find((l) => l.id === state.activeLessonId) || skill.lessons[0] || null;
  }

  function applyServerState(serverState, preferredSkillId) {
    state.profile = serverState.profile;
    state.skills = serverState.skills || [];
    state.recentDrills = serverState.recentDrills || [];
    state.tutorHistory = serverState.tutorHistory || [];
    state.aiEnabled = Boolean(serverState.aiEnabled);

    if (preferredSkillId && state.skills.some((s) => s.id === preferredSkillId)) {
      state.activeSkillId = preferredSkillId;
    } else if (!state.skills.some((s) => s.id === state.activeSkillId)) {
      state.activeSkillId = state.skills[0] ? state.skills[0].id : null;
    }

    const activeSkill = getActiveSkill();
    if (activeSkill) {
      if (!activeSkill.lessons.some((l) => l.id === state.activeLessonId)) {
        state.activeLessonId = activeSkill.lessons[0] ? activeSkill.lessons[0].id : null;
      }
    } else {
      state.activeLessonId = null;
    }

    renderAll();
  }

  function formatSeconds(sec) {
    const safe = Math.max(0, Math.floor(sec));
    const mins = Math.floor(safe / 60);
    const rem = safe % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  }

  function syncTimerDurationToLesson() {
    pauseTimer();
    const skill = getActiveSkill();
    const lesson = getActiveLesson();
    const baseMinutes = state.timer.demoMode
      ? 1
      : (lesson && lesson.drill && lesson.drill.durationMinutes) || (skill && skill.dailyMinutes) || 15;
    state.timer.totalSeconds = baseMinutes * 60;
    state.timer.remainingSeconds = state.timer.totalSeconds;
    renderTimer();
  }

  function renderTimer() {
    els.timerDisplay.textContent = formatSeconds(state.timer.remainingSeconds);
    els.btnTimerStart.disabled = state.timer.running;
    els.btnTimerPause.disabled = !state.timer.running;
  }

  function startTimer() {
    if (state.timer.running) return;
    if (state.timer.remainingSeconds <= 0) {
      state.timer.remainingSeconds = state.timer.totalSeconds;
    }
    state.timer.running = true;
    renderTimer();
    state.timer.intervalId = setInterval(() => {
      state.timer.remainingSeconds -= 1;
      if (state.timer.remainingSeconds <= 0) {
        state.timer.remainingSeconds = 0;
        pauseTimer();
        showToast('Sprint timer complete! Log your practice drill to claim XP.');
      }
      renderTimer();
    }, 1000);
  }

  function pauseTimer() {
    state.timer.running = false;
    if (state.timer.intervalId) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
    }
    renderTimer();
  }

  function renderHud() {
    const p = state.profile;
    if (!p) return;
    els.hudLevel.textContent = `Lv. ${p.level}`;
    els.hudXpText.textContent = `${p.xpInLevel} / ${p.xpForNextLevel} XP (Total ${p.xp})`;
    els.hudXpBar.style.width = `${p.progressPercent}%`;
    els.hudStreak.textContent = `${p.streak || 1}d`;
    els.hudDrills.textContent = String(p.totalDrillsCompleted || 0);
    els.tutorModeBadge.textContent = state.aiEnabled ? 'Sarvam AI Socratic' : 'Built-in Socratic';
  }

  function renderSkillsList() {
    els.skillsList.innerHTML = '';
    const active = getActiveSkill();

    state.skills.forEach((skill) => {
      const card = document.createElement('div');
      card.className = `skill-item${active && skill.id === active.id ? ' active' : ''}`;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');

      const top = document.createElement('div');
      top.className = 'skill-item-top';

      const title = document.createElement('span');
      title.className = 'skill-item-title';
      title.textContent = skill.title;
      top.appendChild(title);

      if (skill.isCustom) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'delete-skill-btn';
        delBtn.textContent = '✕';
        delBtn.title = 'Delete custom skill';
        delBtn.addEventListener('click', async (e) => {
          e.stopPropagation();
          try {
            const data = await api(`/api/skills/${encodeURIComponent(skill.id)}`, { method: 'DELETE' });
            applyServerState(data.state);
            showToast(`Removed "${skill.title}"`);
          } catch (err) {
            showToast(err.message);
          }
        });
        top.appendChild(delBtn);
      }

      const meta = document.createElement('div');
      meta.className = 'skill-item-meta';
      meta.textContent = `${skill.category} • ${skill.completedLessons}/${skill.totalLessons} lessons`;

      const progRow = document.createElement('div');
      progRow.className = 'skill-progress-row';
      const track = document.createElement('div');
      track.className = 'progress-track';
      const fill = document.createElement('div');
      fill.className = 'progress-fill';
      fill.style.width = `${skill.masteryPercent}%`;
      fill.style.background = skill.accent || '#2563eb';
      track.appendChild(fill);

      const pct = document.createElement('span');
      pct.textContent = `${skill.masteryPercent}%`;

      progRow.appendChild(track);
      progRow.appendChild(pct);

      card.appendChild(top);
      card.appendChild(meta);
      card.appendChild(progRow);

      const selectSkill = () => {
        state.activeSkillId = skill.id;
        state.activeLessonId = skill.lessons[0] ? skill.lessons[0].id : null;
        els.quizResults.classList.add('hidden');
        syncTimerDurationToLesson();
        renderAll();
      };

      card.addEventListener('click', selectSkill);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectSkill();
        }
      });

      els.skillsList.appendChild(card);
    });
  }

  function renderHeroAndStepper() {
    const skill = getActiveSkill();
    const lesson = getActiveLesson();
    if (!skill) return;

    els.activeCategory.textContent = skill.category;
    els.activeDifficulty.textContent = skill.difficulty;
    els.activeDaily.textContent = `${skill.dailyMinutes || 15}m / day`;
    els.activeSkillTitle.textContent = skill.title;
    els.activeSkillGoal.textContent = skill.goal;
    els.activeMastery.textContent = `${skill.masteryPercent}%`;

    els.lessonStepper.innerHTML = '';
    skill.lessons.forEach((item, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `step-pill${lesson && item.id === lesson.id ? ' active' : ''}`;

      const top = document.createElement('div');
      top.className = 'step-pill-top';
      const label = document.createElement('span');
      label.textContent = `Lesson ${index + 1}`;
      const status = document.createElement('span');
      if (item.completed) {
        status.className = 'step-check';
        status.textContent = `✓ ${item.bestScore}%`;
      } else {
        status.textContent = `${item.durationMinutes}m`;
      }
      top.appendChild(label);
      top.appendChild(status);

      const name = document.createElement('span');
      name.className = 'step-pill-name';
      name.textContent = item.title;

      btn.appendChild(top);
      btn.appendChild(name);

      btn.addEventListener('click', () => {
        state.activeLessonId = item.id;
        els.quizResults.classList.add('hidden');
        syncTimerDurationToLesson();
        renderAll();
      });

      els.lessonStepper.appendChild(btn);
    });
  }

  function renderLessonTab() {
    const skill = getActiveSkill();
    const lesson = getActiveLesson();
    if (!skill || !lesson) return;

    const lessonNum = skill.lessons.findIndex((l) => l.id === lesson.id) + 1;
    els.lessonBadge.textContent = `Lesson ${lessonNum} of ${skill.lessons.length}`;
    els.lessonTitle.textContent = lesson.title;
    els.lessonDuration.textContent = `${lesson.durationMinutes} min micro-lesson`;
    els.lessonSummary.textContent = lesson.summary;
    els.lessonConcept.textContent = lesson.concept;
    els.lessonExampleTitle.textContent = lesson.exampleTitle || 'Example';
    els.lessonExampleCode.textContent = lesson.exampleCode || '';

    els.lessonTakeaways.innerHTML = '';
    (lesson.takeaways || []).forEach((point) => {
      const li = document.createElement('li');
      li.textContent = point;
      els.lessonTakeaways.appendChild(li);
    });
  }

  function renderDrillTab() {
    const lesson = getActiveLesson();
    if (!lesson || !lesson.drill) return;

    els.drillObjective.textContent = lesson.drill.objective;
    els.drillTitle.textContent = lesson.drill.title;
    els.drillPromptLabel.textContent = lesson.drill.prompt || 'Practice Notes';

    els.drillSteps.innerHTML = '';
    (lesson.drill.steps || []).forEach((stepText, idx) => {
      const label = document.createElement('label');
      label.className = 'drill-step-item';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `drill-step-${lesson.id}-${idx}`;
      checkbox.addEventListener('change', () => {
        label.classList.toggle('done', checkbox.checked);
      });
      const span = document.createElement('span');
      span.textContent = stepText;
      label.appendChild(checkbox);
      label.appendChild(span);
      els.drillSteps.appendChild(label);
    });

    renderRecentDrills();
    renderTimer();
  }

  function renderRecentDrills() {
    els.recentDrillsList.innerHTML = '';
    if (!state.recentDrills.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'No practice drills logged yet. Complete your first 15-minute sprint!';
      els.recentDrillsList.appendChild(empty);
      return;
    }

    state.recentDrills.slice(0, 5).forEach((d) => {
      const row = document.createElement('div');
      row.className = 'drill-log-item';
      const left = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = `${d.skillTitle} — ${d.lessonTitle}`;
      const sub = document.createElement('div');
      sub.style.color = '#64748b';
      sub.textContent = d.notes ? d.notes : 'Completed timed drill';
      left.appendChild(title);
      left.appendChild(sub);

      const right = document.createElement('div');
      right.style.textAlign = 'right';
      right.style.whiteSpace = 'nowrap';
      right.textContent = `+${d.xpEarned} XP • Conf ${d.confidence}/5`;

      row.appendChild(left);
      row.appendChild(right);
      els.recentDrillsList.appendChild(row);
    });
  }

  function renderQuizTab() {
    const lesson = getActiveLesson();
    if (!lesson) return;

    els.quizBestBadge.textContent = `Best: ${lesson.bestScore || 0}%`;
    els.quizForm.innerHTML = '';

    lesson.quiz.forEach((q, idx) => {
      const card = document.createElement('div');
      card.className = 'quiz-q-card';

      const prompt = document.createElement('p');
      prompt.className = 'quiz-q-prompt';
      prompt.textContent = `${idx + 1}. ${q.prompt}`;
      card.appendChild(prompt);

      if (q.type === 'mcq') {
        const optsWrap = document.createElement('div');
        optsWrap.className = 'quiz-options';
        q.options.forEach((optText, optIdx) => {
          const optLabel = document.createElement('label');
          optLabel.className = 'quiz-opt';
          const radio = document.createElement('input');
          radio.type = 'radio';
          radio.name = q.id;
          radio.value = String(optIdx);
          const span = document.createElement('span');
          span.textContent = optText;
          optLabel.appendChild(radio);
          optLabel.appendChild(span);
          optsWrap.appendChild(optLabel);
        });
        card.appendChild(optsWrap);
      } else {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'input';
        input.name = q.id;
        input.placeholder = 'Type your concise answer...';
        card.appendChild(input);
      }

      els.quizForm.appendChild(card);
    });
  }

  function renderQuizEvaluation(data) {
    els.quizResults.innerHTML = '';
    els.quizResults.classList.remove('hidden');

    const banner = document.createElement('div');
    banner.className = `score-banner ${data.passed ? 'pass' : 'retry'}`;
    const left = document.createElement('span');
    left.textContent = `${data.passed ? 'Lesson Passed!' : 'Keep Practicing:'} ${data.scorePercent}% (${data.correctCount}/${data.totalQuestions} correct)`;
    const right = document.createElement('span');
    right.textContent = `+${data.xpEarned} XP${data.leveledUp ? ` • Level Up → Lv. ${data.newLevel}!` : ''}`;
    banner.appendChild(left);
    banner.appendChild(right);
    els.quizResults.appendChild(banner);

    data.results.forEach((item, idx) => {
      const box = document.createElement('div');
      box.className = `result-item ${item.isCorrect ? 'correct' : 'incorrect'}`;

      const line1 = document.createElement('div');
      line1.style.fontWeight = '700';
      line1.textContent = `Q${idx + 1}: ${item.isCorrect ? 'Correct' : 'Needs Review'} — Your answer: ${item.userAnswer}`;

      const line2 = document.createElement('div');
      line2.style.color = '#475569';
      line2.style.marginTop = '4px';
      line2.textContent = item.isCorrect
        ? item.explanation
        : `Expected: ${item.correctAnswer}. ${item.explanation}`;

      box.appendChild(line1);
      box.appendChild(line2);
      els.quizResults.appendChild(box);
    });
  }

  function renderTutorPanel() {
    const skill = getActiveSkill();
    const lesson = getActiveLesson();
    els.tutorContextLabel.textContent =
      skill && lesson ? `Context: ${skill.title} • ${lesson.title}` : 'Guided hints, never spoilers';

    els.tutorThread.innerHTML = '';
    const relevant = state.tutorHistory.filter(
      (m) => !skill || m.skillId === skill.id
    );

    if (!relevant.length) {
      const empty = document.createElement('div');
      empty.className = 'empty-state';
      empty.textContent = 'Ask a question or paste a rough attempt. Your Socratic tutor will guide your thinking step-by-step.';
      els.tutorThread.appendChild(empty);
      return;
    }

    relevant.forEach((msg) => {
      const card = document.createElement('div');
      card.className = 'tutor-msg';

      const q = document.createElement('div');
      q.className = 'tutor-msg-q';
      q.textContent = `You: ${msg.question}`;

      const reply = document.createElement('div');
      reply.className = 'tutor-msg-reply';
      reply.textContent = msg.reply;

      const meta = document.createElement('div');
      meta.className = 'tutor-msg-meta';
      meta.textContent = `${msg.lessonTitle} • ${msg.provider === 'sarvam-ai' ? 'Sarvam AI' : 'Built-in Socratic'}`;

      card.appendChild(q);
      card.appendChild(reply);
      card.appendChild(meta);
      els.tutorThread.appendChild(card);
    });

    els.tutorThread.scrollTop = els.tutorThread.scrollHeight;
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    els.tabButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    Object.entries(els.tabPanels).forEach(([key, panel]) => {
      panel.classList.toggle('active', key === tabName);
    });
  }

  function renderAll() {
    renderHud();
    renderSkillsList();
    renderHeroAndStepper();
    renderLessonTab();
    renderDrillTab();
    renderQuizTab();
    renderTutorPanel();
  }

  // Event Bindings
  els.tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  els.btnGoDrill.addEventListener('click', () => switchTab('drill'));
  els.btnGoQuiz.addEventListener('click', () => switchTab('quiz'));

  els.btnCopyExample.addEventListener('click', async () => {
    const text = els.lessonExampleCode.textContent || '';
    try {
      await navigator.clipboard.writeText(text);
      showToast('Example copied to clipboard!');
    } catch {
      showToast('Copy failed — select and copy manually.');
    }
  });

  els.toggleDemoTimer.addEventListener('change', () => {
    state.timer.demoMode = els.toggleDemoTimer.checked;
    syncTimerDurationToLesson();
  });

  els.btnTimerStart.addEventListener('click', startTimer);
  els.btnTimerPause.addEventListener('click', pauseTimer);
  els.btnTimerReset.addEventListener('click', syncTimerDurationToLesson);

  if (els.btnListenLesson) {
    els.btnListenLesson.addEventListener('click', async () => {
      const lesson = getActiveLesson();
      if (!lesson) return;
      const lang = els.lessonLangSelect?.value || 'en-IN';
      let text = `${lesson.title}. ${lesson.summary} ${lesson.concept}`;
      els.btnListenLesson.disabled = true;
      els.btnListenLesson.textContent = 'Preparing audio...';
      try {
        if (lang !== 'en-IN') {
          const tr = await api('/api/sarvam/translate', {
            method: 'POST',
            body: JSON.stringify({ input: text.slice(0, 700), sourceLanguageCode: 'en-IN', targetLanguageCode: lang })
          });
          if (tr.translatedText) text = tr.translatedText;
        }
        const tts = await api('/api/sarvam/tts', {
          method: 'POST',
          body: JSON.stringify({ text: text.slice(0, 900), languageCode: lang, speaker: 'simran_en_customer' })
        });
        if (tts.audioBase64) {
          const audio = new Audio(`data:${tts.mimeType || 'audio/wav'};base64,${tts.audioBase64}`);
          await audio.play();
          showToast('Playing Bulbul v4 lesson audio');
        } else if ('speechSynthesis' in window) {
          window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
          showToast('Playing browser speech preview');
        }
      } catch (err) {
        showToast(err.message);
      } finally {
        els.btnListenLesson.disabled = false;
        els.btnListenLesson.textContent = 'Listen (Bulbul v4)';
      }
    });
  }

  els.confidenceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.confidence = Number(btn.dataset.val) || 4;
      els.confidenceButtons.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  els.btnCompleteDrill.addEventListener('click', async () => {
    const skill = getActiveSkill();
    const lesson = getActiveLesson();
    if (!skill || !lesson) return;

    const elapsed = Math.max(30, state.timer.totalSeconds - state.timer.remainingSeconds);
    try {
      const data = await api('/api/drills/complete', {
        method: 'POST',
        body: JSON.stringify({
          skillId: skill.id,
          lessonId: lesson.id,
          durationSeconds: elapsed,
          notes: els.drillNotes.value,
          confidence: state.confidence
        })
      });
      els.drillNotes.value = '';
      pauseTimer();
      applyServerState(data.state);
      showToast(
        data.leveledUp
          ? `Drill logged! +${data.xpEarned} XP — Level Up to Lv. ${data.newLevel}!`
          : `Drill logged! +${data.xpEarned} XP earned.`
      );
    } catch (err) {
      showToast(err.message);
    }
  });

  els.btnSubmitQuiz.addEventListener('click', async () => {
    const skill = getActiveSkill();
    const lesson = getActiveLesson();
    if (!skill || !lesson) return;

    const answers = {};
    lesson.quiz.forEach((q) => {
      if (q.type === 'mcq') {
        const checked = els.quizForm.querySelector(`input[name="${q.id}"]:checked`);
        answers[q.id] = checked ? Number(checked.value) : null;
      } else {
        const input = els.quizForm.querySelector(`input[name="${q.id}"]`);
        answers[q.id] = input ? input.value : '';
      }
    });

    try {
      const data = await api('/api/quiz/submit', {
        method: 'POST',
        body: JSON.stringify({
          skillId: skill.id,
          lessonId: lesson.id,
          answers
        })
      });
      applyServerState(data.state);
      renderQuizEvaluation(data);
      showToast(
        data.leveledUp
          ? `Quiz evaluated: ${data.scorePercent}% (+${data.xpEarned} XP, Lv. ${data.newLevel}!)`
          : `Quiz evaluated: ${data.scorePercent}% (+${data.xpEarned} XP)`
      );
    } catch (err) {
      showToast(err.message);
    }
  });

  async function askTutor(questionText) {
    const skill = getActiveSkill();
    const lesson = getActiveLesson();
    if (!skill || !lesson) return;

    try {
      const data = await api('/api/tutor/ask', {
        method: 'POST',
        body: JSON.stringify({
          skillId: skill.id,
          lessonId: lesson.id,
          question: questionText,
          attempt: els.tutorAttempt.value
        })
      });
      els.tutorQuestion.value = '';
      applyServerState(data.state);
      showToast(`Tutor replied (+${data.xpEarned} XP)`);
    } catch (err) {
      showToast(err.message);
    }
  }

  els.tutorForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const q = els.tutorQuestion.value.trim();
    if (!q) return;
    await askTutor(q);
  });

  els.promptChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      askTutor(chip.dataset.prompt || chip.textContent);
    });
  });

  const openModal = () => {
    els.skillModal.classList.remove('hidden');
    els.newSkillTitle.focus();
  };
  const closeModal = () => {
    els.skillModal.classList.add('hidden');
    els.createSkillForm.reset();
  };

  els.btnOpenModal.addEventListener('click', openModal);
  els.btnCloseModal.addEventListener('click', closeModal);
  els.btnCancelModal.addEventListener('click', closeModal);
  els.skillModal.addEventListener('click', (e) => {
    if (e.target === els.skillModal) closeModal();
  });

  els.createSkillForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      const data = await api('/api/skills', {
        method: 'POST',
        body: JSON.stringify({
          title: els.newSkillTitle.value,
          category: els.newSkillCategory.value,
          difficulty: els.newSkillDifficulty.value,
          dailyMinutes: Number(els.newSkillMinutes.value) || 15,
          goal: els.newSkillGoal.value
        })
      });
      closeModal();
      applyServerState(data.state, data.skill.id);
      switchTab('lesson');
      syncTimerDurationToLesson();
      showToast(`Created "${data.skill.title}" sprint (+${data.xpEarned} XP)!`);
    } catch (err) {
      showToast(err.message);
    }
  });

  els.btnReset.addEventListener('click', async () => {
    try {
      const data = await api('/api/reset', { method: 'POST' });
      els.quizResults.classList.add('hidden');
      applyServerState(data.state);
      syncTimerDurationToLesson();
      showToast('Progress reset to fresh sprint.');
    } catch (err) {
      showToast(err.message);
    }
  });

  async function init() {
    try {
      const data = await api('/api/state');
      applyServerState(data);
      syncTimerDurationToLesson();
    } catch (err) {
      showToast(`Failed to load studio: ${err.message}`);
    }
  }

  init();
})();
