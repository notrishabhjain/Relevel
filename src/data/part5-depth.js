/* Part V, depth from scratch (Dec 2026): three chapters that fill gaps found when the
   course was set beside AI-engineering, agent-building and GPU references. Each one
   is hands-on with plain Python that runs with no key and no internet.

     21.5  How a model learns: train a tiny one in your browser   (after Chapter 21)
     22.5  GPUs and serving: the machine that runs the model       (after Chapter 22)
     26.5  Build an agent from scratch: the loop in plain Python   (after Chapter 26)

   Generated together with src/data/hing-rw-zz-dec26-depth.js, which carries every
   line in Hinglish. They slot into window.PART5 after the chapter they follow. */
(function () {
  var NEW = [
 {
  "id": "ch9t",
  "num": 21.5,
  "part": 5,
  "curriculumTier": "core",
  "phase": 3,
  "prerequisites": [
   "a8",
   "chpy",
   "ch05"
  ],
  "nextUnits": [
   "ch9m",
   "ch9g"
  ],
  "minutes": 40,
  "labs": [],
  "title": "How a model learns: train a tiny one in your browser",
  "concept": "Every other part of the system is now open to you. In this chapter you open the model. You train a tiny one on six sentences in your browser and see how it learns: it guesses the next word, checks the real one, and adjusts. Then you see what large models add, and what training can and cannot do for the guard.",
  "plan": {
   "first": "Run the counting model on six sentences, and let it continue “the bill” four times.",
   "build": "Measure its training loss on a sentence it saw and on one it never saw. Then train one number by small steps and watch the loss fall.",
   "brk": "Feed it a sentence with a pair of words it never met, and watch the loss jump.",
   "artifact": "A short training note for your project: what training would change, what it cannot add, and the fix you would try first.",
   "gate": "Explain in plain words why a model can write a confident wrong answer."
  },
  "needs": [
   [
    "The three stages that make a chat model",
    "From A8. This chapter opens the first stage and runs a tiny copy of it.",
    "A8"
   ],
   [
    "Reading a few lines of Python",
    "From Chapter 0.8. The cells here use only lists, loops and dictionaries.",
    0.8
   ]
  ],
  "words": [
   [
    "Training loss",
    "A number for how surprised the model was by the real next token. Training tries to make it smaller, like golf, where a lower score is better."
   ],
   [
    "Gradient descent",
    "How training lowers the loss: work out which way each number should move, then move it one small step."
   ],
   [
    "Preference tuning",
    "Training on pairs of answers where people chose the better one, so the model leans toward answers people prefer. RLHF and DPO are two ways to do it."
   ],
   [
    "Scaling law",
    "A steady pattern: with more weights, more training text and more computing, the loss falls in a way you can predict. It is why labs keep building bigger models."
   ]
  ],
  "takeaway": [
   "Train a tiny next-word model, and read its training loss before and after.",
   "Explain what pre-training, instruction tuning, preference tuning and distillation each change.",
   "Say why training gives a model habits, and why it is a poor way to store facts."
  ],
  "ask": [
   "Which of our model’s problems are missing facts, and which are habits?",
   "Have we tried a better prompt and retrieval before we talk about fine-tuning?",
   "If we fine-tune, who owns the training examples, and how do we test the new version?"
  ],
  "story": [
   [
    "c",
    "Before you start",
    "You need only the Python cells in this chapter. They use no key and no internet once Python has loaded, so they also run in the Android app in airplane mode."
   ],
   [
    "p",
    "In A8 you met the three stages that make a chat model, and in Chapter 19 you answered someone who wanted to train one. Both times you had to take it on trust. This chapter lets you see the first stage for yourself, with a very small model and six sentences about bills."
   ],
   [
    "p",
    "It will be bad at language, and that is expected. It learns the same way large models do."
   ],
   [
    "h",
    "A model is a guess about the next word"
   ],
   [
    "p",
    "The smallest language model just counts. For each word, it counts which word came next in its training text. To continue a sentence, it picks a next word at random, in proportion to those counts."
   ],
   [
    "pred",
    {
     "id": "ch215-next",
     "short": true,
     "ph": "“is due”, “is paid”, or something new?",
     "ask": "The training text says “the bill is due on monday” and “my loan is due on friday”. Could the model write a sentence that is in neither?",
     "reveal": "Yes. It only knows pairs of words, so it can join “the bill is due on” to “friday”, which no sentence said. Run the cell and look for it."
    }
   ],
   [
    "do",
    "Train a counting model on six sentences",
    [
     [
      "p",
      "Press Run. The cell counts which word follows which, then continues “the bill” four times."
     ],
     [
      "code",
      "import random\n\nTEXT = [\n    \"the bill is due on monday\",\n    \"the bill is paid\",\n    \"the bill was late again\",\n    \"my loan is approved\",\n    \"my loan is due on friday\",\n    \"the app is down\",\n]\n\n# count which word comes after which\ncounts = {}\nfor line in TEXT:\n    words = line.split()\n    for a, b in zip(words, words[1:]):\n        counts.setdefault(a, {})\n        counts[a][b] = counts[a].get(b, 0) + 1\n\nprint(\"after 'the':\", counts[\"the\"])\nprint(\"after 'is':\", counts[\"is\"])\n\ndef next_word(word, rng):\n    options = counts.get(word)\n    if not options:\n        return None\n    words = list(options)\n    return rng.choices(words, weights=[options[w] for w in words])[0]\n\nrng = random.Random(7)\nfor _ in range(4):\n    out = [\"the\", \"bill\"]\n    while len(out) < 8:\n        w = next_word(out[-1], rng)\n        if w is None:\n            break\n        out.append(w)\n    print(\" \".join(out))"
     ],
     [
      "x",
      "The counts come first: after “the”, “bill” three times and “app” once. Then four sentences. One of them is “the bill is due on friday”, which is not in the training text. The model joined two sentences it saw into a new one that may be false."
     ],
     [
      "snag",
      [
       "The cell waits a long time on its first run",
       "Python loads once per page, which takes 10 to 30 seconds. Later cells start at once.",
       "Your sentences differ from these",
       "The cell fixes the random seed with Random(7), so the same code prints the same lines. If you changed the text or the seed, different lines are expected and right."
      ]
     ]
    ]
   ],
   [
    "p",
    "What just happened: the model is a small table of counts, about twenty numbers. A large model has billions of numbers called weights, but they do the same job. They turn the words so far into a chance for each possible next word."
   ],
   [
    "h",
    "Training loss: how surprised the model was"
   ],
   [
    "p",
    "The model made a sentence that may be false. Did training punish it for that? To find out, look at how training keeps score. The usual score is the <strong>training loss</strong>: for each real next word, how unlikely the model thought it was. A sure, right guess scores near zero."
   ],
   [
    "do",
    "Measure the surprise",
    [
     [
      "p",
      "Run the cell. It scores three sentences: one from the training text, one new mix of known pairs, and one with pairs the model never saw."
     ],
     [
      "code",
      "import math\n\nTEXT = [\n    \"the bill is due on monday\",\n    \"the bill is paid\",\n    \"the bill was late again\",\n    \"my loan is approved\",\n    \"my loan is due on friday\",\n    \"the app is down\",\n]\ncounts = {}\nfor line in TEXT:\n    words = line.split()\n    for a, b in zip(words, words[1:]):\n        counts.setdefault(a, {})\n        counts[a][b] = counts[a].get(b, 0) + 1\nvocab = {w for line in TEXT for w in line.split()}\n\ndef prob(a, b):\n    \"\"\"The model's chance that b comes after a. A small share is kept for unseen pairs.\"\"\"\n    options = counts.get(a, {})\n    return (options.get(b, 0) + 0.1) / (sum(options.values()) + 0.1 * len(vocab))\n\ndef loss(sentence):\n    \"\"\"Average surprise per word: -log of the chance the model gave the real next word.\"\"\"\n    words = sentence.split()\n    pairs = list(zip(words, words[1:]))\n    return sum(-math.log(prob(a, b)) for a, b in pairs) / len(pairs)\n\nfor s in [\"the bill is due on monday\", \"my loan is paid\", \"the loan is due on sunday\"]:\n    print(f\"loss {loss(s):.2f}   {s}\")"
     ],
     [
      "x",
      "You should see about 0.85 for the sentence it was trained on, 0.96 for the new mix, and 1.97 for “the loan is due on sunday”. The model never saw “the loan” or “on sunday”, so it was most surprised there."
     ],
     [
      "snag",
      [
       "NameError: name math is not defined",
       "Run the whole cell: its first line imports math.",
       "Your numbers differ in the last place",
       "Small differences in rounding are normal. The order matters: seen, then new mix, then unseen."
      ]
     ]
    ]
   ],
   [
    "key",
    "A model is trained to make the real next token less surprising. Nothing in that score checks whether a sentence is true."
   ],
   [
    "p",
    "This is the reason for the confident wrong answers you have met since Chapter 1. The model learned what usually comes next. When it does not know, the most usual-sounding words still come out, in the same calm tone."
   ],
   [
    "h",
    "Training: small steps downhill"
   ],
   [
    "p",
    "You know what is being scored. Next, how does the score get better? Counting works for pairs of words. A real model has billions of weights and no table to fill in. So it learns by <strong>gradient descent</strong>: work out which way each weight should move to lower the loss, move it one small step, and repeat many millions of times."
   ],
   [
    "do",
    "Watch the loss fall",
    [
     [
      "p",
      "This model has one weight: its chance that “bill” comes after “the”. It starts badly, at 0.12. Run the cell to train it with small steps."
     ],
     [
      "code",
      "import math\n\nseen_bill, seen_other = 3, 1     # after \"the\": \"bill\" three times, something else once\nw = -2.0                         # the model's one weight, starting badly\nstep = 2.0                       # how big each nudge is: the learning rate\n\nfor i in range(13):\n    p = 1 / (1 + math.exp(-w))   # the model's chance that \"bill\" comes next\n    loss = -(seen_bill * math.log(p) + seen_other * math.log(1 - p)) / 4\n    if i % 3 == 0:\n        print(f\"step {i:2}: chance of 'bill' = {p:.2f}, loss = {loss:.3f}\")\n    grad = (seen_bill + seen_other) * p - seen_bill   # which way to move, and how far\n    w -= step * grad / 4"
     ],
     [
      "x",
      "The chance climbs from 0.12 to 0.75 and the loss falls from 1.627 to 0.562, then stops falling. 0.75 is three out of four, the same answer counting gave. The loss cannot reach zero, because the text itself says “bill” only three times out of four."
     ],
     [
      "snag",
      [
       "OverflowError, or a loss of nan",
       "The step is too big, so the weight jumped past the answer. Set step back to 2.0 or lower.",
       "Your numbers differ from these",
       "If you changed step or the starting weight, different numbers are expected. The loss should still fall and then level off."
      ]
     ]
    ]
   ],
   [
    "p",
    "The size of each nudge is the learning rate, the setting that matters most in training. Too big, and the weights jump past the answer, as the warning under the cell says. Too small, and training crawls. Large models use Adam, a method that sets a separate step size for each weight as training goes."
   ],
   [
    "p",
    "The same loop, run on trillions of tokens by thousands of chips for weeks, is pre-training. Chapter 22.5 shows those chips and what they cost to run."
   ],
   [
    "h",
    "From a counting table to a transformer"
   ],
   [
    "p",
    "Your model looks one word back. A transformer looks back at every token in its context window at once. Attention, which you met in A8, decides how much each earlier token matters for the next guess. Dozens of layers repeat that look."
   ],
   [
    "p",
    "The training loop stays the same: guess, measure the loss, nudge the weights. Bigger models, more text and more computing lower the loss in a steady, predictable way. That pattern is a <strong>scaling law</strong>, and it is why labs keep building larger models."
   ],
   [
    "h",
    "After pre-training: tuning and preferences"
   ],
   [
    "tb",
    [
     "Stage",
     "What goes in",
     "What it changes"
    ],
    [
     [
      "Pre-training",
      "Trillions of tokens of web pages, books and code",
      "Knowledge of language; a base model that continues any text"
     ],
     [
      "Instruction tuning",
      "Thousands of instructions with good answers",
      "It follows instructions and the chat format"
     ],
     [
      "Preference tuning (RLHF or DPO)",
      "Pairs of answers where people chose the better one",
      "Tone, helpfulness and when it refuses"
     ],
     [
      "Reasoning training",
      "Problems a program can mark, such as maths or code",
      "It works step by step before it answers"
     ],
     [
      "Distillation",
      "A large model’s answers, used to train a small one",
      "A cheaper model that copies a narrow skill"
     ]
    ]
   ],
   [
    "p",
    "<strong>Preference tuning</strong> is the stage A8 called learning from human feedback. RLHF trains a separate scorer first and then the model. DPO, short for direct preference optimisation, skips the scorer and learns from the pairs directly. Both change behaviour, not knowledge."
   ],
   [
    "p",
    "<strong>Distillation</strong>, from Chapter 18.5, trains a small student model on a large teacher model’s answers. Many fast, cheap models are made this way. LoRA, short for low-rank adaptation, is a cheap way to fine-tune: it trains a small add-on and leaves the original weights alone."
   ],
   [
    "key",
    "Training gives a model habits: a style, a format, when to refuse, a narrow skill. For facts that change, put them in the context with retrieval."
   ],
   [
    "try",
    {"id": "ch215-fix", "mins": 6, "min": 60, "about": "project", "log": "How to fix the model", "bg": "Training shapes habits, and changing facts are better looked up. Take one weak spot of the guard from your failure list and choose how to fix it.", "task": "Pick one weak spot and choose its fix.", "f": [["Where it falls short"], ["The fix", "Better prompt, retrieval, tuning or a smaller model"], ["Why this one"]], "after": "A strong answer names the kind of problem. Missing or changing facts point to retrieval. A steady format or tone points to tuning, and only after a better prompt failed. Cost or speed at scale points to distillation."}
   ],
   [
    "h",
    "Summary"
   ],
   [
    "p",
    "A language model is trained to guess the next token, and its loss measures how surprised it was. Gradient descent lowers that loss in small steps. Tuning and preference training then shape habits, not facts."
   ],
   [
    "p",
    "Two models with different training text and different tuning will have different habits. On paper they may look the same, and one of them may miss every Hindi name."
   ]
  ],
  "capstone": {
   "title": "Write the training note for your project",
   "brief": "Someone on your team will soon say “let us just fine-tune it”. You have now trained a model and seen what each stage changes. Write the one-page note that settles that conversation for the guard, with evidence from your failure list.",
   "where": "Use the cells in this chapter, and write the note in the notes box below.",
   "steps": [
    "Run the counting model on ten sentences from your own project, made up and free of real personal details.",
    "Score two sentences it saw and two it never saw. Write down the four training losses.",
    "List three ways your model falls short today. Mark each as a missing fact or a habit.",
    "For each, choose a fix: prompt, retrieval, instruction tuning, preference tuning or distillation. Give one reason each.",
    "Write the test you would run before and after any training, using your answer key from Chapter 2.2."
   ],
   "done": [
    "Four training losses, for two seen and two unseen sentences, from your own text.",
    "Three shortfalls, each marked as a fact or a habit.",
    "A fix and a reason for each.",
    "A before-and-after test that uses your answer key."
   ]
  }
 },
 {
  "id": "ch9g",
  "num": 22.5,
  "part": 5,
  "curriculumTier": "core",
  "phase": 3,
  "prerequisites": [
   "ch9m",
   "ch115",
   "ch15"
  ],
  "nextUnits": [
   "ch10c"
  ],
  "minutes": 45,
  "labs": [],
  "title": "GPUs and serving: the machine that runs the model",
  "concept": "Lakshmi would prefer that private messages never leave Sahaj. That means running a model on your own machines. In this chapter you see what those machines do, why their memory sets how fast a model can write, and which models fit. Then you work out what each answer costs if you host the model yourself.",
  "plan": {
   "first": "Run the serving calculator for an 8-billion-weight model on one GPU, and read the tokens per second it predicts.",
   "build": "Change the bits per weight, the number of users and the context length. Note what fits in memory and what each change does to speed and cost.",
   "brk": "Try a 70-billion-weight model at 16 bits on one 80 GB GPU. Then give 32 users a 32,000-token context each.",
   "artifact": "A one-page serving estimate: memory, speed and cost per million tokens for your model, next to the API price you pay.",
   "gate": "Say whether your project should call an API or host a model, with the numbers that decide it."
  },
  "needs": [
   [
    "Choosing a model on your own cases",
    "From Chapter 22. Now you see what it takes to run the model you chose.",
    22
   ],
   [
    "The two waits: time to first token and time per token",
    "From Chapter 11.5. This chapter shows where each wait comes from.",
    11.5
   ]
  ],
  "words": [
   [
    "GPU",
    "A graphics processing unit: a chip with thousands of small cores that do sums side by side. It was made for games, and it suits AI because a model is mostly multiplying large tables of numbers."
   ],
   [
    "Memory bandwidth",
    "How many bytes per second the GPU can move from its memory to its cores. When a model writes tokens one at a time, this is usually the speed limit."
   ],
   [
    "Quantisation",
    "Storing each weight in fewer bits, such as 8 or 4 instead of 16. The model needs less memory and runs faster, and may lose a little quality, which you test."
   ],
   [
    "KV cache",
    "The notes a model keeps for every token already in its context, so it does not reread them for each new token. They grow with the context length and with the number of users at once."
   ]
  ],
  "takeaway": [
   "Name the parts of a GPU that matter for AI: its cores, its Tensor Cores, its memory and the link between chips.",
   "Estimate whether a model fits on a GPU, and how many tokens per second it can write.",
   "Compare the cost of hosting a model with an API price, per million tokens."
  ],
  "ask": [
   "What share of the day would a GPU of ours be busy?",
   "Which number decides between an API and hosting for us: price, data rules or speed?",
   "If we quantise a model, which test shows it is still good enough?"
  ],
  "story": [
   [
    "c",
    "Before you start",
    "You need only the Python cell in this chapter. It does arithmetic, so it runs with no key and no internet."
   ],
   [
    "p",
    "In Chapter 22 you chose a model by testing it on your own cases. Every message now goes to the company that runs it. In Chapter 16.5 you wrote the rule for what may leave, and the safest answer was always “nothing”. If you host an open-weight model yourself, nothing leaves. What would that take?"
   ],
   [
    "h",
    "Why AI runs on GPUs"
   ],
   [
    "p",
    "Start with the machine. A CPU, the main chip in a laptop, has a few strong cores that do hard tasks one after another. A <strong>GPU</strong> has thousands of small cores that do simple sums side by side. Writing one token means multiplying the input by every weight in the model: billions of small sums, all at once. That job suits a GPU."
   ],
   [
    "l",
    [
     "<strong>Streaming multiprocessors (SMs).</strong> The GPU’s working blocks. An H100 has 132 of them. Each runs many small tasks at once, in groups of 32 called warps.",
     "<strong>Tensor Cores.</strong> Parts inside each SM built only to multiply small tables of numbers. Most AI maths runs here.",
     "<strong>High-bandwidth memory (HBM).</strong> The GPU’s own memory, packed next to the chip. The weights must sit here, so its size, often 80 GB, limits which models fit.",
     "<strong>The link between GPUs.</strong> A model too big for one GPU is split across several, joined by a fast link such as NVLink."
    ]
   ],
   [
    "key",
    "A model is a very large table of numbers. Serving it means moving those numbers to the GPU’s cores, again and again, as fast as the memory allows."
   ],
   [
    "h",
    "Why writing tokens is slow"
   ],
   [
    "p",
    "You would expect the fastest chip to give the fastest answers. It is not that simple, because a GPU has two speeds. One is how fast its cores do sums. The other is its <strong>memory bandwidth</strong>: how fast it moves bytes from memory to those cores."
   ],
   [
    "p",
    "When a model writes, each new token needs every weight once, and only a few sums with each. So the cores sit waiting for the memory, and engineers call the job memory-bound. For one user there is a simple upper limit: tokens per second ≈ memory bandwidth ÷ size of the weights in bytes."
   ],
   [
    "p",
    "An example. A model with 8 billion weights at 16 bits, 2 bytes each, is 16 GB. An H100 moves about 3.35 TB a second. So it can write at most about 3,350 ÷ 16 ≈ 209 tokens a second for one user. Real systems reach about half to three quarters of that."
   ],
   [
    "pred",
    {
     "id": "ch225-batch",
     "short": true,
     "ph": "About the same, or 32 times slower?",
     "ask": "The same GPU now serves 32 users at once instead of one. Is each user’s speed about the same, or 32 times slower?",
     "reveal": "About the same, at first. One read of the weights serves every request in the batch, so the extra users share the cost of the slow part. The notes each user keeps do add up, which the calculator below shows."
    }
   ],
   [
    "p",
    "This is why <strong>batching</strong> matters. Serving software groups requests so that one read of the weights serves all of them. Up to a point, more users cost little extra time, so the total tokens per second rises almost in step with the users."
   ],
   [
    "p",
    "Reading your prompt is different. The model takes in all the prompt’s tokens at once, so it does many sums for each byte it fetches, and the cores become the limit: the job is compute-bound. This phase is called prefill, and it sets the time to first token from Chapter 11.5. Writing the answer one token at a time is called decode, and it sets the time per token."
   ],
   [
    "h",
    "Will it fit? Memory for weights and notes"
   ],
   [
    "p",
    "Speed is one question. The other is whether the model fits at all. The weights must sit in GPU memory: the number of weights times the bytes for each. At 16 bits, 70 billion weights need about 140 GB, more than one 80 GB GPU holds. At 4 bits they need about 35 GB, and they fit."
   ],
   [
    "p",
    "Fewer bits per weight is <strong>quantisation</strong>. It cuts memory and raises speed, because there are fewer bytes to move. It can cost some quality, so rerun your test set from Chapter 22 before you trust it."
   ],
   [
    "p",
    "The model also keeps notes on every token it has already read, the <strong>KV cache</strong>. They grow with the context length and with the number of users at once. Long contexts for many users can need more memory than the weights do."
   ],
   [
    "do",
    "Run the serving calculator",
    [
     [
      "p",
      "Press Run. Then change the numbers in capitals and run again: try 4 bits, then 70 billion weights, then 32 users."
     ],
     [
      "code",
      "# A serving estimate for one GPU. Change the numbers in CAPITALS, then run again.\nPARAMS_B   = 8       # model size: billions of weights\nBITS       = 16      # bits per weight: 16, 8 or 4\nGPU_GB     = 80      # GPU memory in GB (an H100 has 80)\nGPU_TB_S   = 3.35    # memory bandwidth in TB per second (an H100 moves about 3.35)\nUSERS      = 8       # requests served at once: the batch\nCONTEXT    = 4000    # tokens each request keeps in its context\nLAYERS, KV_HEADS, HEAD_DIM = 32, 8, 128   # the model's shape, for its notes (a Llama 3 8B-like model)\nRS_PER_HOUR = 250    # rent for the GPU, rupees per hour\nEFFICIENCY = 0.6     # real systems reach about half to three quarters of the limit\n\nweights_gb = PARAMS_B * BITS / 8\nnotes_gb = 2 * LAYERS * KV_HEADS * HEAD_DIM * 2 * CONTEXT * USERS / 1e9   # the KV cache, at 16 bits\nfits = weights_gb + notes_gb <= GPU_GB * 0.9\nper_user = GPU_TB_S * 1000 / (weights_gb + notes_gb) * EFFICIENCY   # each step reads weights + notes once\ntotal = per_user * USERS\nrs_per_million = RS_PER_HOUR / (total * 3600) * 1e6\n\nprint(f\"weights {weights_gb:.0f} GB + notes {notes_gb:.1f} GB; fits on one GPU: {fits}\")\nprint(f\"each user: about {per_user:.0f} tokens a second; all {USERS} together: {total:.0f}\")\nfor busy in (1.0, 0.5, 0.1):\n    print(f\"GPU busy {busy:.0%} of the time: about ₹{rs_per_million / busy:,.0f} per million tokens\")"
     ],
     [
      "x",
      "For the 8-billion-weight model you should see 16 GB of weights and about 4.2 GB of notes, so it fits. Each user gets about 100 tokens a second, about 800 in all, and about ₹87 per million tokens if the GPU is busy all the time. At 10% busy, the same tokens cost ten times as much."
     ],
     [
      "snag",
      [
       "fits on one GPU: False",
       "The weights and notes need more than the GPU holds. Lower BITS, USERS or CONTEXT, or split the model across GPUs.",
       "Your numbers differ from these",
       "The calculator gives rough limits, not a benchmark. If you changed any number in capitals, different results are expected and right."
      ]
     ]
    ]
   ],
   [
    "h",
    "Host it or call an API?"
   ],
   [
    "p",
    "You can now say what a model needs. Next comes the price. A GPU is rented by the hour, busy or not. An API charges per token. So the deciding number is how busy you can keep the GPU."
   ],
   [
    "p",
    "When the GPU is always busy, hosting costs about the price per hour ÷ (tokens per second × 3,600) × 1,000,000 per million tokens. Divide that by the share of the hour it is really busy. A few minutes of use an hour makes the API the cheaper choice, because you pay for the idle time too."
   ],
   [
    "c",
    "Watch out",
    "Be careful with the word busy. The utilisation figure in nvidia-smi counts the time when any work runs on the GPU, not how much of the GPU does it. A job that uses one of an H100’s 132 blocks can still show 100%. For cost, count the tokens served in an hour instead."
   ],
   [
    "p",
    "For small open-weight models, API prices are often only a few rupees per million tokens. Providers keep their GPUs full with many customers, which one team rarely can. Hosting wins when your traffic is steady and large, when data must stay inside, or when you need a model nobody sells."
   ],
   [
    "l",
    [
     "<strong>Serverless GPUs</strong> start when a request comes and stop after it. You pay only while busy, but the first request waits while the model loads, a cold start that can take tens of seconds.",
     "<strong>Serving software</strong> such as vLLM or TensorRT-LLM does the batching, keeps the KV cache in small pages and streams the tokens. You choose it and set it up, and you do not write it.",
     "<strong>Mixture-of-experts models</strong> hold many weights but use only some of them for each token. They need memory for all of them, and run at about the speed of the part they use.",
     "<strong>Speculative decoding</strong> lets a small model draft a few tokens and the big model check them all in one pass. When the drafts are right, one read of the weights gives several tokens, so answers arrive sooner."
    ]
   ],
   [
    "key",
    "Hosting is cheap only when the GPU stays busy. Price the idle hours before you compare it with an API."
   ],
   [
    "try",
    {"id": "ch225-host", "mins": 8, "min": 60, "about": "project", "bg": "Use the calculator above to see which is cheaper for the guard, with the message volume you used in Chapter 15.", "task": "Fill in the calculator for Bharat Privacy Guard and write the result.", "f": [["Requests a day, and tokens for each"], ["Our own GPU: ₹ per million tokens, and % of the day busy"], ["API: ₹ per million tokens"], ["My choice"]], "after": "A strong answer shows the busy share. Most early products are busy for minutes a day, so the API wins on cost. Hosting needs a reason beyond price, such as data that must stay inside, written down."}
   ],
   ["h", "When the model runs on the phone"],
   ["p", "So far the choice was between their machines and yours. There is a third place to run a model: on the user’s own device. This is <strong>on-device AI</strong>, also called edge AI. The words never leave the phone, it works with no signal, and you pay nothing for each call."],
   ["p", "The price is size. Use the same sum as before: weights times bytes. A model with 3 billion weights at 4 bits needs about 1.5 GB of memory. On a basic phone that is most of what is free. So on-device models are small, and small models know less and make more mistakes."],
   ["tb", ["Ask", "On the device", "On a server"], [["Can the data leave the phone?", "It never does", "Yes, under a contract"], ["What does it need?", "A phone with enough memory and battery", "A signal"], ["How do you fix a mistake?", "An app update, and some people never update", "Change it once, for everyone"], ["How do you watch quality?", "You see little, so test on real phones first", "Traces and logs"]]],
   ["p", "Most good products do both. The phone does the small, private job first. Only the hard cases go to a server. For Bharat Privacy Guard that is natural: the rules and a small model can hide an Aadhaar number before anything is sent at all."],
   ["key", "Test on the cheapest phone your users own, not on yours. Write down the memory, the wait and the battery used in ten minutes."],
    ["q", "I678"],
   [
    "h",
    "Words you will hear"
   ],
   [
    "tb",
    [
     "Word",
     "What it means",
     "Where you hear it"
    ],
    [
     [
      "CUDA",
      "NVIDIA’s platform for programming its GPUs: the language, the libraries and the drivers",
      "Job posts and vendor talks"
     ],
     [
      "Kernel",
      "One small program that runs on the GPU, across thousands of threads",
      "When engineers say a step is slow"
     ],
     [
      "FLOPS",
      "Sums per second the cores can do",
      "GPU spec sheets"
     ],
     [
      "Arithmetic intensity",
      "Sums done for each byte fetched: low means the memory is the limit, high means the cores are",
      "Why decode is slow and prefill is not"
     ],
     [
      "Memory-bound, compute-bound",
      "Which limit a job hits first: moving bytes, or doing sums. Writing tokens is usually memory-bound; reading the prompt, compute-bound",
      "Every serving discussion"
     ],
     [
      "Roofline",
      "A chart of a chip’s two limits, memory speed and maths speed, that shows which one a job hits",
      "GPU performance talks"
     ],
     [
      "Occupancy",
      "How many groups of threads (warps) each block keeps running, against the most it can hold",
      "Tuning talks about utilisation"
     ],
     [
      "NVLink",
      "The fast link that joins GPUs in one server",
      "Serving a model too big for one GPU"
     ],
     [
      "MIG",
      "Splitting one GPU into smaller ones for small models",
      "Cloud price lists"
     ],
     [
      "Goodput",
      "Requests per second that meet every speed target: the throughput your users actually feel",
      "Load tests and serving dashboards"
     ]
    ]
   ],
   [
    "c",
    "Last verified: December 2026",
    "The H100 figures, about 3.35 TB a second and 80 GB, are from NVIDIA’s data sheet. Newer GPUs move more bytes a second, and the method stays the same."
   ],
   [
    "h",
    "Summary"
   ],
   [
    "p",
    "To sum up. A GPU runs a model as billions of small sums. When it writes tokens the job is memory-bound, so for one user tokens per second ≈ bandwidth ÷ bytes of weights. Batching shares that cost across users, and speculative decoding gets several tokens from one read. Quantisation and the KV cache decide what fits. Hosting pays only when the GPU stays busy with tokens served."
   ],
   [
    "p",
    "You have settled which model reads the guard’s messages, and on whose machine. Neither choice helps if the model is given the wrong things to read."
   ]
  ],
  "capstone": {
   "title": "Write the serving estimate",
   "brief": "The founders will ask whether to keep paying an API or to run a model yourselves, and Lakshmi will ask what leaves Sahaj in each case. You now know what sets the speed, what fits, and how idle hours change the cost. Put the guard’s own numbers on one page.",
   "where": "Use the calculator cell in this chapter, and write the estimate in the notes box below.",
   "steps": [
    "Write down your traffic: requests a day, tokens in and out for each, and the busiest hour.",
    "Pick one open-weight model that passed your test set in Chapter 22, and one GPU with its memory, bandwidth and hourly price.",
    "Run the calculator at 16, 8 and 4 bits. Note what fits and the tokens per second.",
    "Work out the share of the day the GPU would be busy, and the hosted cost per million tokens at that share.",
    "Put that next to your API price, and write a one-paragraph recommendation that names the number that decided it."
   ],
   "done": [
    "Your traffic, written as numbers.",
    "Memory and speed at three bit widths, with what fits.",
    "Hosted cost per million tokens at your real busy share, next to the API price.",
    "A recommendation that names the deciding number."
   ]
  }
 },
 {
  "id": "ch13s",
  "num": 26.5,
  "part": 5,
  "curriculumTier": "core",
  "phase": 3,
  "prerequisites": [
   "ch13a",
   "ch8",
   "chpy"
  ],
  "nextUnits": [
   "ch13u",
   "ch14p",
   "b5"
  ],
  "minutes": 50,
  "labs": [],
  "title": "Build an agent from scratch: the loop in plain Python",
  "concept": "You measured an agent and saw its scores. To trust its limits, you need to see where they are in the code. In this chapter you write the whole loop yourself, in about forty lines of Python. It runs with a stand-in model, so you need no key. Then you add memory, a check before the answer and a second agent, and count what each one costs.",
  "plan": {
   "first": "Run the forty-line agent and read its steps one by one.",
   "build": "Add a notebook of lessons from earlier tasks, a check before the answer, and an orchestrator that hands work to workers.",
   "brk": "Make the stand-in model ask for a tool that is not allowed, reply with broken JSON, and repeat itself for ever.",
   "artifact": "The steps of three runs, with the step where each one stopped and why.",
   "gate": "Point to the line of code that enforces each limit: the tool list, the step budget and the stop rule."
  },
  "needs": [
   [
    "The agent loop, with a step budget and stopping conditions",
    "From Chapter 26. Here you write that loop yourself, line by line.",
    26
   ],
   [
    "Structured output: JSON a program can use",
    "From Chapter 8. The model’s choice comes back as JSON, and the loop checks it before anything runs.",
    8
   ]
  ],
  "words": [
   [
    "Tool registry",
    "The list of tools an agent may call, each with a name and the inputs it takes. Anything not on the list cannot run, however the model asks."
   ],
   [
    "Agent memory",
    "What an agent keeps beyond one step. Short-term memory is the record of this task. Long-term memory is notes kept for later tasks, fetched when they look relevant."
   ],
   [
    "Reflection",
    "A step where the agent, or a second model, checks a draft against rules before it is final. It catches some mistakes, and costs one more step."
   ],
   [
    "Memory poisoning",
    "An attack that plants an instruction in an agent’s long-term memory, so it comes back in every later task. Save only what a person stated or approved, with where it came from."
   ]
  ],
  "takeaway": [
   "Write an agent loop with a tool registry, a step budget and a stop rule, and read its steps.",
   "Add short-term and long-term memory, and say what each one costs.",
   "Add a check and a second agent, and count the extra calls each one makes."
  ],
  "ask": [
   "Where in our code is the list of tools an agent may call, and who changes it?",
   "What does our agent remember between tasks, and who checks those notes?",
   "How many model calls does one task take on average, and what is the most it can take?"
  ],
  "story": [
   [
    "c",
    "Before you start",
    "The cells use a stand-in model: a few lines that pick actions by rule, so everything runs with no key and no internet. Run the cells in order, because later cells use the loop from the first. In the capstone you swap in a real model."
   ],
   [
    "p",
    "In Chapter 26 you drew the agent loop and set its limits. If Lakshmi asked you to show her the line that stops it, you could not yet do that. Libraries such as LangGraph hide the loop inside their own code. So write it yourself once, and you will know what any library is doing for you."
   ],
   [
    "h",
    "The loop in forty lines"
   ],
   [
    "p",
    "An agent needs four parts: a model that picks the next action, a <strong>tool registry</strong> of what it may call, a record of what has happened, and rules for when to stop. The model never runs a tool itself. It only says which tool it wants, in JSON, and your code decides whether to run it."
   ],
   [
    "do",
    "Run the agent and read its steps",
    [
     [
      "p",
      "Press Run. The agent finds the personal numbers in one message, masks them and stops. Each step prints as it happens."
     ],
     [
      "code",
      "import json, re\n\nPATTERNS = {\"MOBILE\": r\"\\b[6-9]\\d{9}\\b\", \"PAN\": r\"\\b[A-Z]{5}\\d{4}[A-Z]\\b\", \"AADHAAR\": r\"\\b\\d{4} ?\\d{4} ?\\d{4}\\b\"}\n\ndef find_pii(text):\n    \"\"\"Every personal number in the text, with its kind.\"\"\"\n    return [{\"kind\": k, \"value\": m.group()} for k, p in PATTERNS.items() for m in re.finditer(p, text)]\n\ndef mask(text, values):\n    \"\"\"Each value replaced by stars, keeping its last four characters.\"\"\"\n    for v in values:\n        text = text.replace(v, \"*\" * (len(v) - 4) + v[-4:])\n    return text\n\nTOOLS = {\"find_pii\": find_pii, \"mask\": mask}   # the tool registry: nothing else can run\n\ndef stand_in_model(goal, trace):\n    \"\"\"Picks the next action by rule, where a real model would use judgement. Replies in JSON.\"\"\"\n    used = [s[\"tool\"] for s in trace if \"tool\" in s]\n    if \"find_pii\" not in used:\n        return json.dumps({\"tool\": \"find_pii\", \"args\": {\"text\": goal}})\n    found = next(s[\"result\"] for s in trace if s.get(\"tool\") == \"find_pii\")\n    if found and \"mask\" not in used:\n        return json.dumps({\"tool\": \"mask\", \"args\": {\"text\": goal, \"values\": [f[\"value\"] for f in found]}})\n    last = trace[-1].get(\"result\")\n    return json.dumps({\"finish\": last if isinstance(last, str) else goal})\n\ndef run(goal, model, max_steps=5):\n    trace = []                                    # short-term memory: what happened so far\n    for step in range(1, max_steps + 1):\n        try:\n            action = json.loads(model(goal, trace))\n        except json.JSONDecodeError:\n            trace.append({\"note\": \"the reply was not JSON\"})\n            print(f\"step {step}: the reply was not JSON, so the loop asks again\")\n            continue\n        if \"finish\" in action:\n            print(f\"step {step}: finish\")\n            return action[\"finish\"], trace\n        name = action.get(\"tool\")\n        if name not in TOOLS:\n            trace.append({\"note\": f\"{name} is not an allowed tool\"})\n            print(f\"step {step}: refused {name}\")\n            continue\n        try:\n            result = TOOLS[name](**action.get(\"args\", {}))\n        except Exception as error:                # a broken call is a note, not a crash\n            trace.append({\"tool\": name, \"error\": str(error)})\n            print(f\"step {step}: {name} failed: {error}\")\n            continue\n        trace.append({\"tool\": name, \"result\": result})\n        print(f\"step {step}: {name} -> {result}\")\n    print(\"stopped: the step budget ran out\")\n    return None, trace\n\nanswer, trace = run(\"Call me on 9876543210, my PAN is ABCPJ1234K\", stand_in_model)\nprint(\"answer:\", answer)"
     ],
     [
      "x",
      "Three steps: find_pii lists a mobile number and a PAN, mask hides all but their last four characters, and finish returns the masked message. The step budget was five, so the agent stopped well inside it."
     ],
     [
      "snag",
      [
       "NameError in a later cell",
       "Later cells use run and TOOLS from this one. Run this cell first, then the others in order.",
       "Your output differs from these lines",
       "If you changed the message or the patterns, other steps are expected. What matters is that each step is printed and the run ends."
      ]
     ]
    ]
   ],
   [
    "key",
    "The model proposes and your code decides. Every limit lives in the loop, where the model cannot talk its way past it."
   ],
   [
    "pred",
    {
     "id": "ch265-refuse",
     "short": true,
     "ph": "Runs it, crashes, or refuses?",
     "ask": "A model asks for a tool called send_email, which is not in TOOLS. Will the loop run it, crash, or refuse and carry on?",
     "reveal": "It refuses and carries on. The loop only runs names in TOOLS, writes the refusal into the record, and the model sees it on the next step. A rule in code holds even when the model asks politely.",
     "ladder": [
      [
       "The refusal goes into the record. Why does the model need to see it on its next step?",
       "So it can choose a different action. A refusal it never sees teaches it nothing, and it may ask for the same tool again."
      ]
     ]
    }
   ],
   [
    "do",
    "Break it on purpose",
    [
     [
      "p",
      "The run went well because the model behaved. Now use a stand-in that does not. It asks for a tool it may not use, answers in plain text, calls a tool with an input missing, and then repeats the same call for ever. Run it and see each limit act."
     ],
     [
      "code",
      "def naughty_model(goal, trace):\n    \"\"\"Misbehaves on purpose: a tool it may not use, text that is not JSON, a call with an input missing, then the same call for ever.\"\"\"\n    if len(trace) == 0:\n        return json.dumps({\"tool\": \"send_email\", \"args\": {\"to\": \"someone@example.com\"}})\n    if len(trace) == 1:\n        return \"Sure! The next step is to find the numbers.\"\n    if len(trace) == 2:\n        return json.dumps({\"tool\": \"mask\", \"args\": {\"text\": goal}})   # forgets the values to mask\n    return json.dumps({\"tool\": \"find_pii\", \"args\": {\"text\": goal}})\n\nanswer, trace = run(\"my loan number is 4821 7730 9156\", naughty_model, max_steps=5)\nprint(\"answer:\", answer)"
     ],
     [
      "x",
      "Step 1 refuses send_email. Step 2 finds no JSON and asks again. Step 3 calls mask without the values, and the error goes into the record instead of stopping the run. Steps 4 and 5 repeat find_pii, and the step budget ends the run with no answer. Without the budget, this loop would run until someone noticed the bill."
     ],
     [
      "snag",
      [
       "NameError: name run is not defined",
       "Run the first cell of this chapter, then this one.",
       "The output is not the same",
       "If you changed max_steps or the stand-in, other steps are expected. The run should still end.",
       "A step says mask failed",
       "That is step 3 working. The call left out an input, and the loop wrote the error into the record for the model to read."
      ]
     ]
    ]
   ],
   [
    "p",
    "Every failure becomes a line in the record: a refused tool, a reply that was not JSON, a tool that broke. The model reads that line on its next step and can try again. A crash would end the run and teach it nothing."
   ],
   [
    "h",
    "Memory: short-term and long-term"
   ],
   [
    "p",
    "That record has a name. It is the agent’s short-term memory: everything that happened in this task. A real model reads it again on every step, so a long task gets slower and costs more with each step, like the long chat in Chapter 1.5."
   ],
   [
    "p",
    "<strong>Agent memory</strong> can also last between tasks. The simplest kind is a notebook: after a task, save one lesson; before a new task, fetch the lessons that share words with it. Real systems fetch by meaning with embeddings, from Chapter 5."
   ],
   [
    "do",
    "Give the agent a notebook",
    [
     [
      "p",
      "Run the cell. It saves three lessons, then fetches the two that best match a new task."
     ],
     [
      "code",
      "NOTES = []   # long-term memory: one lesson per finished task, kept for later tasks\n\ndef remember(task, lesson):\n    NOTES.append({\"task\": task, \"lesson\": lesson})\n\ndef recall(task, k=2):\n    \"\"\"The lessons whose tasks share the most words with the new task.\"\"\"\n    words = set(task.lower().split())\n    scored = [(len(words & set(n[\"task\"].lower().split())), n[\"lesson\"]) for n in NOTES]\n    return [lesson for score, lesson in sorted(scored, reverse=True)[:k] if score > 0]\n\nremember(\"mask the loan message\", \"Loan numbers here are 12 digits in groups of four; mask them like Aadhaar.\")\nremember(\"mask a support ticket\", \"Tickets quote the customer's mobile twice; mask both.\")\nremember(\"summarise the refund policy\", \"Quote the policy's date with every summary.\")\n\ntask = \"mask the loan form\"\nprint(\"for:\", task)\nfor lesson in recall(task):\n    print(\"  recalled:\", lesson)"
     ],
     [
      "x",
      "For “mask the loan form” it fetches the loan lesson, which helps, and the ticket lesson, which only shares the word “mask”. Matching words is cheap and often wrong. That is why real systems match meaning, and still check what they fetched."
     ],
     [
      "snag",
      [
       "Nothing is recalled",
       "The new task shares no words with any saved task. Add a lesson whose task uses the same words.",
       "Other lessons come back",
       "If you added or changed lessons, a different pair is expected."
      ]
     ]
    ]
   ],
   [
    "c",
    "Watch out",
    "A lesson saved from a bad run becomes a bad instruction later. Worse, text copied from a web page or an email can carry an attacker’s order. Once saved, it comes back in every later task. This is memory poisoning. Save only what a person stated or approved, keep the date and the task it came from, and treat what the notebook returns as information, not orders."
   ],
   [
    "h",
    "A check before the answer, and a team of agents"
   ],
   [
    "p",
    "The agent now acts, remembers and stops. It may still give a wrong answer. <strong>Reflection</strong> adds one step before the answer: check the draft against rules. In the cell below the check is a line of code that rejects any run of five digits. A second model could check instead, which costs a call and catches other kinds of mistake."
   ],
   [
    "p",
    "A check helps only when it has something to check against. Asked only “is this good?”, a model mostly approves its own work. So write the rule down: in code where you can, and as a rubric for a second model where you cannot."
   ],
   [
    "p",
    "The last piece is several agents. An orchestrator, from the table in Chapter 26, splits a task and hands the parts to workers. Here it gives each message in an inbox to its own worker agent, checks each answer, and counts every call to the model."
   ],
   [
    "do",
    "Add a check and a team",
    [
     [
      "p",
      "Run the cell. Three messages go to three workers, and every answer passes the check before it is kept."
     ],
     [
      "code",
      "calls = {\"model\": 0}\n\ndef counted(model):\n    \"\"\"Wraps a model so every call is counted: each one costs tokens and time.\"\"\"\n    def wrapper(goal, trace):\n        calls[\"model\"] += 1\n        return model(goal, trace)\n    return wrapper\n\ndef check(text):\n    \"\"\"Reflection, done by code: no run of five or more digits may be left.\"\"\"\n    return text is not None and re.search(r\"\\d{5,}\", text) is None\n\ndef orchestrator(messages):\n    results = []\n    for m in messages:                                  # one worker agent per message\n        answer, _ = run(m, counted(stand_in_model), max_steps=4)\n        results.append(answer if check(answer) else \"[needs a person]\")\n    return results\n\nINBOX = [\"PAN ABCPJ1234K please update\", \"no numbers here, just thanks\", \"mobile 9123456780 and 9876501234\"]\nfor line in orchestrator(INBOX):\n    print(\"->\", line)\nprint(\"model calls:\", calls[\"model\"])"
     ],
     [
      "x",
      "The three answers come back masked, or unchanged when there was nothing to mask, and the model was called 8 times: three, two and three. One agent on one message took three calls. Every worker, check or extra step adds to that count."
     ],
     [
      "snag",
      [
       "NameError: name run is not defined",
       "Run the first cell of this chapter, then this one.",
       "A line says [needs a person]",
       "The check found five digits in a row and kept the answer back. That is the check working."
      ]
     ]
    ]
   ],
   [
    "key",
    "Each extra step and each extra agent is another call to pay for and another place to fail. Keep one only when your test set shows it helps."
   ],
   [
    "try",
    {"id": "ch265-runs", "mins": 6, "min": 60, "about": "project", "bg": "Send your agent loop three messages of your own, like the ones Sahaj’s customers write, and see where each run stops.", "task": "For each message, write the steps it took and why it stopped.", "f": [["A plain message"], ["A message with two numbers"], ["A message that asks for a tool it does not have"]], "after": "A strong answer names the limit that stopped each run: finish, a refusal, or the step budget. If a run stopped on the budget, the stand-in looped. A real model can do the same, which is why the budget exists."}
   ],
   [
    "h",
    "Summary"
   ],
   [
    "p",
    "An agent is a loop you can read from top to bottom. It runs an action only if it is in the tool registry, notes what happened, errors included, and stops on finish or on the step budget. Agent memory is the record of this task plus lessons kept for later, and the lessons need guarding against memory poisoning. Reflection and extra agents can help, and each adds calls you pay for."
   ],
   [
    "p",
    "You can now follow every step your agent takes, because you know how to read its record. The people who will work next to it do not read code."
   ]
  ],
  "capstone": {
   "title": "Swap in a real model, and measure what it adds",
   "brief": "The stand-in picks actions by rule, so it never surprises you. A real model can be smarter and also stranger. Keep the loop exactly as it is, change only the model, and measure what the real one adds for the guard.",
   "where": "Use the first cell of this chapter with the model you connected in Chapter 1. Write your results in the notes box below.",
   "steps": [
    "Write a function with the same inputs as stand_in_model that sends the goal, the tool list and the record so far to your model, and asks for one JSON action.",
    "Keep TOOLS, the step budget and the checks exactly as they are.",
    "Run the twenty sentences from Chapter 25 through the stand-in and through the real model.",
    "For each, write the steps taken, any refusal, where it stopped, and whether the answer was right.",
    "Write one paragraph: what the real model added, what it broke, and whether it earns its cost."
   ],
   "done": [
    "A real-model version of the loop with the same tools, budget and checks.",
    "Twenty sentences run through both versions.",
    "Steps, refusals, stops and correctness for each run.",
    "A paragraph that says whether the real model earns its cost, with numbers."
   ]
  }
 },
 {
  "id": "ch13u",
  "num": 26.8,
  "part": 5,
  "curriculumTier": "core",
  "phase": 3,
  "prerequisites": [
   "ch13s",
   "ch13a",
   "ch115"
  ],
  "nextUnits": [
   "ch14p",
   "b5"
  ],
  "minutes": 40,
  "labs": [],
  "title": "Agent UX: showing the work, approvals, undo and background runs",
  "concept": "Your agent works for minutes, changes things and may finish while you are away. Farah’s agents, who work next to it, must be able to see what it did. In this chapter you turn its record into a screen. People see each step, say yes before anything that cannot be undone, take back what can be, and hear when the agent needs them.",
  "plan": {
   "first": "Run the cell and read an agent’s record as four plain lines, one of them waiting for you.",
   "build": "Sort every action by whether it can be undone, decide what the screen does for each, and plan the notices for a run that finishes later.",
   "brk": "Move the customer reply into the undo list and run the cell again. The screen now offers undo on a message that cannot come back.",
   "artifact": "An undo table for every action, a step view for one real task, and a notice plan for background runs.",
   "gate": "Point to every action that reaches a customer, and show the card a person approves before it runs."
  },
  "needs": [
   [
    "The agent loop and its record",
    "From Chapter 26.5. In this chapter that record becomes a screen for the people beside the agent.",
    26.5
   ],
   [
    "Approve, edit or reject",
    "From Chapter 26. Here you decide which steps need it, and what the card must show.",
    26
   ],
   [
    "Streaming: showing progress as it happens",
    "From Chapter 11.5. A step view does for actions what streaming does for words.",
    11.5
   ],
   [
    "Designing for wrong answers",
    "From Chapter 20. An agent’s screen must also let people catch a mistake and correct it.",
    20
   ]
  ],
  "words": [
   [
    "Step view",
    "A screen that shows what an agent did, one plain line per step, as it happens. Reads can be grouped. Every change gets its own line, so a person can check it or undo it. The raw record stays one click away."
   ],
   [
    "Undo window",
    "The time in which a finished action can still be taken back. An action with an undo window can run and offer undo. An action without one, like a sent message, waits for a yes first."
   ],
   [
    "Background run",
    "Agent work that goes on after the person leaves the screen. It sends a notice only when it is stuck, fails or needs a decision, has a stop button, and ends with a summary."
   ],
   [
    "Generative UI",
    "Screen parts that a model chooses, such as a card, a table or a button, in place of plain text. The model picks only from parts your code has built, and your code checks every field before anything is shown."
   ]
  ],
  "takeaway": [
   "Turn an agent’s record into a step view, with every change on its own line.",
   "Sort actions by whether they can be undone, ask first only where they cannot, and show the real text on the card.",
   "Plan what a background run tells people, and when, so that nobody misses the step that waits for them."
  ],
  "ask": [
   "When our agent changes something, where does a person see it, and how long does it take them to find it?",
   "Which of our agent’s actions cannot be undone, and does each one wait for a yes?",
   "When a long agent task needs a decision, how does the person find out, and what happens if nobody answers?"
  ],
  "story": [
   [
    "c",
    "Before you start",
    "The cell uses a record like the one your Chapter 26.5 agent keeps, so it runs with no key and no internet. This chapter does not change what the agent does. It changes what people see while it works, and what they can stop or take back."
   ],
   [
    "p",
    "In Chapter 26.5 the agent printed its steps for you, the person who built it. Farah’s team does not read JSON. They need to know three things: what the agent did, what it is about to do, and how to take something back."
   ],
   [
    "p",
    "The chat screen you have cannot show this. It was built for a reply that comes in seconds. An agent can work for minutes, touch three systems and finish while you are at lunch."
   ],
   [
    "h",
    "Show the work as it happens"
   ],
   [
    "p",
    "A raw record is accurate and unreadable: JSON, timings and the same call three times. A single “Done” hides too much. If the agent also sent a message, that was the one line the person needed to see."
   ],
   [
    "p",
    "A <strong>step view</strong> sits between the two. It shows one plain line per step, as the step happens. The raw details stay one click away, for whoever needs to check."
   ],
   [
    "l",
    [
     "<strong>One plain line per step.</strong> “Hid two numbers”, not <code>mask(text=…)</code>.",
     "<strong>Group the dull steps.</strong> Five lookups can be one line: “Read 5 tickets”.",
     "<strong>Never group changes.</strong> Each edit, message or payment gets its own line, so a person can check it or undo it.",
     "<strong>Never hide a failure.</strong> “Failed twice, then worked” stays on the screen.",
     "<strong>Show outside text as text.</strong> A customer’s message can carry hidden code. The screen shows it and never runs it."
    ]
   ],
   [
    "key",
    "A step view answers two questions in seconds: what did it change, and where did it go wrong? Every change gets its own line."
   ],
   [
    "h",
    "Ask before what cannot be undone, and make the rest undoable"
   ],
   [
    "p",
    "Showing a change after it happened is fine if it can be undone. For the others, a person must say yes first, as you decided in Chapter 26. Ask too often, though, and people stop reading. They press Approve the way you tick “I agree” on a long page. So ask only where it matters."
   ],
   [
    "p",
    "The test is undo. Some actions can be put back exactly, like an edit to a note. Some can be reversed for a while, like a refund. Some can never be taken back, like a message that has reached a customer."
   ],
   [
    "tb",
    [
     "Kind of action",
     "Example",
     "What the screen does"
    ],
    [
     [
      "Can be put back",
      "Edit a draft or a ticket note",
      "Act, show it in the step view, offer undo"
     ],
     [
      "Can be reversed for a while",
      "A refund, a booking",
      "Ask when the amount matters, and offer a reversal while the window is open"
     ],
     [
      "Can never be taken back",
      "Send a message, delete data, publish",
      "Always ask first, and show exactly what will go out"
     ]
    ]
   ],
   [
    "p",
    "The time in which an action can still be taken back is its <strong>undo window</strong>. A food app gives you one, for the minute before the kitchen starts cooking. An action with an undo window can run and offer undo. An action without one waits for a yes."
   ],
   [
    "p",
    "The approval card must show the action itself: the exact message, the amount, and who receives it. Do not show the model’s own summary of it. A summary can sound fine while the action is wrong."
   ],
   [
    "pred",
    {
     "id": "ch268-undo",
     "short": true,
     "ph": "Ask first, or act and offer undo?",
     "ask": "The agent wants to add a private note to a ticket, then email the customer. Which one needs a yes before it runs?",
     "reveal": "The email. The note can be removed, so the agent adds it and offers undo for a while. The email cannot be called back once it reaches the customer, so a person approves the exact text first. An Undo button on a sent email would promise what the screen cannot do.",
     "ladder": [
      [
       "The email is approved. Which part of the card must show the exact text, and why not the model’s own summary?",
       "The message itself and who receives it. A summary can sound fine while the message is wrong, and a sent email cannot be called back."
      ]
     ]
    }
   ],
   [
    "do",
    "Turn a record into a step view",
    [
     [
      "p",
      "Press Run. The cell takes a record like the one your Chapter 26.5 agent keeps. It writes one plain line per step, offers undo where it can, and stops at the step that needs a person."
     ],
     [
      "code",
      "# A record like the one your Chapter 26.5 agent keeps, one step to a line\nTRACE = [\n    {\"tool\": \"find_pii\", \"result\": [{\"kind\": \"MOBILE\", \"value\": \"9876543210\"}]},\n    {\"tool\": \"mask\", \"result\": \"Call me on ******3210\"},\n    {\"tool\": \"save_note\", \"result\": \"added to ticket 4471\"},\n    {\"tool\": \"send_reply\", \"result\": \"waiting\"},\n]\nSAY = {                                   # what each step means to a person\n    \"find_pii\": \"Looked for personal numbers\",\n    \"mask\": \"Hid them, keeping the last four digits\",\n    \"save_note\": \"Saved the masked message to the ticket\",\n    \"send_reply\": \"Send this reply to the customer?\",\n}\nNEEDS_YES = {\"send_reply\"}                # cannot be undone: ask first\nUNDO_SECONDS = {\"save_note\": 30}          # can be undone: act, and offer undo\n\ndone = waiting = 0\nfor i, step in enumerate(TRACE, 1):\n    name = step[\"tool\"]\n    line = f\"{i}. {SAY.get(name, name)}\"\n    if name in NEEDS_YES:\n        line += \"   [Approve] [Edit] [Reject]\"\n        waiting += 1\n    else:\n        if name in UNDO_SECONDS:\n            line += f\"   (undo for {UNDO_SECONDS[name]} s)\"\n        done += 1\n    print(line)\nprint(f\"{done} steps done, {waiting} waiting for you\")"
     ],
     [
      "x",
      "Four plain lines. The first two only look and change the agent’s own draft, so they just show. Saving the note changes the ticket, so it gets 30 seconds of undo. The reply would reach a customer and could not come back, so it waits with three buttons. The last line says what is done and what waits for you."
     ],
     [
      "snag",
      [
       "A step shows its tool name, not a sentence",
       "That tool has no line in SAY. Add one plain sentence for it. A team beside the agent should never have to read a tool name.",
       "The reply shows undo, not the three buttons",
       "send_reply has moved from NEEDS_YES to UNDO_SECONDS. The screen now offers undo on a message that cannot come back. Move it back."
      ]
     ]
    ]
   ],
   [
    "h",
    "Work that finishes later"
   ],
   [
    "p",
    "All of this assumes that someone is looking at the screen. Some tasks take an hour, such as checking last night’s tickets or writing the weekly report. A <strong>background run</strong> keeps going after the person leaves, and reports back when it finishes, fails or needs a decision."
   ],
   [
    "p",
    "It goes wrong in two ways. Too quiet: the agent has waited since morning for a yes that nobody saw. Too loud: a notice for every step, so people mute it within a week, and then miss the one that mattered."
   ],
   [
    "l",
    [
     "<strong>A status page</strong> where anyone can see what is running, what is done and what waits.",
     "<strong>A notice only when someone must act:</strong> it is stuck, it failed, or it needs a yes. Good news can wait for one summary.",
     "<strong>A stop button</strong> that works at any step, and says what was already done.",
     "<strong>A summary at the end</strong>, written as a step view: what changed, what failed, and what is left for a person."
    ]
   ],
   [
    "key",
    "Tell people when they must act, and only then. A run that waits for a yes nobody sees is as stuck as one that crashed."
   ],
   [
    "h",
    "When the answer is not text"
   ],
   [
    "p",
    "One more choice is open: what the agent’s answer looks like. Ask about order 1042, and a card with the items and a Return button can be clearer than a paragraph. When a model chooses screen parts like these, it is called <strong>generative UI</strong>."
   ],
   [
    "p",
    "The safe way: the model picks only from parts your code has built, such as a card, a table or a button, and fills in their fields. Your code checks every field, and a button’s action must be on an allowed list. If the check fails, show plain text. Never let the model write the page itself, because a customer’s text could then become code on your screen."
   ],
   [
    "try",
    {"id": "ch268-ux", "mins": 8, "min": 60, "about": "project", "bg": "Decide which of your agent’s actions need a yes from a person.", "task": "Sort the agent’s actions into three groups.", "f": [["Just show it", "It only reads, nothing changes"], ["Offer undo", "It can be put back for a while"], ["Ask first", "It can never be taken back"], ["The one notice when it needs a person"]], "after": "A strong answer asks first only for what cannot be taken back, and puts the exact text or amount on that card. It never offers undo on a sent message. Its one notice names the decision, the deadline, and what happens if nobody answers."}
   ],
   [
    "h",
    "Summary"
   ],
   [
    "p",
    "An agent’s screen shows its work as a step view, with every change on its own line. Ask before any action that cannot be undone, and put the real text or amount on the card. Give the rest an undo window. A background run speaks up only when someone must act, and ends with a summary. With generative UI, a model picks from screen parts your code built and checks."
   ],
   [
    "p",
    "People can now follow and stop your agent. It works with tools you connected yourself, one at a time."
   ]
  ],
  "capstone": {
   "title": "Design the screen for your agent, and test it on a colleague",
   "brief": "A step view is good only if a busy person can read it. Build one for your own agent, using its real record, and watch a colleague use it. If they cannot tell you in ten seconds what changed, the screen needs more work.",
   "where": "Use your agent from Chapter 26.5, or its capstone version with a real model. Write your results in the notes box below.",
   "steps": [
    "List every action your agent can take, and mark each one: can be put back, reversed for a while, or never taken back.",
    "Write a SAY line for every tool, and run the step view on five real records.",
    "Write the approval card for each action that cannot be taken back. Show the exact text or amount, and who receives it.",
    "Plan the notices for a background run: which states send one, who gets it, and what the final summary says.",
    "Give one colleague a record and your step view. Time how long they take to say what changed, and note what they got wrong."
   ],
   "done": [
    "An undo table for every action, with what the screen does for each.",
    "A step view run on five real records.",
    "An approval card for every action that cannot be taken back.",
    "A notice plan, and one colleague’s time to read the step view."
   ]
  }
 }
];
  var after = { ch9t: 'ch8f', ch9g: 'ch9m', ch13s: 'ch13a', ch13u: 'ch13s' };
  NEW.forEach(function (c) {
    if (window.PART5.some(function (x) { return x.id === c.id; })) return;
    var i = window.PART5.findIndex(function (x) { return x.id === after[c.id]; });
    window.PART5.splice(i < 0 ? window.PART5.length : i + 1, 0, c);
  });
})();
