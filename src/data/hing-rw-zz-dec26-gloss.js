/* Hinglish for the glossary terms of Chapters 21.5, 22.5 and 26.5 (Dec 2026). Keyed on the English. */
Object.assign(window.HING = window.HING || {}, {
  "Think of a golf score, where lower is better. Training loss is a number for how surprised the model was by the real next word. Training keeps adjusting the model to make it smaller.":
    "Golf ka score sochiye, jahaan kam score behtar hai. Training loss ek number hai jo batata hai ki asli agla word dekhkar model kitna hairaan hua. Training model ko baar baar badalti hai taaki yeh number chhota ho.",
  "Think of walking downhill in thick fog, one careful step at a time. Gradient descent is how training lowers the loss: work out which way each number in the model should move, then move it one small step, again and again.":
    "Ghane kohre mein pahaadi se neeche utarna sochiye, ek ek sambhal kar kadam. Gradient descent woh tareeka hai jisse training loss kam karti hai: pata karo ki model ka har number kis taraf khiske, phir use ek chhota kadam khiskao, baar baar.",
  "Think of a cook who learns from which of two dishes the guests finish. Preference tuning trains a model on pairs of answers where people chose the better one, so it leans toward answers people prefer. RLHF and DPO are two ways to do it.":
    "Ek rasoiya sochiye jo dekhkar seekhta hai ki do dishes mein se mehmaan kaunsi khatam karte hain. Preference tuning model ko jawabon ke aise jodon par train karti hai jahaan logon ne behtar jawab chuna, taaki model un jawabon ki taraf jhuke jo log pasand karte hain. RLHF aur DPO iske do tareeke hain.",
  "Think of a coaching centre that finds marks rise steadily with more practice papers and more study hours. A scaling law is the measured pattern that a model gets better in a predictable way as you add data, parameters and computing. It predicts the trend, not any one answer.":
    "Ek coaching centre sochiye jo dekhta hai ki zyada practice papers aur zyada padhai ke ghanton se marks lagaataar badhte hain. Scaling law woh naapa hua pattern hai ki data, parameters aur computing badhane par model ek andaaze laayak tareeke se behtar hota hai. Yeh trend batata hai, koi ek jawab nahi.",
  "Think of a kitchen where thousands of cooks chop at the same time. A GPU (graphics processing unit) is a chip with thousands of small cores that do sums side by side. A model is mostly multiplying large tables of numbers, so it runs on GPUs.":
    "Ek rasoi sochiye jahaan hazaaron rasoiye ek saath sabzi kaat rahe hain. GPU (graphics processing unit) ek chip hai jismein hazaaron chhote cores hain jo saath saath hisaab karte hain. Model zyaadatar numbers ki badi tables ko guna karta hai, isliye woh GPUs par chalta hai.",
  "Think of fast cooks waiting at a narrow pantry door. Memory bandwidth is how many bytes per second a GPU can move from its memory to its cores. When a model writes one token at a time, this is usually what limits its speed.":
    "Tez rasoiye sochiye jo bhandaar ke ek patle darwaaze par intezaar kar rahe hain. Memory bandwidth batati hai ki GPU har second kitne bytes apni memory se apne cores tak le ja sakta hai. Jab model ek ek token likhta hai, to aksar yahi uski speed ki seema hoti hai.",
  "Think of rounding prices to the nearest rupee so the bill is shorter. Quantisation stores each weight of a model in fewer bits, such as 8 or 4 instead of 16. The model needs less memory and runs faster, and may lose a little quality, which you test on your own cases.":
    "Bill chhota karne ke liye daamon ko poore rupaye mein round karna sochiye. Quantisation model ke har weight ko kam bits mein rakhta hai, jaise 16 ki jagah 8 ya 4. Model ko kam memory chahiye aur woh tez chalta hai, aur thodi quality ja sakti hai, jise aap apne cases par test karte hain.",
  "Think of a waiter who keeps the table's order on a pad instead of asking again before every dish. The KV cache keeps the model's working notes on the tokens it has already read, so it does not redo them for each new token. It grows with every token of context and every user at once, so long conversations fill GPU memory.":
    "Ek waiter sochiye jo har dish se pehle dobara poochhne ki jagah table ka order pad par likh leta hai. KV cache un tokens par model ke kaam ke notes rakhta hai jo woh pehle padh chuka hai, taaki har naye token ke liye unhe dobara na banana pade. Yeh context ke har token aur ek saath ke har user ke saath badhta hai, isliye lambi baatcheet GPU memory bhar deti hai.",
  "Think of the list of approved suppliers the accounts team is allowed to pay. A tool registry is the list of tools an agent may call, each with a name and the inputs it takes. Anything not on the list cannot run, however the model asks.":
    "Manzoor suppliers ki woh list sochiye jinhe accounts team paisa de sakti hai. Tool registry un tools ki list hai jinhe agent call kar sakta hai, har ek ke naam aur uske inputs ke saath. Jo list mein nahi hai woh nahi chal sakta, model chahe jaise bhi maange.",
  "Think of a clerk's notes on today's file, and the register of past cases on the shelf. Agent memory is what an agent keeps beyond one step. Short-term memory is the record of the current task. Long-term memory is notes kept for later tasks, fetched when they look relevant.":
    "Ek clerk ke aaj ki file par notes sochiye, aur shelf par purane cases ka register. Agent memory woh hai jo agent ek step se aage yaad rakhta hai. Short-term memory abhi ke kaam ka record hai. Long-term memory baad ke kaamon ke liye rakhe notes hain, jo kaam ke lagne par nikaale jaate hain.",
  "Think of reading a letter once more before you post it. Reflection is a step where the agent, or a second model, checks a draft against rules before it is final. It catches some mistakes, and costs one more step.":
    "Chitthi post karne se pehle use ek baar aur padhna sochiye. Reflection woh step hai jahaan agent, ya koi doosra model, draft ko final hone se pehle niyamon se jaanchta hai. Yeh kuch galtiyan pakadta hai, aur ek step aur lagta hai."
});

/* The three glossary families for the same chapters (src/data/play.js). */
Object.assign(window.HING, {
  "How a model learns": "Model kaise seekhta hai",
  "How surprised it was by the real next word": "Asli agle word se woh kitna hairaan hua",
  "golf score": "golf ka score",
  "Nudge every number a small step downhill": "Har number ko ek chhota kadam neeche khiskao",
  "foggy hill": "kohre wali pahaadi",
  "More data and computing, steadily better": "Zyada data aur computing, lagaataar behtar",
  "rising marks": "badhte marks",
  "What runs the model": "Model ko kya chalata hai",
  "How fast the weights reach the cores: the usual speed limit": "Weights kitni tezi se cores tak pahunchte hain: aksar yahi speed ki seema",
  "pantry door": "bhandaar ka darwaaza",
  "Fewer bits per weight: less memory, a little less quality": "Har weight ke liye kam bits: kam memory, thodi kam quality",
  "rounded prices": "round kiye daam",
  "Notes on the words already read, growing with every chat": "Pehle padhe words ke notes, jo har chat ke saath badhte hain",
  "order pad": "order pad",
  "An agent, from scratch": "Agent, shuru se",
  "The only tools it may call, by name": "Sirf woh tools jinhe woh naam se call kar sakta hai",
  "approved list": "manzoor list",
  "Notes kept beyond one step": "Ek step se aage rakhe notes",
  "case register": "cases ka register",
  "A check on the draft before it is final": "Final hone se pehle draft ki jaanch",
  "read it twice": "do baar padho"
});
