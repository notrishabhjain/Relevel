/* Three questions to ask your team, for every chapter (Dec 2026).

   From the outside audit: AI PM Academy ended every lesson with "3 questions
   to ask your engineers", a habit worth keeping. These are the questions a
   learner takes from the chapter into their own team on Monday. They attach
   to each chapter as c.ask, so the app, the worksheet and the book all read
   the same three. Hinglish in src/data/hing-rw-zz-dec26-ask.js. */
window.ASK = {
 "ch0": [
  "Which part of this course do you most want to use at work this month?",
  "Who could look at your work each week and tell you honestly what is weak?",
  "How many hours a week can you really give, and on which days?"
 ],
 "a1": [
  "Which of the seven parts of the AI PM job does our team need most from me?",
  "What would count as proof that I have got better at it in three months?",
  "Which real problem here would be worth carrying through the whole course?"
 ],
 "a1g": [
  "Where should my course work live so the team can see it and comment?",
  "Do we have rules about what may go into a public repository?",
  "Who can review a pull request from me, even a small one?"
 ],
 "a2": [
  "Which product of ours won because it was simpler, not because it did more?",
  "Which feature did we ship that almost nobody uses, and why?",
  "What do users do just before they give up on our product?"
 ],
 "a3": [
  "When did we last watch a real user do this task, start to finish?",
  "Which problem do users complain about but still put up with?",
  "Can I join two support calls or interviews this month?"
 ],
 "a4s": [
  "Which numbers do we track in a spreadsheet that I should learn to read?",
  "Where do these numbers come from, and who keeps them up to date?",
  "Which formula in our sheets breaks most often?"
 ],
 "a4": [
  "How many people really have this problem, and how did we count them?",
  "Which competitor do customers name when they leave us?",
  "What would they use if our product did not exist?"
 ],
 "a5": [
  "What are we choosing not to do this quarter, and is it written down?",
  "Which project would we stop if a new urgent one arrived tomorrow?",
  "How do we decide between two ideas with the same score?"
 ],
 "a6": [
  "Which key result could we hit while the objective still fails?",
  "Who has to agree before this roadmap changes?",
  "Which stakeholder have we not talked to yet who could block this?"
 ],
 "a7": [
  "What is the smallest slice that works from start to end for one real user?",
  "What will the user see and do when the AI gets it wrong?",
  "Which acceptance criterion can we actually test with a number?"
 ],
 "a8": [
  "Which model do we use today, and why that one?",
  "Where in our product would a made-up answer do the most harm?",
  "What does one typical request cost us in tokens?"
 ],
 "ch05": [
  "How many tokens does a typical request of ours use, in and out?",
  "What temperature do we run at, and who chose it?",
  "Do Hindi or Hinglish inputs cost us more tokens than English?"
 ],
 "chpy": [
  "Where is the code that calls the model, and can I read it with you?",
  "Which settings in that code would a product person need to know?",
  "How do I run it safely on my own laptop?"
 ],
 "ch1": [
  "Which model and version answer our requests today?",
  "Where is the API key kept, and who can see it?",
  "What happens to a user when the API call fails or times out?"
 ],
 "ch15b": [
  "How do we send earlier messages back to the model each turn?",
  "What do we drop when a conversation gets too long?",
  "How does cost grow as a chat goes on?"
 ],
 "ch2": [
  "Where is our system prompt kept, and who may change it?",
  "Which temperature and top-p do we use, and was it tested?",
  "How do we measure how often the model makes things up?"
 ],
 "ch21": [
  "Which prompt technique are we using, and what did it fix?",
  "Do we have examples in the prompt, and are they real cases?",
  "How do we know a prompt change made things better, not just different?"
 ],
 "ch22": [
  "How many test cases do we run before changing a prompt?",
  "Where did those test cases come from: real users or our own guesses?",
  "Who decides what counts as a pass?"
 ],
 "ch23": [
  "Which of the five task types is our feature really doing?",
  "Could part of it be done without a model at all?",
  "How do we check each task type in a different way?"
 ],
 "ch24": [
  "What are our categories, and who agreed on them?",
  "What happens to an input that fits no category?",
  "Which two categories get mixed up most often?"
 ],
 "ch25": [
  "What must every summary keep, whatever the length?",
  "How do we check a summary did not add anything new?",
  "Who reads the summaries, and what do they decide from them?"
 ],
 "ch3": [
  "How are our documents cut into chunks, and why that size?",
  "Can a rule and its exception end up in different chunks?",
  "How do we re-chunk when a document changes?"
 ],
 "ch4": [
  "Do we use keyword search anywhere today, and where does it fail?",
  "How do we handle spelling variants and Hinglish words?",
  "Which searches return nothing, and do we log them?"
 ],
 "ch5": [
  "Which embedding model do we use, and does it handle Indian languages?",
  "What happens to our stored vectors if we change that model?",
  "Which questions does meaning-based search get wrong?"
 ],
 "ch6": [
  "How do we measure whether search found the right document?",
  "How many questions with known answers do we test on?",
  "What recall do we need before an answer is shown?"
 ],
 "ch7": [
  "Does every answer show which document it came from?",
  "What does the system say when no document has the answer?",
  "Do we check the retrieval and the answer separately?"
 ],
 "ch75": [
  "Which kinds of question can our RAG system not answer yet?",
  "Have users asked any of those already?",
  "Which gap should we fix first, and why?"
 ],
 "ch8": [
  "What do we do when the model returns JSON that does not match the schema?",
  "Do we use the provider’s structured output mode?",
  "How often do we retry, and what does that cost?"
 ],
 "ch85": [
  "Which fields force the model to guess when the input is unclear?",
  "Can each field say “not found”?",
  "Which field, if wrong, would hurt a user most?"
 ],
 "ch9": [
  "Which tools can the model call, and what can each one change?",
  "Which actions need a person to confirm first?",
  "How do we stop it calling the same tool again and again?"
 ],
 "ch10": [
  "What goes into the context window, in what order?",
  "Where does the important part sit in a long input?",
  "Have we tested accuracy as the context gets longer?"
 ],
 "ch11": [
  "Which of our tasks gets better with a reasoning model?",
  "How much more does it cost and how much longer does it take?",
  "Can we send only the hard cases to it?"
 ],
 "ch115": [
  "How long does a user wait for the first word today?",
  "Do we stream answers, and if not, why not?",
  "What does the screen show while the user waits?"
 ],
 "ch12": [
  "Do we combine keyword and meaning search?",
  "Do we rerank results, and did it help on our own test set?",
  "How do we filter by date, department or permission?"
 ],
 "ch13": [
  "Can text inside a document change what our system does?",
  "What is the worst action an injected instruction could cause?",
  "Have we tested with poisoned documents?"
 ],
 "ch14": [
  "Which checks are code checks, and which use an LLM judge?",
  "How often does the judge agree with a person?",
  "Who looks at the cases the judge fails?"
 ],
 "ch145": [
  "When did someone last read 50 failures by hand?",
  "What are our top three kinds of failure?",
  "Which failure kind are we not measuring yet?"
 ],
 "ch15": [
  "What does one successful answer cost us, all in?",
  "Which of the four multipliers is biggest for us?",
  "Could caching or a smaller model cut the bill without hurting quality?"
 ],
 "ch16": [
  "Which document types do we extract from, and which fail most?",
  "How do we handle a scan that is blurry or handwritten?",
  "Who checks the fields before they are used?"
 ],
 "ch165": [
  "What personal data do we send to the model provider?",
  "Where is it stored, and for how long?",
  "Can we remove or mask it before it is sent?"
 ],
 "ch17": [
  "Which risk tier does this use fall into, and who decided?",
  "Do we have a system card, and when was it last updated?",
  "In which countries will people use this, and which laws apply there?"
 ],
 "ch18": [
  "What will we do on the day our model is retired?",
  "Where is the kill switch, and who can press it?",
  "If a coding agent builds this, is the spec precise enough to test against?"
 ],
 "ch185": [
  "What would it cost over three years to build this ourselves?",
  "What happens to our data if the vendor shuts down?",
  "Can we switch vendors without rewriting everything?"
 ],
 "ch19": [
  "Is our problem missing facts, or wrong habits?",
  "Did we try better prompts and RAG before fine-tuning?",
  "Who will keep a fine-tuned model up to date?"
 ],
 "ch20": [
  "What does the user see when the system is not sure?",
  "Have we tested questions that contain a wrong claim?",
  "How easy is it for a user to correct a wrong answer?"
 ],
 "ch205": [
  "What number will tell us the pilot worked, and what is the threshold?",
  "Which counter-metric would show a fake win?",
  "Are we in a prototype, a pilot or production, and does everyone agree?"
 ],
 "ch8f": [
  "Where is our code, and how do I run the tests?",
  "Which HTTP errors does our model API return most?",
  "What must pass before a change is merged?"
 ],
 "ch9m": [
  "Which models did we compare, on which of our own cases?",
  "What would make us switch models next quarter?",
  "How do we know a new version of the same model is not worse?"
 ],
 "ch10c": [
  "Who decides what the model sees for each request?",
  "What do we leave out to save tokens, and has it hurt answers?",
  "How do we keep stable parts first so caching works?"
 ],
 "ch11r": [
  "Can a user ever see a document they are not allowed to?",
  "How fast does a changed document reach the index?",
  "Who owns ingestion when a source system changes?"
 ],
 "ch12t": [
  "Does each tool have a written contract for inputs and outputs?",
  "Could this be a fixed workflow instead of an agent?",
  "Where are permissions checked: in the prompt or on the server?"
 ],
 "ch13a": [
  "When does the agent stop, and who chose that rule?",
  "Which of its steps can change something that cannot be undone?",
  "Who reviews those steps, and how often do they say no?"
 ],
 "ch14p": [
  "Which MCP version do our servers and clients speak?",
  "Which MCP servers and skills are we allowed to install, and who approved them?",
  "Would we notice if a tool’s description changed?"
 ],
 "ch15mm": [
  "Which inputs are not text: scans, images or voice?",
  "How do we check what was read from an image or heard from audio?",
  "For voice, how long is the pause before the reply starts?"
 ],
 "ch16e": [
  "Which questions in our test set are must-pass?",
  "Can one question get worse while the average goes up, and would we notice?",
  "Who can override a failed release check, and is it written down?"
 ],
 "ch17o": [
  "Can we trace one request end to end, with its cost?",
  "What alert tells us quality has dropped?",
  "How fast can we roll back a prompt or model change?"
 ],
 "ch18s": [
  "Which tools can the agent use, and what is the worst one could do?",
  "Do we keep an approved, version-pinned list of plug-ins and servers?",
  "Who gets called first when an incident starts?"
 ],
 "ch19pm": [
  "What accuracy is good enough to launch, and why that number?",
  "What does the user do when the answer is wrong?",
  "Which promise in our spec are we not able to test?"
 ],
 "ch20d": [
  "What happens if our main model provider goes down for an hour?",
  "Where are we locked in to one vendor?",
  "Who owns this system after launch, day to day?"
 ],
 "ch21cap": [
  "Which failure in my system would a user hit first?",
  "Can you try to break it before I present it?",
  "What evidence would convince you to ship it?"
 ],
 "b1": [
  "What does one active user cost us each month?",
  "Does our price still work if usage doubles?",
  "Which customers lose us money today?"
 ],
 "b2": [
  "Where do new users drop off in the first week?",
  "What do users see in their first five minutes?",
  "Which channel brings users who stay?"
 ],
 "b3": [
  "What is our North Star metric, and which inputs move it?",
  "For the metric we hope will rise, what is the counter-metric?",
  "Do we track whether users accept, edit or reject AI answers?"
 ],
 "b4": [
  "Where does each tool in our stack store our data and secrets?",
  "Which Agent Skills or plug-ins do we use, and who reviews them?",
  "How would we notice if a vendor changed its API?"
 ],
 "b5": [
  "What runs around the model: checks, retries, logs and limits?",
  "Which steps are fixed, and which does the agent decide?",
  "What must pass before a harness change ships?"
 ],
 "b6": [
  "Which real users are trying this now, and how do we hear from them?",
  "Does every failure a user finds become a test case?",
  "Who reads the support tickets about the AI each week?"
 ],
 "b7": [
  "Which of my projects would you trust in production, and why?",
  "What is the weakest part of my portfolio?",
  "Who could I talk to about an AI PM role here or elsewhere?"
 ],
 "c1": [
  "Which phase is this project in, and what gate comes next?",
  "Who owns the model’s behaviour at 2 a.m.?",
  "What would make us stop this project?"
 ],
 "c2": [
  "What must the spike prove, and by when?",
  "What score means continue, and what score means stop?",
  "Who agreed to the kill criteria before we started?"
 ],
 "c3": [
  "Which existing system will this change, and who owns it?",
  "What is the plan if we have to turn the AI off for a week?",
  "Who handles Day-2 issues once the project team leaves?"
 ],
 "c4": [
  "Could a rule or a simple model do this job instead?",
  "Do we have labelled past examples, and how many?",
  "Must every decision be explained line by line?"
 ],
 "c5": [
  "Does the contract say how quality will be measured?",
  "What does the SLA promise when the model is wrong, not just down?",
  "Can we get our data and prompts back if we leave?"
 ],
 "c6": [
  "Which decisions does a person review, and how many a day?",
  "How would we know reviewers have started approving without reading?",
  "Who reports an incident, and to whom, within 6 hours?"
 ],
 "c7": [
  "Which rules apply to this service: data, language, accessibility?",
  "How will citizens appeal a decision the AI helped make?",
  "Who signs off before the service goes live?"
 ],
 "c8": [
  "Which part of my delivery plan would fail first?",
  "Is the budget realistic for the gates and the pilot?",
  "Who in a real department would need to approve this plan?"
 ]
};
Object.keys(window).filter(k => /^PART\d+$/.test(k)).forEach(k => (window[k] || []).forEach(c => {
  if (c && c.id && window.ASK[c.id] && !c.ask) c.ask = window.ASK[c.id];
}));
