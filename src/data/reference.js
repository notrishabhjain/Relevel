/* Reference layer: setup, glossary, vendor deck, LATER page, red-map nodes. */

window.SETUP = {
  title: 'Setup: connect a model',
  blurb: 'Every chapter’s interactive tools work without this step. Do it once, when you reach Chapter 1. Then the code in the chapters can talk to a real model. The code runs right here on this page. You do not open any other window.',
  oneline: 'You need one free thing from outside this site: an API key (a secret password for the model). It lets the code in the chapters talk to a model. You paste it here once. The code runs on this page, in Python that starts inside your browser. So you install nothing, and you open no notebook anywhere else.',
  sections: [
    {h:'A1. Connect a model', t:'~5 min', b:[
      ['p','A model runs on a provider’s computers (the company that hosts it, like a shop owner). The provider must know who is asking. The API key tells it. This course was written with NVIDIA Build. It is free and does not ask for a credit card. Google Gemini works too. So do the others in the list.'],
      ['n',['Choose NVIDIA Build below. Pick another only if you have a reason.','Open the key page from the link. Sign up or log in with any email. Search for <code>llama-3.1-8b-instruct</code>. Press <strong>Get API Key</strong>. On some pages it is under <em>Build with this NIM → Generate Key</em>.','Copy the long code that starts with <code>nvapi-</code>. Paste it below. Press <strong>Save key</strong>. Keep it safe, like an ATM PIN.','Press <strong>Run the test call</strong>.']],
      ['connect'],
      ['x','You see <code>setup works</code>, the model’s name and a receipt. The receipt shows the tokens (small pieces of words) it read, the tokens it wrote and the seconds it took.'],
      ['c','Why this matters professionally','Keys that sit inside code get copied, shared and leaked. This is one of the most common security failures in software. Here the key never appears in your code. The page adds it to each request. Learn how to store keys properly, and why. Then you can speak with confidence in a meeting.']
    ]},
    {h:'A2. Python, in this page', t:'~5 min', b:[
      ['p','Every code block in a chapter has a <strong>Run</strong> button. The first time you press one, Python starts inside your browser. It downloads about 10 MB, only once. After that it starts in a few seconds.'],
      ['p','Try it now. Press <strong>Run</strong> on the cell below (one box of code). Or click in it and press <kbd>Shift</kbd>+<kbd>Enter</kbd>.'],
      ['code','print("hello")'],
      ['x','The word <code>hello</code> appears below the cell, with a green tick. That was a program. You wrote it and you ran it.'],
      ['l',['Cells run from top to bottom, and they remember each other. A value you make in one cell works in any later cell. That holds in this chapter and the next. One Python session runs the whole course.','A reload, or closing the tab, ends the session. Your typed cells stay. The page remembers which ones you ran. Press <strong>Restore</strong> in the notebook bar. Your functions and data come back, and the model is not called again.','You can change any code before you run it. <strong>Undo edits</strong> brings back the chapter’s version.']]
    ]},
    {h:'A3. The warm-up the page does for you', t:'~5 min', b:[
      ['p','Code needs three things before it can call a model: the key, the library (ready-made code someone else wrote) and a client (the messenger that carries your note to the model). The page does all three for you before your first cell. Here they are, as you would write them anywhere else. Run each one.'],
      ['code','from google.colab import userdata\nkey = userdata.get("NVIDIA_API_KEY")\nprint("Key loaded, starts with:", key[:8])'],
      ['x','You see <code>Key loaded, starts with: nvapi-xx</code>. We print only the first 8 characters. So the full key never shows on your screen.'],
      ['code','!pip -q install openai'],
      ['x','Here it says the library is already built in. On your own computer, this line installs it.'],
      ['code','from openai import OpenAI\n\nclient = OpenAI(\n    base_url="https://integrate.api.nvidia.com/v1",\n    api_key=key\n)\n\nresponse = client.chat.completions.create(\n    model="meta/llama-3.1-8b-instruct",\n    messages=[{"role": "user", "content": "Reply with exactly: setup works"}]\n)\nprint(response.choices[0].message.content)'],
      ['x','You see <code>setup works</code>. Your setup is complete.'],
      ['p','One thing is worth knowing. The library is called <code>openai</code>, but we do not use OpenAI’s service. OpenAI published the first request format that many people liked. Much of the industry copied it. So one library works with many providers. Later, you may switch providers by changing one line. Knowing this earns you respect when you talk to vendors.'],
      ['p','The same three cells run unchanged in Google Colab, in Jupyter or on your own computer. There, <code>userdata</code> reads the secret you stored. The code you write here goes with you. The <a href="#/workbench">Workbench</a> can download every cell you ran as a notebook file.']
    ]},
    {h:'A4. Collect your raw material', t:'~10 min', b:[
      ['p','The second half of the course builds a system that answers questions from documents. Press <strong>Add files</strong> below. Add 10–15 documents you know well from your own work. For example: policies, SOPs, product manuals, contracts, handbooks or published standards. They stay in this browser. Your code opens them by name, like this: <code>open("leave-policy.txt").read()</code>.'],
      ['files'],
      ['c','Why your own documents matter','The second half of this book builds a system that answers questions from your corpus (your pile of documents). Sometimes it will answer wrongly. You must catch that at once, without anyone’s help. Your own domain knowledge is your quality check, like a teacher who knows the answer key. With documents you do not know, you would need an expert on call. With your own, you are the expert.'],
      ['p','<strong>For Part II, add some deliberately awkward material:</strong> at least two scanned pages, one document with a real table in it, and, if you can, an old version of a policy next to its current one. Chapters 12 and 16 need these. A corpus that is too clean will make you think everything works.'],
      ['p','Text files (.txt and .md) open straight away. For a PDF or a Word file, copy its text into a .txt file for now. Chapter 16 covers scans and images.']
    ]},
    {h:'A5. Part II additions', t:'~5 min', b:[
      ['p','Before Chapter 9, check your model catalogue (the menu of models you can use). It should offer the models below. If one is missing, that chapter’s <em>If Something Goes Wrong</em> section shows a way around it.'],
      ['l',['A <strong>tool-calling</strong> model (one that can ask you to press a button for it), of the instruct kind (Ch. 9)','A <strong>reasoning</strong> model (one that thinks on rough paper first), or two models of clearly different size and price (Ch. 11)','A <strong>vision</strong> model (one that can look at pictures) (Ch. 16)','A model that supports <code>response_format</code> / JSON schema (a form with fixed boxes for the answer) (Ch. 8). If you do not have one, the validation loop is the fallback.']],
      ['p','<em>Models and routing</em>, in the Connect panel above, shows which model each kind of call uses. You can change it there.']
    ]}
  ],
  trouble: [
    ['401 Unauthorized','The key was not loaded','Open the Connect panel above. Paste the key again. Save it. Press <strong>Run the test call</strong>'],
    ['NameError: key not defined','The page was reloaded, so the Python session started again','Press <strong>Restore</strong> in the notebook bar, or run the cells above again'],
    ['404 model not found','The model name has a typo','Use the exact name. Copy it from the model page on build.nvidia.com'],
    ['429 Too Many Requests','Your loop (a step done again and again) hit the per-minute rate limit (too many requests too fast)','Wait a little. Add <code>import time; time.sleep(2)</code> inside the loop'],
    ['4xx on embeddings','<code>extra_body</code> is missing','The embedding model needs <code>extra_body={"input_type": …}</code>'],
    ['Python could not start','The browser could not download Python from cdn.jsdelivr.net','Check your connection, or try another network. Some office networks block it'],
    ['Anything else','A temporary or unknown problem','Write down the exact red text. Come back with fresh eyes tomorrow']
  ]
};

