/* Learning paths by goal, and the placement quiz (Dec 2026).

   From the outside audit: AI Engineering from Scratch lets a learner pick one
   goal instead of scanning 542 lessons, and starts newcomers with a short
   placement quiz. The same two ideas here: a few focused paths through the
   chapters we already have, each with its hours, and ten questions that say
   which route and which path to start with. Nothing new to read; only a
   shorter way through. Hinglish in src/data/hing-rw-zz-dec26-paths.js. */
window.PATHS = [
  { id: 'full', icon: 'map', title: 'The whole course', who: 'New to product work and to AI. The product, the machine and the delivery, in the order of the {weeks}-week plan.', route: true },
  { id: 'aiess', icon: 'bolt', title: 'Already a PM: the AI essentials', who: 'You run products already and need to lead AI work well. Skips the product basics.',
    chapters: ['a8', 'ch1', 'ch15b', 'ch2', 'ch21', 'ch22', 'ch7', 'ch9', 'ch14', 'ch15', 'ch17', 'ch18', 'ch20', 'ch205', 'ch19pm'] },
  { id: 'agents', icon: 'tool', title: 'Agents, tools and MCP', who: 'You will ship features that call tools or act on their own. Contracts, loops, MCP, skills and controls.',
    chapters: ['ch9', 'ch8', 'ch85', 'ch12t', 'ch13a', 'ch13u', 'ch14p', 'ch13', 'ch18s', 'ch17o', 'b5'] },
  { id: 'evals', icon: 'check', title: 'Evaluation and reliability', who: 'You own quality. Test sets, judges, error analysis, release checks and monitoring.',
    chapters: ['ch22', 'ch6', 'ch14', 'ch145', 'ch16e', 'ch20', 'ch205', 'ch17o', 'b6'] },
  { id: 'money', icon: 'money', title: 'Cost, build or buy, and the business case', who: 'You hold the budget. What a feature costs, when to build, and how to prove it pays.',
    chapters: ['ch15', 'ch11', 'ch9m', 'ch185', 'ch19', 'ch205', 'b1', 'b3', 'ch20d'] },
  { id: 'gov', icon: 'shield', title: 'AI in government and regulated work', who: 'You deliver AI for a ministry, a bank or a hospital. Data rules, governance, buying and people in the loop.',
    chapters: ['ch165', 'ch17', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8'] },
  { id: 'job', icon: 'target', title: 'Getting the AI PM job', who: 'You are preparing for interviews. The chapters that build the portfolio employers ask about.',
    chapters: ['a1', 'a3', 'a7', 'ch18', 'ch19pm', 'ch21cap', 'b7'] }
];

/* Ten questions. Each answer adds to one of three areas; the totals pick the
   route and a first path. */
window.PLACEMENT = [
  { a: 'pm', q: 'Have you written a product spec or PRD that a team built from?', o: ['Never', 'Once or twice', 'Often, as part of my job'] },
  { a: 'pm', q: 'Have you interviewed users to find a problem before building?', o: ['Never', 'A few times', 'It is a regular habit'] },
  { a: 'pm', q: 'Have you set or tracked a product metric, such as retention or conversion?', o: ['No', 'I have read the numbers', 'I owned one'] },
  { a: 'ai', q: 'What is a token?', o: ['A password for the API', 'A small piece of text the model reads and writes', 'Not sure'], k: 1 },
  { a: 'ai', q: 'Why does a model sometimes state something false with confidence?', o: ['It predicts likely text, not checked facts', 'It is broken', 'Not sure'], k: 0 },
  { a: 'ai', q: 'What does RAG add to a model?', o: ['More training', 'Relevant documents, fetched and given with the question', 'Not sure'], k: 1 },
  { a: 'ai', q: 'Have you called a model API or written a prompt for a product?', o: ['No', 'I have tried it', 'I have shipped one'] },
  { a: 'ship', q: 'How would you know a prompt change made answers worse?', o: ['Users would complain', 'Run a fixed test set before and after', 'Not sure'], k: 1 },
  { a: 'ship', q: 'An agent can refund money. What should happen before it does?', o: ['Nothing, it is automatic', 'A permission check and, for large amounts, a person approves', 'Not sure'], k: 1 },
  { a: 'ship', q: 'What does an AI feature cost to run?', o: ['A fixed licence fee', 'A price per token, multiplied by retries, context and volume', 'Not sure'], k: 1 }
];
