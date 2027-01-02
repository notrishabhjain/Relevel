/* Generates src/data/route.mjs from the compact spec below, pulling titles,
   files and minutes from the book and the course so they cannot drift.
   Run after changing the spec, a chapter title or a book chapter:
     node build.js && node tools/route-gen.mjs && node build.js
   (the first build writes content/defaults.json, which this reads). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadBook } from '../book/build.mjs';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const B = loadBook(R + '/book'), H = loadBook(R + '/book/hi');
const C = JSON.parse(fs.readFileSync(R + '/content/defaults.json', 'utf8'));
const ch = id => { const c = C.chapters.find(x => x.id === id); if (!c) throw new Error('no chapter ' + id); return c; };
const bk = n => n === 'pre' ? B.preface : B.chapters[n - 1];
const bkHi = n => n === 'pre' ? H.preface : H.chapters[n - 1];
const rmin = w => Math.max(5, Math.round(w / 200));

/* Book chapters split over two days: [upto anchor of part 1, from anchor of part 2, label 1, label 2] */
const SPLIT = {
  8: ['s-8-4', '8.1 to 8.3', '8.4 to the end'],
};
const FIRST_PASS = id => /^[ab]\d$/.test(id) || id === 'ch21cap';

const TRY = {
  'tokens':  { title: 'Count tokens in Hindi and English', mins: 10, app: '#/ch/ch05',
    what: "Open Chapter 0.5. Paste one English sentence into its token counter, then the same sentence in Hindi. A token is a small piece of a word. Write both counts below. The rest of the chapter comes in Week 5.", about: "course", f: [["Tokens in the English sentence"], ["Tokens in the Hindi sentence"]] },
  'conversation': { title: 'One real conversation', mins: 20, app: '#/ch/a3',
    what: "Pick one person who handles other people’s personal details at work. Ask them two questions from Chapter A3 about the last time the problem came up. Write what you heard below. Leave out real names and numbers.", about: "project", f: [["Who I talked to (a role, not a name)"], ["What happened the last time"], ["What they do about it today"]] },
  'postings': { title: 'Three postings, one table, a first door', mins: 30, app: '#/ch/b7',
    what: "Find three AI product postings in India and write one line on what each one asks for. Then choose where you will apply first: an AI company, a consulting firm that builds AI for clients, or a public-sector body. Chapter B7 compares them.", about: "career", f: [["Posting 1, and what it asks for"], ["Posting 2, and what it asks for"], ["Posting 3, and what it asks for"], ["My first door", "AI company, consulting firm or public-sector body"]] },
  'post-key': { title: 'Your first small public post', mins: 20,
    what: 'Follow the small publish recipe on the plan. Write three sentences. First, your sorter’s score as a number. Second, one thing that surprised you. Third, a link. Use made-up data only. If you like, add the Hindi and English token counts from Week 2.' },
  'gov-project': { title: 'One government project, in product words', mins: 20,
    what: "This one is about your own job, before this course. Take one project you delivered and say it again in product words: the result, the number that moved, and when you would have stopped.", about: "career", log: "Decisions I owned before this course", f: [["The date I promised, as a result", "We promised … by …. The result it was for: …"], ["The work I delivered, as a number that moved"], ["The risk I raised, as a rule for stopping", "We stop if …"]] },
  'publish-v0': { title: 'Publish findings v0, and make the repository public', mins: 30,
    what: 'Move your findings page from the notes box into the README of your repository. Follow the small publish recipe on the plan. Open with the number and show one honest failure. Check the history for keys and real personal details. Then make the repository public.' },
  'aloud-1': { title: 'Answer one question aloud', mins: 15, app: '#/ch/b7',
    what: 'Take practice question 10 on the Curriculum tab of the plan, on prompt caching. Answer it aloud for two minutes and record it. Write one line on what to fix.', about: "career", f: [["One thing to fix next time"]] },
  'post-attack': { title: 'Post: I attacked my own tool', mins: 20,
    what: 'Follow the small publish recipe. Write three sentences. First, what happened when you attacked your own tool. Second, the agreement figure for your judge. Third, a link. Say what you changed. Use made-up data only.' },
  'cv-lines': { title: 'Three CV lines and a headline', mins: 25, app: '#/ch/b7',
    what: 'Write three CV lines as action, decision, result. Use work from this route. Then write your LinkedIn headline in one line that says what you build and measure. Chapter B7 shows the form.', about: "career", f: [["CV line 1: action, decision, result"], ["CV line 2"], ["CV line 3"], ["LinkedIn headline"]] },
  'conversations': { title: 'Two more conversations', mins: 30, app: '#/ch/a3',
    what: "Talk to two more people who have the problem. Choose one in a different role from Week 3. Ask the same two questions. With Week 3, that makes three conversations, which is enough to start the capstone.", about: "project", f: [["Person 2: what happened the last time"], ["Person 3: what happened the last time"], ["What all three have in common"]] },
  'post-agent': { title: 'Post: workflow against agent', mins: 25,
    what: 'Follow the small publish recipe. Post the four numbers from your workflow-against-agent test. Say which one you would ship, and why. Write three sentences, with a link. Use made-up data only.' },
  'aloud-2': { title: 'Answer one more question aloud', mins: 15, app: '#/ch/b7',
    what: 'Take practice question 11 on the Curriculum tab, on MCP and its risks. Answer it aloud for two minutes and record it. Write one line on what to fix.', about: "career", f: [["One thing to fix next time"]] },
  'timed-prd': { title: 'A 45-minute timed PRD', mins: 45, app: '#/ch/ch18',
    what: 'Ask a model for a one-line product idea you have not seen. Set a timer for 45 minutes. Write a one-page requirements document from the Chapter 18 skeleton. Stop when the timer rings.' },
  'role-matrix': { title: 'A role matrix from ten postings', mins: 45, app: '#/ch/b7',
    what: 'Build the role matrix that Chapter B7 describes. Take ten real postings and list the skills they ask for. Mark each skill as proven, partly proven or missing. Pick the three gaps that matter most for your first door. Write what you will do about each.', about: "career", f: [["Gap 1, and what I will do about it"], ["Gap 2, and what I will do about it"], ["Gap 3, and what I will do about it"]] },
  'case-study': { title: 'The Bharat Privacy Guard case study', mins: 75, app: '#/ch/b7',
    what: 'Write the case study in the form Chapter B7 shows. Use one or two pages. Write the problem, your decisions, the numbers from your findings page, one honest failure, and what you would do next. Use real numbers from your own runs only. Save it in your repository as docs/case-study.md.' },
  'finish': { title: 'Finish the portfolio page', mins: 120,
    what: 'Do the portfolio site recipe on the plan. It takes about two hours. The page you started in Week 26 is the first draft. Add a link to the case study. Add the three lines from your role matrix that say what you can show today.' },
  'retro': { title: 'Review the {weeks} weeks and set the next loop', mins: 90,
    what: 'Do the retro recipe on the plan. It takes about 90 minutes. Count what shipped, what slipped and what you cut. Write what you would change. Set the weekly loop for after the route.' },
  'setup':   { title: 'Connect a model, once', mins: 15, app: '#/setup',
    what: 'Do the Connect page, one section at a time. Get a free key, paste it in, and run the test call. A key is a secret password for the model. You saw tokens and cost in Chapter 0.5, so you know what the key pays for. If a step fails, the page says why. Copy the exact error into your notes.' },
  'capstone-plan': { title: 'Plan your capstone', mins: 15,
    what: 'Read the capstone chapter’s brief. On one page, write the smallest version you can ship in about eight hours over two weeks. Put everything else on a “later” list.', about: "project", f: [["The smallest version I can ship in eight hours"], ["Not now: the “later” list"]] },
  'capstone-build': { title: 'Capstone, first half: build and break it', mins: 240, app: '#/ch/ch21cap',
    what: 'Work through the capstone chapter up to its measuring step. Put together the pieces you built in earlier chapters. Then try to break them. Stop at about four hours, even if you want to keep going. Next week you measure it, ship it and defend it.' },
  'portfolio': { title: 'Put the project where people can see it', mins: 60, app: '#/project',
    what: 'Publish your findings page and the capstone write-up as one page with a link. Keep it plain. A page that exists beats a page that is pretty. If the repository is still private, check its history for keys and real personal details. Then make it public, and link the one command that runs your answer key.' },
  'exit-test': { title: 'The final test, and your certificate', mins: 90, app: '#/practice/exam',
    what: 'Take the final test. It asks one question on every skill, and you can pause it. You need 80%. Then go through the exit list on the evidence page, and tick only what you could do in front of a stranger. Last, open the certificate page. It lists what is still missing, and it issues your certificate when the evidence is there.' },
  'interviews': { title: 'Practice interviews and a timed build', mins: 135, app: '#/ch/b7#record',
    what: 'Use the interview practice in Chapter B7 and the nineteen practice questions on the Curriculum tab. Answer two questions aloud and record them. Ask a model to score each one against the rubric, and repeat your worst answer. Then build a paste-and-clean screen for Bharat Privacy Guard in a free prototyping tool. Give yourself 45 minutes, talk aloud while you build, and record it.' },
};