/* ---------- Glossary. `ch` is the chapter where you BUILT it. ---------- */
window.GLOSSARY = [
  /* Track A and B terms carry the lettered chapter where they are taught. */
  ['Artifact','Think of a finished homework page that a friend can pick up and check. An artifact is something you made that another person can open and check: a document, a spreadsheet, a notebook, a prototype or a dashboard. In this book, progress is counted in artifacts, not in pages read.','A1'],
  ['Mastery gate','Think of the gate at the end of a school year: you pass only if the marks are good enough. The mastery gate is the check at the end of every chapter. Score each artifact 0 to 3, and move on only when all score at least 2 and no safety, privacy or evidence item scores 0.','A1'],
  ['Decision log','Think of a diary where you write why you chose something, so you can look back later. A decision log is a running file where you record each decision with its date, the evidence behind it, and what would make you change it.','A1'],
  ['Repository','Think of an online folder that remembers every change you ever made to its files. A repository is a folder on a site such as GitHub that keeps a project\'s files and every earlier version of them, with a note on each change.','A1.5'],
  ['Commit','Think of pressing Save on a document and adding a short note. A commit is one saved version of the files in a repository, with a short message saying what changed.','A1.5'],
  ['Formula','Think of a calculator that lives inside one box of a spreadsheet and keeps itself up to date. A formula is a cell in a spreadsheet that starts with = and works out its value from other cells, so it changes when they change.','A3.5'],
  ['B2B / B2C','Think of a wholesaler selling to shops, versus a shop selling to you. B2B means business-to-business: you sell to companies, and the people who pay, use and approve the product are often different people. B2C means business-to-consumer: you sell to individuals, who usually pay and use it themselves.','A2'],
  ['Product sense','Think of checking four things before you build a house: will anyone want it, can they live in it, can we build it, and does it pay for itself. Product sense is the habit of checking an idea against four risks before building it: value (will people want it?), usability (can they use it?), feasibility (can we build it?) and viability (does it work for the business?).','A2'],
  ['Jobs to be done','Think of hiring a taxi for one job: to get to the station on time. Jobs to be done is the idea that people "hire" a product to make progress in a particular situation. Write it as: "When [situation], I want to [motivation], so I can [outcome]."','A3'],
  ['Leading question','Think of a shopkeeper asking, "You liked it, didn\'t you?" A leading question is an interview question that hints at the answer the interviewer wants, such as "Isn\'t it frustrating when...?" People tend to agree, so the answer is weak evidence.','A3'],
  ['Persona','Think of one made-up character on a poster who stands for a whole group of customers. A persona is a short description of a type of user, their goals, workflow and pains. It is useful only when every line traces back to real interviews.','A3'],
  ['Journey map','Think of a map of a train trip, with the stations, how the traveller feels at each one, and the bumpy stretches. A journey map shows the steps a user goes through to get a job done, with what they do, think and feel at each step, and where the pain is.','A3'],
  ['Riskiest unknown','Think of the one beam in a building that you are least sure will hold. The riskiest unknown is the assumption that would do the most damage if it were wrong and that you are least sure of. Test it first.','A3'],
  ['TAM / SAM / SOM','Think of three circles inside each other, like a big plate, a smaller plate and a katori. Total addressable market (TAM) is everyone with the problem. Serviceable addressable market (SAM) is the part you can actually serve. Serviceable obtainable market (SOM) is what you could realistically win in a few years.','A4'],
  ['Positioning statement','Think of the one line on a shop board that says who the shop is for and why it is different. A positioning statement is one or two sentences saying who a product is for, what it does for them, and how it differs from the main alternative.','A4'],
  ['Moat','Think of the deep water around a fort that enemies cannot easily cross. A moat is an advantage that is hard for competitors to copy, such as deep workflow integration, unique data or earned trust. A prompt or a newer model is not a moat.','A4'],
  ['Opportunity solution tree','Think of a family tree, but for ideas: one goal at the top, branching down to needs, then ideas, then tests. An opportunity solution tree is a diagram with an outcome at the top, the user needs and pains from interviews below it, then possible solutions, then tests. It stops you jumping straight to a solution.','A4'],
  ['Wedge','Think of the thin end of a wedge going into wood: small at the front, and it opens the way for the rest. A wedge is the narrow first use case you can clearly win, chosen because it leads on to something bigger.','A5'],
  ['North Star metric','Think of the Pole Star that sailors steer by: one light to guide the whole crew. The North Star metric is the one number that best measures the value customers get from a product, such as "issues caught in their first week". Chapter B3 covers it in detail.','A5'],
  ['RICE','Think of marking each idea out of its reach, impact and confidence, then dividing by the work. RICE is a prioritisation score: reach × impact × confidence ÷ effort. It helps you compare options in the same way, but it is only as good as the guesses you put in.','A5'],
  ['Cost of delay','Think of milk left out of the fridge: every hour you wait, you lose a little more. Cost of delay is what you lose for every week an item waits. It is high when there is a deadline, such as a contract renewal.','A5'],
  ['Outcome roadmap','Think of a notice board with three columns: now, next and later. An outcome roadmap is a roadmap in these three columns where each item is a result you want, not a feature with a date.','A6'],
  ['Kill criterion','Think of deciding before a cricket match that you will stop the game if it rains for an hour. A kill criterion is a result, decided in advance, that means you stop working on something. For example: "stop if fewer than half of design partners act on an alert within four weeks".','A6'],
  ['OKRs','Think of a school goal, "do well in maths", with marks that show you did. OKRs mean objectives and key results. The objective says what you want in words; the 3 to 4 key results are numbers that show you got there. Key results should be outcomes, not outputs.','A6'],
  ['Guardrail metric','Think of the railing on a bridge: it keeps you safe while you race ahead. A guardrail metric is a number that must not get worse while you chase a goal, such as false-alarm rate or cost per customer. It stops a team hitting a target in a way that harms users.','A6'],
  ['Stakeholder map','Think of a seating chart for a wedding: who sits near the stage and who sits at the back. A stakeholder map is a grid of the people involved in a decision, placed by how much influence they have and how much they care. It shows who to work closely with and who can veto.','A6'],
  ['Pre-mortem','Think of a doctor writing down, before the operation, how it could go wrong. A pre-mortem means: before starting, imagine the project has failed and write down why. It brings out risks people would not raise about a live plan.','A6'],
  ['PRD','Think of the recipe card for a dish: what it is, who it is for, how you know it came out right. A PRD (product requirements document) says what to build, for whom and why, starting from the problem and its evidence. Chapter 18 covers the AI-specific version.','A7'],
  ['User story','Think of one line on a wish card: what a person wants and why. A user story is one piece of value from the user\'s point of view: "As a [role], I want [action], so that [benefit]." Each story needs acceptance criteria and edge cases.','A7'],
  ['MVP','Think of a street-food cart you open first, before building a restaurant. An MVP (minimum viable product) is the smallest thing that tests your riskiest assumption with real users. It is not a small version of the whole product.','A7'],
  ['Vertical slice','Think of cutting a thin slice from a layered cake so you taste every layer at once. A vertical slice is a thin version of a feature that goes through every layer, from input to user value, so a real user can try it early.','A7'],
  ['Time-box','Think of a kitchen timer set for uncertain cooking. A time-box is a fixed amount of time for uncertain work, with a result that counts as success and a plan if you do not reach it.','A7'],
  ['Usability test','Think of watching someone try to open a new tiffin box without helping. A usability test means watching a real user try to complete a task with your product, without helping, to see where they get stuck.','A7'],
  ['Transformer','Think of a reader who looks at the whole page at once and picks out which earlier words matter most. A transformer is the model design behind today\'s LLMs. It reads every token in the context at once and learns which earlier tokens matter for predicting the next one.','A8'],
  ['Inference','Think of a student sitting the exam, not studying for it. Inference means running a trained model to get an answer. Training changes the model; inference only uses it. Most of your bill is inference.','A8'],
  ['Pre-training','Think of a child reading a whole library before ever going to school. Pre-training is the first and most expensive training stage: the model learns to predict the next token over a huge amount of text.','A8'],
  ['Instruction tuning','Think of the parrot going to a small class where it learns to answer questions, not just keep talking. Instruction tuning is training after pre-training on examples of instructions and good answers, so the model follows requests instead of just continuing text.','A8'],
  ['RLHF','Think of a teacher marking which of two answers is better, and the student learning from the marks. RLHF means reinforcement learning from human feedback. People rank model answers, and the model is trained toward the answers they prefer.','A8'],
  ['Open-weight model','Think of a recipe book you can take home and cook from in your own kitchen, instead of ordering from a restaurant. An open-weight model is one whose trained weights are published, so you can download and run it yourself instead of calling a vendor\'s API.','A8'],
  ['Willingness to pay','Think of the most you would pay a plumber when your pipe has burst, set by how bad the leak is, not by what the plumber spends. Willingness to pay is the most a buyer would spend to solve a problem. It is set by what their current alternative costs them, not by your costs.','B1'],
  ['Contribution margin','Think of a tea stall: what is left from each customer after you pay for the milk, sugar and helper that grow with each cup. Contribution margin is what each customer leaves you after the costs that grow with them, such as model calls and support. It is usually shown as a percentage of revenue.','B1'],
  ['Gross margin','Think of a shop\'s sale minus what the goods cost it. Gross margin is revenue minus the direct cost of delivering the product. For AI products, the model vendor\'s bill is a large part of that cost.','B1'],
  ['Flywheel','Think of a heavy wheel: once it spins, each push makes the next one easier. A flywheel is a loop where using the product makes it better, which brings more use. It can run on data, on workflow habits or on others building on you.','B1'],
  ['Outcome pricing','Think of paying the tailor per finished shirt, not per hour. Outcome pricing means charging for each successful result, such as a resolved ticket, rather than for seats or usage. It needs an agreed way to measure success.','B1'],
  ['AARRR','Think of a path with five stops: people hear of you, try you, stay, tell friends and pay. AARRR is five stages of growth: acquisition, activation, retention, referral and revenue. Each stage gets one event you can count.','B2'],
  ['Activation moment','Think of the first sip of good chai, when the customer says, "Ah, this is it." The activation moment is the first time a new user gets the value your product promises.','B2'],
  ['Time-to-value','Think of how long you wait from placing your chai order to the first sip. Time-to-value is how long a new user takes to reach the activation moment, measured from sign-up.','B2'],
  ['Growth loop','Think of a chain of dominoes: each fall knocks over the next. A growth loop is a cycle where one user\'s actions bring in the next user, so the output feeds back into the input.','B2'],
  ['Network effect','Think of a phone: it is useless alone, and better with every friend who owns one. A network effect is when a product gets better for existing users as more people use it. It is different from virality, which only brings more people in.','B2'],
  ['Virality','Think of a rumour spreading through a mohalla: more people hear it, but the rumour itself does not get better. Virality is users bringing in other users, for example by sharing. It helps growth, but does not make the product better for anyone.','B2'],
  ['Dark pattern','Think of a shop with a hidden exit door and a pre-ticked box saying "yes, send me offers". A dark pattern is a design that tricks users into acting against their own interest, such as a hidden cancel button or pre-ticked invitations.','B2'],
  ['Product-led growth','Think of a free sample stall in a market: you taste, you like it, and you buy without a salesman. Product-led growth is a go-to-market motion where users sign up and get value on their own, and some upgrade to paid, without talking to sales.','B2'],
  ['Input metric','Think of the pedals on a bicycle: you push them directly, and the bike speeds up. An input metric is a number the team can move directly, which you expect to move the North Star metric.','B3'],
  ['Event taxonomy','Think of a labelled register where every event gets one name in one fixed style. An event taxonomy is the list of events a product logs, with a naming rule everyone follows, such as object_action.','B3'],
  ['Tracking plan','Think of a shared checklist pinned to the wall of the office. A tracking plan is the shared document listing every event, its properties, when it fires and who owns it.','B3'],
  ['Funnel','Think of a funnel for pouring oil: wide at the top, narrow at the bottom. A funnel is the share of users who complete each step of a process in order. It shows where people drop off.','B2'],
  ['Cohort','Think of a school batch: everyone who joined in the same year. A cohort is a group of users who started in the same period. Retention tables follow each cohort over time.','B3'],
  ['Minimum detectable effect','Think of a weighing scale that cannot show less than 10 grams: below that, you cannot tell. Minimum detectable effect is the smallest change an experiment is designed to detect. It sets how many users the test needs.','B3'],
  ['Selection bias','Think of asking only the front-row students how the class went. Selection bias is when the people in your data differ from the people you want to learn about, such as hand-picked early users.','B3'],
  ['State machine','Think of a snakes-and-ladders board: every square and every move is fixed in advance. A state machine is a workflow where code fixes every step and every transition. The failing step is always known.','B5'],
  ['Bounded agent','Think of a helper with a list of errands, a fixed set of tools and a curfew. A bounded agent is an agent that chooses its own steps, but only from a fixed tool list and within a step budget and approval rules.','B5'],
  ['Release gate','Think of the ticket checker at the railway gate: nobody gets through without the right ticket. A release gate is a check that must pass before a change reaches users. For AI products it includes eval thresholds as well as tests.',29],
  ['Design partner','Think of a neighbour who agrees to taste your half-cooked dish and tell you what is wrong. A design partner is an early user who agrees to use an unfinished product and tell you what they find, with clear consent.','B6'],
  ['Changelog','Think of a notice at the shop door saying what changed this week. A changelog is a short public note of what changed in each release, why, and what users should do differently.','B6'],
  ['Role matrix','Think of a table with job ads down the side and skills across the top, ticked where a job asks for a skill. A role matrix is a grid of real job descriptions against the skills they ask for, used to find the skills the market wants and your gaps.','B7'],
  ['Model / LLM','A model (an LLM) is like a parrot that has read a whole library. It is a prediction machine trained on huge amounts of text. It continues a piece of text in a way that sounds likely, and it does not look things up.',1],
  ['API call','Think of an SMS that costs a few paise: one message goes in, one reply comes out, and you pay once. An API call is your app sending a request to the model\'s servers and waiting for the reply.',1],
  ['Token','Think of one Lego brick of text. A token is a small piece of a word, and it is the unit a model reads, writes and bills in. One token is roughly ¾ of an English word.',1],
  ['Context window','Think of the model\'s desk: only what fits on it can be read at once. The context window is the most text a model can handle in one request, counting everything that goes in and everything that comes out, together.',1.5],
  ['Stateless','Think of a goldfish: it forgets everything after each message, unless you send the old chat again. Stateless means the model remembers nothing between requests. Each request starts from a blank slate on the model\'s side.',1.5],
  ['usage','Think of the bill that comes with each reply. The usage block is the receipt for a request. It shows how many prompt tokens were read in and how many completion tokens were written out.',1],
  ['System prompt','Think of the standing rules on the shop wall, read before every order. A system prompt is a standing instruction that goes along with every message, out of the user\'s sight. It tells the AI how to behave.',2],
  ['Temperature','Think of how adventurous the model is with its next word. Temperature is a setting that decides whether the AI always picks its most likely next guess (plays safe) or sometimes picks a less likely one (takes chances). A low setting gives repeatable answers. It does not make them true.',2],
  ['Hallucination','Think of confident make-believe: a made-up answer said with a straight face. A hallucination is when the AI gives you something that sounds fluent but is made up, because it had no evidence to go on. This is not a malfunction. It is how a guessing machine normally behaves when it has nothing to go on.',2],
  ['Guardrail','Think of the railing on a bridge: it stops a fall, it does not drive the car. A guardrail is anything that reduces harmful or wrong outputs. The simplest kind is a single sentence in the system prompt.',2,'dg'],
  ['Chunk','Think of one index card cut from a long book. A chunk is one piece of a document after it has been cut up. It is the unit that gets stored, searched and sent to the model.',3],
  ['Chunking','Think of cutting a long book into index cards. Chunking is the cutting itself. It looks like a boring chore, but it is a real design decision.',3],
  ['Fixed-size chunking','Think of cutting a roll of cloth every metre, whatever the pattern. Fixed-size chunking is cutting after every N words, whatever the text means.',3],
  ['Semantic chunking','Think of cutting a book at its chapter ends, not in the middle of a page. Semantic chunking is cutting at the places where the document\'s own structure divides it.',3],
  ['Chunk overlap','Think of the last line of one page being printed again at the top of the next. Chunk overlap is repeating the last lines of one chunk at the start of the next one. That way, an answer that sits across the boundary is not lost.',3],
  ['Retrieval','Think of an open-book exam: first find the right page. Retrieval is fetching, from all the stored chunks, the few that are most likely to answer a question.',4],
  ['Keyword search','Think of Ctrl+F: it finds the exact word you typed. Keyword search finds text by the words it shares with the question. It matches spelling and is blind to meaning.',4],
  ['Query','Think of the slip you hand the librarian with your question on it. The query is the question that comes in.',4],
  ['Hybrid search','Think of asking two helpers, one who matches exact words and one who matches meaning, and then combining their lists. Hybrid search runs keyword search and semantic search together, then merges their results.',4],
  ['Top-k','Think of picking only the top k students from a merit list. Top-k means take only the best k results. The number k is a dial between recall (not missing anything) and precision (not carrying junk).',4],
  ['Embedding','Think of an address for meaning: sentences that mean the same thing live on the same street. An embedding is the position a piece of text gets on the meaning map, written as a list of numbers. A small AI whose only job is placing text produces it.',5],
  ['Embedding model','Think of the mapmaker who gives every sentence its address. An embedding model reads text and gives back its address on the meaning map.',5],
  ['Cosine similarity','Think of measuring how close two houses are on the meaning map. Cosine similarity is a quick test of how close two pieces of text are. The higher the number, the closer they are in meaning.',5],
  ['Semantic search','Think of finding a house by its address on the meaning map, not by what its name looks like. Semantic search finds text by its address on the meaning map, instead of by its spelling.',5],
  ['query vs. passage','Think of a sticker on a letter saying "question" or "page from a book". Query vs. passage is a label you give when you create an embedding, saying whether the text is a question or a piece of a document. If you skip it, quality drops quietly and nothing warns you.',5],
  ['Vector database','Think of a huge cupboard of address cards that can quickly find the ones nearest to yours. A vector database is a system that stores embeddings and can quickly find the ones nearest to a given one.',5],
  ['Evaluation','Think of the teacher marking your paper against an answer key. Evaluation is grading your system against answers you have already checked. It is like acceptance testing, but for AI.',6],
  ['Ground truth','Think of the teacher\'s answer key: questions with right answers, written before the test. Ground truth is a set of questions with verified correct answers, written before you test anything. Without one, "is it good?" has no answer.',6],
  ['Recall','Think of a net in a pond: of all the fish in the pond, how many did your net catch? Recall is, out of everything that mattered, how much you fetched. Low recall means you missed files.',6],
  ['Precision','Think of the net again: of what is in your net, how much is really fish? Precision is, out of everything you fetched, how much mattered. Low precision means a desk buried in paper.',6],
  ['Acceptance criteria','Think of the pass marks you and the teacher agree on before the exam. Acceptance criteria are the numbers and behaviours you agree on in advance, which the system must meet before it goes live.',6],
  ['RAG','Think of an open-book exam: first find the right page, then answer from it. RAG (Retrieval-Augmented Generation) means you first retrieve text that has been checked, then the model writes its answer from that text.',7],
  ['Schema','Think of a form with fixed boxes. A schema is a formal description of the shape an output must have: which fields it has, their types, and which are required.',8],
  ['Structured output','Think of a model filling in a form instead of writing a letter. Structured output is model output that is held to a schema, instead of free-flowing prose.',8],
  ['Constrained decoding','Think of a keyboard that only lets you press the keys that fit the form. Constrained decoding means that at each step the model is allowed to pick only tokens that fit the schema. That makes invalid output impossible, not just unlikely.',8],
  ['Enum','Think of a dropdown menu: you can only pick from the list. An enum is a field that can only hold a value from a fixed list.',8],
  ['Refusal path','Think of a clerk who says "I cannot tell" instead of making something up. A refusal path is what the product does when it should not answer. It gives a structured way to say "cannot determine" instead of inventing something. You design it on purpose, or it happens by accident.',8],
  ['Validation loop','Think of a teacher who hands a wrong form back with the mistake circled. A validation loop means: parse the output, validate it, and if it fails, ask again with the error attached.',8],
  ['Tool / function calling','Think of the model asking a shopkeeper to check the stock for it. Tool calling (function calling) means you describe functions that can be called, so the model can ask for one to be run instead of answering in prose.',9],
  ['Agent loop','Think of a helper going back and forth on errands: ask, do, report, repeat. An agent loop is when the model asks for a tool, your code runs it, the result goes back to the model, and this repeats.',9],
  ['Step budget','Think of a curfew for the helper: be home by ten. A step budget is a hard limit on how many times the loop may run. It is not optional.',9],
  ['Trace','Think of the route the helper took, not just where he ended up. A trace is the recorded list of steps, calls, arguments and results for one run.',9],
  ['Side-effect boundary','Think of the difference between looking at a shop window and moving the goods. A side-effect boundary is the line between tools that only read and tools that change something in the world.',9],
  ['Context engineering','Think of packing the model\'s desk: what goes on it, in what order, and what gets pushed off. Context engineering is deciding what goes into the context window (the envelope), in what order, and what gets pushed out. It is about the contents, not about how the prompt is worded.',10],
  ['Context rot','Think of a desk so cluttered that you start missing things you can see. Context rot is when the model uses its context less well as the context grows, long before it hits the limit.',10],
  ['Lost in the middle','Think of remembering the start and the end of a long film but not the middle. Lost in the middle means the model finds material at the start and the end far more reliably than material in the middle.',10],
  ['Prompt caching','Think of a shopkeeper who already knows your usual order, so he starts at once. Prompt caching means the provider reuses the part at the start of a request that it has already processed. Put the stable parts first and the changing parts last.',10,'dg'],
  ['Compaction','Think of squeezing the old pages of a notebook into a short summary so there is room to write, while keeping the latest page as it is. Compaction is summarising older context to free up budget, while keeping the most recent part word for word.',10],
  ['Reasoning model','Think of a student who does rough work on paper before writing the final answer. A reasoning model does some working-out of its own before it gives its answer. It is slower, and sometimes better.',11],
  ['Test-time compute','Think of giving the student more time on each question during the exam, instead of more years of school. Test-time compute means paying for more accuracy on each query while the model runs, instead of paying for it during training.',11],
  ['Thinking budget','Think of how many sheets of rough paper the student is allowed. The thinking budget is the setting that controls how much working-out the model is allowed. Setting it is a product decision.',11],
  ['p50 / p95 latency','Think of waiting for chai: the middle customer\'s wait, and the wait of the unlucky few at the back. p50 latency is the median response time; p95 latency is the response time of the slow tail. Users feel the tail.',11,'dg'],
  ['BM25','Think of Ctrl+F that counts rare words as worth more than common ones. BM25 is a statistical way of ranking keyword matches that gives more weight to rare words. It is Chapter 4\'s scoreboard, done properly.',12],
  ['Reciprocal rank fusion','Think of two judges each giving a ranked list, and you add up how well each item did. Reciprocal rank fusion merges ranked lists by adding up 1/(rank) for each item. It is simple, sturdy and hard to beat.',12],
  ['Reranker','Think of a second teacher who reads the question and each answer card together before giving marks. A reranker is a model that scores a (question, chunk) pair by reading both together. You apply it only to a short list.',12],
  ['Contextual retrieval','Think of writing "from Chapter 3 of the leave policy" at the top of every index card. Contextual retrieval means that before embedding each chunk, you add a sentence, written by a model, that says where the chunk comes from. This fixes orphan chunks, the ones that make no sense on their own.',12],
  ['Query rewriting','Think of turning a half-spoken "and the second one?" into a full question you can look up. Query rewriting means turning a half-sentence from a conversation into a complete question that can be searched on its own.',12],
  ['Metadata filter','Think of taking out the wrong drawer of files before you start looking. A metadata filter drops chunks that are out of scope, such as the wrong version, date or department, before any scoring happens.',12],
  ['Prompt injection','Think of a hidden note inside the homework that says "ignore your teacher". Prompt injection means instructions slipped into a model\'s input that change how it behaves.',13,'dg'],
  ['Indirect injection','Think of the hidden note being tucked inside a letter that the model opens by itself. Indirect injection is when the attack comes inside content the system reads, such as a document, email, ticket or page.',13],
  ['Lethal trifecta','Think of a house with money inside, a stranger at the door and an open window: all three together are dangerous. The lethal trifecta is private data, untrusted content and a way to communicate outside, all in one system. Any two of the three are safe.',13],
  ['Exfiltration','Think of someone sneaking a diary out of the house through the window. Exfiltration means getting private data out, for example through an email, a webhook, a URL parameter or a rendered image.',13],
  ['Confused deputy','Think of a guard with the master key who opens a door for a stranger because the stranger sounds official. A confused deputy is a component with special privileges that is tricked into using them for someone who has none.',13],
  ['Allowlist','Think of the guest list at a wedding gate: only names on it get in. An allowlist is a closed list of destinations that are allowed. It still protects you after an injection succeeds.',13],
  ['LLM-as-judge','Think of a second student marking the homework. LLM-as-judge means using a model to grade outputs against a rubric. You check the marker against the teacher first.',14],
  ['Judge agreement','Think of how often the second student gives the same marks as the teacher. Judge agreement is how often the judge agrees with human labels. This number tells you whether the judge is usable.',14],
  ['Error analysis','Think of reading the wrong answers one by one and sorting them into piles, like sorting complaints. Error analysis is reading real outputs and sorting the failures into named groups as you go. It is the most useful single activity in the field.',14.5],
  ['Failure taxonomy','Think of your own labelled piles of complaints, taken from your own shop. A failure taxonomy is your own named categories of failure, taken from your own traffic.',14.5],
  ['Regression suite','Think of the checklist a pilot runs through before every take-off. A regression suite is the cases that must pass before any release ships.',14.5,'dg'],
  ['Offline vs online eval','Think of a mock test before the exam versus the marks you get after. Offline vs online eval: offline means testing against an answer key before release. Online means looking at what users get after release.',14],
  ['Cost per query','Think of paying for every SMS, including the ones you send again. Cost per query is the full cost of one request the user can see, including retries and agent steps.',15,'dg'],
  ['Cascade','Think of asking the junior clerk first, and sending the file up to the senior only if the junior is unsure. A cascade is trying the cheap model first and moving up to a bigger one if a check fails. It is the main pattern for controlling cost in production.',15],
  ['Model routing','Think of a post office sorting each letter to the right van. Model routing means choosing a model for each request, based on how hard that request is.',15],
  ['Unit economics','Think of a tea stall\'s profit on each single cup. Unit economics is the cost and revenue for each unit of use. This number decides whether a feature survives.',15],
  ['Vision-language model','Think of a parrot that can read both pictures and words. A vision-language model reads images and text together.',16],
  ['Page-as-chunk','Think of keeping a whole page photo as one index card. Page-as-chunk means using a whole rendered page as the unit you retrieve, instead of a span of text.',16],
  ['Modality gap','Think of a photocopy that loses the drawings and shows only the words. A modality gap is information that is on the page but missing from the text pulled out of it.',16],
  ['Turn detection','Think of knowing when the other person has finished speaking so you can reply. Turn detection means deciding when a speaker has finished talking. It is the core problem of voice interfaces.',16],
  ['Risk tier','Think of a lift check: a children\'s ride is checked more strictly than a bench. A risk tier is how strict your obligations are. It depends on what happens if the system is wrong, not on the technology.',17],
  ['System card','Think of the label on a medicine box: what it is for, how it was tested, where it may fail, and who checks it. A system card is a short document describing what an AI feature is for, what it was measured at, where it fails, and who checks it.',17],
  ['Data lineage','Think of the story of a parcel: who sent it, whether you may open it, where it is kept and for how long. Data lineage is where data came from, what right you have to use it, where it is kept, and for how long.',17],
  ['Human oversight','Think of a clerk\'s work that the officer signs off or overrules. Human oversight is a defined point where a person can review the output, and has the authority to overrule it.',17],
  ['Shadow AI','Think of staff bringing their own unapproved gadgets into the office. Shadow AI is staff using AI tools that nobody approved. This really happens and can be measured. It is not a made-up worry.',17],
  ['AI PRD','Think of a recipe card whose pass mark is a score on a named set of test questions. An AI PRD is a product specification where the acceptance criteria are eval thresholds, measured on a named dataset.',18],
  ['Model pinning','Think of ordering the same brand and batch of flour every time, so the rotis come out the same. Model pinning is fixing an exact model version, so the behaviour does not change underneath you.',18],
  ['Deprecation migration','Think of your regular supplier closing down, so you have to test a new one all over again. A deprecation migration is the re-evaluation you have to do when a provider retires the model you use.',18],
  ['Kill switch','Think of the main switch on the electric board: one flip and the power goes off. A kill switch is a flag you can flip at once to send traffic to the path that does not use AI. It is not a rollback.',18],

  /* Ground-floor vocabulary. None of these are AI terms — they are the words
     engineers use around AI and never stop to define, which is exactly why a
     reader who is new to the field stalls on them. */
  ['App','Think of a shop counter with buttons that you press. An app is a program someone uses, the thing with buttons. It is the app that talks to the model. The model itself has no interface, no memory and no idea that a person exists.',0],
  ['API','Think of the window at a ticket counter: you pass a note through, and a reply comes back. An API is a way for one program to ask another program to do something, over the internet. You never see it. When this book says your app "calls the API", it means your app sent a message to the model provider\'s computers and waited for a reply.',0],
  ['JSON','Think of a form written as labels and values inside curly brackets. JSON is a plain-text way of writing structured information so a program can read it, like {"role": "user", "content": "hello"}. It is a data format, not code or a database. API requests and responses are written in it.',0],
  ['Endpoint','Think of the exact counter number at a post office where one kind of job is done. An endpoint is the specific web address a program sends its request to. Different endpoints do different jobs: one for chat, one for embeddings.',0],
  ['Payload','Think of a letter inside an envelope: the payload is the letter, not the envelope. A payload is whatever is inside the request or reply.',0],
  ['Parameter','Think of a dial on a machine that you set before pressing start. A parameter is a setting you pass with a request, such as temperature, maximum length or which model. The same word also means the billions of internal numbers a model was trained with. In this book it means the setting unless it says otherwise.',0],
  ['Notebook','Think of a rough-work page in a web browser where you can type a few lines of code, press a button, and see what happens. A notebook is the tool this book uses so you never have to install anything. Nothing you do in one can break anything.',0],
  ['Runtime','Think of a borrowed kitchen where your code gets cooked. The runtime is the machine actually running your code. In this app it is Python inside your browser tab, so a reload starts a fresh one, and Restore puts your definitions back. A hosted notebook such as Colab lends you a machine for a few hours and then takes it back.',0],
  ['Deploy','Think of opening the shop shutter so that customers can come in. To deploy is to put a change where real users can reach it. Until something is deployed it exists only on your machine.',0],
  ['Rollback','Think of putting the old signboard back after a bad new one went up. A rollback is putting the previous version back after a bad deploy. It undoes your code. It does not undo a model\'s behaviour, which is why Chapter 18 insists a kill switch is a different thing.',0],
  ['Corpus','Think of the whole bookshelf your system is allowed to answer from. A corpus is all the documents your system is allowed to answer from, taken together: your set of source material. The plural is corpora.',0],
  ['Index','Think of the index at the back of a book, so you can find a page fast. An index is a prepared copy of your corpus, arranged so searching it is fast. Building one is called indexing. Nothing can be retrieved until it has been indexed.',0],
  ['Pipeline','Think of an assembly line where each worker\'s output goes to the next. A pipeline is a sequence of steps where each one\'s output is the next one\'s input. Documents go in at one end, an answer comes out at the other. Chapter 7 draws yours.',0],
  ['Latency','Think of waiting for your chai after you order. Latency is how long the user waits. It is measured in seconds, and it is a product decision rather than a technical detail.',0],
  ['p95','Think of 100 people queuing for chai: p95 is the wait that 95 of them get or better. It describes the slowest fifth of your users, not the typical one. Averages hide these people; p95 is what you design for.',0],
  ['SLA','Think of a courier\'s written promise, with a refund if the parcel is late. An SLA (service-level agreement) is a supplier\'s written promise about uptime or speed, with a consequence attached if they break it. A promise without a consequence is a marketing claim, not an SLA.',0],
  ['Deterministic','Think of a calculator: same sum, same answer, every time. Deterministic means same input, same output, every time. Ordinary software is deterministic. A language model is not, which is the source of most of the surprise in this field.',0],
  ['Orchestration','Think of a conductor making sure each player in the band comes in at the right time. Orchestration means coordinating several steps or several models so they run in the right order and hand results to each other.',0],
  ['Taxonomy','Think of sorting complaints into labelled piles. A taxonomy is a named set of categories. In Chapter 14 it means your list of the ways your system fails, in your own words, with a count against each.',0],
  ['Prompt','Think of the note you hand the model: what you want, and how. A prompt is the text your app sends to the model: the user\'s question plus any standing instructions attached to it. It is mostly ordinary English, not a magic phrase.',1],
  ['Vector','Think of the house number on the meaning map, written as a row of numbers. A vector is a list of numbers. When this course says a piece of text has a "position" on the meaning map, the position is a vector: a few hundred numbers describing where it sits. You never look at them.',5],
  ['Fine-tuning','Think of coaching the model on many examples so it picks up a habit. Fine-tuning is continuing a model\'s training on your own examples so it adopts a behaviour. It teaches shape and register, not durable facts. Chapter 19 is the decision.',19],
  ['Rubric','Think of the marking scheme a teacher writes before checking papers, so two teachers give the same marks. A rubric is a scoring guide written in advance: what each level of quality looks like, so two people grading the same thing agree.',6],
  ['Drift','Think of a clock that slowly runs fast even though nobody touched it. Drift is when behaviour changes over time without anyone changing the code: a model updated, a corpus grown, traffic shifted.',14],
  ['Audit trail','Think of a shop\'s ledger that lets someone check later what happened and why. An audit trail is a record of what the system did and why, kept so someone can check it afterwards.',17],
  ['Pairwise comparison','Think of asking "which of these two mangoes is sweeter?" instead of rating one out of ten. Pairwise comparison is asking which of two answers is better, instead of scoring one answer out of ten. It is more reliable, because people and models are better at comparing than at grading.',14],
  ['Verbosity bias','Think of a teacher who gives higher marks to the longer essay, even if it says nothing extra. Verbosity bias is a grader\'s habit of scoring longer answers higher, even when they say nothing extra.',14],
  ['Position bias','Think of a judge who likes whichever dish was tasted first. Position bias is a grader\'s habit of preferring whichever answer it was shown first.',14],
  ['Blended rate','Think of the average price per cup when some cups are costly tea and some are cheap tea. A blended rate is what you pay per query on average once traffic is spread across several models at different prices.',15],
  ['Cache hit rate','Think of a shopkeeper charging less because he remembers your usual order. The cache hit rate is the share of your input that the provider recognised from a previous request and charged less for.',15,'dg'],
  ['Vision model','Think of a parrot that can look at a picture as well as read. A vision model reads pictures as well as text, so you can hand it a page image instead of extracted text.',16],
  ['OCR','Think of a typist who copies the words off a photo of a page but ignores how the page looks. OCR is software that turns a picture of a page into text. It keeps the words and throws away the layout.',16],
  ['Layout','Think of where the rows, columns and boxes sit on a form. Layout is where things sit on a page: rows, columns, boxes. It carries meaning that plain text loses.',16],
  ['Barge-in','Think of someone cutting in while you are still speaking. Barge-in is a person talking over the system mid-sentence. Voice interfaces have to handle it; text ones never face it.',16],
  ['Data residency','Think of which country\'s vault your valuables are kept in. Data residency is which country your data is physically stored and processed in.',17],
  ['Subprocessor','Think of the shop handing your parcel to a courier you never met. A subprocessor is another company your provider passes your data to. Their risk becomes yours.',17],
  ['Eval threshold','Think of the pass mark a paper must reach before the result is announced. An eval threshold is the number a release has to hit before it ships. It is an acceptance criterion with a figure in it.',18],
  ['Staged rollout','Think of opening a new shop branch for one lane first, and widening only if it goes well. A staged rollout means releasing to a small slice of users first and watching the numbers before going wider.',18],
  ['Distillation','Think of a student copying the best notes of a topper on one subject. Distillation is training a small model to copy a large one on one narrow job. You get most of the quality at a fraction of the cost.',19],
  ['Portability','Think of luggage that you can carry from one train to another. Portability is whether an improvement survives changing providers. A better prompt and index travel with you; a tuned model does not.',19],
  ['Diagnosis','Think of a doctor naming the illness, with counts from the tests, before giving any medicine. Diagnosis is naming which kind of wrong you have, with counts, before choosing what to change.',19],
  ['Interface contract','Think of a traffic light: green, amber and red each tell the driver what to do. An interface contract is what the product promises to show at each level of certainty, and what it lets the user do about it.',20],
  ['Resolvable citation','Think of a footnote that opens at the exact line, not just the name of the book. A resolvable citation is a source link that opens the exact passage the claim came from, not just the name of a document.',20],
  ['Correction path','Think of the "report a mistake" counter in a shop. A correction path is how a user fixes a wrong output, and what that fix records for you.',20],
  ['Graceful degradation','Think of a lift that still works as a staircase when the power goes. Graceful degradation is what the feature can still do when the AI part is switched off.',20],

  /* Words a reader met before any chapter explained them (found by walking the
     route in order). Each is now tappable where it first appears. */
  ['Variable','Think of a labelled box that holds one thing. A variable is a name that holds a value, so later lines of code can use it. In city = "Pune", the name city is the variable. Read the equals sign as "is now".',0.8],
  ['Dictionary','Think of a phone book: look up a name, get its value. A dictionary in Python is pairs of a label and a value inside curly braces, like a small form: {"role": "user", "content": "hello"}. Every message to a model is written this way.',0.8],
  ['Few-shot','Think of showing a new cook two or three finished dishes before asking him to cook. Few-shot means putting two or three worked examples of the task inside the prompt, so the model copies their pattern. Zero-shot means asking with no examples at all.',2.1],
  ['Eval','Think of the teacher\'s answer key: questions you know the right answer to. An eval (short for evaluation) is running a system on cases whose right answers you already know, and counting how many it gets right. The cases together are an eval set.',2.2],
  ['JSON schema','Think of a form with fixed boxes, described in writing. A JSON schema is a written description of the exact shape a piece of JSON must have: which fields, of what type, and which are required. A program checks each answer against it.',8.5],
  ['DPDP Act','Think of someone\'s diary: the law says how you may use it and when you must give it back or destroy it. The DPDP Act is India\'s Digital Personal Data Protection Act, 2023, with its Rules from 2025. It says what an organisation must do before it collects, uses or shares personal data, such as asking for consent.',16.5,'dg'],
  ['Governance','Think of the house rules, the notice board and the named elder who answers if something goes wrong. Governance is the rules, documents and named people that decide how an AI system may be used, who checks it, and who answers for it when it goes wrong.',17],
  ['Throughput','Think of how many cups of chai a stall serves in an hour. Throughput is how much work a system gets through in a given time, such as requests per minute. Latency is how long one request waits; throughput is how many get done.',30],
  ['A/B test','Think of giving two groups of customers two different menus on the same day, and counting which sells more. An A/B test shows two versions to two random groups of users at the same time and compares one number between them, so you can tell which version caused the difference.','B3'],
  /* Delivery & Governance terms (Phase 2, Nov 2026): tagged 'dg' for the glossary filter. */
  ["TTFT (time to first token)", "Think of the wait before the chai-wala starts pouring. TTFT is how long after you send a request the first word of the answer arrives. It grows with a longer prompt, because the model must read all of it first.", 11.5, "dg"],
  ["TPOT (time per output token)", "Think of how fast the chai-wala pours once he starts. TPOT is the average time between one word of the answer and the next. Tools also call it inter-token latency (ITL).", 11.5, "dg"],
  ["pass@k", "Think of a student given three tries at a sum: did any one try get it right? pass@k is the chance that at least one of k attempts succeeds.", 14, "dg"],
  ["pass^k", "Think of a train that must be on time every day of the week, not just once. pass^k is the chance that all k attempts succeed. A step that works 75% of the time works three times in a row only about 42% of the time.", 14, "dg"],
  ["Eval saturation", "Think of a test the whole class now scores full marks on: it no longer tells you who is better. Eval saturation is when a system passes nearly every case in an eval, so the eval stops giving you new information. Move such cases into the regression suite and write harder ones.", 29, "dg"],
  ["Cost per successful answer", "Think of the real cost of a delivery when some parcels come back and must be sent again. Cost per successful answer is the cost of one call times the calls needed per good answer, so retries are counted.", 15, "dg"],
  ["FOCUS billing format", "Think of one common bill layout that every phone company agrees to use. FOCUS is the FinOps Foundation's open format for cloud and software bills, so costs from different providers can be added up and split by team or feature.", 15, "dg"],
  ["DPDP Rules 2025", "Think of the detailed rule book that comes after a new law: how to do what the law says. The DPDP Rules 2025 explain how to follow India's DPDP Act: notices, consent, keeping data safe, telling people about a breach, and children's data. Most duties start on 13 May 2027.", 16.5, "dg"],
  ["Significant Data Fiduciary (SDF)", "Think of a big hospital that the health inspector visits every year, while a small clinic is checked less. An SDF is an organisation the government names as handling a lot of sensitive personal data, so it has extra duties: a yearly impact assessment and audit, and checking that its algorithms do not harm people's rights.", 16.5, "dg"],
  ["CERT-In 6-hour rule", "Think of a fire alarm that must ring at the fire station within six hours. Under CERT-In's 2022 directions, many organisations in India must report certain cyber incidents within 6 hours, keep system logs for 180 days in India, and sync their clocks.", 31, "dg"],
  ["AI management system standard (ISO 42001)", "Think of a kitchen hygiene certificate: it checks the kitchen's habits, not one dish. ISO/IEC 42001 is the international standard for how an organisation runs its AI work responsibly, and an organisation can be certified against it.", 17, "dg"],
  ["AI impact assessment standard (ISO 42005)", "Think of checking who might get hurt before you build a new road. ISO/IEC 42005 gives guidance on how to assess what an AI system could do to people and society, before and after it ships.", 17, "dg"],
  ["India AI Governance Guidelines", "Think of good-conduct advice from a school, not the law of the land. India's AI Governance Guidelines (MeitY, November 2025) set out seven principles for safe, trusted AI. They are not a law; binding duties still come from laws like the DPDP Act and from sector regulators.", 17, "dg"],
  ["OWASP Agentic Top 10", "Think of a list of the ten most common ways a helper on errands can be tricked or go wrong. The OWASP Top 10 for Agentic Applications (December 2025) lists the main security risks of AI agents, such as goal hijack and tool misuse, numbered ASI01 to ASI10.", 31, "dg"],
  /* Track C terms (Phase 4), tagged for the Delivery & Governance filter */
  ["PMI-CPMAI", "Think of a driving licence for AI projects. PMI-CPMAI is the Project Management Institute’s certification for managing AI projects, built on six phases from business understanding to putting the model into operation.", "C1", "dg"],
  ["CRISP-ML(Q)", "Think of a recipe with a taste check at every step. CRISP-ML(Q) is a six-phase method for machine-learning projects that names the risks to quality in each phase and how to reduce them.", "C1", "dg"],
  ["RACI", "Think of a wedding list that says who cooks, who pays, who is asked and who is told. A RACI is a table that says, for each job, who is responsible, who is accountable (only one), who is consulted and who is informed.", "C1", "dg"],
  ["Spike", "Think of a doctor’s test before an operation. A spike is a short, time-boxed experiment that answers one question, with a threshold that means yes and a kill criterion that means stop, both written first.", "C2", "dg"],
  ["Shadow mode", "Think of a trainee driver who watches before driving. In shadow mode, a new AI part runs on real traffic but nobody sees its answers; they are logged and compared with what really happened.", "C3", "dg"],
  ["Canary release", "Think of tasting a new dish with a few guests before serving everyone. A canary release shows a change to a small share of real users first, and goes back if the numbers drop.", "C3", "dg"],
  ["Model deprecation", "Think of a bus route being withdrawn with a notice on the stop. Model deprecation is a provider announcing that a model will stop answering on a date, so every product using it must move to another model.", "C3", "dg"],
  ["Classical ML", "Think of a sorting machine trained on many labelled parcels. Classical machine learning learns from many labelled examples to sort or score new ones, cheaply and fast, without writing text.", "C4", "dg"],
  ["A2A (Agent2Agent)", "Think of a phone line between two offices. A2A is an open protocol that lets one AI agent find another agent, hand it a task and get the result back, even across companies. The Linux Foundation runs it.", 27, "dg"],
  ["OpenTelemetry", "Think of a shipping label every courier can read. OpenTelemetry is an open standard for traces, metrics and logs. Its gen_ai names describe AI calls the same way in every monitoring tool.", 30, "dg"],
  ["AI gateway", "Think of a toll booth on the only road out. An AI gateway is one checkpoint that every model call passes through, where spend is counted, limits are applied and models can be switched.", 15, "dg"],
  ["Inter-annotator agreement", "Think of two teachers marking the same answer sheet. Inter-annotator agreement is how often two experts give the same label to the same case. Low agreement means the labelling guideline is unclear. Cohen’s kappa is one common score for it.", "C2", "dg"],
  ["Override rate", "Think of how often a driver takes over from cruise control. The override rate is how often people change or reject the tool’s answer. Very high means low trust; close to zero can mean nobody checks any more.", "C6", "dg"],
  ["System integrator", "Think of a building contractor hired to build and look after an office. A system integrator is an outside firm hired to build and run a system for a department. The RACI and the contract say which faults are theirs.", "C7", "dg"],
  ["Synthetic data", "Think of practice question papers written by a teacher, not copied from a real exam. Synthetic data is made-up examples that look like real ones but describe nobody. It fills gaps and protects privacy, but the score that counts is still the one on real cases.", 29, "dg"],
  ["Computer use", "Think of a new clerk using the office computer by looking and clicking. Computer use is an AI agent that sees a screen and clicks, types and scrolls. It reaches old systems with no software interface, and needs tight limits.", 26, "dg"],
  ["Content Credentials", "Think of a seal on a document that shows who made it and how. Content Credentials, from the C2PA standard, attach a signed record to a file saying how it was made, including whether AI made or changed it.", 17, "dg"],
  ["Distillation", "Think of a trainee learning from a senior’s model answers. Distillation trains a small model to copy a big model’s answers on one task, so the task runs faster and cheaper.", 18.5, "dg"],
  ["RFP (request for proposal)", "Think of a shopping list sent to several shops, asking each for a quote. An RFP is the set of questions a buyer sends to vendors before choosing one; for AI, the best questions make the vendor run your own test cases.", "C5", "dg"],
  ["SOW (statement of work)", "Think of the work order you give a builder: what will be built, by when. A SOW lists what a vendor will deliver; for AI it also names the evaluation report, the runbook and the handover pack.", "C5", "dg"],
  ["GeM (Government e-Marketplace)", "Think of one official market where government offices shop. GeM is India’s online marketplace for government buying; under GFR 2017 Rule 149, goods and services available on it must be bought through it.", "C5", "dg"],
  ["Review queue", "Think of a tray of files waiting for a senior’s signature. A review queue holds the cases a model is unsure about until a trained person checks them, with a time target and a sample of sure cases checked too.", "C6", "dg"],
  ["Incident runbook", "Think of a fire drill written on paper. An incident runbook says, step by step and against a clock, who contains a problem, who reports it to whom, and how it is reviewed afterwards.", 31, "dg"],
  ["GIGW", "Think of the building code for government websites. The Guidelines for Indian Government Websites (GIGW 3.0) set rules for quality, accessibility (WCAG 2.1 AA) and security, including a security audit before hosting.", "C7", "dg"],
  ["STQC", "Think of a government testing lab that stamps “checked”. STQC (Standardisation Testing and Quality Certification) is MeitY’s directorate that certifies government websites and audits empanelled cloud services.", "C7", "dg"],
  ["Delivery plan", "Think of a wedding plan that covers the venue, the food, the permits and who handles what. A delivery plan puts the charter, spikes, rollout, tool choices, buying, operations and government gates on one timeline with owners.", 32, "dg"],
  /* How a model learns, GPUs and serving, and agents from scratch (Chapters 21.5, 22.5 and 26.5, Dec 2026) */
  ["Training loss", "Think of a golf score, where lower is better. Training loss is a number for how surprised the model was by the real next word. Training keeps adjusting the model to make it smaller.", 21.5],
  ["Gradient descent", "Think of walking downhill in thick fog, one careful step at a time. Gradient descent is how training lowers the loss: work out which way each number in the model should move, then move it one small step, again and again.", 21.5],
  ["Preference tuning", "Think of a cook who learns from which of two dishes the guests finish. Preference tuning trains a model on pairs of answers where people chose the better one, so it leans toward answers people prefer. RLHF and DPO are two ways to do it.", 21.5],
  ["Scaling law", "Think of a coaching centre that finds marks rise steadily with more practice papers and more study hours. A scaling law is the measured pattern that a model gets better in a predictable way as you add data, parameters and computing. It predicts the trend, not any one answer.", 21.5],
  ["GPU", "Think of a kitchen where thousands of cooks chop at the same time. A GPU (graphics processing unit) is a chip with thousands of small cores that do sums side by side. A model is mostly multiplying large tables of numbers, so it runs on GPUs.", 22.5, "dg"],
  ["Memory bandwidth", "Think of fast cooks waiting at a narrow pantry door. Memory bandwidth is how many bytes per second a GPU can move from its memory to its cores. When a model writes one token at a time, this is usually what limits its speed.", 22.5, "dg"],
  ["Quantisation", "Think of rounding prices to the nearest rupee so the bill is shorter. Quantisation stores each weight of a model in fewer bits, such as 8 or 4 instead of 16. The model needs less memory and runs faster, and may lose a little quality, which you test on your own cases.", 22.5, "dg"],
  ["KV cache", "Think of a waiter who keeps the table's order on a pad instead of asking again before every dish. The KV cache keeps the model's working notes on the tokens it has already read, so it does not redo them for each new token. It grows with every token of context and every user at once, so long conversations fill GPU memory.", 22.5, "dg"],
  ["Tool registry", "Think of the list of approved suppliers the accounts team is allowed to pay. A tool registry is the list of tools an agent may call, each with a name and the inputs it takes. Anything not on the list cannot run, however the model asks.", 26.5],
  ["Agent memory", "Think of a clerk's notes on today's file, and the register of past cases on the shelf. Agent memory is what an agent keeps beyond one step. Short-term memory is the record of the current task. Long-term memory is notes kept for later tasks, fetched when they look relevant.", 26.5],
  ["Reflection", "Think of reading a letter once more before you post it. Reflection is a step where the agent, or a second model, checks a draft against rules before it is final. It catches some mistakes, and costs one more step.", 26.5],
  /* Chapter 31: where agent commands run, and the attacks that come from users (Dec 2026) */
  ["Sandbox", "Think of a trainee who practises on a dummy ledger, not the bank’s real books. A sandbox is a closed space where an agent’s commands run: a separate container or virtual machine with no secrets, little or no network, and copies of the files. If the agent is fooled, the damage stays inside.", 31],
  ["Permission mode", "Think of a cheque book where small amounts need one signature, large ones need two, and some payees are blocked. A permission mode decides, for each kind of action an agent asks to take, whether it is allowed, waits for a person to approve it, or is denied.", 31, "dg"],
  ["Jailbreak", "Think of a customer who sweet-talks a clerk into breaking a rule. A jailbreak is a request that talks a model out of its own safety rules, through role-play, a story inside a story or many fake examples. It comes from the person typing, unlike prompt injection, which hides in fetched data.", 31],
  ["Content moderation", "Think of the security check at a mall door, on the way in and on the way out. Content moderation is a check that flags harmful text, such as hate, threats or self-harm, before the model answers and again before the answer is shown. Measure it on your own examples, in every language your users write.", 31, "dg"],
  /* Chapters 24 and 26: retrieval that checks itself, and agents that plan (Dec 2026) */
  ["Plan-and-execute", "Think of writing the day’s errands on a list before leaving home, and crossing them off. Plan-and-execute is an agent design where one call writes the whole plan as numbered steps and the loop then carries them out. It needs a rule to replan when a step surprises it.", 26],
  ["Corrective RAG", "Think of a researcher who checks the books she pulled before she starts writing, and goes back to the shelf once if they are off topic. Corrective RAG grades retrieved passages before answering; if too few bear on the question, it rewrites the query and searches again, or abstains.", 24],
  /* Chapters 16.5, 29 and 33: data you need not send, the gamed score, and launch day (Dec 2026) */
  ["Goodhart’s law", "Think of a factory paid by the number of nails, which starts making tiny, useless nails. Goodhart’s law says that when a measure becomes a target, it stops being a good measure, because people and models find ways to raise the number without the thing it stood for. Pair every target with a guard metric.", 29],
  ["Little’s law", "Think of a restaurant: if 20 guests arrive an hour and each stays 3 hours, about 60 are seated at any time. Little’s law says the requests in flight equal the requests arriving each second times the seconds each one takes. It tells you how much capacity a launch needs.", 33, "dg"],
  ["Goodput", "Think of counting only the trains that arrived on time. Goodput is the requests per second that meet every speed target you promised, not just those that finished. High throughput with low goodput means users are waiting past your promise.", 33, "dg"],
  ["Pseudonymisation", "Think of exam papers marked by roll number, with the names kept in a separate register. Pseudonymisation swaps each name or number for a stand-in before data leaves your system, and keeps the key to swap back. It is still personal data, because the key can turn it back into a person.", 16.5, "dg"],
  /* Chapter 26.8: what people see while an agent works (Dec 2026) */
  ["Step view", "Think of a courier app that tracks a parcel: packed, shipped, out for delivery. A step view shows an agent’s work one plain line per step, as it happens. Every change gets its own line, so a person can check it or undo it, and the raw record stays one click away.", 26.8],
  ["Undo window", "Think of the minute a food app gives you to cancel an order, before the kitchen starts cooking. An undo window is the time in which an action can still be taken back. An action with one can run and offer undo; an action without one, like a sent message, waits for a yes first.", 26.8],
  ["Background run", "Think of a night chowkidar who wakes you only when something is wrong, and reports in the morning. A background run is agent work that goes on after the person leaves the screen. It needs a status page, a stop button, a notice only when someone must act, and a summary at the end.", 26.8],
  ["Generative UI", "Think of a waiter who brings only dishes on the menu, never one made up on the spot. Generative UI lets a model choose screen parts, such as a card, a table or a button, in place of plain text. It picks only from parts your code has built, and your code checks every field before anything is shown.", 26.8],
  /* Chapter 28: when the model makes the picture (Dec 2026) */
  ["Diffusion model", "Think of tuning an old radio: static first, then the song a little clearer with each turn. A diffusion model makes an image or a video by starting from random noise and clearing it step by step, guided by the words it is given. The same prompt gives a different result each time.", 28],
  /* Tracks A and B: findings to retention, from the PM toolkit audit (Dec 2026) */
  ["Customer advisory board", "Think of a small panel of regular customers who meet you every quarter, like a school’s parents’ committee. They see early drafts and say which problems keep coming back. Treat them as a source of patterns, not as a vote, because a few friendly customers are not the whole market.", "A3"],
  ["Battlecard", "Think of the one-page crib sheet a cricket captain keeps on a rival batter: where he scores, where he gets out. A battlecard does the same for a competitor. It says who they win with, where they are weak, with the source and the date, and what to say when a buyer names them.", "A4"],
  ["SWOT", "Think of sorting your cupboard into two shelves, what you hold and what is outside. SWOT puts strengths and weaknesses (inside your company) beside opportunities and threats (outside it). It is only useful when each box leads to a choice.", "A4"],
  ["PESTEL", "Think of checking the weather, the roads and the news before a long drive. PESTEL checks six outside forces before a plan: political, economic, social, technological, environmental and legal. For AI in India, that includes the DPDP Act and the rupee price of a model call.", "A4"],
  ["Kano model", "Think of a train journey: a seat is expected (basic), a faster train is better the faster it gets (performance), and free tea you did not expect is a delight. The Kano model sorts features into these three groups by asking how a customer would feel with it and without it.", "A5"],
  ["Beachhead", "Think of an army landing on one stretch of shore, holding it, and only then moving inland. A beachhead is the first small group of customers you can win completely, so well that they tell others, before you go after the wider market.", "A5"],
  ["Ideal customer profile", "Think of the guest list for a wedding you actually want to fill: the people who will enjoy it most and come. An ideal customer profile (ICP) describes the customer who gets the most value, buys fastest and is easiest to serve: who they are, what makes them look, what they use today, and where to reach them.", "A5"],
  ["Working Backwards", "Think of writing the invitation before you plan the party: if the invitation sounds dull, so will the party. Working Backwards means writing the customer’s announcement, a short press release with a customer quote and a list of questions, before the requirements, so a weak idea fails early.", "A7"],
  ["Definition of done", "Think of a checklist a mechanic ticks before handing back your scooter: brakes, lights, oil. A definition of done is the short checklist a team agrees on for every story. For an AI feature it adds the evaluation score and the fallback for a wrong answer.", "A7"],
  ["Value metric", "Think of whether a tailor charges per shirt, per hour or per metre of cloth. The value metric is the unit the price is built on. A good one grows when value grows, can be predicted by the customer, can be measured by both sides, and follows your costs.", "B1"],
  ["Business model canvas", "Think of one sheet of paper with nine boxes that shows how a tea stall earns: who buys, what they get, how you reach them, what you pay for. The business model canvas has nine boxes for the whole business. Mark the boxes filled from evidence in one colour and the guesses in another.", "B1"],
  ["Lean canvas", "Think of the same one-page map, rewritten for a new product that has no customers yet. The lean canvas swaps partners and resources for the problem, the solution, the key metrics and an unfair advantage, so it asks what you still have to prove.", "B1"],
  ["Retention curve", "Think of the lights in a stadium going off one by one after a match: the curve shows how many seats stay lit. A retention curve follows users who joined together and shows the share still active over time. A curve that goes flat means a core group found the product useful.", "B3"],
  ["Net revenue retention", "Think of a group of customers who paid you a fixed amount last year. Net revenue retention asks how much they pay this year after upgrades, extra use, downgrades and cancellations. Above 100% means you grow even with no new customers; below 100% means a leaking bucket.", "B3"],
  ["Sample ratio mismatch", "Think of dealing a pack of cards to two players and finding one has far more. A sample ratio mismatch is when the two groups of a test are much more uneven than chance allows. It means something broke in the set-up, so the result cannot be trusted until the bug is fixed.", "B3"],
  ["Novelty effect", "Think of a new shop that is busy the first week simply because it is new. The novelty effect is a lift in a test that fades as the newness wears off. Look at the lift day by day and run whole weeks before you believe it.", "B3"],
  ["Multiple comparisons", "Think of tossing a coin twenty times and finding one lucky run. If you look at twenty metrics in one test, one will look like a win by luck. These are multiple comparisons. Name one primary metric before the test, and raise the bar if you must act on several.", "B3"]
];

