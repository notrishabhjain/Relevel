/* Track A — Product foundations.

   From the Applied AI PM playbook (September 2026). The playbook's required
   sequence is Track A, then the technical core (Parts I–V), then Track B, so
   these chapters come first in reading order.

   Chapter 0 opens the track: ten minutes on how this site works, before any of
   the work starts. It used to open Part I.

   The playbook gives each idea a title and nothing else — "Prove it now. Write
   one concrete example from your capstone and one counterexample." — so the
   teaching in every idea below is written for this course, in the voice
   CONTENT-GUIDELINES.md §8 describes. The "Build it" tasks, the check-yourself
   questions, the rubric weights and the mastery gate are the playbook's own.

   Each chapter's shape: an "Idea" section per concept, a "Prove it now" beat
   straight after it, a written exercise with a worked answer that unlocks once
   you have written yours, checkpoints from the question bank, and the
   playbook's "Build it" as the chapter's capstone. */

window.PART6 = [
{
  id:'ch0', num:0, part:6, curriculumTier:'core', phase:1, prerequisites:[], nextUnits:['ch05'], minutes:10, labs:[],
  title:'Start here: how this course works',
  concept:"This chapter takes about ten minutes. It shows you how a lesson works, and it introduces the company that every example in the course comes from. You install nothing, make no account and need no AI knowledge.",
  takeaway:[
    'Say how an app is different from a model.',
    'Tap a word with an underline to see what it means. You stay on the same page.',
    'Make a plan for a day when you do not feel like studying.'
  ],
  story:[
    ['p',"Welcome. This course is for people who have never studied AI, so you can start from zero. Before the first real lesson, take ten minutes to see how a lesson is built and what the whole course is about."],
    ['p',"The course teaches two jobs that a real AI product needs at the same time. One is product work: deciding what to build, and why. The other is delivery work: getting it built safely, on time and within the rules."],
    ['p',"Many people give up on a technical subject because of one word. They meet a word they do not know, read on without it, and a few pages later nothing makes sense. So this site explains each word at the place where you meet it."],
    ['h','Tap a word with an underline'],
    ['p',"The first time a technical term appears in a chapter, it has a dotted line under it. Tap it and a short note opens right there, so you never lose your place on the page."],
    ['p','Try it on a sentence with four such words. An <strong>app</strong> (the screens and code people use) sends a <strong>prompt</strong> (a note with what you want) to a <strong>model</strong> (the program that writes the reply). The bill comes in <strong>tokens</strong> (small pieces of words). Tap each one now.'],
    ['p',"Some notes say <em>you build this in Chapter 9</em>. That means the word is used early on purpose, and the one-line note is all you need for now."],
    [
      'try',
      {"id": "ch0-tap", "mins": 2, "min": 12, "about": "course", "bg": "You have just read how an app and a model work together. Say it back in your own words, so you know it has landed. A partly right answer is fine.", "task": "In your own words, how is the app different from the model?", "f": [["The app is"], ["The model is"]], "after": "The model is a program on someone else’s computers. Words go in and words come out. It has no buttons, it does not remember you, and it does not know that a person is there. The app is your product: the screens and code that pick what goes to the model, and what happens to the reply. Think of the app as the shop, and the model as the cook in the back. People say “the AI”, but most of what they use is the app. Keep the two apart, because most product decisions are about the app."}
    ],
    ["h", "One company, and the tool you build for it"],
    ["p", "That sentence about apps and models describes something specific in this course. Every example comes from one app, the support chat of a company called Sahaj, and from the models that work behind it."], ['world'], ['p','You build the second tool, <strong>Bharat Privacy Guard</strong>. It finds private numbers, such as Aadhaar and PAN, in a customer’s message and hides them before the message reaches a model outside the company.'], ['p','To build it well, you first need to understand the chat it protects. That is why some chapters are about the help assistant and not about the guard. When you finish one of those, the project task applies the same idea to the guard.'],
    ["p", "You meet the project in two places each week, and your role is different in each:"],
    ["l", ["<strong>In the story, you watch.</strong> Anaya, a product manager at Sahaj, builds the guard with her team. You read what they decide and what goes wrong.", "<strong>In the chapter, you do it.</strong> You are now the product manager of the same project. The chapter teaches the idea the team needed, and then you use it on your own version."]],
    ["p", "Each chapter opens by saying where you are, what you do now and what happens in the story. It closes with the question that leads to the next chapter. If you ever feel lost, read those lines first."],
    ["h", "The four kinds of box"],
    ["p", "The box you just wrote in will come back in every chapter. There are four kinds of box in all:"],
    ["tb", ["Box", "What you do", "Does it count?"], [["Guess first", "Guess before you see the answer", "No. A wrong guess helps you remember"], ["Quick question", "Pick an answer", "Yes. It moves your skill level"], ["Write it", "Fill in a few short fields", "No. It saves itself in My answers"], ["Do this", "Try a step on the page", "No. It shows you the idea at work"]]],
    ["p", "Every “Write it” box tells you who it is about. Most are about <strong>your project</strong>. A few are about <strong>you</strong> and your own past work, because interviewers will ask for that. Some give you a <strong>practice case</strong> with all the facts you need."],
    ["p", "The boxes are there because reading and understanding feel the same while you do them. Writing an answer shows you which one happened. Nobody else sees your answers, and there is no pass mark."],
    ['h','How to use the course'],
    ['p',"Four habits make the course easier to finish."],
    [
      'l',
      ["<strong>You do not install anything.</strong> The tools and the code all run on these pages, in your browser. Each piece of code has a <strong>Run</strong> button under it. You bring one thing from outside, a free API key. It works like a password for the model, and it tells the company whom to bill. The setup page helps you get it when you need it.","<strong>Do the hands-on steps.</strong> Each chapter explains an idea and then gives you a step that shows it working. The step comes straight after the idea because the next idea usually depends on what you saw.","<strong>Do one chapter per sitting.</strong> Each chapter shows how long it takes. Stop while you still have some energy, because that makes it easier to come back tomorrow.","<strong>Your progress is saved.</strong> When you sign in, the site keeps your place. You can read on your phone and carry on from the same place on your computer."]
    ],
    ['h','Plan for the hard days'],
    ['p',"Even with good habits, some days will be hard. You can prepare for them now."],
    ['key',"Some chapters will feel too hard, and that is normal. When it happens, do the smallest step you can and then stop for the day. Every question also has a “Stuck?” button that shows the answer. Using it does not count against you."],
    ['p',"The best time to decide what you will do on a bad day is today, while it is easy."],
    [
      'try',
      {"id": "ch0-quit", "mins": 3, "min": 40, "about": "course", "bg": "You have just read that hard days are normal, and that the time to plan for them is now. Make your plan while studying still feels easy.", "task": "Write your plan for a day when you do not want to open this course.", "f": [["The smallest step I will still take", "One question, two minutes"], ["What I will tell myself if I skip a day"]], "after": "Plans that work share three things. First, the smallest step is tiny: one question in two minutes, not a whole chapter. Second, you know where to restart, because deciding is hard when you are tired. Third, you have agreed with yourself that a missed day is not a reason to start again. Everyone misses days, and the people who finish expected to."}
    ],
    ['c','No setup yet',"You do not need the notebook or an API key yet. Setup comes in Week 5 of <a href=\"#/start\">your route</a>, right after you see what a key pays for."],
    ['p',"Press “Mark chapter complete” below. <a href=\"#/start\">Your route</a> then takes you to the first story, where Anaya reads four hundred conversations from Sahaj’s chat and finds the problem you will work on."]
  ]
},

{
  id:'a1', num:'A1', part:6, curriculumTier:'reference', phase:0, prerequisites:[], nextUnits:['a2','a8'], minutes:360, labs:[],
  /* Refresher (audit plan, Phase 3b): pass 80% for the one-page summary, with what changes when AI is involved. */
  selfcheck:{"kind": "refresher", "pass": 0.8, "items": [{"q": "Which is proof of a skill, not a feeling?", "opts": ["I am good at strategy", "I wrote the strategy memo that set our Q3 roadmap", "My manager likes my ideas", "I have read many strategy books"], "a": 1, "why": "A score needs proof: something you made that another person can open and check.", "see": "Idea 1: Score yourself, with proof"}, {"q": "When may you move on from a chapter?", "opts": ["When you have read every page of the chapter and its notes at least once", "When all you made scores 2 or more, with no 0 on safety", "When a week has passed", "When one of the things you made gets the top score of 3"], "a": 1, "why": "The mastery gate checks your work, not your time spent.", "see": "Idea 3: Build first, then check if you are ready"}, {"q": "Why keep the files you build in one repository?", "opts": ["Because files take up less space there than on a laptop", "So nobody else can see them", "Because the course forbids other tools", "So all your proof is in one place"], "a": 3, "why": "One place that keeps history turns scattered work into evidence.", "see": "Idea 2: Keep all your work in one place"}, {"q": "You pick three project ideas. What must you say about each?", "opts": ["Why AI may help, and why it may not", "Which model it will use, and which company makes that model", "How much funding it needs", "Which framework is most popular"], "a": 0, "why": "Some problems are better solved without AI. Say so before you build.", "see": "Idea 4: Pick the problem you will build around", "ai": true}, {"q": "An AI feature is \"done\" when?", "opts": ["The demo works once, in front of the people who decide", "The model behind it is the newest one you can get", "It passes measured checks on real cases", "The code compiles"], "a": 2, "why": "AI answers vary. Only a score on many real cases shows it works.", "see": "Idea 3: Build first, then check if you are ready", "ai": true}, {"q": "Which of the seven job skills is new for an AI PM, compared with a classic PM?", "opts": ["Talking to users", "Writing a roadmap that other teams agree to follow", "Measuring a system whose answers vary", "Working with engineers"], "a": 2, "why": "Classic PM skills still apply. The new one is evaluating a probabilistic system.", "see": "Idea 1: Score yourself, with proof", "ai": true}], "summary": {"core": ["Score each of the seven parts of the applied AI PM job from 0 to 3, with proof for each score.", "Keep every artifact in one notebook and one repository that remembers every change.", "Build first. Move on only when everything scores at least 2 and nothing about safety, privacy or proof scores 0.", "Pick the real problem you will build around all course long."], "ai": ["Say why AI may or may not help a problem before you build anything.", "A demo that works once is not proof. AI answers vary, so you measure on many real cases.", "The new skill is judging a system whose answers vary: evaluation, not only delivery."]}},
  title:'Your learning system: role, evidence and a capstone problem',
  concept:"This chapter gives you the three things you need before you start: a score for your own skills, one place for your work, and a problem to build around. The problem comes from the messages customers type into Sahaj’s support chat.",
  takeaway:[
    'Give yourself a score for each of the seven parts of the applied AI PM job. Write proof for each score.',
    'Know where your work lives: what you write saves itself in this app, and the files you build go in one repository (an online folder that remembers every change).',
    'Plan one week of study. Build first. Then use the 0–3 score, the mastery gate (the score you must reach), to decide when to move on.',
    'Pick three project ideas. For each one, say why AI may help or may not help.'
  ],
  needs:[],
  capstone:{
    title:'Set up your workspace and name your project',
    brief:"This is your first project task. At the end you have three things: an honest picture of your skills, one place for your work, and a clear line about your project. The project is Bharat Privacy Guard, which finds and hides private details like Aadhaar and PAN numbers in English, Hindi and Hinglish text. Read <a href=\"#/project\">the project page</a> first.",
    where:'You write this one. Use a notes app, a document or paper for your scorecard. For everything else, use a repository. Here it is only folders and text files. There is no real code.',
    steps:[
      'Write a one-page scorecard of your own skills. List the seven parts of the product manager job from this chapter: discovery, strategy, technical understanding, delivery, analytics, business and leadership. Give yourself 0, 1, 2 or 3 for each. Next to each score, write one line of proof. “I have run five customer interviews” is proof. “I think I am good at this” is not.',
      'Make a repository (for example on GitHub, a website where people keep their work online). Add these folders: <code>research</code>, <code>product</code>, <code>experiments</code>, <code>evals</code>, <code>analytics</code>, <code>security</code> and <code>portfolio</code>. The next chapter, A1.5, shows each click.',
"Open <a href=\"#/decisions\">your Decision log</a> and press “Add a decision”. Write that your project is Bharat Privacy Guard, why, and what would make you change your mind.",
      "Name two other projects you thought about. For example: a tool that finds the main complaints in support messages, or a tool that spots fraud in payments. For each one, write two or three lines. Who would use it? What do they do today? Why did you not pick it?",
      'Write one paragraph that explains Bharat Privacy Guard to a friend who does not work in technology. Use your own words. Use no jargon. For an example, look at starter sentence 7 on the project page.',
      'Write one sentence on what would make you stop using AI for this project. For example: “If a plain rule can already find 99 out of 100 of these numbers, I do not need a model.”'
    ],
    done:[
      'A one-page scorecard, with a line of proof next to every score.',
      "A repository with the seven folders, and two or more entries in your Decision log.",
      'Two project ideas you did not pick, each with a reason.',
      'A one-paragraph explanation of the project. Your friend should be able to say it back to you.',
      'One sentence on what would make you drop AI for this problem.',
      "A score from 0 to 3 for each item above, using this chapter’s scale. Move on when every score is 2 or more."
    ]
  },
  check:[
    ['Can you name evidence, not confidence, for every score?',
     'Go through the scorecard line by line. If a score rests on “I think I am good at this”, lower it to 1 until you have an artifact that proves it. Honest low scores are more useful than confident high ones, because they show you where to spend your time.'],
    ['Can another person find each artifact in under two minutes?',
     'Ask a friend or colleague to find your candidate-problem list without your help. If they can’t, rename the files, or add a short <code>README.md</code> at the top of the repository that says what is where.'],
    ['What would make you reject AI for one of your candidates?',
     'Name the specific condition. For example: “If the tickets already have accurate category tags, a count in the help-desk tool solves this without AI.” If you can’t name one, you’re choosing AI before you understand the problem.']
  ],
  story:[
    ['c','On your route',"First, go through it quickly, in about twenty minutes: read it and answer the boxes. The project task at the end can wait until later."],
    ['c','Before you start',"The first pass takes about twenty minutes and needs no account. The full chapter, with the project task, takes about six hours over two or three sittings."],
    ['p',"In the story, Anaya found identity numbers in thirty-seven of four hundred conversations and made the problem her project. You now take on the same project. Before you do, you need to know three things: which skills you already have, where your work will live, and why this problem is a good one to choose. This chapter settles them in that order."],

    ['h','How this course works'],
    ['p',"Every chapter from here on has the same five steps, so you always know what comes next:"],
    ['n',[
      '<strong>Idea.</strong> One idea, in plain words.',
      "<strong>A small try.</strong> A quick example, and a counterexample (a case where the idea fails). You do both right away.",
      "<strong>The project task.</strong> A real artifact (a thing you make) for the guard: a document, an interview, a prototype (a rough first model of a product) or some code.",
      '<strong>Check yourself.</strong> Questions, and a 0–3 score for what you built.',
      "<strong>Close the sitting.</strong> Three lines: what confused you, what changed your mind, and what you will test next."
    ]],
    ['p',"The chapters come in groups, and each group answers one question about the guard. <strong>Track A</strong>, where you are now, asks whether it is worth building and what it should do. <strong>Parts I to V</strong> ask how to build it so that it works and keeps working."],
    ['p',"<strong>Track B</strong> asks how it earns money and reaches people. <strong>Track C</strong> asks how a company or a government department takes it into use. Your route mixes the groups so that each question comes up when you need its answer."],
    ['c','Note','You do not need to plan the order. <a href="#/start">Your route</a> takes you through it, one week at a time: a chapter of the book, the story, and then the chapter here that practises it.'],

    ['h','Five rules that keep the work honest'],
    ['p',"People often take shortcuts that make work look finished when it is not. These five rules apply to every chapter, and each one blocks a common shortcut."],
    ['l',[
      '<strong>Talk to real users.</strong> Personas (made-up users) written by an AI do not count as research. Interview people who really have the problem.',
      '<strong>A demo is not a launch.</strong> The final capstone needs a stable web address, and real people really using it.',
      '<strong>Track product metrics and model metrics.</strong> A metric is a number you watch. A model can score 95% on your test and still fail your users. So watch both.',
      "<strong>Ask for proof from both sides.</strong> A test can pass on a product nobody wants, and happy users can praise a product that often fails. You need both kinds of proof.",
      '<strong>Keep secrets out of notebooks and repositories.</strong> An API key is a secret password for the model; it also tells the company whom to bill. Keep it in an environment variable (a hidden setting on your computer) or your platform’s secret store.'
    ]],

    ['h','Idea 1: Score yourself, with proof'],
    ['p',"The first of the three things is you. The applied AI PM job has seven parts. You score yourself on each now and again at the end of the course, so you can see how far you came."],
    ['p','Here are the seven parts, and what each one covers.'],
    ['tb',['Area','What it covers'],[
      ['Discovery','Finding real problems by talking to users and watching them work.'],
      ['Strategy','Choosing which problem to solve, for whom, and what not to do.'],
      ['Technical fluency','Knowing AI systems well enough to weigh trade-offs (give a little here to gain a little there) with engineers.'],
      ['Delivery','Turning a decision into a spec (a written plan of what to build), a schedule and a finished product.'],
      ['Analytics','Measuring what users do, and whether a change helped.'],
      ['Business','Pricing, costs, and whether the product can earn money.'],
      ['Leadership','Getting people with different goals to agree and act.']
    ]],
    ['p',"You give each part a score from 0 to 3. Learn this scale now, because the course uses the same one for everything you make."],
    ['tb',['Score','Meaning'],[
      ['0','Nothing made, or only theory you copied.'],
      ['1','You tried, but have no proof, or nobody can repeat it.'],
      ['2','Usable: it has proof, others can review it, and others can repeat it.'],
      ['3','Ready for decisions: tested with users or data, its limits written down, and the next step clear.']
    ]],
    ['p',"Every step up the scale asks for more proof, not for more confidence."],
    ['key','A score needs proof. “I am good at strategy” is a feeling. “I wrote the strategy memo that set our Q3 roadmap (the plan of what comes first, next and later)” is proof.'],
    ['do',"Find the proof behind your strongest skill",[
      ['p',"Pick the part where you feel strongest. Write down one thing another person could look at to agree with you."],
      ['p','Now pick your weakest part. Write what proof would move you up one point.'],
      ['x',"You should have two lines. If your strongest part has no solid proof, such as a document, a result or a decision you made, give it 1, not 2."]
    ]],
    ['p',"Now put a score beside two of them, so that you have a starting point to compare with later."],
    ['try',{"id": "a1-evidence", "mins": 5, "min": 60, "about": "career", "bg": "You have just met the 0 to 3 scale, where proof counts for more than confidence. Now use it on your own work so far.", "task": "Score two parts of the job for yourself: one where you have proof, and one where you only feel confident.", "f": [["The part with proof, and its score", "Delivery: 2"], ["The proof", "Something another person could open and check"], ["The part without proof, and its honest score", "Strategy: 1, not 2"]], "after": "Here is an answer that works. <strong>Delivery: 2.</strong> Proof: I ran the rollout of a citizen-services portal across several districts. I kept the weekly status log that the department used to set go-live dates. <strong>Strategy: I would have said 2, but it is a 1.</strong> I have opinions about strategy. But I have never written one that someone else acted on. The test is simple: is there something written that another person could check?"}],
    ['c','From delivery to product','You do not start at zero. Delivery and Leadership can start at 2, with proof from your government projects: a rollout plan, a steering-committee note, or a stakeholder (someone who cares about the result) you brought round. Discovery, Strategy and Analytics are different. “I delivered what was asked” does not count there. The proof is a decision you made when nobody told you what to build, and a number you moved.'],
    ['q','I501'],
    ['p',"The scale also works backwards: it tells you which past work is worth writing down. Try it on one decision of your own."],
    ['try',{"id": "a1-owned", "mins": 6, "min": 60, "about": "career", "log": "Decisions I owned before this course", "bg": "You have just read how delivery experience carries over to product work. Interviewers will ask for a decision that was yours, so collect one now while you think about it.", "task": "Describe one decision at work that was yours to make.", "f": [["The situation", "What was going on, in one or two lines"], ["What I decided", "I decided to …"], ["What would have happened otherwise"]], "after": "Here is an answer that works. <strong>Decision:</strong> I held back go-live of a citizen-services portal by two weeks, because the payment step had failed two test runs. <strong>If I had decided otherwise:</strong> the portal would have opened on the promised date, and applicants in three districts would have been charged twice. Keep this entry. Chapter B7 asks you to turn it into an interview story."}],

    ['h','Idea 2: Keep all your work in one place'],
    ['p',"You now know where you stand. The proof you will add has to live somewhere, and that is the second thing to settle. You will make around fifty things in this course: interview notes, a strategy memo, a PRD (the document that says what to build), test sets and a working app."],
    ['p',"If they sit in many different tools, you cannot find them when you need them, for example in a job interview."],
    ['p',"So you use two places, and set them up once:"],
    ['n',[
      '<strong>This app, for your answers.</strong> Everything you type in a box saves itself. You find it all on one page: <a href="#/notebook">My answers</a>. You do not need a separate notebook.',
      '<strong>A repository, for the files you build.</strong> An online folder that remembers every change, ideally on GitHub. The first file goes in only when a chapter asks for one.'
    ]],
    ['p','Use this folder plan in the repository:'],
    ['code','/research      interview notes, market research\n/product       strategy, roadmaps, PRDs\n/experiments   notebooks and prototype code\n/evals         test sets and evaluation results\n/analytics     tracking plans and dashboards\n/security      threat models and risk registers\n/portfolio     case studies'],
    ['c','Tip','No GitHub account yet? Start with a folder on your computer or in Google Drive, with the same plan. The next page, A1.5, shows you how to move it to GitHub in about twenty minutes.'],
    ['p',"The most useful file in the repository is the <strong>decision log</strong>. Whenever you decide something in this course, it gets an entry with the date, the decision, the proof, and what would make you change your mind."],
    ['p',"You do not need to open a file for it. Boxes with the label “Goes to your Decision log” save your entry in <a href=\"#/decisions\">your Decision log</a> under the right heading. The entry you just wrote about your past job is already there."],
    ['try',{"id": "a1-first", "mins": 3, "min": 30, "about": "course", "log": "Course decisions", "bg": "You have just met the decision log: a short diary of your choices. Your first entry is easy, because it is about how you will take this course.", "task": "Write your first entry: how many hours a week will you study, and when?", "f": [["Decision", "I will study … hours a week, on …"], ["Proof", "My calendar for the last four weeks shows …"], ["What would change my mind", "I miss two weeks in a row"]], "after": "A good entry can be checked later. <strong>Decision:</strong> I will study one hour a week in month 1, on Sunday morning. <strong>Proof:</strong> my calendar shows that Sunday mornings were free for the last four weeks. <strong>What would change my mind:</strong> I miss two weeks in a row."}],
    ['do',"Make the folders your project will fill",[
      ['p',"Make the folders from the plan above, on your computer or in Google Drive. They stay empty for now, and each project task will put a file in one of them."],
      ['x',"You should now have a folder plan that anyone could follow. Test it with one question: could a stranger tell where your interview notes will go?"]
    ]],

    ['h','Idea 3: Build first, then check if you are ready'],
    ['p',"You have a place to work, so the next question is time. Your route starts at about an hour to an hour and a half a week and grows to four or five hours in capstone weeks. Split that time into four blocks and give the biggest one to building. The table shows a twelve-hour week, so shrink it to fit yours:"],
    ['tb',['Block','Hours','What you produce'],[
      ['Learn and prove','3','Experiments, notes and quiz answers'],
      ['Build','5','Something you make: a document, prototype or code'],
      ['Users and feedback','2','Interview notes, recordings (with consent), what you saw people do'],
      ['Measure and reflect','2','Metrics, a decision-log entry and the next test']
    ]],
    ['p',"End every week with something that another person could look at, and a decision written in your log."],
    ['p',"At the end of each chapter, you score what you built on the same 0–3 scale. The score you need before moving on is called the <strong>mastery gate</strong>."],
    ['key','Move on only when everything you made scores at least 2, and nothing about safety, privacy or proof scores 0.'],
    ['c','Watch out',"The gate scores what you made, not how well you understood the reading. Many people feel they understood a chapter and still have nothing that scores 2."],
    ['c','On your route',"On your first pass through Track A, you read each chapter and answer its boxes. The gate applies later, when you come back to do the project task. So a first pass never has to wait for it."],
    ['do',"Block out next week",[
      ['p',"Open your calendar and block out next week using the four blocks. Put the Build block where you have the most energy, not where it is easiest to fit."],
      ['x',"You should have four blocks that add up to the hours you really have. If the number changed, change your first entry in the Decision log too. A small plan you keep is better than a big plan you drop."]
    ]],

    ['h','Idea 4: Pick the problem you will build around'],
    ['p',"The third thing is the problem. Every chapter applies its idea to one real problem, and in this course it is already chosen: private numbers in Sahaj’s support chat. You still need to know why it is a good choice, because in a job nobody hands you the problem."],
    ['p','A good capstone problem has four things:'],
    ['l',[
      "<strong>A user you can reach.</strong> You can talk to at least five people who have this problem. For the guard, that means people who work in customer support.",
      "<strong>A task you can watch.</strong> You can see how people do it today. Farah’s agents delete the numbers by hand, when they notice them.",
      "<strong>Pain you can measure.</strong> It costs time, money or mistakes that you can count. Anaya counted thirty-seven conversations out of four hundred.",
      "<strong>A real reason AI might help.</strong> The task is about reading, writing, sorting or searching text, pictures or speech. Customers type private details in three languages and in many forms."
    ]],
    ['p',"Take the last one seriously. Many problems are better solved with ordinary software, such as a form, a rule or a search in a table of data. Saying so is part of your job as an AI PM."],
    ['do',"Argue against using AI",[
      ['p',"Pick one other problem idea. Write one sentence on why AI might help, and one on why ordinary software might be enough."],
      ['x',"You should have two sentences. If you cannot write the second one, think harder, because almost every problem has a version that needs no AI."]
    ]],
    ['p',"Now test that idea against all four points, the way Anaya did with hers."],
    ['try',{"id": "a1-candidate", "mins": 10, "min": 120, "about": "practice", "bg": "You have just picked a problem idea and weighed AI against ordinary software. Now describe one in full. Your course project stays Bharat Privacy Guard; this one is for practice.", "task": "Describe one problem you have seen people struggle with.", "f": [["Who has the problem"], ["How they do it today, and how often"], ["What it costs them", "Time, money or mistakes"], ["Why AI may help, or may not"]], "after": "Here is an example that passes. <strong>User:</strong> Farah, who leads customer support at Sahaj. <strong>Today:</strong> every Monday Farah reads about 300 messages from last week and picks the top five complaints for the product team. <strong>How often:</strong> weekly, about three hours each time. <strong>Cost:</strong> three hours of a senior person’s time, and some complaints get missed. <strong>Why AI might help:</strong> reading and grouping short, messy text is a good fit. <strong>Why it might not:</strong> if the messages already have reliable category tags, a simple count does the job, so check that first. This idea becomes Theme Finder, the second example in the course."}],
    ['q','I502'],
    ['p',"You now have a score for your skills, a plan for your week, and a problem with four good reasons behind it. What you do not have yet is a real home for the work that others can open."]
  ]
},

{
  /* GitHub basics. A1's capstone asks for a repository in week 1, and Git was
     only taught in Chapter 21, eighteen weeks later. This is the website-only
     version: no install, no command line, just enough for A1 to work. */
  id:'a1g', num:'A1.5', part:6, curriculumTier:'core', phase:0, prerequisites:['a1'], nextUnits:['a2'], minutes:20, labs:[],
  /* Check yourself (audit plan, Phase 3a): pass 80% to mark the chapter known. */
  selfcheck:{"pass": 0.8, "items": [{"q": "What does a repository keep that a folder on your laptop does not?", "opts": ["A faster copy of your files", "Only the newest version of each file", "Every earlier version, with a note on each change", "A backup that deletes old files after a month"], "a": 2, "why": "A repository is a folder that remembers. Every saved change stays in its history.", "see": "A repository: a folder that remembers"}, {"q": "You are starting your course repository. Should it be public or private?", "opts": ["Public, so employers can see it at once", "It does not matter at all", "Private for now, and public when you publish", "Public for the first week, then private"], "a": 2, "why": "Start private. Only you and the people you invite can read it. You can make it public when you publish.", "see": "A repository: a folder that remembers"}, {"q": "What is a commit?", "opts": ["One saved version, with a note on what changed", "A file that lists your passwords", "A full copy of the repository, kept on another website in case the first one fails", "A message you send to another user"], "a": 0, "why": "Each commit is one page in the repository’s diary: a saved version, its date and a note.", "see": "A commit: one saved version, with a note"}, {"q": "Which commit message will help you most a month from now?", "opts": ["update", "asdf", "final final 2", "Start the decision log"], "a": 3, "why": "A good message says what changed. Then the history reads.", "see": "A commit: one saved version, with a note"}, {"q": "On the GitHub website, how do you make a folder called research?", "opts": ["You cannot make folders on the website", "Name a new file research/notes.md", "Ask GitHub support to make it", "Install Git on your laptop first"], "a": 1, "why": "Type the folder name and a slash before the file name. The folder appears with the file in it.", "see": "A commit: one saved version, with a note"}, {"q": "You commit a file with an API key in it, then delete the file. Is the key safe now?", "opts": ["Yes. Deleting the file removes it everywhere.", "No. It is still in the history, so replace the key.", "Yes, because the repository is private and nobody else has been invited to see it.", "No, but only a public repository keeps old versions of a deleted file."], "a": 1, "why": "A repository remembers everything, even deleted files. Private does not make it safe.", "see": "What never goes in"}, {"q": "Where does your model’s API key belong?", "opts": ["In README.md, so you do not lose it", "In a private repository that only you can open", "In a commit message", "On the Connect page of this course"], "a": 3, "why": "Keys, passwords and real people’s details never go into a repository, private or not.", "see": "What never goes in"}]},
  title:'GitHub basics: a home for your work',
  concept:"You planned a set of folders in A1. This short chapter gives them a home that other people can open: GitHub, a website where people keep their work online. You make an account, a repository, your first file and your first saved version. Everything happens on the website, so there is nothing to install.",
  takeaway:[
    'Make a GitHub account and a repository. Say what a repository keeps.',
    'Add or change a file on the website. Save it as a commit (one saved version) with a clear note.',
    'Say why a key or a password must never go into a repository, even a private one.'
  ],
  needs:[
    ["The folder plan and the Decision log from A1","This chapter gives both of them a home.",'A1']
  ],
  story:[
    ['c','Before you start','You need an email address and about twenty minutes. Everything happens on the github.com website. Nothing to install. GitHub is free for everything this course asks.'],
    ['p',"You have a set of folders and a decision log. If they stay on your laptop, two things go wrong. Nobody else can open them, and when you change a file the old version is gone. Both matter here, because the project is meant to become proof for an employer."],
    ['p',"<strong>GitHub</strong> fixes both. It is a website where software teams keep their work, and where employers look to see yours."],
    ['key','A repository is a folder that remembers. It keeps every saved change, with a note on what changed and why.'],
    ['h','A repository: a folder that remembers'],
    ['p',"On GitHub, a project lives in a <strong>repository</strong>, or “repo” for short. It holds files and folders like any folder, but it also keeps every earlier version of every file."],
    ['p',"A repository can be <strong>public</strong>, so anyone can read it, or <strong>private</strong>, so only you and the people you invite can. Start private. You can make it public when you publish the project."],
    ['do','Make an account and a repository',[
      ['n',[
        'Go to <a href="https://github.com/signup" target="_blank" rel="noopener">github.com/signup</a> and make an account. Pick a username you would be happy to show an employer, such as your name.',
        'Turn on two-factor sign-in (a second check, like a code sent to your phone). Press your picture at the top right, then <strong>Settings</strong>, then <strong>Password and authentication</strong>. It keeps your work safe if your password ever leaks.',
        'Press the <strong>+</strong> at the top right, then <strong>New repository</strong>. Name it <code>ai-from-zero</code>. Choose <strong>Private</strong>. Tick <strong>Add a README file</strong>. Press <strong>Create repository</strong>.'
      ]],
      ['x','You see your new repository with one file in it, <code>README.md</code>. That file is the front page of the repository. Whatever you write in it shows below the list of files.']
    ]],
    ['h',"A commit: one saved version, with a note"],
    ['p',"The front page is there, so you can add your first real file. Every time you save a change on GitHub, you make a <strong>commit</strong>: one saved version of your files, with a short note that says what changed. The list of commits is the repository’s history."],
    ['do',"Add your decision log",[
      ['n',[
        'In your repository, press <strong>Add file</strong>, then <strong>Create new file</strong>.',
        "Name the file <code>decision-log.md</code>. In this app, open <a href=\"#/decisions\">your Decision log</a> and press “Download decision-log.md”. Open that file, copy the text, and paste it into the GitHub page.",
        'Press <strong>Commit changes</strong>. In the message box, write what you did, for example <em>Start the decision log</em>. Press <strong>Commit changes</strong> again.'
      ]],
      ['x','The file shows up in the list. Open it and press <strong>History</strong>. You see one commit, with your message and the time.']
    ]],
    ['p',"The project tasks ask you to put files in folders such as <code>research</code>. To make a folder, type its name and a slash before the file name, like <code>research/notes.md</code>, and GitHub makes it for you. To add files you already have, press <strong>Add file</strong>, then <strong>Upload files</strong>, and drag them in."],
    [
      'pred',
      {id:'a1g-history',
       short:true,
       ph:'Gone, or still there?',
       ask:'You commit a file with a line in it. Then you delete the line and commit again. Is the old line gone from the repository?',
       reveal:'No. The old line is still in the history, in the first commit. Anyone who can open the repository can find it there.',
       then:"This is what makes a repository a good home for a decision log. It is also why some things must never go into one, which is the last thing to learn here."}
    ],
    ['h','What never goes in'],
    ['p',"A repository remembers everything, so a mistake in it is hard to undo. That matters more in this course than in most, because the project is about private numbers."],
    ['c','Watch out','Never put an API key, a password or real people’s personal details into a repository. Private does not make it safe. Your model key lives on the Connect page of this app, in your browser. For the project, use the made-up starter sentences, never real customer data.'],
    [
      'try',
      {"id": "a1g-message", "mins": 2, "min": 20, "about": "case", "bg": "Each change needs a short message, and other people will read the list of messages to follow your work. Say you have added notes from your first user interview.", "task": "Write the commit message for that change.", "f": [["Commit message", "One short line"]], "after": "A good message says what changed, in a few words a stranger could follow. For example: <em>Add notes from interview 1 (support lead, Pune)</em>. A message like <em>update</em> tells nobody anything when they read the history later."}
    ],
    ['h','What you have learned'],
    ['p',"You now have a private repository with a decision log in it and a history that keeps every version. As you add files in the coming weeks, follow the folder plan from A1."],
    ['p',"Later, when you write code, you will see how engineers do the same thing from their own computer with a tool called Git. Until then, the website is all you need."]
  ]
},

{
  id:'a2', num:'A2', part:6, curriculumTier:'reference', phase:0, prerequisites:['a1'], nextUnits:['a3'], minutes:600, labs:[],
  /* Refresher (audit plan, Phase 3b): pass 80% for the one-page summary, with what changes when AI is involved. */
  selfcheck:{"kind": "refresher", "pass": 0.8, "items": [{"q": "What does \"a feature nobody finds is as useful as a feature nobody built\" teach?", "opts": ["Marketing matters more than building, so spend most of the money on it", "The weakest of finding, building and spreading sets the limit", "Build fewer features", "Good features are always found by users in the end, so just build more"], "a": 1, "why": "Map how a product is found, built and spread, then fix the weakest link.", "see": "Idea 1: Finding, building and spreading are one loop"}, {"q": "What are the four risks to check for an idea?", "opts": ["Cost, speed, scale and brand", "Design, code, test and launch", "Users, buyers, sellers and partners", "Value, usability, feasibility and viability"], "a": 3, "why": "Most failed features passed the risk the team looked at and failed one they skipped.", "see": "Idea 3: Check four risks before you build"}, {"q": "How does B2B usually differ from B2C?", "opts": ["The buyer and the user are often different people", "B2B products never need design", "B2C products have no competitors, so research matters less", "B2B users always choose and pay for the tool themselves"], "a": 0, "why": "Selling to a business means serving several people with different goals.", "see": "Idea 2: Selling to a company is different from selling to a person"}, {"q": "An AI assistant drafts your market analysis. What must you do next?", "opts": ["Publish it, since the AI has read far more about the market than you have", "Ask a second AI to agree with it", "Trace each claim to proof, or mark it as a guess", "Remove the numbers, then publish"], "a": 2, "why": "An assistant can sound sure and still be wrong. Proof decides, not tone.", "see": "Idea 4: AI can help your thinking, but cannot supply the proof", "ai": true}, {"q": "For an AI feature, which of the four risks needs a new kind of test?", "opts": ["Viability, because an AI feature is always cheap to run at any size", "Usability, because people talk to AI and need no design at all", "Feasibility: is the model good enough on real cases?", "Value, because AI always adds value"], "a": 2, "why": "You cannot know if a model does the job well enough until you measure it.", "see": "Idea 3: Check four risks before you build", "ai": true}, {"q": "Viability changes for an AI feature because…", "opts": ["every use costs tokens", "AI features cannot be sold by the month", "AI removes all running costs", "viability no longer matters"], "a": 0, "why": "Unlike most software, each AI answer costs money to produce.", "see": "Idea 3: Check four risks before you build", "ai": true}], "summary": {"core": ["Finding, building and spreading a product are one loop. Fix the weakest link.", "B2B and B2C are different jobs: in B2B, buyer, user and blocker are often different people.", "Check every idea against four risks: value, usability, feasibility and viability.", "List the hard and soft skills of the job, and where you stand on each."], "ai": ["An AI assistant can draft, but every claim must trace back to proof or be marked a guess.", "Feasibility now means measuring whether the model is good enough on real cases.", "Viability includes a running cost for every answer, so usage shapes the margin."]}},
  title:'Product sense: how products win and lose',
  concept:"You have a problem. This chapter helps you judge whether a product for it could win. You look at how products reach people, how selling to a company differs from selling to a person, and the four risks that sink most ideas. You practise on a product you know, and then use the same ideas on the guard.",
  takeaway:[
    'Map how a product is found, built and spread, and find its weakest link.',
    'Say how building for businesses (B2B) differs from building for people (B2C).',
    'Test an idea against the four risks: value, usability, feasibility and viability.',
    'Ask an AI assistant to draft an analysis. Then check every claim against proof.',
    'List the hard skills and soft skills of the applied AI PM job, and see where you stand on each.'
  ],
  needs:[['Your capstone',"You apply every idea in this chapter to the guard, and to the product closest to it.",'A1']],
  capstone:{
    title:'Take Rampart apart, and check what an AI says about it',
    brief:"Rampart is a tool that already hides private details in text, so it is the closest thing to Bharat Privacy Guard. Before you build something better, learn what Rampart does well, where it stops, and why. You use the two skills from this chapter: mapping how a product wins, and checking an AI’s analysis against proof.",
    where:'Writing only. Use Rampart’s own public description and model card (the paper that says what a model can and cannot do). No code.',
    steps:[
      'Find Rampart’s model card and its description online. Read them. Then write three things in your own words: who it is for, what it does, and which languages it was built and tested for.',
      'Map Rampart on the three links from this chapter. Discovery: how a developer finds it. Delivery: how they start using it. Distribution: how it spreads. Say which one is weakest, with one piece of proof.',
      'Find the model card’s number for how well Rampart finds personal details in Hindi written in Devanagari script. Write down the exact number. Copy the sentence it came from. The project page says it is about 14 out of 100. Say whether you found the same number.',
      'Write a teardown (a close look at how a product works) with seven headings: who it is for, the job it does, the key moment of use, friction (what slows people down), how it makes money, its moat (what protects it from copies), and one improvement. Under “moat”, say what its language coverage protects it from, and what it does not.',
      'Ask an AI assistant to write a teardown of Rampart. Go through it line by line. Mark each claim: supported (you found proof), unsupported (no proof either way) or wrong (the proof says the opposite).',
      'Rewrite the AI’s teardown using only claims you can back up. At the bottom, write one sentence on which claim you were most tempted to believe without checking.'
    ],
    done:[
      'Your teardown, with seven headings.',
      'The exact Hindi-script number from the model card, with the sentence it came from.',
      'The AI’s teardown, with every claim marked supported, unsupported or wrong.',
      'Your fixed version, and the one sentence about the claim you almost believed.',
      "A score from 0 to 3 for each item above, using this chapter’s scale. Move on when every score is 2 or more."
    ]
  },
  check:[
    ['Why can a technically good feature fail in distribution?',
     'Because users have to find it, understand it and make it a habit. Say a feature works perfectly, but it sits three clicks deep in a settings menu. Or it needs a new behaviour that nobody is prompted to try. Either way, nobody uses it. Distribution is a design problem, not just a marketing one.'],
    ['Give one B2B and one B2C trade-off that would change the roadmap.',
     'B2B: a large customer needs an audit log before their security team will approve the contract. So the audit log jumps ahead of features that users asked for. B2C: many people drop off during onboarding. So shortening sign-up beats a new feature, because every user you lose in the first minute never sees the feature at all.'],
    ['What evidence would disprove your improvement idea?',
     'Name it before you build. For example: “If fewer than one in five users who see the new summary button try it within a week, the problem is not discoverability.” An idea with no evidence that could disprove it is just an opinion.']
  ],
  story:[
    ['c','On your route',"First, go through it quickly, in about twenty minutes: read it and answer the boxes. The project task at the end can wait until later."],
    ['c','Before you start',"The first pass takes about twenty minutes. The full chapter takes about ten hours, over three or four sittings. For the exercises, pick one product you use often and know well, such as Notion, Spotify, Swiggy, Slack or Canva."],
    ['p',"You have a problem worth solving: customers type identity numbers into Sahaj’s chat. In the story, Imran asked Anaya whether a tool for it would work as a product. He had seen good tools fail. This chapter gives you the questions he used."],
    ['p',"There are five ideas. You try each one first on a product you already use, because you can see all of it from the outside. The guard does not exist yet, so it is harder to judge. The project task then asks the same questions about Rampart, the guard’s closest rival."],

    ['h',"Idea 1: Finding, building and spreading are one loop"],
    ['p','Think of an app on your phone that you love. Before you used it, someone had to decide to build it. Someone had to build it well. And someone had to make sure you found it. Those are three jobs, and a product manager owns all three.'],
    ['p',"They have names. <strong>Discovery</strong> is working out what to build. <strong>Delivery</strong> is building it. <strong>Distribution</strong> is getting it to people and keeping them. Each stage answers a different question:"],
    ['tb',['Stage','The question it answers','Typical work'],[
      ['Discovery','Should we build this?','Talking to users, looking at data, rough prototypes, testing ideas'],
      ['Delivery','Are we building it well?','Specs (written plans), scheduling, working with engineers, quality'],
      ['Distribution','Will people find it, use it and keep using it?','Onboarding (the first steps for a new user), pricing, channels, sales, adoption']
    ]],
    ['p',"The three form a loop. What you learn in distribution, such as who stays and who leaves, tells you what to look for in the next round of discovery."],
    ['p',"A product usually fails at the weakest of the three. For example, a team builds an excellent meeting summariser, tests it with care and ships it, and almost nobody uses it. In interviews they learn that most users never noticed the small icon."],
    ['key','A feature nobody finds is as useful as a feature nobody built.'],
    ['do',"Find the weakest link in a product you know",[
      ['p',"For your chosen product, write one sentence each on how it is found, built and spread. Then say which one is weakest."],
      ['x',"You should have three sentences and a verdict. For the weakest link, name what you saw that made you think so, such as a confusing sign-up or a feature you found only by accident."]
    ]],
    ['q','I503'],

    ['h',"Idea 2: Selling to a company is different from selling to a person"],
    ['p',"How a product spreads depends on who chooses it. Compare a food delivery app on your phone with the expense software your company uses. You picked the first one yourself, and someone else picked the second for you."],
    ['p',"<strong>B2C</strong> (business to consumer) products are sold to single people. <strong>B2B</strong> (business to business) products are sold to companies. The table shows how the PM’s work changes. Notice how often the B2B answer has more people in it."],
    ['tb',['','B2C','B2B'],[
      ['Who pays','The user','A budget owner, often not the user'],
      ['Who can block the sale','Almost nobody','IT, security, legal and procurement (the buying office)'],
      ['Number of customers','Thousands to millions','Tens to thousands'],
      ['How decisions are made','Mostly from usage data','Usage data plus direct customer requests'],
      ['What drives growth','Onboarding, habit and word of mouth','Sales, integrations (links to other tools) and renewals'],
      ['What AI adds','Speed and delight, but mistakes spread fast','Productivity, but only with data controls, admin settings and audit logs (a record of who did what)']
    ]],
    ['p','In B2B, one large customer can change your roadmap. Say their security team needs single sign-on (one login for many tools) before they sign. Then single sign-on moves up your list, even if no user asked for it.'],
    ['c','Watch out','In B2B, the person who loves your product in a demo is often not the person who approves the buying. So always ask: who pays, who uses, and who can say no?'],
    ['do',"Decide which kind the guard is",[
      ['p',"Is Bharat Privacy Guard B2B or B2C? Write down who pays, who uses it, and who could stop the purchase. You will need these three names when you choose people to interview in the next chapter."],
      ['x',"You should have three names or roles. At Sahaj, the founders pay, Farah’s agents use it, and Lakshmi in compliance can say no. If who pays and who uses are the same person, you are probably looking at B2C."]
    ]],
    ['q','I504'],

    ['h',"Idea 3: Check four risks before you build"],
    ['p',"You now know who has to say yes. Each of them can say no for a different reason, and those reasons fall into four groups. People call it “product sense” when someone checks all four before building."],
    ['n',[
      '<strong>Value.</strong> Will people choose it over what they do today?',
      '<strong>Usability.</strong> Can they work out how to use it without help?',
      '<strong>Feasibility.</strong> Can we build it with the time, skills, data and money we have?',
      '<strong>Viability.</strong> Does it work for the business: income, cost, law and brand?'
    ]],
    ['p',"For AI features, feasibility has one more question: <strong>is it right often enough for this job?</strong> A model that is right 80% of the time is fine for suggesting headlines and not fine for drafting contracts. The same accuracy can work for one job and fail for another."],
    ['p',"AI also changes viability, because it costs money every time it runs. An ordinary feature costs almost nothing per click. So you need to know how often people will use it and what you can charge."],
    ['key','Check all four risks. Most failed features passed the one the team looked at, and failed one they skipped.'],
    ['do',"Run the four checks on one improvement",[
      ['p',"Think of one improvement for your chosen product. For each of the four risks, write one line: what could go wrong, and how you would find out cheaply."],
      ['x','You should have four lines. The best answers name a cheap test. For example, a prototype test with five users for usability, or a spreadsheet of cost per use for viability.']
    ]],
    ['q','I505'],

    ['h',"Idea 4: AI can help your thinking, but cannot supply the proof"],
    ['p',"Checking four risks takes research, and an AI assistant makes that faster. It drafts documents, sums up long notes, suggests questions and criticises your plans."],
    ['p',"It also has one big limit. It writes text that sounds right, with no proof behind it. It cannot interview your users, and what it says about your market is an average of what it has read."],
    ['p','So use this rule for anything an AI writes for you:'],
    ['key','Every claim must trace back to proof, or be marked as a guess.'],
    ['p',"For example, an assistant writes: “Users abandon Swiggy checkout because of high delivery fees.” It may be true, but nothing shows that it is. Mark the claim <em>unsupported</em>, and note what would settle it, such as checkout data or five interviews."],
    ['do',"Catch an AI guessing",[
      ['p','Ask an AI assistant: “Why do people stop using [your product]?” Copy its answer into your notes. Then label each claim <em>supported</em>, <em>unsupported</em> or <em>wrong</em>.'],
      ['x',"Most claims will turn out unsupported, which is normal. The assistant fills gaps with believable guesses, and your job is to know which claims are guesses."]
    ]],
    ['try',{"id": "a2-annotate", "mins": 8, "min": 100, "about": "case", "bg": "You have just asked an AI why people stop using a product, and marked each claim. Now take one claim that had no proof and see how you would check it.", "task": "Pick one claim from its answer and check it.", "f": [["The claim"], ["Supported or not", "Supported, unsupported or cannot tell"], ["The cheapest way to find out"]], "after": "A good answer: <strong>Claim:</strong> “Users leave because the free tier is too limited.” <strong>Label:</strong> unsupported. <strong>Proof needed:</strong> do people who hit the free-tier limit leave more often than those who do not? <strong>How to get it:</strong> ask five people who stopped using the product what they were doing in their last week. Or, if you have the data, compare churn (how many leave) for users who hit the limit and users who did not."}],

    ['h',"Idea 5: List the skills this work needs"],
    ['p',"You have used four ideas to judge a product. Using them every day takes certain skills, so compare the list with the score you gave yourself in A1."],
    ['p',"The job needs two kinds of skill. You can practise and test hard skills, like reading data. Soft skills are about working with people."],
    ['tb',['Hard skills','Soft skills'],[
      ['Writing specs and acceptance criteria (the checks a finished piece must pass)','Explaining trade-offs clearly'],
      ['Reading data and basic SQL (a way to ask questions of a table of data)','Getting agreement without authority'],
      ['Building and running evaluations (tests that check how good the answers are)','Choosing what comes first when you lack information'],
      ['Making a prototype without engineers','Listening well in interviews'],
      ['Cost and pricing arithmetic','Saying no, and explaining why']
    ]],
    ['p',"AI products add one thing to both columns: being at ease with <strong>probabilistic behaviour</strong>. An AI feature does not give the same answer every time. You must measure how much it varies, plan for it, and explain it to people who expect software to be predictable."],
    ['do',"Add the skills to your scorecard",[
      ['p','Add a “hard skills” and a “soft skills” part to the scorecard you made in A1. Give yourself 0 to 3 for each skill in the table above. Write your proof next to each score.'],
      ['x',"You should have ten scored skills. Circle the two lowest and practise those on purpose in the chapters ahead."]
    ]],

    ["q", "I653"],
    ["q", "I654"],
    ['h','What you have learned'],
    ['p',"You can now look at any idea and ask four things. How will people find it, and will they keep using it? Who pays, who uses it and who can say no? Which of the four risks is it most likely to fail? Is each claim about it proved, or only a guess?"],
    ['p',"For the guard, almost every answer is still a guess. You can say who might want it, but nobody outside Sahaj has told you so."]
  ]
},

{
  id:'a3', num:'A3', part:6, curriculumTier:'reference', phase:0, prerequisites:['a2'], nextUnits:['a4','a7','b2','b6'], minutes:840, labs:[],
  /* Refresher (audit plan, Phase 3b): pass 80% for the one-page summary, with what changes when AI is involved. */
  selfcheck:{"kind": "refresher", "pass": 0.8, "items": [{"q": "Which interview question gives the strongest proof?", "opts": ["Would you use a tool that did this?", "How much would you pay for it?", "Do you think this is a good idea?", "Tell me about the last document you checked."], "a": 3, "why": "True stories about the past are strong proof. Guesses about the future are weak.", "see": "Idea 1: Ask about the past, not about your idea"}, {"q": "What is a jobs-to-be-done statement?", "opts": ["What the user is trying to get done, and when", "A list of the features that users asked for most often in interviews", "A job description for the team", "The price the user would pay"], "a": 0, "why": "It describes the progress the user wants, not your solution.", "see": "Idea 2: Describe the job users are trying to get done"}, {"q": "A persona line has no interview number next to it. What do you do?", "opts": ["Keep it if it sounds right", "Ask the team to vote on it", "Delete it", "Mark it as a key insight"], "a": 2, "why": "Every line of a persona must point back to an interview note.", "see": "Idea 4: Personas and journey maps sum up your proof"}, {"q": "You let an AI summarise your five interviews. What must you check?", "opts": ["That the summary is short enough for a busy person to read", "That it sounds confident", "That each point is in the interview notes", "Nothing; summaries are always faithful"], "a": 2, "why": "A model can add a smooth point nobody said. Trace each one back.", "see": "Idea 4: Personas and journey maps sum up your proof", "ai": true}, {"q": "For an AI feature, which extra thing should discovery find out?", "opts": ["How costly a wrong answer is for the user", "Which model the user prefers", "Whether the user likes talking to chatbots in general", "How many tokens a normal user is likely to need in a week"], "a": 0, "why": "An AI feature will sometimes be wrong. The cost of that shapes the whole design.", "see": "Idea 5: Write the problem, list your guesses, test the scariest", "ai": true}, {"q": "Which assumption is usually the scariest to test first for an AI product?", "opts": ["That users will like the colours and find the screens easy on the eye", "That the logo is memorable", "That the team can write a PRD", "That the model can do the task on real inputs"], "a": 3, "why": "If the model cannot do the job, nothing else matters. Test it early.", "see": "Idea 5: Write the problem, list your guesses, test the scariest", "ai": true}], "summary": {"core": ["Ask people what they did in the past, not what they think of your idea.", "Write the user’s job in one line, and use the five whys without forcing one cause.", "Personas and journey maps sum up proof: every line points to an interview note.", "Write the problem in two sentences, list your guesses, and test the scariest first."], "ai": ["Check an AI summary of interviews against the notes; models add smooth points nobody said.", "Find out how costly a wrong answer is for the user, and how they would notice it.", "The scariest assumption is often whether the model can do the task on real inputs."]}},
  title:'User discovery: interviews, jobs and problem statements',
  concept:"The four risks from A2 begin with “do people want this?”, and only people can answer that. You learn to ask them about what they really did, and you talk to five of them. Then you turn their words into three short pages: a one-line job statement, a persona and a problem brief.",
  takeaway:[
    'Ask people what they did in the past. Do not ask for opinions, and do not ask them to guess the future.',
    'Write down what users are trying to get done, in one line. This is called a jobs-to-be-done statement.',
    'Keep asking “why?” to find what causes a problem. This is called the five whys. Do not squeeze everything into one cause.',
    'Build personas and journey maps (a drawing of the steps a user goes through). Every line must point back to an interview note.',
    'Write the problem in two sentences. List your guesses (assumptions). Test the scariest guess first.'
  ],
  needs:[['Who pays, who uses and who can block a sale','You need this to pick the right people to interview.','A2'],
         ['Every claim needs proof','Interviews are where you collect that proof.','A2']],
  capstone:{
    title:'Interview five people and write up what you learned',
    brief:"Until now, the guard is only your idea. Now you find out whether other people really have the problem. You ask what they did, not what they might do, and turn the answers into a short problem statement that the next chapters build on.",
    where:'You only write. You talk to real people, then you write a summary. You do not write any code.',
    steps:[
      'Pick five people, one from each group. One: a developer who works with things users type in. Two: someone in a compliance or legal job (the person who checks that rules are followed). Three: a support agent who has seen customers type personal details into a chat. Four: an ordinary user of Indian websites and apps. Five: a founder who had to choose whether to build or buy privacy tools. Do not use an AI to play any of them.',
      'Write three to five screening questions. These are short questions that show if a person really belongs to the group. For the support agent, ask: “In the last month, how many times did a customer type an ID number into a chat with you?”',
      'Write twelve interview questions. Ask only about the past, like “Tell me about the last time…”. If a question hints at the answer, such as “Don’t you find it annoying when…?”, rewrite it.',
      'Talk to each person for about thirty minutes. Write down six things for each: their exact words, the steps they follow today, any workaround (a trick they use to get by), how often the problem happens, how bad it is, and what they spend on it.',
      'Write a short profile for each of the five people. Every sentence must point to one interview note, like “(interview 3)”. Do not write anything that nobody told you.',
      'Write the problem in two sentences. Say who has the problem, what it costs them, and what proof you have. Then list your guesses (assumptions) and mark the scariest one. Say what you will do this week to test it.',
      'Write at least one thing you expected that the interviews proved wrong. Then say what you changed because of it.'
    ],
    done:[
      'Your screening questions and your twelve interview questions.',
      'Notes from five interviews with real people.',
      'Five short profiles. Every sentence points to an interview note.',
      'A two-sentence problem statement, and a list of guesses (assumptions) with the scariest one marked.',
      'One thing you expected that was wrong, and what you changed because of it.',
      "Give each item above a score from 0 to 3, using the scale in this chapter. Move on when every score is at least 2, and no proof item scores 0."
    ]
  },
  check:[
    ['Did you interview five real people, rather than AI-generated users?',
     "If any “interview” was with an AI playing a user, it doesn’t count. An AI gives you the average answer, and the average is exactly what you’re trying to get past. Find real people through your network, LinkedIn, communities, or the places where the guard’s users work."],
    ['Can every line of your persona be traced to your notes?',
     'Go through the persona line by line, and write the interview number next to each claim. Delete any line you can’t trace. A short persona backed by evidence is better than a long one built on guesses.'],
    ['What did you learn that changed one of your assumptions, or killed it?',
     'If nothing changed, one of two things happened. Either you asked leading questions, or you weren’t listening for surprises. Read your notes again, and look for anything that didn’t fit what you expected. That’s usually your most valuable finding.']
  ],
  story:[
    ['c','On your route',"First, go through it quickly, in about twenty minutes: read it and answer the boxes. The project task at the end can wait until later."],
    ['c','Before you start',"The first pass takes about twenty minutes. Doing it all takes about 14 hours over a week or two, because finding people and fixing a time to talk is slow. So start asking people on day one, and plan 30-minute talks."],
    ['p',"At the end of A2, almost every claim about the guard was marked as a guess. This chapter is about turning guesses into proof, and most proof comes from talking to users."],
    ['p',"In the story, Anaya’s first talk with Farah brought only polite agreement. That happens to most people the first time. So first you learn to ask questions that bring honest answers, and then you turn what you hear into a few short pages your team can use."],

    ['h','Idea 1: Ask about the past, not about your idea'],
    ['p',"Think of telling your mother about your business idea. She will almost surely say it is wonderful, because she loves you and wants to be kind."],
    ['p',"Users in an interview do the same. If you ask what they think of your idea, they stay polite and say it sounds useful, and you learn nothing."],
    ['p',"A short book, <em>The Mom Test</em> by Rob Fitzpatrick, shows a way out. The aim is to ask questions that even your mother could not answer with a kind lie. The book has three rules:"],
    ['n',[
      '<strong>Talk about their life, not your idea.</strong>',
      '<strong>Ask about specific things they did in the past, not what they might do in the future.</strong>',
      '<strong>Talk less and listen more.</strong>'
    ]],
    ['p',"The example for these rules is Farah, the support lead at Sahaj. Each customer conversation is saved as a <strong>ticket</strong>. Every Monday Farah reads the week’s tickets and writes a short report on the biggest complaints. You are thinking of building a tool that sorts the tickets into themes for her."],
    ['c','Why a second example',"The story uses this method for Bharat Privacy Guard. Here you see it used for the other tool around the same chat, <strong>Theme Finder</strong>, which writes Farah’s weekly report. Both tools serve the same people, so what you learn from Farah helps with both. In the project task you use the method on the guard."],
    ['p',"Here are four questions you might want to ask Farah. Next to each is a better version:"],
    ['tb',['Instead of','Ask'],[
      ["Would you use a tool that groups support tickets into themes?","Tell me about the last time you prepared the weekly report. What did you do first?"],
      ['How much would you pay for this?','What do you use for this today? What does it cost you?'],
      ["Isn’t it frustrating to read hundreds of tickets?","What was the hardest part of last week’s report?"],
      ['Do you think AI could help here?','Have you tried anything to speed this up? What happened?']
    ]],
    ['p','Look at the third question in the left column. It hints at the answer you want. People like to agree with whoever asks. A question like this is called a <strong>leading question</strong> (it leads the person to your answer).'],
    ['p',"The questions in the right column all ask about something that already happened. It is hard to be polite about that, so the person just tells you what they did."],
    ['key','What people think will happen is weak proof. True stories about the past are strong proof.'],
    ['c','From delivery to product','You have run requirement workshops with departments. Keep that skill. Here is the change. A requirement is what someone asked for. Discovery is what they did last Tuesday. Ask an officer to walk you through the last time a file got stuck, one step at a time. You will hear what the requirements document never said.'],
    ['do',"Turn three questions about the future into the past",[
      ['p',"Write three questions you might ask about the guard, such as “Would you use a tool that hides ID numbers?” Then rewrite each one to ask about something the person did in the past."],
      ['x',"You should have three pairs, a before and an after. Check each new question with this test: could the person answer with a story about something that really happened? Keep the good ones, because you use them in your five interviews."]
    ]],
    ['q','I506'],
    ['q','I507'],

    ["h", "Finding people to ask, and a form to send before the call"],
    ["p", "Good questions need the right person, and some preparation. A <strong>workflow questionnaire</strong> is a short form you send before the call. It asks the person to list the steps they follow today, the tools they use, and where they get stuck. The live hour can then go on “why”, not on “what do you do?”."],
    ["p", "A <strong>customer advisory board</strong> is a small group of customers who agree to meet you every quarter, for example five operations leads from five companies. They see early drafts and tell you which problems keep coming back. Use them as a source of patterns, not as a vote. Five friendly customers can sound like the whole market, and they are not."],
    ["key", "Ask for a person’s steps before you ask for their opinions."],
    ["q", "I638"],
    ['h','Idea 2: Describe the job users are trying to get done'],
    ['p',"Now suppose the interviews are done. You have pages of stories, and you need to say what these people want. Think why someone orders food on an app at ten at night. They do not want the app. They want a hot meal without cooking."],
    ['p',"Your users are the same. They want to get something done, and a product is one way to do it. This idea is called <strong>jobs to be done</strong>: people “hire” a product to do a job for them."],
    ['p','You can write a job as one sentence, in this form:'],
    ['code','When [situation], I want to [motivation], so I can [outcome].'],
    ['p',"Here is Farah’s job:"],
    ['p','<em>When I prepare the Monday report, I want to see the week’s biggest problems without reading every ticket, so I can tell the product team what to fix first.</em>'],
    ['p',"The sentence never names your tool. It gives the moment, what Farah wants, and why she wants it. That is useful, because it stays true whichever tool you build."],
    ['p',"Jobs also explain why people switch to a new product, or do not. Four forces are at work. Two pull towards change and two pull back:"],
    ['tb',['Force','Direction','Example'],[
      ['Push of the current situation','Towards change','“Reading 300 tickets takes my whole morning.”'],
      ['Pull of the new solution','Towards change','“A summary I could check in ten minutes.”'],
      ['Anxiety about the new solution','Against change','“What if it misses something important?”'],
      ['Habit of the present','Against change','“I know my spreadsheet. It works.”']
    ]],
    ['p',"People switch only when the first two are stronger than the last two. For AI products, worry is often the biggest force, because users fear wrong answers."],
    ['do',"Write the job the guard is hired for",[
      ['p',"Write a job statement for the guard, from the side of one person who would use it. Then write one example for each of the four forces."],
      ['x','You should have one sentence in the “When… I want to… so I can…” form, and four short lines. If you do not know the worry force yet, write it as a question to ask in your interviews.']
    ]],

    ['h','Idea 3: Ask “why” to find causes, but don’t force one answer'],
    ['p',"A job statement tells you what people want. It does not tell you what stops them getting it today. A doctor who sees a fever asks what is causing it, and product problems need the same question."],
    ['p',"The <strong>five whys</strong> is a simple way to get from a sign to its causes. You ask “why?” after each answer. Here it is for Farah:"],
    ['n',[
      'Important themes get missed in the weekly report. <em>Why?</em>',
      'The support lead does not have time to read every ticket. <em>Why?</em>',
      'There are twice as many tickets this year, but the team did not grow. <em>Why?</em>',
      "The company started serving two new states."
    ]],
    ['p',"This helps, but it has a trap. One neat chain makes it look as if there is only one cause, and real problems usually have several."],
    ['p',"Themes might also be missed because two agents label the same kind of ticket in different ways. Or the report template (the fixed shape of the report) may have no room for new issues."],
    ['c','Watch out','Do not stop at the first chain that sounds right. After a few whys, ask: “What else could cause this?” Then draw the causes as a tree with branches, not as one straight line.'],
    ['do',"Find a second cause",[
      ['p',"Take the guard’s problem: private numbers end up in the chat. Ask “why?” three to five times. Then go back to the first answer and look for one more cause."],
      ['x',"You should have a short tree with at least two branches. Mark which causes you have proof for, and which are guesses you will check in your interviews."]
    ]],

    ['h','Idea 4: Personas and journey maps sum up your proof'],
    ['p',"You now have stories, a job and some causes, spread over many pages of notes. Your team will not read them all, so you need a short version that they can trust."],
    ['p',"Two tools are common. A <strong>persona</strong> describes one kind of user: their goals, their workflow (the steps they follow today to get the work done) and their pains. A <strong>journey map</strong> draws those steps, and shows what the person does, thinks and feels at each one."],
    ['p',"Both are useful only as <strong>summaries of proof</strong>. A persona written before any interviews is a guess that looks like research. One made by an AI is worse, because it is full of detail that nobody ever said."],
    ['p','So put a source on every line. For example:'],
    ['code','Priya, support lead (interviews 1, 3, 4)\n- Prepares the weekly report every Monday morning   [1, 3, 4]\n- Reads about 300 tickets; skims most of them        [1, 4]\n- Worries most about missing a new, fast-growing issue [3]\n- Uses a spreadsheet with manual tags               [1, 3]'],
    ['p','The numbers in brackets are interview numbers. Anyone on your team can see where each line came from, and check it.'],
    ['key','If a persona line has no interview number, delete it.'],
    ['do',"Draw a first journey map for the guard",[
      ['p',"Draw the journey of a customer who types a private number into a chat, in four to six steps. For each step, write what they do and one pain. Leave a blank for the interview number and fill it in after your interviews."],
      ['x','You should have four to six steps. If a step is still blank after five interviews, that blank shows a hole in your research.']
    ]],
    ['q','I508'],

    ["h", "Label every line: finding or hypothesis"],
    ["p", "The same care applies to every line of your notes. They hold two kinds of lines. A <strong>finding</strong> is something a person said or did, with a name and a date. A <strong>hypothesis</strong> is your explanation of it. “Meena cancelled twice in March after her call dropped” is a finding. “Customers want offline mode” is a hypothesis."],
    ["p", "The trouble starts when a summary mixes them. A guess dressed as a finding becomes a roadmap item, and nobody remembers where it came from. So tag each line, and write the evidence beside it: who said it, when, and how many of how many people."],
    ["l", ["<strong>No quote, no finding.</strong> If you cannot point to a note, leave a visible gap and call it a hypothesis.", "<strong>Count, do not say “many”.</strong> “Two of seven mentioned poor signal” is a finding. “Many users have signal problems” is not.", "<strong>Say what would change your mind.</strong> For each hypothesis, name the one next question that could show it wrong."]],
    ["pred", {"id": "a3-finding", "short": false, "ph": "One part is a finding, one is a hypothesis", "ask": "Your notes say: “Customers want offline mode.” In your seven interviews, two people each mentioned a dropped call once. Which part of that sentence is a finding, and which is a hypothesis?", "reveal": "Finding: two of seven people mentioned a dropped call. Hypothesis: that they want offline mode. Offline mode is one possible fix, not something anyone asked for. The next interview should ask what the person did when the call dropped."}],
    ["key", "A finding can be checked by someone else. A hypothesis stays your idea until someone else’s evidence agrees with it."],
    ["q", "I636", "I637"],
    ['h','Idea 5: Write the problem, list your guesses, test the scariest'],
    ['p',"With findings and guesses separated, you can say clearly what the problem is. Write it as a <strong>problem statement</strong>, in this form:"],
    ['code','[User] needs a way to [job] because [evidence of pain].\nToday they [workaround], which costs [measure].'],
    ['p',"Next, list your <strong>assumptions</strong>. These are the guesses that must be true for your solution to work. Here they are for Farah’s weekly report:"],
    ['l',[
      'Support leads trust an AI summary enough to act on it.',
      'Ticket text has enough detail to find the theme.',
      'The product team reads the weekly report.',
      'The company lets ticket data go to an AI provider (the company that runs the AI model).'
    ]],
    ['p','You cannot test everything at once. So rank each guess on two questions. First, how bad is it if the guess is wrong? Second, how unsure are you about it?'],
    ['p','The guess that would hurt most, and that you are least sure of, is your <strong>riskiest unknown</strong>. Test that one first.'],
    ['p',"In this list, the last guess may be the riskiest. If the company’s rule forbids sending ticket data outside, nothing else matters. It is also cheap to check, because one email to the security team will tell you. The guard faces the same guess, and Lakshmi raises it in the next story."],
    ['try',{"id": "a3-problem", "mins": 10, "min": 120, "about": "project", "bg": "You have just learned to rank your guesses and test the riskiest first. Now do it for your project. If you have not interviewed anyone yet, use what Anaya heard in the story.", "task": "Write the problem, then the guess that worries you most.", "f": [["Who needs what, and why", "… need a way to …, because …"], ["Three guesses that must be true"], ["The riskiest one, and how I would test it"]], "after": "Here is a strong answer for Theme Finder. <strong>Problem:</strong> Support leads like Farah need a way to see the week’s top issues. Right now they skim 300+ tickets, and they say they miss new problems (interviews 1, 3, 4). Today they tag tickets by hand in a spreadsheet, which takes about three hours each Monday. <strong>Assumptions:</strong> (1) Leads will act on an AI summary. (2) Ticket text has enough detail. (3) The company allows ticket data to go to an AI provider. <strong>Riskiest:</strong> number 3. If it’s false, the product can’t exist. And one email to the security team can answer it this week."}],

    ['h','What you have learned'],
    ['p',"You can now find out what users really need. You ask what they did, describe the job they want done, look for more than one cause, and keep an interview number beside every line."],
    ['p',"For the guard, that gives you a problem in two sentences, a list of guesses, and one scary guess to test first."],
    ['p',"The proof has one limit. It comes from five people, and five stories cannot tell you how many others have the same problem."]
  ]
},

{
  /* Spreadsheet basics. A4 sizes a market and Chapter 15 costs a feature in a
     spreadsheet, and nothing taught the formulas they use. The sheet sits in
     the text, right where the steps use it. */
  id:'a4s', num:'A3.5', part:6, curriculumTier:'core', phase:0, prerequisites:['a3'], nextUnits:['a4'], minutes:20, labs:[],
  /* Check yourself (audit plan, Phase 3a): pass 80% to mark the chapter known. */
  selfcheck:{"pass": 0.8, "items": [{"q": "What does the cell address C5 mean?", "opts": ["Row C, column 5", "The fifth sheet in the file", "Column C, row 5", "Cell number 35"], "a": 2, "why": "Columns have letters and rows have numbers.", "see": ""}, {"q": "B2 holds 300 and B3 holds 52. What does a cell with =B2*B3 show?", "opts": ["B2*B3", "352", "15600", "300"], "a": 2, "why": "A cell that starts with = shows the answer, not what you typed. 300 × 52 = 15600.", "see": "A formula starts with ="}, {"q": "What does =SUM(D2:D6) add up?", "opts": ["Every cell from D2 down to D6", "D2 and D6 only", "Columns D, E and F", "The first six rows of the sheet"], "a": 0, "why": "A colon makes a range: a block of cells from the first to the last.", "see": "Adding up: SUM and ranges"}, {"q": "How do you take 12% of the number in B4?", "opts": ["=B4+12", "=12%B4", "=B4/12", "=B4*12%"], "a": 3, "why": "12% is the same as 0.12, so multiply by it.", "see": "Percentages and rounding"}, {"q": "What does =ROUND(B4/7, 1) do?", "opts": ["Rounds B4 to the nearest 7", "Divides B4 by 7 and keeps one place after the decimal point", "Divides B4 by 1, seven times", "Shows the first seven digits of B4"], "a": 1, "why": "The first part is the sum. The second part says how many places to keep.", "see": "Percentages and rounding"}, {"q": "Why type each guess once, in its own cell, and make every total a formula?", "opts": ["It makes the sheet look neater", "So one change updates every total", "Formulas are quicker to type than numbers", "A sheet cannot store numbers inside a formula"], "a": 1, "why": "Estimates rest on guesses. A good sheet lets you change one and watch every total follow.", "see": ""}, {"q": "9,000 firms would each pay ₹1,20,000 a year, and you could win 2% of the market. What is your share?", "opts": ["₹108 crore", "₹21.6 lakh", "₹1.08 crore", "₹2.16 crore"], "a": 3, "why": "9,000 × ₹1,20,000 = ₹108 crore for the whole market. 2% of that is ₹2.16 crore.", "see": "A small estimate, the way A4 builds one"}]},
  title:'Spreadsheet basics: the formulas this course uses',
  concept:"To say how many people have a problem, you need a small sum that you can change as you learn more. A spreadsheet is the right tool for it. This short chapter teaches the few formulas you need: cells, a formula, SUM, percentages and ROUND. The sheet is right here on the page.",
  takeaway:[
    'Point to a cell by its address, like B2, and write a formula that uses it.',
    'Add up a column with SUM. Work with percentages and ROUND.',
    'Build a small estimate that changes by itself when you change one number.'
  ],
  needs:[
    ['The numbers from A3',"The examples use Farah’s numbers from A3, such as three hundred tickets a week. All the maths you need is adding and multiplying.",'A3']
  ],
  story:[
    ['c','Before you start','You need nothing else. The sheet you work in is on this page, and it is saved with your progress. Google Sheets and Excel use the same formulas, so all of this works there too.'],
    ['p',"A spreadsheet is a grid of boxes called <strong>cells</strong>. Columns have letters and rows have numbers, so every cell has an address, like a seat number in a cinema: <code>B2</code> is column B, row 2."],
    ['p',"This course uses one because its numbers change. In the next chapter you estimate a market, and later the cost of running the guard. Both rest on guesses. In a good sheet you change one guess and every total changes with it."],
    ['key','Type each number once, in its own cell. Make every total a formula that points at those cells. Then changing one number updates everything.'],
    ['h','Your sheet'],
    ['p',"Use this sheet for the whole chapter. Click a cell to type in it, and press Enter to move down."],
    ['sheet','A3.5 Spreadsheet basics'],
    ['h','A formula starts with ='],
    ['p',"When a cell starts with <code>=</code>, the sheet shows the answer and not what you typed. <code>=B2*B3</code> means “B2 times B3”. Use <code>+</code> to add, <code>-</code> to take away, <code>*</code> to multiply and <code>/</code> to divide."],
    ['do',"Work out Farah’s tickets for a year",[
      ['n',[
        'In <code>A2</code> type <em>Tickets a week</em>. In <code>B2</code> type <code>300</code>.',
        'In <code>A3</code> type <em>Weeks a year</em>. In <code>B3</code> type <code>52</code>.',
        'In <code>A4</code> type <em>Tickets a year</em>. In <code>B4</code> type <code>=B2*B3</code>.'
      ]],
      ['x','<code>B4</code> shows <code>15600</code>. Now change <code>B2</code> to <code>450</code>. <code>B4</code> changes to <code>23400</code> by itself.']
    ]],
    [
      'pred',
      {id:'a4s-typed',
       short:true,
       ph:'What goes wrong?',
       ask:'Someone works out 300 × 52 on a calculator. They type <code>15600</code> into <code>B4</code> instead of the formula. What goes wrong later?',
       reveal:'Nothing, until a number changes. When tickets go up to 450, <code>B4</code> still says 15600. Every total built on it is quietly wrong.',
       then:'A total typed by hand is the most common spreadsheet mistake. If a number comes from other numbers, make it a formula.'}
    ],
    ['h','Adding up: SUM and ranges'],
    ['p',"One formula can also use many cells at once. A <strong>range</strong> is a block of cells, written with a colon: <code>D2:D6</code> means D2 down to D6. <code>=SUM(D2:D6)</code> adds them all. <code>=AVERAGE(D2:D6)</code>, <code>=MIN(D2:D6)</code> and <code>=MAX(D2:D6)</code> work the same way and give the average, the smallest and the biggest."],
    ['do',"Add up a week’s work for five agents",[
      ['p',"In <code>D2</code> to <code>D6</code>, type five numbers: the tickets that each of five support agents handles in a week. In <code>D7</code> type <code>=SUM(D2:D6)</code>. In <code>D8</code> type <code>=AVERAGE(D2:D6)</code>."],
      ['x','<code>D7</code> shows the total and <code>D8</code> the average. Change any one of the five numbers. Both change.']
    ]],
    ['h','Percentages and rounding'],
    ['p',"The last piece is the percentage, because a market estimate always ends with “and we could win this share of it”. A percentage is a fraction: 12% is the same as 0.12. In a cell you can type <code>12%</code> or <code>0.12</code>. To take 12% of the number in <code>B4</code>, write <code>=B4*12%</code>."],
    ['p','<code>ROUND</code> tidies up a result. <code>=ROUND(B4/7, 1)</code> divides B4 by 7 and keeps one number after the decimal point.'],
    ['h','A small estimate, the way A4 builds one'],
    ['p',"Now put the three together. You can estimate a market by counting the customers and multiplying by what each would pay. In a sheet, each of those is its own cell."],
    ['do','Build a market estimate',[
      ['n',[
        'In <code>F2</code> type the number of firms that have the problem, for example <code>9000</code>.',
        'In <code>F3</code> type what one firm would pay in a year, in rupees, for example <code>120000</code>.',
        'In <code>F4</code> type <code>=F2*F3</code>. That is the whole market. In <code>F5</code> type the share you could win, <code>2%</code>. In <code>F6</code> type <code>=F4*F5</code>.'
      ]],
      ['x',"<code>F4</code> shows <code>1080000000</code>, which is ₹108 crore. <code>F6</code> shows <code>21600000</code>, which is ₹2.16 crore. Change the price in <code>F3</code> and both follow. In A4 you build exactly this table for the guard, with numbers you can defend."]
    ]],
    ['snag',['A cell shows an error like <em>#DIV/0</em>','The formula divides by zero or by an empty cell. Or it adds a cell that holds words. Check that every cell it points at holds a number.']],
    [
      'try',
      {"id": "a4s-cost", "mins": 3, "min": 10, "about": "case", "bg": "The same kind of formula works out what an AI feature costs to run, which you will need later in the course. A model charges by the token, a small piece of text. Here B10 is 120 tokens a call, B11 is ₹20 per million tokens and B12 is 1000 calls.", "task": "Write one formula for the cost of 1,000 calls.", "f": [["Formula", "= …"]], "after": "<code>=B10*B12*B11/1000000</code>, which gives <code>2.4</code>, so ₹2.40. Read it as: tokens per call, times the number of calls, times the price per million, divided by a million. Chapter 15 builds a full cost model from exactly this line."}
    ],
    ['h','What you have learned'],
    ['p',"You can now read and write the formulas this course uses: a cell address, a formula that starts with <code>=</code>, <code>SUM</code>, a percentage and <code>ROUND</code>."],
    ['p',"<a href=\"#/sheets\">Sheets</a> keeps every sheet you make, so the one for your market estimate will still be there when you price the guard."]
  ]
},

{
  id:'a4', num:'A4', part:6, curriculumTier:'reference', phase:0, prerequisites:['a3'], nextUnits:['a5','b1','b2'], minutes:600, labs:[],
  /* Refresher (audit plan, Phase 3b): pass 80% for the one-page summary, with what changes when AI is involved. */
  selfcheck:{"kind": "refresher", "pass": 0.8, "items": [{"q": "What makes a bottom-up market estimate trustworthy?", "opts": ["A customer count that you can defend", "A large final number", "A report from a big and well-known consultancy", "Rounding each number to the nearest crore"], "a": 0, "why": "An estimate is only as good as the number of customers it starts from.", "see": "Idea 1: Size a market from the bottom up"}, {"q": "Which competitor is often hardest to beat?", "opts": ["The biggest direct competitor", "A start-up with more funding and a larger team", "Do nothing: keep things as they are", "An indirect tool from abroad"], "a": 2, "why": "Habit costs nothing to keep. Your product must beat it clearly.", "see": "Idea 2: Your competition is everything the customer could do instead"}, {"q": "What is an opportunity solution tree built from?", "opts": ["A list of features that the team would like to build", "Competitor feature lists", "What people told you in interviews", "The sales targets that were set for the year"], "a": 2, "why": "Each branch must come from real evidence, so you can rank them honestly.", "see": "Idea 5: Put opportunities in a tree"}, {"q": "When is a data advantage real for an AI product?", "opts": ["When it is yours alone and improves the product", "When you have more data than any other company in the same market", "When the data is public", "When the model is open-weight"], "a": 0, "why": "All three must hold. Volume alone is not a moat.", "see": "Idea 4: Know where you sit in the AI value chain", "ai": true}, {"q": "Your product is a thin app on top of a model provider. What is the main risk?", "opts": ["The app will be too fast", "Users will not need an account to try it", "The model will refuse to answer most of your prompts", "A rival can copy the feature easily"], "a": 3, "why": "Where you sit in the AI value chain decides how easy you are to copy.", "see": "Idea 4: Know where you sit in the AI value chain", "ai": true}, {"q": "For an AI product, what belongs in the competitor list that a classic list might miss?", "opts": ["Only companies in your city", "General AI assistants people already use", "Products with the same logo colour", "Nothing new, because the list is the same for every product"], "a": 1, "why": "A free general assistant can be the “do something else” option for many jobs.", "see": "Idea 2: Your competition is everything the customer could do instead", "ai": true}], "summary": {"core": ["Size a market from the bottom up, and write down every guess; the denominator decides it.", "Competitors are direct, indirect and do-nothing. Do-nothing is often the hardest to beat.", "Take a competitor apart, then write one positioning sentence.", "Build an opportunity solution tree from interview proof, and rank its branches."], "ai": ["Know your place in the AI value chain: a thin layer on a model is easy to copy.", "A data advantage is real only if the data is yours, improves the product and is hard to get.", "General AI assistants are now a competitor for many jobs."]}},
  title:'Market research: sizing, competitors and opportunities',
  concept:"Five interviews showed that the problem is real. Now you find out whether it is big enough, and what you are up against. You count the market from the bottom up and list everything a customer could use instead. Then you turn your interview proof into a ranked tree of opportunities.",
  takeaway:[
    'Work out a market size from the bottom up. Write down every guess you used.',
    'List three kinds of competitors: direct, indirect and do-nothing. Say why “keep doing what we do today” is so hard to beat.',
    'Write one sentence that says why you are different, after taking a competitor apart piece by piece. This is a positioning statement.',
    'Find where a product sits in the stack of AI layers (the AI value chain). Judge if its strength is easy to copy.',
    'Build an opportunity solution tree from interview proof. Rank its branches.'
  ],
  needs:[['Interview proof','You build the opportunity tree from what users told you.','A3'],
         ['A job statement (one line on what the user wants done)','A competitor is anything that does the same job.','A3']],
  capstone:{
    title:'Estimate the market and compare the alternatives',
    brief:"You know who has the problem. This project task asks two things. Would enough of them pay for a fix? And what do they use today instead? You count the market for Bharat Privacy Guard from the bottom up, and treat “do nothing” as one of its competitors.",
    where:'You only write. You do some research and fill a spreadsheet. You do not write any code.',
    steps:[
      'Make a table of at least five things a developer could use today. They are: Rampart; Microsoft Presidio (another open tool that finds personal details); at least one Indian company that sells data-protection tools; “do nothing”; and “write our own rules”. For each, write who it is for, its price, one strength and one weakness. For Rampart and Presidio, also write which languages they cover.',
      'Estimate the market from the bottom up. Count how many Indian development teams work with users’ personal data. Then multiply by what a team might really pay each year for a tool like this. Show the multiplication, not only the answer.',
      'Mark each number in your estimate as “known” (and name where it came from) or “guessed”. Then write the three guesses that would change the answer most if they were wrong.',
      'Draw an opportunity tree from your interviews. Put the main problem at the top. Under it, put the unmet needs from your interviews. Under those, put possible fixes. Add three fixes: the developer kit, the gateway and the browser extension.',
      'Give each of the three fixes a score from 1 to 5 on four things. How many people does it reach? How much pain does it remove? How sure are you? How well does it fit what you can build? Then pick the one to start with, and say why.',
      'Write a one-sentence positioning statement: “For [who], who [need], Bharat Privacy Guard is a [what] that [benefit], unlike [main alternative].”'
    ],
    done:[
      'The table with at least five rows, including “do nothing”, and the languages Rampart and Presidio cover.',
      'A market estimate where every number is marked known or guessed.',
      'An opportunity tree, and the scores for the three fixes.',
      'Your positioning sentence.',
      "A score from 0 to 3 for each item above, using this chapter’s scale. Move on when every score is 2 or more."
    ]
  },
  check:[
    ['Can you defend the denominator in your market estimate?',
     'The denominator is the number of customers you multiply by. Say exactly where it comes from, for example “lending and payment companies with 50–500 staff, from the regulator’s public list”. If you can’t find a source, write it down as an assumption, and give a range instead of a single number.'],
    ['Which competitor is the status quo, and why is it hard to displace?',
     'Usually it’s a spreadsheet, a manual process, or simply doing nothing. It’s hard to displace because it’s free, familiar and already trusted. Your product has to be clearly better, not slightly better, to make up for the effort of switching.'],
    ['Name one apparent moat that is easy to copy.',
     'A well-tuned prompt, a nicer interface, or using the newest model. Any competitor can do the same in weeks. Advantages that are harder to copy come from deep integration into a workflow, data that only your product collects, and the trust of security teams and buyers.']
  ],
  story:[
    ['c','On your route',"First, go through it quickly, in about twenty minutes: read it and answer the boxes. The project task at the end can wait until later."],
    ['c','Before you start',"The first pass takes about twenty minutes. Doing it all takes about ten hours. You need your five interview notes from A3 and the sheet from A3.5. Some numbers take a little searching, like how many lending and payment companies are registered in India."],
    ['p',"In A3 you found who has the problem. A founder would now ask two things: is the problem big enough, and what do people do about it today? You need both answers before you can choose what to build."],
    ['p',"The chapter goes in the order of those questions. You count the market, then list what customers could use instead, study the strongest of those, and see which advantages in AI are hard to copy. At the end you put it all together with your interviews in one tree of opportunities."],

    ['h','Idea 1: Size a market from the bottom up'],
    ['p',"Say a friend tells you, “India has so many small businesses, so our app has a huge market.” It sounds exciting, but you cannot act on it. There are two better ways to answer, and one is far more useful."],
    ['p',"The first is <strong>top-down</strong>. You start from a big industry report: “Customer-support software is a ₹80,000 crore market. If we get 1%, that is ₹800 crore.” It is quick, but nobody knows how you would win that 1%."],
    ['p',"The second is <strong>bottom-up</strong>. You start with customers you can count, and use the sum you built in the sheet:"],
    ['code','market = number of customers × annual value per customer'],
    ['p',"Then you shrink the number in three steps. Theme Finder began as a tool for Farah. Now suppose Sahaj offers it to other lending and payment companies like itself. The table shows the three steps:"],
    ['tb',['Term','Meaning','Ticket-theme example'],[
      ['TAM','Total addressable market: everyone who has the problem.','12,000 lending and payment companies with a support team × ₹48,000 a year = ₹57.6 crore'],
      ['SAM','Serviceable addressable market: the part you can really serve.','3,000 of them use a help desk you connect to and get 200+ tickets a week = ₹14.4 crore'],
      ['SOM','Serviceable obtainable market: what you could really win in about three years.','2% of SAM = 60 customers = ₹28.8 lakh a year']
    ]],
    ['p',"The final number matters less than the guesses behind it. Every number above is a guess until you find a source, so write each one down and mark it <em>known</em> or <em>assumed</em>."],
    ['key','A market estimate is only as good as its denominator. That is the number of customers you multiplied by.'],
    ['do',"Write the sum for the guard",[
      ['p',"Write the bottom-up formula for the guard, using the sheet from A3.5. Put a number in each slot, even a rough one, and mark each one known or assumed."],
      ['x','You should have one line of sums with labelled numbers. If every number is assumed, that is fine for now. It shows you what to research first.']
    ]],
    ['q','I509'],

    ['h','Idea 2: Your competition is everything the customer could do instead'],
    ['p',"The size of the market says how many people could buy. It does not say why they would choose you. Most people hear “competitor” and think of a company with a similar app. A customer has more choices than that, including carrying on as today."],
    ['p',"That gives three kinds of competitor. Here they are for Theme Finder:"],
    ['tb',['Kind','Meaning','Ticket-theme example'],[
      ['Direct','A similar product doing the same job','Other AI tools that look at support tickets'],
      ['Indirect','A different kind of product doing the same job','Built-in help-desk reports; hiring an analyst'],
      ['Status quo','Carrying on as today','Reading tickets by hand; a tagging spreadsheet; doing nothing']
    ]],
    ['p',"The status quo is usually the strongest competitor. It costs nothing, it is familiar, and it works well enough. People put up with a lot of pain before they change a habit."],
    ['c','Watch out','“We have no competitors” nearly always means you have not looked at the status quo. If people have the problem today, they are solving it somehow, even if badly.'],
    ['do',"Name the guard’s three competitors",[
      ['p',"Name one direct, one indirect and one status-quo competitor for the guard. For the status quo, write one sentence on why people stay with it."],
      ['x',"You should have three competitors and one reason. You took the direct one apart in A2: Rampart. If you cannot name an indirect one, search for the job and not for your product idea."]
    ]],
    ['q','I510'],

    ['h','Idea 3: Take competitors apart, then position against them'],
    ['p',"Once you know the alternatives, look at each one closely, as you did with Rampart. A <strong>competitive teardown</strong> asks the same questions of every alternative. Who is it for? What job does it do? What does it cost? Where is it strong and weak?"],
    ['p',"Customer reviews on G2, Capterra or app stores are the best place to find weak spots. Look for complaints that come up again and again."],
    ['p','Then you can write a <strong>positioning statement</strong>. It says who the product is for, and why it is different. A common form is:'],
    ['code','For [target customer], who [need],\n[product] is a [category] that [key benefit].\nUnlike [main alternative], it [key difference].'],
    ['p',"For Theme Finder, it could read like this: <em>For support leads at growing lending and payment companies, who need to report the week’s top issues quickly, Theme Finder is a ticket-analysis tool. It finds themes in minutes. Unlike built-in help-desk reports, it reads the ticket text rather than relying on tags that staff apply inconsistently.</em>"],
    ['do',"Position the guard against one complaint",[
      ['p',"Read ten reviews of the strongest competitor you named. Write the two complaints you see most often. Then write a positioning statement for the guard in the form above."],
      ['x','You should have two repeated complaints and one positioning statement. Its “unlike” line should link to one of the complaints you found.']
    ]],

    ["h", "Turn competitor notes into a battlecard"],
    ["p", "You now have notes on each rival. A <strong>battlecard</strong> turns them into one page that someone in a hurry can use, such as a salesperson two minutes before a call."],
    ["l", ["<strong>Who they win with</strong> and who they lose with, in one line each.", "<strong>Their strongest claim</strong>, and what is true about it.", "<strong>Where they are weak</strong>, with the source and the date.", "<strong>What to say</strong> when a buyer names them, in two plain sentences.", "<strong>One trap question</strong> to ask the buyer, such as “How long did their last change request take?”"]],
    ["p", "Date every card. A battlecard older than a quarter is a guess. And write only what you can show: a claim about a rival with no source stays off the card."],
    ["key", "A battlecard is a tool for a decision, not a research report. If nobody can use it in two minutes, shorten it."],
    ["q", "I639"],
    ['h','Idea 4: Know where you sit in the AI value chain'],
    ['p',"Your position is only safe if rivals cannot copy it. To judge that, look at where your product sits among the layers that AI products are built in. Each layer stands on the one below."],
    ['tb',['Layer','Examples','Where the strength comes from'],[
      ['Infrastructure','Chips, cloud providers (companies that rent out computers)','Size and money'],
      ['Foundation models','OpenAI, Anthropic, Google, open-source models such as Llama','Research, computing power and data'],
      ['Tooling','Helper tools that store text by meaning (vector databases), check answers (evaluation), and run steps in order (orchestration)','Developers choosing it'],
      ['Applications','Products that end users work in','How it fits the work, how it reaches people, data and trust']
    ]],
    ['p',"Most AI product managers work at the top layer, the application. That has one big result: <strong>the model is not your advantage</strong>. Your competitors can send messages to the same model over the same API (the doorway for sending a message to the model)."],
    ['p',"Three things are hard to copy. One is being built deep into a customer’s daily work and tools. Another is data that only your product collects, like the corrections users make. The third is trust, most of all with the security teams who approve B2B purchases. For a privacy guard, trust is the one to work on first."],
    ['key','A data advantage is real only if three things are true. The data is yours alone. It makes the product better. And a competitor finds it hard to get.'],
    ['do',"Find one strength a rival could not copy",[
      ['p',"Write which layer the guard sits in, and which layers below it you depend on. Then write one strength it might have, and say honestly whether a competitor could copy it in six months."],
      ['x','You should have the layer, what you depend on, and one strength. If the honest answer is “yes, easily”, that helps. It tells you to compete on how you fit the work, and on trust, not on technology.']
    ]],
    ['q','I511'],

    ["h", "Two old checklists, used lightly: SWOT and PESTEL"],
    ["p", "You have now looked at the market, the rivals and the technology. Two old checklists help you see whether you missed something. <strong>SWOT</strong> sorts what you know into four boxes: strengths and weaknesses inside your company, opportunities and threats outside it. Every box must lead to a choice. “Strong support team” means nothing until it becomes “sell first to customers who need hand-holding”."],
    ["p", "<strong>PESTEL</strong> scans the world around you, six forces at a time: political, economic, social, technological, environmental and legal. For an AI product in India, “legal” may be the DPDP Act, “economic” may be the rupee price of a model call, and “technological” may be a new model that makes your feature cheap overnight."],
    ["p", "Use both once, early, and keep them short. Mark the row you are least sure of, and add it to the list of guesses you started in A3."],
    ["key", "A checklist finds what you forgot. It never decides for you."],
    ["q", "I640"],
    ['h','Idea 5: Put opportunities in a tree'],
    ['p',"You now have interviews, a market size, the alternatives and your place among them. It is tempting to jump straight to a feature. An <strong>opportunity solution tree</strong>, an idea from Teresa Torres, makes you connect each feature to a need you heard about."],
    ['p',"The tree has four levels: a goal, the opportunities under it, fixes for each opportunity, and a test for each fix. Here is one for Theme Finder:"],
    ['code','Outcome:        Support leads report the week’s top issues in under 30 minutes\n├─ Opportunity:  “I miss new issues that are growing fast”        (interviews 1, 3)\n│  ├─ Solution:  Alert when a new theme doubles week on week\n│  │  └─ Test:   Show five leads a mock alert. Do they act on it?\n├─ Opportunity:  “Tags are applied inconsistently”                 (interviews 1, 2, 4)\n│  ├─ Solution:  Group tickets by their text, not their tags\n│  └─ Solution:  Suggest tag corrections to support staff\n└─ Opportunity:  “Nobody reads the report”                         (interview 5)'],
    ['p',"The opportunities are the needs and pains you heard in interviews. They are not features, and each one should point to the interviews it came from."],
    ['p','Next, rank the branches on four things. <strong>Reach</strong> is how many users have the need. <strong>Pain</strong> is how bad it is. <strong>Confidence</strong> is how strong your proof is. <strong>Strategic fit</strong> is whether it moves your goal forward.'],
    ['try',{"id": "a4-tree", "mins": 12, "min": 120, "about": "project", "bg": "Do the same for the guard, as a simple list. No drawing is needed.", "task": "Fill in the four levels of the tree.", "f": [["The goal"], ["Three opportunities, best proof first", "Note how many people raised each one"], ["One fix for the first opportunity"], ["Why it comes first"]], "after": "A strong answer ranks by proof, not by excitement. In the example above, “Tags are applied inconsistently” ranks first. Three of five interviews raised it (reach and confidence). It causes the missed themes that leads worry about (pain). Fixing it directly shortens the report (fit). “Nobody reads the report” may matter more in the end. But one interview is weak proof. So the next step is to test it, not build for it."}],

    ["q", "I655"],
    ["q", "I656"],
    ['h','What you have learned'],
    ['p',"You can now size a market from the bottom up and say which numbers are guesses. You can list every alternative a customer has, including doing nothing, and say in one sentence why the guard is different."],
    ['p',"The tree ties it together. Each branch starts from a need somebody described to you, and ends in something you could build."],
    ['p',"That leaves a new problem. The tree has more branches than you have time for."]
  ]
},

{
  id:'a5', num:'A5', part:6, curriculumTier:'reference', phase:0, prerequisites:['a4'], nextUnits:['a6','a8','b3'], minutes:720, labs:[],
  /* Refresher (audit plan, Phase 3b): pass 80% for the one-page summary, with what changes when AI is involved. */
  selfcheck:{"kind": "refresher", "pass": 0.8, "items": [{"q": "How do a vision, a strategy and a plan differ?", "opts": ["They are three names for one thing, and each company picks the one that it likes", "A plan comes first, then the vision", "Where you want to be, how you will win, and the steps", "Only large companies need a strategy; a small one can go straight to the plan"], "a": 2, "why": "Mixing them up leads to plans with no reason behind them.", "see": "Idea 1: Vision, strategy and plan are different things"}, {"q": "What does a strategy start with?", "opts": ["A list of features", "A budget", "A diagnosis: what is really wrong", "A launch date that everyone has agreed to"], "a": 2, "why": "Diagnosis, guiding policy and actions must fit together.", "see": "Idea 2: A strategy starts with a diagnosis"}, {"q": "When should you overrule a RICE score?", "opts": ["When it misses a dependency or a deadline", "Never, because the score is worked out from numbers", "Whenever a senior person strongly prefers another item", "Only when two scores tie"], "a": 0, "why": "Ranking methods help you think. They do not decide for you.", "see": "Idea 4: Use ranking methods, and know their limits"}, {"q": "For the AI part of a product, when does buying a model API usually beat building your own?", "opts": ["Always; building is never right", "When you have no data at all and a long deadline", "When the model must be the cheapest possible on day one", "When models already do the task well"], "a": 3, "why": "Build only where you have an edge the market cannot sell you.", "see": "Idea 5: Build, buy or team up for the AI layer", "ai": true}, {"q": "Why does RICE need care for an AI feature?", "opts": ["Reach is always zero", "Confidence is low until you test on real cases", "The effort for an AI feature is always close to zero", "Impact cannot be estimated at all, so the score means nothing"], "a": 1, "why": "Until an eval shows the model can do the job, keep the confidence score honest and low.", "see": "Idea 4: Use ranking methods, and know their limits", "ai": true}, {"q": "You depend on one model vendor. What should the strategy say?", "opts": ["Nothing; vendors never change", "How you would switch, and how you would check", "That you will build your own model next year, whatever it costs", "That prices will only fall"], "a": 1, "why": "Models change and get retired. Plan the exit before you need it.", "see": "Idea 5: Build, buy or team up for the AI layer", "ai": true}], "summary": {"core": ["A vision, a strategy and a plan are different: where, how to win, and the steps.", "A strategy has a diagnosis, a guiding policy and actions that fit together.", "Say why you are different and start in a narrow wedge.", "Score options with RICE, and overrule it when it misses what numbers cannot hold."], "ai": ["Decide whether to build, buy or team up for the AI layer; buy where models already do the job.", "Keep RICE confidence low until an eval shows the model can do the task.", "Plan how you would switch models, and what you would measure to know the new one is as good."]}},
  title:'Strategy and prioritisation: choosing what not to do',
  concept:"Your opportunity tree holds more than you can build, so now you choose. You write a strategy that says which users you serve first and what you will not do. You score your options, and learn when to overrule the score. Then you decide how to get the AI part of the guard: build it, buy it or team up.",
  takeaway:[
    'Know the difference between a vision, a strategy and a plan.',
    'Write a strategy with three parts that fit together: what is wrong, the main approach, and the steps. The parts are called a diagnosis, a guiding policy and actions.',
    'Say what makes your product different. Say which small corner you will start in, called a wedge.',
    'Score options with RICE (a score made of four numbers). Say when you should overrule the score.',
    'Decide whether to build, buy or team up for the AI part of a product.'
  ],
  needs:[['A market estimate and a competitor map','A strategy is a choice about where to compete. These two show you the options.','A4'],
         ['A ranked opportunity tree',"Ranking starts from this list of opportunities.",'A4']],
  capstone:{
    title:'Write the strategy, and decide what not to do',
    brief:"You know the problem, the people and the market. Now you decide what to do first and, just as important, what not to do. You write a strategy for Bharat Privacy Guard with a diagnosis, a guiding policy and actions. Then, for each part of the tool, you choose: build it yourself, use an existing tool, or pay a provider.",
    where:'You only write. You write a memo (a short note for others) and fill a scored spreadsheet. You do not write any code.',
    steps:[
      'Write a strategy memo of one to two pages with six headings. First: the problem as you see it (the diagnosis). Second: who you build for first (start with the developer). Third: the narrow first product (the developer kit, not the gateway or the browser extension). Fourth: what makes it different. Fifth: the trade-offs you accept. Sixth: what you will not do.',
      'Under “what you will not do”, write at least one tempting thing you rule out, and say why. For example: “I will not cover Tamil or Bengali in version 1, because I cannot yet test them.”',
      'List ten pieces of work you could do, including the gateway and the browser extension. Score each one with RICE. Reach is how many people it touches. Impact is how much it helps them. Confidence is how sure you are. Effort is how much work it takes. The score is Reach × Impact × Confidence ÷ Effort.',
      'Pick one score and overrule it because your strategy says so. Write one paragraph on why, here, the strategy is a better guide than the number.',
      'The project has three finders: the pattern checker, the name-and-place finder and the context judge. For each one, choose: build it yourself, use an existing tool, or pay a provider. Compare the choices on quality, speed, cost, privacy, lock-in (how hard it is to leave) and time. Write one line of reasons for each finder.'
    ],
    done:[
      'A strategy memo with six headings, including a “will not do” part that rules something out.',
      'A table of ten scored pieces of work, with one overrule explained.',
      'A table showing the build, use or pay choice for each of the three finders.',
      'Every item in the memo traces back to the diagnosis.',
      "A score from 0 to 3 for each item above, using this chapter’s scale. Move on when every score is 2 or more."
    ]
  },
  check:[
    ['Can your strategy say what you will not do?',
     'If the section on what you won’t do is empty, or lists only things nobody wanted anyway, you don’t have a strategy yet. A real “won’t do” rules out something tempting. For example: “We will not support Zendesk in the first year, even though three prospects asked.”'],
    ['Does every initiative trace to the diagnosis?',
     'Read each initiative and ask which part of the diagnosis it addresses. If it traces to nothing, then either the diagnosis has a gap or it’s a pet project. Decide which. Then either update the diagnosis or cut the initiative.'],
    ['When is a lower-RICE item still the right choice?',
     'It can be right when it unblocks the strategy. It can also be right when it has a hard deadline, which means a high cost of delay, or when it reduces a risk that would sink everything else. For example, a data-privacy review scores low on reach and impact. But without it, no enterprise customer can buy.']
  ],
  story:[
    ['c','On your route',"First, go through it quickly, in about twenty minutes: read it and answer the boxes. The project task at the end can wait until later."],
    ['c','Before you start',"The first pass takes about twenty minutes. Doing it all takes about twelve hours. Keep your market estimate, competitor table and opportunity tree from A4 open next to you, and plan to write your strategy memo at least twice."],

    ['p',"In A4 you collected proof: how big the market is, who is already there, and which needs matter most. Proof does not tell you what to do on Monday morning. In the story, Anaya had nine good ideas at this point and time for one."],
    ['p',"Choosing takes four steps, and the chapter follows them. You say where you want to end up, find the main obstacle, pick a small place to start, and rank the work. Then you decide where the AI itself comes from."],

    ['h','Idea 1: Vision, strategy and plan are different things'],
    ['p',"Before you can choose, you need three words that people often mix up. Each answers a different question over a different stretch of time. Think of a trip: the vision is the city you want to reach, the strategy is the road you pick, and the plan is today’s turns."],
    ['p',"The table uses Theme Finder all the way through, in its second life: Farah has it, and Sahaj may offer it to other companies. Read across each row to see the same product at three levels."],
    ['tb',['','Answers','Time frame','Ticket-theme example'],[
      ['Vision','Where are we going?','3–5 years','Every product team knows what customers are struggling with, every week, without anyone reading tickets by hand.'],
      ['Strategy','How will we win?','1–2 years','Start with support leads at lending and payment companies of 50–500 people, on the one help desk Sahaj already uses, and win on accuracy for fast-growing new issues.'],
      ['Plan','What are we doing next?','This quarter','Ship theme grouping for one help desk to ten design partners.']
    ]],
    ['p',"The strategy is the hard part, because it means choosing. Only a strategy says which customers you serve and which you turn away."],
    ['c','From delivery to product','On a government project, the scope (what is in the job and what is not) came to you in a tender document or a project report. Your job was to deliver it. As the product manager, you write the scope. That includes the “not doing” list. You defend it when a senior asks for one more feature. Write that list first. Then ask what you would say to someone who wants an item back.'],
    ['do',"Write the guard’s vision, strategy and plan",[
      ['p',"Write one sentence each for the guard’s vision, strategy and plan."],
      ['x',"You should have three sentences. Look hard at the strategy one. Does it name a specific user and a specific way to win? If it could describe any company, the next idea shows how to repair it."]
    ]],
    ['q','I512'],

    ['h','Idea 2: A strategy starts with a diagnosis'],
    ['p',"A strategy that could describe any company usually skipped the first step. In his book <em>Good Strategy Bad Strategy</em>, Richard Rumelt says a real strategy has three parts. Think of a doctor: find the illness, pick the treatment, give the medicines."],
    ['n',[
      '<strong>Diagnosis.</strong> What is the biggest challenge? What is really going on?',
      '<strong>Guiding policy.</strong> What is our main approach to that challenge?',
      '<strong>Coherent actions.</strong> Which exact steps carry out the policy and help each other?'
    ]],
    ['p',"Here are all three for Theme Finder. Each part follows from the one before it."],
    ['tb',['Part','Example'],[
      ['Diagnosis','Support leads miss fast-growing new issues because tickets are tagged inconsistently, and reading them all takes hours.'],
      ['Guiding policy','Find themes from ticket text rather than tags, and focus on spotting new issues early rather than full reporting.'],
      ['Coherent actions','Integrate with one help desk; build week-on-week growth alerts; recruit ten design partners; measure missed issues against their manual reports.']
    ]],
    ['p',"Rumelt also describes <strong>bad strategy</strong>: a wish written as a plan. “Become the leading AI support-analytics platform” is a wish. It has no diagnosis, so it guides nobody."],
    ['c','Tip','Try this quick test. Take your company’s name out of the strategy. If a competitor could paste it into their own slides unchanged, it is not specific enough.'],
    ['do',"Find the cause behind the guard’s problem",[
      ['p',"Write a one-sentence diagnosis for the guard, using the causes you found in A3. Then write the guiding policy that follows from it."],
      ['x','You should have two sentences. The diagnosis should name a cause, not just a sign of trouble. “Reports are slow” is only a sign. “Reports are slow because tags are unreliable, so every ticket must be read” is a diagnosis.']
    ]],

    ['h','Idea 3: Say why you are different, and where you will start'],
    ['p',"The guiding policy says how you will tackle the problem. Next you say why customers should choose you, and which of them you start with. The first is your <strong>value proposition</strong> (the promise of what you give). You wrote a first version as your positioning statement in A4."],
    ['p',"The second is a <strong>wedge</strong>: the narrow first use you can clearly win. It should be small enough to be excellent at, and linked to something bigger."],
    ['p',"For Theme Finder, the wedge is “spot fast-growing new issues for support teams like Farah’s”. It is not “AI analytics for customer support”, because a team could never finish that."],
    ['p',"To know whether the wedge is working, pair it with a <strong>North Star</strong>: one sentence on the value customers get, and one number that measures it. For example, “issues caught in their first week”. You choose the guard’s number for real in B3, when people are using it."],
    ['key','Start narrow, so you can be the best at something. You can widen the wedge later. But you cannot recover from being average at everything.'],
    ['do',"Choose where the guard starts",[
      ['p',"Write the guard’s wedge in one sentence. Then write the next, wider use it leads to."],
      ['x','You should have two sentences. If your wedge uses the words “all”, “any” or “platform”, it is probably not narrow enough yet.']
    ]],

    ["h", "Pick a beachhead: the first customers you can win completely"],
    ["p", "A wedge is about the use. You also need the first customers. A <strong>beachhead</strong> is a small group you can win completely, so well that they tell others. The name comes from an army taking one stretch of shore before moving inland."],
    ["p", "Describe that group as an <strong>ideal customer profile</strong>, or ICP: the kind of customer who gets the most value, buys fastest and is easiest to serve. Write a few lines. Who are they, for example a lender with 20 to 200 staff in a big city? What event makes them look, such as a failed audit or a festival peak? What do they use today? Where can you reach them?"],
    ["l", ["Can you name ten real companies that fit?", "Can you reach them this month?", "Do they feel the problem today, without being told about it?", "Would a win here help you win the next group?"]],
    ["p", "A wide profile such as “any company that uses AI” feels safe and is not. You cannot say anything specific to it, so you win no one. Pick the narrower group, and write down the next group you will move to."],
    ["key", "Win a small place completely, then grow from it. A thin spread over everyone wins no one."],
    ["q", "I641"],
    ['h','Idea 4: Use ranking methods, and know their limits'],
    ['p',"You know where you start and for whom. The work inside that wedge is still more than you have time for, so you need a fair way to compare. A framework (a fixed way of scoring) judges every option the same way. The most common is <strong>RICE</strong>, which turns four judgements into one score."],
    ['code','RICE score = (Reach × Impact × Confidence) ÷ Effort\n\nReach       users affected per quarter        e.g. 400\nImpact      3 = massive, 2 = high, 1 = medium, 0.5 = low\nConfidence  100% = high, 80% = medium, 50% = low\nEffort      person-months of work'],
    ['p',"Here it is for three opportunities on Theme Finder’s tree. Try the sum for the first row yourself: 400 × 2 × 80% ÷ 2 gives 320."],
    ['tb',['Opportunity','Reach','Impact','Confidence','Effort','RICE'],[
      ['Growth alerts','400','2','80%','2','320'],
      ['Tag correction suggestions','600','1','50%','3','100'],
      ['Second help-desk integration','250','2','100%','4','125']
    ]],
    ['p',"Two other tools help too. <strong>MoSCoW</strong> sorts items into Must, Should, Could and Won’t, which is good for agreeing on scope with other people. <strong>Cost of delay</strong> asks what you lose for every week you wait, which matters when there is a deadline."],
    ['c','Watch out','A framework is only as good as the numbers you put in. Those numbers are mostly guesses. Frameworks also ignore your strategy and what depends on what. Use them to shape a talk, not to make the choice for you.'],
    ['do',"Score three opportunities, then overrule one",[
      ['p',"Take the top three opportunities from the guard’s tree and score them with RICE. Then find one case where you would pick a lower score over a higher one, and write why."],
      ['x','You should have a three-row table and one overrule. A good reason to overrule is something that depends on another, a deadline or a big bet on your strategy. “I like it more” is not a good reason.']
    ]],
    ['q','I513'],
    ['q','I514'],

    ["h", "Not every feature earns love the same way: the Kano model"],
    ["p", "RICE treats every feature as the same kind of thing, and that hides something. Customers are angry when some features are missing and only pleased when others appear. The <strong>Kano model</strong> sorts features by that feeling, into three groups."],
    ["l", ["<strong>Basic.</strong> Expected, so nobody thanks you for it, but its absence ends the deal. A login that works. For an AI feature: a wrong answer must never be shown as a right one.", "<strong>Performance.</strong> The more, the better, and customers can compare it: speed, accuracy, price.", "<strong>Delighters.</strong> Not expected, so they surprise people. Today’s delighter becomes tomorrow’s basic."]],
    ["p", "To place a feature, ask each customer two questions: “How would you feel if it were there?” and “How would you feel if it were missing?” The pair of answers sorts it. Do this with about ten customers before you rank."],
    ["p", "Then use it with the score. Fix every missing basic first, spend on performance where you can win, and add one delighter, no more."],
    ["key", "Rank by group first, then by score within the group. A high score on a delighter should not push a missing basic off the list."],
    ["q", "I642"],
    ['h','Idea 5: Build, buy or team up for the AI layer'],
    ['p',"You have chosen the work. One choice is left before you can plan it: where the AI part comes from. You can make it yourself, buy it, or work with a specialist."],
    ['p',"The last column says when each option makes sense, so read it first."],
    ['tb',['Option','What it means','When it makes sense'],[
      ['Build','Train or fine-tune your own model (teach it with many examples)','Rarely early on. It makes sense when you have data nobody else has, a narrow task and a team to look after it.'],
      ['Buy','Send messages to a model over the internet through an API (OpenAI, Anthropic, Google)','Usually the right start. It is fast, the quality is high, and you pay as you go.'],
      ['Partner','Use a specialist company for the whole job','It makes sense when the job is not your main strength, like turning speech into text or reading documents.']
    ]],
    ['p',"Compare the options on six checks: <strong>quality</strong> on your own test cases, <strong>latency</strong> (how long you wait for an answer), <strong>cost</strong> per task, <strong>privacy</strong> (where the data goes), <strong>lock-in</strong> (how hard it is to leave) and <strong>time to market</strong> (how soon people can use it)."],
    ['p',"Also ask whether AI suits the task at all. It fits when mistakes are fine or easy to catch. A wrong theme in a weekly report gets fixed at the next meeting, but a wrong number in a bill costs money."],
    ['try',{"id": "a5-bbp", "mins": 10, "min": 120, "about": "project", "log": "Build, buy or partner", "bg": "The guard needs a model for the private details that plain rules miss, such as names. Use the three options and the six checks to choose one way to get it.", "task": "Compare two of these options and choose one.", "f": [["The two options"], ["How they differ on the six checks"], ["My choice, and why"], ["What would make me look again"]], "after": "A strong answer for Theme Finder would <strong>buy</strong>: use a hosted model (one that runs on the provider’s computers) through an API. It is fast to ship, and on 50 test tickets the quality was good enough. Cost is about ₹20 per week per customer. Time to market is weeks, not months. <strong>Build</strong> would need examples with the right answers written on them, and we do not have those yet. The risks are privacy, because tickets hold customer details, and lock-in. So pick a provider that does not learn from customer data. Keep your instructions to the model and your test questions free of any one vendor. <strong>Look again if:</strong> cost per customer passes ₹200 a month, or we have 10,000 corrected labels."},],

    ['h','What you have learned'],
    ['p',"A vision says where you are going, a strategy says how you win, and a plan says what happens this quarter. A real strategy starts from a diagnosis and says what you will not do."],
    ['p',"RICE gives you a score to start the discussion, and your strategy tells you when to overrule it. The six checks do the same for the choice of model."],
    ['p',"You now have a clear choice, written on two pages. So far you are the only person who agrees with it."]
  ]
},

{
  id:'a6', num:'A6', part:6, curriculumTier:'reference', phase:0, prerequisites:['a5'], nextUnits:['a7','b3'], minutes:600, labs:[],
  /* Refresher (audit plan, Phase 3b): pass 80% for the one-page summary, with what changes when AI is involved. */
  selfcheck:{"kind": "refresher", "pass": 0.8, "items": [{"q": "What should each roadmap item promise?", "opts": ["A fixed delivery date that sales can promise", "A list of screens", "A change for users, and when to stop", "The names of the engineers who will build it"], "a": 2, "why": "Roadmaps promise outcomes, not dates. A kill criterion says when to stop.", "see": "Idea 1: Roadmaps should promise outcomes, not dates"}, {"q": "What is a guardrail metric?", "opts": ["A number that must not get worse", "The main goal of the quarter", "The number of tasks the team finished this quarter", "A metric only finance reads"], "a": 0, "why": "Like the railing on a bridge, it stops a win in one place from causing harm in another.", "see": "Idea 2: OKRs, input metrics and guardrails"}, {"q": "What is a pre-mortem?", "opts": ["A review held soon after the launch, with everyone in the room", "A budget check", "A meeting to decide who was to blame for a failure", "Imagining that the project has failed"], "a": 3, "why": "It surfaces risks while there is still time to act on them.", "see": "Idea 4: Write for bosses, and imagine failure first"}, {"q": "Which guardrail matters most for an AI feature’s OKR?", "opts": ["The number of meetings the team held to discuss the launch", "The share of wrong or unsupported answers", "The size of the prompt in words", "The model’s release date"], "a": 1, "why": "An AI feature can grow use while getting worse. Guard the quality.", "see": "Idea 2: OKRs, input metrics and guardrails", "ai": true}, {"q": "Why do AI roadmap items especially need a kill criterion?", "opts": ["Because AI work is quick, so there is time to start again", "Because the model may never reach the quality you need", "Because senior people do not trust AI and want a reason to end it", "Because models never improve"], "a": 1, "why": "Agree in advance what score would make you stop.", "see": "Idea 1: Roadmaps should promise outcomes, not dates", "ai": true}, {"q": "Which stakeholder is easy to forget on an AI project?", "opts": ["The office manager", "The person who books meeting rooms", "A user in another country who never uses it", "The person who owns data protection"], "a": 3, "why": "AI work often touches personal data. Find who can say no early.", "see": "Idea 3: Map the people who can help or stop you", "ai": true}], "summary": {"core": ["Roadmaps promise outcomes, not dates, and each item has a kill criterion.", "An OKR has a goal in words, key results, input metrics and guardrail metrics.", "Map who has power and who cares, and name the person who can say no.", "Write a short decision memo, run a pre-mortem, and track dependencies and risks early."], "ai": ["Guard quality: an AI feature can grow in use while its answers get worse.", "Set the score that would make you stop before you start, because the model may not get there.", "Find the data protection owner early; they can stop an AI launch."]}},
  title:'Roadmaps, OKRs and getting stakeholders on board',
  concept:"You have a strategy that only you have agreed to. Now you turn it into something a team can follow and leaders can back. You make a roadmap, write OKRs (goals with numbers), find out who can say no, and run a pre-mortem, where you imagine the project has failed.",
  takeaway:[
    'Make a now/next/later roadmap. Each item says what should change, and its kill criterion (when to stop).',
    'Write one goal in words. Then add key results (numbers that show you got there), input metrics and guardrail metrics. A guardrail is like the railing on a bridge.',
    'Draw a grid of people. Mark who has power and who cares. Name the person who can say no and stop the plan.',
    'Write a short memo that asks the boss for a yes or no. Before you start, run a pre-mortem: imagine the project failed and ask why.',
    'List what you need from other people, and what could go wrong. Do it early, so nothing surprises you later.'
  ],
  needs:[['A written strategy','The roadmap turns your strategy into outcomes, in a sensible order.','A5'],
         ['A prioritised list (a list sorted by what matters most)','It decides what goes in the “now” column.','A5']],
  capstone:{
    title:'Turn the strategy into a plan other people can back',
    brief:"A strategy that nobody can follow changes nothing. So you turn yours into a plan with outcomes and numbers, and find out who must agree to it. You write a roadmap, goals with key results, and a decision memo. The plan ends at the point where the developer kit is ready to show.",
    where:'Written only. A plan, a memo and a map of people. No code needed.',
    steps:[
      'Draw a roadmap with three columns: Now, Next and Later. Fit it to the rest of this course. Now is the next few chapters. Later ends with a working demo of the developer kit at the Part V capstone. Each item must be an outcome, such as “a developer can paste text and see it cleaned”. A feature name alone is not enough.',
      'For every roadmap item, write four things: an owner, the proof that it matters, what it needs from others, and a stopping rule. The stopping rule is the result that would make you give up. For example: “Stop if fewer than half of the pattern checker’s results are right on my answer key.”',
      'Write one objective (the goal, in words). Then write three or four key results (the goal’s numbers). Keep two kinds apart. Product results are about people, like “five developers add the kit in under ten minutes”. Quality results are about the tool, like “the tool finds at least 90 of every 100 Aadhaar numbers”.',
      'Add one guardrail. It is a number you refuse to let get worse while you chase the others. For example: “False alarms stay below 5 in every 100 sentences.”',
      'Make a map of the people who will judge the project or be affected by it. They are: the developer who adds the kit, the compliance reviewer, the end user and an employer reading your portfolio. Mark each one high or low on influence (how much power they have). Mark each one high or low on interest (how much they care). Then name who could say no.',
      'Imagine it is a year from now and the project has failed. Write five reasons why. This is called a pre-mortem. For each reason, write one thing you will do now to make it less likely.',
      'Write a one-page memo to the person who decides. Ask for a yes or a no on the plan.'
    ],
    done:[
      'A now, next and later roadmap. Every item is an outcome with a stopping rule.',
      'One objective with three or four key results, and one guardrail.',
      'A map of the people involved. The person who could say no is named.',
      'A pre-mortem with five reasons for failure, and an answer to each.',
      'A one-page decision memo.',
      "A score from 0 to 3 for each item above, using this chapter’s scale. Move on when every score is 2 or more."
    ]
  },
  check:[
    ['Is each roadmap item an outcome rather than a feature?',
     'Read each item aloud. If it names something you will build, like “growth alerts”, rewrite it as the change you expect, like “leads spot new issues in their first week”. The feature is only one way to reach the outcome, and it may not be the best way.'],
    ['Could a team game your key results while harming users?',
     'Try it. Say a key result is “alerts sent per week”. The easy way to hit it is to send more alerts, including useless ones. So add a guardrail metric, such as “fewer than one in five alerts dismissed as not useful”. Then the only way to win is to help users.'],
    ['Who can veto the project, and what evidence do they need?',
     'Name them. For an AI product in a B2B company, it is often the security or privacy lead. They need to know where the data goes and whether it is stored. Find out what they need early, because a late “no” from them costs more than any feature.']
  ],
  story:[
    ['c','On your route',"First, go through it quickly, in about twenty minutes: read it and answer the boxes. The project task at the end can wait until later."],
    ['c','Before you start',"The first pass takes about twenty minutes. In full, this chapter takes about ten hours. Keep your strategy memo and RICE scores from A5 open next to you."],

    ['p',"In A5 you chose what to do first and what not to do. Other people now have to act on that choice. The team needs steps it can follow, and the people who hold the money and the approvals need a reason to say yes."],
    ['p',"The chapter gives each of them what they need. The team gets a roadmap and goals with numbers. The leaders get a map of who must agree and a one-page memo. At the end you imagine that it all went wrong, so that you can prevent it."],

    ['h','Idea 1: Roadmaps should promise outcomes, not dates'],
    ['p',"The usual roadmap is a list of features with delivery dates. The dates are guesses, and the features are hopes about what will help. When either one is wrong, the roadmap becomes a list of broken promises."],
    ['p',"An <strong>outcome roadmap</strong> uses three columns instead of dates. The table shows what each column means and how sure you can be."],
    ['tb',['Column','Meaning','How sure we are'],[
      ['Now','What we are doing now','Promised'],
      ['Next','What we expect to do after that','Likely, but may change'],
      ['Later','What we are looking into','Ideas, sorted by what we think today']
    ]],
    ['p',"Each item in a column is an outcome, which means a change you want to see. Next to it you write the details that help you manage it. Here is one item from Theme Finder’s roadmap."],
    ['tb',['Field','Example'],[
      ['Outcome','Support leads (the people who run the help desk) spot new issues within their first week'],
      ['Evidence','3 of 5 interviews described missing a fast-growing issue'],
      ['Owner','Product manager and one engineer'],
      ['Dependency (something you need from others)','Read access to the help desk’s API'],
      ['Kill criterion','Stop if fewer than half of design partners act on an alert within four weeks']
    ]],
    ['p',"Outcome roadmaps matter even more for AI work. You often cannot know in advance whether a model will be good enough, so the stopping line in the last row, the <strong>kill criterion</strong>, does the job that a date used to do."],
    ['key',"A kill criterion set in advance makes it much easier to stop work that has gone wrong."],
    ['do',"Turn the guard’s first job into an outcome",[
      ['p',"Write one “now” item for the guard as an outcome. Fill in all five fields from the table."],
      ['x','You should have one roadmap item. Check the kill criterion. Is it a number you can really measure within a few weeks?']
    ]],

    ['h','Idea 2: OKRs, input metrics and guardrails'],
    ['p',"The roadmap says what you will work on. The team also needs to know what success looks like in numbers. A common way is <strong>OKRs</strong>: objectives and key results."],
    ['p',"The <strong>objective</strong> says what you want, in words. The <strong>key results</strong> are three or four numbers that show you got there. Think of it like a school report: the goal is “do well”, and the marks prove it. Here is an example for Theme Finder."],
    ['code','Objective: Support leads trust Theme Finder for their weekly report\n\nKR1  8 of 10 design partners use it for 4 weeks in a row          (product outcome)\nKR2  Report preparation drops from ~3 hours to under 30 minutes  (product outcome)\nKR3  Theme precision on the 50-ticket test set is at least 85%    (model metric)\n\nGuardrail metric  Fewer than 1 in 5 alerts are dismissed as not useful'],
    ['p',"KR1 and KR2 are about people, and KR3 is about the model. Good key results are <strong>outcomes</strong>, meaning what changes for users. They are not <strong>outputs</strong>, meaning what you ship. “Ship growth alerts” is an output. “Leads catch new issues in their first week” is an outcome."],
    ['p',"A key result moves slowly, so the team needs two more kinds of number. An <strong>input metric</strong> is something the team can change directly and expects to move the outcome. For example, the share of tickets given a theme."],
    ['p','The second is a <strong>guardrail metric</strong>. It is a number that must not get worse while you chase the key results. For example, the false-alarm rate or the cost per customer.'],
    ['c','Why this matters','Keep model numbers and product outcomes apart. A model can score 95% precision (of what it flags, 95% is right) while users still ignore the report because it comes too late. You need both kinds of number. But only the product outcome tells you if users are better off.'],
    ['do',"Set the guard’s numbers, then try to cheat them",[
      ['p',"Write one objective and three key results for the guard. Label each key result as a product outcome or a model number. Add one guardrail metric."],
      ['x','You should have one objective, three labelled key results and a guardrail metric. Now try to cheat each key result. How could a team hit the number and still make things worse for users?']
    ]],
    ['q','I515'],
    ['q','I516'],

    ['h','Idea 3: Map the people who can help or stop you'],
    ['p',"You have a roadmap and numbers. Neither moves until certain people agree, and those people want different things. A <strong>stakeholder map</strong> puts each person on two lines: how much influence they have over the project, and how much they care about it."],
    ['p','The grid tells you how to treat each group. Read the examples in each box to get a feel for it.'],
    ['tb',['','Low interest (cares little)','High interest (cares a lot)'],[
      ['High influence (lots of power)','Keep satisfied (e.g. CFO, security lead)','Work closely with (e.g. head of support, your manager)'],
      ['Low influence (little power)','Keep informed (e.g. other product teams)','Keep involved (e.g. support agents, design partners)']
    ]],
    ['p','For each important stakeholder, write two more things. The first is their <strong>incentive</strong>, which is what they are judged on, like marks in an exam. It tells you how they will react. The second is their <strong>decision right</strong>. Do they decide, do they advise, or can they block it with a veto (a power to say no)?'],
    ['c','Watch out','In AI products, the security, legal and privacy leads often have a veto but little day-to-day interest. They sit in the “keep satisfied” box until the day before launch, when they say no. Talk to them early.'],
    ['do',"Find the person who can stop the guard",[
      ['p',"Place at least five stakeholders for the guard on the grid. Start with the people from the story: Lakshmi, Farah, Imran and the founders. Circle anyone who can veto the project."],
      ['x',"You should have a filled grid with at least one person circled. If nobody can veto the project, you have probably missed someone. Ask who has to approve new software or new ways of moving data."]
    ]],

    ['h','Idea 4: Write for bosses, and imagine failure first'],
    ['p',"Once you know who decides, you have to ask them. Executives read fast and decide a lot, so write in a way that lets them act after the first paragraph. A good decision memo follows this order."],
    ['n',[
      '<strong>The decision or ask</strong>, in the first sentence.',
      '<strong>Why now</strong>: the problem and the proof, in two or three sentences.',
      '<strong>Options</strong> you thought about, including doing nothing.',
      '<strong>Your recommendation</strong> and what it costs.',
      '<strong>Risks</strong>, and what would make you change course.'
    ]],
    ['p',"The last line of the memo needs honest risks, and people rarely name those about a plan they like. A <strong>pre-mortem</strong> makes it easier. Imagine it is six months from now and the project has failed. Everyone writes down, alone, why it failed. Then you plan to stop the most likely causes."],
    ['p',"It works because people will name risks about a pretend failure that they would never mention about a plan that is still alive."],
    ['do',"Imagine the guard has failed",[
      ['p',"Write three reasons the guard might have failed six months from now. For each one, write one thing you can do this month to make it less likely."],
      ['x','You should have three reasons for failure, each with a step to prevent it. The best reasons are specific, like “the security review took four months”. Vague ones, like “we ran out of time”, help much less.']
    ]],
    ['q','I517'],

    ['h','Idea 5: Track dependencies and risks'],
    ['p',"Many of the reasons people write in a pre-mortem are about other teams. A <strong>dependency</strong> is anything you need from outside your team: another team’s work, a vendor (a company you buy from), access to data, or an approval. Plans slip here, because you do not control these things."],
    ['p',"The best defence is a simple risk list. For each risk, write how likely it is, how much damage it would do, who owns it, and what you are doing about it."],
    ['tb',['Risk','Likelihood','Impact','Owner','Mitigation'],[
      ['Security review delays access to ticket data','High','High','PM','Start the review in week 1. Prepare the data-flow diagram (a drawing of where data goes) now.'],
      ['Model provider changes its pricing','Medium','Medium','Engineering lead','Keep the test set (your list of questions with known answers) free of any one vendor, so switching takes days'],
      ['Precision stays below 85%','Medium','High','PM and engineer','Give it a time limit of three weeks, then narrow the use case (make the job smaller)']
    ]],
    ['p','AI products carry a few risks of their own. The model’s quality may never reach the bar. The provider may change the model underneath you. And approvals to use data can take months.'],
    ['c','From delivery to product','You already keep a risk and issue log (what could go wrong, and what has) and a stakeholder register (who cares). Keep both. Only the first column changes. A delivery log starts with the milestone and its date. A product log starts with the outcome and its kill criterion. In the stakeholder grid, add each person’s incentive and whether they can veto. Your government experience helps you fill it fast.'],
    ['p',"To practise the whole chapter at once, turn something you delivered into this new style."],
    ['try',{"id": "a6-translate", "mins": 10, "min": 120, "about": "career", "log": "Decisions I owned before this course", "bg": "Take a milestone you delivered in your own job, and rewrite the date as a result.", "task": "Rewrite one milestone you delivered as a result.", "f": [["The milestone as it was", "Portal live in all districts by 31 March"], ["The result it was for", "At least …% of … within …"], ["The proof, and who owns the number"], ["When you would have stopped"], ["What you would have had to decide"]], "after": "A strong answer. <strong>Milestone:</strong> citizen portal live in all districts by 31 March. <strong>Outcome:</strong> at least 60% of grievance applications (complaints) in the pilot districts are filed online within eight weeks of go-live. <strong>Evidence:</strong> the help-desk log shows most applicants still walk to the block office, which costs them a day’s wage. <strong>Owner:</strong> me, with the district nodal officer. <strong>Kill criterion:</strong> if fewer than 20% file online after eight weeks, stop adding districts and fix the form first. <strong>What I would have had to decide:</strong> whether to go live in districts with weak connectivity, instead of delivering to the date. Your numbers will differ."}],
    ['try',{"id": "a6-memo", "mins": 12, "min": 150, "about": "project", "bg": "Now use all of it for one request. Your project needs people and money, and a busy leader may read only your first paragraph.", "task": "Write that first paragraph, one line for each box.", "f": [["What I am asking for"], ["Why now"], ["The cost"], ["The biggest risk"]], "after": "A strong opening: <strong>I am asking for one engineer for eight weeks to pilot Theme Finder with ten support teams.</strong> Three of five support leads we interviewed miss fast-growing issues because tickets are tagged inconsistently, and each spends about three hours every Monday on the report. The pilot costs one engineer and about ₹15,000 in model usage. The biggest risk is the security review of sending ticket data to a model provider. We have started it this week, and we will stop the pilot if precision on our test set stays below 85% after three weeks."}],

    ["q", "I657"],
    ["q", "I658"],
    ['h','What you have learned'],
    ['p',"You now have a roadmap that promises outcomes, each with a point where you would stop. OKRs say what success looks like, and guardrails stop you from reaching it in a way that hurts users."],
    ['p',"You also know who can say no, how to ask them, and what is most likely to go wrong."],
    ['p',"The plan tells everyone what should change and why. It does not yet tell an engineer what to build on Monday."]
  ]
},

{
  id:'a7', num:'A7', part:6, curriculumTier:'reference', phase:0, prerequisites:['a6','a3'], nextUnits:['b2','b4'], minutes:840, labs:[],
  /* Refresher (audit plan, Phase 3b): pass 80% for the one-page summary, with what changes when AI is involved. */
  selfcheck:{"kind": "refresher", "pass": 0.8, "items": [{"q": "Where should a PRD start?", "opts": ["From the problem", "From the technology to use", "From the screen design", "From the launch date"], "a": 0, "why": "A PRD that starts from the solution cannot tell you if the solution is right.", "see": "Idea 1: Start the PRD from the problem"}, {"q": "What is a thin slice?", "opts": ["One finished layer, such as the whole database, tested and ready for the others to build on", "A design mock-up", "A list of every feature", "The smallest piece a real user can try from start to end"], "a": 3, "why": "It tests the thing you are most afraid of getting wrong, early.", "see": "Idea 3: Build a thin slice that works from start to end"}, {"q": "In a usability test, what should you do when the user gets stuck?", "opts": ["Show them where to click, and go on", "Stay quiet, and ask afterwards", "Explain the design", "End the test, fix the screen at once and start again"], "a": 1, "why": "Hints hide the problem you came to find.", "see": "Idea 5: Show people a rough version, and test without helping"}, {"q": "What must an AI feature’s acceptance criteria include?", "opts": ["“The AI should be accurate”", "A score to reach on a named test set", "“The demo should impress the client and their manager”", "“The model should be the newest”"], "a": 1, "why": "You cannot test “accurate”. You can test a number on a fixed set of cases.", "see": "Idea 1: Start the PRD from the problem", "ai": true}, {"q": "Which user story is special to an AI feature?", "opts": ["How the user logs in, and what happens when they forget the password", "How the user changes the size and colour of the text", "How the user prints a page", "What the user can do when the AI is wrong"], "a": 3, "why": "Wrong answers will happen. The story says how the user notices and recovers.", "see": "Idea 2: Break the work into stories, including the odd cases", "ai": true}, {"q": "Why time-box AI work in a sprint?", "opts": ["You cannot know how long good quality takes", "AI engineers need more time than others for the same work", "Because sprints are shorter for AI", "Because estimates are banned"], "a": 0, "why": "Set a time limit, check the score, then decide to continue, change or stop.", "see": "Idea 4: Plan sprints, guess honestly, and look back after each one", "ai": true}], "summary": {"core": ["Start the PRD from the problem, with acceptance criteria you can measure.", "Break work into user and job stories, including the odd cases.", "Build the thinnest slice that works from start to end and tests your biggest fear.", "Plan sprints honestly, look back after each, and test prototypes without hinting."], "ai": ["Acceptance criteria for AI are a number on a fixed test set, not “should be accurate”.", "Write the story for when the AI is wrong: what the user sees and how they recover.", "Time-box AI work, because reaching a quality target cannot be estimated in advance."]}},
  title:'Specs, stories and prototypes: from decision to delivery',
  concept:"The plan says what should change. Now you take its first item and turn it into something engineers can build and users can try. You write a PRD (the document that says what to build), break it into small stories, and cut the smallest useful version. Then you plan two short rounds of work and test a rough model with real people.",
  takeaway:[
    'Write a PRD that starts from the problem. Give it acceptance criteria that you can measure.',
    'Write user stories and job stories. Cover the odd cases, including what the user sees when the AI gets it wrong.',
    'Cut an MVP into one thin slice that works from start to end. It tests the thing you are most afraid of getting wrong.',
    'Plan sprints. For AI work you cannot guess, set a time limit (a time-box). Then hold a retrospective (a look back at what happened).',
    'Pick how rough or polished the prototype should be. Run a usability test (watching people try it) without hinting.'
  ],
  needs:[['An outcome roadmap','The PRD describes the first item in its “now” column.','A6'],
         ['Your riskiest unknown (the thing you are least sure about)','The MVP should test it.','A3']],
  capstone:{
    title:'Write the requirements, test a first prototype and plan two sprints',
    brief:'Now you describe exactly what version 1 of the developer kit must do. You show a rough version to real people. And you plan the work. In this chapter you learned to write a requirements document (a PRD), which starts from the problem. You learned to choose how polished a prototype should be. You learned to plan sprints that include work you cannot guess. Here you do all three.',
    where:'Written only for the requirements and the plan, plus a prototype with no code. The <a href="#/playground">Playground</a> in this app is enough for a first version. Google AI Studio or Lovable can turn it into a clickable screen. No Python needed.',
    steps:[
      'Write a requirements document (a PRD) with these headings: the problem and the proof for it; who it is for; what is in version 1; what is not in version 1; what the user sees in each situation, including when the tool is unsure or wrong; how the AI behaves; how you will test it; how you will measure success; how it will be released; security; and open questions.',
      'Under “what is in version 1” and “what is not in version 1”, draw a clear line. Say which kinds of writing, which IDs, and which of the kit, the gateway and the extension you will really build.',
      'Write six user stories in the form “As a [who], I want [what], so that [why]”. At least two must be about something going wrong. For example: “As a developer, I want to be told when the tool is unsure, so that I can ask the user.”',
      'Build a clickable prototype. It is a page with a text box, a button and a result area. The result shows the text with personal details swapped out. The quickest first version is the <a href="#/playground">Playground</a> in this app: the system prompt is your detector, and the message box is the text box. For a screen you can hand to a user, Google AI Studio or Lovable will make one. The detection can be fake for now, because you are testing the screen, not how right it is.',
      'Ask three real people to try it. Give each the same task, such as “paste this message and tell me what you think happened to it”. Do not help them. Write down where each person got stuck.',
      'Plan two one-week sprints in a spreadsheet or in Jira (a tool teams use to track work). For each story, write what counts as done, what it needs from others, and what you will show at the end. After the first sprint, hold a short review. Write down what you will change.'
    ],
    done:[
      'A requirements document that an engineer could size up without asking you what success means.',
      'Six user stories. At least two are about things going wrong.',
      'A clickable prototype, and notes from three people who tried it.',
      'A two-sprint plan, with a review after the first sprint.',
      "A score from 0 to 3 for each item above, using this chapter’s scale. Move on when every score is 2 or more."
    ]
  },
  check:[
    ['Can engineering estimate the PRD without guessing the outcome?',
     'Give the PRD to an engineer and ask what “done” means. If they have to guess, add a measurable acceptance criterion. This happens, for example, when the spec says “accurate themes” with no number. A better line is “at least 85% of themes match the lead’s own grouping on the 50-ticket test set”.'],
    ['What is the smallest end-to-end vertical slice?',
     'It is the thinnest version that goes all the way from input to user value. For the ticket example: import one week of tickets from one help desk, group them, show five themes and email them to one lead. It skips settings, other help desks and history, but a real user can try it.'],
    ['Do the acceptance criteria cover failure, uncertainty and refusal states?',
     'Check for criteria like these. “If no theme has more than five tickets, say so instead of inventing one.” “If the model times out, show last week’s report with a notice.” “Tickets in other languages are grouped or flagged, never dropped silently.” If criteria like these are missing, the product will fail in production in ways nobody planned for.']
  ],
  story:[
    ['c','On your route',"First, go through it quickly, in about twenty minutes: read it and answer the boxes. The project task at the end can wait until later."],
    ['c','Before you start','In full, this chapter takes about 14 hours, spread across a week or more because of the user tests. For the prototype, the <a href="#/playground">Playground</a> in this app is enough to start. A free account on Figma, Lovable or Google AI Studio gives you a nicer screen. For the sprint plan you need Jira or a spreadsheet. Core chapter 18 goes deeper on AI PRDs. This chapter covers the basics of managing a product.'],

    ['p',"In A6 you made a plan and found the people who must agree to it. In the story, the founders have now said yes. Imran draws the guard on a napkin, and the team sees that nobody could build from the drawing. That is where you are too."],
    ['p',"This chapter turns the first item on your roadmap into something people can build and try. You write the description, cut it into small pieces, choose the smallest version that is useful, and plan the work. At the end you watch a real person use a rough model of it."],

    ['h','Idea 1: Start the PRD from the problem'],
    ['p',"The description is called a <strong>PRD</strong>, short for product requirements document."],
    ['p',"A good PRD starts with the problem and the proof for it, and only then describes the answer. Engineers make better decisions when they know the problem they are solving. You already have most of the first half from A3 to A5."],
    ['p','A PRD for an AI feature has these parts, in this order.'],
    ['n',[
      '<strong>Problem and evidence.</strong> What is wrong today, for whom, and how you know.',
      '<strong>Users.</strong> Who this is for, and who it is not for.',
      '<strong>Scope and non-goals.</strong> What is in, and what you leave out on purpose.',
      '<strong>UX states.</strong> What the user sees when it works, when it is unsure, when it fails and when it refuses.',
      '<strong>AI behaviour.</strong> What the model does, what you hand it, and what it must never do.',
      '<strong>Evaluations.</strong> The test set and the pass mark.',
      '<strong>Metrics, rollout and security.</strong> How you will measure success, release step by step, and keep data safe.',
      '<strong>Open questions.</strong> What you do not know yet.'
    ]],
    ['p',"The most important part is the <strong>acceptance criteria</strong>: the tests that tell you the feature is done. Each one must be something you can check."],
    ['p',"An AI feature gives slightly different answers each time, so its criteria describe a rate over a test set and not one right answer. Here are vague wishes for Theme Finder, next to criteria you can check:"],
    ['tb',['Cannot be checked','Can be checked'],[
      ['Themes (topic labels) are accurate','On the 50-ticket test set, at least 85% of themes match the lead’s own grouping'],
      ['It is fast','The weekly report is ready within 2 minutes for up to 1,000 tickets'],
      ['It handles bad input','If fewer than 20 tickets are imported, it says so and does not make themes']
    ]],
    ['c','From delivery to product','Government projects often start from a requirements specification: a long list of what the system must do. It says what to build. A PRD starts one step earlier, with the problem and the proof. It ends with a pass rate you can check. If you have signed off a specification, rewrite one line of it as a criterion you can check.'],
    ['c','Tip',"There is a fillable AI PRD template in the <a href=\"#/templates/prd\">workbench</a>. Use it for the project task."],
    ['do',"Write three checks for the guard’s first feature",[
      ['p',"Take the “now” item from your roadmap. Write three acceptance criteria for it. Make each one checkable: a number, a test set or a clear condition."],
      ['x','You should have three criteria. For each one, ask yourself: could two people disagree about whether it passed? If yes, it cannot be checked yet.']
    ]],
    ['q','I518'],

    ["c", "If an agent will build it", "More teams now hand the PRD to a coding agent to build. Chapter 18 shows how to write it as a spec the agent can follow and a test can check."],
    ["h", "Write the announcement first: Working Backwards"],
    ["p", "If the problem section is hard to write, try starting from the other end. <strong>Working Backwards</strong> means writing the customer’s announcement before you build anything. It is a short press release, about half a page."],
    ["p", "It has a headline a customer would understand, one paragraph on the problem, one on how it works, and a quote from a customer. The quote is the catch: you do not have one yet. Write it as a made-up line, mark it “imagined”, and then go and get a real one. If the page reads well with the imagined quote and badly with the real one, that has told you something."],
    ["p", "Add two lists of questions. Customer questions are what a buyer asks on day one, such as “What does it cost?” Internal questions are the hard ones from your own team: “Who maintains it?” and “What if it is wrong?” Only then write the requirements, and let each one trace back to a line of the announcement."],
    ["key", "If you cannot write a clear announcement, you are not ready to write requirements. Write it first, and let it fail early."],
    ["q", "I643"],
    ['h','Idea 2: Break the work into stories, including the odd cases'],
    ['p',"A PRD describes the whole feature, and a team cannot build the whole feature at once. It needs smaller pieces. The usual piece is a <strong>user story</strong>, which describes one bit of value from the user’s point of view."],
    ['code','As a [role], I want [action], so that [benefit].\n\nAs a support lead, I want to see the five biggest themes from last week,\nso that I can tell the product team what to fix first.'],
    ['p',"A <strong>job story</strong> starts from the situation, not the role. It uses the job statement you learned in A3, and often gives engineers more useful context."],
    ['code','When I open the report on Monday morning, I want to see what is new\nsince last week, so I can raise it before it grows.'],
    ['p',"Every story needs acceptance criteria. It also needs <strong>edge cases</strong>, the unusual inputs that break things. AI features have some that ordinary software does not. Here they are for Theme Finder. The last row is the reason the guard exists."],
    ['tb',['Edge case (an odd situation)','What should happen'],[
      ['No clear themes this week','Say so. Do not make up themes.'],
      ['Tickets in another language','Group them, or mark them clearly. Never drop them without telling anyone.'],
      ['Model takes too long and gives up (times out)','Show last week’s report with a notice'],
      ['Model is unsure','Mark the theme as low confidence'],
      ['Ticket has personal data (someone’s private details)','Take it out before you send the text to the model']
    ]],
    ['do',"Write one story for the guard, with its odd cases",[
      ['p',"Write one user story for the guard, with two acceptance criteria and three edge cases. Make at least one edge case about AI."],
      ['x','You should have one story, two criteria and three edge cases. The AI one is usually about doubt, wrong answers or the model saying no.']
    ]],

    ["h", "What does “done” mean?"],
    ["p", "Stories let several people work at once, so the team must agree on what “finished” means. A <strong>definition of done</strong> is a short checklist that applies to every story. Without it, “done” means “done on my side”."],
    ["l", ["The acceptance criteria are met, and the product owner has seen it work.", "Tests are written and passing.", "For an AI feature, the evaluation set was run and the score did not drop.", "A real wrong-answer case was tried, and the fallback works.", "The release note and the support note are written.", "The metric events are switched on, so you can see it working."]],
    ["p", "Keep the list to six or seven lines, and agree it before the sprint starts, not at the review. One difference from classic software: for an AI feature, “tests pass” is not enough. The evaluation score and the fallback for a wrong answer belong on the list too."],
    ["key", "“Done” is a team promise, written down, and checked the same way each time."],
    ["q", "I644"],
    ['h','Idea 3: Build a thin slice that works from start to end'],
    ['p',"You have a pile of stories, and one has to come first. An <strong>MVP</strong>, a minimum viable product, is the smallest thing that tests your riskiest guess with real users. It is not a small copy of the whole product."],
    ['p',"There are two ways to cut the work into something that small."],
    ['l',[
      '<strong>Horizontal slices</strong> build one layer at a time. First all the data import, then all the processing, then all the screen. Nothing works for a user until the last layer is done.',
      '<strong>Vertical slices</strong> build a thin version of every layer. A user can try something from the first week.'
    ]],
    ['p',"Vertical slices are the better choice here, because a user can react from the first week. For Theme Finder, the first vertical slice looks like this."],
    ['code','One help desk  →  last week’s tickets  →  group into themes  →  show top 5  →  email one lead\n\nLeft out for now: other help desks, history, settings, alerts, sharing'],
    ['key','Build the thinnest slice that lets a real user try the core value. Everything else can wait until you know it works.'],
    ['do',"Cut the guard’s first slice",[
      ['p',"Draw the guard’s first vertical slice as one line, like the example above. It starts with a message and ends with a person who gets something useful. Then list what you are leaving out on purpose."],
      ['x','You should have one line from input to user value, and a list of things left out. If the line has more than six steps, look for a step you can do by hand in the first version.']
    ]],
    ['q','I519'],

    ['h','Idea 4: Plan sprints, guess honestly, and look back after each one'],
    ['p',"Once you know what to build first, you need a rhythm for building it. Many teams work in <strong>sprints</strong>, fixed work rounds of one or two weeks. Each one starts with planning and ends with a demo and a look back."],
    ['n',[
      '<strong>Planning.</strong> Pick the stories that fit what the team can do. Start with the most important.',
      '<strong>Estimation.</strong> Size stories against each other, using points or T-shirt sizes (S, M, L). It is easier to agree on small, medium and large than on hours.',
      '<strong>Demo.</strong> Show software that works, not slides.',
      '<strong>Retrospective.</strong> Ask three questions: what went well, what did not, and what will we change next sprint?'
    ]],
    ['p',"AI work is hard to estimate, because you do not know how good the model will be until you try. So <strong>time-box</strong> the unsure work. For example: “Spend three days. If precision on the test set is below 70%, stop and rethink the approach.” This is the kill criterion from A6, at the size of one story."],
    
    ['do',"Put a limit on the most unsure story",[
      ['p',"Pick the most unsure story in the guard’s plan. Write a time-box for it: how long you will spend, what result counts as success, and what you will do if you do not reach it."],
      ['x','You should have one time-box with a length of time, a pass mark and a fallback (what you do instead). The fallback matters most, because it turns a failed try into a decision.']
    ]],

    ["h", "A retrospective that changes something"],
    ["p", "At the end of the sprint the team looks back. A good retrospective has a shape, so that it ends in a change and not only a mood."],
    ["l", ["<strong>Check last time first.</strong> Were the actions from the last retro done? Start there.", "<strong>Gather facts.</strong> Each person writes what went well, what did not, and what surprised them. Do it silently, so the loudest voice does not set the topic.", "<strong>Group and vote.</strong> Pick the one or two themes that matter most.", "<strong>Look for causes, not names.</strong> Ask “why”, as in A3, but about the process.", "<strong>Leave with two actions at most.</strong> Each has an owner and a date."]],
    ["p", "The last step matters most. Ten actions mean none get done. Two actions with names get checked next time."],
    ["key", "A retro that ends without an owner and a date was a chat."],
    ['h',"Idea 5: Show people a rough version, and test without helping"],
    ['p',"All of this planning still rests on guesses about what people will do. Before the team builds anything real, show people a rough version. How rough depends on what you want to learn. <strong>Fidelity</strong> is how close a prototype is to the real thing."],
    ['tb',['Fidelity (how close to real)','Tool (what you make it with)','Good for testing'],[
      ['Low','Paper sketch','Whether the steps make sense'],
      ['Medium','Clickable mock-up in Figma (a design tool)','Whether users can find their way around'],
      ['High','Working prototype: the Playground, Lovable or Google AI Studio','Whether users trust the real AI answer and act on it']
    ]],
    ['c','Watch out','For AI features, use real model replies in your prototype, not perfect made-up ones. Users react differently to answers that are sometimes wrong. That reaction is exactly what you need to learn about.'],
    ['p',"Then you run a <strong>usability test</strong>: you watch a person try your prototype. Give the user a task, not instructions. For Farah it could be: “It is Monday morning. Find the biggest new problem from last week.” Then watch and stay quiet. Note where they pause, click the wrong thing or look lost."],
    ['p','The hardest part is not helping. When a user gets stuck, that is your finding. Three to five users will show you most of the serious problems.'],
    ['try',{"id": "a7-test", "mins": 10, "min": 100, "about": "project", "bg": "Plan a usability test for your prototype of the guard, or for a sketch of it.", "task": "Write the plan for a test with one user.", "f": [["Task 1, in the words you will say"], ["Task 2"], ["What I will watch for"], ["The one thing I want to learn"]], "after": "A strong plan: <strong>Task 1:</strong> “It is Monday morning. Find the biggest new problem from last week.” <strong>Task 2:</strong> “You think one theme is wrong. Tell the tool.” <strong>Watch for:</strong> whether they open the themes or scroll the raw tickets first, how long before they trust a theme, and whether they find the correction button. <strong>Key question:</strong> would they paste these themes into their report without checking? If not, what would they need to see first?"}],
    ['q','I520'],

    ["q", "I659"],
    ["q", "I660"],
    ['h','What you have learned'],
    ['p',"You can now write a PRD that starts from the problem and ends in criteria anyone can check. You can break it into stories, choose a first slice, and limit the work you cannot estimate."],
    ['p',"You also have the first requirements document for the guard, and one person’s reaction to a rough version of it."],
    ['p',"One line in that document should bother you. It says a model will find the private details that rules miss. You wrote it without knowing how a model works, or how often it is wrong."]
  ]
},

{
  id:'a8', num:'A8', part:6, curriculumTier:'selective', phase:3, prerequisites:['a1','a5'], nextUnits:[], minutes:720, labs:[],
  /* Refresher (audit plan, Phase 3b): pass 80% for the one-page summary, with what changes when AI is involved. */
  selfcheck:{"kind": "refresher", "pass": 0.8, "items": [{"q": "How does generative AI differ from predictive AI?", "opts": ["Generative AI is always more accurate, because it was trained on more data", "Predictive AI works without data, while generative AI needs a great deal", "They are the same thing", "One writes new things; the other picks a label or number"], "a": 3, "why": "Each fits different jobs. Not every problem needs a model that writes.", "see": "Idea 1: Two kinds of AI, and which one the guard needs", "ai": true}, {"q": "What is a context window?", "opts": ["The part of the screen where the chat appears and can be scrolled", "The most text the model can read at once", "The time a model takes to answer", "The list of models a provider sells"], "a": 1, "why": "Everything the model sees in one go must fit inside it.", "see": "Idea 2: Tokens, context windows, transformers and attention", "ai": true}, {"q": "What is the difference between training and what you put in a prompt?", "opts": ["There is no difference", "Training changes the model; a prompt shapes one answer", "A prompt changes the model for good, but only for the person who wrote it", "Training happens again each time you ask the model something"], "a": 1, "why": "The model does not learn from your prompt. It forgets it.", "see": "Idea 3: How a model is trained, and what inference means", "ai": true}, {"q": "The model does not know your company’s policies. What should you use first?", "opts": ["Fine-tuning on every policy, repeated each time one of them changes", "A bigger model", "A higher temperature", "RAG: send the right policy page with the question"], "a": 3, "why": "Missing facts are fixed with RAG. Fine-tuning teaches habits, not facts.", "see": "Idea 4: Prompting, RAG or fine-tuning", "ai": true}, {"q": "What is an open-weight model?", "opts": ["One you can download and run yourself", "A model that is free to use on its maker’s website", "A model with no safety training", "One that anyone can open and edit on a public website"], "a": 0, "why": "You host it, so you control the data and the cost, and you carry the work.", "see": "Idea 5: The AI market in one picture"}, {"q": "What does a token roughly mean?", "opts": ["One full sentence, up to the full stop", "One page", "A word, or part of a word", "One user"], "a": 2, "why": "Prices and limits are counted in tokens.", "see": "Idea 2: Tokens, context windows, transformers and attention"}], "summary": {"core": ["Predictive AI picks a label or a number; generative AI writes new things.", "Tokens are the pieces of text a model reads; the context window is how many fit at once.", "Training changes the model for everyone; inference is using the finished model.", "The market has model providers, open-weight models, the machines underneath and the apps on top."], "ai": ["A prompt shapes one answer and is forgotten; the model does not learn from it.", "Missing facts: use RAG. Fine-tuning teaches habits, not facts.", "Everything the model sees must fit in its context window, and every token costs money."]}},
  title:'Generative AI foundations: how the models work',
  concept:"Your requirements document says a model will find private details. This chapter shows what that model is: how it was made, how it writes, and why it is sometimes wrong. You learn as much as a PM needs to make good decisions, and then you test two models on the kind of text the guard will see.",
  takeaway:[
    'Say how predictive AI (AI that picks a label or a number) differs from generative AI, and when each fits.',
    'Explain tokens, context windows, transformers and attention in plain words, using pictures from daily life.',
    'Explain the three stages of training a model. Say how they differ from inference, which is using the finished model.',
    'Pick between prompting, RAG and fine-tuning for a given problem.',
    'Describe the AI market: model providers, open-weight models (models you can download), the machines underneath, and the apps on top.'
  ],
  needs:[['A candidate problem with an AI fit (a problem that AI might suit)','This chapter helps you decide which AI method suits it.','A1'],
         ['A build, buy or partner decision (make it yourself, pay for it, or team up)','This chapter explains what you are buying.','A5']],
  capstone:{
    title:'Run three experiments on how models treat Indian text',
    brief:"Before you build, see for yourself how AI models behave on the text your tool must handle. You run three small experiments on English, Hindi and Hinglish sentences, and write down what you saw. The results tell you whether the line in your requirements document is realistic.",
    where:'The attention viewer inside this chapter, for the attention demo. Write what you saw in the notes box below.',
    steps:[
      'Take starter sentences 1, 2 and 3 from the project page. They are the same kind of message in English, Hindi and Hinglish. Paste each one, one at a time, into the attention viewer in this chapter.',
      'For each sentence, write down how many pieces the text is cut into. Also write down which words the model pays most attention to when it reaches the name and the number. Then write two or three lines on what is different between the three sentences. Add one line on what this viewer does not prove.',
      'Fill in a table that compares three ways of making a model find personal details. You can ask it with a prompt. You can let it look things up in your documents (retrieval). Or you can train it more (fine-tuning). Compare them on how fresh the facts are, private data, writing style, cost, speed and how easy they are to test. Fill it in for the third part of the tool, the context judge. End with the option you choose and why.',
      'Run starter sentences 1 to 8 through two different AI models in the <a href="#/playground">Playground</a>. Fill in <em>Compare with</em>, so that each message goes to both. Use the same instruction for both: “List every piece of personal information in this sentence.”',
      'For each model, write down how many items it found correctly, how many it missed, how long it took and what it cost. Note which sentences it missed. Note whether most of the misses were Hindi or Hinglish.',
      'Write one paragraph. Which model would you start with for this project? What is the one thing you would test next before you trust it?'
    ],
    done:[
      'An attention write-up that names one clear difference you saw between the English, Hindi and Hinglish sentences.',
      'A decision table for the context judge. It ends with a choice and a reason.',
      'A comparison of two models on the same eight sentences. Show found, missed, time and cost for each.',
      'One paragraph naming the model you would start with, and the one thing you would test next.',
      "A score from 0 to 3 for each item above, using this chapter’s scale. Move on when every score is 2 or more."
    ]
  },
  check:[
    ['Why is attention not the same as an explanation?',
     'Attention shows which tokens a single layer weighted when processing another token. A model has dozens of layers, each with many attention heads, and the final answer comes from all of them together. So a bright line in one attention map is a clue about what the model used. It is not a faithful account of why the model answered as it did.'],
    ['When is fine-tuning the wrong fix for missing facts?',
     'Almost always. Fine-tuning changes how a model behaves, such as its tone, its format or how it handles a narrow task. It is a poor way to add facts, especially facts that change. If the model does not know your refund policy, put the policy in the context with RAG. Chapter 19 covers this in depth.'],
    ['What is the difference between training-time learning and context-time conditioning?',
     'Training changes the model’s weights permanently, for every future request. Context-time conditioning means putting instructions, examples or documents into one request. It shapes that one answer and is forgotten afterwards. Almost everything you do as an application builder is context-time.']
  ],
  story:[
    ['c','On your route',"First, go through it quickly, in about twenty minutes: read it and answer the boxes. The project task at the end can wait until later."],
    ['c','Before you start',"The first pass takes about twenty minutes. In full, this chapter takes about twelve hours. You need nothing outside this site. The attention viewer is inside the chapter. The <a href=\"#/playground\">Playground</a> compares two models side by side once you have connected one on the <a href=\"#/setup\">setup page</a>."],

    ['p',"The requirements document you wrote in A7 asks a model to find names, addresses and numbers. In the story, Anaya has said “powered by AI” for two years and finds that she cannot explain it. From here the course moves from what to build to how it works."],
    ['p',"You do not need the maths. You need to answer three questions about the guard. Is a model the right tool for this job? Why would it make mistakes? And when it does, what can you change?"],

    ['h',"Idea 1: Two kinds of AI, and which one the guard needs"],
    ['p',"The first question starts with a split you will hear often. Both kinds of AI learn patterns from data and make predictions. What differs is what they predict."],
    ['tb',['','Predictive AI','Generative AI'],[
      ['Output (what comes out)','A label or a number','New content: text, images, code or audio'],
      ['Examples','Spam or not spam; the chance a customer cancels; next month’s sales','Writing a first draft of an email; summarising a call; answering a question'],
      ['Training (how it learns)','Examples with labels, for one task','A huge amount of general data, then adapted to follow instructions'],
      ['Tasks per model (jobs one model does)','Usually one','Many, chosen by the instructions you give'],
      ['Typical cost per use','Very low','Higher, and it grows with the length of input and output']
    ]],
    ['p','A large language model, or <strong>LLM</strong>, is generative AI for text. Picture a parrot that has read a whole library. It guesses the next piece of text, again and again, and that is how it writes whole answers.'],
    ['c','Why this matters','Not every AI problem needs generative AI. Guessing which customers will cancel is a predictive job. A small classic model (an older, simpler kind) does it more cheaply and more reliably. Chapter 2.4 shows how far a simple sorter can go.'],
    ['do',"Tell the two kinds apart",[
      ['p',"List three AI features you have used lately, and label each one as predictive or generative. Then label the guard’s job: marking which words in a message are private."],
      ['x',"You should have three labelled features. Recommendations, fraud alerts and spam filters are predictive. Chat assistants, image makers and meeting summaries are generative. The guard’s job sounds predictive, because it puts a label on words. A language model can still do it, and you will compare both ways later."]
    ]],
    ['q','I523'],

    ['h','Idea 2: Tokens, context windows, transformers and attention'],
    ['p',"A language model guesses the next piece of text. So what does it see when it reads yours? It does not see words. It sees <strong>tokens</strong>, small pieces of text. A token is often a whole word and sometimes only part of one. In English, one token is about three-quarters of a word on average."],
    ['p',"Each request can hold only so many tokens, counting both your message and the model’s answer. This limit is the <strong>context window</strong>. You can think of it as the model’s desk: everything it uses to answer must fit on the desk."],
    ['p',"To guess the next token well, the model must know which earlier tokens matter. Modern models do this with a design called the <strong>transformer</strong>, whose key part is <strong>attention</strong>. For each token, attention works out which other tokens matter most. It is like a student who underlines the key words in a question."],
    ['p',"For example, take the sentence <em>“The trophy did not fit in the suitcase because it was too big”</em>. You know that “it” means the trophy. Attention is how the model links “it” to “trophy” and not to “suitcase”. In the guard, the same thing helps a model tell a person’s name from a street name."],
    ['p',"You can watch this happen. The viewer below runs a small real model, GPT-2, inside your browser. Type a sentence, then pick a word to see which earlier words it pays attention to."],
    ['embed','https://poloclub.github.io/transformer-explainer/','Transformer Explainer · Polo Club of Data Science, Georgia Tech',680],
    ['x','You will see your sentence cut into tokens and passed through the model. Open an attention head (one of the model’s many small spotlights) to see which earlier tokens each token looks at. Try the trophy sentence and look at “it”. In some heads it links strongly to “trophy”.'],
    ['p','On your own computer, with PyTorch (a free toolbox for building AI models) installed, the same picture comes from a few lines of code. PyTorch cannot run inside a web page, so this block has no Run button here.'],
    ['code','!pip install -q transformers bertviz\n\nfrom transformers import AutoTokenizer, AutoModel\nfrom bertviz import head_view\n\nname = "bert-base-uncased"\ntok = AutoTokenizer.from_pretrained(name)\nmodel = AutoModel.from_pretrained(name, output_attentions=True)\n\ntext = "The trophy did not fit in the suitcase because it was too big."\ninputs = tok(text, return_tensors="pt")\noutputs = model(**inputs)\ntokens = tok.convert_ids_to_tokens(inputs["input_ids"][0])\n\nhead_view(outputs.attentions, tokens)','local'],
    ['x','You will see an interactive diagram with the sentence’s tokens on each side and lines between them. Click the token “it” and switch between layers. In some layers and heads, “it” links strongly to “trophy”.'],
    ['snag',[
      'An error saying a module (a ready-made piece of code) was not found',
      'The install line did not run. Run the first cell (the first box of code) again. Wait for it to finish before you run the rest.',
      'The diagram does not appear',
      'Some browsers and office networks block the embedded viewer. Try Chrome, or open the viewer on its own with the link under it. It shows attention without any setup.',
      'It runs, but “it” does not link to “trophy” in the layer you picked',
      'That is expected. Different layers and heads learn different patterns. Click through several layers. Seeing the pattern in only some places is part of the lesson.'
    ]],
    ['c','Watch out','Attention is a clue, not an explanation. A model has many layers, each with many attention heads, and the final answer comes from all of them together. Never show an attention map as proof of why a model gave an answer.'],
    ['q','I522'],

    ['h','Idea 3: How a model is trained, and what inference means'],
    ['p',"You have seen how a model reads. Its skill comes from training, and the way it was trained explains its mistakes. A chat model is made in three stages."],
    ['n',[
      '<strong>Pre-training.</strong> The model learns to guess the next token from a vast amount of text from the web, books and code. This takes months and costs millions of dollars. The result is a <em>base model</em>. It can continue any text but does not reliably follow instructions.',
      '<strong>Instruction tuning.</strong> The model is trained more on examples of instructions paired with good answers. Now it follows instructions.',
      '<strong>Learning from human feedback.</strong> People look at pairs of answers and pick the better one. The model is trained to prefer answers like the ones people chose. This is often called <strong>RLHF</strong>, short for reinforcement learning from human feedback. It makes the model more helpful and more careful.'
    ]],
    ['p',"All three stages change the model’s <strong>weights</strong>, the billions of numbers inside it that hold what it has learned. In every stage the model is rewarded for likely or well-liked text. No stage checks whether a sentence is true, which is why a model can be wrong and sound sure."],
    ['p',"<strong>Inference</strong> means using the finished model to answer a request. It does not change the weights. When you use a model through an API, you pay for inference, and the charge is by the token."],
    ['key','Training changes the model for good, for everyone. What you put in a prompt shapes one answer and is then forgotten.'],
    ['do',"See that a chat does not train the model",[
      ['p','Open the <a href="#/playground">Playground</a> and tick <em>Keep the conversation</em>. Tell it a made-up fact, such as “My company’s refund window is 17 days.” Ask it about the refund window. Then press <em>Clear</em>, which starts a brand-new conversation, and ask again.'],
      ['x',"It remembers within the conversation, but not in the new one. The fact was in the context, on the model’s desk. It never reached the weights."]
    ]],

    ['h','Idea 4: Prompting, RAG or fine-tuning'],
    ['p',"So a model will be wrong sometimes, and you cannot retrain it by talking to it. When it falls short, you have three tools. The table compares them on the points a PM cares about."],
    ['tb',['','Prompting (writing better instructions)','RAG','Fine-tuning'],[
      ['What it is','Put instructions and examples in the request','Find the right documents and add them to the request','Train the model more on your own examples'],
      ['Up-to-date facts (the newest information)','No','Yes, as fresh as your documents','No, fixed on the day of training'],
      ['Private data','Only what fits in the prompt','Yes, from your own sources','Baked in, so it is hard to remove later'],
      ['Style and format (how the answer sounds and looks)','Good','Not what it is for','Very good for steady behaviour'],
      ['Cost to set up','Very low','Medium','High'],
      ['Speed per request','Fast','Slower, because finding the documents adds a step','Fast'],
      ['How to check it','Test cases (questions with known answers)','Check finding the documents and the answer quality separately','Test cases before and after training']
    ]],
    ['p',"<strong>RAG</strong> stands for retrieval-augmented generation. Think of an open-book exam: first find the right page, then answer from it. Sahaj’s help assistant works this way, and you build one like it in Part I."],
    ['key','If the model is missing facts, give it the facts with RAG. Fine-tuning teaches habits, not facts.'],
    ['p',"Start with prompting, because it is quick and cheap. Add RAG when the model needs facts it does not have. Consider fine-tuning when you need very steady behaviour, or a smaller and cheaper model that does one narrow job well."],
    ['do',"Choose the first tool to try for the guard",[
      ['p',"Fill in the decision table above for the guard, with one row for each point, and circle the best choice for each."],
      ['x',"You should have a filled table and a choice. The guard needs few outside facts, because the private details are already in the message. So prompting usually comes first, and RAG matters more for the help assistant. If you chose fine-tuning, name the exact behaviour that prompting could not give."]
    ]],
    ['q','I521'],

    ['h','Idea 5: The AI market in one picture'],
    ['p',"You know what kind of model you need and how you would improve it. The last question is where to get it. In A4 you saw the layers of the AI market. At the model layer there are two kinds of provider."],
    ['tb',['','Closed models (you cannot see inside)','Open-weight models (you can download them)'],[
      ['Examples','OpenAI GPT, Anthropic Claude, Google Gemini','Meta Llama, Mistral, Qwen, DeepSeek'],
      ['How you use them','Through the provider’s API','Download and run them yourself, or use a company that runs them for you'],
      ['Strengths (what they are good at)','Usually the best quality; nothing for you to run','More control over data and cost; can be fine-tuned freely'],
      ['Trade-offs (what you give up)','Your data leaves your systems; prices and models can change','You pay for hosting (a computer to run it on) and you do the upkeep']
    ]],
    ['p',"For the guard, the row about data leaving your systems matters most, and Lakshmi will ask about it. You do not have to decide yet. Services such as <strong>OpenRouter</strong> let you call many models, closed and open, through one API, so you can compare them on your own cases first."],
    ['p',"Two trends help you here. Model prices keep falling, and good models come from many providers. So you can start with one and change later, as long as your tests are ready."],
    ['try',{"id": "a8-compare", "mins": 15, "min": 120, "about": "project", "bg": "Compare two models on messages like the ones the guard will read. In the Playground, fill in “Compare with” to see two side by side.", "task": "Run three test messages for Bharat Privacy Guard through two models. Write what you saw.", "f": [["Model A: right answers, time, cost"], ["Model B: right answers, time, cost"], ["Which one I would use, and why"]], "after": "A strong write-up is specific. For example: “Three messages. Model A found all seven private details. Model B missed the Hindi name twice. A took about 4 seconds a message, B about 2. A cost about six times as much.” Then the verdict: “I would start with A, because a missed name is the mistake this tool exists to prevent. If the wait is too long for a live chat, I will test B again with better instructions.” Three messages are enough to learn the method, and the project task uses eight."}],

    ['h','What you have learned'],
    ['p',"You can now answer the three questions. A language model suits the parts of the guard’s job that need reading, such as names. It makes mistakes because it was trained to write likely text, not true text. When it does, you try better instructions first, then facts, then more training."],
    ['p',"You also know that training changes a model for everyone, while a prompt shapes one answer and is then forgotten."],
    ['p',"One word in this chapter decides what the guard will cost: token. You have read about tokens but not yet seen your own text turned into them."]
  ]
}
];