/* What each kind of step asks for. Kept to a few sentences so they translate once. */
const WHAT = {
  read: 'Read the story. The page ticks itself when you reach the end.',
  readPart1: n => 'Read sections ' + SPLIT[n][1] + ', then stop, even if you want to keep going.',
  readPart2: n => 'Read from section ' + SPLIT[n][2].split(' ')[0] + ' to the end of the chapter.',
  refresher: 'Take the refresher quiz at the top of the chapter. If you pass, read the chapter on one page and mark it known. If not, read the parts it names, then try again.',
  delivery: 'Read the chapter and answer the boxes. Then press “Mark chapter complete”. The project task is optional. Keep it for later.',
  trackcCap: 'Do the short version of the Track C capstone, about two hours: fill the delivery plan from your C1 to C7 templates and put every gate on one timeline. The full defence can come later.',
  check: 'Take the Check yourself quiz at the top of the chapter. If you pass, mark it known. If not, read the parts it names, then try again.',
  chapter: 'Read the chapter and answer the boxes. Run its hands-on steps. Then do the short version of its project task: a few lines, not the whole build. At the end, press “Mark chapter complete”.',
  firstPass: 'First pass: read the chapter and answer the boxes. Then press “Mark chapter complete”. The long “Build it” part is optional. Keep it for later.',
  review: "Look back at this week. Write one line in each box. It takes about five minutes, and rough notes are fine.",
  reviewStory: "Look back at this week with one line in each box. Then add one short story from your own career, before this course. You collect six of these for your interviews."
};
/* The boxes of a look back. Answers save in the app (src/answers.js). */
const LOOK = [["What made sense"], ["What did not"], ["One question I still have"]];
const LOOK_STORY = [["What made sense"], ["What did not"], ["One question I still have"], ["One story from my career: the situation"], ["What I decided, and the result with a number"]];
/* The short version of a chapter's project task, in minutes, added to every core chapter that has one. It is part of the route. */
const TASK = 15;
/* Look backs that also add one career story. Six stories exist by Week 24. */
const STORY_WEEKS = [4, 8, 12, 16, 20, 24];

/* The route, in the book's order. Each week reads a book chapter (the story)
   and then does the course chapter(s) that practise it, in the same sitting
   or the next day, so the story and the practice are never weeks apart.
   [week title, ship line, how-to ids, items, light, why, job]
   `why` is one or two sentences: what the week builds on, and what it adds.
   `job` is one sentence: what the week is worth to the job you are aiming at. */