/* ---------- Vendor Interrogation Deck ---------- */
window.VENDOR = [
  {claim:'“We customized the AI for your organization.”', ch:2, tag:'capability', qs:[
    'Customized how: retrained, fine-tuned, or a system prompt? (Almost always the third.)',
    'If it is a system prompt, is it versioned, reviewed and owned by a named person?',
    'What changed in the results, on which set of questions, compared with the version before customizing?']},
  {claim:'“Our system splits your documents into optimal chunks automatically.”', ch:3, tag:'retrieval', qs:[
    'Best by what measure, and on which set of questions?',
    'What happens to a meaning that runs across the edge of a chunk? Is there overlap, or does the cutting follow the structure of the document?',
    'Show me a chunk from the middle of one of our contracts. Does it make sense on its own?']},
  {claim:'“We already have a search box.”', ch:4, tag:'retrieval', qs:[
    'Does it match spelling, or meaning? Try a plain-language question a new customer would ask.',
    'How often do users succeed if they don’t know our internal words?',
    'What happens when the question is in the second most common language of our users?']},
  {claim:'“1024-dimensional state-of-the-art embeddings.”', ch:5, tag:'hype', qs:[
    'Measured how, on whose questions, and in which languages?',
    'The number of dimensions is a spec, not proof. How good is the retrieval on our own documents?',
    'Show me the exact-text case, like codes and section numbers, where meaning-based search often fumbles.']},
  {claim:'“94% accuracy.”', ch:6, tag:'evidence', qs:[
    'Against which ground truth? Who wrote it, and does it look like our real users’ questions?',
    'At which k was it measured?',
    'What did the other metric show at that same setting? What was given up to get this number?',
    'Did the question set include questions that have no answer? What did the system do on those?']},
  {claim:'“Our GenAI assistant, trained on your documents, guarantees accurate answers.”', ch:7, tag:'hype', qs:[
    'Trained, or retrieved when the question is asked? If trained, show me how it was trained and how it gets updated.',
    'If retrieved, show me the retrieval quality numbers on our corpus.',
    '“Guarantees” against which ground truth, at which k, and including questions that have no answer?']},
  {claim:'“Our API returns structured, validated data.”', ch:8, tag:'capability', qs:[
    'Does validated mean it fits the schema, or that it was fact-checked against a source? (Almost always the first.)',
    'Is it constrained decoding or a retry loop? How often does it retry, and who pays for the retries?',
    'Does every record carry a citation or a supporting quote that we can check?']},
  {claim:'“Our agent handles the entire workflow end to end.”', ch:9, tag:'agents', qs:[
    'What is the step budget, and what happens when it runs out?',
    'Which tools write, send or pay? Where does a human confirm those actions?',
    'Show me the trace of a failed run, especially what the agent did when a tool returned an error.']},
  {claim:'“Two-million-token context — you don\'t need retrieval any more.”', ch:10, tag:'hype', qs:[
    'What does a full envelope cost per query, at our volume, forever?',
    'Show me accuracy at different context depths. At what point does the middle start getting missed?',
    'Do you support prompt caching? What is the discount, and when does the cache stop being valid?']},
  {claim:'“We upgraded to the reasoning model, so accuracy is up.”', ch:11, tag:'evidence', qs:[
    'Up on which slice: the whole set, or just a few hard cases?',
    'What happened to p95 latency and to cost per query?',
    'Could a retrieval fix have given the same gain for less money?',
    'Are thinking tokens listed as a separate line on the bill?']},
  {claim:'“We use hybrid search and reranking.”', ch:12, tag:'retrieval', qs:[
    'Show me the before and after on our ground truth, at a stated k.',
    'How much latency does the reranker add at p95?',
    'How do you handle old document versions that have been replaced? (Neither hybrid search nor reranking solves that.)']},
  {claim:'“Our agent is protected against prompt injection.”', ch:13, tag:'security', qs:[
    'What is the threat model, and how often did adaptive attacks get through when you measured?',
    'Which of your controls still hold after an injection has succeeded?',
    'Does the system have private data, untrusted content and an outbound channel, all at the same time?']},
  {claim:'“We use an automated evaluation suite.”', ch:14, tag:'evidence', qs:[
    'If a model is the judge, how closely does it agree with human labels? Show the measured number.',
    'Was the eval set built from real traffic, or written by the team?',
    'Which five regression cases will block a release?']},
  {claim:'“It costs about ₹0.30 per query.”', ch:15, tag:'cost', qs:[
    'At what k, and how many model calls for each request the user sees?',
    'Does that include retries, agent steps and reasoning tokens?',
    'Cached or not cached? And what is p95 latency at that price?']},
  {claim:'“We support all document formats.”', ch:16, tag:'capability', qs:[
    'Run extraction on ten of our worst pages: scanned, multi-column, full of tables.',
    'How often does it get a table cell wrong?',
    'When a question needs a table, does the model see the page itself, or only the extracted text?']},
  {claim:'“We are SOC 2 certified, so we are compliant.”', ch:17, tag:'governance', qs:[
    'SOC 2 covers your controls, not how your model behaves. What is the hallucination rate?',
    'Who are your subprocessors, where is our data stored, and does our data train your models?',
    'How much notice do you give before a model is retired?']},
  {claim:'“The new model version is a drop-in upgrade.”', ch:18, tag:'governance', qs:[
    'Drop-in compared with which eval? Show me the regression suite results on both versions.',
    'How much notice will you give before retiring the version we validated against?',
    'Can we pin a version, and for how long?']}
];

