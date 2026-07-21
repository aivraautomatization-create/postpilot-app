// Personalized study plan: exact, evidence-based actions for the concepts a
// student is falling behind in, tailored to their cognitive profile.
// DEMO_STUDY_PLAN is generated + adversarially verified content (workflow
// gradeai-study-plan: 4 expert-tutor drafts, each refined by a skeptical
// learning-science reviewer). The live per-student path is generateStudyPlan
// in lib/ai.ts.

export type StudyAction = {
  text: string; // the exact thing to do — startable in 5 minutes
  technique: string; // named learning-science technique
  why: string; // why it fits this student
  timeMin: number;
};

export type StudyRecommendation = {
  subject: string;
  concept: string;
  currentScore: number;
  targetScore: number;
  diagnosis: string;
  actions: StudyAction[];
};

export type StudyPlan = {
  greeting: string;
  intro: string;
  recommendations: StudyRecommendation[];
  weeklyRhythm: string[];
};

export const DEMO_STUDY_PLAN: StudyPlan = {
  "greeting": "Hey Daniel — I built you a plan around how you actually learn, not a generic \"study more\" list. Four topics, small daily reps, and every one of them is set up to play to your strengths.",
  "intro": "Here's the honest read on you: the numbers are the easy part. With an 88 in numeracy, the physics formulas (W = F·d·cosθ, a = F/m) are already in your wheelhouse, so we lean hard on that. What actually trips you isn't ability — it's that ideas fade fast, and your gut \"I've got this\" tends to run about 18 points ahead of the real score. So every session below is short (15 minutes, because cramming just leaks back out), and every session makes you commit an answer on paper BEFORE you run the code or flip the card. That way \"I understand it\" has to survive a real test instead of just feeling true. Do the small daily reps and these four topics stick without an all-nighter.",
  "recommendations": [
    {
      "subject": "Programming",
      "concept": "Loops",
      "currentScore": 40,
      "targetScore": 65,
      "diagnosis": "Daniel, you can already write a working loop, so this is a narrow, fixable gap — you scored 40% because you can't yet predict whether a loop stops or pick the right loop type, not because loops are beyond you. Your score sits well below how confident you felt, so the fix is to prove each loop's behavior by tracing it in writing before you trust that it \"looks right.\"",
      "actions": [
        {
          "text": "On paper, make a trace table for each of these four loops — one column per variable plus a 'condition True/False?' column. Loop A: `total = 0` then `for i in range(1,6): total += i`. Loop B: `x = 7` then `while x > 0: x -= 2`. Loop C: `count = 1` then `while count <= 16: count *= 2`. Loop D: `for i in range(0,10,3): print(i)`. For each loop write the variable values after every pass and mark the condition True or False, and write down the final value (total, x, count, or the last number printed) BEFORE running anything. Then type each loop into Python and compare your predicted number to the real one.",
          "technique": "Dual coding (trace tables) with predict-then-verify",
          "why": "Turning each loop into a table of numbers leans on Daniel's strong numeracy (88) and gives his moderate comprehension a concrete visual, while writing the answer before running forces him to test rather than trust the gut feeling that inflates his confidence.",
          "timeMin": 15
        },
        {
          "text": "Take these six loops, cover the output, and for EACH one write down two things before running: 'STOPS' or 'INFINITE', and if it stops the EXACT number of times the body runs. (1) `i = 5` / `while i > 0: i -= 1`. (2) `i = 1` / `while i > 0: i += 1`. (3) `for i in range(1,5): print(i)`. (4) `x = 10` / `while x != 3: x -= 2`. (5) `for i in range(0,20,5): print(i)`. (6) `n = 8` / `while n > 1: n //= 2`. Only after all six answers are on paper do you run them. Star every one you missed and write one sentence saying why it really stopped or ran forever.",
          "technique": "Self-testing with error-focused feedback",
          "why": "Committing a stop/infinite answer in writing and then confronting the starred misses directly attacks Daniel's +18 overconfidence — loops 2 and 4 are built to fool a quick 'looks fine' read, so he can't conclude he gets it until he's faced his own wrong calls.",
          "timeMin": 12
        },
        {
          "text": "Write these six tasks on six cards: (1) print the numbers 1 to 10, (2) keep asking for a password until it's correct, (3) add up a list of 20 numbers, (4) roll a die until you get a 6, (5) print every letter of the word 'HELLO', (6) keep doubling $5 until you have over $1000. For each card say OUT LOUD 'for or while — because…', applying one rule: if you know the number of repetitions in advance, use `for`; if stopping depends on a condition you can't count ahead of time, use `while`. Write your choice on the back, then check against the key (for: 1, 3, 5; while: 2, 4, 6) and star any you got wrong.",
          "technique": "Self-explanation with discrimination practice",
          "why": "Saying the 'because' out loud makes Daniel justify each choice in plain language, which suits his moderate comprehension far better than reading loop theory, and mixing for- and while-tasks trains the exact for-vs-while discrimination his quiz missed.",
          "timeMin": 10
        },
        {
          "text": "Turn the loops you starred in the two exercises above into 5 flashcards — front: the short loop; back: 'stops after N runs' or 'infinite', plus a one-line reason. Tonight, again tomorrow, and again in 3 days, go through them and say your answer OUT LOUD before flipping each card; re-star any you still miss so they come back more often.",
          "technique": "Spaced repetition (expanding retrieval)",
          "why": "Daniel's low retention (42) means termination facts fade within days, so short retrieval sessions spaced tonight / tomorrow / +3 days lock them in far better than one re-read, and answering before flipping keeps every review a real self-test instead of passive recognition.",
          "timeMin": 5
        }
      ]
    },
    {
      "subject": "Programming",
      "concept": "Functions",
      "currentScore": 48,
      "targetScore": 65,
      "diagnosis": "Daniel, your 48% isn't a \"you don't get functions\" score — it's two specific wires crossed: you're treating return like print (return silently hands a value back to the caller, while print just paints text on the screen), and you're swapping parameters (the placeholder names in the def line) with arguments (the real values you pass when you call it). Because you tend to feel surer than your score comes out, the fix is to predict-then-check and test yourself out loud on exactly these two before you decide it clicked.",
      "actions": [
        {
          "text": "Type these EXACT four functions in your editor:\n(a) def add(x, y): return x + y\n(b) def show(x, y): print(x + y)\n(c) def only_print(x, y): print(x + y)   # note: no return line\n(d) def only_return(x, y): return x + y   # you will NOT print its result\nNow, on PAPER before running anything, write what each of these two lines will DISPLAY on screen for every function: first r = f(2, 3), then print(r). (Hint to force the distinction: for c, what does r hold? For d, does anything appear before you call print?) Then run all four and mark each prediction green-check or red-X. For every red-X write one sentence: 'It showed ___ because return HANDS A VALUE BACK (so r holds it) while print PAINTS TEXT (so r is None).'",
          "technique": "Retrieval practice (predict-then-verify)",
          "why": "It forces Daniel to commit a written answer and confront his own red-X before concluding he understands — directly attacking his +18 overconfidence on the exact return-vs-print and None-vs-value error.",
          "timeMin": 15
        },
        {
          "text": "Write on one line: def rectangle_area(width, height): return width * height, and underneath it: rectangle_area(5, 3). With a pen, circle 'width' and 'height' and label them 'PARAMETER = empty box in the def line'; circle '5' and '3' and label them 'ARGUMENT = value poured into the box'. Draw an arrow 5 -> width and 3 -> height, compute width*height and write 15 in a third box labelled 'what return HANDS BACK'. Before you run it, predict out loud: 'Does calling rectangle_area(5,3) by itself DISPLAY 15?' (No — return hands it back; nothing shows unless you print). Then repeat the whole diagram once for def greet(name): return 'Hi ' + name called as greet('Sam').",
          "technique": "Self-explanation with dual coding (label + diagram)",
          "why": "His moderate comprehension needs a concrete box-and-value picture over abstract definitions, the 5*3=15 trace leans on his strong numeracy, and the 'does it display?' prediction slips in a self-test to guard overconfidence.",
          "timeMin": 10
        },
        {
          "text": "Make 6 index cards. Front -> Back:\n1) 'Does return show anything on screen?' -> 'No. It hands a value back to the caller; only print shows text.'\n2) 'What does a function with no return line give back?' -> 'None.'\n3) 'What is a parameter?' -> 'The placeholder name in the def line.'\n4) 'What is an argument?' -> 'The actual value you pass in the call.'\n5) 'In def f(x): x is a ___ ; in f(9), 9 is a ___' -> 'parameter ; argument.'\n6) 'r = add(2,3) then print(r) shows what, and why?' -> '5, because return handed 5 back into r.'\nShuffle. For each card, SAY your answer out loud from memory BEFORE flipping it. Sort into 'got it' / 'missed'. Re-shuffle and redo ONLY the missed pile until it is empty. Set a phone reminder to redo all 6 tomorrow, and again in 3 days.",
          "technique": "Spaced repetition + active recall",
          "why": "With retention at 42 he forgets fast, so short answer-before-flipping reps spread across days lock the two definitions in far better than re-reading notes, and 'say it before you flip' stops overconfident skimming.",
          "timeMin": 10
        },
        {
          "text": "Teach an empty chair out loud. Trace def double(n): return n * 2 being called as x = double(4), narrating every step: '4 is the ARGUMENT, it fills the PARAMETER n, n*2 = 8, return SENDS 8 BACK, x now holds 8, and NOTHING appeared on screen because I never called print.' Rule: the instant you hand-wave or stumble on ANY step, stop, write down the exact word or step you got stuck on (e.g. 'blurred return vs print at step 4'), look ONLY that up, then restart the trace from the top. You are done when you get through all six steps once with zero stumbles.",
          "technique": "Feynman technique (teach-back)",
          "why": "Saying each step aloud exposes the precise moment return and print blur together, and writing down where he stumbled makes his overconfidence concrete instead of letting him wave past a step he only half-knows.",
          "timeMin": 12
        }
      ]
    },
    {
      "subject": "Physics",
      "concept": "Energy & work",
      "currentScore": 61,
      "targetScore": 80,
      "diagnosis": "Daniel, your machinery is genuinely strong — you set up W = F·d and crunch the numbers cleanly, which is why 61% stings. The gap to 80% is coming from two specific blind spots: you keep \"computing\" work even when a force is perpendicular to the motion (where the honest answer is zero), and Joules are still slippery. Let's aim your sharp number sense at checking the angle and the units first — and, because you tend to rate yourself higher than you score, let's prove it with self-tests rather than assume it.",
      "actions": [
        {
          "text": "Grab 8 index cards and write one everyday scene on each: (1) you carry a backpack across a flat hallway at steady speed, (2) the Moon circling Earth, (3) gravity on a box lifted straight up, (4) the normal force on a book sliding across a desk, (5) friction on that sliding book, (6) you push a cart 3 m forward, (7) tension in the rope of a ball swung in a horizontal circle, (8) gravity on a ball as it falls. For EACH card, BEFORE any math, write your gut answer to 'Is the work done by this force positive, negative, or zero?' plus the angle theta between the force and the motion. Then flip, check, tally how many you missed, and rewrite every wrong one in a sentence that starts 'I was wrong because...'.",
          "technique": "Retrieval practice with error confrontation",
          "why": "Because Daniel rates himself higher than he scores, forcing a written prediction and a wrong-answer tally makes him self-test and face the perpendicular-force cases instead of assuming he already gets them.",
          "timeMin": 15
        },
        {
          "text": "Take just ONE case — a ball on a string swung in a horizontal circle — and on paper draw two arrows at the ball: the string tension pointing to the center, and the velocity/displacement arrow pointing along the circle. Mark the angle between them (90 degrees). Then say out loud, in plain words: 'cos 90 = 0, so no matter how hard the string pulls, it does zero work, because it never pulls along the direction of motion.' Redraw the same two-arrow picture for the normal force on a book sliding across a table and explain it out loud the same way.",
          "technique": "Self-explanation with dual coding",
          "why": "His moderate comprehension needs a concrete picture-plus-plain-words explanation, not the abstract cos-theta rule, to make the zero-work idea actually click and stick.",
          "timeMin": 10
        },
        {
          "text": "Work this example writing the UNIT next to every number: a 5 kg box is pushed with 20 N over 4 m in the direction of the push. Step 1: F = 20 N. Step 2: note 20 N = 20 kg·m/s². Step 3: W = F·d·cos0 = 20 N x 4 m = 80 N·m. Step 4: write 'N·m = J', so W = 80 J = 80 kg·m²/s². Now COVER that worked example with your hand and redo the exact same 4-step unit chain from scratch for two fresh cases (30 N over 2 m; 12 N over 5 m), finishing each answer in Joules — never leave a bare number. Uncover and check only after you commit each answer.",
          "technique": "Worked-example study",
          "why": "It turns Daniel's strong numeracy into the fix for his shaky units by making the chain J = N·m = kg·m²/s² a step he physically writes every time, and covering the model turns the two fresh cases into a real self-test rather than copying.",
          "timeMin": 15
        },
        {
          "text": "On a blank page tomorrow, then again two days after that (three short sessions counting today), write from memory with notes closed: (a) the full formula W = F·d·cos(theta); (b) the single condition that makes work zero — the force is perpendicular to the motion, theta = 90 degrees, cos 90 = 0; (c) the unit chain J = N·m = kg·m²/s². Then solve these three FIXED questions and label each answer in Joules, checking each only after you commit: POSITIVE — a 10 N push moves a box 3 m in the direction of the push (answer 30 J); NEGATIVE — friction of 4 N acts on a box that slides 2 m forward (answer -8 J); ZERO — you carry a lunchbox 5 m across a level floor at steady speed, work done by your upward holding force (answer 0 J).",
          "technique": "Spaced repetition",
          "why": "His low retention means the zero-work rule and the Joule chain fade fast, so short from-memory recall spread over days beats one long re-read, and the three fixed self-test questions stop him from concluding he's got it before he's checked.",
          "timeMin": 10
        }
      ]
    },
    {
      "subject": "Physics",
      "concept": "Newton's third law",
      "currentScore": 67,
      "targetScore": 80,
      "diagnosis": "Daniel, your 67% traces back to one fixable mix-up: you're putting the action AND reaction force on the same object, when a real Newton's third-law pair always acts on two DIFFERENT bodies. You've got the number sense to lock this down fast — the fix is to slow down and check who each force actually pushes on, because right now your confidence is running a step ahead of your accuracy.",
      "actions": [
        {
          "text": "Grab 3 everyday scenes: (a) you pushing a wall, (b) a book resting on a table, (c) a swimmer pushing water backward. For each, draw two SEPARATE boxes, one per object. Write every force in the strict form 'A pushes/pulls B'. Then, for each force, build its third-law partner by swapping the two names into 'B pushes/pulls A', and draw that arrow on the OTHER box. Do it all from memory, no notes. Finish by checking every partner arrow you drew lands on a DIFFERENT box than the force it came from — if any pair sits in the same box, you've caught your own mistake.",
          "technique": "Retrieval practice",
          "why": "His low retention (42) needs active recall over re-reading, and forcing the 'A on B / B on A' naming makes the two-different-objects rule impossible to skip — hitting his exact misconception.",
          "timeMin": 15
        },
        {
          "text": "Use this FIXED answer key so the test is real — do NOT write your own questions. For a book resting on a table, label four forces: F1 = Earth pulls book down, F2 = table pushes book up, F3 = book pushes table down, F4 = book pulls Earth up. For each of these 6 pairs, FIRST commit a gut 'YES third-law pair / NO' and rate your confidence 1-5, writing both down BEFORE you look below: (1) F1 & F4, (2) F2 & F3, (3) F1 & F2, (4) F2 & F4, (5) F1 & F3, (6) F3 & F4. THEN check the key: YES only for (1) and (2); NO for the other four. The rule: a real pair names the SAME two objects swapped (A-on-B with B-on-A) and is the same force type — so F1 & F2 is NOT a pair because both act on the book. Circle every miss, and star any HIGH-confidence miss, then write the true partner of F1 and of F2.",
          "technique": "Retrieval practice with confidence calibration (predict-then-check)",
          "why": "His +18 overconfidence means he must lock in an answer plus a confidence rating and then watch it get marked wrong against a key he did NOT author; pair (3) is exactly the same-object belief he holds, so a starred high-confidence miss there is the wake-up he needs.",
          "timeMin": 12
        },
        {
          "text": "Study this worked case, then solve one yourself. WORKED: a 50 kg boy on skates shoves a 70 kg girl and they fly apart. By Newton's third law the push on EACH is equal in size — say 140 N — but opposite in direction, and each acts on a DIFFERENT body. Use a = F/m: boy 140/50 = 2.8 m/s², girl 140/70 = 2.0 m/s². Now write ONE sentence explaining why equal forces give the boy the bigger acceleration (smaller mass). THEN solve one yourself: a 2 kg rifle fires a 0.01 kg bullet, 20 N push on each — compute both accelerations, then check against the key: bullet 20/0.01 = 2000 m/s², rifle 20/2 = 10 m/s². In both cases note: equal-and-opposite forces, two different objects, different accelerations.",
          "technique": "Worked-example study with self-explanation",
          "why": "His numeracy (88) is the lever — running a = F/m makes 'equal and opposite' concrete, and forcing the one-sentence 'why' turns passive reading into self-explanation that sticks better for his low retention (42), while computing on two different bodies kills the same-object misconception.",
          "timeMin": 15
        },
        {
          "text": "Tomorrow, and again 3 days later, do a 5-minute blank-page recall: from memory write the 4-step 'partner recipe' — (1) name the force as 'A on B', (2) swap it to 'B on A', (3) keep the same TYPE of force, (4) flip the direction, acting on the OTHER object — then apply it to one fresh scene, a rocket pushing exhaust gas downward. Check yourself against your Action 1 boxes.",
          "technique": "Spaced retrieval practice",
          "why": "With retention at 42, one sitting won't stick — short blank-page recalls spread across separate days are what convert this rule into durable memory.",
          "timeMin": 10
        }
      ]
    }
  ],
  "weeklyRhythm": [
    "Mon (15 min) — Loops, first pass: build the trace tables for Loops A–D. Write every variable's value after each pass and the FINAL number on paper before you run a single line in Python, then check. Star every miss and turn the starred loops into 5 flashcards for later this week.",
    "Tue (15 min) — Functions (new) + Loops (spaced): type the four add/show/only_print/only_return functions and predict what r and print(r) display for each BEFORE running — this is the return-vs-print trap. Then, cold, say your answer to yesterday's starred loop cards out loud before you flip them (day-1 review).",
    "Wed (15 min) — Energy & work (new) + Functions (spaced): do the 8-scene work sort. For each card, commit positive / negative / zero AND the angle θ from your gut before flipping, then rewrite every miss as 'I was wrong because…'. Finish with a 2-min out-loud run of your 6 function cards from memory (day-1 review).",
    "Thu (15 min) — Newton's third law (new) + two spaced reviews: run the F1–F4 book-on-table pair test — write YES/NO and a 1–5 confidence for all six pairs before you check the key, and star any HIGH-confidence miss (those are the overconfidence leaks). Then a quick loop-card round (now a 3-day gap) and one fresh energy problem worked all the way to Joules (day-1 review).",
    "Fri (15 min) — Interleaved mixed quiz, the real test of the week: pull one item from each topic and predict on paper first — a loop (stops-after-N or infinite), r = add(2,3) then print(r), one work problem answered in Joules, and the third-law partner of one force. Close notes and blank-page the four rules (for-vs-while, return-vs-print, W = F·d·cosθ + the zero-work condition, the A-on-B → B-on-A partner recipe). Re-star every miss so it leads next Monday."
  ]
};
