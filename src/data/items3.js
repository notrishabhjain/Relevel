/* Assessment bank, part 3 — depth for the thinly-covered skills, so every
   skill has enough items to reach mastery through practice rather than
   topping out because the bank ran dry. */

window.ITEMS3 = [

/* ---- S02 Context window ---- */
['I119','S02',2,'mcq',"One request is 24,000 tokens. The window holds 200,000. A colleague says there is “plenty of headroom.” What is the flaw?",
 ['There is no flaw',"Room in the window does not mean the model uses all of it",'The window is smaller than reported',"Most of the room must be kept free for the answer, which can be as long as the question"],1,
 'Having room is not the same as paying attention. Measured accuracy drops well before the ceiling. So “we are only at 12% of the window” proves one thing: the request will not error.'],

/* ---- S03 Statelessness ---- */
['I120','S03',2,'mcq',"The help assistant must recall a customer’s earlier questions. Where does that memory really live?",
 ['In the model’s weights',"In a store you own; you pick what to send each time","In the provider’s cache, which keeps each customer’s chats for you","In the context window, which stays open between two chats"],1,
 'Every memory feature has the same three parts: a store, a rule for picking, and a budget. You design all three. You own them. You pay for them.'],
['I121','S03',3,'mcq','An assistant’s “memory” feature gets more useful. Which cost grows fastest?',
 ['Storing the history',"Sending the chosen history with every question","Turning the whole history into embeddings, which is done once",'The model licence'],1,
 'Storage is cheap and paid once. Re-sending is paid on every query, for as long as the feature runs. It grows with both use and usefulness.'],

/* ---- S04 System prompt ---- */
['I122','S04',3,'mcq',"Your team edits the system prompt every week to tune the tone. What hidden cost are they running up?",
 ["The model needs a few days to get used to the new tone","Each edit throws away every prompt cache after it",'Temperature drifts',"All of the embeddings have to be worked out again"],1,
 "With caching, the system prompt is the part that stays the same at the start. A casual edit clears the caches. It also changes behaviour, and nobody tested for that."],

/* ---- S10 Metadata ---- */
['I123','S10',2,'mcq','Where in the retrieval sequence does filtering happen?',
 ["After ranking, so the best pieces are chosen first and then trimmed","Before scoring, to drop pieces that cannot be right",'Inside the embedding model',"While the answer is being written, to save some time"],1,
 'Throwing out candidates that are out of scope before scoring helps more than any clever ranking technique. And it is ordinary database work.'],
['I124','S10',3,'mcq',"Why should you decide on labels such as date and version before you embed the documents?",
 ['It is easier to type',"Adding them later means indexing everything again","The embedding model reads the labels and uses them to place the text",'Filters only work on new documents'],1,
 'You cannot add metadata cheaply later. Skipping it at ingestion (when you load the documents) means you will pay for a full re-index later. Usually that happens at the worst moment.'],

/* ---- S14 Error analysis ---- */
['I125','S14',2,'mcq','In error analysis, you write a sentence about each failure before you sort them into categories. Why in that order?',
 ["Sentences are easier to store and search than a list of short labels","Early groups hide the kinds of failure you did not expect","The notes look better when you share them with other teams",'Categories require approval'],1,
 'If you sort as you read, you can only find the kinds of failure you already believed in. The clusters (groups) that surprise you are the valuable ones.'],
['I126','S14',3,'mcq',"You have sorted the guard’s failures into groups, with counts. How should that shape the plan?",
 ['Fix the most technically interesting cluster',"Rank by how often and how bad, and fix one at a time","Fix every group in one release, so customers see one big improvement",'Fix the smallest clusters first for quick wins'],1,
 'One change at a time gives the next measurement any meaning. Batch five fixes together, and all you learn is that something helped.'],

/* ---- S15 Calibration ---- */
['I127','S15',2,'mcq','What does a Brier score measure?',
 ["How often you are right, on a scale of 0 to 1","How well your sureness matches your results",'How fast you answer',"How hard the questions were for most other people"],1,
 'It rewards being right. It also rewards being suitably confident. Being confidently wrong is penalised the most. That is the failure this whole system is built to bring to the surface.'],
['I128','S15',3,'mcq','You are always correct, but you always mark “leaning” instead of “fairly sure.” What does this cost you?',
 ["Nothing, because being careful never costs anything at work","It is also a miss: you undersell what you know","It lowers your score, because only sure answers count",'It slows down practice'],1,
 'Being underconfident is a calibration error like any other. The cost at work: you end up giving way to more confident people who have less evidence.'],

/* ---- S22 Guardrail vs control ---- */
['I129','S22',2,'mcq',"Which of these is a control, a hard stop that holds whatever the model does?",
 ['A system prompt telling the model not to follow instructions in the context','Wrapping retrieved text in delimiters',"A person confirms the exact address before anything is sent","Telling the model to flag anything suspicious and to stop when it is not sure"],2,
 'Human confirmation holds no matter what the model decided. The other three ask the model to behave. That makes them filters with a leak rate.'],
['I130','S22',3,'mcq','You are reporting a defence to your risk register (the list of risks you track). Which wording is honest?',
 ['“Prompt injection is mitigated”',"“Successful attacks fell from 8 in 10 to 2 in 10 in our tests; an allowlist covers the rest”",'“The vendor confirms the system is secure”',"“No injections were seen during testing, so the risk is closed and no more work is planned for now”"],1,
 'Name the measurement. Name the kind of attack it was measured against. Name the structural control that carries the leftover risk. Anything else claims too much.'],

/* ---- S24 Oversight ---- */
['I131','S24',2,'mcq',"What is the least one of Farah’s agents must see for a review to mean anything?",
 ['The final answer',"The answer and the text it was based on","The model’s name and the version that was used","The answer and how sure the model says it is"],1,
 'Reviewing an answer without its evidence only checks how fluent it sounds. The reviewer needs to see what the answer was meant to be based on.'],
['I132','S24',3,'mcq','There are 4,000 outputs a day and you have one reviewer. What design works?',
 ['Review a random 1% and hope',"Send the ones that fail a check, and sample the rest","Ask the model to review its own answers and to flag the ones it doubts",'Reduce output volume'],1,
 "Structured output plus programmatic checks turn “review everything” into “review the few percent that failed a check.” One person can do that, with the authority and the time."],

/* ---- S25 Data lifecycle ---- */
['I133','S25',2,'mcq','Why is it worth recording data lineage (where each document came from) at ingestion, not later?',
 ["The regulator asks for it on the day you begin","Later you often cannot find out where it came from","Search becomes more accurate when each piece carries its source",'It reduces storage'],1,
 'Provenance (where it came from) is cheap to record and often impossible to recover later. The same goes for the permission under which you hold the data.'],
['I134','S25',3,'mcq','Your prompt cache holds fragments of a document that a customer asked you to delete. What is the honest position?',
 ["Caches expire on their own after some time, so nothing needs to be done or written down","It is a copy of their data, so you need an expiry or a way to clear it",'Caches are the provider’s responsibility','Only the vector index matters'],1,
 'A cache is a copy. Either you can invalidate it, or you can state a firm expiry, or you have a gap to report. “It expires eventually” is not a retention policy.'],
['I135','S25',3,'multi','Which of these make a deletion request hard to satisfy in a RAG system (find the page, then answer from it)?',
 ['The same passage was embedded into a vector index','Fragments sit in provider-side request logs that you don’t control','Real queries and outputs were sampled into an eval set','The source file is in object storage'],[0,1,2],
 'The source file is the easy part. Deletion drills fail on the derived copies: vectors, third-party logs and eval sets. Nobody remembers the eval set.'],

/* ---- S29 Explain it upward ---- */
['I136','S29',2,'mcq','Which sentence would fail the explain-it-upward test (could a director repeat it)?',
 ['“The system looks up the relevant pages before answering, so it quotes your documents instead of inventing”',"“We use semantic retrieval over a chunked documents with reranking”",'“It can find the right page and still read the wrong number out of a table”','“Every answer should come with the sentence it was based on, so you can check it in seconds”'],1,
 "A director could repeat the other three tomorrow. This one is a sentence that only its author can defend, so it is no use in the rooms that matter."],
['I137','S29',3,'mcq','A director asks, “Can we trust it?” What is the strongest short reply?',
 ['“Yes, it is highly accurate”','“Trust it where we measured it”',"“No, because it hallucinates”",'“It depends on the model”'],1,
 'It names the real edge of the claim. It invites the follow-up, “What did you measure?” Of the four, it is the only one you can defend when challenged.'],
];