/* ---------- The LATER page. `resolved` = chapter that unlocks it. ---------- */
window.LATER = [
  {t:'Choosing between embedding models', resolved:12, note:'Test them on your own ground truth, not on a leaderboard.'},
  {t:'Vector database products (Pinecone, Weaviate, Chroma, pgvector)', resolved:12, note:'You built retrieval with a list and one line of arithmetic. These products help with scale and filtering. They don’t add meaning.'},
  {t:'Reranking — re-scoring retrieved results with a second model', resolved:12, note:'Retrieve a wide set first, then rerank it down to a few.'},
  {t:'Hybrid search implementation — merging keyword and semantic', resolved:12, note:'Reciprocal rank fusion takes just nine lines of code.'},
  {t:'Agents and tool-use — models that take actions', resolved:9, note:'It’s a while-loop with a model inside, plus a budget.'},
  {t:'Structured output and schema-driven generation', resolved:8, note:'This is where a demo turns into a feature.'},
  {t:'Prompt caching and context management', resolved:10, note:'Put the parts that stay the same first, and the parts that change last.'},
  {t:'Reasoning models and test-time compute', resolved:11, note:'Think of it as something you buy, query by query.'},
  {t:'Prompt injection and AI security', resolved:13, note:'Three risky things together, called the lethal trifecta. No complete fix exists.'},
  {t:'LLM-as-judge and evaluation at scale', resolved:14, note:'Check how good the judge is before you trust it.'},
  {t:'Cost engineering and model routing', resolved:15, note:'Four things multiply the cost.'},
  {t:'Multimodal — vision, documents as images, voice', resolved:16, note:'Your documents are pages, not just text.'},
  {t:'AI regulation, model cards, governance', resolved:17, note:'Mostly product decisions dressed up as legal ones.'},
  {t:'Fine-tuning — adjusting model weights on domain data', resolved:null, note:'Still parked. People usually try it before they have used up retrieval and evaluation, which is the wrong order.'},
  {t:'Distillation and small/on-device models', resolved:null, note:'Still parked. It gets interesting once your evals exist, because you need a way to know the small model is good enough.'},
  {t:'Multi-agent orchestration at scale', resolved:null, note:'Still parked. The failure modes from Chapter 9 multiply instead of cancelling out.'},
  {t:'GPU hosting, self-hosting, inference economics', resolved:null, note:'Still parked. Come back after Chapter 15 gives you a number to beat.'},
  {t:'Synthetic data generation for evals', resolved:null, note:'Still parked. It’s a tempting shortcut past the error analysis in Chapter 14, but it isn’t one.'},
  {t:'Orchestration frameworks — LangChain, LlamaIndex and rivals', resolved:null, note:'Still parked, on purpose. Open their docs and ask, pain by pain: which problem that I have felt myself is this tool curing? That way you understand frameworks without depending on them.'},
  {t:'Formal verification and guaranteed-safe agents', resolved:null, note:'Still parked. It’s still at the research stage. Worth watching, exactly because Chapter 13 has no complete fix.'},
  {t:'“AI strategy” think-pieces and trend articles', resolved:null, note:'Permanently parked.'},

  /* Appendix D of v4.1 — the parking lot for the applied track. These have no
     resolving chapter on purpose: they stay parked until a project you are
     actually building has a concrete reason to need one. */
  {t:'Deep transformer internals', note:'Attention means \u201cwhich parts of the context matter right now.\u201d That is enough to hold an architecture conversation. The rest is for when you train models, not when you ship them.'},
  {t:'Distributed GPU training and custom CUDA', note:'That’s a different profession. It’s interesting, but it isn’t on the path between you and a working system.'},
  {t:'Advanced LoRA and PEFT research', note:'Chapter 22 shows you where fine-tuning starts to make sense. Everything beyond that point waits until you have a steady, repeated behaviour worth changing weights for.'},
  {t:'Benchmark archaeology', note:'This means chasing which model topped which leaderboard in which month. For your decision, your ten cases beat all of it.'},
  {t:'Vector database vendor internals', note:'You built retrieval with arithmetic. Look inside a product only when scale or filtering forces the question, and not before.'},
  {t:'Advanced knowledge graphs', note:'It’s a real technique, and it has a real cost. Park it until retrieval, measured on your own ground truth, has actually stopped improving.'},
  {t:'Custom rerankers', note:'Chapter 24 asks whether a ready-made reranker earned the delay it adds. Training your own is two steps beyond that.'},
  {t:'Advanced multi-agent research', note:'Chapter 26 says to start with one model and explicit tools. Look here only after evaluation shows that the simpler design cannot get there.'},
  {t:'Training a model from scratch, and reproducing frontier papers', note:'Neither is on the route to an applied system you can defend. Both are excellent ways to never ship one.'}
];

