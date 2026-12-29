'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sarvamSuite = require('./sarvam-suite');

const DEFAULT_PORT = Number(process.env.PORT) || 3004;
const XP_PER_LEVEL = 150;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function calculateLevel(xp) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const xpInLevel = safeXp % XP_PER_LEVEL;
  const xpForNextLevel = XP_PER_LEVEL;
  const progressPercent = Math.round((xpInLevel / XP_PER_LEVEL) * 100);
  return {
    level,
    xp: safeXp,
    xpInLevel,
    xpForNextLevel,
    xpRemaining: XP_PER_LEVEL - xpInLevel,
    progressPercent
  };
}

function createPreloadedSkills() {
  return [
    {
      id: 'python-basics',
      title: 'Python Basics',
      category: 'Programming',
      difficulty: 'Beginner',
      goal: 'Write clean, readable Python scripts using variables, loops, and reusable functions.',
      dailyMinutes: 15,
      isCustom: false,
      accent: '#3b82f6',
      lessons: [
        {
          id: 'py-1',
          title: 'Variables, Types & F-Strings',
          durationMinutes: 5,
          summary: 'Store numbers, text, and booleans cleanly and format output with f-strings.',
          concept:
            'In Python, variables are labels bound to values—no explicit type declaration is needed. Use clear snake_case names, distinguish between int/float/str/bool, and use f-strings (f"...") to interpolate expressions directly inside readable text.',
          exampleTitle: 'Example: Tracking a Daily Sprint',
          exampleCode:
            'skill = "Python"\nminutes = 15\ncompleted = True\nprint(f"Completed {minutes}m sprint in {skill}: {completed}")',
          takeaways: [
            'Use snake_case for variable names (e.g., daily_minutes).',
            'Strings hold text ("15"), while ints (15) and floats (15.5) support math.',
            'f-strings like f"Level {level}" evaluate expressions inside curly braces.'
          ],
          drill: {
            title: '15-Minute Profile Card Builder',
            durationMinutes: 15,
            objective: 'Write a 6-line Python snippet that models your learning goal and prints a formatted summary.',
            steps: [
              'Define variables for learner_name (str), target_skill (str), daily_minutes (int), and streak_active (bool).',
              'Compute weekly_minutes by multiplying daily_minutes by 7.',
              'Print one f-string sentence combining all variables clearly.',
              'Test converting a string input like "20" into an integer using int("20").'
            ],
            prompt: 'Draft your Python variables and f-string output here, or note any edge cases you noticed:'
          },
          quiz: [
            {
              id: 'py-1-q1',
              type: 'mcq',
              prompt: 'Which variable name follows standard Python snake_case convention?',
              options: ['DailyMinutes', 'daily_minutes', 'daily-minutes', '2daysMinutes'],
              answerIndex: 1,
              explanation: 'Python PEP 8 uses lowercase words separated by underscores (snake_case) for variables.'
            },
            {
              id: 'py-1-q2',
              type: 'mcq',
              prompt: 'What is the output of: count = 3; print(f"Next: {count + 1}")?',
              options: ['Next: count + 1', 'Next: {3 + 1}', 'Next: 4', 'TypeError'],
              answerIndex: 2,
              explanation: 'Curly braces inside an f-string evaluate the Python expression count + 1, yielding 4.'
            },
            {
              id: 'py-1-q3',
              type: 'short',
              prompt: 'How do you convert the string "42" into an integer so you can add 8 to it in Python?',
              keywords: ['int(', 'int("42")', "int('42')", 'int'],
              sampleAnswer: 'Use int("42") + 8',
              explanation: 'The built-in int() function parses numeric strings like "42" into integer 42.'
            }
          ],
          socraticHints: [
            'Think about the difference between text wrapped in quotes ("15") and a bare number (15).',
            'When you put an f before quotes, Python looks inside { } and runs whatever expression is there.'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        },
        {
          id: 'py-2',
          title: 'Control Flow & Loops',
          durationMinutes: 5,
          summary: 'Make decisions with if/elif/else and repeat work cleanly with for-loops.',
          concept:
            'Indentation defines code blocks in Python. Conditionals (if/elif/else) branch logic based on boolean expressions, while for-loops iterate directly over ranges or sequences without manual index bookkeeping.',
          exampleTitle: 'Example: Practice Streak Evaluator',
          exampleCode:
            'scores = [70, 85, 92]\nfor s in scores:\n    if s >= 80:\n        print(f"{s}% -> Mastery!")\n    else:\n        print(f"{s}% -> Keep practicing")',
          takeaways: [
            'Always indent consistently (4 spaces) after colons (:).',
            'Use elif instead of nested ifs for mutually exclusive branches.',
            'for item in collection: is cleaner and safer than manual index counters.'
          ],
          drill: {
            title: '15-Minute Fizz-Filter Sprint',
            durationMinutes: 15,
            objective: 'Combine a for-loop with if/elif/else to classify numbers from 1 to 15.',
            steps: [
              'Loop over range(1, 16) — remember the stop value 16 is exclusive.',
              'Check the strictest condition first (divisible by both 3 and 5).',
              'Add elif branches for divisible by 3, divisible by 5, and else.',
              'Trace 3 values (e.g., 3, 5, 15) by hand to verify branch ordering.'
            ],
            prompt: 'Write your loop logic or trace why checking "divisible by 15" must come first:'
          },
          quiz: [
            {
              id: 'py-2-q1',
              type: 'mcq',
              prompt: 'Which numbers does range(1, 5) produce in Python?',
              options: ['1, 2, 3, 4, 5', '1, 2, 3, 4', '0, 1, 2, 3, 4', '2, 3, 4, 5'],
              answerIndex: 1,
              explanation: 'range(start, stop) includes start (1) and stops right before stop (5).'
            },
            {
              id: 'py-2-q2',
              type: 'mcq',
              prompt: 'What operator checks whether two values are equal inside an if condition?',
              options: ['=', '===', '==', ':='],
              answerIndex: 2,
              explanation: '= assigns a variable, while == tests equality in Python.'
            },
            {
              id: 'py-2-q3',
              type: 'short',
              prompt: 'Which keyword lets you add a secondary condition after an if block without nesting?',
              keywords: ['elif'],
              sampleAnswer: 'elif',
              explanation: 'Python uses elif (short for "else if") to chain conditions at the same indentation level.'
            }
          ],
          socraticHints: [
            'Remember that Python stops checking if/elif branches as soon as the first True branch matches.',
            'In range(a, b), a is included and b is the boundary where Python stops.'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        },
        {
          id: 'py-3',
          title: 'Functions & Lists',
          durationMinutes: 5,
          summary: 'Package reusable logic with def/return and transform lists cleanly.',
          concept:
            'Functions turn repeated logic into named building blocks. A function takes parameters, computes a result, and hands it back with return (not just print) so callers can compose it with lists and loops.',
          exampleTitle: 'Example: Averaging Quiz Scores',
          exampleCode:
            'def average_score(scores):\n    if not scores:\n        return 0\n    return sum(scores) / len(scores)\n\nprint(average_score([80, 90, 100]))',
          takeaways: [
            'Use return to send data back to the caller; print only displays text.',
            'Guard against empty lists before dividing by len(items).',
            'List comprehensions like [x * 2 for x in nums] build new lists concisely.'
          ],
          drill: {
            title: '15-Minute Helper Function Workshop',
            durationMinutes: 15,
            objective: 'Design two small composable functions that process a list of study sessions.',
            steps: [
              'Write def total_minutes(sessions): returning sum(sessions).',
              'Write def filter_deep_work(sessions, minimum=15): returning items >= minimum.',
              'Call both functions on [10, 15, 25, 5, 30] and verify the result.',
              'Reflect: what happens if someone passes an empty list []?'
            ],
            prompt: 'Sketch your two functions and describe how returning values makes them reusable:'
          },
          quiz: [
            {
              id: 'py-3-q1',
              type: 'mcq',
              prompt: 'What does a Python function return if it has no return statement?',
              options: ['0', 'False', 'None', 'An empty string ""'],
              answerIndex: 2,
              explanation: 'Without an explicit return statement, Python functions implicitly return None.'
            },
            {
              id: 'py-3-q2',
              type: 'mcq',
              prompt: 'Which expression adds 40 to the end of an existing list named scores?',
              options: ['scores.add(40)', 'scores.append(40)', 'scores.push(40)', 'append(scores, 40)'],
              answerIndex: 1,
              explanation: 'Python lists use .append(value) to add an element to the end in place.'
            },
            {
              id: 'py-3-q3',
              type: 'short',
              prompt: 'Why is return preferred over print inside helper functions like calculate_xp()?',
              keywords: ['reuse', 'store', 'variable', 'caller', 'pass', 'value', 'compose', 'calculate'],
              sampleAnswer: 'return passes the computed value back to the caller so it can be stored in a variable or reused in further calculations.',
              explanation: 'Returning a value lets callers store, test, and compose results; print() only writes to stdout and returns None.'
            }
          ],
          socraticHints: [
            'Ask yourself: if calculate_xp() only calls print(), what happens when you try x = calculate_xp() + 10?',
            'Think about edge cases like an empty list [] before dividing.'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        }
      ]
    },
    {
      id: 'conversational-hindi',
      title: 'Conversational Hindi',
      category: 'Languages',
      difficulty: 'Beginner',
      goal: 'Hold warm, polite everyday conversations in Hindi using natural phrasing and respect markers.',
      dailyMinutes: 15,
      isCustom: false,
      accent: '#f59e0b',
      lessons: [
        {
          id: 'hi-1',
          title: 'Warm Greetings & Introductions',
          durationMinutes: 5,
          summary: 'Greet respectfully with Namaste, introduce yourself, and ask how someone is doing.',
          concept:
            'Hindi encodes warmth and politeness directly in pronouns and verb endings. Using "aap" (आप) signals respect for adults and new acquaintances, while "Namaste" works naturally at any time of day.',
          exampleTitle: 'Example: First Meeting Dialogue',
          exampleCode:
            'नमस्ते! मेरा नाम आरव है।\nNamaste! Mera naam Aarav hai.\n(Hello! My name is Aarav.)\n\nआप कैसे हैं? — मैं ठीक हूँ, धन्यवाद!\nAap kaise hain? — Main theek hoon, dhanyavaad!\n(How are you? — I am fine, thank you!)',
          takeaways: [
            '"Namaste" (नमस्ते) is respectful and works morning through evening.',
            '"Mera naam ___ hai" introduces your name.',
            'Use "aap" (आप) with "hain" (हैं) for polite "you".'
          ],
          drill: {
            title: '15-Minute Mirror Introduction Drill',
            durationMinutes: 15,
            objective: 'Speak and write a 4-line polite self-introduction out loud 5 times.',
            steps: [
              'Say "Namaste! Mera naam [Your Name] hai." clearly with steady pacing.',
              'Add where you are from: "Main [City] se hoon."',
              'Ask the polite question: "Aap kaise hain?" (to a man/mixed) or "Aap kaisi hain?" (to a woman).',
              'Reply naturally: "Main bilkul theek hoon, shukriya / dhanyavaad."'
            ],
            prompt: 'Write your 4-line Hindi introduction in Romanized Hindi or Devanagari:'
          },
          quiz: [
            {
              id: 'hi-1-q1',
              type: 'mcq',
              prompt: 'Which pronoun is the polite/respectful form of "you" in Hindi?',
              options: ['Tu (तू)', 'Tum (तुम)', 'Aap (आप)', 'Main (मैं)'],
              answerIndex: 2,
              explanation: '"Aap" (आप) is the standard respectful form of "you" used with strangers, elders, and professionals.'
            },
            {
              id: 'hi-1-q2',
              type: 'mcq',
              prompt: 'What does "Mera naam Priya hai" mean?',
              options: ['Where is Priya?', 'My name is Priya', 'Nice to meet Priya', 'Priya is fine'],
              answerIndex: 1,
              explanation: 'Mera = my, naam = name, hai = is.'
            },
            {
              id: 'hi-1-q3',
              type: 'short',
              prompt: 'How do you say "I am fine, thank you" in conversational Hindi (transliteration is great)?',
              keywords: ['theek', 'thik', 'dhanyavaad', 'shukriya', 'main'],
              sampleAnswer: 'Main theek hoon, dhanyavaad (or shukriya).',
              explanation: '"Main theek hoon" means "I am fine", followed by "dhanyavaad" or "shukriya" for thank you.'
            }
          ],
          socraticHints: [
            'Notice how Hindi sentences typically place the verb ("hai" / "hoon") at the very end.',
            'Pair "aap" with "hain" to keep the tone respectful.'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        },
        {
          id: 'hi-2',
          title: 'Everyday Market & Cafe Phrases',
          durationMinutes: 5,
          summary: 'Order tea or food, ask prices, and say please politely in shops.',
          concept:
            'In everyday markets and cafes, short polite frames carry you far. Adding "kripaya" (please) or "-ji" (respect suffix, like "bhaiya-ji") keeps requests friendly, while "Kitne ka hai?" lets you ask the price of any item.',
          exampleTitle: 'Example: Ordering Chai & Asking Price',
          exampleCode:
            'एक कप चाय दीजिए।\nEk cup chai dijiye.\n(Please give me one cup of tea.)\n\nयह कितने का है?\nYeh kitne ka hai?\n(How much is this?)',
          takeaways: [
            '"Dijiye" (दीजिए) is a polite way to say "please give me".',
            '"Yeh kitne ka hai?" asks "How much does this cost?"',
            '"Mujhe ___ chahiye" means "I want / need ___."'
          ],
          drill: {
            title: '15-Minute Cafe Roleplay Sprint',
            durationMinutes: 15,
            objective: 'Practice ordering two items, asking the price, and thanking the vendor.',
            steps: [
              'Greet the vendor: "Namaste!"',
              'Request an item politely: "Ek glass paani dijiye" (water) or "Ek chai dijiye".',
              'Ask the total: "Kitne paise hue?" or "Yeh kitne ka hai?"',
              'Close warmly: "Bahut achha, dhanyavaad!" (Very good, thank you!).'
            ],
            prompt: 'Write a 4-turn mini cafe conversation using dijiye and kitne ka hai:'
          },
          quiz: [
            {
              id: 'hi-2-q1',
              type: 'mcq',
              prompt: 'Which phrase politely asks "How much is this?"',
              options: ['Yeh kahan hai?', 'Yeh kitne ka hai?', 'Yeh kya hai?', 'Aap kaun hain?'],
              answerIndex: 1,
              explanation: '"Kitne ka" asks the price ("how much"), while "kahan" means where and "kya" means what.'
            },
            {
              id: 'hi-2-q2',
              type: 'mcq',
              prompt: 'What does adding "dijiye" (दीजिए) at the end of a request express?',
              options: ['Urgency', 'Refusal', 'Polite request ("please give")', 'Past tense'],
              answerIndex: 2,
              explanation: '"Dijiye" is the polite imperative of "dena" (to give), making requests courteous.'
            },
            {
              id: 'hi-2-q3',
              type: 'short',
              prompt: 'Complete the sentence for "I need water": "Mujhe paani ___."',
              keywords: ['chahiye', 'chaahiye', 'dijiye'],
              sampleAnswer: 'Mujhe paani chahiye (or dijiye).',
              explanation: '"Mujhe [item] chahiye" means "I want/need [item]", and "dijiye" asks politely for it.'
            }
          ],
          socraticHints: [
            'Listen to the question word: "kitne" relates to quantity/price, whereas "kahan" relates to place.',
            'Try combining a number + item + "dijiye" for instant polite orders.'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        },
        {
          id: 'hi-3',
          title: 'Directions & Politeness Essentials',
          durationMinutes: 5,
          summary: 'Ask where places are, understand left/right/straight, and apologize smoothly.',
          concept:
            'Navigating a city becomes effortless with three directional anchors: seedha (straight), baayein (left), and daayein (right). Prefixing a question with "Maaf kijiye" (Excuse me / Sorry) opens conversations gracefully.',
          exampleTitle: 'Example: Asking for the Metro Station',
          exampleCode:
            'माफ़ कीजिए, मेट्रो स्टेशन कहाँ है?\nMaaf kijiye, metro station kahan hai?\n(Excuse me, where is the metro station?)\n\nसीधे जाइए, फिर दाएँ मुड़िए।\nSeedhe jaaiye, phir daayein mudiye.\n(Go straight, then turn right.)',
          takeaways: [
            '"Maaf kijiye" works as both "Excuse me" and "I am sorry."',
            '"___ kahan hai?" asks "Where is ___?"',
            'Key directions: seedhe (straight), baayein (left), daayein (right).'
          ],
          drill: {
            title: '15-Minute Neighborhood Navigator',
            durationMinutes: 15,
            objective: 'Give and ask for 3 real-world directions using polite Hindi imperatives.',
            steps: [
              'Start with "Maaf kijiye..." to politely get someone’s attention.',
              'Ask where 3 places are using "[Place] kahan hai?" (e.g., bus stop, pharmacy, cafe).',
              'Practice responding with "Seedhe jaaiye" (go straight) and "baayein/daayein mudiye" (turn left/right).',
              'End with "Madad ke liye dhanyavaad" (Thank you for the help).'
            ],
            prompt: 'Write directions from your front door to a nearby landmark in simple Hindi phrases:'
          },
          quiz: [
            {
              id: 'hi-3-q1',
              type: 'mcq',
              prompt: 'How do you politely say "Excuse me" before asking a stranger a question?',
              options: ['Shukriya', 'Maaf kijiye', 'Seedhe jaaiye', 'Koi baat nahi'],
              answerIndex: 1,
              explanation: '"Maaf kijiye" is the polite way to say "Excuse me" or "Sorry."'
            },
            {
              id: 'hi-3-q2',
              type: 'mcq',
              prompt: 'What does "Metro station kahan hai?" ask?',
              options: ['When does the metro leave?', 'Where is the metro station?', 'Is the metro open?', 'How far is the station?'],
              answerIndex: 1,
              explanation: '"Kahan" (कहाँ) means "where".'
            },
            {
              id: 'hi-3-q3',
              type: 'short',
              prompt: 'Which Hindi word means "straight" when giving directions ("___ jaaiye")?',
              keywords: ['seedhe', 'sidhe', 'seedha', 'sidha'],
              sampleAnswer: 'Seedhe (seedhe jaaiye = go straight).',
              explanation: '"Seedhe jaaiye" tells someone to go straight ahead.'
            }
          ],
          socraticHints: [
            'Compare "kahan" (where) with "kitne" (how much) from Lesson 2.',
            'Notice the "-iye" ending on kijiye, jaaiye, mudiye—it signals polite requests!'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        }
      ]
    },
    {
      id: 'ui-design',
      title: 'UI Design',
      category: 'Design',
      difficulty: 'Beginner',
      goal: 'Design clean, readable interfaces using visual hierarchy, spacing rhythm, and accessible contrast.',
      dailyMinutes: 15,
      isCustom: false,
      accent: '#10b981',
      lessons: [
        {
          id: 'ui-1',
          title: 'Visual Hierarchy & Typography',
          durationMinutes: 5,
          summary: 'Guide the user’s eye first to what matters using size, weight, and line length.',
          concept:
            'Users scan interfaces before reading. Strong hierarchy ensures the eye lands on the primary headline or action in under a second. Combine clear scale jumps (e.g., 28px heading vs 15px body), restrained font weights, and comfortable 50–75 character line lengths.',
          exampleTitle: 'Example: Typographic Scale Tokens',
          exampleCode:
            '--text-hero: clamp(1.75rem, 3vw, 2.25rem);\n--text-body: 0.95rem;   /* ~15px, line-height: 1.55 */\n--text-meta: 0.78rem;   /* muted caption */\nmax-width: 65ch;        /* optimal reading measure */',
          takeaways: [
            'Create clear contrast between heading, body, and metadata sizes.',
            'Keep body text line-height around 1.5 for effortless scanning.',
            'Limit each screen to one dominant focal point.'
          ],
          drill: {
            title: '15-Minute Hierarchy Audit',
            durationMinutes: 15,
            objective: 'Critique a cluttered card and rewrite its typographic hierarchy in 3 levels.',
            steps: [
              'Pick any app screen or dashboard card you use daily.',
              'Identify Level 1 (primary title/metric), Level 2 (supporting body), and Level 3 (metadata/timestamps).',
              'Check if Level 1 and Level 2 look too similar—increase size/weight separation if needed.',
              'Note one element you would demote or remove to reduce visual noise.'
            ],
            prompt: 'Describe the 3 hierarchy levels of your chosen screen and one improvement you made:'
          },
          quiz: [
            {
              id: 'ui-1-q1',
              type: 'mcq',
              prompt: 'Why is setting max-width around 60ch–70ch helpful for body paragraphs?',
              options: [
                'It forces smaller font sizes',
                'It keeps lines short enough for comfortable eye tracking',
                'It removes the need for headings',
                'It disables responsive wrapping'
              ],
              answerIndex: 1,
              explanation: 'A 50–75 character line measure prevents eye fatigue when jumping from line to line.'
            },
            {
              id: 'ui-1-q2',
              type: 'mcq',
              prompt: 'If every card title, subtitle, and badge uses bold 16px text, what suffers most?',
              options: ['Page load speed', 'Visual hierarchy and scannability', 'Server memory', 'Border radius'],
              answerIndex: 1,
              explanation: 'When everything is emphasized equally, nothing stands out—hierarchy disappears.'
            },
            {
              id: 'ui-1-q3',
              type: 'short',
              prompt: 'Name two visual properties (besides font size) you can adjust to separate a heading from secondary metadata.',
              keywords: ['weight', 'color', 'opacity', 'contrast', 'spacing', 'margin', 'uppercase', 'tracking'],
              sampleAnswer: 'Font weight (e.g., 700 vs 400) and text color/contrast (muted gray for metadata).',
              explanation: 'Combining weight, color/contrast, and spacing builds hierarchy without huge size jumps.'
            }
          ],
          socraticHints: [
            'Squint at a screen—if you cannot immediately tell what the main action or headline is, hierarchy is weak.',
            'Think about size, weight, color, and whitespace working together.'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        },
        {
          id: 'ui-2',
          title: 'Spacing Grids & Rhythm',
          durationMinutes: 5,
          summary: 'Use an 8px spacing scale and proximity rules so layouts feel intentional.',
          concept:
            'Whitespace is an active structural tool, not empty waste. Using an 8px (or 4px) spacing scale (4, 8, 12, 16, 24, 32, 48px) eliminates arbitrary pixel guessing, while Gestalt proximity groups related items closer together than unrelated sections.',
          exampleTitle: 'Example: 8px Rhythm System',
          exampleCode:
            '.card { padding: 24px; gap: 16px; }\n.field-group { display: grid; gap: 8px; } /* tight inner coupling */\n.section-stack { display: grid; gap: 32px; } /* clear outer separation */',
          takeaways: [
            'Inner spacing (label to input: 8px) must be smaller than outer spacing (between groups: 24px).',
            'Stick to a constrained spacing scale (4/8/16/24/32/48px).',
            'Consistent padding inside cards creates calm alignment lines.'
          ],
          drill: {
            title: '15-Minute Form Spacing Refactor',
            durationMinutes: 15,
            objective: 'Assign explicit spacing tokens to a 3-field signup form.',
            steps: [
              'Choose spacing between a label and its input (e.g., 6px or 8px).',
              'Choose spacing between separate form fields (e.g., 16px or 20px).',
              'Choose card padding around the form (e.g., 24px or 32px) and gap before the submit button.',
              'Verify that inner gaps are always strictly smaller than outer gaps.'
            ],
            prompt: 'List your chosen spacing values (label-input, field-field, card-padding) and why:'
          },
          quiz: [
            {
              id: 'ui-2-q1',
              type: 'mcq',
              prompt: 'According to the Gestalt principle of proximity, how should a label and its input be spaced?',
              options: [
                'Further apart than two separate form fields',
                'Closer together than two separate form fields',
                'Equally spaced everywhere on the page',
                'Overlapping each other'
              ],
              answerIndex: 1,
              explanation: 'Related elements belong visually closer together so users instantly pair labels with inputs.'
            },
            {
              id: 'ui-2-q2',
              type: 'mcq',
              prompt: 'Why do design systems adopt a fixed scale like 4, 8, 16, 24, 32px?',
              options: [
                'Browsers reject odd numbers',
                'It enforces visual consistency and speeds up layout decisions',
                'It doubles image resolution',
                'It replaces CSS Grid'
              ],
              answerIndex: 1,
              explanation: 'A constrained scale avoids random 13px/19px gaps and gives interfaces a cohesive rhythm.'
            },
            {
              id: 'ui-2-q3',
              type: 'short',
              prompt: 'If a card uses 16px gap between sections inside it, should its outer padding typically be smaller or larger (or equal) than 16px?',
              keywords: ['larger', 'greater', 'bigger', 'more', 'equal', '24', '20', '32'],
              sampleAnswer: 'Larger (or at least equal, e.g., 24px padding) so content feels framed rather than cramped.',
              explanation: 'Container padding that is equal to or larger than internal element gaps keeps content comfortably framed.'
            }
          ],
          socraticHints: [
            'Compare the gap inside a component vs. the gap separating two distinct components.',
            'Why does a 24px outer padding around 12px inner gaps look calmer than the reverse?'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        },
        {
          id: 'ui-3',
          title: 'Contrast & Accessible Color',
          durationMinutes: 5,
          summary: 'Choose purposeful brand accents and guarantee legible WCAG contrast ratios.',
          concept:
            'Color should communicate state and action, not decorate randomly. Start with clean neutrals for 90% of the UI, reserve one primary accent for key actions, and ensure normal text meets at least a 4.5:1 WCAG AA contrast ratio against its background.',
          exampleTitle: 'Example: Accessible Semantic Palette',
          exampleCode:
            '--bg-surface: #ffffff;\n--text-primary: #0f172a;   /* ~17:1 contrast on white */\n--text-muted: #475569;     /* ~7.5:1 contrast on white */\n--accent-primary: #2563eb; /* paired with #ffffff text: ~5.1:1 */',
          takeaways: [
            'Target >= 4.5:1 contrast for normal body text (WCAG AA).',
            'Never rely on color alone for errors or success—pair with icons or clear text.',
            'Use 60% neutral surface, 30% secondary structure, 10% accent.'
          ],
          drill: {
            title: '15-Minute Color & Contrast Check',
            durationMinutes: 15,
            objective: 'Audit your primary button, body text, and error state for contrast and non-color cues.',
            steps: [
              'Pick a background color and body text color (avoid light gray on white).',
              'Pair your primary CTA button background with a text color that stays sharp and readable.',
              'Design an error state that combines red tint + clear message + warning icon.',
              'Check whether muted captions remain readable in bright daylight.'
            ],
            prompt: 'Write your palette choices (surface, text, accent) and how your error state stays accessible:'
          },
          quiz: [
            {
              id: 'ui-3-q1',
              type: 'mcq',
              prompt: 'What is the minimum WCAG 2.1 AA contrast ratio for normal-sized body text?',
              options: ['2.0:1', '3.0:1', '4.5:1', '10.0:1'],
              answerIndex: 2,
              explanation: 'WCAG AA requires at least 4.5:1 contrast for normal text (and 3:1 for large text/UI components).'
            },
            {
              id: 'ui-3-q2',
              type: 'mcq',
              prompt: 'Why should an error state never rely ONLY on turning an input border red?',
              options: [
                'Red borders are invalid in CSS',
                'Color-blind or screen-reader users need text/icon cues too',
                'Red uses more battery',
                'Borders do not render on mobile'
              ],
              answerIndex: 1,
              explanation: 'Pairing color with an explicit error message and icon ensures accessibility for color-vision deficiency and assistive tech.'
            },
            {
              id: 'ui-3-q3',
              type: 'short',
              prompt: 'In the 60-30-10 color rule, roughly what percentage of a UI should be reserved for the bold primary accent color?',
              keywords: ['10', '10%', 'ten'],
              sampleAnswer: 'About 10% — reserving the accent for primary actions and key highlights makes them stand out.',
              explanation: 'Keeping the bold accent around 10% keeps the interface calm and makes primary buttons unmistakable.'
            }
          ],
          socraticHints: [
            'Think about a user with red-green color blindness looking at a form field.',
            'If 80% of the screen uses bright accent colors, what happens to your primary CTA button?'
          ],
          bestScore: 0,
          attempts: 0,
          completed: false
        }
      ]
    }
  ];
}

function createInitialStore() {
  return {
    profile: {
      name: 'Learner',
      xp: 0,
      streak: 1,
      totalDrillsCompleted: 0,
      totalQuizzesPassed: 0,
      lastActiveDate: new Date().toISOString().slice(0, 10)
    },
    skills: createPreloadedSkills(),
    recentDrills: [],
    tutorHistory: []
  };
}

function buildCustomSkill({ title, category, difficulty, goal, dailyMinutes }) {
  const cleanTitle = String(title || '').trim();
  const cleanCategory = String(category || 'General').trim() || 'General';
  const cleanDifficulty = String(difficulty || 'Beginner').trim() || 'Beginner';
  const cleanGoal =
    String(goal || '').trim() ||
    `Build practical fluency in ${cleanTitle} through focused daily micro-lessons and 15-minute drills.`;
  const minutes = Math.min(60, Math.max(5, Number(dailyMinutes) || 15));

  const slug = cleanTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 28);
  const suffix = crypto.randomBytes(3).toString('hex');
  const id = `${slug || 'custom-skill'}-${suffix}`;

  const palette = ['#8b5cf6', '#ec4899', '#06b6d4', '#f97316', '#14b8a6'];
  const accent = palette[crypto.randomBytes(1)[0] % palette.length];
  const topicWords = cleanTitle
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  return {
    id,
    title: cleanTitle,
    category: cleanCategory,
    difficulty: cleanDifficulty,
    goal: cleanGoal,
    dailyMinutes: minutes,
    isCustom: true,
    accent,
    lessons: [
      {
        id: `${id}-1`,
        title: `${cleanTitle}: Core Mental Models`,
        durationMinutes: 5,
        summary: `Master the foundational vocabulary and core principles behind ${cleanTitle}.`,
        concept: `Every strong ${cleanDifficulty.toLowerCase()} foundation in ${cleanTitle} starts by separating core mental models from surface details. Focus on why the fundamental building blocks work before memorizing advanced variations. Goal anchor: ${cleanGoal}`,
        exampleTitle: `Example: ${cleanTitle} Foundation Checklist`,
        exampleCode: `1. Core Unit: Identify the smallest repeatable piece of ${cleanTitle}\n2. Feedback Loop: Spot one common beginner mistake early\n3. Daily Target: ${minutes} minutes of deliberate practice`,
        takeaways: [
          `Define the 3 core building blocks of ${cleanTitle} in plain words.`,
          'Focus on accuracy first, then speed.',
          'Tie every practice session back to a concrete output.'
        ],
        drill: {
          title: `${minutes}-Minute Foundation Sprint`,
          durationMinutes: minutes,
          objective: `Produce one tiny working artifact or summary demonstrating ${cleanTitle} fundamentals.`,
          steps: [
            `Write down 3 key terms in ${cleanTitle} and explain each in one sentence.`,
            `Create a minimal example or mini-exercise for "${cleanTitle}".`,
            'Identify one spot where you felt uncertain and ask the Socratic tutor about it.',
            'Summarize what clicked today in two lines.'
          ],
          prompt: `Capture your ${cleanTitle} mental model or mini-exercise notes here:`
        },
        quiz: [
          {
            id: `${id}-1-q1`,
            type: 'mcq',
            prompt: `When starting ${cleanTitle} at the ${cleanDifficulty} level, what drives the fastest early retention?`,
            options: [
              'Passively reading without practicing',
              'Combining a small concept with an immediate hands-on drill',
              'Memorizing every edge case on day one',
              'Skipping feedback checks'
            ],
            answerIndex: 1,
            explanation: 'Active recall paired with short deliberate practice builds durable mental models.'
          },
          {
            id: `${id}-1-q2`,
            type: 'mcq',
            prompt: `Why is defining a clear micro-output for your ${minutes}-minute ${cleanTitle} drill important?`,
            options: [
              'It makes progress observable and reveals gaps immediately',
              'It eliminates the need for review',
              'It doubles the time required',
              'It prevents asking questions'
            ],
            answerIndex: 0,
            explanation: 'Concrete outputs turn vague study time into measurable skill reps.'
          },
          {
            id: `${id}-1-q3`,
            type: 'short',
            prompt: `In one sentence, state the concrete outcome you are practicing toward in ${cleanTitle}.`,
            keywords: [...topicWords, 'practice', 'learn', 'build', 'goal', 'skill', 'master', 'improve', 'understand'],
            sampleAnswer: `I am practicing ${cleanTitle} to achieve: ${cleanGoal}`,
            explanation: 'Articulating your target outcome anchors every daily sprint.'
          }
        ],
        socraticHints: [
          `Try explaining the main idea of ${cleanTitle} as if teaching a curious friend in 30 seconds.`,
          'Notice which part feels fuzzy—that edge is your highest-leverage practice target.'
        ],
        bestScore: 0,
        attempts: 0,
        completed: false
      },
      {
        id: `${id}-2`,
        title: `${cleanTitle}: Guided Pattern Reps`,
        durationMinutes: 5,
        summary: `Apply ${cleanTitle} patterns to realistic scenarios and spot common pitfalls.`,
        concept: `Once basic vocabulary is clear, deliberate pattern repetition bridges theory and execution. In ${cleanTitle}, intermediate fluency grows fastest when you vary one constraint at a time and test your assumptions against real feedback.`,
        exampleTitle: `Example: Constraint-Based Drill for ${cleanTitle}`,
        exampleCode: `Step A -> Attempt a ${cleanTitle} task from memory (no notes)\nStep B -> Compare against reference & note 1 gap\nStep C -> Repeat once immediately with the fix`,
        takeaways: [
          'Practice from memory first before checking references.',
          'Isolate one sub-skill per drill instead of everything at once.',
          'Log mistakes—they are your fastest diagnostic signal.'
        ],
        drill: {
          title: `${minutes}-Minute Pattern Variation Drill`,
          durationMinutes: minutes,
          objective: `Complete 2 short variations of a core ${cleanTitle} exercise without looking at notes first.`,
          steps: [
            `Attempt Variation 1 in ${cleanTitle} purely from recall.`,
            'Check where you paused or guessed.',
            'Adjust one constraint (audience, speed, complexity) for Variation 2.',
            'Record the single biggest improvement between Attempt 1 and Attempt 2.'
          ],
          prompt: `Record your Attempt 1 vs. Attempt 2 observations for ${cleanTitle}:`
        },
        quiz: [
          {
            id: `${id}-2-q1`,
            type: 'mcq',
            prompt: 'Why should you attempt a drill from memory BEFORE checking notes?',
            options: [
              'To save paper',
              'Retrieval effort strengthens memory and exposes exact blind spots',
              'Because notes are always wrong',
              'To avoid finishing the drill'
            ],
            answerIndex: 1,
            explanation: 'Retrieval practice reveals what you truly know vs. what merely looks familiar.'
          },
          {
            id: `${id}-2-q2`,
            type: 'mcq',
            prompt: 'What is the smartest way to increase difficulty in a daily drill?',
            options: [
              'Change everything at once',
              'Vary one constraint intentionally at a time',
              'Skip fundamentals completely',
              'Study for 4 hours once a month'
            ],
            answerIndex: 1,
            explanation: 'Changing one variable at a time keeps cognitive load targeted and feedback clear.'
          },
          {
            id: `${id}-2-q3`,
            type: 'short',
            prompt: `Name one common mistake or friction point someone faces when practicing ${cleanTitle}.`,
            keywords: [...topicWords, 'mistake', 'rush', 'forget', 'skip', 'practice', 'error', 'confuse', 'gap', 'time'],
            sampleAnswer: `Rushing past core ${cleanTitle} fundamentals without testing understanding.`,
            explanation: 'Naming likely failure modes ahead of time helps you catch them mid-drill.'
          }
        ],
        socraticHints: [
          'What changed when you tried doing it without looking at your notes?',
          'Which single constraint made the exercise meaningfully harder?'
        ],
        bestScore: 0,
        attempts: 0,
        completed: false
      },
      {
        id: `${id}-3`,
        title: `${cleanTitle}: Real-World Synthesis`,
        durationMinutes: 5,
        summary: `Combine your ${cleanTitle} skills in a capstone micro-challenge and self-review.`,
        concept: `True skill transfer happens when you synthesize multiple pieces under realistic conditions. For ${cleanTitle}, a compact capstone challenge—plus a structured self-review—locks in confidence and prepares your next sprint level.`,
        exampleTitle: `Example: Capstone Rubric for ${cleanTitle}`,
        exampleCode: `Clarity: Does the output fulfill "${cleanGoal}"?\nConsistency: Did you apply core principles cleanly?\nNext Step: What is your Level 2 stretch target?`,
        takeaways: [
          'Combine multiple techniques into one coherent mini-project.',
          'Review your work against an explicit 3-point rubric.',
          'Choose one next milestone to keep momentum alive.'
        ],
        drill: {
          title: `${minutes}-Minute Mini-Capstone`,
          durationMinutes: minutes,
          objective: `Assemble a complete mini-deliverable for ${cleanTitle} and grade it against your goal.`,
          steps: [
            `Outline a 5-minute mini-challenge aligned with: ${cleanGoal}`,
            'Execute the challenge end-to-end without switching tabs.',
            'Score your result on Clarity, Technique, and Confidence.',
            'Write your next 3-day focus area.'
          ],
          prompt: `Paste or summarize your ${cleanTitle} mini-capstone and self-review:`
        },
        quiz: [
          {
            id: `${id}-3-q1`,
            type: 'mcq',
            prompt: 'What makes a capstone mini-challenge effective at the end of a sprint?',
            options: [
              'It forces you to combine earlier concepts in a realistic context',
              'It avoids using anything from Lessons 1 and 2',
              'It requires no evaluation',
              'It takes at least 10 hours'
            ],
            answerIndex: 0,
            explanation: 'Synthesis tasks test transfer—using multiple building blocks together.'
          },
          {
            id: `${id}-3-q2`,
            type: 'mcq',
            prompt: 'What should happen right after finishing a mini-capstone?',
            options: [
              'Delete your notes immediately',
              'Review against a rubric and pick the next stretch target',
              'Never revisit the skill',
              'Ignore weak areas'
            ],
            answerIndex: 1,
            explanation: 'Structured reflection turns one finished project into a repeatable growth loop.'
          },
          {
            id: `${id}-3-q3`,
            type: 'short',
            prompt: `After completing this ${cleanTitle} sprint, what is one next step you will practice next?`,
            keywords: [...topicWords, 'next', 'build', 'practice', 'project', 'apply', 'review', 'improve', 'daily'],
            sampleAnswer: `Apply ${cleanTitle} to a daily real-world project and review weak spots.`,
            explanation: 'Defining your immediate next action sustains momentum beyond the first sprint.'
          }
        ],
        socraticHints: [
          'Look back at Lesson 1 and Lesson 2—how do both show up inside your mini-capstone?',
          'If you repeated this capstone tomorrow, what one thing would you refine?'
        ],
        bestScore: 0,
        attempts: 0,
        completed: false
      }
    ]
  };
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function evaluateQuizAnswers(lesson, submittedAnswers) {
  const answersMap = Array.isArray(submittedAnswers)
    ? Object.fromEntries(lesson.quiz.map((q, idx) => [q.id, submittedAnswers[idx]]))
    : submittedAnswers && typeof submittedAnswers === 'object'
      ? submittedAnswers
      : {};

  let correctCount = 0;
  const results = lesson.quiz.map((question) => {
    const rawAnswer = answersMap[question.id];
    let isCorrect = false;
    let userDisplay = '';

    if (question.type === 'mcq') {
      const chosenIndex = rawAnswer === '' || rawAnswer === null || rawAnswer === undefined ? -1 : Number(rawAnswer);
      isCorrect = Number.isInteger(chosenIndex) && chosenIndex === question.answerIndex;
      userDisplay =
        Number.isInteger(chosenIndex) && question.options[chosenIndex] !== undefined
          ? question.options[chosenIndex]
          : 'No option selected';
    } else {
      const text = String(rawAnswer || '').trim();
      const lower = text.toLowerCase();
      const normalized = normalizeText(text);
      const keywords = Array.isArray(question.keywords) ? question.keywords : [];
      isCorrect =
        text.length >= 2 &&
        keywords.some((kw) => {
          const kwLower = String(kw).toLowerCase();
          return lower.includes(kwLower) || normalized.includes(normalizeText(kwLower));
        });
      userDisplay = text || '(blank)';
    }

    if (isCorrect) correctCount += 1;

    return {
      questionId: question.id,
      type: question.type,
      prompt: question.prompt,
      userAnswer: userDisplay,
      isCorrect,
      correctAnswer:
        question.type === 'mcq' ? question.options[question.answerIndex] : question.sampleAnswer,
      explanation: question.explanation
    };
  });

  const totalQuestions = lesson.quiz.length;
  const scorePercent = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const passed = scorePercent >= 60;

  return {
    totalQuestions,
    correctCount,
    scorePercent,
    passed,
    results
  };
}

function computeSkillMastery(skill) {
  if (!skill || !Array.isArray(skill.lessons) || skill.lessons.length === 0) return 0;
  const total = skill.lessons.reduce((sum, l) => sum + (Number(l.bestScore) || 0), 0);
  return Math.round(total / skill.lessons.length);
}

function enrichSkill(skill) {
  const completedLessons = skill.lessons.filter((l) => l.completed).length;
  return {
    ...skill,
    masteryPercent: computeSkillMastery(skill),
    completedLessons,
    totalLessons: skill.lessons.length
  };
}

function buildFallbackSocraticResponse({ skill, lesson, question, attempt }) {
  const cleanQ = String(question || '').trim();
  const cleanAttempt = String(attempt || '').trim();
  const qLower = cleanQ.toLowerCase();

  const hintPool = lesson.socraticHints || [];
  const chosenHint =
    hintPool[cleanQ.length % Math.max(1, hintPool.length)] ||
    `Anchor on the core rule of "${lesson.title}": ${lesson.takeaways[0] || lesson.summary}`;

  let reflection = '';
  if (cleanAttempt) {
    reflection = `I like that you started with: "${cleanAttempt.slice(0, 120)}${cleanAttempt.length > 120 ? '…' : ''}". Let's pressure-test one piece of it together.`;
  } else if (qLower.includes('hint') || qLower.includes('stuck') || qLower.includes('help')) {
    reflection = `Good instinct to ask for a nudge on "${lesson.title}" rather than skipping ahead.`;
  } else if (qLower.includes('why') || qLower.includes('matter')) {
    reflection = `Great "why" question—understanding the purpose behind ${lesson.title} makes ${skill.title} stick much faster.`;
  } else {
    reflection = `Nice question about "${lesson.title}" inside ${skill.title}.`;
  }

  const takeaway = lesson.takeaways && lesson.takeaways[0] ? lesson.takeaways[0] : lesson.summary;
  const followUp =
    lesson.drill && lesson.drill.steps && lesson.drill.steps[0]
      ? `Before I give away more: based on "${takeaway}", what would your next step be if you tried "${lesson.drill.steps[0]}" right now?`
      : `How would you test that idea on a tiny 1-line example right now?`;

  return {
    provider: 'built-in-socratic',
    reply: `${reflection}\n\nConcept Clue: ${chosenHint}\n\nMicro-Example:\n${lesson.exampleCode}\n\nYour Turn: ${followUp}`,
    takeawayAnchor: takeaway
  };
}

async function generateSarvamSocraticResponse({ apiKey, skill, lesson, question, attempt }) {
  const systemPrompt = [
    'You are SkillSprint, a concise, encouraging Socratic tutor.',
    'Guide the learner using hints, mental models, and ONE clear follow-up question.',
    'Never just dump final quiz answers verbatim; help them reason to the answer.',
    `Current Skill: ${skill.title} (${skill.difficulty})`,
    `Current Lesson: ${lesson.title} — ${lesson.summary}`,
    `Key Concept: ${lesson.concept}`,
    `Takeaways: ${(lesson.takeaways || []).join(' | ')}`
  ].join('\n');

  const userContent = attempt
    ? `Learner question: ${question}\nLearner's current attempt/thinking: ${attempt}`
    : `Learner question: ${question}`;

  const response = await fetch('https://api.sarvam.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'api-subscription-key': apiKey,
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'sarvam-105b-conversations',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent }
      ],
      temperature: 0.4,
      max_tokens: 400
    }),
    signal: AbortSignal.timeout(8000)
  });

  if (!response.ok) {
    throw new Error(`Sarvam API status ${response.status}`);
  }

  const data = await response.json();
  const content =
    data &&
      data.choices &&
      data.choices[0] &&
      data.choices[0].message &&
      data.choices[0].message.content
      ? String(data.choices[0].message.content).trim()
      : '';

  if (!content) {
    throw new Error('Empty Sarvam API completion');
  }

  return {
    provider: 'sarvam-ai',
    reply: content,
    takeawayAnchor: (lesson.takeaways && lesson.takeaways[0]) || lesson.summary
  };
}

async function assessAttemptWithPrism({ apiKey, skill, lesson, attempt }) {
  if (!apiKey || !String(attempt || '').trim()) return null;
  try {
    const res = await sarvamSuite.decide({
      apiKey,
      state: `Skill: ${skill.title}, Lesson: ${lesson.title} (${lesson.concept}). Learner attempt: ${String(attempt).slice(0, 600)}`,
      questions: {
        conceptual_mastery: {
          type: 'noul',
          instructions: 'Does this explanation demonstrate accurate understanding of the core concept?'
        },
        next_step: {
          type: 'choice',
          instructions: 'Recommended next pedagogical move',
          criteria: {
            'Advance Lesson': 'Ready for next concept',
            'Applied Drill': 'Needs hands-on coding/speaking drill',
            'Socratic Hint': 'Gently correct a misconception'
          }
        },
        depth_score: {
          type: 'score',
          instructions: 'Rate explanation depth 1 to 5',
          criteria: ['1 - Guess', '2 - Partial', '3 - Solid', '4 - Strong', '5 - Teach-level']
        }
      },
      timeoutMs: 8000
    });
    const ans = res?.answers;
    if (!ans || !ans.next_step) return null;
    return {
      provider: 'sarvam-prism',
      conceptualMastery: (ans.conceptual_mastery?.noul ?? 0.6) >= 0.5,
      nextStep: ans.next_step.choice,
      depthScore: Number(ans.depth_score?.score || 3)
    };
  } catch {
    return null;
  }
}

async function buildCustomSkillWithAI({ apiKey, title, category, difficulty, goal, dailyMinutes }) {
  const baseSkill = buildCustomSkill({ title, category, difficulty, goal, dailyMinutes });
  if (!apiKey) {
    return { ...baseSkill, curriculumProvider: 'built-in' };
  }
  try {
    const chat = await sarvamSuite.chatCompletion({
      apiKey,
      model: 'sarvam-105b-conversations',
      temperature: 0.35,
      maxTokens: 2200,
      timeoutMs: 14000,
      messages: [
        {
          role: 'system',
          content:
            'You are SkillSprint Curriculum Architect. Generate a tailored 3-lesson micro-learning sprint as strict JSON: {"goal":"string","lessons":[{"title":"string","summary":"string","concept":"2-3 clear sentences","exampleTitle":"string","exampleCode":"practical snippet or dialogue","takeaways":["t1","t2","t3"],"drillObjective":"string","drillSteps":["s1","s2","s3"],"socraticHints":["h1","h2"]}]}. Return JSON only.'
        },
        {
          role: 'user',
          content: `Skill: ${title}\nCategory: ${category || 'General'}\nDifficulty: ${difficulty || 'Beginner'}\nDaily minutes: ${dailyMinutes || 15}\nGoal: ${goal || `Learn practical ${title}`}`
        }
      ]
    });
    const parsed = sarvamSuite.parseJsonFromLLM(chat.content);
    if (!parsed || !Array.isArray(parsed.lessons) || parsed.lessons.length === 0) {
      return { ...baseSkill, curriculumProvider: 'built-in' };
    }
    const mergedLessons = baseSkill.lessons.map((fallbackLesson, idx) => {
      const aiL = parsed.lessons[idx];
      if (!aiL) return fallbackLesson;
      return {
        ...fallbackLesson,
        title: String(aiL.title || fallbackLesson.title).trim(),
        summary: String(aiL.summary || fallbackLesson.summary).trim(),
        concept: String(aiL.concept || fallbackLesson.concept).trim(),
        exampleTitle: String(aiL.exampleTitle || fallbackLesson.exampleTitle).trim(),
        exampleCode: String(aiL.exampleCode || fallbackLesson.exampleCode).trim(),
        takeaways:
          Array.isArray(aiL.takeaways) && aiL.takeaways.length > 0
            ? aiL.takeaways.map((t) => String(t).trim()).slice(0, 4)
            : fallbackLesson.takeaways,
        drill: {
          ...fallbackLesson.drill,
          objective: String(aiL.drillObjective || fallbackLesson.drill.objective).trim(),
          steps:
            Array.isArray(aiL.drillSteps) && aiL.drillSteps.length > 0
              ? aiL.drillSteps.map((s) => String(s).trim()).slice(0, 5)
              : fallbackLesson.drill.steps
        },
        socraticHints:
          Array.isArray(aiL.socraticHints) && aiL.socraticHints.length > 0
            ? aiL.socraticHints.map((h) => String(h).trim()).slice(0, 3)
            : fallbackLesson.socraticHints
      };
    });
    return {
      ...baseSkill,
      goal: String(parsed.goal || baseSkill.goal).trim(),
      lessons: mergedLessons,
      curriculumProvider: 'sarvam-105b-conversations'
    };
  } catch {
    return { ...baseSkill, curriculumProvider: 'built-in' };
  }
}

function createStoreManager(dataFile) {
  const dir = path.dirname(dataFile);

  function save(store) {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify(store, null, 2), 'utf8');
  }

  function load() {
    fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(dataFile)) {
      const initial = createInitialStore();
      save(initial);
      return initial;
    }
    try {
      const raw = fs.readFileSync(dataFile, 'utf8');
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.profile || !Array.isArray(parsed.skills)) {
        throw new Error('Invalid store structure');
      }
      return parsed;
    } catch {
      const fresh = createInitialStore();
      save(fresh);
      return fresh;
    }
  }

  return { load, save };
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(Object.assign(new Error('Request payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text.trim() ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function buildStatePayload(store, apiKey) {
  const enrichedSkills = store.skills.map(enrichSkill);
  const overallMastery =
    enrichedSkills.length > 0
      ? Math.round(
        enrichedSkills.reduce((sum, s) => sum + s.masteryPercent, 0) / enrichedSkills.length
      )
      : 0;
  const levelInfo = calculateLevel(store.profile.xp);

  return {
    profile: {
      ...store.profile,
      ...levelInfo,
      overallMastery
    },
    skills: enrichedSkills,
    recentDrills: store.recentDrills.slice(0, 12),
    tutorHistory: store.tutorHistory.slice(-24),
    aiEnabled: Boolean(apiKey)
  };
}

function createServer(options = {}) {
  const publicDir = path.resolve(options.publicDir || path.join(__dirname, 'public'));
  const dataFile = path.resolve(options.dataFile || path.join(__dirname, 'data', 'store.json'));
  const sarvamApiKey =
    options.sarvamApiKey !== undefined ? String(options.sarvamApiKey) : String(process.env.SARVAM_API_KEY || '');

  const storeManager = createStoreManager(dataFile);
  // Ensure store file exists on initialization
  storeManager.load();

  const server = http.createServer(async (req, res) => {
    try {
      const reqUrl = new URL(req.url || '/', 'http://localhost');
      const pathname = decodeURIComponent(reqUrl.pathname);
      const method = (req.method || 'GET').toUpperCase();

      if (
        await sarvamSuite.handleSarvamRoutes(req, res, pathname, method, {
          apiKey: sarvamApiKey,
          appName: 'SkillSprint',
          appRole: 'Socratic skill tutor and language practice coach',
        })
      ) {
        return;
      }

      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, {
          ok: true,
          app: 'SkillSprint',
          track: 'Track 4 - Learn a New Skill',
          aiEnabled: Boolean(sarvamApiKey),
          timestamp: new Date().toISOString()
        });
      }

      if (pathname === '/api/state' && method === 'GET') {
        const store = storeManager.load();
        return sendJson(res, 200, buildStatePayload(store, sarvamApiKey));
      }

      if (pathname === '/api/skills' && method === 'GET') {
        const store = storeManager.load();
        return sendJson(res, 200, { skills: store.skills.map(enrichSkill) });
      }

      if (pathname === '/api/skills' && method === 'POST') {
        const body = await readJsonBody(req);
        const title = String(body.title || '').trim();
        if (!title || title.length < 2) {
          return sendJson(res, 400, { error: 'Skill title must be at least 2 characters.' });
        }

        const store = storeManager.load();
        const newSkill = await buildCustomSkillWithAI({
          apiKey: sarvamApiKey,
          title,
          category: body.category,
          difficulty: body.difficulty,
          goal: body.goal,
          dailyMinutes: body.dailyMinutes
        });

        store.skills.push(newSkill);
        // Reward creating a structured learning sprint
        const previousLevel = calculateLevel(store.profile.xp).level;
        const xpEarned = 10;
        store.profile.xp += xpEarned;
        const newLevel = calculateLevel(store.profile.xp).level;
        storeManager.save(store);

        return sendJson(res, 201, {
          skill: enrichSkill(newSkill),
          xpEarned,
          leveledUp: newLevel > previousLevel,
          state: buildStatePayload(store, sarvamApiKey)
        });
      }

      if (pathname.startsWith('/api/skills/') && method === 'GET') {
        const skillId = pathname.slice('/api/skills/'.length);
        const store = storeManager.load();
        const skill = store.skills.find((s) => s.id === skillId);
        if (!skill) {
          return sendJson(res, 404, { error: 'Skill not found.' });
        }
        return sendJson(res, 200, { skill: enrichSkill(skill) });
      }

      if (pathname.startsWith('/api/skills/') && method === 'DELETE') {
        const skillId = pathname.slice('/api/skills/'.length);
        const store = storeManager.load();
        const idx = store.skills.findIndex((s) => s.id === skillId);
        if (idx === -1) {
          return sendJson(res, 404, { error: 'Skill not found.' });
        }
        if (!store.skills[idx].isCustom) {
          return sendJson(res, 400, { error: 'Built-in skill paths cannot be deleted.' });
        }
        store.skills.splice(idx, 1);
        storeManager.save(store);
        return sendJson(res, 200, { deletedId: skillId, state: buildStatePayload(store, sarvamApiKey) });
      }

      if (pathname === '/api/quiz/submit' && method === 'POST') {
        const body = await readJsonBody(req);
        const { skillId, lessonId, answers } = body;
        if (!skillId || !lessonId) {
          return sendJson(res, 400, { error: 'skillId and lessonId are required.' });
        }

        const store = storeManager.load();
        const skill = store.skills.find((s) => s.id === skillId);
        if (!skill) {
          return sendJson(res, 404, { error: 'Skill not found.' });
        }
        const lesson = skill.lessons.find((l) => l.id === lessonId);
        if (!lesson) {
          return sendJson(res, 404, { error: 'Lesson not found.' });
        }

        const evaluation = evaluateQuizAnswers(lesson, answers);
        const wasPreviouslyMastered = lesson.bestScore >= 80;
        const wasCompleted = lesson.completed;

        lesson.attempts = (lesson.attempts || 0) + 1;
        lesson.bestScore = Math.max(lesson.bestScore || 0, evaluation.scorePercent);
        lesson.completed = lesson.bestScore >= 60;

        const baseXp = 15;
        const correctXp = evaluation.correctCount * 20;
        const masteryBonus = evaluation.scorePercent >= 80 && !wasPreviouslyMastered ? 25 : 0;
        const xpEarned = baseXp + correctXp + masteryBonus;

        const previousLevel = calculateLevel(store.profile.xp).level;
        store.profile.xp += xpEarned;
        if (!wasCompleted && lesson.completed) {
          store.profile.totalQuizzesPassed = (store.profile.totalQuizzesPassed || 0) + 1;
        }
        const newLevel = calculateLevel(store.profile.xp).level;

        storeManager.save(store);

        return sendJson(res, 200, {
          ...evaluation,
          xpEarned,
          previousLevel,
          newLevel,
          leveledUp: newLevel > previousLevel,
          lesson,
          skill: enrichSkill(skill),
          state: buildStatePayload(store, sarvamApiKey)
        });
      }

      if (pathname === '/api/drills/complete' && method === 'POST') {
        const body = await readJsonBody(req);
        const { skillId, lessonId, durationSeconds, notes, confidence } = body;
        if (!skillId || !lessonId) {
          return sendJson(res, 400, { error: 'skillId and lessonId are required.' });
        }

        const store = storeManager.load();
        const skill = store.skills.find((s) => s.id === skillId);
        if (!skill) {
          return sendJson(res, 404, { error: 'Skill not found.' });
        }
        const lesson = skill.lessons.find((l) => l.id === lessonId);
        if (!lesson) {
          return sendJson(res, 404, { error: 'Lesson not found.' });
        }

        const safeDuration = Math.max(10, Math.min(7200, Number(durationSeconds) || 900));
        const cleanNotes = String(notes || '').trim().slice(0, 1200);
        const safeConfidence = Math.min(5, Math.max(1, Number(confidence) || 4));
        const xpEarned = cleanNotes.length >= 15 ? 50 : 40;

        const today = new Date().toISOString().slice(0, 10);
        if (store.profile.lastActiveDate !== today) {
          store.profile.streak = (store.profile.streak || 0) + 1;
          store.profile.lastActiveDate = today;
        }

        const previousLevel = calculateLevel(store.profile.xp).level;
        store.profile.xp += xpEarned;
        store.profile.totalDrillsCompleted = (store.profile.totalDrillsCompleted || 0) + 1;
        const newLevel = calculateLevel(store.profile.xp).level;

        const drillRecord = {
          id: crypto.randomUUID(),
          skillId: skill.id,
          skillTitle: skill.title,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          durationSeconds: safeDuration,
          confidence: safeConfidence,
          notes: cleanNotes,
          xpEarned,
          completedAt: new Date().toISOString()
        };

        store.recentDrills.unshift(drillRecord);
        store.recentDrills = store.recentDrills.slice(0, 30);
        storeManager.save(store);

        return sendJson(res, 200, {
          drill: drillRecord,
          xpEarned,
          previousLevel,
          newLevel,
          leveledUp: newLevel > previousLevel,
          state: buildStatePayload(store, sarvamApiKey)
        });
      }

      if (pathname === '/api/tutor/ask' && method === 'POST') {
        const body = await readJsonBody(req);
        const { skillId, lessonId, question, attempt } = body;
        const cleanQuestion = String(question || '').trim();
        if (!cleanQuestion) {
          return sendJson(res, 400, { error: 'Please enter a question for the Socratic tutor.' });
        }

        const store = storeManager.load();
        const skill = store.skills.find((s) => s.id === skillId) || store.skills[0];
        const lesson =
          (skill && skill.lessons.find((l) => l.id === lessonId)) ||
          (skill && skill.lessons[0]);

        if (!skill || !lesson) {
          return sendJson(res, 404, { error: 'No active lesson found for tutor context.' });
        }

        let tutorResult;
        let masteryAssessment = null;
        if (sarvamApiKey) {
          try {
            const [socraticRes, prismRes] = await Promise.all([
              generateSarvamSocraticResponse({
                apiKey: sarvamApiKey,
                skill,
                lesson,
                question: cleanQuestion,
                attempt
              }),
              assessAttemptWithPrism({ apiKey: sarvamApiKey, skill, lesson, attempt })
            ]);
            tutorResult = socraticRes;
            masteryAssessment = prismRes;
          } catch {
            tutorResult = buildFallbackSocraticResponse({
              skill,
              lesson,
              question: cleanQuestion,
              attempt
            });
          }
        } else {
          tutorResult = buildFallbackSocraticResponse({
            skill,
            lesson,
            question: cleanQuestion,
            attempt
          });
        }

        const entry = {
          id: crypto.randomUUID(),
          skillId: skill.id,
          skillTitle: skill.title,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          question: cleanQuestion,
          attempt: String(attempt || '').trim(),
          reply: tutorResult.reply,
          provider: tutorResult.provider,
          masteryAssessment,
          createdAt: new Date().toISOString()
        };

        const previousLevel = calculateLevel(store.profile.xp).level;
        const xpEarned = 5;
        store.profile.xp += xpEarned;
        const newLevel = calculateLevel(store.profile.xp).level;

        store.tutorHistory.push(entry);
        store.tutorHistory = store.tutorHistory.slice(-40);
        storeManager.save(store);

        return sendJson(res, 200, {
          entry,
          xpEarned,
          leveledUp: newLevel > previousLevel,
          state: buildStatePayload(store, sarvamApiKey)
        });
      }

      if (pathname === '/api/reset' && method === 'POST') {
        const fresh = createInitialStore();
        storeManager.save(fresh);
        return sendJson(res, 200, { ok: true, state: buildStatePayload(fresh, sarvamApiKey) });
      }

      if (pathname.startsWith('/api/')) {
        return sendJson(res, 404, { error: `API route not found: ${method} ${pathname}` });
      }

      // Static file serving from public/
      if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Method Not Allowed');
        return;
      }

      const relPath = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
      const resolvedPath = path.resolve(publicDir, relPath);
      if (!resolvedPath.startsWith(publicDir + path.sep) && resolvedPath !== publicDir) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }

      if (!fs.existsSync(resolvedPath) || fs.statSync(resolvedPath).isDirectory()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }

      const ext = path.extname(resolvedPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      const fileContent = fs.readFileSync(resolvedPath);
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': fileContent.length
      });
      if (method === 'HEAD') {
        res.end();
      } else {
        res.end(fileContent);
      }
    } catch (err) {
      const status = err.statusCode || 500;
      sendJson(res, status, { error: err.message || 'Internal Server Error' });
    }
  });

  return server;
}

if (require.main === module) {
  sarvamSuite.loadDotEnv(path.join(__dirname, '.env'));
  const port = Number(process.env.PORT) || DEFAULT_PORT;
  const server = createServer();
  server.listen(port, () => {
    console.log(`SkillSprint running at http://localhost:${port}`);
  });
}

module.exports = {
  createServer,
  DEFAULT_PORT,
  XP_PER_LEVEL,
  calculateLevel,
  evaluateQuizAnswers,
  buildCustomSkill
};