const W = [
  ['Start: pick a problem worth solving', "The boxes in A1 answered, and your first look back.", ['first-pass'],
    ['ch:ch0', 'bk:pre', 'bk:1', 'ch:a1', 'ch:a1g', 'review'], false,
    'You do not need to know anything yet. The book opens with a real finding from a week of customer chats. A1 turns that finding into the project you carry to the end.',
    'Every employer asks which problem you chose, and why. This week you pick one you can talk about for six months.'],
  ['Is it worth building?', 'The boxes in A2 and A3 answered. You see how products win, and you write a problem statement from what users really did.', ['first-pass'],
    ['bk:2', 'ch:a2', 'bk:3', 'ch:a3', 'try:tokens', 'review'], false,
    'Last week you named a problem. This week you test if it is worth building. First you see how products win. Then you learn to ask people what really happened.',
    'Product-sense rounds ask how you know users have the problem. This week you practise asking what they really did.'],
  ['The market, and what not to do', 'A rough market size, and a short “not doing” list.', ['first-pass'],
    ['bk:4', 'ch:a4s', 'ch:a4', 'bk:5', 'ch:a5', 'try:conversation', 'review'], false,
    'You know who has the problem. Now you look at who else helps them, and how many people they are. Then you choose the one thing to do first.',
    'Consulting and public-sector roles ask for a market size and a clear list of what not to do. You make both for your own project.'],
  ['A plan, and writing it down', 'One objective with three key results, and a one-page spec outline.', ['first-pass'],
    ['bk:6', 'ch:a6', 'bk:7', 'ch:a7', 'try:postings', 'review'], false,
    'You have made your choice. Now you turn it into a plan people can believe. You also write a spec, so someone else could build from it. That finishes the product half. Next week you meet the machine.',
    'A hiring manager wants an objective with three results and a short spec. These are your first two pieces of paper in product language.'],
  ['Meet the machine', 'One line on what a token is, in your own words. And a model connected.', ['first-pass', 'setup'],
    ['bk:8:1', 'bk:8:2', 'ch:a8', 'ch:ch05', 'try:setup', 'review'], false,
    'Your plan needs a model, so now you meet one. The book tells you what it is. Chapter 0.5 shows tokens and cost on your own text. Nothing is set up yet.',
    'Technical interviews start with tokens and cost. Count tokens on Hindi and English text, and you can say what an Indic product costs.'],
  ['Your first conversation with a model', 'Your first model call. Write down its token count and its cost.', ['first-pass'],
    ['bk:9', 'ch:chpy', 'ch:ch1', 'review'], false,
    'The course talks to a model in a few lines of Python. So first you learn to read them. There are five small shapes, and nothing to memorise. Then you send your first real message and read its bill.',
    'Interviewers ask what one model call costs. You have the number from your own run.'],
  ['Why it forgets, and giving instructions', 'A system prompt that stops the model from making things up. You test it on one trick question.', ['first-pass'],
    ['bk:10', 'ch:ch15b', 'bk:11', 'ch:ch2', 'ch:ch21', 'review'], false,
    'Your first call raises a question. The model starts from zero each time, so how does a chat remember? You find out. Then you use the answer to give the model standing instructions.',
    'Prompt design is the first thing an AI-native company tests. You write a system prompt and test it on a trick question.'],
  ['Checking it, and sorting', 'Your first answer key, and a sorter with a score.', ['first-pass', 'small-publish'],
    ['bk:12', 'ch:ch22', 'ch:ch23', 'bk:13', 'ch:ch24', 'try:post-key', 'review'], false,
    'Instructions only help if you can tell whether they worked. So you build a small answer key, like a teacher’s key for a test. Then you use it on the job a model does most: sorting messages into kinds.',
    'Owning the evaluation is the strongest sign in a product interview. An answer key you made by hand is the smallest honest version.'],
  ['Summaries, long text, and finding by words', 'A summary test. A rule for cutting text without splitting an ID. Pattern rules scored by hand.', ['first-pass'],
    ['ch:ch25', 'bk:14', 'ch:ch3', 'bk:15', 'ch:ch4', 'try:gov-project', 'review'], false,
    'The answer key now tests summaries too. Then comes a new problem. Real documents are too long to send at once. So you cut them into pieces, like index cards, and find the right piece by its words.',
    'Many roles ask when not to use a model. A pattern rule that beats a model on some cases is your example.'],
  ['A light week: finding by meaning', 'You try search by meaning on your own pieces of text.', ['first-pass'],
    ['bk:16', 'ch:ch5', 'review'], true,
    'Last week’s word search missed things that were written in other words. This week’s search goes by meaning. It is a short week on purpose.',
    'Search by meaning matters most for Indian-language text. The words differ, but the idea is the same.'],
  ['A light week: how good is good', 'The scoreboard: words against meaning, with a note on whether to ship.', ['first-pass'],
    ['bk:17', 'ch:ch6', 'review'], true,
    'You now have two ways to find things. This week you measure which one finds more. You use the same answer-key habit from Week 8.',
    'Hiring managers ask how you decided to ship. A scoreboard and a ship-or-not note put that decision on paper.'],
  ['Your first complete system', 'Version 0 of the findings page, published.', ['first-pass', 'small-publish'],
    ['bk:18', 'ch:ch7', 'ch:ch75', 'bk:19', 'ch:ch8', 'try:publish-v0', 'review'], false,
    'Every piece is now in place: cutting, finding, measuring and instructions. This week they join into one system that answers from your documents. Its answers come back in a shape a program can use.',
    'A consulting firm wants a case study with real numbers. Your findings page is the first one, and it is public.'],
  ['Dependable answers, and letting it act', 'An extractor that says “not sure” instead of guessing. And a model that calls one tool.', ['first-pass', 'mock-interviews'],
    ['ch:ch85', 'bk:20', 'ch:ch9', 'bk:21', 'ch:ch10', 'try:aloud-1', 'review'], false,
    'Structured answers, like a form with fixed boxes, make two things possible. A model can trigger an action. And you can choose carefully what it sees. Both build on last week.',
    'Agents and tool use are on most postings. A model that calls one tool and says “not sure” is the smallest honest case.'],
  ['Thinking models, the wait, and better search', 'A budget for what is sent onward. A design for the wait. Search made better, one change at a time.', ['first-pass'],
    ['bk:22', 'ch:ch11', 'ch:ch115', 'bk:23', 'ch:ch12', 'review'], false,
    'Some models think on rough paper before they answer. That costs time and money. You decide when it is worth it. Then you make the search from Weeks 9 to 11 better, with your scoreboard as the judge.',
    'AI-native postings name latency and cost per task. This week you set a budget and design for the wait.'],
  ['When the page gives orders, and grading at scale', 'You attack your own tool. And you check an automatic marker.', ['first-pass', 'small-publish'],
    ['bk:24', 'ch:ch13', 'bk:25', 'ch:ch14', 'ch:ch145', 'try:post-attack', 'review'], false,
    'Your system reads documents, and a document can carry hidden instructions, like a note in the homework that says “ignore your teacher”. You attack your own tool first. Then you grade a thousand answers the same way you graded ten.',
    'Interviewers ask how you would attack your own product. After this week you have done it, and you have a number.'],
  ['What it costs, documents, and what you may send', 'A cost model from your measurements. A reader for scanned pages. The rule for what you may share.', ['first-pass'],
    ['bk:26', 'ch:ch15', 'bk:27', 'ch:ch16', 'bk:28', 'ch:ch165', 'try:cv-lines', 'review'], false,
    'You can now measure quality at scale. This week you put a price on it. You handle paper and photos. And you decide which data may leave your hands at all.',
    'A consulting firm or a public body is asked for cost estimates. This week’s cost model is how you would make one.'],
  ['The rules, the spec, and who owns what', 'A system card. A requirements document that still works when you change the model. And one kill criterion.', ['first-pass'],
    ['bk:29', 'ch:ch17', 'bk:30', 'ch:ch18', 'bk:31', 'ch:c1', 'ch:c2', 'review'], false,
    'You now have quality, cost and data rules in hand. So you can write down what the system must do, and who is responsible when it is wrong. Then the delivery half of the job begins: the phases of an AI project, and when to stop one.',
    'Governance is on every consulting posting. The system card is what you would hand a ministry’s review committee.'],
  ['Build or buy, and designing for the wrong answer', 'A build-or-buy call. The four answers the tool can give. A pilot design.', ['first-pass'],
    ['bk:32', 'ch:ch185', 'ch:c5', 'ch:ch19', 'bk:33', 'ch:ch20', 'ch:ch205', 'try:conversations', 'review'], false,
    'The spec raises two decisions that stay yours. Do you build, buy or train, and how do you buy well? And what does the product do when the model is wrong? Then you plan how to prove it helps. That closes Parts I to IV.',
    'Build or buy is the first question a ministry or a client asks. You make the call and defend it.'],
  ['Production depth begins: the plumbing, and choosing a model', 'A test harness in Git. And your model choice, with a back-up.', ['first-pass'],
    ['bk:34', 'ch:ch8f', 'ch:ch9t', 'bk:35', 'ch:ch9m', 'review'], false,
    'Part V goes over the same ideas again. This time it goes as deep as a real launch needs. You know every idea already. Now you learn the plumbing under it, and pick a model on your own cases.',
    'AI-native companies ask which model you chose and why. You choose on your own cases and name a back-up.'],
  ['Context and retrieval, at production depth', 'What the model sees, decided on purpose. And retrieval that holds up in a review.', ['first-pass'],
    ['ch:ch9g', 'ch:ch10c', 'bk:36', 'ch:ch11r', 'review'], false,
    'Weeks 12 to 14 built context and search for a prototype. This week does them again for real users. You add access rules, freshness and a budget.',
    'Context engineering is among the skills rising toward 2027. This week you decide on purpose what the model sees.'],
  ['Workflows and agents', 'A workflow that cannot make risky changes alone. And a workflow-against-agent result that you have posted.', ['first-pass', 'small-publish'],
    ['bk:37', 'ch:ch12t', 'ch:ch13a', 'ch:ch13s', 'ch:ch13u', 'try:post-agent', 'review'], false,
    'In Week 13 a model called one tool. This week you chain tools into workflows and agents. An agent is a helper with a list of errands and a step limit. You set limits on what they may do alone, and design what people see while they work.',
    'Built agents are the proof that the hardest door asks for. You build a workflow and an agent, and you publish the numbers.'],
  ['The standard plug, pictures and voice, gates and traces', 'The tool access policy. The release gate. The watch plan.', ['first-pass'],
    ['ch:ch14p', 'bk:38', 'ch:ch15mm', 'bk:39', 'ch:ch16e', 'ch:ch17o', 'review'], false,
    'Last week’s agents need a standard way to reach tools. So this week starts with that plug. More kinds of input mean more ways to fail. So you also turn your answer keys into a release gate, and decide what to watch after launch.',
    'Release gates and standard tool connections show you can run AI, not only specify it. Both are in this week.'],
  ['Security, and the product spec', 'The risk register. The full requirements. A ten-slide decision pack.', ['first-pass', 'mock-interviews'],
    ['bk:40', 'ch:ch18s', 'bk:41', 'ch:ch19pm', 'ch:ch20d', 'ch:c3', 'try:aloud-2', 'try:timed-prd', 'review'], false,
    'You assume the worst about the model. Then you write the spec, the decision pack that the capstone will be judged against, and a rollout in safe steps.',
    'The case or PRD round gives you a prompt and a clock. The risk register, the spec and the decision pack are your practice.'],
  ['Capstone, part 1: build it and break it', 'The capstone plan. And a first version that you have tried to break.', ['first-pass'],
    ['bk:42', 'try:capstone-plan', 'try:capstone-build', 'review'], false,
    'Every chapter so far built one piece of Bharat Privacy Guard. These two weeks put the pieces together. This week you plan the smallest version and build it.',
    'A shipped product is what sets you apart from someone who has only read about AI. This week you build the first version.'],
  ['Capstone, part 2: ship it and defend it', 'Bharat Privacy Guard shipped, with its findings document and a short demo.', ['publish', 'demo-video'],
    ['ch:ch21cap', 'review'], false,
    'Last week’s version gets measured, shipped and defended. It is the heaviest week on the route. So nothing else is added to it.',
    'Show, do not claim. This week turns the build into a shipped product. It has a number and a demo that a recruiter can open.'],
  ['The business', 'First-pass notes on the business chapters. And the project put on a page that people can open.', ['first-pass', 'portfolio-site'],
    ['bk:43', 'ch:b1', 'bk:44', 'ch:b2', 'bk:45', 'ch:b3', 'bk:46', 'ch:b4', 'ch:b5', 'bk:47', 'ch:b6', 'bk:48', 'ch:c6', 'try:portfolio', 'review'], false,
    'You have a shipped product. Now come the questions a client or a ministry asks next. Who pays for it? How do people find it and stay? How will you know it works? And who acts on the night it goes wrong? This is a first pass. The long builds can wait until after the route.',
    'Consulting and public-sector roles ask who pays and how you would measure success. This week you can answer both for your own project.'],
  ['The job', 'A role matrix from ten postings. A case study with real numbers. A finished portfolio page.', ['portfolio-site'],
    ['bk:49', 'ch:c7', 'bk:50', 'ch:b7', 'try:role-matrix', 'try:case-study', 'try:finish', 'review'], false,
    'The business side is now in view. First you see how AI gets delivered in government, because that door is open to you. Then this week turns the project into proof for the job. You see what ten postings ask for. You write a case study with your numbers. And you put both on one page.',
    'A recruiter reads one page. The matrix shows that you know what the role asks. The case study shows a number you moved.'],
  ['The final test, and interviews', 'The final test passed and your certificate claimed. Practice answers recorded. A timed build recorded. A review of the {weeks} weeks.', ['mock-interviews', 'retro'],
    ['try:exit-test', 'try:interviews', 'try:retro', 'review'], false,
    'Everything is written down. This last week is for saying it aloud against a clock. Then you look back over the {weeks} weeks and decide what comes next.',
    'Interviews test whether you can tell your story aloud and build while talking. You practise both. Then you set the loop that keeps you current after the route.'],
];