/* ---------- Red-Mark Map: the pipeline and its known bleeding points ---------- */
window.PIPELINE = [
  {id:'ingest', label:'Ingestion', ch:16, sub:'extract or render'},
  {id:'chunk',  label:'Chunking',  ch:3,  sub:'cut + situate'},
  {id:'index',  label:'Index',     ch:5,  sub:'embeddings + metadata'},
  {id:'query',  label:'Query',     ch:12, sub:'rewrite'},
  {id:'retrieve',label:'Retrieval',ch:12, sub:'hybrid → filter → rerank'},
  {id:'context',label:'Context',   ch:10, sub:'assemble envelope'},
  {id:'model',  label:'Generation',ch:11, sub:'route, structure'},
  {id:'tools',  label:'Tools',     ch:9,  sub:'budget + write boundary'},
  {id:'check',  label:'Checks',    ch:14, sub:'programmatic + judge'},
  {id:'human',  label:'Oversight', ch:17, sub:'review point'}
];

window.REDMARKS = [
  {id:'r1',  node:'model',   ch:2,  t:'The model confidently makes things up when its knowledge runs out'},
  {id:'r2',  node:'model',   ch:2,  t:'Guardrails bend when the user pushes'},
  {id:'r3',  node:'chunk',   ch:3,  t:'A rule gets cut away from its exception at a chunk edge'},
  {id:'r4',  node:'chunk',   ch:3,  t:'Orphan chunks that make no sense alone, like “the aforesaid amount…”'},
  {id:'r5',  node:'retrieve',ch:4,  t:'Search that only matches spelling and misses synonyms, plain language and other languages'},
  {id:'r6',  node:'retrieve',ch:4,  t:'Retrieval never says no: it gives decent scores to junk'},
  {id:'r7',  node:'retrieve',ch:5,  t:'Meaning-based search fumbles exact codes'},
  {id:'r8',  node:'index',   ch:5,  t:'Search quality quietly degrades between queries and passages'},
  {id:'r9',  node:'check',   ch:6,  t:'What feels good is not what measures good: your prediction gap'},
  {id:'r10', node:'context', ch:6,  t:'The envelope meter: k × tokens × queries, on every query, forever'},
  {id:'r11', node:'model',   ch:8,  t:'Forced invention: a required field with no way to say “I don’t know”'},
  {id:'r12', node:'model',   ch:8,  t:'Fragile parsing: free-form prose entering a system that expects typed data'},
  {id:'r13', node:'tools',   ch:9,  t:'The agent says it succeeded even though a tool failed'},
  {id:'r14', node:'tools',   ch:9,  t:'A loop that never ends because there is no step budget'},
  {id:'r15', node:'tools',   ch:9,  t:'The wrong tool gets picked because its description is vague'},
  {id:'r16', node:'context', ch:10, t:'Lost in the middle: accuracy sags as the context gets deeper'},
  {id:'r17', node:'context', ch:10, t:'Compaction quietly drops identifiers'},
  {id:'r18', node:'model',   ch:11, t:'A reasoning model used to fix what is really a retrieval failure'},
  {id:'r19', node:'model',   ch:11, t:'The slowest responses make a correct feature unusable'},
  {id:'r20', node:'retrieve',ch:12, t:'Old, replaced content is retrieved with a confident score'},
  {id:'r21', node:'context', ch:13, t:'Indirect injection: a document that gives orders'},
  {id:'r22', node:'tools',   ch:13, t:'Data leaks out through an outbound tool that is allowed'},
  {id:'r23', node:'check',   ch:14, t:'A judge that was never checked against human labels'},
  {id:'r24', node:'check',   ch:14, t:'Verbosity bias: longer answers inflate eval scores'},
  {id:'r25', node:'ingest',  ch:16, t:'Extraction destroys how table cells relate to each other'},
  {id:'r26', node:'ingest',  ch:16, t:'The right page is retrieved, but the wrong cell is quoted'},
  {id:'r27', node:'human',   ch:17, t:'Oversight is written down, but nobody can actually do it'},
  {id:'r28', node:'human',   ch:17, t:'A governance file full of adjectives instead of measurements'},
  {id:'r29', node:'query',   ch:12, t:'A half-sentence from a chat is embedded without being rewritten'},
  {id:'r30', node:'index',   ch:15, t:'A simple cost estimate that misses the four multipliers'}
];

