/* Part IV — The decisions that stay yours (Chapters 19–20)

   Parts I to III build a system and the instruments to judge it. These two
   chapters cover the two decisions that survive every rebuild of it: what you
   change when it is not good enough, and what the user sees when it is wrong.
   Neither one is an engineering decision. */

window.PART4 = [
{
  id:'ch185', num:18.5, part:4, curriculumTier:'selective', phase:2, prerequisites:['ch18','ch6'], nextUnits:['ch20d','b1'], minutes:30, labs:[],
  title:'Build or buy: comparing a vendor with your own build',
  concept:"Before you build the next part of the guard, someone will say that a vendor already sells it. Price and a good demo are what people usually decide on, and both matter less than they seem. You test the vendor with your own answer key, work out the cost of both options over two years, and write down what would change your mind.",
  needs:[
    ['A spec that describes a measured range','So you can say what “good enough” means before you compare options.',18],
    ['You can measure retrieval yourself: how well the system finds the right page','So you can test a vendor, instead of trusting a demo.',6]
  ],
  takeaway:[
    "Run the same evaluation on the vendor and on your own build, so that you compare like with like.",
    'Say what you are really buying. It is usually not the model.',
    'Write down what would make you change your decision later. Do it before you decide.'
  ],
  story:[
    ['c','Before you start','No new setup. Bring the acceptance criteria from Chapter 18 and the answer key from Chapter 6.'],
    ['p',"In the story, a vendor called VaultLeaf sends two people to Sahaj. Their product finds and hides private data, it can be running in three weeks, and the demo is impressive. A founder asks why the team is still building. You have a spec, a cost model and an answer key, so you can answer with evidence."],
    ['p',"Before you compare, be clear about what is for sale."],
    ['key',"You are rarely buying the model, because most vendors use the same models. You are buying the connectors (the links to your other systems), the permissions, the audit trail, the support contract, and someone else handling incidents."],
    ['c','You already know this','Testing a vendor on your own answer key is a technical check with your own test cases, not the vendor’s demo data. The exit clause (the rule for leaving the contract) is the question every tender should ask: what would it take to leave?'],
    ['h','Test the vendor with your answer key'],
    ['p',"A demo shows the cases the vendor chose. To see what the product can really do, you need a test the vendor did not design, and you have one."],
    ['do','Run your answer key on the vendor',[
      ['p',"Ask for a trial. Run your answer key through it, and grade the answers yourself. Use your messages, not the vendor’s demo examples."],
      ['x','The result is usually worse than the demo, and better than you feared. The question with no answer in the documents, and the question in a second language, usually show the biggest gap. Vendors rarely work on those.'],
      ['c','Tip','You are the only person in the negotiation who can run this test, because only you have the answer key.']
    ]],
    ['h','The questions that decide it'],
    ['p',"The score tells you how good the product is today. Four more questions tell you whether you can live with it."],
    [
      'tb',
      ['Question','Why it matters'],
      [
        ['Is this the heart of the product, or a supporting piece?','If your product exists to do this, you must own it. If it is supporting plumbing, buying is usually right.'],
        ['How often will it need to change?','Something you adjust every week on your own data is hard to buy. Something that stays the same is costly to build.'],
        ['Who handles incidents at 2am?','A real cost that people often leave out. It is often bigger than the licence fee.'],
        ['What if the vendor is bought by someone else, or shuts down?','Ask what you would need to leave, and how long it would take. If nobody can answer, count that as a risk.']
      ]
    ],
    ['p',"Those questions show what kind of decision it is. Now put numbers on it."],
    ['do','Cost both options over two years',[
      ['p','Write the two-year cost of each option. For building, count the Chapter 15 costs. Also count what people forget: testing, the person who keeps it running, and running the migration tests again each time the model underneath changes.'],
      ['x',"Building usually costs two to four times your first guess. The option you buy often has a price rise at the next tier that nobody has read. Find both before you decide."],
      ['p','Then add how long each option takes to reach a user. A build that costs less over two years but arrives six months later can still be the wrong choice.']
    ]],
    ["h", "A smaller model taught by a bigger one"],
    ["p", "Between buying the biggest model and training your own there is a middle path. In <strong>distillation</strong>, a big model answers many examples of your task, and a small model is trained to copy those answers."],
    ["p", "The small model can then do that one task faster and more cheaply, and it can run on your own servers. It will be worse at everything else, so it suits a narrow, steady job, such as finding ID numbers in complaints."],
    ["n", ["Check the big model’s terms first. Some providers do not allow their answers to be used to train another model.", "Test the small model on the same answer key, never on the big model’s own answers.", "Plan to repeat it when the task changes, because the small model learns nothing new by itself."]],
    ["key", "Distillation buys speed and cost for one narrow task. Use it after the task is stable and measured, not before."],
    ["q", "I635"],
    ["c", "Last verified: November 2026", "Hinton, Vinyals and Dean (2015), “Distilling the Knowledge in a Neural Network”, arXiv:1503.02531. For whether you may train on a provider’s answers, read that provider’s current terms of use."],
    ['h','Decide what would change your mind'],
    ['p',"You now have a score, four answers and two costs, so you can choose. A choice like this is rarely final. Before you make it, say which new facts would make you reverse it."],
    [
      'try',
      {"id": "ch185-flip", "mins": 5, "min": 50, "about": "project", "log": "Build, buy or partner", "bg": "Write now which new facts would make you switch, while you are still calm about the choice.", "task": "Write what would change your mind, in both directions.", "f": [["I would switch to buying if"], ["I would switch to building if"], ["The date I will check again"]], "after": "Writing this before you decide keeps your mind open to the facts. Common reasons to switch to buying: one person ends up doing all the upkeep, or the thing turns out to be common to everyone. Common reasons to switch to building: the vendor’s plan moves away from what you need, the price rises at the next tier, or the “plumbing” is why customers choose you. Put a date on when you will look at it again."}
    ],
    ['c','Tip','A mix is often a good answer: buy the plumbing, and build the part that makes your product different. For example, use a vendor’s connectors and permissions, but keep your own search for the right page and your own testing.'],
    ['p',"Test the vendor on your own answer key, cost both options over two years, and write down what would change your mind. For some part of the guard, the honest answer will probably be to buy."]
  ],
  capstone:{
    title:'Recommend what to build yourself and what to buy',
    brief:"For some parts of the guard there is a ready-made product, and for others there is not. You now know how to run the same test on both, and what you are really buying. Use that on two parts of Bharat Privacy Guard, recommend build or buy for each, and write down what would change your mind.",
    where:'This task is mostly writing. Test each option on your answer key, in a notebook if the option has code. Write your recommendation in the notes box below. Short version for the route, about 20 minutes: steps 1, 3 and 6.',
    steps:[
      'Pick two parts of the tool: the pattern checker and the name-and-place finder. For each part, write one line on what it must do. Then say whether it is the heart of your product or a supporting piece.',
      "For the pattern checker, compare your own rules with a ready-made library such as Presidio’s recognisers (a library is code someone else wrote). For the name-and-place finder, compare a ready-made model that knows many languages with one you would train or adapt yourself. Run each option on your answer key. Put the results in one table: quality on English, Hindi and Hinglish, speed, cost and effort.",
      "Work out the cost of each option over two years. Count testing, upkeep and the time spent on incidents (when something breaks), not only the first build.",
      'For each option you buy, write what you would need to leave it later, and how long that would take.',
      'Write what you are really buying. It is often updates, support, and someone else carrying the blame when it breaks. It is often not the model itself.',
      'Write your recommendation for each part in two sentences. Add the two things that would reverse it, and the date you will look at it again. Write these before you decide, not after.'
    ],
    done:[
      'A table that shows the options for each part, tested on the same answer key.',
      'A two-year cost for each option, with upkeep and testing counted.',
      'A note on what it would take to leave each option you buy.',
      'Two recommendations, each with the two things that would reverse it and a review date.'
    ]
  }
},
{

  id:'ch19', num:19, part:4, curriculumTier:'selective', phase:2, prerequisites:['ch14','ch6'], nextUnits:[], minutes:30, labs:['costmodel'],
  title:'Fine-tuning or not: choosing what to change',
  concept:"When the guard misses names, somebody will say, “let us train our own model.” Sometimes that is right. In this chapter you learn the four things you can change: the instructions, the evidence, the training, or the model itself. You sort real failures by cause, match each to the change that fixes it, and work out what training really costs.",
  needs:[
    ['A failure taxonomy, with counts','You cannot pick a fix until you know what is going wrong and how often.',14],
    ['A test set you trust','Without one, you cannot see what any change in this chapter really did.',6]
  ],
  takeaway:[
    'Name the four things you can change, and say what each one really fixes.',
    'Say why fine-tuning (coaching the model on many examples) is the wrong tool for “it does not know our new policy”.',
    'Say what you must have before you can answer the fine-tuning question.'
  ],
  red:['Reaching for fine-tuning to fix a knowledge gap','Choosing a fix before naming the failure'],
  capstone:{
    title:'Answer a proposal to fine-tune a model, using evidence',
    brief:"Someone proposes to train a small Indian-language model to improve the guard’s name-and-place finder. It sounds like the serious choice. Now decide, using your failure list and your answer key, whether it is the right one, and write a reply that a founder can act on.",
    where:'This task is written, with no code. Use the failures you collected in earlier chapters and the numbers you already measured. Write your answer in the notes box below. Short version for the route, about 20 minutes: steps 1, 2 and 3.',
    steps:[
      'Collect twenty real failures from your tool. Take them from the failure taxonomy you made in Chapter 14.5.',
      'Sort the twenty into the four kinds from this chapter: the model did not know something, the instructions were unclear, the right information was not found, or the format was wrong.',
      'Count each kind. The counts often settle the question before any technical argument starts.',
      "For the biggest group, name the cheapest change that would fix it. Say why it costs less than fine-tuning.",
      'Work out the real cost of the fine-tuning proposal, with cost per query too. Count preparing the data, training, testing, and doing all of it again each time the base model (the model you start from) changes.',
      'Write a one-page answer to the person who proposed it. Use the failure counts as your main reason. Say what evidence would change your mind.'
    ],
    done:[
      'Twenty real failures sorted into the four kinds, with a count for each.',
      "The cheapest fix for the biggest group.",
      'A cost for fine-tuning that includes doing it again and again.',
      'A one-page answer that also says what evidence would change your advice.'
    ]
  },
  story:[
    ['c','Before you start','You do not need a notebook for this chapter. Open your list of failure types from Chapter 14.5. Or collect ten real answers from an AI feature you use every day.'],
    ['p',"In the story, one founder wants to buy from VaultLeaf and the other wants Sahaj to train a model of its own. You dealt with the first idea in the last two chapters. This chapter deals with the second. In most companies it arrives as a question in a roadmap review: <em>should we fine-tune?</em>"],
    ['p',"The question often comes before anyone has said what is wrong. Saying yes gives the team a quarter of work, and saying no can sound like you lack ambition. A good answer starts with the failures you listed in Chapter 14.5."],
    ['h','Four things you can change'],
    ['p',"Say an AI feature is not good enough. What can you change? There are four things. You can change <strong>the instructions</strong>. You can change <strong>the evidence you give the model</strong>. You can change <strong>the model’s training on your own examples</strong>, which is called fine-tuning. Or you can change <strong>which model you use</strong>."],
    ['p',"The order of that list matters. A failure from Sahaj’s help assistant shows why."],
    [
      'pred',
      {id:'ch19-lever',
       rows:3,
       ph:'Which one, and why',
       ask:'Your assistant says, sounding sure, that the refund window is 30 days. The right number, published last month, is 45. Which of the four changes fixes it? And which will people in a meeting room usually suggest?',
       reveal:'Better evidence. The system does not have the current policy, so it makes up a likely number from its training, as Chapter 2 showed. A meeting often suggests fine-tuning, because “teach the model our policies” sounds right. But a fine-tuned model must be trained again each time the number changes. It also cannot show the user where 45 came from.',
       then:'This is one of the most common wrong diagnoses in the field. It costs a lot because the wrong answer sounds so sensible.', "ladder": [["Better evidence is not ready for two weeks. What can you do for customers in the meantime?", "Show the source next to the number and let a person confirm it, or send that question type to a person. Do not let it answer alone until the evidence is fixed."]]}
    ],
    ['p',"Here are all four changes side by side. The last two columns show what each change cannot fix, and how hard it is to undo."],
    [
      'tb',
      ['What you change','What it really fixes','What it cannot fix','Cost to try, and to undo'],
      [
        ['Instructions','How the answer looks, the tone, when to say no, and how the task is put','Missing knowledge, and real limits in thinking','Minutes to try, and undone at once'],
        ['Evidence','Knowledge that is missing, changing or private, and showing where an answer came from','Problems with behaviour and format','Days to try, and undone by rebuilding the index (the card catalogue)'],
        ['Training on examples','The same shape and style every time, cheaply, and a small model doing one job well','Facts that change, and bad search for the right page','Weeks to try, plus upkeep for as long as it lives. You cannot undo it, only train it again'],
        ['A different model','How deeply it thinks, speed, and cost per question','Bad evidence. A better model only thinks better about the wrong page','Hours to try, but every number you measured must be measured again']
      ]
    ],
    ['q','I138','I139'],
    ['h','Find out what kind of failure it is'],
    ['p',"So the first question is not “which fix?” but “what kind of failure is this?”. There are four kinds, and each points to its own fix."],
    [
      'l',
      ['<strong>It does not know.</strong> The answer is missing, old or made up. The fix is better evidence, with versions for your documents (Chapter 12).',"<strong>It knows, but behaves wrongly.</strong> The facts are right, but the look, tone or rule-following is wrong. Fix the instructions first. Then require a fixed format (Chapter 8). Fine-tune only if those stop helping.",'<strong>It cannot work it out.</strong> The task needs many steps of thinking, sums that depend on each other, or real doubt. The fix is to use reasoning (a model that thinks on rough paper first) or a stronger model (Chapter 11).','<strong>It is right but too costly.</strong> It is too slow or too expensive at your volume. The fix is a smaller model, or a cheap-first cascade: the cheap model tries first, and the costly one helps only when needed (Chapter 15).']
    ],
    ['p',"Now do this with the failures you wrote down."],
    ['do','Sort real failures into the four kinds',[
      ['p','Next to each failure, write one letter: <strong>K</strong> (does not know), <strong>B</strong> (behaves wrongly), <strong>R</strong> (cannot work it out) or <strong>E</strong> (too expensive). Pick one letter even when it is hard. The hard ones teach you the most.'],
      ['x',"The result is usually lopsided. Most real failure lists are mostly K and B. That is why better search, and better instructions, bring most of the gain in most products. It is also why fine-tuning proposals often do not deliver."]
    ]],
    ['key','Fine-tuning teaches behaviour, not facts. If the complaint is “it does not know our policy”, fine-tuning is the wrong tool. It is like coaching a student’s handwriting when the problem is a missing textbook.'],
    ['q','I140'],
    ['p','See what this diagnosis needs: a named failure with a count behind it. That is your Chapter 14.5 list. Without it, the talk becomes a contest of opinions, and the most senior opinion usually wins.'],
    [
      'try',
      {"id": "ch19-diagnose", "mins": 6, "min": 60, "about": "known", "bg": "Practise on one wrong answer from the guard or the help assistant.", "task": "Work out what kind of failure it was, and the right fix.", "f": [["What I saw"], ["Which of the four kinds it is"], ["The fix"], ["The number that would show it worked"]], "after": "Sorting is the hard part, because failures often look alike. “It gave a confident wrong figure” could be any of the four until you check what was found. If the right page was found and misread, it is behaviour or reasoning. If the wrong page was found, only better search helps. If the right page is not in the documents at all, that fix comes before everything else in this course. The measurement matters too. “Retrieval finds the right page 9 times in 10 instead of 6” can be checked. “It feels better” cannot."}
    ],
    ['h','What fine-tuning really costs'],
    ['p',"Some of your failures may be of the kind that training does fix. It has real benefits. First, <strong>consistency</strong>: the same shape and tone across thousands of answers, more steadily than instructions can give."],
    ['p','Second, a <strong>small model can do one narrow job</strong> about as well as a big one, and that saves a lot of money. Third, it teaches habits that are hard to explain but easy to show, such as house style.'],
    ['p',"The catch is that proposals leave out the costs. Each one is a promise you have to keep. Someone must make the training examples and <em>keep them up to date</em>. You need a test set first, or you cannot tell if it helped. You must train again each time the base model is retired, as in Chapter 18. And your gain now lives inside one provider’s system, not in your prompt and your index."],
    ['do','Work out the cost of a fine-tuning proposal',[
      ['p','Take the likeliest fine-tuning candidate from your list. Write the full cost, not just the training bill. How many labelled examples does it need? Who writes them? Who keeps them up to date when the product changes? What test proves it worked? And what happens to all of it when the base model is retired in eighteen months?'],
      ['x','The total is several times the number on the vendor’s pricing page. You also get a list of owners. A fine-tuning proposal with no named owner for the training data will slowly rot.']
    ]],
    ['q','I141'],
    ['h','Try a smaller model'],
    ['p',"Training is often proposed to save money. There is a cheaper way to do that, and teams rarely test it: <strong>going smaller</strong>. A smaller, faster model can cut the cost of a feature that runs many times a day."],
    ['p',"Small models do well on jobs that are narrow, repeated many times and short on waiting time. Estimate what that could save you."],
    ['do','Estimate the saving from a smaller model',[
      ['p','Pick the narrowest task in your product that runs the most often, such as routing (sending a request to the right place), sorting into groups, pulling out fields, or a short summary. Estimate its share of all your queries. Then use the cost model below to work out what it would cost on a model one or two tiers cheaper.'],
      ['x','This is often the biggest single saving, and it hides in the dullest part of the product. Most teams never test it.']
    ]],
    ['lab','costmodel'],
    ['q','I143'],
    ['c','Tip','Work in this order: instructions, then evidence, then a different model, then fine-tuning. Measure after each one. You can undo the first three in hours or days, so ruling them out is cheap. Changing the model means every number must be measured again, so run your answer key after each switch. Fine-tuning ties you to upkeep for as long as the feature lives.'],
    ['h','Summary'],
    ['p',"Name the failure before you pick a fix. Most failures are about missing knowledge or wrong behaviour, and those cost less to fix than training does. Fine-tuning has real uses, but its cost lasts as long as the feature does."],
    ['key','Without a test set you cannot see the effect of any of the four changes. A team with an answer key can settle “should we fine-tune?” in a week. A team without one cannot settle it at all.'],
    ['q','I142'],
    ['p',"All four changes make the guard wrong less often. None of them makes it right every time."]
  ],
},
{

  id:'ch20', num:20, part:4, curriculumTier:'selective', phase:2, prerequisites:['ch8','ch11','ch18'], nextUnits:['ch205','ch19pm'], minutes:30, labs:[],
  title:'Designing for wrong answers: evidence, confidence and refusals',
  concept:"Say the guard is right ninety times out of a hundred. Farah wants to know what to tell her team about the other ten. In this chapter you decide what the screen shows when the tool is sure, unsure, unable to answer, or switched off. You also design a quick way to correct it, because corrections are how it gets better.",
  needs:[
    ['A required quote makes checking cheap',"A quote is more use than a confidence number.",8],
    ['Users notice the slow responses',"They notice the slowest ones, not the average response time.",11],
    ["A kill switch is not a rollback","Rolling back code does not undo behaviour that both versions share.",18]
  ],
  takeaway:[
    "Test for sycophancy: questions with a wrong claim, and push-back on a right answer.",
    'Say how a feature that is wrong 1 time in 10 can still be trusted.',
    "Say what to do with a confidence score (a number for how sure the model says it is), and why showing it as a number is usually wrong.",
    'Say what must sit underneath a kill switch, so that it can really be used.'
  ],
  red:['An uncertain answer shown with a certain interface','Citations that do not open the passage','A feedback button that collects nothing usable'],
  capstone:{
    title:'Design the four answers the tool can give',
    brief:"The guard must behave differently when it is sure, unsure, unable to decide, or switched off. If all four look the same, Farah’s agents cannot tell a wrong answer from a right one. Now you design the four states for Bharat Privacy Guard and write the real words on the screen.",
    where:'This task is written, with no code. Draw your design on paper. Time one correction with a stopwatch. Write your design in the notes box below. Short version for the route, about 20 minutes: steps 2, 3 and 5.',
    steps:[
      'Pick an AI feature you use every day. Write what it shows when it is sure, when it is unsure, when it is wrong, and when it cannot answer.',
      'Now design the four states for Bharat Privacy Guard. One: found and removed, and it is sure. Two: found, but unsure. Three: removed by mistake (a false alarm). Four: unable to decide. For each state, write three things: what the developer’s program receives, what the end user sees, and what each of them can do next.',
      'Design the “unable to decide” state as a real road to a person, not a dead end. Say who the person is and how long they take.',
      'Decide what the tool shows when it is only half sure. The doubt should be easy to see, but not noisy. Do not show a bare confidence number.',
      'Time one correction from start to finish. Start the clock when a user sees that a harmless word was hidden. Stop it when the rule is fixed. Count every step and every hand-off (one person passing the job to another).',
      'Write down which of the four states your design mixes into one screen, and what that costs the user.'
    ],
    done:[
      'All four states written out, including what each person can do in each one.',
      'The “unable to decide” road to a real person.',
      'The correction path (the steps a user takes to fix a wrong answer), timed from start to finish, with the slowest step marked.',
      'The state your product handles worst, and the first thing you would change.'
    ]
  },
  story:[
    ['c','Before you start',"You don’t need any code for this chapter. Pick an AI feature you use every day. You study that one first, and then design the guard’s screens."],
    ['p',"In the last week of August, Farah stands at the door of the glass room with one question. If the guard is right nine times out of ten, what should she tell her team about the tenth time? Everything you have done so far makes the model right more often. This chapter is about the times it is still wrong."],
    ['p',"No amount of engineering takes those mistakes to zero. So what the screen does with them decides whether people can use the tool."],
    ['p',"This is a design choice, and it belongs to you as the product owner. An engineer can tell you that a confidence score exists. You decide what the agent sees when that score is low."],
    ['key','Do not show an unsure answer on a screen that looks sure. Many AI features feel unreliable not because they are less right, but because a wrong answer looks exactly like a right one.'],
    ['p',"Four things decide whether people trust a tool that is sometimes wrong: it shows its evidence, it handles the wait well, it acts on its own doubt, and it is easy to correct."],
    ['h','1. Show the evidence'],
    ['p',"Start with the evidence. If a user can check a claim in a few seconds, a wrong answer costs much less. That is why you made the model give its source in Chapter 8.5."],
    ['p',"A citation that names a document but does not open it is worse than nothing. It looks checkable, but the user cannot check it. They only find out when it matters."],
    ['q','I144'],
    ['p',"See how well-known products do on this."],
    ['do','Audit an AI feature you use every day',[
      ['p','Pick one, such as a search assistant, an email writer or a coding helper. Ask it something it will get wrong, something at the edge of what it knows.'],
      ['p','Then answer four questions in writing. Could you check the claim, and how many seconds did it take? Did the screen show the wrong answer any differently from a right one? What could you do about it? What happened to your correction?'],
      ['x','Most well-known products fail at least two of the four. Write down which ones. Your users will judge your feature by the same measure.']
    ]],
    ['h','2. Design for speed'],
    ['p',"Checking takes a moment, and so does waiting. In Chapter 11.5 you learned to stream an answer, so that something appears early. That works well for paragraphs, because half a paragraph is already useful."],
    ['p',"It does not work for everything. Picture a number that shows up and then changes while the answer is still being made. The user has already read it, and may have acted on it. The guard has the same problem, so it shows nothing until its check is finished."],
    ['q','I145'],
    ['h','3. Use confidence to choose behaviour'],
    ['p',"The guard also needs a way to act on its own doubt. In Chapter 8.5 you gave it the answer “not sure”. Many models can also give a confidence score, and it is tempting to show that number. Before you read on, think: what would you do with it?"],
    [
      'pred',
      {id:'ch20-conf',
       short:true,
       ph:'What you would do with it',
       ask:'Your model gives a confidence score with every answer. What should the screen do with it?',
       reveal:'Use it to decide what the product does. Do not show it as a number. A percentage next to an answer asks the user to judge what they cannot judge. The model’s own sureness is often off. Kept inside, the score can pick the action: answer now, show evidence first, ask a question back, or pass the case to a person.',
       then:'Turn confidence into screen choices. Use a box the user can edit instead of a fixed one. Use a draft instead of a sent message. Use a question instead of a guess.', "ladder": [["Which action do you choose for a score just under your limit, and why not the one for a score well below?", "Show the evidence first, or ask a question back. A near-miss may well be right, so a person is not needed yet; a score well below is where the case goes to a person."]]}
    ],
    ['q','I146'],
    ['p',"Now write all of this down as screens."],
    ['do',"Write the four states of one feature",[
      ['p',"Take the guard, or another feature you own. Write what the user sees in four states: a sure answer, an unsure answer, a refusal, and the AI turned off. Write the real words on the screen."],
      ['x','The third and fourth states are the hard ones, and most specs (the written plan for a feature) leave them out. If you cannot write them, the product does not have them. It just does whatever the code happens to do.']
    ]],
    ['h','4. Make correcting it easy'],
    ['p',"When the tool is wrong and an agent notices, what they do next is your most valuable data. Most products throw it away. A thumbs-down says something was wrong, but not what."],
    ['p','A good correction path does three things. It captures what the user expected <em>instead</em>. It keeps the evidence the system used. And it is faster than giving up and doing the task by hand. If correcting takes longer than doing it by hand, nobody corrects. Then an empty feedback table looks like happy users.'],
    ['q','I147'],
    ['do','Time a correction',[
      ['p','Use a clock. How long does it take to fix a wrong output, compared with doing the whole task by hand? Do it three times.'],
      ['x','If fixing is slower, your feedback table will stay empty, and you may read that as happy users. This one measurement explains most “our users never give feedback” complaints.']
    ]],
    ['c','Example','Take two products with the same model and the same retrieval. One saves a thumbs-down. The other saves the answer, the chunks and the question. It also asks “what did you expect instead?” In two weeks, the second has a list of real failure types and a roadmap from its own traffic. The first has a falling number and no idea why.'],
    [
      'try',
      {"id": "ch20-correct", "mins": 6, "min": 60, "about": "project", "bg": "The guard will sometimes hide the wrong thing, such as an order number. Design a quick way for an agent to put it right.", "task": "Design what happens when a user corrects it.", "f": [["What the user does"], ["What we save"], ["Time it takes, against doing it by hand"], ["The test case it gives us", "This message … should give …"]], "after": "A good design makes fixing the fastest choice. Let the user edit the output right there, and treat the edit as the feedback. They were going to fix it anyway, so it costs them nothing, and you learn the right answer exactly. Save the question, the evidence, the output and the fix together. Without the evidence, you cannot tell if finding the page or writing the answer broke. Chapter 19 needs that difference."}
    ],
    ['h','Design the refusal'],
    ['p',"One of the four states deserves more care than the others. Every system looks good when it works. Trust is built on the screen that says <em>I do not have that</em>, and many AI products design it last, or never."],
    ['key','A system that says “I cannot answer this” and shows a way to a person earns more trust than one that always gives something. People judge a system partly by its refusals. A feature that never refuses teaches users that its sureness means nothing.'],
    ['q','I148'],
    ["c", "Adding this to an existing product?", "In an existing product, the safest wrong-answer design is often the old behaviour. Keep it as the fallback, and show the AI answer only where it has proved itself in a canary; <a href=\"#/ch/c3\">C3</a> covers this."],
    ["h", "Sycophancy: when the model agrees too easily"],
    ["p", "Refusing is hard for a model for one more reason. Models learn partly from what people rate highly, and people rate agreement highly. So a model tends to agree with the user. This is called <strong>sycophancy</strong>. Ask “Isn’t the deadline 30 days?” and it may say yes, even when the policy says 15."],
    ["p", "It is most dangerous when the user is confident and wrong, or when they push back. A model that gave the right answer can drop it after one “Are you sure?”."],
    ["l", ["<strong>Test it.</strong> Add test questions that contain a wrong claim, and questions where the user pushes back on a right answer. Count how often the model gives in.", "<strong>Ground it.</strong> Tell the model to answer from the source, and to say politely when the user’s claim does not match it.", "<strong>Do not ask it to grade itself.</strong> “Is this answer correct?” invites a yes. Check against the source or a fixed answer key instead."]],
    ["key", "A model that agrees with every user will agree with the wrong ones. Test with confident, wrong questions before your users find them."],
    ['h','What happens when the AI is off'],
    ['p',"The last state is the one where the AI is off. In Chapter 18 you planned a kill switch for the guard."],
    ['p','A kill switch can only be used if something works underneath it. That could be search without written answers, a form without the AI filling it in, or a queue without the AI sorting it. If turning the AI off leaves a blank screen, the switch only swaps one failure for another.'],
    ['q','I149'],
    ['p',"A tool earns trust by showing its evidence, handling the wait, acting on its own doubt and making fixes easy. Add a refusal that leads to a person, and something useful to fall back on. Farah now has an answer for her team. The founders are still waiting for theirs, because nobody has shown that the guard helps Sahaj."]
  ],
},
{
  id:'ch205', num:20.5, part:4, curriculumTier:'selective', phase:2, prerequisites:['ch14','ch20'], nextUnits:[], minutes:25, labs:[],
  title:'Measuring business impact: designing a pilot',
  concept:"The guard is measured, priced, approved and designed for its mistakes. All of that can be true and still change nothing for Sahaj. In this chapter you find the slow part of the work, and plan a small, fair trial with one business number, a comparison, and a result that would count as failure.",
  needs:[
    ['You can measure the system',"That means recall, precision, judges and per-category scores.",14],
    ['The screen has four states',"What the user sees decides if the quality reaches them.",20]
  ],
  takeaway:[
    "Write a metric contract, with a counter-metric, before the pilot starts.",
    'Design a pilot that could really show the feature did not help.',
    'Name the one number the business cares about, and say how the feature would move it.',
    'Explain why a system that scores well in tests can still bring no business gain.'
  ],
  story:[
    ['c','Before you start',"You don’t need any code for this chapter. Bring your numbers for the guard, and know who would pay for it."],
    ['p',"So far you have measured the system itself. Does it find the private details? Can the judge be trusted? Is the sorter right in each category? All of that is needed."],
    ['p',"The founders fund the guard, and they ask something else: did it help? In the story, the tool works in the trial and nothing changes, and the team has to find out why. This chapter helps you plan a trial that can answer the question either way."],
    ['key','A system can be right 94 times out of 100 and still change nothing. Maybe nobody uses it. Maybe the step it speeds up was never the slow part.'],
    ['h','Find the slow part first'],
    ['p',"Before you design anything, check that you are speeding up the right step."],
    ['do','Time the whole workflow',[
      ['p',"Take the workflow the guard is part of: a customer writes, an agent reads, deletes private details by hand, looks up the answer and replies. Time it from start to finish. If you cannot watch a support team, use a workflow from your own job. Count every step, including the time spent waiting for other people."],
      ['x','The AI step is rarely the biggest. Often the biggest block is waiting for a person, or a hand-off between two systems. Make a four-minute step take one minute inside a three-day process, and nobody will notice.'],
      ['key','This is the cheapest study in the course. It is also the one most often skipped, because it can show that you should not build the feature.']
    ]],
    ['h','Four parts of a pilot'],
    ['p',"Say the guard does speed up a step that matters. Then you can design a pilot: a test that says in advance which result would let you down. It is not a small launch."],
    ['p','A pilot has four parts. Here they are, in order.'],
    [
      'n',
      ['<strong>The number.</strong> Choose one measure the business already tracks, such as handling time, first-contact resolution (solved in the first call), backlog age or error rate. Do not invent a new number for the pilot.','<strong>The comparison.</strong> Looking at the same team before and after is weak proof. Comparing two similar groups in the same period is much stronger. It is usually possible.','<strong>The failure threshold.</strong> This is the change below which you will call the pilot a failure. Write it down before you start.','<strong>The time window.</strong> Make it long enough for the newness to wear off. Any new tool looks better than it is in its first two weeks.']
    ],
    ['p',"The failure threshold is the part people skip, so practise it."],
    ['c','You already know this','A pilot that could fail is like a pilot district. You agree the success mark with the steering committee (the senior group that guides the project) before the rollout, not after the numbers come in.'],
    ['do','Write the disappointing result in advance',[
      ['p','Before you run anything, write the sentence you would have to say if the pilot showed no effect. Use the words you would say to the person who paid for it.'],
      ['x','This shows you two things. One: do you really have a failure threshold? Many pilots do not. Two: could the pilot ever give you that sentence? Or would every result be called a success?'],
      ['key','If a pilot cannot fail, it is really a launch.']
    ]],
    ['h','When the system works but the number does not move'],
    ['p',"Suppose you run the pilot with care. The guard works, and the business number stays where it was. Where do you look first?"],
    [
      'try',
      {"id": "ch205-adopt", "mins": 5, "min": 50, "about": "case", "bg": "Say your own pilot ended that way.", "task": "Write the three reasons you would check, in order.", "f": [["First"], ["Second"], ["Third"]], "after": "This order usually works best. First: are people using it? Low use is the most common cause, and the easiest to check. Second: does the output reach the place where the decision is made, or is it in a tool someone must remember to open? Third: was the step you sped up really on the critical path? Only then doubt the quality. Teams check quality first, because they know how to measure it."}
    ],
    ['q','I102'],
    ["h", "Write the metric contract before you see a result"],
    ["p", "Whichever explanation you check first, you need numbers that nobody can argue about afterwards. So write a <strong>metric contract</strong> for each number before the pilot starts."],
    ["l", ["<strong>Name and direction.</strong> “Median minutes to resolve a ticket: lower is better.”", "<strong>Threshold.</strong> The value that counts as success, such as under 12 minutes.", "<strong>Window and population.</strong> Which weeks and which users, such as all tickets at two branches for four weeks.", "<strong>Source.</strong> Where the number comes from, such as the ticket system’s log rather than a survey.", "<strong>Kind.</strong> Is it the outcome you want, or a guardrail that must not get worse?"]],
    ["p", "Pair every outcome with a <strong>counter-metric</strong>: the number that would rise if the win were fake. Faster tickets come with the reopen rate. More answers come with complaints."],
    ["key", "Decide the number, the threshold and the counter-metric before the pilot starts. A target chosen after the result proves nothing."],
    ["h", "Prototype, pilot or production?"],
    ["p", "A pilot is one of three stages, and people often mix them up. Each stage answers a different question, so each needs different evidence. Say which stage you are in before you show any number."],
    ["l", ["<strong>Prototype.</strong> Can it work at all? A few people try it on real cases for a week or two.", "<strong>Pilot.</strong> Does it help real users, with real data, at a small scale? It runs for a few weeks against the metric contract, with a person watching.", "<strong>Production.</strong> Can it run for everyone, safely, without you? It needs owners, monitoring, a kill switch and a support plan."]],
    ['h','Summary'],
    ['p',"The whole course repeats one idea, in bigger and bigger sizes. First decide what counts as failure. Then measure exactly that. Do not look at outputs and form a feeling. You have done this for a prompt, a search, a judge, a cost model and now a business case."],
    ['key','The tricks will change as models change. The habit of deciding what failure is first, and then measuring it, is what stays with you.'],
    ['p',"The guard now has evidence, a price, papers, screens and a plan for a trial. A trial can run on code that you wrote for yourself. The real service cannot."]
  ],
  capstone:{
    title:'Design a pilot that could fail',
    brief:"A pilot that cannot fail proves nothing. Now you design one for the guard, with five to ten real developers trying the developer kit. Choose one number they already track, a comparison, and the result below which you will call it a failure.",
    where:'This task is written, with no code. Plan it on paper, then write it up, and get it agreed before anything runs. Short version for the route, about 20 minutes: steps 2, 4 and 6.',
    steps:[
      'Time the whole workflow of a developer who handles user text. Mark where the kit fits. If it is not on the critical path, say so and stop here.',
      'Choose the business number. It must already exist, and someone must already look at it. For example: the number of support tickets that say someone pasted personal data into a chat.',
      'Design the comparison. Say which two groups of developers, or which two periods, you will compare. Say why they are fair to compare.',
      'Write the failure threshold: the change below which you will call the pilot a failure. Also write the time window, which is how long you will wait before you judge.',
      'Write the disappointing result in advance, in the words you would say to whoever paid for it.',
      'Get the person who pays for it to agree to the threshold in writing, before the pilot runs.'
    ],
    done:[
      'A business number that was already being tracked before the pilot.',
      'A comparison between two groups or periods, with a reason why it is fair.',
      'A failure threshold agreed in writing by the person who would be let down by it.',
      'A description of a result that would make you advise switching the kit off.'
    ]
  }
}

];