const START = Date.UTC(2026, 9, 19);
const fmt = (ms, withYear) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC', ...(withYear ? { year: 'numeric' } : {}) });
const weeks = W.map(([title, ship, how, items, light, why, job], i) => {
  const a = START + i * 7 * 864e5, b = a + 6 * 864e5;
  const dates = fmt(a) + ' – ' + fmt(b, new Date(a).getUTCFullYear() !== new Date(b).getUTCFullYear() || i === 27);
  const steps = items.map(it => {
    const [k, ref, part] = it.split(':');
    if (k === 'ch') {
      const c = ch(ref), fp = FIRST_PASS(ref);
      return { id: 'c:' + ref, kind: 'chapter', ch: ref, num: String(c.num), title: c.title,
        mins: fp ? (ref === 'ch21cap' ? 240 : 20) : c.part === 8 ? c.minutes : c.minutes + (c.capstone ? TASK : 0), firstPass: fp || undefined,
        what: ref === 'ch21cap' ? 'This is the second half of the capstone. Measure the version you built last week. Then ship it and defend it. The chapter allows about thirty hours. The smallest version that works is enough here. Press “Mark chapter complete” when it is shipped.'
          : fp ? WHAT.firstPass : c.part === 8 ? WHAT.delivery : WHAT.chapter };
    }
    if (k === 'bk') {
      const n = ref === 'pre' ? 'pre' : +ref, b = bk(n), h = bkHi(n);
      const s = { id: 'b:' + b.file + (part ? '#' + part : ''), kind: 'read', book: b.file, n: n === 'pre' ? 0 : n,
        title: b.title, titleHi: h.title, mins: rmin(b.words), what: WHAT.read };
      if (part) {
        const sp = SPLIT[n];
        s.part = +part; s.mins = Math.round(s.mins / 2) + 1;
        if (part === '1') { s.upto = sp[0]; s.what = WHAT.readPart1(n); }
        else { s.at = sp[0]; s.what = WHAT.readPart2(n); }
      }
      return s;
    }
    if (k === 'try') return { id: 't:' + ref, kind: 'try', ...TRY[ref], ...(TRY[ref].app ? { app: TRY[ref].app } : {}) };
    if (it === 'review') { const st = STORY_WEEKS.includes(i + 1);
      return { id: 't:review-' + (i + 1), kind: 'look', title: 'Look back', mins: st ? 10 : 5, what: st ? WHAT.reviewStory : WHAT.review, f: st ? LOOK_STORY : LOOK }; }
    throw new Error('bad item ' + it);
  });
  if (!why) throw new Error('week ' + (i + 1) + ' has no why line');
  if (!job) throw new Error('week ' + (i + 1) + ' has no job line');
  return { n: i + 1, start: new Date(a).toISOString().slice(0, 10), dates, title, ship, how, light: !!light, why, job,
    mins: steps.reduce((s, x) => s + x.mins, 0), steps };
});

