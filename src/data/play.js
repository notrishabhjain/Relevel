/* Concept clusters for the glossary, and a one-page cheat sheet for each part
   (the visual-learning brief, P1-10 and P2-12).

   A cluster puts two to four related terms side by side, so the difference
   shows at a glance: each has a one-line contrast, a picture word, and a lab
   to try. A cheat sheet closes each part with its five mental models, its
   core diagram and the questions a PM asks engineers.

   Terms must match the glossary (src/data/reference.js GLOSSARY) exactly;
   tools/content-check.mjs checks that, and that every line has its Hinglish
   (src/data/hing-rw-zz-p12-play.js). */
window.PLAY = {
  clusters: [
    { id: 'latency', name: 'The latency trio', lab: 'ttftrace',
      terms: [['TTFT (time to first token)', 'How long the screen stays empty', 'first drop'],
        ['TPOT (time per output token)', 'How fast words arrive after that', 'pour speed'],
        ['Throughput', 'How many requests the system serves at once', 'cups an hour']] },
    { id: 'evals', name: 'The eval trio', lab: 'judge',
      terms: [['Offline vs online eval', 'Mock test before release, marks from real use after', 'mock and real'],
        ['pass@k', 'Did any one of k tries succeed?', 'any try'],
        ['pass^k', 'Did all k tries succeed? The bar for agents', 'every try']] },
    { id: 'search', name: 'Three ways to find text', lab: 'fusion',
      terms: [['Keyword search', 'Matches the exact words typed', 'Ctrl+F'],
        ['Embedding', 'Matches meaning, even with different words', 'meaning map'],
        ['Hybrid search', 'Runs both and fuses the lists', 'two helpers']] },
    { id: 'net', name: 'Precision and recall', lab: 'prdial',
      terms: [['Precision', 'Of what you found, how much was right', 'clean net'],
        ['Recall', 'Of what was there, how much you found', 'full net']] },
    { id: 'protocols', name: 'Protocols: tools and agents', lab: 'mcpa2a',
      terms: [['A2A (Agent2Agent)', 'One agent hands a task to another agent', 'office to office'],
        ['Agent loop', 'Ask, act, look, repeat until a stop rule', 'errand runs'],
        ['Bounded agent', 'An agent with fixed tools, steps and budget', 'errand list']] },
    { id: 'india', name: 'India compliance', lab: 'incidentclock',
      terms: [['DPDP Act', 'The law on using personal data, and consent', 'the diary rule'],
        ['CERT-In 6-hour rule', 'Report many cyber incidents within six hours', 'fire alarm'],
        ['STQC', 'Government testing lab that certifies systems', 'checked stamp']] },
    { id: 'adapt', name: 'Changing what the model does', lab: 'escalator',
      terms: [['System prompt', 'Standing instructions sent with every call', 'job brief'],
        ['RAG', 'Give it the right documents when it is asked', 'open book'],
        ['Fine-tuning', 'Train it on many examples to change its habits', 'coaching']] },
    { id: 'rollout', name: 'Safe rollout', lab: 'spikegates',
      terms: [['Shadow mode', 'Runs on real traffic, nobody sees its answers', 'trainee watching'],
        ['Canary release', 'A small share of real users first', 'first few'],
        ['Kill switch', 'One switch that turns the AI off, owned by a named person', 'emergency stop']] },
    { id: 'learning', name: 'How a model learns', lab: '',
      terms: [['Training loss', 'How surprised it was by the real next word', 'golf score'],
        ['Gradient descent', 'Nudge every number a small step downhill', 'foggy hill'],
        ['Scaling law', 'More data and computing, steadily better', 'rising marks']] },
    { id: 'serving', name: 'What runs the model', lab: 'tco',
      terms: [['Memory bandwidth', 'How fast the weights reach the cores: the usual speed limit', 'pantry door'],
        ['Quantisation', 'Fewer bits per weight: less memory, a little less quality', 'rounded prices'],
        ['KV cache', 'Notes on the words already read, growing with every chat', 'order pad']] },
    { id: 'agentparts', name: 'An agent, from scratch', lab: 'mcpa2a',
      terms: [['Tool registry', 'The only tools it may call, by name', 'approved list'],
        ['Agent memory', 'Notes kept beyond one step', 'case register'],
        ['Reflection', 'A check on the draft before it is final', 'read it twice']] }
  ],
  cheats: {
    6: { fig: 'four-risks', models: ['Fall in love with the problem, not the solution.', 'Every product faces four risks: value, usability, feasibility and viability.', 'Ask what people did, not what they would do.', 'A metric without a target is a wish.', 'A model predicts or generates; know which one you need.'],
      ask: ['What problem does this solve, and for whom?', 'How will we know it worked, in a number?', 'What happens when the model is wrong?'] },
    1: { fig: 'tokens-lang', models: ['A model reads tokens, and you pay per token.', 'The model forgets: send it what it needs every time.', 'Temperature trades consistency for variety.', 'Search first, then answer: retrieval decides what the model can know.', 'An answer key turns a feeling into a number.'],
      ask: ['How many tokens does one answer use, and what does it cost?', 'Which documents did it read before it answered?', 'What is our pass rate on the answer key?'] },
    2: { fig: 'hybrid-search', models: ['Structured output makes answers a program can use.', 'Agents loop: every loop needs a stop rule and a budget.', 'More context is not better: the middle gets lost.', 'Hybrid search plus a reranker beats either alone.', 'Your documents can carry attacks: treat them as untrusted.'],
      ask: ['What stops the agent from looping forever?', 'How do we know the right chunk was retrieved?', 'What could a malicious document make it do?'] },
    3: { fig: 'cost-per-correct', models: ['Grade cheap things with code, fuzzy things with a judge you have tested.', 'Read failures by hand before you fix anything.', 'Count cost per correct answer, not cost per call.', 'Know what data you may send, and to whom.', 'Write the kill switch and its owner into the spec.'],
      ask: ['What does one correct answer really cost?', 'Who owns the kill switch at 2 a.m.?', 'Which risk tier is this, and what does that require?'] },
    4: { fig: 'build-buy', models: ['Build or buy is a three-year cost question, not a pride question.', 'Climb the escalator only as high as needed: prompt, then RAG, then fine-tune.', 'Design for wrong answers: show evidence, hedge, refuse honestly.', 'Impact is measured against a control group, not a feeling.', 'The decisions that stay yours are trade-offs, not technology.'],
      ask: ['Where do build and buy cross over in cost?', 'Why not just prompt it better?', 'What does the user see when it is unsure?'] },
    5: { fig: 'latency-budget', models: ['Benchmark models on your own answer key, not leaderboards.', 'Context is a budget: give every part a cap.', 'Filter by permission before retrieval, not after.', 'Every hop is a span: trace cost, time and failures.', 'Security and governance are controls you can test.'],
      ask: ['Which span is slowest, and which is most expensive?', 'Can a user ever see a document they are not allowed to?', 'What changed in the last release, and did the eval catch it?'] },
    7: { fig: 'unit-econ', models: ['Price so that each customer covers what they cost you.', 'Activation beats acquisition: first value, fast.', 'Experiments need a sample size before they start.', 'The harness around the model is the product.', 'Ship small, learn, then widen.'],
      ask: ['What is the gross margin per customer after AI costs?', 'What is the first moment of value, and how fast do users reach it?', 'How big must the test be to trust the result?'] },
    8: { fig: 'ai-lifecycle', models: ['An AI project is a loop, not a line: data can stop it.', 'One person is accountable for each AI job, including the 2 a.m. switch.', 'Spike with a threshold and a kill criterion written first.', 'Roll out through shadow mode and a canary, with a fallback.', 'In government, procurement, STQC and consent decide the timeline.'],
      ask: ['Who signs off the evaluation, and is it not the builder?', 'What result would make us stop?', 'What is the fallback if the AI is switched off?'] }
  },
  /* the guardrail that stops a failure at each stage of the #/map pipeline */
  guards: {
    ingest: 'Check every extracted page against the source: tables kept whole, scans read or flagged, nothing silently dropped.',
    chunk: 'Cut at section boundaries and add a line of context to each chunk, so a number never loses the rule it belongs to.',
    index: 'Store status, date, owner and permissions with every chunk, and re-index when a document changes.',
    query: 'Rewrite unclear questions, and ask the user when the question is ambiguous instead of guessing.',
    retrieve: 'Hybrid search, permission and freshness filters before ranking, and a reranker, tested on the answer key.',
    context: 'A token budget for each part, the best evidence first and last, and room left for the answer.',
    model: 'A fixed output schema, a validator, and an honest refusal when the evidence is not there.',
    tools: 'Least privilege, a step and spend limit, and a person to approve anything that writes or pays.',
    check: 'Code checks for format and facts, a tested judge for tone, and a regression set run on every change.',
    human: 'A named reviewer for high-risk answers, an override that is logged, and a kill switch someone owns.'
  },
  ui: { cheatTitle: 'This part on one page', models: 'Five mental models', diagram: 'The core picture', ask: 'Questions to ask engineers' }
};