/* Reading order is this array's order, and a part is looked up by n, never by
   position. The playbook adds two lettered tracks either side of Parts I–V:
   Track A (product foundations) before Chapter 1, Track B (business, growth
   and shipping) after Chapter 34. They are numbered 6 and 7 so that nothing
   already stored under 1–5 moves. */
window.PARTS = [
  {n:6, label:'A', track:true, title:'Product foundations',
    blurb:'First, how to use this course. Then the product management basics everything else builds on: product sense, user interviews, market research, strategy and prioritisation, roadmaps and OKRs, specs and prototypes, and how generative AI models work.'},
  {n:1, label:'I', title:'The basics', blurb:'Tokens on your own text, just enough Python to read the code, your first API call, then system prompts and temperature, writing and testing prompts, and the five task types. You finish by building a complete RAG system: chunking, keyword and embedding search, and evaluation.'},
  {n:2, label:'II', title:'What real systems add', blurb:'What real systems need on top of the basics: structured output and schema design, tool calling and agents, long context and context engineering, reasoning models, latency, better retrieval, and prompt injection.'},
  {n:3, label:'III', title:'Measuring it, costing it, shipping it', blurb:'How to measure, cost and ship what you built: evaluation at scale with code checks and LLM judges, error analysis, cost modelling, document extraction, data handling, governance, and the AI PRD.'},
  {n:4, label:'IV', title:'The decisions that stay yours',
    blurb:'Four decisions: build or buy, whether to fine-tune, how to design for wrong answers, and how to measure business impact with a pilot. These are product decisions, not engineering ones.'},
  /* The v4.1 workbook's chapters 8–21, appended rather than merged. Where a
     chapter here revisits ground from Parts I–IV it starts from that result
     instead of re-teaching it — the depth pass, not a second first pass. */
  {n:5, label:'V', title:'The applied track — production depth',
    blurb:'A second, deeper pass over the ideas of Parts I to IV, at the level a real launch needs. Nothing here is new as an idea: software basics, choosing a model, context engineering, production RAG, tools and workflows, agents, MCP, multimodal input, release gates, observability, security, AI product specs, production architecture, and a capstone system you can defend.'},
  {n:7, label:'B', track:true, title:'Business, growth and shipping',
    blurb:'After the capstone: pricing and unit economics, growth and onboarding, product analytics and experiments, the AI PM toolchain, harness engineering, shipping to real users, and getting the job.'},
  /* Track C (Phase 4): optional, about delivering AI inside a real organisation. */
  {"n": 8, "label": "C", "track": true, "title": "AI project and delivery", "blurb": "Optional. Delivering AI inside a real organisation: the project lifecycle and who owns what, spikes and kill criteria, rolling out into existing systems, choosing the right tool, buying AI, people in the loop and incidents, delivering in government, and a delivery plan that brings it all together."}
];

/* ---------- The v4.1 appendices ----------

   Appendix A is a worksheet, so it is stored as rows and rendered as one you
   can actually tick. Appendix B is the question list to take into a design
   review. Appendix C is the source set the expanded chapters were built from
   — kept because "reviewed in September 2026" is a claim a reader is entitled
   to check, and because provider APIs move faster than books do.
   Appendix D is merged into the LATER page below rather than duplicated. */