/* Track C, AI project and delivery. Since the Dec 2026 audit six of its eight
   chapters are core steps in the weeks above, because the consulting and
   public-sector doors ask for them first. Two stay optional: C4 and the long
   delivery capstone C8, each placed after the core week it builds on. They are not part of the 28 core weeks, nextStep or the
   ticks that count the core route; the route page shows them in place, and
   also as one block. [label, after core week, title, items, why] */
const TW = [
  ['C·1', 18, 'Optional: is a language model the right tool?', ['ch:c4'],
    'Right after build or buy: rules, classical machine learning or a language model, decided on evidence.'],
  ['C·2', 27, 'Optional: the delivery capstone', ['ch:c8'],
    'Next to the job week: one delivery plan for a government portal, which is strong proof for delivery and consulting roles.'],
];
const tweeks = TW.map(([label, after, title, items, why]) => {
  const steps = items.map(it => {
    const [k, ref] = it.split(':');
    if (k === 'ch') { const c = ch(ref); return { id: 'c:' + ref, kind: 'chapter', ch: ref, num: String(c.num), title: c.title, mins: c.minutes, what: WHAT.chapter }; }
    if (k === 'bk') { const b = bk(+ref), h = bkHi(+ref); return { id: 'b:' + b.file, kind: 'read', book: b.file, n: +ref, title: b.title, titleHi: h.title, mins: rmin(b.words), what: WHAT.read }; }
    throw new Error('bad Track C item ' + it);
  });
  return { n: label, after, optional: true, title, why, steps, mins: steps.reduce((a, x) => a + x.mins, 0) };
});

/* every course chapter and every book chapter appears exactly once, across the
   core weeks and the optional Track C weeks */
const chs = [...weeks, ...tweeks].flatMap(w => w.steps.filter(s => s.kind === 'chapter').map(s => s.ch));
const missing = C.chapters.map(c => c.id).filter(id => !chs.includes(id));
const dup = chs.filter((x, i) => chs.indexOf(x) !== i);
const books = new Set([...weeks, ...tweeks].flatMap(w => w.steps.filter(s => s.kind === 'read').map(s => s.book)));
const bmiss = B.chapters.map(c => c.file).filter(f => !books.has(f));
if (missing.length || dup.length || bmiss.length) throw new Error('coverage: missing ' + missing + ' dup ' + dup + ' book missing ' + bmiss);

const MONTHS = [
  { n: 1, name: 'Month 1: The problem and the plan', from: 1, to: 4,
    goal: 'One to two hours a week. The book’s first seven stories, each followed straight away by its lesson in the app on a first pass. No code and nothing to install.' },
  { n: 2, name: 'Month 2: Meet the machine', from: 5, to: 9,
    goal: 'What a model is. Tokens on your own text. A model connected. Just enough Python to read the code. Your first call. Instructions. An answer key. And the first jobs: sorting and summarising.' },
  { n: 3, name: 'Month 3: Finding, and your first system', from: 10, to: 13,
    goal: 'Two light weeks on search by meaning and on measuring it. Then your first complete system, answers a program can use, and a model that can act.' },
  { n: 4, name: 'Month 4: What real systems add', from: 14, to: 18,
    goal: 'Thinking models, better search, attacks, grading at scale, cost, documents, the rules, the spec, build or buy, and designing for wrong answers.' },
  { n: 5, name: 'Month 5: The same ideas, at production depth', from: 19, to: 23,
    goal: 'Part V goes over everything again, deeper. You learn the plumbing, model choice, context, retrieval, workflows and agents, pictures and voice, release gates, watching, security and the product spec.' },
  { n: 6, name: 'Month 6: Ship it, and get the job', from: 24, to: 28,
    goal: 'The capstone over two weeks. Then the business chapters. Then the job: a role matrix, a case study and a portfolio page. And practice interviews.' },
].map(m => {
  const a = Date.parse(weeks[m.from - 1].start), b = Date.parse(weeks[m.to - 1].start) + 6 * 864e5;
  const ya = new Date(a).getUTCFullYear(), yb = new Date(b).getUTCFullYear();
  return { ...m, dates: fmt(a) + (ya !== yb ? ' ' + ya : '') + ' – ' + fmt(b) + ' ' + yb };
});

