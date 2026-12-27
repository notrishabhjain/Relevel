/* Question bank, part 4 — the decisions that outlive an architecture.
   [id, skill, difficulty, type, stem, options, answer, why] */
window.ITEMS4 = [

/* ---- S31 Adaptation strategy ---- */
['I138','S31',1,'mcq','What does fine-tuning mainly teach a model?',
 ["New facts about your business, such as this year’s policy","How to respond: format, tone and structure",
  'To retrieve documents more accurately','To reason through more steps'],1,
 "You show the model many examples of an input and the answer you wanted, and it picks up a habit. That suits “always answer in this shape and tone”. It is a costly way to add facts, because facts change and you must train again each time."],

['I139','S31',2,'mcq',"You are asked to train the guard’s model on 5,000 of Sahaj’s chats so that it “learns our tone”. What must happen to the chats first?",
 ["Nothing, because the chats already belong to Sahaj and the model only learns from their style","Private details come out, and you check that this use is allowed",
  "They are cut into pieces, turned into embeddings and stored in the index","They are sorted by length"],1,
 "A trained model can repeat what it was trained on, including an Aadhaar number. Clean the text first, and check that customers gave their data for a purpose that covers training."],

['I140','S31',2,'mcq','Why should you try prompting and retrieval before fine-tuning?',
 ['Fine-tuning is technically difficult',
  "They are cheap to try and easy to undo",
  "Fine-tuning gives worse answers in almost every case people have measured",'Providers discourage it'],1,
 "Fine-tuning is not bad. But prompting and retrieval are cheap to try and cheap to undo, and ruling them out costs about a day. Tuning needs a labelled dataset, and you must run it again whenever the model changes. Pay that price only after the cheap options fail on a measurement."],

['I141','S31',3,'multi','Which of these should already exist before “should we fine-tune?” can even be answered?',
 ["An eval suite with answer key you trust",
  'A named failure, with counts, from real traffic',
  'A labelled dataset of inputs and wanted outputs, and a plan to maintain it',
  'Evidence that prompting and retrieval did not fix it',
  'A budget approved by finance'],[0,1,2,3],
 "Everything except the budget makes the decision. Without a test set you cannot tell if fine-tuning helped. Without a named failure and counts, you do not know what you are fixing. Without a dataset, there is nothing to train on. If you skip the options you can undo, you pay the high price first. The budget comes after the decision."],

['I142','S31',3,'judge','In a roadmap review, a senior stakeholder asks, “Why aren’t we fine-tuning?” Write a reply that turns the question into a decision, not a preference.',
 null,
 'A strong reply says neither yes nor no. It asks what kind of wrong the system is right now. Roughly: “Tell me the failure you want fixed. I will tell you which lever fixes it. If the model does not know something, that is retrieval. Tuning would bake in a fact that keeps changing. If it knows the answer but gives it in the wrong shape or tone, we try prompting first and tuning second. I can test prompting this week. If it cannot do the reasoning, we need a different model or a bigger thinking budget. Right now our error taxonomy (our sorted piles of mistakes) says the biggest cluster is this: it finds the right document but quotes the wrong clause. Tuning cannot touch that. When a cluster about behaviour shows up, tuning is the right tool. Then I will need a labelled set and an owner to maintain it. We must re-run it every time the base model is retired.”'],

['I143','S31',3,'mcq','When does a small distilled model most reliably beat a frontier model?',
 ["An open job where every question is different and a wrong answer costs a great deal",
  "A narrow job, repeated many times, where speed or cost matters",
  'The task is new and you have no examples','The task needs many dependent reasoning steps'],1,
 'Distillation (a small model learns from a big one) gives up breadth. In return you get one narrow skill at a fraction of the cost and delay. That is a good deal for classifying, routing, extracting and other repetitive work. It is a bad deal wherever variety is the point. It pays off only when volume is high. Then the savings beat the effort of building and maintaining the smaller model.'],

/* ---- S32 Interface design for uncertainty ---- */
['I144','S32',1,'mcq','Why do we show sources next to an AI-generated answer?',
 ['To look sophisticated',"So the customer can check the claim cheaply",
  "So the legal team can show where each answer came from","To make the model more accurate the next time it is asked"],1,
 'A citation is there to make checking cheaper than trusting. So a citation that does not open the real passage is worse than none. It looks checkable but is not. The user cannot tell the difference.'],

['I145','S32',2,'mcq','Which output should NOT be streamed token by token as it is generated?',
 ["A long answer that explains a rule",'A drafted email the user will edit',
  "A total that may still change",
  'A summary of a document'],2,
 'Streaming feels fast because you read prose from left to right. But a number that appears and then changes is worse than a spinner. The user has already read it, and may have acted on it. Show numbers, decisions and anything a user might screenshot only once, when they are settled.'],

['I146','S32',3,'mcq','Your model returns a confidence score. What is the best way to use it in the interface?',
 ['Show it as a percentage next to the answer',
  "Colour the answer green, amber or red, so agents can see at a glance how sure it is",
  "Use it to decide what to do: answer, show the source or ask",
  "Hide it from everyone, since users find numbers confusing"],2,
 'A confidence number on screen asks the user to judge something they cannot calibrate. The model’s own confidence is often off anyway. Use the score as a signal inside your product instead. It should change what the interface does: answer, show evidence, ask a clarifying question, or hand the case to a person.'],

['I147','S32',3,'multi','What makes a correction path genuinely useful instead of decorative?',
 ['It captures what the user expected, not only that they were unhappy',
  'It records the retrieved evidence alongside the correction',
  'It is faster than giving up on the feature and doing the task by hand',
  'It feeds the failure taxonomy that drives the roadmap',
  'It thanks the user for their feedback'],[0,1,2,3],
 'A thumbs-down with no context says something was wrong, but not what. A correction that records the expected answer and the evidence the system used turns a complaint into an eval case. Also, if correcting is slower than doing the task by hand, nobody corrects. So the path must be cheaper than the workaround, or you collect nothing.'],

['I148','S32',3,'mcq','Which screen decides most whether users keep trusting an AI feature?',
 ["The answer it gives when all goes well",'The loading state',
  "What it shows when it has no good answer",
  "The first tour, which tells a new user everything it can do"],2,
 "Every system looks good when it works. Trust depends on what happens when it cannot answer. “I don’t have that”, with a way to reach a person, earns more trust than an answer that is made up. Teams design this screen last, or not at all."],

['I149','S32',3,'judge','Plan the screen of Bharat Privacy Guard for four moments: it is sure, it is not sure, it is wrong, and the AI is switched off. What does the user see or do in each?',
 null,
 'A strong answer treats uncertainty as a design input, not an engineering embarrassment. Confident: show the answer with citations that open, and an action the user can take right there. Not confident: show the evidence first, with the answer as a draft. Or ask a clarifying question instead of guessing. Never give it the same look as a confident answer. Wrong: give an edit path that captures the expected answer and the evidence. It must be faster than doing the task by hand, and it feeds the failure taxonomy. Switched off: the feature falls back to something that still works. Examples are search without generated answers, a form without extraction, or a queue without routing. A kill switch (the off button) is usable only if a working product sits underneath it.']

];