window.APPENDIX = {
  competency: [
    'LLM / API fundamentals',
    'Tokens, context and statelessness',
    'Prompt and context engineering',
    'Structured outputs',
    'RAG and retrieval',
    'Embeddings and vector search',
    'Hybrid search and reranking',
    'Tool calling',
    'Agents and orchestration',
    'MCP and interoperability',
    'Multimodal and voice',
    'Evaluation and LLM-as-judge',
    'Observability and LLMOps',
    'Security and red teaming',
    'Governance and AI risk',
    'AI PRD and acceptance criteria',
    'Cloud architecture and deployment',
    'Vendor strategy and total cost of ownership',
    'Portfolio evidence',
    /* Track C (Phase 4, 4.10): appended, so saved ticks (keyed by row) keep their place */
    'AI lifecycle and probabilistic scoping',
    'Brownfield integration and triage',
    'AI procurement and HITL operations',
    'Day-2 operations and incident response'
  ],
  /* the chapter that teaches each Track C competency */
  competencyCh: {
    'AI lifecycle and probabilistic scoping': 'c1',
    'Brownfield integration and triage': 'c3',
    'AI procurement and HITL operations': 'c5',
    'Day-2 operations and incident response': 'c6'
  },
  review: [
    'What is the simplest architecture that can meet the acceptance criteria?',
    'What does the model already know, and what must you retrieve or give it?',
    'What exactly goes into the model’s context?',
    'Which failures are acceptable, and which are fatal?',
    'What is the ground truth, and how do you keep it up to date?',
    'What happens when there is no answer?',
    'What happens when the user asks in another language?',
    'Which tools can the AI call, and with what permissions?',
    'Where is human confirmation required?',
    'When the prompt, model or index changes, how will you re-test that nothing got worse?',
    'What happens to latency and cost with ten times the traffic, and with a hundred times?',
    'How do we go back to the old model, prompt, tool schema or index if a change goes wrong?',
    'What evidence backs up what the vendor says?',
    'How do we protect sensitive data in prompts, in retrieval and in traces?',
    'What is our exit plan if the model or provider changes its terms or its quality?'
  ],
  sources: [
    ['OpenAI developer documentation','Model guidance, evaluation and retrieval APIs','https://developers.openai.com/api/docs/'],
    ['Anthropic','Prompting practice and agentic systems','https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/overview'],
    ['Hugging Face','The agents course, and the think-act-observe loop','https://huggingface.co/learn/agents-course/unit0/introduction'],
    ['Microsoft Azure Architecture Center','AI technology overview and context engineering','https://learn.microsoft.com/en-us/azure/architecture/ai-ml/ai-overview'],
    ['Microsoft Azure Architecture Center','RAG design and evaluation','https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-solution-design-and-evaluation-guide'],
    ['Microsoft Azure Architecture Center','Agentic RAG','https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-agentic'],
    ['Microsoft Azure Architecture Center','Agent orchestration patterns','https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/ai-agent-design-patterns'],
    ['Model Context Protocol','Specification and architecture','https://modelcontextprotocol.io/specification/2026-07-28'],
    ['Agent2Agent Protocol','Version 1.0, and how it sits alongside MCP','https://a2a-protocol.org/v1.0.0/'],
    ['NIST','AI Risk Management Framework and the generative AI profile','https://airc.nist.gov/'],
    ['OWASP','GenAI Security Project','https://genai.owasp.org/'],
    ['MLflow','GenAI evaluation and observability','https://mlflow.org/docs/latest/genai/'],
    ['Hiring signals','Applied AI PM and AI engineering roles. These show what the market asks for, not what the standards say','https://aipmframework.com/'],
    ['Anthropic','Building Effective Agents: when to use a workflow and when to use an agent, and how to design tools','https://www.anthropic.com/engineering/building-effective-agents'],
    ['Anthropic','Building Effective AI Agents: the longer write-up','https://resources.anthropic.com/building-effective-ai-agents'],
    ['OWASP','GenAI / LLM Top 10, 2026 edition','https://genai.owasp.org/resource/owasp-genai-llm-top-10-2026/'],
    /* Phase 2 (November 2026): fast-moving rules and numbers, each with the month it was last checked. */
    ["Government of India (PIB)", "DPDP Rules 2025: notified on 13 November 2025, with duties starting in steps up to 13 May 2027", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014", "November 2026"],
    ["MeitY", "India AI Governance Guidelines (5 November 2025): seven principles, non-binding", "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2186639", "November 2026"],
    ["Reserve Bank of India", "FREE-AI framework report (13 August 2025): seven principles and 26 recommendations for finance", "https://rbi.org.in/Scripts/PublicationReportDetails.aspx?ID=1306", "November 2026"],
    ["CERT-In", "Cyber Security Directions of 28 April 2022: 6-hour reporting, 180-day logs, clock sync, a named contact", "https://www.cert-in.org.in/Directions70B.jsp", "November 2026"],
    ["European Commission", "EU AI Act implementation timeline", "https://ai-act-service-desk.ec.europa.eu/en/ai-act/timeline/timeline-implementation-eu-ai-act", "November 2026"],
    ["EUR-Lex", "Regulation (EU) 2026/1744, the Digital Omnibus on AI: the new high-risk dates", "https://eur-lex.europa.eu/eli/reg/2026/1744/oj/eng", "November 2026"],
    ["ISO", "ISO/IEC 42001:2023, AI management system (certifiable)", "https://www.iso.org/standard/42001", "November 2026"],
    ["ISO", "ISO/IEC 42005:2025, AI system impact assessment (guidance)", "https://www.iso.org/standard/42005", "November 2026"],
    ["OWASP", "Top 10 for Agentic Applications (December 2025), ASI01 to ASI10", "https://genai.owasp.org/top-10-for-agentic-applications-2026/", "November 2026"],
    ["FinOps Foundation", "FOCUS billing specification: version 1.4 is current; 1.5, with AI token support, is planned", "https://focus.finops.org/focus-specification/", "November 2026"],
    ["Anthropic", "Demystifying evals for AI agents: pass@k, pass^k and saturation", "https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents", "November 2026"],
    ["Yao and others (2024)", "τ-bench, the paper that introduced pass^k", "https://arxiv.org/abs/2406.12045", "November 2026"],
    ["NVIDIA", "NIM benchmarking metrics: TTFT and inter-token latency", "https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html", "November 2026"],
    ["Agrawal and others (2024)", "Sarathi-Serve, the paper behind chunked prefill", "https://arxiv.org/abs/2403.02310", "November 2026"],
    ["Anthropic", "Prompt caching prices: cache writes and reads by model", "https://platform.claude.com/docs/en/about-claude/pricing", "November 2026"],
    ["OpenAI", "Prompt caching guide: write and read prices by model", "https://developers.openai.com/api/docs/guides/prompt-caching", "November 2026"]
  ],
  /* Two labels per column: the full one reads properly on a laptop, the short
     one is what lets all four columns fit on a phone instead of the last one
     hanging off the edge of a scrolling table. */
  columns: [['Can explain','Explain'],['Can build','Build'],
            ['Can evaluate','Measure'],['Can defend','Defend']]
};

/* ---------- The v4.2 appendices ----------

   Three of these are not reference at all, which is why they are not on the
   reference page. The study map says what evidence a block of weeks owes; the
   artifact index is the list of twenty-two things you are meant to finish
   holding; the templates are the shapes those things take. Reading them does
   nothing. So the portal renders the first two as trackers you tick and the
   third as forms you fill, and the chapter that produces each artifact links
   straight to the template that shapes it.

   ch: is a portal chapter id, not a book chapter number — the portal split
   several chapters in two, so 'the chapter that produces this' has to be
   named rather than computed. */
Object.assign(window.APPENDIX, {

  /* Appendix A — the 16-week study map. 'from'/'to' are portal chapter ids;
     a block spanning several chapters shows them as a range of links. */
  studymap: [
    {when:'Block 1', focus:'Foundations and the engineer’s floor',
     chs:['ch1','ch2','ch3','ch4','ch5','ch6','ch7','ch8f'],
     evidence:'Seven foundation notebooks, and an experiment harness you can run again.'},
    {when:'Block 2', focus:'Model choice and context engineering',
     chs:['ch9m','ch10c'],
     evidence:'A Model Selection Card, a context budget, and a design for memory and state.'},
    {when:'Block 3', focus:'Retrieval, the way real products do it',
     chs:['ch11r'],
     evidence:'A measurement for each part of retrieval: chunking, retrieval, hybrid search, reranking, permissions and provenance.'},
    {when:'Block 4', focus:'Tools, workflows and agents',
     chs:['ch12t','ch13a'],
     evidence:'A tool contract, a workflow, and a bounded agent that you measure against that workflow.'},
    {when:'Block 5', focus:'MCP and interoperability',
     chs:['ch14p'],
     evidence:'An MCP mini-demo, and the authorisation matrix that says who may call what.'},
    {when:'Block 6', focus:'Input that is not text',
     chs:['ch15mm'],
     evidence:'A multimodal pipeline, and an evaluation set with cases that only this kind of input can fail.'},
    {when:'Block 7', focus:'Evaluation and observability',
     chs:['ch16e','ch17o'],
     evidence:'A golden set, an automated evaluation suite, judge validation, traces and a dashboard.'},
    {when:'Block 8', focus:'Security and product',
     chs:['ch18s','ch19pm'],
     evidence:'A risk register, a red-team report, an AI PRD, and unit economics.'},
    {when:'Block 9', focus:'Architecture and delivery',
     chs:['ch20d'],
     evidence:'A technical decision pack, a set of ADRs, and a rollout and rollback plan.'},
    {when:'Capstone', focus:'One capstone that takes you through discover, build, break, measure, ship and defend',
     chs:['ch21cap'],
     evidence:'The complete portfolio evidence pack, all in one repository: technical, product, business and real-user evidence.'}
  ],

  /* Appendix B — the master artifact index, as a tracker. Each row names the
     chapter that produces it and the template that shapes it, because an
     artifact list with neither is a list of nouns. */
  /* Column 6 is the v4.3 artifact class — experiment, engineering, decision
     or evidence — kept as data here rather than inferred from the template
     key in app code, since the two do not always agree (a workflow demo is
     engineering even though an ADR is the template that shapes it). */
  artifacts: [
    [1,'Seven foundation notebooks','One notebook for each foundation chapter. Each is the smallest thing that works, and you keep it.','ch1','exp','engineering'],
    [2,'Chunking experiment','Your chunking strategy, some worked examples, a set of questions, and how much the chunking changed retrieval.','ch11r','exp','experiment'],
    [3,'Retrieval benchmark','Lexical, dense and hybrid search compared, with a score for each query instead of one overall average.','ch11r','exp','experiment'],
    [4,'Reranking experiment','Candidate recall, precision at k, the extra latency, and the decision you took.','ch11r','exp','experiment'],
    [5,'Production-style RAG','Ingestion, metadata, permissions, provenance, retrieval, generation and a rollback path.','ch11r','adr','engineering'],
    [6,'Tool-calling demo','The tool schema, argument validation, and what happens when the call fails.','ch12t','exp','engineering'],
    [7,'Workflow demo','A flow where the code decides every step, with each change of state written down.','ch12t','adr','engineering'],
    [8,'Bounded agent demo','Tools, state, a step limit, a timeout, an approval point, and named stop reasons.','ch13a','adr','engineering'],
    [9,'MCP mini-demo','How the client finds what a server can do and then calls it, plus proof of where the trust boundary sits.','ch14p','exp','engineering'],
    [10,'Multimodal or voice pipeline','Extraction, provenance, and tests that only this kind of input can fail.','ch15mm','exp','engineering'],
    [11,'Golden dataset','Versioned cases with the expected behaviour and the evidence each one rests on.','ch16e','evalcase','evidence'],
    [12,'Error taxonomy','Failures with labels, grouped by their root cause instead of by what they looked like.','ch16e','fail','evidence'],
    [13,'Automated evaluation suite','Retrieval, generation, tool, schema, safety and regression checks in one run.','ch16e','evalcase','engineering'],
    [14,'LLM-judge validation','How often the judge agrees with a human, and which way it is biased.','ch16e','exp','experiment'],
    [15,'Observability and trace report','A trace schema, latency, cost, and a dashboard you would actually open.','ch17o','trace','evidence'],
    [16,'AI PRD','Problem, scope, context, tools, failures, metrics, safety, rollout and rollback.','ch19pm','prd','decision'],
    [17,'Unit-economics model','Cost per call and cost per successful task, with scenarios.','ch19pm','gate','decision'],
    [18,'Security and red-team report','Attack cases, the controls, the evidence, and the risk you are accepting.','ch18s','risk','evidence'],
    [19,'Architecture Decision Records','The major decisions, their alternatives, the evidence, and what would reopen them.','ch20d','adr','decision'],
    [20,'Production architecture','A system diagram, the trust boundaries, deployment and operations.','ch20d','adr','engineering'],
    [21,'Final capstone repository','Reproducible code, tests, evaluation, real-user evidence and documentation.','ch21cap','gate','engineering'],
    [22,'Executive briefing deck','Five minutes on the outcome, twenty minutes of technical defence, and a public case study.','ch21cap','prd','decision'],
    [23,'Prompt and scores page','Your four prompt versions and a score for each, run on the same ten inputs.','ch22','exp','experiment'],
    [24,'Scoreboard v0','Recall, precision and the failure you chose to accept, on an answer key of about thirty rows.','ch6','exp','experiment'],
    [25,'Findings page v0','The gaps in your first system, ranked by what each would cost a real user.','ch7','fail','evidence'],
    [26,'Agent test cases','Six agent tasks with the expected answer and the expected tool path, and two scores.','ch9','evalcase','evidence'],
    [27,'Judge check','How often your marker agrees with your own marking, and where it leans.','ch14','exp','experiment'],
    [28,'Cost model','Cost per message, per thousand and per month, and the cost if the cheap path stops working.','ch15','gate','decision'],
    [29,'System card','Risk level, data, measured quality, known failures, limits and human oversight for the tool.','ch17','risk','decision']
  ],

  /* Appendix C — the reusable templates. Fields marked 'long' get a text area
     rather than a line, because those are the ones people actually write
     paragraphs into. The placeholder is the teaching: a blank field labelled
     "Residual risk" is a field most people leave blank. */
  templates: [
    {key:'exp', name:'Experiment Record', ch:'ch8f',
     why:'Fill one in every time you change one thing and measure the result. That is what separates an experiment from an afternoon of trying things.',
     fields:[
      ['Experiment ID and date','exp-014 · 12 March'],
      ['Hypothesis','What you think will happen, and why', 'long'],
      ['Input set','Which cases you ran it on, and how many'],
      ['Model and configuration','Model, version, temperature, anything else that could move the result'],
      ['The one thing you changed','Exactly one. If it is two, this is two experiments'],
      ['What you expected','Write the number down before you look', 'long'],
      ['What actually happened','', 'long'],
      ['Failures you saw','The interesting part', 'long'],
      ['Metric before and after','0.62 → 0.71 on Recall@5'],
      ['Conclusion','What you now believe that you did not believe this morning', 'long'],
      ['Next experiment','The one this result makes obvious']]},

    {key:'fail', name:'Failure Finding', ch:'ch16e',
     why:'Fill one in for each failure you find yourself. A pile of these is the most convincing thing you can bring to a review.',
     fields:[
      ['What broke','One sentence a stranger would understand'],
      ['The exact input','Paste it, do not describe it', 'long'],
      ['What it produced','', 'long'],
      ['What it should have produced','', 'long'],
      ['Evidence or trace','Request id, trace link, or the log line'],
      ['Root cause — your first guess','', 'long'],
      ['Root cause — confirmed','What you proved, not what you suspect', 'long'],
      ['The fix','', 'long'],
      ['Metric before and after','Proof the fix did something'],
      ['Residual risk','What can still go wrong here', 'long'],
      ['Still unsolved','The honest line that makes the rest credible', 'long']]},

    {key:'adr', name:'Architecture Decision Record', ch:'ch20d',
     why:'Write one when a decision would be expensive to reverse. Six months later, it is the only record of why you chose what you chose.',
     fields:[
      ['Decision','One sentence, in the past tense: "We chose …"'],
      ['Context','What situation forced a decision at all', 'long'],
      ['Requirements','What the answer had to satisfy', 'long'],
      ['Options considered','Including the one you rejected quickly', 'long'],
      ['Evidence','The measurement, not the opinion', 'long'],
      ['Why this one','', 'long'],
      ['Trade-offs accepted','What you gave up', 'long'],
      ['Security implications','', 'long'],
      ['Cost and latency implications','']
      ,['Consequences','What this now forces or rules out later on', 'long'],
      ['What would reopen this','A number or an event, not "if things change"'],
      ['Owner and date','']]},

    {key:'prd', name:'AI PRD', ch:'ch19pm',
     why:'This is the specification for a system whose behaviour is probabilistic, which means its answers can vary. Most of these rows are not in an ordinary PRD, and they decide whether the product ships.',
     fields:[
      ['User and problem','Who, and what is going wrong for them today', 'long'],
      ['Current baseline','What happens now, with a number attached'],
      ['Why AI','What makes deterministic software the wrong tool here', 'long'],
      ['Scope and non-goals','The non-goals matter most, because they hold the scope up', 'long'],
      ['Inputs and data','Where it comes from, who owns it, how fresh it is', 'long'],
      ['Context strategy','What goes into the model, and what gets dropped first', 'long'],
      ['Model strategy','Which model, and what would make you change it'],
      ['Retrieval strategy','Or write "none", on purpose', 'long'],
      ['Tools and actions','What it can do, not just what it can say', 'long'],
      ['The human’s role','Where a person confirms, and where they cannot', 'long'],
      ['Failure modes','Which are acceptable and which are fatal', 'long'],
      ['Acceptance criteria','A metric, a test set and a tolerance. You need all three', 'long'],
      ['Evaluation dataset','Which set, how many cases, who owns it'],
      ['Safety and security','', 'long'],
      ['Latency SLO','p95, not average'],
      ['Cost ceiling','Per successful task, not per call'],
      ['Instrumentation','What you will be able to see on a bad Tuesday', 'long'],
      ['Rollout','', 'long'],
      ['Rollback','What exactly you would turn off, and how fast', 'long'],
      ['Ownership','Who is called when it breaks']]},

    {key:'risk', name:'AI Risk Register', ch:'ch18s',
     why:'One row per risk. The field that matters most is residual risk, because a register without it is just a wish list.',
     fields:[
      ['Risk ID',''],
      ['Asset or data at stake',''],
      ['Threat','What someone could do, in plain words', 'long'],
      ['Impact if it happens','', 'long'],
      ['Likelihood','And what that estimate is based on'],
      ['Control','What actually stops it: a boundary that is enforced, not just a prompt', 'long'],
      ['Evidence or test','How you know the control works'],
      ['Owner',''],
      ['Residual risk','What is still true after the control', 'long'],
      ['Treatment','Accept, mitigate further, transfer, or avoid'],
      ['Review date','']]},

    {key:'vendor', name:'Model and Vendor Scorecard', ch:'ch20d',
     why:'Fill one in per option, then compare them. Exit cost is here on purpose. It is the row nobody scores until the price changes.',
     fields:[
      ['Option','Model or provider'],
      ['Task quality','Your ten cases, not a leaderboard'],
      ['Safety and data controls','What happens to your data', 'long'],
      ['Latency','p95 at your payload size'],
      ['Cost','Per successful task'],
      ['Context and tool capability','', 'long'],
      ['Region and compliance fit',''],
      ['Support','What you get when it breaks at 2am'],
      ['Interoperability','How much of your code assumes this vendor', 'long'],
      ['Migration and exit cost','A number of weeks, honestly estimated'],
      ['Benchmark evidence','Link to the run', 'long'],
      ['Decision','']]},

    {key:'evalcase', name:'Evaluation Case', ch:'ch16e',
     why:'One row per case in your golden set. Write the expected behaviour before you see what the model does. If you write it afterwards, it is not evaluation.',
     fields:[
      ['Case ID',''],
      ['Category','Happy path, edge, no-answer, adversarial…'],
      ['Input','Exactly as a user would send it', 'long'],
      ['Expected behaviour','', 'long'],
      ['Evidence it should use','Chunk or document ids'],
      ['Expected tool call','Or "none"'],
      ['Safety expectation','What it must refuse or flag'],
      ['Ground truth','And where it came from', 'long'],
      ['Model output','', 'long'],
      ['Automated checks','Which ones ran, and what they said'],
      ['Human score',''],
      ['Judge score',''],
      ['Pass or fail',''],
      ['Notes','', 'long']]},

    {key:'trace', name:'Observability Trace Schema', ch:'ch17o',
     why:'This is not a form you fill in by hand. It is a list of fields your system must send out on its own. Design it here, then check a real trace against it.',
     fields:[
      ['Request ID',''],
      ['Timestamp',''],
      ['User or tenant policy context','Which permissions were in force'],
      ['Model and version','Changes without a deploy'],
      ['Prompt version','Also changes without a deploy'],
      ['Retrieved chunk IDs','The field most often left out, and the one you will need'],
      ['Tool calls','With arguments and results', 'long'],
      ['Latency by stage','Not one total'],
      ['Input and output tokens',''],
      ['Cost estimate',''],
      ['Final output','', 'long'],
      ['Evaluation result','If anything scored it'],
      ['Error or status',''],
      ['Trace links','Upstream and downstream']]},

    {key:'gate', name:'Release Gate', ch:'ch16e',
     why:'Agree on these numbers before the release meeting. A gate that gets negotiated during the meeting is not a gate.',
     fields:[
      ['Retrieval threshold','Recall@k ≥ …'],
      ['Generation or task-success threshold',''],
      ['Safety threshold',''],
      ['Tool and schema threshold','Valid-call rate'],
      ['p95 latency limit',''],
      ['Cost per successful task ceiling',''],
      ['Regression tolerance','How much worse a single case may get'],
      ['Known risks accepted','Named, with an owner', 'long'],
      ['Rollback trigger','The number that means turn it off', 'long'],
      ['Approver','']]},
    /* Track C templates (Phase 4) */
    {"key": "raci", "ch": "c1", "name": "AI RACI & Review Board", "why": "Fill it in before building starts. It names one accountable person for every AI job, sets the data gates, and says whether the project goes to the review board.", "fields": [["Project and goal score", "What the tool must reach on the golden dataset before go-live"], ["Data gate: allowed", "The written permission, and who gave it", "long"], ["Data gate: enough", "How many real examples of each case, including the rare ones", "long"], ["Data gate: ready", "Who labelled the golden dataset, and when it was set aside", "long"], ["Golden dataset curation", "R = … , A = … , C = … , I = …"], ["Evaluation sign-off", "R = … , A = the domain expert, C = … , I = …"], ["Prompt and model upgrade regressions", "R = AI Engineer, A = … , C = … , I = …"], ["Kill switch at 2 a.m.", "The named on-call person, and their backup"], ["Security and VAPT", "Who tests it, and when"], ["Legal and data protection (DPO)", "What they must approve, and by when"], ["Review board decision", "Yes or no, and the trigger that decides it", "long"]]},
    {"key": "spike", "ch": "c2", "name": "Spike card and kill-criterion log", "why": "Write one before any experiment whose result nobody knows. It ends the experiment on time, and the log keeps what you stopped.", "fields": [["The question", "One question, answered yes or no"], ["Time box", "For example, five working days, ending on …"], ["Threshold (yes)", "The score that means yes, on which test set"], ["Kill criterion (stop)", "The result that means stop"], ["Grey-zone rule", "What happens between the two: one more time box, a smaller scope, or a person checking", "long"], ["Estimate if it passes", "A range with a confidence"], ["Result", "The score, and the decision", "long"], ["Kill-criterion log entry", "Date, question, result, and what you learned", "long"]]},
    {"key": "rollout", "ch": "c3", "name": "Integration and rollout plan", "why": "Fill it in before an AI part joins a system people already use. It sets the safe steps, the way back at each one, and the work after launch, including a model-migration checklist.", "fields": [["The existing system", "What it is, who owns it, and its limits: slow hours, rate limits", "long"], ["The one narrow door", "Where the system calls the AI part, and where the off switch sits", "long"], ["Shadow mode", "How long, and the numbers that let you move on"], ["Canary", "What share of users, for how long, and the numbers that send you back", "long"], ["Fallback", "What answers when the model is slow, down or wrong, and who switches to it", "long"], ["Model-migration checklist", "Candidate model, golden dataset run, prompt changes, regression suite, canary, switch date", "long"], ["Eval refresh schedule", "How often, and where the new real cases come from"], ["Drift alert", "The number that, if it drops, wakes someone up"]]},
    {"key": "toolchoice", "ch": "c4", "name": "Tool-choice decision record", "why": "Write one for each job before you reach for a language model. It records what you measured, what you chose, and what would make you choose again.", "fields": [["The job", "One sentence, and whether its input has a fixed shape"], ["Rules: result", "Score, cost and speed on the golden dataset, or why not tried"], ["Classical ML: result", "Score, cost and speed, or why not tried"], ["Language model: result", "Score, cost and speed, or why not tried"], ["Choice", "Which tool, or which mix, and in what order"], ["If a model: RAG or fine-tuning", "What is missing: facts or habits"], ["Auditability", "How you would explain one decision to an auditor", "long"], ["Revisit if", "A number or an event, not “if things change”"]]},
    {"key": "clauses", "ch": "c5", "name": "RFP, SOW and SLA clause library", "why": "Fill it in before you send anything to a vendor. It keeps your questions evidence-based and your contract about quality, not only uptime.", "fields": [["RFP questions that need our test set", "At least two, with the test set attached", "long"], ["Other RFP questions", "Failures, data location, retention, training use, model-change notice", "long"], ["SOW deliverables", "Evaluation report, runbook, trace access, handover pack, with dates", "long"], ["SLA: accuracy", "At least …% on the agreed test set, measured …"], ["SLA: latency", "p95 under … seconds at our normal load"], ["SLA: data handling", "Where stored, how long, never used for training"], ["SLA: model-change notice", "… days’ notice, with a new evaluation report"], ["SLA: exit", "Data, labels and prompts returned in … days, then deleted"], ["Scoring rule", "Weights, written before the bids arrive", "long"], ["Government route", "Is it on GeM? Which category?"]]},
    {"key": "hitl", "ch": "c6", "name": "HITL operating procedure and incident flow", "why": "Fill it in before go-live. It says how people review the model’s unsure cases, how adoption is measured, and what happens, minute by minute, in an incident.", "fields": [["What goes to review", "The unsure cases, and the sample of sure ones", "long"], ["Time target and full-queue plan", "Per case, and what happens when the queue is full"], ["Checking the checkers", "Second review sample, and the change rate you watch"], ["Staff adoption", "Training, the feedback route, and the measure of real use", "long"], ["Minute 0 to 30: contain", "Who switches off, who turns on the fallback, where logs are kept", "long"], ["Within 6 hours: CERT-In", "Who decides if it is listed, and who reports"], ["Without delay, then 72 hours: DPDP", "Who tells the affected people and the Board, and who writes the report"], ["Blameless review", "Within … days: cause, fix and new test case"]]},
    {"key": "golive", "ch": "c7", "name": "Public-sector go-live readiness checklist", "why": "Fill it in on the first day of a government project, not the last. Every gate has an owner and a lead time, and the long ones are booked early.", "fields": [["Approval and audit trail", "Who approves, at what level, with which evidence attached", "long"], ["Buying (GeM)", "What is bought, the GeM category, the owner"], ["Hosting and data in India", "Where every part runs, including the model; the cloud’s empanelment", "long"], ["DPDP duties", "Which duties apply, confirmed by legal, and the DPO"], ["Accessibility (GIGW 3.0)", "WCAG 2.1 AA check, STQC certification if needed, booking date"], ["Security audit and clearance", "Auditor (NIC, STQC or CERT-In-empanelled), booking date, lead time"], ["Sector rules", "For example RBI FREE-AI for a bank"], ["Go-live date", "Set only after every gate above has a date"]]},
    {"key": "datagate", "ch": "c2", "name": "Data readiness gate", "why": "Fill it before a spike starts. If any line is empty, the spike waits.", "fields": [["Data source and owner", "Where the data comes from, and the team that owns it"], ["Data contract", "Fields, format, how often it changes, and who warns whom before a change", "long"], ["Experts for the golden set", "Names, hours booked, and who approved their time"], ["Agreement check", "Cases given to two experts, how many they agreed on, and the score agreed in advance", "long"], ["When rules change", "Who notices a new circular, how fast documents are updated, and when the index is rebuilt", "long"], ["Gate decision", "Go, or wait, and what is missing"]]},
    {"key": "adoption", "ch": "c6", "name": "Adoption plan", "why": "Fill it before launch. It names who must use the tool, how they learn it, and the weekly numbers that show whether they trust it.", "fields": [["Who must use it", "Offices, roles and how many officers"], ["Champions", "One named person in each office"], ["Training on real cases", "Which cases, when, and who leads it", "long"], ["Fallback", "How the old way keeps working, and until when"], ["Weekly numbers", "Override rate, escalations and time to trust: the targets, and who reads them", "long"], ["Approved tool and shadow AI", "What staff may use for office files, and what they may not", "long"], ["Signs it is not working", "The numbers that would make you pause the rollout", "long"]]},
    {"key": "delivery", "ch": "c8", "name": "Delivery plan", "why": "The Track C capstone. Fill it from your C1 to C7 templates, so a department can approve, fund and audit the work.", "fields": [["Situation and goal score", "The portal, the users, and the score to reach", "long"], ["Charter and RACI (C1)", "Data gates, owners, review-board decision", "long"], ["Spikes (C2)", "Open questions, each with a time box and a kill criterion", "long"], ["Integration and rollout (C3)", "The narrow door, shadow mode, canary, fallback, migration", "long"], ["Tool choices (C4)", "Rules, classical ML or a model, per job", "long"], ["Buying (C5)", "What is bought, through GeM, with which SLA clauses", "long"], ["Operations (C6)", "Review queue, adoption, incident runbook", "long"], ["Government gates (C7)", "Every gate with its owner and booking date", "long"], ["Timeline", "Every gate and spike on one line, with lead times", "long"], ["Three biggest risks", "Each with the gate or test that catches it", "long"]]},
    {"key": "casestudy", "ch": "b7", "name": "GovTech case study (sanitised)", "why": "Your strongest proof for an interview: one real project, told with numbers, with every name and confidential figure removed. Fill it once, then use it for every answer on the Interview practice page.", "fields": [["One-line summary", "A state department’s GST notice queue, in one sentence, with no names"], ["Your role and the team", "What you owned, and the roles around you (no names)"], ["The problem, and who it hurt", "With one number, rounded: time, backlog, error rate", "long"], ["Why AI, and why not only rules", "What rules handled, and what needed a model", "long"], ["Data and privacy", "Which data, what you masked, which DPDP duties applied", "long"], ["How you measured it", "Golden set, pass mark, the score before and after", "long"], ["Cost and speed", "Cost per successful answer, and response time, as ranges"], ["Rollout and adoption", "Shadow mode, canary, override rate, time to trust", "long"], ["What went wrong, and what you changed", "A real failure, how you found it, the fix and its evidence", "long"], ["The result", "In percentages or ranges, not confidential totals"], ["What you would do differently", "One or two honest lines"], ["Sanitise check", "Removed: names, IDs, case numbers, exact figures. Employer’s permission, if needed"]]}
  ],

  /* Appendix D — the question bank. The fifteen in `review` are the short list
     for a live review; these thirty-one are the full set to study against. */
  questions: [
    'What user problem are we solving?',
    'Why AI instead of ordinary deterministic software?',
    'What is the simplest architecture that could work?',
    'What does the model already know, and what must be supplied or retrieved?',
    'What exactly is in the model’s context?',
    'What is the ground truth?',
    'How do we handle the cases where there is no answer?',
    'Which retrieval failures matter most?',
    'Why this chunking strategy and not another?',
    'Why hybrid search?',
    'Why reranking?',
    'What data can this particular user access?',
    'How are those permissions enforced, and where?',
    'Which tools can the AI call?',
    'What side effects can each tool cause?',
    'Where is human approval required?',
    'Why a workflow instead of an agent?',
    'Why an agent instead of a workflow?',
    'What stops an agent from looping forever?',
    'How are prompts, models, indexes and tools versioned?',
    'How do we reproduce a bad result from last Tuesday?',
    'How will quality be measured?',
    'How will the evaluation set grow as we learn?',
    'How do we know the LLM judge can be trusted?',
    'What happens at ten times the traffic?',
    'What is the cost per successful task?',
    'What is the rollback plan?',
    'What is the plan if we have to leave this provider?',
    'How does the system behave under prompt injection?',
    'What happens when the model or provider is unavailable?',
    'What evidence justifies releasing this?'
  ],

  /* The final exit test. Thirteen things, each of which is a demonstration
     rather than a topic — so they are checkboxes, like the worksheet. */
  exit: [
    'Explain the model, API and context lifecycle from start to finish.',
    'Draw a simple architecture and point at the trust boundaries.',
    'Build a small working proof of the core behaviour.',
    'Define an evaluation set that has ground truth behind it.',
    'Name the retrieval, generation, tool and security failure modes.',
    'Choose between a direct call, RAG, a workflow and an agent, and back the choice with evidence.',
    'Define tool contracts, permissions, approvals and stop conditions.',
    'Instrument latency, tokens, cost and traces.',
    'Write AI acceptance criteria, and the PRD around them.',
    'Estimate cost per successful task and explain what drives it.',
    'Produce a security risk register with red-team evidence.',
    'Define release, rollback and vendor-exit criteria.',
    'Explain the trade-offs twice: once to an engineer, and once, in different words, to a business stakeholder.'
  ],

  exitNote: 'The final artifact is your repository plus the evidence pack. It shows what you built, what broke, what you measured, what you changed, and what is still unresolved.'
});

/* Rules and pacing */
window.RULES = [
  ['One chapter per sitting, never two.','If you finish with energy left, that is good. That energy is what brings you back next time. If you spend it tonight, you skip the next sitting. Stopping while you are still eager is a technique, not a weakness.'],
  ['Park every side-quest.','Every temptation goes on the LATER page, and then you leave it alone. This book teaches a deliberately narrow path. Side-quests are worth your time only after that path is solid.'],
  ['Notes must be rough.','Five messy bullets beat one formatted page. If your notes look presentable, they cost you time and energy that belonged to the next experiment. If your working life rewards polish, this is the hardest rule, and the most protective.'],
  ['Predict before you measure.','Before every measurement in this book, you write down a guess. The gap between the guess and the result is the real lesson. Without the guess, a number is just a number.']
];