/* The Experienced route (audit plan, Phase 3c): 16 weeks for someone who has
   done product work before. Tracks A and B are taken as refreshers: a short quiz
   at the top of each chapter, with the chapter on one page once it is passed.
   The basics chapters are taken as Check yourself quizzes. Every core chapter
   is kept whole, because that is the AI half nobody has done before. The book
   stays open but is not on this route. Track C (Phase 4) is woven into these
   same 16 weeks when it is built, so the route stays 16 weeks with it.
   Items: 'rf:<id>' a refresher (or check) step, 'ch:<id>' a whole chapter,
   'try:<id>' a task from TRY, 'review' the weekly look back.
   [week title, ship line, items, why, job] */
const XW = [
  ['Start, and the product side in brief', 'The first two product chapters passed or read, and your problem picked.',
    ['ch:ch0', 'rf:a1', 'rf:a1g', 'rf:a2', 'rf:a3', 'review'],
    'You have done product work before, so this route starts with short quizzes, not long reading. Pass a quiz and you get the chapter on one page. Miss it and it shows you what to read.',
    'Interviewers still ask which problem you chose, and why. You pick it in week 1, with the habits you already have.'],
  ['The rest of the product side', 'Market, strategy, roadmap and spec refreshers passed, or read where you missed.',
    ['rf:a4s', 'rf:a4', 'rf:a5', 'rf:a6', 'rf:a7', 'review'],
    'Each quiz asks what changes when AI is involved. Those questions are the point: the old habits still work, but each one has a new catch.',
    'A hiring manager expects your product habits to cover AI already. These quizzes show you where they do not yet.'],
  ['Meet the machine', 'A model connected, and your first call with its cost written down.',
    ['rf:a8', 'ch:ch05', 'try:setup', 'rf:chpy', 'ch:ch1', 'review'],
    'Now the new half begins. You see tokens and cost on your own text, connect a model, and make your first call.',
    'Technical rounds start with tokens and cost. You have both from your own run.'],
  ['Instructions, and checking them', 'A system prompt, and your first answer key.',
    ['ch:ch15b', 'ch:ch2', 'ch:ch21', 'ch:ch22', 'ch:ch23', 'review'],
    'The model starts from zero each time. You learn to give it standing instructions, and to check whether they worked.',
    'Owning the evaluation is the strongest sign in a product interview. You start your answer key this week.'],
  ['Sorting, summaries, and finding by words', 'A sorter with a score, a summary test, and pattern rules scored by hand.',
    ['ch:ch24', 'ch:ch25', 'ch:ch3', 'ch:ch4', 'try:post-key', 'review'],
    'The answer key now scores the jobs a model does most. Then long documents are cut into pieces and found by their words.',
    'Many roles ask when not to use a model. A pattern rule that beats one is your example.'],
  ['Meaning, measuring, and your first system', 'A scoreboard of words against meaning, and a first system that answers from your documents.',
    ['ch:ch5', 'ch:ch6', 'ch:ch7', 'ch:ch75', 'review'],
    'Search by meaning finds what word search missed. You measure both, then join everything into one system.',
    'Hiring managers ask how you decided to ship. Your scoreboard puts that decision on paper.'],
  ['Dependable answers, and letting it act', 'An extractor that says “not sure”, and a model that calls one tool.',
    ['ch:ch8', 'ch:ch85', 'ch:ch9', 'ch:ch10', 'review'],
    'Answers in fixed boxes make two things possible: a model can trigger an action, and you can choose what it sees.',
    'Agents and tool use are on most postings. This is the smallest honest case.'],
  ['Thinking, the wait, better search, and attacks', 'A budget for thinking, a design for the wait, better search, and an attack on your own tool.',
    ['ch:ch11', 'ch:ch115', 'ch:ch12', 'ch:ch13', 'try:post-attack', 'review'],
    'You decide when thinking is worth paying for, design the wait, improve search one change at a time, and attack your own tool.',
    'Interviewers ask about latency, cost per task and how you would attack your product. You have numbers for each.'],
  ['Grading at scale, cost, documents and data', 'A checked judge, a cost model, a reader for scanned pages, and the rule for what you may send.',
    ['ch:ch14', 'ch:ch145', 'ch:ch15', 'ch:ch16', 'ch:ch165', 'ch:c1', 'review'],
    'You grade a thousand answers the way you graded ten, put a price on quality, handle paper, and decide what may leave your hands.',
    'Consulting and public bodies ask for cost estimates and data rules. You make both.'],
  ['The rules, the spec, and the hard calls', 'A system card, an AI spec, a build-or-buy call and a pilot design.',
    ['ch:ch17', 'ch:ch18', 'ch:ch185', 'ch:ch19', 'ch:ch20', 'ch:ch205', 'ch:c2', 'review'],
    'With quality, cost and data in hand, you write what the system must do, who answers when it is wrong, and how you will prove it helps.',
    'Governance and build-or-buy are the first questions a ministry or a client asks.'],
  ['Production depth: plumbing, model choice, context and retrieval', 'A test harness, your model choice with a back-up, and retrieval that holds up in a review.',
    ['rf:ch8f', 'ch:ch9t', 'ch:ch9m', 'ch:ch9g', 'ch:ch10c', 'ch:ch11r', 'ch:c4', 'review'],
    'Part V goes over the same ideas at the depth a real launch needs. If you already write software, the plumbing chapter is a quick check.',
    'AI-native companies ask which model you chose and why, and what the model sees. You answer from your own cases.'],
  ['Workflows, agents, the standard plug, pictures and voice', 'A workflow, a bounded agent, a tool access policy, and the numbers you posted.',
    ['ch:ch12t', 'ch:ch13a', 'ch:ch13s', 'ch:ch13u', 'ch:ch14p', 'ch:ch15mm', 'ch:c7', 'try:post-agent', 'review'],
    'You chain tools into workflows and agents with limits, design what people see while they work, connect them the standard way, and add more kinds of input.',
    'Built agents are the proof the hardest door asks for. You publish the numbers.'],
  ['Gates, traces, security and the spec', 'A release gate, a watch plan, a risk register, the full spec and a decision pack.',
    ['ch:ch16e', 'ch:ch17o', 'ch:ch18s', 'ch:ch19pm', 'ch:ch20d', 'ch:c3', 'review'],
    'You turn answer keys into a release gate, decide what to watch, assume the worst about the model, and write the spec the capstone is judged against.',
    'Release gates and a risk register show you can run AI, not only specify it.'],
  ['Capstone, part 1: build it and break it', 'The capstone plan, and a first version you have tried to break.',
    ['try:capstone-plan', 'try:capstone-build', 'ch:c5', 'review'],
    'Every chapter built one piece of Bharat Privacy Guard. This week you put the pieces together and try to break them.',
    'A shipped product sets you apart from someone who has only read about AI.'],
  ['Capstone, part 2, and the business side in brief', 'Bharat Privacy Guard shipped and defended, and the business refreshers passed.',
    ['ch:ch21cap', 'rf:b1', 'rf:b2', 'rf:b3', 'rf:b4', 'rf:b5', 'rf:b6', 'ch:c6', 'review'],
    'You measure, ship and defend the capstone. The business chapters come as refreshers, each with what changes when AI is involved.',
    'Clients ask who pays and how you would measure success. You can answer both for your own project.'],
  ['The job', 'A role matrix, a case study with real numbers, practice interviews, and a look back.',
    ['rf:b7', 'ch:c8', 'try:role-matrix', 'try:case-study', 'try:exit-test', 'try:interviews', 'try:retro', 'review'],
    'The last week turns the project into proof for the job, and practises saying it aloud against a clock.',
    'A recruiter reads one page. The matrix shows you know the role; the case study shows a number you moved.'],
];
const RF_MINS = 15;
const xweeks = XW.map(([title, ship, items, why, job], i) => {
  const a = START + i * 7 * 864e5, b = a + 6 * 864e5;
  const dates = fmt(a) + ' – ' + fmt(b, new Date(a).getUTCFullYear() !== new Date(b).getUTCFullYear());
  const steps = items.map(it => {
    const [k, ref] = it.split(':');
    if (k === 'rf') {
      const c = ch(ref);
      if (!c.selfcheck) throw new Error('experienced route: ' + ref + ' has no quiz');
      return { id: 'c:' + ref, kind: 'chapter', ch: ref, num: String(c.num), title: c.title, mins: RF_MINS, refresher: true,
        what: c.selfcheck.kind === 'refresher' ? WHAT.refresher : WHAT.check };
    }
    if (k === 'ch') {
      const c = ch(ref);
      return { id: 'c:' + ref, kind: 'chapter', ch: ref, num: String(c.num), title: c.title,
        /* the Track C capstone takes its own short version here, about two hours */
        mins: ref === 'ch21cap' ? 240 : ref === 'c8' ? 120 : c.minutes + (c.capstone ? TASK : 0),
        what: ref === 'c8' ? WHAT.trackcCap : ref === 'ch21cap' ? weeks.flatMap(w => w.steps).find(s => s.ch === 'ch21cap').what : WHAT.chapter };
    }
    if (k === 'try') return { id: 't:' + ref, kind: 'try', ...TRY[ref], ...(TRY[ref].app ? { app: TRY[ref].app } : {}) };
    if (it === 'review') return { id: 't:xreview-' + (i + 1), kind: 'look', title: 'Look back', mins: 5, what: WHAT.review, f: LOOK };
    throw new Error('bad item ' + it);
  });
  return { n: i + 1, start: new Date(a).toISOString().slice(0, 10), dates, title, ship, how: [], light: false, why, job,
    mins: steps.reduce((s, x) => s + x.mins, 0), steps };
});
{
  const xchs = xweeks.flatMap(w => w.steps.filter(s => s.kind === 'chapter').map(s => s.ch));
  const xmiss = C.chapters.map(c => c.id).filter(id => !xchs.includes(id));
  const xdup = xchs.filter((x, i) => xchs.indexOf(x) !== i);
  if (xmiss.length || xdup.length) throw new Error('experienced coverage: missing ' + xmiss + ' dup ' + xdup);
  if (xweeks.length !== 16) throw new Error('the experienced route must be 16 weeks, not ' + xweeks.length);
}
const XMONTHS = [
  { n: 1, name: 'Block 1: The product side in brief, and meeting the machine', from: 1, to: 4 },
  { n: 2, name: 'Block 2: Finding, measuring and acting', from: 5, to: 8 },
  { n: 3, name: 'Block 3: Real systems, at production depth', from: 9, to: 12 },
  { n: 4, name: 'Block 4: Ship it, and get the job', from: 13, to: 16 },
].map(m => {
  const a = Date.parse(xweeks[m.from - 1].start), b = Date.parse(xweeks[m.to - 1].start) + 6 * 864e5;
  const ya = new Date(a).getUTCFullYear(), yb = new Date(b).getUTCFullYear();
  return { ...m, goal: '', dates: fmt(a) + (ya !== yb ? ' ' + ya : '') + ' – ' + fmt(b) + ' ' + yb };
});
/* Hours a week, from the route's own minutes (Phase 3.4): the average, and the
   busiest week, rounded to the half hour. */
