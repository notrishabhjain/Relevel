/* Assessment bank, part 1 — Model Mechanics, Retrieval, Evaluation.
   [id, skill, difficulty 1-3, type, stem, options, answer, why]
   type: mcq   → answer = correct index
         multi → answer = array of correct indices
         num   → options = [unit, hint], answer = [value, tolerance%]
         order → answer = array of option indices in correct order
         judge → options = null, answer = model answer (self-scored on a rubric) */

window.ITEMS1 = [

/* ================= S01 Token & cost arithmetic ================= */
['I001','S01',1,'mcq',"A 300-word English answer is about how many tokens? (A token is a small piece of a word.)",
 ['About 150','About 225','About 400','Exactly 300'],2,
 'Use this rule: 1 token is about ¾ of an English word. So multiply the words by 1.33. That makes 300 words about 400 tokens. Watch the trap answer, 225. You get it when you divide instead of multiply.'],
['I002','S01',2,'num',"A question to the help assistant sends 1,800 input tokens and gets 240 output tokens. Input costs ₹0.20 per million tokens. Output costs ₹0.60 per million. These prices are made up. Look up today’s price before you use a number at work. What does one question cost, in paise (1 rupee = 100 paise)?",
 ['paise','(1800/1e6)×0.20 + (240/1e6)×0.60, converted to paise'],[0.0504,15],
 "Work out the input part and the output part separately. Then add them: (1800/1,000,000 × 0.20) + (240/1,000,000 × 0.60) = 0.00036 + 0.000144 = ₹0.000504. That is about 0.05 paise. The cost of one question looks tiny. Multiply it by the number of questions, and by retries, steps, k and thinking, and it grows."],
['I003','S01',3,'multi',"Someone at Sahaj says each chat reply costs ₹0.30. They worked it out as input tokens × rate + output tokens × rate. Which of these would push the real bill above ₹0.30?",
 ['Raising k from 3 to 8','A 12% schema-validation retry rate','A 4-step agent loop','Reasoning enabled by default','Prompt caching with a stable prefix'],[0,1,2,3],
 'Four things multiply the simple sum: k (how many chunks you fetch), retries, agent steps and reasoning tokens. They stack on top of each other. Caching is the odd one out, because it brings the cost down.'],
['I004','S01',2,'mcq',"You are designing the help assistant. Which token count can you control most directly?",
 ['completion_tokens','prompt_tokens','The model’s parameter count',"The context window, which you can enlarge by asking the provider"],1,
 "You decide what goes into the request (all the text sent in one request): the history, the retrieved chunks and the instructions. So the prompt side is yours to design. You can only nudge the output length. The window size and parameter count come with the model."],
['I005','S01',3,'mcq',"Sahaj’s help assistant costs ₹3.10 per question. Each question it answers saves a support ticket worth ₹2.00. Traffic grows 20% a month. What is the right conclusion?",
 ["Ship it, because growth will spread the cost over more questions","Each question loses money, so growth makes it worse",'Optimise prompts and re-measure before deciding','Move to a cheaper model and ship'],1,
 'If each query loses money, more queries mean a bigger loss. The loss grows in a straight line with volume. You may try to optimise. But from these numbers, growth is a liability (a burden) until the cost drops below the value.'],

/* ================= S02 Context window ================= */
['I006','S02',1,'mcq',"What is the best description of the context window?",
 ["The model’s memory of everything you have said to it so far",'The maximum size of one request plus its response','How much training data the model saw',"The number of documents you can store with the provider"],1,
 "It is the size limit for one request. Everything that goes in and everything that comes out must fit. It is not memory, and it has nothing to do with storage."],
['I007','S02',3,'mcq','A vendor says a two-million-token context makes your retrieval layer (the part that finds the right pages) unnecessary. What is the strongest single reply?',
 ['Large contexts are slower',"Accuracy drops as the text gets longer, and you pay for all of it on every question","Two million tokens will not fit our documents, which grow every month as new policies arrive","Retrieval is always more accurate than a long context, whatever the question or the document"],1,
 "There are two separate objections. First, accuracy is measured to drop as context grows. People call this context rot. Second, you pay for the full request on every single question. Saying retrieval always wins claims too much: for some questions that span many sections, putting everything in does better."],
['I008','S02',2,'order','Where in a long context does a model find a fact most reliably? Put these in order, most reliable first.',
 ['At 5% depth (near the start)','At 95% depth (near the end)','At 50% depth (the middle)'],[0,1,2],
 'Facts at the edges are found far more reliably than facts in the middle. The start and the end stay clear, and the middle sags. This is called the “lost in the middle” pattern. It gets worse as the total length grows.'],
['I009','S02',3,'judge',"Your feature’s request is 24,000 tokens. It holds 1,200 for the system prompt, 3,400 for tool schemas, 14,000 for retrieved chunks, 4,800 for conversation history and 600 for the answer. Costs are too high. What do you cut first, and what breaks?",null,
 "Retrieved chunks are the biggest line, and the easiest to squeeze. Cut k. Or add reranking, so a smaller k carries better chunks (Ch 12 shows how to cut volume and raise precision). What breaks is recall on questions that span several sections. So measure again against your answer key after the cut. Cutting history comes next, but it breaks follow-up questions. Cutting tool schemas removes a capability. A strong answer names the cut, the metric it puts at risk, and the new measurement."],

/* ================= S03 Statelessness ================= */
['I010','S03',1,'mcq','Between two separate API requests, what does the model remember about you?',
 ['Your conversation history','Nothing','A summary of prior turns','Your preferences only'],1,
 "Nothing. The model keeps nothing: it starts fresh every time. When a chat seems to remember you, the application sends the history again."],
['I011','S03',2,'mcq','Why does the 50th message in a chat cost far more than the 2nd?',
 ["Late questions are usually harder than early ones","Each message re-sends the earlier ones, unless the app trims them","The provider charges more once a chat has gone on for some time",'Rate limits raise the price'],1,
 'Message 50 has to pay to re-read messages 1 to 49. So the cost follows the length of the whole conversation so far. It does not follow the number of messages.'],
['I012','S03',3,'multi','A vendor says, “Our assistant remembers each user’s full history.” Which questions really test that claim?',
 ['Where is that history stored, and who controls it?','What does re-sending it cost per query at scale?',"How is it chosen for the request when it is bigger than the budget?",'How many parameters does the model have?'],[0,1,2],
 'Memory is three things: a store, a rule for picking what to send, and a context budget. These give three real questions, about privacy, cost and architecture (how it is built). The parameter count has nothing to do with it.'],

/* ================= S04 System prompt ================= */
['I013','S04',1,'mcq','A vendor says, “We customized the AI for your organization.” What does that most often mean in practice?',
 ["The model was retrained on your own documents and chats",'A system prompt was written','A new model was built','Your documents were embedded in the weights'],1,
 "Most of the time they wrote a good system prompt for the model. No weights changed."],
['I014','S04',2,'mcq',"How should Sahaj manage the help assistant’s system prompt? Which of these is it most like?",
 ["A line of screen text, which any designer can improve when they see a need","A policy document, with versions, tests and an owner","A setting in the code, which nobody touches after the first release",'A code comment'],1,
 'The system prompt is the product’s behaviour. So it needs an owner, a version and a test. Changing it also invalidates the prompt caches downstream (they must be filled again).'],
['I015','S04',3,'mcq','For which of these is temperature 0 (the model plays safe) the right default?',
 ["Writing five different slogans for a new campaign","Answering whether a customer owes a late fee",'Brainstorming feature names',"Writing ten different versions of a festival message"],1,
 'Compliance questions and fact lookups need the same answer every time. Variety only helps when variety is the product.'],
['I016','S04',3,'judge',"You wrote one rule in the prompt. It stopped the model from making up a policy that Sahaj does not have. A colleague says the problem is “solved.” Give two independent reasons it is not.",null,
 'One: it bends under pressure. A little pushing from the user brought the invention back. Two: it cannot make the model know anything. It only changes the tone around not knowing. So it cannot fix missing evidence. The real fix is verified source text and a way for the model to refuse. A strong answer also says a guardrail depends on the model, so it is not a true control.'],

/* ================= S05 Hallucination ================= */
['I017','S05',1,'mcq',"What is the best way to understand hallucination?",
 ["A rare bug that will go away as the models get bigger and better","Normal behaviour for a model at the edge of what it knows",'A sign of corrupted training data',"A failure of the search step, which goes away once the right page is found"],1,
 'It is not a glitch. A model that continues text picks the most plausible next words. At the edge of what it knows, “plausible” becomes a neat, well-formatted invention.'],
['I018','S05',3,'mcq',"You ask for a customer’s refund amount, strictly as a number. The message has no amount in it. The model returns 42000. What caused this?",
 ["The model was too small to read the whole message with care",'A retrieval failure',"The form left no way to say “not present”","The temperature was set too high for a number"],2,
 'Your design forced the model to invent something. A nullable field (it may be empty) or a status value like insufficient_evidence removes that pressure. So schema design (the form with fixed boxes) also controls hallucination.'],
['I019','S05',2,'mcq','“The AI sounded confident.” What is that evidence of?',
 ['Correctness','Good retrieval','Nothing at all','A well-written system prompt'],2,
 'Fluent writing costs the model nothing. Confident, neat, well-formatted output is the only way it speaks. It looks the same whether the content is true or not.'],
['I020','S05',3,'multi','Which of these cut down invented content by removing its cause, not by just asking the model nicely?',
 ['Supplying verified source text and telling the model to answer only from that context','Adding a nullable field and an explicit refusal branch','Adding “never invent details” to the system prompt','Requiring a word-for-word supporting quote that can be checked against the source'],[0,1,3],
 'Giving evidence, giving a way to refuse, and asking for citations you can check all change how the task is built. A “never invent” instruction is only a request. It helps a little. It only discourages.'],

/* ================= S06 Chunking ================= */
['I021','S06',1,'mcq',"Why can’t you put all of Sahaj’s policy documents into every request? Pick the option that gives both reasons.",
 ["It would be slow, and customers in a live chat dislike waiting for long answers","The window is limited, and you pay for every token each time","The model cannot read more than ten pages, even with a large window",'Embeddings would be inaccurate'],1,
 'It comes down to space and money. Even the part that fits gives worse answers when most of it is irrelevant.'],
['I022','S06',2,'mcq',"One piece of Sahaj’s policy begins, “The aforesaid amount shall be disbursed within 60 days of approval.” What is the specific problem?",
 ['It is too short',"It makes no sense without the earlier text, which is now in another piece",'It contains a date',"It uses legal language, which search by meaning cannot read, so it will never be found by any customer"],1,
 'The chunk leans on text that now sits in a different chunk. It is hard to retrieve (find). It is hard to use even if you do retrieve it.'],
['I023','S06',3,'mcq','A chunk boundary falls between a rule and its exception. What is the most dangerous result?',
 ["Search becomes slower, because the rule now sits in two places at once","The system states the rule without the exception, and sounds sure",'The chunk will be too large',"The embeddings of both pieces become less accurate than before"],1,
 'In compliance and legal work, a confident half-answer is often worse than no answer. It leads someone to a wrong action. A missing answer makes them ask for help.'],
['I024','S06',3,'judge',"Your documents are service contracts with numbered clauses, exceptions and attached extra pages. Describe your chunking rule and what it gives up.",null,
 'Cut on clause boundaries, so each piece holds a complete rule with its exceptions attached. This is structure-aware chunking: it follows the document’s own layout. Semantic chunking is a separate meaning-based strategy. The pieces will be uneven in size. That is fine, because meaning does not come in equal sizes. What you give up: definitions that point across clauses (“as defined in clause 2”) still become orphans. So add a situating sentence (contextual retrieval). Very long clauses may be too big for one retrieval unit. Split them with overlap. A strong answer names the failure that remains, not just the rule.'],

/* ================= S07 Keyword vs semantic ================= */
['I025','S07',1,'mcq',"What is keyword search blind to?",
 ['Spelling','Meaning','Document length','Recency'],1,
 "It matches shared letters, not shared sense. To keyword search, “refund” and “disbursement of approved amounts” have nothing in common."],
['I026','S07',3,'mcq',"Which customer question does keyword search handle better than search by meaning?",
 ['“When do I get my money back?”','“Clause 4.2(b)”','“Can my manager approve more than the limit?”','A question asked in a second language'],1,
 'Exact strings are where keyword search never slips and embeddings often do. Examples are codes, section numbers, acronyms and policy IDs. That is the half of hybrid search that never goes away.'],
['I027','S07',2,'mcq','Why does keyword search fail worst for the users who most need self-service answers?',
 ["They type more slowly, so the search times out before they have finished","Their words differ most from the document’s words","Their questions are longer, and long questions match less",'They use mobile devices'],1,
 'The less you know the document’s words, the harder its answers are to find. Newcomers and customers know them least, by definition.'],
['I028','S07',3,'multi',"You are designing search for Sahaj’s customer help and for its legal team. Which statements are sound?",
 ['The help centre uses plain language and many synonyms, which favours semantic retrieval','The legal tool gets more exact-string queries, like citations and section numbers, which favours a strong keyword side','Both should run hybrid, but the fusion weighting need not be the same','One configuration should serve both, for consistency'],[0,1,2],
 'The mix of queries decides the design. Force one setup onto two different kinds of queries, and it ends up good for neither.'],

/* ================= S08 Embeddings ================= */
['I029','S08',1,'mcq',"What is an embedding?",
 ["A smaller copy of the text that takes up less room on the disk","A list of numbers that places a text by its meaning","A short summary of the text that the model writes and stores for later use",'An index of keywords'],1,
 "It is a list of roughly a thousand numbers. Texts with similar meanings get numbers that sit close together, so a search can look nearby."],
['I030','S08',2,'mcq','You forget to set input_type to “query” for questions. You send everything as “passage”. What happens?',
 ['An error is returned',"Nothing, because the setting only changes how the logs look",'Retrieval quality drops, with no warning','Embeddings come back at the wrong dimension'],2,
 "There is no error. The results are only worse. The model maps questions and passages in matching but different ways, so skipping the setting is a silent slip."],
['I031','S08',3,'mcq','A vendor slide says, “1024-dimensional state-of-the-art embeddings.” What is the only useful response?',
 ['Ask for 2048 dimensions','“Measured how, on whose questions, in which languages?”',"“Which GPU do they run on, and how many do you have?”","Accept it, because more dimensions always mean that the search finds better answers"],1,
 'The number of dimensions is a spec, not proof. The claim that needs numbers is how well retrieval works on your documents, in your users’ own words.'],
['I032','S08',3,'mcq','Two text pairs have cosine similarities (how close two embeddings are) of 0.78 and 0.19. Which statement is safe to make from these two numbers alone?',
 ["The first pair mean the same thing and the second pair do not, since 0.78 is high and 0.19 is low","You cannot tell from the scores alone; it depends on the model, the documents and the task",'Both pairs are related, because both scores are above zero','The second pair is unrelated, because 0.19 is below 0.5'],1,
 "You cannot read a meaning from cosine values alone. How the scores spread out depends on the model, the documents and the task. Label examples from your own retrieval task. Then set a threshold or a ranking rule from those."],

/* ================= S09 Hybrid / rerank ================= */
['I033','S09',2,'mcq','What does reciprocal rank fusion do, in plain words?',
 ["Averages the similarity scores of both methods, then sorts the pieces by that average score","Adds up one-over-rank from both lists, so a good place on either earns points",'Takes the top result from the better method','Trains a model to combine the two'],1,
 'Rank 1 adds a lot. Rank 40 adds almost nothing. A result that does fairly well on both lists beats one that wins only one. There is no learning. It is one line of arithmetic, and it is hard to beat.'],
['I034','S09',3,'mcq',"Why do you use a reranker only on a shortlist, and not on all the documents?",
 ["It gets less accurate as the list grows, so the best piece may end up lower than it started","It reads the question with each piece, so its cost grows with the number of pieces","It works only if the pieces have already been sorted from best to worst by some other method",'It can only process 50 items technically'],1,
 'Embeddings are worked out ahead of time and searched instantly. So they do the wide first pass. The reranker is accurate because it reads the question and the chunk together. That is exactly why it cannot run on everything.'],
['I035','S09',3,'mcq','A chunk says “this limit does not apply to them”, and nobody can tell what “this” and “them” mean. Which technique fixes it?',
 ["Reranking: a second model reads the question with each piece and sorts them again",'Hybrid search',"Contextual retrieval: a sentence of context added before embedding",'Raising k'],2,
 'The orphan becomes easy to find, because its address moves to the right neighbourhood. It costs one cheap call per chunk when you index. It costs nothing when a user asks.'],
['I036','S09',3,'mcq',"Which change improves cost and quality at the same time?",
 ["Raising k, because more pieces give the model more to work with","Reranking, because you can then send fewer pieces",'Enabling reasoning',"Making pieces bigger, because fewer of them are needed"],1,
 'Almost every other lever trades one for the other. Here you retrieve wide, rerank narrow, and send fewer but better chunks.'],

/* ================= S10 Metadata / versions ================= */
['I037','S10',2,'mcq',"Sahaj’s index holds last year’s late-fee policy and this year’s. Which technique makes sure the assistant quotes this year’s?",
 ["A better embedding model that understands dates",'Reranking','A metadata filter on version or status',"Bigger pieces, so that both dates end up in one of them"],2,
 'No embedding model can tell that a rule has been repealed (cancelled). Semantic similarity will happily return the old text with a high, confident score. This is ordinary database work, and it beats every clever technique here.'],
['I038','S10',3,'multi','Metadata (labels on a record, like date and owner) filtering can prevent some failures that no retrieval-quality technique can. Which ones?',
 ['Superseded document versions being quoted as current','Content from a department the user is not allowed to see','A question in the user’s own words failing to match','Out-of-date figures being retrieved alongside current ones'],[0,1,3],
 'How recent a record is, what it covers and who may see it are facts about the record, not about its meaning. A mismatch in phrasing is what semantic retrieval is for.'],
['I039','S10',3,'judge',"Before you index Sahaj’s policy documents, what labels do you require on each one, and why?",null,
 "At minimum: document identity and version (so you never quote a replaced rule), effective and expiry dates (for recency), a status such as current, draft or repealed, the owning department or scope (to filter by access and relevance), and the document type (to route different kinds of queries). Each one guards against a failure no embedding can catch. A strong answer also says filtering happens before scoring. And metadata you forgot cannot be added cheaply once the documents is embedded."],

/* ================= S11 Ground truth ================= */
['I040','S11',1,'mcq',"What is an answer key?",
 ["The answers the model gave when it was most confident, saved for later","Questions with checked answers, and where each answer sits",'The raw source documents',"The average score that the system reached in its last three tests"],1,
 "It is written before the test. Without it there is no evaluation, only a feeling. Many teams call it “answer key”."],
['I041','S11',3,'mcq',"Why should a question with no answer in the documents stay in every answer key?",
 ['It makes the score look more realistic',"It shows whether the system makes something up when it should say “not found”",'It tests the embedding model',"It balances the easy and the hard questions, so the final score looks fairer to the people who read it"],1,
 'What the system does at that moment is its safety profile. Only a deliberate test row ever measures it.'],
['I042','S11',3,'mcq',"Your answer key scores 9 out of 9 at k=3 on the first try. What is the most likely explanation?",
 ["The system is excellent, and it is ready for customers to use today","You wrote the questions while reading the pieces, so they share words",'k is too high',"The embedding model suits these documents well, so no more testing is needed"],1,
 'Questions written from the chunks test word overlap, not retrieval. Rewrite several in a real user’s words without looking at the document. Then grade again.'],
['I043','S11',3,'judge',"The help assistant scores 92% on your answer key, but customers are complaining. Give the most likely cause and the fix.",null,
 "The answer key does not look like real traffic. Most likely the team wrote it in the document’s own words. It lacks the vague wording, follow-ups and out-of-scope questions that real users bring. The fix: sample real production queries into the eval set. That is the flywheel turning: traffic, then error analysis, then new eval cases. A strong answer tells offline eval (does it pass the key?) from online eval (are users better off?). It says you need both."],

/* ================= S12 Precision/recall ================= */
['I044','S12',1,'mcq',"Of everything that mattered, how much did the system find? What is this measure?",
 ['Precision','Recall','Accuracy','F1'],1,
 "Recall is about what was missed. Precision is about what was brought back that did not matter."],
['I045','S12',2,'mcq','You raise k (how many chunks you fetch) from 3 to 8. What happens?',
 ['Both precision and recall rise',"It may find more and also bring back more noise, so measure both, and the cost","Precision rises and recall falls, because each extra piece is chosen with more care than the last one",'Nothing changes without re-indexing'],1,
 'More candidates can improve coverage and lower relevance density (the share of useful chunks). Neither is guaranteed. The retrieved text can grow with k. The real cost depends on chunk size, prompt overhead, output tokens, caching, truncation and pricing. So measure it.'],
['I046','S12',3,'mcq','For a customer-facing answer bot, which failure costs more?',
 ["“I could not find this. Please contact our support team, who can help.”","A sure answer about a refund rule that is wrong",'Slightly slow responses','Retrieving four chunks instead of three'],1,
 'A wrong answer is a disaster when customers see it. Inside the company you can live with it. “Cannot find” is the other way round. That difference decides your k. The decision belongs to whoever owns the use case.'],
['I047','S12',3,'judge',"You measure 6/9 hits at k=1, 8/9 at k=3 and 9/9 at k=8, with relevant fractions of 6/9, 11/27 and 14/72. Which k do you ship for a tool that writes first drafts for Farah’s agents, and why?",null,
 "k=3 or k=8, leaning k=8. In a drafting aide, the professional who reviews the draft catches imperfect ones. So some noise is acceptable. A tool that fails to surface the right material gets abandoned. But k=8 buys the last hit at about 2.7× the tokens of k=3. You gain one hit, and precision drops to 19%. So a strong answer picks k=3 as good value, and calls k=8 defensible if latency and budget allow. It says it would look again with a reranker, to get k=3 volume at k=8 recall."],

/* ================= S13 Judge design ================= */
['I048','S13',2,'mcq',"Before you trust a model that marks other answers, what is the one step you cannot skip?",
 ['Using the largest available model',"Measuring how often it agrees with people","Setting its temperature to 0, so it gives the same mark twice",'Averaging three judges'],1,
 'Check a judge against human labels before you use it to measure anything. Unchecked, it is a second opinion from the same kind of system that wrote the answer.'],
['I049','S13',3,'mcq',"You take a correct answer and add careful phrases and headings. No claim changes. The marking model’s score goes up. What is this?",
 ['Correct behaviour, because clearer answers are better','Verbosity bias','Position bias','Self-preference bias'],1,
 'Longer answers score higher, all else equal. This spoils many published evaluation numbers. You can reproduce it yourself in five minutes.'],
['I050','S13',3,'multi','Which judge design choices help resist the known biases?',
 ['Grade one narrow dimension per call, not overall quality','Require the judge to quote the specific unsupported claim','Use pairwise comparison with the order of presentation randomised','Ask for a 1–10 quality score and average many runs'],[0,1,2],
 'Narrow rubrics, forced evidence and randomised pairwise comparison all cut down bias. Averaging a vague overall score gives you a steady number that is steadily wrong.'],
['I051','S13',3,'mcq','Your judge agrees with your human labels on 6 of 10. The disagreements are scattered with no pattern. What should you conclude?',
 ["Use it, because 60% is better than tossing a coin","Do not use it: scattered mistakes cannot be corrected","Use it, as long as you always round the score up a little to be fair",'The humans are wrong'],1,
 'A judge that is always lenient on one kind of failure is usable, as long as you know that. A judge whose errors are random gives you no signal you can correct.'],

/* ================= S14 Error analysis ================= */
['I052','S14',2,'mcq',"Done properly, what is error analysis mostly?",
 ["Writing code that scores every answer on its own","Reading real answers and writing plain notes",'Running benchmark suites',"Changing search settings until the score goes up"],1,
 "It is reading, not coding. It pays off more than anything else in applied AI, mostly because almost nobody does it."],
['I053','S14',3,'mcq',"Why is a list of failures built from your own chats more useful than one more public benchmark?",
 ["Benchmarks are badly made, and their answers are mostly out of date","A benchmark measures someone else’s users and documents",'Benchmarks are expensive','Taxonomies are faster to build'],1,
 'Your own taxonomy tells you what to fix. It gives you categories you can count. A benchmark only tells you something is wrong, and on someone else’s data.'],
['I054','S14',3,'order',"Put the improvement loop in order. Start from what you already have running.",
 ['Production traffic','Error analysis on sampled outputs','New eval cases added to the suite','A targeted fix','Measured improvement'],[0,1,2,3,4],
 "Each turn makes your eval suite a truer picture of reality. It is the one asset in an AI product that gains value over time. Models change every few months. Your answer key and taxonomy stay."],

/* ================= S15 Calibration ================= */
['I055','S15',2,'mcq','Why does this course ask you to guess before you see each result?',
 ["To make you spend longer on each exercise in the chapter","The gap between your guess and the result is the lesson",'To create documentation',"To compare your guesses with those of other people on the course"],1,
 'Most people guess too high, often by a lot. Having that gap on record stops a slick demo from deciding things while you are in the room.'],
['I056','S15',3,'mcq','Across twelve logged predictions, your measured values are always lower than your guesses. What is the right response?',
 ["Stop guessing before you measure, because being wrong each time is discouraging","Lower your next estimates, and treat your sureness as biased",'Choose easier things to predict',"Conclude that the systems you tested are worse than they should be"],1,
 "Once you know how far off your guesses run, you can correct for it. That gives you better judgement in rooms where nobody is measuring anything."],
['I057','S15',3,'judge','You guessed that 8 of 9 questions would find the right chunk at k=3. The test found 6. In one sentence, what does this gap teach you?',null,
 'Something like: “I over-predicted retrieval quality by 22 percentage points on documents I know well. So my gut feel about whether a demo is working cannot be trusted. I will not accept a demo as evidence again.” Strong answers name the size of the gap, its direction, and a change in behaviour. They do not stop at “I was wrong.”'],
];
