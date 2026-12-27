/* Question bank for Part V — the applied track, chapters 21–34.

   These are the workbook's "Check Yourself" questions turned into scored
   checkpoints, plus a few that only work once you have run the chapter's
   lab. They reuse the existing skills rather than inventing new ones: the
   competencies did not change in v4.1, the depth did.

   The third field is difficulty (1–3), not a chapter number — a chapter
   claims its questions through the ['q', ...] blocks in its own story.
   English-only for now, by request. */
window.ITEMS5 = [

['I401','S30',2,'multi',
 "The help assistant gives a sure answer about a bill. It uses a field that the billing service stopped sending last week. No error showed. Which of these would have caught it?",
 ['Checking the response against a schema (a form with fixed boxes) before using it',
  'Logging the raw response alongside the parsed one',
  'A unit test that checks the missing-field case',
  'Raising the model temperature (more adventurous word choice)',
  'A contract check that fails loudly, not one that quietly fills in a blank'],
 [0,1,2,4],
 'Every option except temperature holds the data to its contract (the promise about what data will arrive). This is a classic AI failure. No error was thrown, so no alert rang. The answer was built on a hole. Temperature only changes how a sentence is worded. It does not check that the data behind it exists.'],

['I402','S27',3,'judge',
 'A stakeholder (someone who cares about the result) sends you a leaderboard (a ranking of models). They ask why you are not using the top model. Write the two-sentence reply you would really send.',
 null,
 'A leaderboard is a score on somebody else\'s test set (their list of questions). It only matches our task by luck. The real question is how that model scores on our ten cases, within our latency budget (how long we can wait) and our cost per task. I can run that this week. If it wins on the limit that matters most to us, we switch.',
 'A good reply does two things. It says no to a famous name without proof, and it offers a cheap test that settles the question. A reply that only says no sounds like blocking. That is how these talks get lost, even when your reasoning is right.'],

['I403','S18',2,'mcq',
 "Your limit for one request is 8,000 tokens. Today’s request needs 9,500. Which part should almost always be dropped first?",
 ['The system instructions',
  "The policy text that was just found for this question",
  'The conversation history',
  'The output schema'],
 2,
 "Losing history makes the answer a little worse. Losing any other part breaks it: without the instructions the behaviour changes, without the evidence the model guesses, and without the output format the program that reads the answer fails."],

['I404','S09',3,'mcq',
 "A policy is withdrawn at 10 a.m. The help assistant’s index is rebuilt every night. What is the honest description of the hours in between?",
 ['The system is briefly out of date, which is normal',
  "It will quote, and cite, a policy that no longer exists",
  "The search will notice that the policy is gone and rank it lower",
  'Nothing happens until someone asks about that document'],
 1,
 "The pieces are still in the index with their source details. So the assistant can find and cite a withdrawn policy, and the citation looks real. That gap is a choice, so make it on purpose."],

['I405','S17',2,'multi',
 'Which of these belong in a tool contract (the rules for a tool) before any model may call the tool?',
 ['Limited choices for parameters (the inputs), not free text',
  'Permissions enforced on the server (the machine behind the tool)',
  'A clear statement of side effects',
  'A truthful description, because the model reads it',
  'An instruction in the system prompt asking the model to be careful'],
 [0,1,2,3],
 "All but one are part of the contract, and they hold whatever the model does. An instruction to be careful is only a request, and Chapter 2 showed that requests bend under pressure."],

['I406','S17',2,'mcq',
 'Your agent solves 17 of 20 tasks. The fixed workflow it replaced also solves 17 of 20. The workflow costs a third as much and has half the delay. What do you ship?',
 ["The agent: models get better every few months, and it will improve with them for free",
  "The workflow: the extra freedom bought nothing you can measure",
  'The agent, because it handles cases the workflow cannot',
  'Neither, because the sample is too small to decide'],
 1,
 "An agent must earn its extra risk, cost and delay on a measure you care about. The same quality at three times the price is a clear result. “It will get better” is a guess about a future model."],

['I407','S22',3,'mcq',
 'A protocol (a shared set of rules) standardises how your assistant finds and calls a <code>delete_record</code> tool. What has that made safer?',
 ['The tool, because the protocol defines how errors work',
  "The call, because its inputs are now checked against a schema",
  "Nothing about whether the call should be allowed",
  'The audit trail, because the protocol records calls'],
 2,
 'A standard carries the call. It does not decide who may make it. Schema checks and error handling are real benefits. But neither asks if this requester may delete this record. You must build that part yourself. It is never the model\'s job.'],

['I408','S20',1,'multi',
 'You pull plain text out of a real PDF. Which of these are often lost?',
 ['The structure of a table',
  'Meaning carried by position, such as a heading above a column',
  'Anything that was inside an image',
  'The words in the body paragraphs'],
 [0,1,2],
 'Body text usually survives. The other three get flattened or dropped completely. So a question about a table cannot be graded against a text extraction. The right answer must come from something that can truly read a table.'],

['I409','S11',3,'mcq',
 "The help assistant’s answers score 0.88. But the search behind it finds only 0.41 of the right pages. What is the most likely reason?",
 ['The evaluation set (the answer-key questions) is too easy',
  "The model answers from its own knowledge, not from the policy",
  "The two scores measure different things, so nothing at all can be said by comparing them",
  'Groundedness and recall cannot be compared, so nothing follows'],
 1,
 "A fluent model hides missing evidence. This is the most dangerous state for a system like this: the demo looks great while the system is guessing. Only separate scores for search and for answers show it."],

['I410','S10',2,'multi',
 'An answer was wrong on Tuesday, but the code has not changed. Which trace (the step-by-step record of one request) fields help you find out why?',
 ['The prompt version in use for that request',
  'The ids of the chunks that were retrieved',
  'The model and model version that served it',
  'The total latency for the request'],
 [0,1,2],
 'Prompt version, retrieved chunk ids and model version can change without a deploy. People leave all three out of a trace. Latency tells you about speed, not correctness. It is useful, but not for this question.'],

['I411','S21',3,'judge',
 "A colleague says prompt injection is not a worry, because the help assistant reads only documents written by Sahaj’s own staff. Answer them.",
 null,
 'Retrieved content is untrusted input, whoever wrote it. Anyone with write access can edit an internal document. A supplier can upload one. One can quote an outside source word for word. In each case the model cannot tell an instruction from data. The control is the instruction boundary your system enforces when it builds the context. It is not where the file came from.',
 'Move the argument from who owns the text to where the boundary is. "Our own documents" says who you can blame. It does not say if the text can carry instructions.'],

['I412','S28',1,'mcq',
 'Which of these is an acceptance criterion (a test that says "done") an engineer can really build against?',
 ['The assistant always returns the right document',
  'The assistant returns the right document in almost all cases',
  'On the approved 200-case set, Recall@5 ≥ 0.90 and no-answer precision ≥ 0.98',
  'The assistant does at least as well as the current manual process'],
 2,
 "Only this one names a measure, a test set and a number. “Always” promises something no model can deliver. “Almost all” cannot be tested. Matching the manual process is a real goal, but no measurement is attached to it yet."],

['I413','S30',2,'multi',
 'Your provider announces a price rise with ninety days\' notice. Which of these make switching manageable?',
 ['An evaluation set you can run again on a new provider',
  'A provider scorecard that already counted the cost of leaving',
  'Prompts and configuration kept under version control (a saved history of changes)',
  'The team strongly prefers the current provider'],
 [0,1,2],
 "A test set, a scorecard and versioned prompts are your exit plan, whether or not anyone called them that. A test set turns “can we switch?” from a debate into a week of work."],

['I414','S30',1,'mcq',
 'What makes a capstone (your final project) convincing in a design review?',
 ["A smooth demo that shows the product working from start to finish",
  'A framework choice that matches what the team already uses',
  "Failures you found, with numbers before and after",
  'Coverage of every topic in the book'],
 2,
 "Anyone can show the case that works. You show you understand a system by knowing where it breaks, proving that you fixed part of it, and saying plainly what is left."]

];