const hoursOf = ws => {
  const h = x => Math.round(x / 30) / 2;
  return { avg: h(ws.reduce((a, w) => a + w.mins, 0) / ws.length), max: h(Math.max(...ws.map(w => w.mins))) };
};

const COUNTS = {
  weeks: weeks.length,
  steps: weeks.reduce((a, w) => a + w.steps.length, 0),
  appChapters: C.chapters.length,
  bookChapters: B.chapters.length,
  routes: {
    full: { coreWeeks: weeks.length, withTrackCWeeks: weeks.length + tweeks.length, hours: hoursOf(weeks) },
    experienced: { weeks: xweeks.length, includesTrackC: true, hours: hoursOf(xweeks) }
  }
};
const src = `/* The route: one ordered list of steps that the playbook, the book, the plan
   and the daily reminder all read. GENERATED by tools/route-gen.mjs: edit the spec
   there, not this file, and keep it in course order.

   Week 1 starts Monday 19 October 2026. Each step is one of:
     chapter  a playbook chapter; done when it is marked complete
     read     a book chapter (or half of one); done when the book has ticked it
     try      a small task off the page; done when ticked
     look     the weekly look back; done when ticked
   The route follows the book's order, except that the three delivery stories
   (48 to 50) sit with the weeks they belong to. Each book chapter is followed
   in the same week by the course chapter(s) that practise it. */

export const START = '2026-10-19';
/* Every total any page shows (weeks, steps, chapters, route lengths) comes from
   here, so the course app, the plan, the worksheet and the book can never
   disagree. tools/counts-check.mjs fails the build if a page types one by hand.
   routes: the full route is the core weeks, plus optional Track C when it
   exists; the experienced route already includes Track C (null until built). */
export const COUNTS = ${JSON.stringify(COUNTS, null, 1)};
export const WEEKS = ${JSON.stringify(weeks, null, 1)};
export const MONTHS = ${JSON.stringify(MONTHS, null, 1)};
/* The Experienced route (16 weeks): the same steps where they are the same
   thing, so a chapter, a task or a book page ticked on one route is ticked on
   the other. A learner picks a route on the home page (S.route). */
export const EXP_WEEKS = ${JSON.stringify(xweeks, null, 1)};
/* Track C on the full route: optional weeks, each with the core week it follows. */
export const TRACKC_WEEKS = ${JSON.stringify(tweeks, null, 1)};
export const EXP_MONTHS = ${JSON.stringify(XMONTHS, null, 1)};

/* Has this step been done, given a progress record (the playbook's saved state)? */
export function stepDone(step, S) {
  S = S || {};
  if (step.kind === 'chapter') return !!(S.done && S.done[step.ch]);
  if (step.kind === 'read' && S.read && S.read[step.book]) return true;
  return !!(S.steps && S.steps[step.id]);
}
export const STEPS = WEEKS.flatMap(w => w.steps.map(s => Object.assign({ week: w.n }, s)));
export const EXP_STEPS = EXP_WEEKS.flatMap(w => w.steps.map(s => Object.assign({ week: w.n }, s)));
/* The route a progress record is on: the full route unless the learner chose
   the Experienced one. Switching changes only which list is shown; every tick
   stays where it is. */
export function routeOf(S) {
  return S && S.route === 'experienced'
    ? { name: 'experienced', WEEKS: EXP_WEEKS, STEPS: EXP_STEPS, MONTHS: EXP_MONTHS }
    : { name: 'full', WEEKS, STEPS, MONTHS };
}
/* The first step not yet done, in route order, or null when all are done. */
export function nextStep(S) { return routeOf(S).STEPS.find(s => !stepDone(s, S)) || null; }
/* The one progress number every surface shows (the learner home, the book,
   the plan and the worksheet): steps done on your route, split into app
   chapters, book chapters, and the tasks and look-backs ticked on the
   worksheet, the plan or the route. steps defaults to your route's steps. */
export function progressOf(S, steps) {
  steps = steps || routeOf(S).STEPS;
  const g = { chapters: { d: 0, n: 0 }, book: { d: 0, n: 0 }, tasks: { d: 0, n: 0 } };
  let d = 0;
  steps.forEach(s => {
    const k = s.kind === 'chapter' ? 'chapters' : s.kind === 'read' ? 'book' : 'tasks';
    g[k].n++;
    if (stepDone(s, S)) { g[k].d++; d++; }
  });
  return { done: d, total: steps.length, pct: steps.length ? Math.round(d * 100 / steps.length) : 0, chapters: g.chapters, book: g.book, tasks: g.tasks };
}
/* Where a step opens. Book pages are absolute so they work from any page. */
export function stepHref(step, hi) {
  if (step.kind === 'chapter') return '/app/#/ch/' + step.ch;
  if (step.kind === 'read') return (hi ? '/book/hi/' : '/book/') + step.book + (step.at ? '#' + step.at : '');
  if (step.app) return '/app/' + step.app;
  return '/app/#/start';
}
/* The day week 1 starts. START, unless the person restarted the calendar from
   a day of their own choosing (S.routeStart, set on the route page or the
   plan). Ticks are never touched by a restart; only the dates move. */
export function startOf(S) {
  const v = S && S.routeStart;
  return typeof v === 'string' && /^\\d{4}-\\d{2}-\\d{2}$/.test(v) && !isNaN(Date.parse(v + 'T00:00:00Z')) ? v : START;
}
/* India-time today, and the Monday of the week holding a date: week 1 of a
   new learner starts on the Monday of the week they first open the course. */
export function todayIST() { return new Date(Date.now() + 19800000).toISOString().slice(0, 10); }
export function mondayOf(date) {
  const ms = Date.parse(date + 'T00:00:00Z'), back = (new Date(ms).getUTCDay() + 6) % 7;
  return new Date(ms - back * 864e5).toISOString().slice(0, 10);
}
/* A progress record with nothing in it: a first visit. Settings (language,
   theme) do not count; neither do empty lists or switches left off. */
export function isFresh(S) {
  return !Object.keys(S || {}).some(k => {
    if (k === 'lang' || k === 'theme' || k === 'updatedAt') return false;
    const v = S[k];
    if (v == null || v === false || v === '') return false;
    if (typeof v === 'object') return Object.keys(v).length > 0;
    return true;
  });
}
/* Week number (1-N) for an India-time date string, 0 before the start, N+1
   after. n is the route's length (the full route's unless given). */
export function weekOf(date, start, n) {
  const d = Math.floor((Date.parse(date + 'T00:00:00Z') - Date.parse((start || START) + 'T00:00:00Z')) / 864e5);
  return d < 0 ? 0 : Math.min((n || WEEKS.length) + 1, Math.floor(d / 7) + 1);
}
/* The dates of weeks a..b counted from a start: "4 Nov – 10 Nov" for one week,
   "4 Nov – 1 Dec 2026" for a month (withYear), the way the route prints them. */
export function datesOf(a, b, start, withYear) {
  const day = 864e5, s0 = Date.parse((start || START) + 'T00:00:00Z');
  const x = s0 + (a - 1) * 7 * day, y = s0 + (b * 7 - 1) * day;
  const f = (ms, yr) => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC', ...(yr ? { year: 'numeric' } : {}) });
  const ya = new Date(x).getUTCFullYear(), yb = new Date(y).getUTCFullYear();
  return withYear ? f(x) + (ya !== yb ? ' ' + ya : '') + ' – ' + f(y) + ' ' + yb : f(x, ya !== yb) + ' – ' + f(y, ya !== yb);
}
`;
fs.writeFileSync(R + '/src/data/route.mjs', src.replace(/\{weeks\}/g, String(weeks.length)));
console.log(weeks.map(w => 'W' + w.n + ' ' + w.dates + ' ' + w.mins + 'min ' + w.steps.length + ' steps · ' + w.title).join('\n'));
console.log(MONTHS.map(m => m.name + ' | ' + m.dates).join('\n'));
console.log('Experienced:\n' + xweeks.map(w => 'X' + w.n + ' ' + (w.mins / 60).toFixed(1) + 'h · ' + w.title).join('\n'));
console.log('hours', JSON.stringify(COUNTS.routes));
