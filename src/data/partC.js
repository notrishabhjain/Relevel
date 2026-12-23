/* Track C — AI project and delivery (audit plan, Phase 4). Optional, and
   woven into the route next to the core chapters it builds on. Eight
   chapters: C1–C8, with C8 the Track C capstone.
   Every line has its Hinglish in src/data/hing-rw-zz-p4-trackc.js. */
window.PART8 = [
 {
  "id": "c1",
  "num": "C1",
  "part": 8,
  "curriculumTier": "selective",
  "phase": 6,
  "prerequisites": [
   "ch17",
   "ch18"
  ],
  "nextUnits": [
   "c2"
  ],
  "minutes": 35,
  "labs": [],
  "title": "The AI project lifecycle: phases, gates and who owns what",
  "concept": "An AI project is not a normal software project with a model added. Its data can be wrong, its answers vary, and it keeps changing after launch. You will learn the phases that two well-known methods use. You will set gates that stop a project before it wastes months. And you will write down who owns each AI job, including the one at 2 a.m.",
  "needs": [
   [
    "A system card says what the system is for and what it gets wrong",
    "You wrote one in Chapter 17.",
    17
   ],
   [
    "An AI spec has acceptance criteria you can measure",
    "Chapter 18 gave you one.",
    18
   ]
  ],
  "takeaway": [
   "Name the phases of an AI project, and say what is different from a normal software project.",
   "Set data gates that stop a project early when the data is not good enough.",
   "Write an AI RACI: who is responsible, accountable, consulted and informed for each AI job.",
   "Say when a project must go to a responsible-AI review board."
  ],
  "story": [
   [
    "c",
    "Before you start",
    "This chapter is part of Track C, AI project and delivery. It is on the main route. It has no code. Keep your Chapter 17 system card and your Chapter 18 spec open, because you will add to both."
   ],
   [
    "p",
    "So far you have built an AI product. Track C is about delivering one: on time, safely, and inside an organisation that already has its own systems and rules. The course has two halves, the product and the project. This is the project half."
   ],
   [
    "h",
    "Why an AI project is different"
   ],
   [
    "p",
    "Think of building a road and running a bus service. A road is finished when it is built. A bus service is never finished: buses age, routes change, and drivers need checking. A normal software feature is more like the road. An AI feature is more like the bus service."
   ],
   [
    "l",
    [
     "<strong>It depends on data.</strong> If the data is thin, wrong or not allowed, no amount of engineering saves the project.",
     "<strong>Its answers vary.</strong> So “done” is a score on a test set, not a feature that works once.",
     "<strong>It changes after launch.</strong> Providers retire models, users change, and quality drifts without anyone touching the code."
    ]
   ],
   [
    "key",
    "Plan an AI project as a loop that keeps running, not a line that ends at launch."
   ],
   [
    "h",
    "Two maps of the same journey"
   ],
   [
    "p",
    "Two methods are worth knowing by name. They describe the same journey in slightly different words, like two maps of one city."
   ],
   [
    "tb",
    [
     "PMI-CPMAI",
     "CRISP-ML(Q)",
     "The question at this phase"
    ],
    [
     [
      "Business Understanding",
      "Business and Data Understanding",
      "What problem, for whom, and what score would count as success?"
     ],
     [
      "Data Understanding",
      "(part of the first phase)",
      "Do we have the data, are we allowed to use it, and is it good enough?"
     ],
     [
      "Data Preparation",
      "Data Engineering",
      "Is the data cleaned, labelled and ready, with a golden dataset set aside?"
     ],
     [
      "Model Development",
      "Machine Learning Model Engineering",
      "Which model, prompt or pipeline, and how was it chosen?"
     ],
     [
      "Model Evaluation",
      "Quality Assurance for ML Models",
      "Does it pass the acceptance threshold on the golden dataset?"
     ],
     [
      "Model Operationalization",
      "Deployment, then Monitoring and Maintenance",
      "How does it run, who watches it, and when does it go back to an earlier phase?"
     ]
    ]
   ],
   [
    "p",
    "PMI-CPMAI is the Project Management Institute’s certification for managing AI projects. In June 2026, PMI also published <em>The Standard for Artificial Intelligence in Portfolio, Program, and Project Management</em>. CRISP-ML(Q) comes from a 2021 research paper. It adds one rule to every phase: name the risks to quality, then say how you will reduce them."
   ],
   [
    "p",
    "Both maps loop. Evaluation can send you back to the data. Monitoring can send you back to the start. That is normal, and the plan should expect it."
   ],
   [
    "h",
    "Gates that stop a project early"
   ],
   [
    "p",
    "A gate is a check between phases, like a ticket checker between platforms. Its job is to stop a project before it spends months on data that was never good enough. Three data gates matter most."
   ],
   [
    "n",
    [
     "<strong>Allowed.</strong> We may use this data for this purpose, and the data owner has said so in writing.",
     "<strong>Enough.</strong> There are enough real examples of each case, including the rare ones that matter most.",
     "<strong>Ready.</strong> A golden dataset is labelled by someone who knows the work, and set aside before any building starts."
    ]
   ],
   [
    "pred",
    {
     "id": "c1-gate",
     "short": true,
     "ph": "Go, or stop, and why",
     "ask": "A state department wants the tool to mask Aadhaar numbers in scanned forms. It can share 40 scanned forms, and only 3 of them have an Aadhaar number written by hand. Should the project pass the “enough” gate?",
     "reveal": "No, not yet. Three handwritten examples cannot tell you whether the tool works on handwriting, which is the hard case. Ask for more forms, or narrow the scope to typed forms for now and write that down as a non-goal. Passing the gate anyway just moves the failure to launch day.",
     "then": "A gate that never says no is not a gate. Write the number that would make it pass."
    }
   ],
   [
    "h",
    "Who owns what: the AI RACI"
   ],
   [
    "p",
    "A RACI is a table of jobs and people. For each job, one letter says what each person does. <strong>R</strong> is responsible: they do the work. <strong>A</strong> is accountable: they answer for it, and there is only one. <strong>C</strong> is consulted before. <strong>I</strong> is informed after."
   ],
   [
    "p",
    "An ordinary RACI misses the jobs that only AI projects have. These four cause the most trouble when nobody owns them."
   ],
   [
    "tb",
    [
     "AI job",
     "Usually accountable",
     "What goes wrong without an owner"
    ],
    [
     [
      "Curating the golden dataset",
      "Product Manager, with the domain expert responsible",
      "It goes stale, and the score stops meaning anything"
     ],
     [
      "Signing off the evaluation",
      "The domain expert who knows the work",
      "Engineers mark their own homework"
     ],
     [
      "Testing a prompt or model upgrade for regressions",
      "AI Engineer, with the Delivery Manager accountable",
      "A “small” change breaks what worked"
     ],
     [
      "Pulling the kill switch at 2 a.m.",
      "A named on-call person, agreed before launch",
      "Everyone waits for someone senior to wake up"
     ]
    ]
   ],
   [
    "key",
    "Every AI job needs exactly one accountable person, named before launch."
   ],
   [
    "h",
    "When to call the review board"
   ],
   [
    "p",
    "Many organisations have a responsible-AI review board: a small group from legal, data protection, security and the business, like a bridge inspector who signs before traffic flows. It costs time, so do not send everything. Send a project when any of these is true."
   ],
   [
    "l",
    [
     "It makes or shapes a decision about a person: a loan, a job, a benefit or a school place.",
     "It handles personal data in a new way, or children’s data at all.",
     "Its output reaches the public without a person checking it first.",
     "It moves to a new model, a new vendor or a new country for the data."
    ]
   ],
   [
    "try",
    {"id": "c1-raci", "mins": 8, "min": 60, "about": "project", "bg": "You have just read that bigger AI projects need clear owners and sometimes a review board. In the story, a state department wants the guard in its portal. Say who owns each job.", "task": "For each AI job, name the role that answers for it and the role that does it.", "f": [["The answer key", "Answers for it: … Does it: …"], ["Saying yes to a release"], ["Checking a new model version"], ["The off switch"]], "after": "If one person is accountable for all four, the table is a wish, not a plan. If nobody is named for the kill switch, write that down as your biggest risk."}
   ],
   [
    "h",
    "Write the charter and the AI RACI for Bharat Privacy Guard"
   ],
   [
    "p",
    "A state department wants to add Bharat Privacy Guard to its citizen portal. Before anyone builds, it asks for a one-page project charter with data gates, and a RACI that names who owns each AI job."
   ],
   [
    "n",
    [
     "Write the goal as a score: what the tool must reach on the golden dataset before go-live.",
     "Write the three data gates, each with the number or document that makes it pass.",
     "Fill the RACI for the seven roles: Product Manager, Delivery Manager, AI Engineer, Data Engineer, Domain SME, Security and the Data Protection Officer.",
     "Say whether the project goes to the review board, and which trigger sends it."
    ]
   ],
   [
    "p",
    "You are done when you have:"
   ],
   [
    "l",
    [
     "A one-page charter with a goal score and three data gates.",
     "A RACI with exactly one accountable person for each AI job.",
     "A one-line review-board decision, with its trigger."
    ]
   ],
   [
    "c",
    "Build it",
    "Use the AI RACI & Review Board template on the Workbench. Short version for the route, about 20 minutes: steps 1, 3 and 4."
   ],
   ["q", "I667"],
   [
    "h",
    "What you have learned"
   ],
   [
    "p",
    "An AI project loops: data, model, evaluation, operation, and back again. Gates stop it early when the data is not allowed, not enough or not ready. The AI RACI names one accountable person for the jobs only AI projects have. And the review board is for the projects that touch people’s lives or data in new ways."
   ],
   [
    "p",
    "Next, in C2, you plan work that may not work at all, and decide in advance when to stop it."
   ]
  ],
  "selfcheck": {
   "kind": "check",
   "pass": 0.8,
   "items": [
    {
     "q": "What makes an AI project different from a normal software project?",
     "opts": [
      "It needs no testing",
      "It is always faster to build",
      "It never needs a project manager",
      "It depends on data, its answers vary, and it keeps changing after launch"
     ],
     "a": 3,
     "why": "Plan it as a loop that keeps running, not a line that ends at launch.",
     "see": "Why an AI project is different"
    },
    {
     "q": "Which is a data gate?",
     "opts": [
      "“The demo looked good in the meeting.”",
      "“We have written permission to use this data for this purpose.”",
      "“The model is the newest one.”",
      "“The team worked hard.”"
     ],
     "a": 1,
     "why": "The three data gates are allowed, enough and ready.",
     "see": "Gates that stop a project early"
    },
    {
     "q": "In a RACI, how many people are accountable (A) for one job?",
     "opts": [
      "Exactly one",
      "Everyone on the team",
      "At least three",
      "None, if the job is small"
     ],
     "a": 0,
     "why": "One person answers for it. Many can do the work.",
     "see": "Who owns what: the AI RACI"
    },
    {
     "q": "Who should sign off the evaluation of an AI feature?",
     "opts": [
      "The engineer who built it",
      "The model vendor",
      "The domain expert who knows the work",
      "Whoever is free that day"
     ],
     "a": 2,
     "why": "Otherwise engineers mark their own homework.",
     "see": "Who owns what: the AI RACI"
    },
    {
     "q": "Which project should go to the responsible-AI review board?",
     "opts": [
      "A spell-checker for internal notes",
      "A tool that helps decide who gets a government benefit",
      "A new colour for the portal",
      "A faster laptop for the team"
     ],
     "a": 1,
     "why": "Decisions about people are a trigger for review.",
     "see": "When to call the review board"
    },
    {
     "q": "CRISP-ML(Q) adds which rule to every phase?",
     "opts": [
      "Finish each phase within one week",
      "Use the largest model available",
      "Skip evaluation if the data is clean",
      "Name the risks to quality, then say how you will reduce them"
     ],
     "a": 3,
     "why": "The Q stands for quality assurance at every step.",
     "see": "Two maps of the same journey"
    }
   ]
  }
 },
 {
  "id": "c2",
  "num": "C2",
  "part": 8,
  "curriculumTier": "selective",
  "phase": 6,
  "prerequisites": [
   "c1",
   "a7"
  ],
  "nextUnits": [
   "c3"
  ],
  "minutes": 35,
  "labs": [],
  "title": "Discovery spikes and kill criteria: planning work that may not work",
  "concept": "Some AI work cannot be estimated, because nobody knows yet whether it is possible. You will plan it as a spike: a short, time-boxed experiment with a question, a threshold and a rule for stopping. Then you will plan sprints that promise learning, not dates, and keep a log of what you stopped and why.",
  "needs": [
   [
    "A thin slice tests your biggest fear first",
    "Chapter A7 showed you how to cut one.",
    "A7"
   ],
   [
    "Data gates stop a project early",
    "You set three in C1.",
    "C1"
   ]
  ],
  "takeaway": [
   "Turn an open question into a spike card: the question, the time box, the threshold and the kill criterion.",
   "Estimate AI work as a range with a confidence, not a single date.",
   "Plan a sprint with room for experiments that may fail.",
   "Keep a kill-criterion log, so stopping counts as progress."
  ],
  "story": [
   [
    "c",
    "Before you start",
    "Track C, AI project and delivery. No code. Bring one AI idea your team is unsure about: something that might not be possible with today’s models or data."
   ],
   [
    "p",
    "A manager asks, “How long will the handwriting feature take?” Nobody knows, because nobody knows yet if the model can read handwriting well enough. Any date you give is a guess dressed as a promise."
   ],
   [
    "h",
    "A spike: a short experiment with an end"
   ],
   [
    "p",
    "A spike is a short experiment that answers one question, like a doctor’s test before the operation. It has four parts, and all four are written before it starts."
   ],
   [
    "n",
    [
     "<strong>The question.</strong> One question, answered yes or no. “Can the model find handwritten Aadhaar numbers in our scans?”",
     "<strong>The time box.</strong> A fixed limit, such as five working days. When it ends, the spike ends.",
     "<strong>The threshold.</strong> The score that means yes. “At least 90% of the numbers found on 50 labelled scans.”",
     "<strong>The kill criterion.</strong> The result that means stop. “Below 70%, we drop handwriting from this release.”"
    ]
   ],
   [
    "key",
    "Write the threshold and the kill criterion before the spike starts. After it ends, everyone will want to move them."
   ],
   [
    "p",
    "Between 70% and 90% is a grey zone. Decide in advance what happens there too: one more time box, a smaller scope, or a person to check every case."
   ],
   [
    "pred",
    {
     "id": "c2-grey",
     "short": true,
     "ph": "What you decide",
     "ask": "Your spike ends at 82%, inside the grey zone you wrote down. The team says, “Just one more week and we will hit 90%.” What do you do?",
     "reveal": "Follow the rule you wrote for the grey zone. If it says one more time box, give exactly one, with the same threshold and kill criterion. If it says narrow the scope, ship typed forms and put handwriting on the later list. What you must not do is extend the spike week by week. That is how a five-day experiment becomes a three-month project nobody chose.",
     "then": "“One more week” is the most expensive sentence in AI delivery. Answer it with the rule, not with hope."
    }
   ],
   ["h", "Is the data ready? A gate before the spike"],
   ["p", "Many AI projects stall for one dull reason: the data is not ready. Before you start a spike, check the data the way a cook checks the kitchen before promising a dish."],
   ["n", ["<strong>Source and shape.</strong> Where does the data come from, and does its format stay the same? Agree a <strong>data contract</strong> with the team that owns it: a short note on the fields, the format, how often it changes, and who warns whom before a change.", "<strong>Labels and people.</strong> Who will write the right answers for the golden set? Book named experts and their hours in writing. Their time, not the model, is often the slowest part.", "<strong>Agreement.</strong> Give the same 50 cases to two experts. If they often disagree, the guideline is unclear, and the model cannot beat them. This check is called <strong>inter-annotator agreement</strong>. Fix the guideline before you label more.", "<strong>Change.</strong> Rules and circulars change. Decide who notices a new circular, how fast it reaches the documents the system searches, and when the search index is rebuilt."]],
   ["p", "Teams often score agreement with Cohen’s kappa. It runs from 0, agreement by chance, to 1, full agreement. There is no single pass mark, so agree one before you start."],
   ["key", "No data contract, no booked experts, or experts who disagree: the spike waits. Starting anyway only measures the mess."],
   ["q", "I624"],
   ["c", "Last verified: November 2026", "Cohen’s kappa: Cohen (1960), “A coefficient of agreement for nominal scales”. On writing guidelines and checking agreement: the Text Annotation Handbook (arXiv:2310.11780)."],
   [
    "h",
    "Estimating work that may not work"
   ],
   [
    "p",
    "For ordinary work, a single estimate is fine. For AI work, give a range and a confidence, like a weather forecast. “Two to four weeks, 70% sure, if the spike passes. If it fails, zero weeks, because we stop.”"
   ],
   [
    "p",
    "This sounds less sure than a date, and it is. But it is honest, and it gives your manager a real choice: fund the spike, or not."
   ],
   [
    "h",
    "Sprints that promise learning"
   ],
   [
    "p",
    "In a sprint (a fixed block of work, often two weeks), mix two kinds of work. Delivery work has a known result. Experiment work has a known question. Promise the delivery work. For the experiments, promise only the answer."
   ],
   [
    "l",
    [
     "Keep about a fifth of the sprint for experiments, so one failed spike does not sink the whole sprint.",
     "Write the sprint goal as a decision you will be able to make at the end: “We will know whether handwriting is in or out.”",
     "At the review, show the score, not the effort."
    ]
   ],
   [
    "h",
    "The kill-criterion log"
   ],
   [
    "p",
    "Keep a short log of every idea you stopped: the question, the result, the date and what you learned. It turns a stopped idea into evidence, and it stops the same idea coming back every quarter."
   ],
   [
    "try",
    {"id": "c2-card", "mins": 8, "min": 60, "about": "project", "log": "Spikes and when to stop", "bg": "You have just read how a spike tests a risky idea in a few days, with a stop rule set in advance. Pick the riskiest idea in your project.", "task": "Fill in the spike card.", "f": [["The question"], ["Days allowed"], ["It is a yes if", "At least …"], ["We stop if", "Less than …"], ["What we do in between"]], "after": "If your threshold has no number, the spike cannot end. If your kill criterion is “we will discuss”, it will never be used."}
   ],
   [
    "h",
    "Run a spike plan for handwritten Aadhaar numbers"
   ],
   [
    "p",
    "The department’s forms are partly handwritten. Before anyone promises a date, plan the spike that decides whether handwriting is in the first release."
   ],
   [
    "n",
    [
     "Write the spike card: question, time box, threshold, kill criterion and grey-zone rule.",
     "Say what labelled scans you need, and who labels them.",
     "Write the estimate for the feature as a range with a confidence, for both results of the spike.",
     "Add one line to your kill-criterion log, as if the spike had failed."
    ]
   ],
   [
    "p",
    "You are done when you have:"
   ],
   [
    "l",
    [
     "A spike card with numbers for the threshold and the kill criterion.",
     "An estimate as a range with a confidence.",
     "A first line in the kill-criterion log."
    ]
   ],
   [
    "c",
    "Build it",
    "Use the Spike card template on the Workbench. Short version for the route, about 20 minutes: steps 1, 2 and 4."
   ],
   ["q", "I665"],
   ["q", "I666"],
   [
    "h",
    "What you have learned"
   ],
   [
    "p",
    "When nobody knows if something is possible, run a spike: one question, a time box, a threshold and a kill criterion, all written first. Estimate with a range and a confidence. Promise learning for experiments and results for delivery work. And log what you stop, so stopping counts."
   ],
   [
    "p",
    "Next, in C3, the spike has passed. Now you connect the tool to systems that already exist, and roll it out without breaking them."
   ]
  ],
  "selfcheck": {
   "kind": "check",
   "pass": 0.8,
   "items": [
    {
     "q": "What are the four parts of a spike card?",
     "opts": [
      "A budget, a team, a logo and a launch date",
      "A model, a prompt, a server and a user",
      "A question, a time box, a threshold and a kill criterion",
      "A goal, a vision, a strategy and a plan"
     ],
     "a": 2,
     "why": "All four are written before the spike starts.",
     "see": "A spike: a short experiment with an end"
    },
    {
     "q": "When should the threshold and the kill criterion be written?",
     "opts": [
      "After the results are in",
      "Before the spike starts",
      "Only if the spike fails",
      "At the next quarterly review"
     ],
     "a": 1,
     "why": "After it ends, everyone will want to move them.",
     "see": "A spike: a short experiment with an end"
    },
    {
     "q": "Which estimate suits AI work that may not be possible?",
     "opts": [
      "“It will be done on 1 March.”",
      "“As soon as possible.”",
      "“We cannot say anything at all.”",
      "“Two to four weeks, 70% sure, if the spike passes; zero if it fails.”"
     ],
     "a": 3,
     "why": "A range with a confidence is honest, and gives a real choice.",
     "see": "Estimating work that may not work"
    },
    {
     "q": "A spike ends in the grey zone and the team asks for “one more week”. What should happen?",
     "opts": [
      "Extend it week by week until it passes",
      "Lower the threshold to 82%",
      "Follow the grey-zone rule written before the spike",
      "Ship it anyway"
     ],
     "a": 2,
     "why": "Extending week by week turns a spike into a project nobody chose.",
     "see": "A spike: a short experiment with an end"
    },
    {
     "q": "How should a sprint with AI experiments be planned?",
     "opts": [
      "Promise results for delivery work and only answers for experiments",
      "Promise every experiment will succeed",
      "Put only experiments in the sprint",
      "Never run experiments in a sprint"
     ],
     "a": 0,
     "why": "Keep about a fifth of the sprint for experiments.",
     "see": "Sprints that promise learning"
    },
    {
     "q": "Why keep a kill-criterion log?",
     "opts": [
      "To blame the team for failures",
      "Because auditors require one daily",
      "To hide what was stopped",
      "So stopped ideas become evidence and do not come back every quarter"
     ],
     "a": 3,
     "why": "Stopping counts as progress when it is written down.",
     "see": "The kill-criterion log"
    }
   ]
  }
 },
 {
  "id": "c3",
  "num": "C3",
  "part": 8,
  "curriculumTier": "selective",
  "phase": 6,
  "prerequisites": [
   "c2",
   "ch17o"
  ],
  "nextUnits": [
   "c4"
  ],
  "minutes": 40,
  "labs": [],
  "title": "Rollout and Day-2 operations: adding AI to systems that already exist",
  "concept": "Most AI work adds a new part to an old product. You will connect the tool to existing systems without breaking them. You will roll it out in safe steps: shadow mode, then a canary, with a rule-based fallback. And you will plan the work after launch, when models are retired, quality drifts and test sets go stale.",
  "needs": [
   [
    "Traces show what each request did",
    "Chapter 30 set up watching after launch.",
    30
   ],
   [
    "A spike decided the feature is possible",
    "You planned one in C2.",
    "C2"
   ]
  ],
  "takeaway": [
   "Connect an AI part to an existing system with a narrow, read-first interface.",
   "Plan a rollout in steps: shadow mode, a canary, then everyone, with a fallback at each step.",
   "Write a model-migration checklist for the day a provider retires your model.",
   "Schedule eval refreshes so silent drift shows up as a number."
  ],
  "story": [
   [
    "c",
    "Before you start",
    "Track C, AI project and delivery. No code. Think of one real system your tool would have to plug into: a portal, a case database or a ticketing tool."
   ],
   [
    "p",
    "Building on empty land is called greenfield. Building next to old buildings that people still live in is called brownfield. Almost all AI work in a bank, a ministry or a large company is brownfield. The old system matters more than the new model."
   ],
   [
    "h",
    "Connecting to what already exists"
   ],
   [
    "p",
    "Old systems were not built for a part whose answers vary. So connect carefully, like adding a new pipe to old plumbing: small, with a valve you can close."
   ],
   [
    "l",
    [
     "<strong>Read before you write.</strong> Let the AI part read from the old system first. Let it write back only after it has proved itself.",
     "<strong>One narrow door.</strong> All calls go through one small interface you own, so you can switch the AI part off in one place.",
     "<strong>Respect the old limits.</strong> Old databases have slow hours and rate limits. Find them before launch, not during it."
    ]
   ],
   [
    "h",
    "Rolling out in safe steps"
   ],
   [
    "p",
    "Do not switch the AI part on for everyone at once. Move in steps, and at each step have a way back."
   ],
   [
    "n",
    [
     "<strong>Shadow mode.</strong> The AI part runs on real traffic, but nobody sees its answers. You log them and compare with what really happened, like a trainee driver who watches before driving.",
     "<strong>Canary.</strong> A small share of real users, such as 5%, see the AI part. You watch the numbers closely. If they drop, you switch back.",
     "<strong>Everyone.</strong> Only when the canary holds for long enough, set in advance, does everyone get it."
    ]
   ],
   [
    "p",
    "At every step, keep a rule-based fallback: the plain pattern rules from Chapter 4, or the old manual process. If the model is slow, down or wrong, the fallback answers instead. A tool that fails safe keeps the trust of the people who depend on it."
   ],
   [
    "key",
    "Never launch an AI part without a switch that turns it off and a fallback that takes over."
   ],
   [
    "pred",
    {
     "id": "c3-canary",
     "short": true,
     "ph": "Go on, or go back",
     "ask": "In the canary, 5% of portal users get AI masking. After two days, masking misses drop from 4% to 1%, but complaints that forms are “stuck” rise from 2 a day to 15. What do you do?",
     "reveal": "Go back to the fallback for the canary group, then find out why forms stick. The misses improved, but a guardrail number got much worse. The likely cause is latency or timeouts against the old system, not the model’s accuracy. Fix that, then run the canary again with the same thresholds.",
     "then": "A canary is judged on every number you wrote down, not only the one you hoped to improve."
    }
   ],
   [
    "h",
    "Day 2: the work after launch"
   ],
   [
    "p",
    "Launch is day 1. Everything after is day 2, and it lasts for years. Three things will happen whether you plan for them or not."
   ],
   [
    "l",
    [
     "<strong>Your model will be retired.</strong> Providers give notice, often a few months, and then the old model stops answering. Treat the new model as a new release: run the golden dataset and the regression suite before you switch.",
     "<strong>Quality will drift without a sound.</strong> Users start sending new kinds of text, and the score slowly drops. Nobody notices unless something measures it.",
     "<strong>Your test set will go stale.</strong> Refresh it on a schedule, such as every month, with new real cases from the traces."
    ]
   ],
   [
    "try",
    {"id": "c3-migrate", "mins": 8, "min": 60, "about": "case", "bg": "You have just read that after launch, models get retired. Now it happens: your provider writes, “We will retire your model in 90 days,” and your live product depends on it.", "task": "Write the first steps you would take, in order.", "f": [["The steps, in order", "1. Pick the new model … 2. Run the answer key …"], ["The date to switch"]], "after": "Good checklists include the prompt, not only the model: a new model often needs the prompt adjusted. They also set a date to switch that leaves time for a canary, well before the old model stops."}
   ],
   [
    "h",
    "Plan the rollout of Bharat Privacy Guard into the citizen portal"
   ],
   [
    "p",
    "The department’s citizen portal already takes free-text complaints. Plan how the guard joins it without breaking it, and what happens on day 2."
   ],
   [
    "n",
    [
     "Draw the one narrow door: where the portal calls the guard, and where the switch sits.",
     "Write the rollout steps, with the numbers that let you move on and the numbers that send you back.",
     "Name the fallback for each step, and who switches to it.",
     "Write the model-migration checklist and the monthly eval refresh."
    ]
   ],
   [
    "p",
    "You are done when you have:"
   ],
   [
    "l",
    [
     "A rollout plan with numbers for moving on and going back.",
     "A named fallback and a named person for the switch.",
     "A model-migration checklist and an eval refresh date."
    ]
   ],
   [
    "c",
    "Build it",
    "Use the Integration and rollout plan template on the Workbench. Short version for the route, about 25 minutes: steps 1, 2 and 4."
   ],
   ["q", "I668"],
   ["q", "I669"],
   [
    "h",
    "What you have learned"
   ],
   [
    "p",
    "Most AI work is brownfield: a new part in an old system. Connect through one narrow door, read before you write, and respect the old limits. Roll out through shadow mode and a canary, always with a switch and a fallback. Then plan day 2: model retirements, silent drift and test-set refreshes."
   ],
   [
    "p",
    "Next, in C4, a question that should come even earlier: is a language model the right tool at all?"
   ]
  ],
  "selfcheck": {
   "kind": "check",
   "pass": 0.8,
   "items": [
    {
     "q": "What is a brownfield project?",
     "opts": [
      "A project on empty land with no old systems",
      "A project about farming",
      "Adding a new part to a system that already exists and is in use",
      "A project with no deadline"
     ],
     "a": 2,
     "why": "Almost all AI work in banks, ministries and large companies is brownfield.",
     "see": "Connecting to what already exists"
    },
    {
     "q": "What is shadow mode?",
     "opts": [
      "The AI part runs on real traffic, but nobody sees its answers yet",
      "The AI part runs only at night",
      "Users see the answers in grey",
      "The old system is switched off"
     ],
     "a": 0,
     "why": "You log its answers and compare them with what really happened.",
     "see": "Rolling out in safe steps"
    },
    {
     "q": "In a canary, masking misses fall but “stuck form” complaints jump. What do you do?",
     "opts": [
      "Roll out to everyone, since misses fell",
      "Ignore complaints during a canary",
      "Switch off the old system",
      "Go back to the fallback for that group and find the cause"
     ],
     "a": 3,
     "why": "A canary is judged on every number, not only the one you hoped to improve.",
     "see": "Rolling out in safe steps"
    },
    {
     "q": "What must every AI rollout step have?",
     "opts": [
      "A new model",
      "A switch to turn it off and a fallback that takes over",
      "A press release",
      "A bigger server"
     ],
     "a": 1,
     "why": "A tool that fails safe keeps people’s trust.",
     "see": "Rolling out in safe steps"
    },
    {
     "q": "Your provider will retire your model in 90 days. What do you do first?",
     "opts": [
      "Treat the new model as a new release: run the golden dataset and the regression suite",
      "Switch on the last day",
      "Assume the new model is better",
      "Ask users to report problems"
     ],
     "a": 0,
     "why": "A new model often needs the prompt adjusted too.",
     "see": "Day 2: the work after launch"
    },
    {
     "q": "How do you catch silent drift?",
     "opts": [
      "Wait for complaints",
      "Change models every week",
      "Refresh and re-run the evals on a schedule, with new real cases",
      "Turn off logging"
     ],
     "a": 2,
     "why": "Drift shows up only when something measures it.",
     "see": "Day 2: the work after launch"
    }
   ]
  }
 },
 {
  "id": "c4",
  "num": "C4",
  "part": 8,
  "curriculumTier": "selective",
  "phase": 6,
  "prerequisites": [
   "ch4",
   "ch19"
  ],
  "nextUnits": [],
  "minutes": 30,
  "labs": ["brief10"],
  "title": "Is an LLM the right tool? Rules, classical ML or a language model",
  "concept": "A language model is not always the best tool. Sometimes plain rules or a small classical model are cheaper, faster and easier to audit. You will compare the three on cost, speed, auditability and the data they need, choose between fine-tuning and RAG, and record the choice so it can be checked later.",
  "needs": [
   [
    "Pattern rules can beat a model on some cases",
    "You scored them by hand in Chapter 4.",
    4
   ],
   [
    "Fine-tuning teaches habits, not facts",
    "Chapter 19 showed when to change the model.",
    19
   ]
  ],
  "takeaway": [
   "Compare rules, classical ML and an LLM on cost, speed, auditability and data needs.",
   "Use a mix: rules for what is certain, a model for what is not.",
   "Choose between RAG and fine-tuning by what is missing: facts or habits.",
   "Write a tool-choice decision record that names what would change the decision."
  ],
  "story": [
   [
    "c",
    "Before you start",
    "Track C, optional, no code. Keep your Chapter 4 pattern rules and their scores nearby."
   ],
   [
    "p",
    "When a team has a new hammer, everything looks like a nail. Language models are a very good hammer. But a delivery manager is paid to pick the right tool, and sometimes the right tool is twenty lines of rules."
   ],
   [
    "h",
    "Three kinds of tool"
   ],
   [
    "p",
    "An Aadhaar number is a good example. It has a fixed shape: twelve digits, and the last digit is a checksum (a check digit worked out from the others). A rule can test that exactly, for free, in a millionth of a second, and explain every answer. A model adds nothing there."
   ],
   [
    "p",
    "But “my wife’s number ends in 4321” is a different problem. No pattern catches it reliably. That is where a model earns its cost."
   ],
   [
    "key",
    "Use rules for what is certain and a model for what is not. The best systems use both, rules first."
   ],
   [
    "pred",
    {
     "id": "c4-tool",
     "short": true,
     "ph": "Which tool, and why",
     "ask": "A ministry needs every grievance sorted into one of 12 fixed departments. It has 200,000 past grievances, each already labelled with the right department. It wants each decision explained in an audit. Which tool would you try first?",
     "reveal": "Try classical ML first. There are many labelled examples and a fixed set of groups, which is exactly what it is good at. It is cheap at this volume and easier to explain than a language model. Send only the cases it is unsure about to a model or a person. Measure all three options on the same golden dataset before you decide.",
     "then": "“We used an LLM” is not a reason. “It beat the cheaper option by this much on our cases” is."
    }
   ],
   ["h", "When the job is to put things in order"],
   ["p", "Many jobs are not questions at all. Which five schemes should this farmer see first? Which case should an officer open next? This is <strong>ranking</strong>, and when the order depends on the person it is called recommendation. Classical machine learning has done it well for twenty years. It is fast, cheap and learns from clicks."],
   ["p", "You score a ranking by its top, because few people scroll. <strong>Precision at 5</strong> asks how many of the first five were useful. A second score, NDCG, also gives more credit when the best item comes first. Then an A/B test says whether people did better, not only clicked more."],
   ["key", "Let classical ranking choose the order. Use a language model to explain it, or to read messy text before it."],
   [
    "h",
    "RAG or fine-tuning"
   ],
   [
    "p",
    "If you do use a model and it falls short, ask what is missing. If it lacks facts, such as your department’s rules, give them with each question: that is RAG. If it has the facts but the wrong habits, such as the wrong format or tone every time, fine-tuning may help. Fine-tuning teaches habits, not facts."
   ],
   ["p", "Now practise on ten briefs. For each, pick the simplest approach that can do the job."],
   ["lab", "brief10"],
   [
    "h",
    "Write the decision down"
   ],
   [
    "p",
    "A tool-choice decision record is a short note: the job, the options you measured, the numbers, the choice, and what would make you choose again. The last line matters most. “If the model’s price halves” or “if the error rate on rules passes 5%” turns a decision into one you can check later."
   ],
   [
    "try",
    {"id": "c4-record", "mins": 6, "min": 50, "about": "project", "log": "Which tool for which job", "bg": "You have just seen twenty lines of rules beat a model, and how to write the choice down. Do the same for one job inside your project.", "task": "Choose the tool for that job: fixed rules, a classic model or a language model.", "f": [["The job"], ["The tool I choose"], ["The number that decided it"], ["What would change my mind"]], "after": "If you could not name a number, you have not measured yet. Run the cheapest option on your golden dataset first: it sets the bar the others must beat."}
   ],
   [
    "h",
    "Record the tool choice for each part of Bharat Privacy Guard"
   ],
   [
    "p",
    "The guard has several jobs: finding IDs with a fixed shape, finding names and places, and judging unclear context. Choose the right tool for each, with numbers."
   ],
   [
    "n",
    [
     "List the guard’s jobs, and for each one say whether its input has a fixed shape.",
     "For one job, measure the cheapest option on your golden dataset, then the next one.",
     "Write one decision record per job, each with its revisit line."
    ]
   ],
   [
    "p",
    "You are done when you have:"
   ],
   [
    "l",
    [
     "A list of jobs, each with its chosen tool.",
     "At least one measured comparison on the golden dataset.",
     "Decision records that name what would change the choice."
    ]
   ],
   [
    "c",
    "Build it",
    "Use the Tool-choice decision record template on the Workbench. Short version for the route, about 20 minutes: steps 1 and 3."
   ],
   [
    "h",
    "What you have learned"
   ],
   [
    "p",
    "Rules are cheap, fast and explainable, and right for fixed formats. Classical ML is right for sorting into known groups when you have many labelled examples. A language model is right for messy language, at a higher cost. Use them together, rules first. Choose RAG for missing facts and fine-tuning for wrong habits. And write down what would change your choice."
   ],
   [
    "p",
    "That completes the first half of Track C. The second half covers buying AI, human review and incidents, delivering in government, and a delivery plan that brings it all together."
   ]
  ],
  "selfcheck": {
   "kind": "check",
   "pass": 0.8,
   "items": [
    {
     "q": "Which tool fits checking that a 12-digit Aadhaar number is valid?",
     "opts": [
      "A large language model",
      "A rule, with the checksum test",
      "Fine-tuning a model on Aadhaar numbers",
      "A human reading every one"
     ],
     "a": 1,
     "why": "A fixed shape is what rules do best: free, instant and explainable.",
     "see": "Three kinds of tool"
    },
    {
     "q": "200,000 labelled grievances, 12 fixed departments, every decision audited. What do you try first?",
     "opts": [
      "Classical ML",
      "A language model for every grievance",
      "Regex rules for every department",
      "Fine-tuning the largest model"
     ],
     "a": 0,
     "why": "Many labelled examples and fixed groups are what classical ML is good at.",
     "see": "Three kinds of tool"
    },
    {
     "q": "Which is hardest to explain answer by answer in an audit?",
     "opts": [
      "A regex rule",
      "A list of fixed codes",
      "A language model",
      "A date format check"
     ],
     "a": 2,
     "why": "Rules explain themselves line by line; a language model does not.",
     "see": "Three kinds of tool"
    },
    {
     "q": "The model does not know your department’s rules. What do you use?",
     "opts": [
      "Fine-tuning",
      "RAG: give it the rules with each question",
      "A higher temperature",
      "A longer system prompt with no rules"
     ],
     "a": 1,
     "why": "Missing facts need RAG; fine-tuning teaches habits.",
     "see": "RAG or fine-tuning"
    },
    {
     "q": "Which line makes a tool-choice record checkable later?",
     "opts": [
      "“We chose the best tool.”",
      "“Everyone agreed.”",
      "“This is the modern approach.”",
      "“Revisit if the error rate on rules passes 5%.”"
     ],
     "a": 3,
     "why": "A number or an event turns a decision into one you can check.",
     "see": "Write the decision down"
    },
    {
     "q": "What do the best systems usually do?",
     "opts": [
      "Use only a language model",
      "Use only rules",
      "Use rules first for what is certain, and a model for the rest",
      "Pick a tool at random"
     ],
     "a": 2,
     "why": "A mix gets the cost of rules and the reach of a model.",
     "see": "Three kinds of tool"
    }
   ]
  }
 },
 {
  "id": "c5",
  "num": "C5",
  "part": 8,
  "curriculumTier": "selective",
  "phase": 6,
  "prerequisites": [
   "ch185"
  ],
  "nextUnits": [
   "c6"
  ],
  "minutes": 35,
  "labs": [],
  "title": "Buying AI: the RFP, the SOW and the SLA",
  "concept": "Often you will buy an AI system rather than build one. Buying well means asking the right questions before you sign. You will write RFP questions that test a vendor on your own cases. You will list the deliverables a statement of work must name. And you will draft the service-level clauses that matter for AI: accuracy, speed, data handling, notice of model changes and a way out.",
  "needs": [
   [
    "Build or buy is a decision you can measure",
    "Chapter 18.5 compared a vendor with your own build.",
    18.5
   ],
   [
    "Write down what would change a decision",
    "Your C4 decision record has a revisit line.",
    "C4"
   ]
  ],
  "takeaway": [
   "Write RFP questions a vendor can only answer with evidence from your own cases.",
   "Name the deliverables an AI statement of work must include.",
   "Draft SLA clauses for accuracy, latency, data handling, model-change notice and exit.",
   "Score vendors on measured results, not on demos."
  ],
  "story": [
   [
    "c",
    "Before you start",
    "Track C, AI project and delivery. No code. Bring your golden dataset from earlier chapters. In this chapter it becomes your most useful buying tool."
   ],
   [
    "p",
    "Three documents shape most purchases. An RFP (request for proposal) is the list of questions you send to vendors. A SOW (statement of work) says what the vendor will deliver. An SLA (service-level agreement) says how well the service must run, and what happens when it does not."
   ],
   [
    "h",
    "RFP questions that need evidence"
   ],
   [
    "p",
    "A demo is a vendor’s best day. Your questions should show you their ordinary day, on your data. Think of hiring a cook: you do not ask for their best dish, you ask them to cook your family’s meal."
   ],
   [
    "l",
    [
     "<strong>Run our test set.</strong> “Here are 50 cases we have labelled. Return your answers. We will score them.”",
     "<strong>Show the failures.</strong> “Which of our cases did you get wrong, and why?”",
     "<strong>Say where data goes.</strong> “Where is our data stored, for how long, and is it used to train any model?”",
     "<strong>Say what changes.</strong> “How much notice do you give before you change the model behind the service?”"
    ]
   ],
   [
    "h",
    "What the statement of work must name"
   ],
   [
    "p",
    "An ordinary SOW lists features. An AI SOW must also list the things that prove the features work, and keep working."
   ],
   [
    "l",
    [
     "The evaluation report on the agreed golden dataset, before go-live and after every model change.",
     "A runbook: how to switch the AI part off, and what the fallback is.",
     "Access to traces and logs for your own audits, for an agreed period.",
     "A handover pack: your data, your labels and your prompts, returned in a usable form."
    ]
   ],
   [
    "h",
    "SLA clauses that matter for AI"
   ],
   [
    "tb",
    [
     "Clause",
     "What it says",
     "Why AI needs it"
    ],
    [
     [
      "Accuracy",
      "At least 95% on the agreed test set, measured each month",
      "Uptime alone says nothing about wrong answers"
     ],
     [
      "Latency",
      "p95 under 2 seconds at our normal load",
      "The slow tail is what users feel"
     ],
     [
      "Data handling",
      "Stored in India, kept 30 days, never used for training",
      "Prompts can hold personal data"
     ],
     [
      "Model-change notice",
      "60 days’ notice, with a new evaluation report",
      "A new model can break what worked"
     ],
     [
      "Exit",
      "Data, labels and prompts returned in 30 days; then deleted",
      "You must be able to leave"
     ]
    ]
   ],
   [
    "key",
    "An AI contract without an accuracy clause on your own test set is a contract for uptime, not for quality."
   ],
   [
    "pred",
    {
     "id": "c5-score",
     "short": true,
     "ph": "Which vendor, and why",
     "ask": "Vendor A gave the best demo and the lowest price, but will not run your 50-case test set before signing. Vendor B costs 20% more, ran your test set and scored 93%, with its failures listed. Which do you shortlist?",
     "reveal": "Vendor B. A vendor that will not run your test set is asking you to buy a demo. Vendor B gave you evidence, including its failures, which tells you where you will need human review. Then negotiate on price, or ask A to run the test set as a condition for staying in the process.",
     "then": "Score every vendor on the same cases, with the same rules, written down before the bids arrive."
    }
   ],
   [
    "h",
    "Buying for government"
   ],
   [
    "p",
    "Government buyers in India follow the General Financial Rules. Under Rule 149 of GFR 2017, goods and services that are available on GeM, the Government e-Marketplace, must be bought through it. So check GeM first, and write your evaluation criteria so they can be used there too."
   ],
   [
    "c",
    "Last verified: November 2026",
    "GFR 2017 Rule 149 (as amended) and the Department of Expenditure’s office memoranda on GeM, listed on gem.gov.in. Procurement rules change, so check the current text with your finance team before a purchase."
   ],
   [
    "h",
    "Write the buying pack for an outside masking service"
   ],
   [
    "p",
    "The department may buy a masking service instead of running Bharat Privacy Guard itself. Write the pack it would send to vendors."
   ],
   [
    "n",
    [
     "Write six RFP questions, at least two of which need your own test set to answer.",
     "List the four SOW deliverables, with a date for each.",
     "Draft the five SLA clauses with numbers.",
     "Write the scoring rule you will use for every bid."
    ]
   ],
   [
    "p",
    "You are done when you have:"
   ],
   [
    "l",
    [
     "Six evidence-based RFP questions.",
     "A SOW deliverables list and five SLA clauses with numbers.",
     "A scoring rule written before the bids."
    ]
   ],
   [
    "c",
    "Build it",
    "Use the RFP, SOW and SLA clause library template on the Workbench. Short version for the route, about 25 minutes: steps 1 and 3."
   ],
   ["q", "I670"],
   ["q", "I671"],
   ["q", "I672"],
   [
    "h",
    "What you have learned"
   ],
   [
    "p",
    "Buy on evidence, not demos. Ask vendors to run your test set and show their failures. Make the SOW name the evaluation report, the runbook, trace access and a handover pack. Put accuracy, latency, data handling, model-change notice and exit into the SLA. In government, check GeM first."
   ],
   [
    "p",
    "Next, in C6, the system is live. People review its answers, and one day something goes wrong."
   ]
  ],
  "selfcheck": {
   "kind": "check",
   "pass": 0.8,
   "items": [
    {
     "q": "Which RFP question gives you the strongest evidence?",
     "opts": [
      "“How accurate is your product?”",
      "“Here are 50 cases we labelled. Return your answers, and we will score them.”",
      "“Can we see a demo?”",
      "“Which big clients use you?”"
     ],
     "a": 1,
     "why": "A demo is a vendor’s best day; your test set shows their ordinary day.",
     "see": "RFP questions that need evidence"
    },
    {
     "q": "Which is an AI-specific deliverable a SOW should name?",
     "opts": [
      "A logo for the product",
      "A weekly status email",
      "A list of the vendor’s staff",
      "An evaluation report on the agreed golden dataset, after every model change"
     ],
     "a": 3,
     "why": "The SOW must name what proves the features keep working.",
     "see": "What the statement of work must name"
    },
    {
     "q": "Why does an AI SLA need an accuracy clause?",
     "opts": [
      "Because accuracy is always 100%",
      "Because lawyers require it",
      "Because uptime alone says nothing about wrong answers",
      "It does not need one"
     ],
     "a": 2,
     "why": "Without it, the contract is for uptime, not quality.",
     "see": "SLA clauses that matter for AI"
    },
    {
     "q": "What should the model-change clause require?",
     "opts": [
      "Notice before the change, with a new evaluation report",
      "Nothing; vendors may change models freely",
      "A new logo",
      "A lower price"
     ],
     "a": 0,
     "why": "A new model can break what worked.",
     "see": "SLA clauses that matter for AI"
    },
    {
     "q": "A vendor will not run your test set before signing. What does that tell you?",
     "opts": [
      "They are the most accurate",
      "Test sets are not needed",
      "Their price must be lowest",
      "You would be buying a demo, not evidence"
     ],
     "a": 3,
     "why": "Shortlist vendors that give evidence on your cases.",
     "see": "RFP questions that need evidence"
    },
    {
     "q": "In Indian government buying, what does GFR 2017 Rule 149 require?",
     "opts": [
      "Every purchase goes to open tender",
      "Goods and services available on GeM are bought through GeM",
      "Only foreign vendors may bid",
      "AI may not be bought"
     ],
     "a": 1,
     "why": "Check GeM first.",
     "see": "Buying for government"
    }
   ]
  }
 },
 {
  "id": "c6",
  "num": "C6",
  "part": 8,
  "curriculumTier": "selective",
  "phase": 6,
  "prerequisites": [
   "c3",
   "ch18s"
  ],
  "nextUnits": [
   "c7"
  ],
  "minutes": 40,
  "labs": ["approve"],
  "title": "People in the loop, and incident operations",
  "concept": "Many AI systems keep a person in the loop: someone who reviews what the model is unsure about. That only works if the queue is designed, the reviewers are trained and the staff actually adopt the tool. You will design a review queue, plan the change for the people who use it, and write an incident runbook timed to India’s reporting clocks.",
  "needs": [
   [
    "Report clocks: CERT-In’s 6 hours and the DPDP breach notices",
    "Chapters 16.5 and 31 set them out.",
    31
   ],
   [
    "A rollout needs a switch and a fallback",
    "You planned both in C3.",
    "C3"
   ]
  ],
  "takeaway": [
   "Design a review queue: what goes to people, how fast, and how reviewers are checked.",
   "Plan staff adoption: training, a feedback route and a measure of real use.",
   "Write an incident runbook with a clock: detect, contain, report and review."
  ],
  "story": [
   [
    "c",
    "Before you start",
    "Track C, AI project and delivery. No code. Keep your C3 rollout plan open; this chapter runs the system after it is live."
   ],
   [
    "h",
    "Designing the review queue"
   ],
   [
    "p",
    "A person in the loop is like a senior checking a junior’s work. It helps only if the senior sees the right files, has time to read them, and is checked too."
   ],
   [
    "l",
    [
     "<strong>What goes in.</strong> Only the cases the model is unsure about, plus a small random sample of the sure ones, so you learn whether “sure” can be trusted.",
     "<strong>How fast.</strong> A target time for each case, set by what waiting costs the citizen, and a plan for when the queue is full.",
     "<strong>Checking the checkers.</strong> A second reviewer re-checks a sample. If two reviewers often disagree, the rule they follow is unclear."
    ]
   ],
   [
    "key",
    "A reviewer who approves everything is a rubber stamp. Measure how often reviewers change the model’s answer."
   ],
   [
    "h",
    "Helping staff adopt it"
   ],
   [
    "p",
    "A tool nobody uses has a perfect score and no value. Plan the change for the staff as carefully as the software. Show them what changes in their day, and train them on real cases. Give them one easy way to report a wrong answer. Then measure real use, not logins."
   ],
   ["h", "Adoption is a delivery number"],
   ["p", "In a department, success means officers trust the tool enough to use it, and still check it when they should. Sign-ups do not show that. Track three numbers every week, next to accuracy:"],
   ["n", ["<strong>Override rate:</strong> how often officers change or reject the tool’s answer. Very high means they do not trust it. Close to zero can mean they have stopped checking.", "<strong>Escalations:</strong> how many cases go up to a senior officer or the review queue, and why.", "<strong>Time to trust:</strong> how many weeks pass before an officer uses the tool on most of the cases it is meant for."]],
   ["p", "Plan the change like a delivery, with owners and dates. Name a champion in each office. Train officers on their own real cases. Keep the old way of working ready as a fallback for the first weeks. And say clearly which public chat tools are not allowed for office files, with an approved tool to use instead, or shadow AI fills the gap."],
   ["key", "If officers do not use the tool, or use it without checking, the project has not delivered, whatever the accuracy."],
   ["q", "I625"],
   ["p", "Practise the review step itself. Read the ticket, then decide on each step the agent wants to take."],
   ["lab", "approve"],
   [
    "h",
    "The incident runbook, with a clock"
   ],
   [
    "p",
    "An incident runbook is a fire drill on paper. Write it before the fire. In India, two clocks may start at once. One is CERT-In’s 6 hours for listed cyber incidents. The other is the DPDP duty to tell affected people and the Board without delay, with a full report to the Board within 72 hours."
   ],
   [
    "tb",
    [
     "When",
     "What happens",
     "Who"
    ],
    [
     [
      "Minute 0",
      "Someone notices; the on-call person is paged",
      "Anyone, then on-call"
     ],
     [
      "Within 30 minutes",
      "Contain: switch the AI part off, fallback on, keep the logs",
      "On-call"
     ],
     [
      "Within 6 hours",
      "If CERT-In lists the incident, report it through the named contact",
      "Security lead"
     ],
     [
      "Without delay",
      "If personal data leaked: tell the affected people and the Board",
      "Data Protection Officer"
     ],
     [
      "Within 72 hours",
      "Full report to the Data Protection Board",
      "Data Protection Officer"
     ],
     [
      "Within 2 weeks",
      "Blameless review: cause, fix, and a new test case",
      "Delivery Manager"
     ]
    ]
   ],
   [
    "pred",
    {
     "id": "c6-clock",
     "short": true,
     "ph": "What you do first",
     "ask": "At 11 p.m., a reviewer notices that unmasked Aadhaar numbers have been showing on a public page since 6 p.m. Your manager says, “Let’s look at it in the morning.” What do you do?",
     "reveal": "Follow the runbook now, not in the morning. Contain first: switch the AI part off, turn the fallback on, take the page down and keep the logs. Personal data has leaked, so the DPDP clock has started: the affected people and the Board must be told without delay. Ask the security lead whether this is an incident CERT-In lists; if it is, the 6 hours run from when it was noticed.",
     "then": "A runbook is only useful if it overrules “let’s look at it in the morning”."
    }
   ],
   [
    "c",
    "Last verified: November 2026",
    "The reporting clocks were checked for this course. CERT-In’s Directions of 28 April 2022 set 6 hours. The DPDP Rules 2025 say to tell affected people and the Board without delay, with a full report within 72 hours; the main duties start on 13 May 2027. Check each with your legal team for your organisation."
   ],
   [
    "h",
    "Write the HITL procedure and the incident runbook for the guard"
   ],
   [
    "p",
    "The guard is live on the portal. Write how people review its unsure cases, and what happens, minute by minute, when something leaks."
   ],
   [
    "n",
    [
     "Write the queue rule: which cases go to people, the sample of sure cases, and the time target.",
     "Write how reviewers are trained and checked, and the number you will watch.",
     "Write the timed incident runbook, with a named person at each step."
    ]
   ],
   [
    "p",
    "You are done when you have:"
   ],
   [
    "l",
    [
     "A queue rule with a time target and a sample of sure cases.",
     "A reviewer check with a number to watch.",
     "A timed incident runbook with names."
    ]
   ],
   [
    "c",
    "Build it",
    "Use the HITL operating procedure template on the Workbench. Short version for the route, about 25 minutes: steps 1 and 3."
   ],
   ["q", "I673"],
   ["q", "I674"],
   ["q", "I675"],
   [
    "h",
    "What you have learned"
   ],
   [
    "p",
    "A review queue needs the right cases, a time target and checks on the checkers. Staff adoption is planned like software and measured by real use. And an incident runbook, written in advance, runs on a clock: contain in minutes, report within 6 hours where CERT-In applies, tell people without delay when data leaks, and review without blame."
   ],
   [
    "p",
    "Next, in C7, everything comes together inside a government department, with its own approvals and audits."
   ]
  ],
  "selfcheck": {
   "kind": "check",
   "pass": 0.8,
   "items": [
    {
     "q": "Which cases should go to the human review queue?",
     "opts": [
      "The unsure ones, plus a small random sample of the sure ones",
      "Every single case",
      "None; the model is enough",
      "Only the cases from VIP users"
     ],
     "a": 0,
     "why": "The sample tells you whether “sure” can be trusted.",
     "see": "Designing the review queue"
    },
    {
     "q": "How do you spot a rubber-stamp reviewer?",
     "opts": [
      "They work slowly",
      "They ask many questions",
      "They take breaks",
      "They almost never change the model’s answer"
     ],
     "a": 3,
     "why": "Measure how often reviewers change the answer, and re-check a sample.",
     "see": "Designing the review queue"
    },
    {
     "q": "How should staff adoption be measured?",
     "opts": [
      "By the number of training sessions held",
      "By real use in their daily work, not by logins",
      "By the tool’s accuracy",
      "It cannot be measured"
     ],
     "a": 1,
     "why": "A tool nobody uses has a perfect score and no value.",
     "see": "Helping staff adopt it"
    },
    {
     "q": "An incident leaks personal data at 6 p.m. What is the first step?",
     "opts": [
      "Contain: switch the AI part off, turn the fallback on, keep the logs",
      "Wait until morning",
      "Delete the logs",
      "Post on social media"
     ],
     "a": 0,
     "why": "Contain in minutes, then report on the clock.",
     "see": "The incident runbook, with a clock"
    },
    {
     "q": "Within how many hours must a listed cyber incident be reported to CERT-In?",
     "opts": [
      "24 hours",
      "72 hours",
      "6 hours",
      "7 days"
     ],
     "a": 2,
     "why": "The 6 hours run from when the incident is noticed.",
     "see": "The incident runbook, with a clock"
    },
    {
     "q": "Under the DPDP Rules, when is the full report to the Board due after a breach?",
     "opts": [
      "Within 6 hours",
      "Within 72 hours, after telling the Board without delay",
      "Within 30 days",
      "Only if a citizen complains"
     ],
     "a": 1,
     "why": "Affected people are also told without delay.",
     "see": "The incident runbook, with a clock"
    }
   ]
  }
 },
 {
  "id": "c7",
  "num": "C7",
  "part": 8,
  "curriculumTier": "selective",
  "phase": 6,
  "prerequisites": [
   "c5",
   "c6"
  ],
  "nextUnits": [
   "c8"
  ],
  "minutes": 45,
  "labs": [],
  "title": "Delivering AI in government",
  "concept": "Government work adds its own gates: written approvals, audit trails, buying through GeM, hosting in India, accessibility and a security audit before go-live. None of them is hard on its own. Missing one can stop a launch on the last day. You will build a go-live readiness checklist that names each gate, who signs it and how long it takes.",
  "needs": [
   [
    "Buying rules and SLA clauses",
    "You drafted them in C5.",
    "C5"
   ],
   [
    "Reporting clocks and a runbook",
    "You wrote one in C6.",
    "C6"
   ]
  ],
  "takeaway": [
   "List the government gates an AI service must pass before go-live, and who owns each.",
   "Keep an audit trail that shows who approved what, and on what evidence.",
   "Plan the long lead items early: the security audit, accessibility and hosting."
  ],
  "story": [
   [
    "c",
    "Before you start",
    "Track C, AI project and delivery. No code. This chapter is about India’s central and state government. Rules differ between departments, so treat it as a map of what to ask, not as legal advice."
   ],
   [
    "p",
    "In a company, a launch can move fast if the team agrees. In government, a launch moves when the file moves. Every decision needs a written approval at the right level, and an auditor may read the file years later."
   ],
   [
    "h",
    "The gates before go-live"
   ],
   [
    "n",
    [
     "<strong>Approval and audit trail.</strong> The decision to use AI, its purpose and its limits are approved in writing, with the evaluation report attached. Every later change is approved the same way.",
     "<strong>Buying.</strong> Under GFR 2017 Rule 149, goods and services available on GeM must be bought through GeM.",
     "<strong>Hosting and data in India.</strong> Government data usually stays in India, on a MeitY-empanelled cloud, audited by STQC. Check where every part runs, including the model.",
     "<strong>Data protection.</strong> The DPDP Act applies to public bodies too, with some exemptions for the State in specific cases. Ask the legal team which duties apply to your service.",
     "<strong>Accessibility.</strong> Government websites and apps follow GIGW 3.0, which aims for WCAG 2.1 Level AA. STQC certifies websites against it.",
     "<strong>Security audit.</strong> Before production hosting, GIGW asks for a security audit and a clearance certificate from NIC, STQC, an STQC-empanelled lab or a CERT-In-empanelled auditor."
    ]
   ],
   [
    "key",
    "The security audit and the accessibility check take weeks. Book them when you start building, not when you finish."
   ],
   [
    "pred",
    {
     "id": "c7-late",
     "short": true,
     "ph": "What went wrong, and what now",
     "ask": "The guard passes every evaluation in March. The portal team plans go-live for 1 April. On 25 March, someone asks for the security clearance certificate. Nobody has booked the audit. What happened, and what do you do now?",
     "reveal": "A long-lead gate was treated as a last step. Do not go live without the certificate. Book a CERT-In-empanelled or STQC auditor at once, move the date, and tell the approvers in writing why. Then put every long-lead gate on the plan from week one, each with an owner and a booking date.",
     "then": "A checklist read on the last day is a list of reasons for delay. Read it on the first day."
    }
   ],
   ["h", "When a system integrator builds it"],
   ["p", "Government projects are often built by a <strong>system integrator</strong>: an outside firm hired to build and run the system. When an answer is wrong, each side can blame the other. The firm says the department’s old data was dirty. The department says the model drifted. Settle it before it happens."],
   ["n", ["<strong>The integrator owns:</strong> the pipeline, response time, uptime, traces in an open format, and fixing its own faults on time.", "<strong>The department owns:</strong> the golden dataset, sign-off on the evaluation by its own experts, the source data and its data contracts, and the decision to switch the tool off.", "<strong>Both write down:</strong> who may switch the tool off at 2 a.m., how a wrong answer is traced to the data or to the model, and who pays to fix each kind."]],
   ["p", "Hosting adds one more line. Government data usually stays on a MeitY-empanelled cloud in India. If any part, the model included, runs elsewhere, the RACI must say who approved that, and why."],
   ["key", "Put the split into the RACI and the contract on day one. A blame argument during an incident costs hours you do not have."],
   ["q", "I626"],
   [
    "h",
    "A sector example: banking"
   ],
   [
    "p",
    "Sector regulators add their own expectations. For banks and lenders, the Reserve Bank of India’s FREE-AI report of August 2025 sets out seven principles and 26 recommendations. A public-sector bank would read it alongside everything above."
   ],
   [
    "c",
    "Last verified: November 2026",
    "GIGW 3.0 and its security guideline 5.3.1, on guidelines.india.gov.in; STQC website quality certification; GFR 2017 Rule 149 and the GeM office memoranda; MeitY cloud empanelment through STQC audits. Rules differ by department and change over time, so confirm each gate with the department’s own IT and finance teams."
   ],
   [
    "h",
    "Build the go-live readiness checklist for the department"
   ],
   [
    "p",
    "Before the guard goes live on the state portal, the department needs a checklist that names every gate, its owner and its lead time."
   ],
   [
    "n",
    [
     "List the six gates, each with its owner and its lead time.",
     "Put the two longest gates on a calendar, starting from week one.",
     "Write what goes into the approval file, so an auditor can follow it later."
    ]
   ],
   [
    "p",
    "You are done when you have:"
   ],
   [
    "l",
    [
     "A checklist of six gates with owners and lead times.",
     "A calendar with the long-lead gates booked early.",
     "A list of what goes into the approval file."
    ]
   ],
   [
    "c",
    "Build it",
    "Use the Public-sector go-live readiness checklist template on the Workbench. Short version for the route, about 25 minutes: steps 1 and 2."
   ],
   [
    "h",
    "What you have learned"
   ],
   [
    "p",
    "Government delivery adds gates: written approvals and an audit trail, buying through GeM, hosting and data in India, DPDP duties, GIGW accessibility and a security audit before hosting. Book the long ones early, name an owner for each, and keep the file complete enough for an auditor to follow years later."
   ],
   [
    "p",
    "Next, in C8, you bring all of Track C together into one delivery plan."
   ]
  ],
  "selfcheck": {
   "kind": "check",
   "pass": 0.8,
   "items": [
    {
     "q": "Which government gate takes the longest and should be booked first?",
     "opts": [
      "The security audit and clearance certificate",
      "Choosing the logo",
      "Writing the press note",
      "Picking a meeting room"
     ],
     "a": 0,
     "why": "Book the long-lead gates when you start building.",
     "see": "The gates before go-live"
    },
    {
     "q": "Who can issue the security clearance GIGW asks for before hosting?",
     "opts": [
      "The vendor that built the system",
      "Any software company",
      "NIC, STQC, an STQC-empanelled lab or a CERT-In-empanelled auditor",
      "The project team itself"
     ],
     "a": 2,
     "why": "CERT-In lists empanelled auditors; the organisation chooses one.",
     "see": "The gates before go-live"
    },
    {
     "q": "Which accessibility level does GIGW 3.0 aim for?",
     "opts": [
      "No accessibility rules",
      "WCAG 2.1 Level AA",
      "Colour contrast only",
      "WCAG 1.0 Level A"
     ],
     "a": 1,
     "why": "STQC certifies websites against GIGW.",
     "see": "The gates before go-live"
    },
    {
     "q": "Where does government data usually have to stay?",
     "opts": [
      "Anywhere the vendor likes",
      "Only on staff laptops",
      "In the cheapest region worldwide",
      "In India, for example on a MeitY-empanelled cloud"
     ],
     "a": 3,
     "why": "Check where every part runs, including the model.",
     "see": "The gates before go-live"
    },
    {
     "q": "Why keep an audit trail of approvals?",
     "opts": [
      "Because files look neater",
      "To slow the project down",
      "So an auditor can see who approved what, and on what evidence, years later",
      "It is optional in government"
     ],
     "a": 2,
     "why": "Attach the evaluation report to every approval.",
     "see": "The gates before go-live"
    },
    {
     "q": "Does the DPDP Act apply to public bodies?",
     "opts": [
      "Yes, with some exemptions for the State in specific cases, so check with legal",
      "No, never",
      "Only to banks",
      "Only to private hospitals"
     ],
     "a": 0,
     "why": "Ask the legal team which duties apply to your service.",
     "see": "The gates before go-live"
    }
   ]
  }
 },
 {
  "id": "c8",
  "num": "C8",
  "part": 8,
  "curriculumTier": "selective",
  "phase": 6,
  "prerequisites": [
   "c1",
   "c2",
   "c3",
   "c4",
   "c5",
   "c6",
   "c7"
  ],
  "nextUnits": [],
  "minutes": 240,
  "labs": [],
  "title": "Track C capstone: a delivery plan for a government portal",
  "concept": "This is the project for Track C. You write one delivery plan for adding Bharat Privacy Guard to an existing government portal, using everything from C1 to C7. A plan a department could approve, fund and audit is worth more in an interview than any single template.",
  "needs": [
   [
    "Every Track C template",
    "You filled them in C1 to C7.",
    "C7"
   ],
   [
    "The core capstone",
    "Chapter 34 shipped the guard itself.",
    34
   ]
  ],
  "takeaway": [
   "Join the Track C templates into one delivery plan a department could approve.",
   "Defend the plan’s riskiest assumption with evidence.",
   "Present it in ten minutes to someone who can say no."
  ],
  "story": [
   [
    "c",
    "Before you start",
    "Track C, optional. This is the longest Track C chapter: about four hours. Have your C1 to C7 templates open on the Workbench."
   ],
   [
    "p",
    "The situation: a state department runs a citizen grievance portal. Citizens type complaints in English, Hindi and Hinglish, often with Aadhaar numbers, phone numbers and addresses. The department wants Bharat Privacy Guard to mask them before staff and outside tools see the text."
   ],
   [
    "h",
    "What the plan contains"
   ],
   [
    "n",
    [
     "<strong>Charter and RACI</strong> from C1: the goal score, the three data gates, one accountable person per AI job, and the review-board decision.",
     "<strong>Spikes</strong> from C2: the open questions, such as handwriting, each with a time box and a kill criterion.",
     "<strong>Integration and rollout</strong> from C3: the narrow door into the portal, shadow mode, the canary, the fallback and the model-migration checklist.",
     "<strong>Tool choices</strong> from C4: rules for IDs, a model only for unclear context, each with its record.",
     "<strong>Buying</strong> from C5: what is bought, through GeM, with which SLA clauses.",
     "<strong>Operations</strong> from C6: the review queue, staff adoption and the timed incident runbook.",
     "<strong>Government gates</strong> from C7: every gate with its owner, booked from week one."
    ]
   ],
   [
    "key",
    "A delivery plan is judged by its weakest gate. Read it as the auditor would, and fix the gate you would fail first."
   ],
   [
    "try",
    {"id": "c8-weak", "mins": 10, "min": 80, "about": "case", "bg": "You have just filled in a delivery plan for a state portal. A plan is judged by its weakest point. The finance secretary now reads it, looking for that point.", "task": "Write the question you fear most, and answer it.", "f": [["Their question"], ["My answer"], ["The proof"]], "after": "If your answer has no number in it, the evidence is missing. Go back to the template that should hold it."}
   ],
   [
    "h",
    "Write and defend the delivery plan"
   ],
   [
    "p",
    "Bring C1 to C7 together into one delivery plan for adding Bharat Privacy Guard to the state grievance portal, then defend it."
   ],
   [
    "n",
    [
     "Fill each section of the delivery plan from your C1 to C7 templates.",
     "Put every gate and spike on one timeline, with owners and lead times.",
     "Write the three biggest risks, each with the gate or test that catches it.",
     "Present it in ten minutes to someone who can say no, and note every question you could not answer."
    ]
   ],
   [
    "p",
    "You are done when you have:"
   ],
   [
    "l",
    [
     "A complete delivery plan with every section filled.",
     "One timeline with every gate and spike.",
     "A list of questions you could not answer, with what you will do about each."
    ]
   ],
   [
    "c",
    "Build it",
    "Use the Delivery plan template on the Workbench. Short version for the route, about 2 hours: steps 1, 2 and 4."
   ],
   [
    "h",
    "What you have learned"
   ],
   [
    "p",
    "Track C was the project half of the course: phases and owners, spikes, rollout into old systems, the right tool, buying, people in the loop, incidents, and government gates. The delivery plan puts them on one page that a department can approve, fund and audit."
   ]
  ],
  "selfcheck": {
   "kind": "check",
   "pass": 0.8,
   "items": [
    {
     "q": "What is the Track C capstone?",
     "opts": [
      "A new model trained from scratch",
      "A marketing plan",
      "A list of job adverts",
      "One delivery plan for adding the guard to an existing government portal"
     ],
     "a": 3,
     "why": "It joins C1 to C7 into a plan a department can approve, fund and audit.",
     "see": "What the plan contains"
    },
    {
     "q": "How is a delivery plan judged?",
     "opts": [
      "By its length",
      "By its colours",
      "By its weakest gate",
      "By its strongest section"
     ],
     "a": 2,
     "why": "Read it as the auditor would, and fix the gate you would fail first.",
     "see": "What the plan contains"
    },
    {
     "q": "Which part comes from C3?",
     "opts": [
      "The narrow door into the portal, shadow mode, the canary and the fallback",
      "The RFP questions",
      "The review-board decision",
      "The GeM purchase"
     ],
     "a": 0,
     "why": "C3 is rollout and Day-2 operations.",
     "see": "What the plan contains"
    },
    {
     "q": "An answer to the finance secretary has no number in it. What does that mean?",
     "opts": [
      "The answer is strong",
      "Numbers are not needed in government",
      "Add a chart instead",
      "The evidence is missing; go back to the template that should hold it"
     ],
     "a": 3,
     "why": "A plan is defended with evidence, not confidence.",
     "see": "What the plan contains"
    },
    {
     "q": "Who should you present the plan to?",
     "opts": [
      "Only your friends",
      "Someone who can say no",
      "Nobody; just publish it",
      "Only the vendor"
     ],
     "a": 1,
     "why": "Note every question you could not answer.",
     "see": "What the plan contains"
    }
   ]
  }
 }
];
