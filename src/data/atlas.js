/* The course atlas: how the 75 chapters connect.

   Three ways to see the same course, used by the course map (#/library), the
   route page (#/start) and the small pill in every chapter's header:

   1. Four eras. Each era was built because the one before it failed at
      something. A chapter belongs to the era whose idea it teaches, or to the
      wrapper (delivery, evaluation, cost and governance), which applies to
      every era.
   2. Four passes. The course comes back to the same ideas four times, each
      time deeper. The pass comes from the chapter's part.
   3. Seven hops. One AI request travels from the user to a trace. Each chapter
      controls one hop.

   Every line here renders through T(), so each has its Hinglish in
   src/data/hing-rw-zz-p10-atlas.js. tools/content-check.mjs checks that every
   chapter has a place, and that every line has its Hinglish. */
window.ATLAS = {
  eras: [
    { id: 'e1', n: 1, when: 'Before 2022', name: 'Rules and classical ML',
      what: 'Hand-written rules and small trained models that sort, score and predict.',
      broke: 'Brittle on messy, unstructured text: every new phrasing needed a new rule.',
      led: 'So people trained one huge model on most of the internet.' },
    { id: 'e2', n: 2, when: '2022 to 2023', name: 'LLMs and prompting',
      what: 'One large model that reads and writes any text, steered by the prompt.',
      broke: 'Stale knowledge and confident made-up answers: it only knows what it was trained on.',
      led: 'So people gave the model the right documents at the moment of asking.' },
    { id: 'e3', n: 3, when: '2023 to 2024', name: 'RAG and context engineering',
      what: 'Find the right text, put it in front of the model, answer from it.',
      broke: 'Passive question and answer only: it can tell you, but it cannot do anything.',
      led: 'So people let the model call tools and take steps on its own.' },
    { id: 'e4', n: 4, when: '2025 to 2026', name: 'Agents, MCP and A2A',
      what: 'A model in a loop that calls tools, other agents and standard connectors.',
      broke: 'Unbounded cost, loops that never stop and real safety risk.',
      led: 'So every era now needs the wrapper: tests, budgets, guardrails and people.' }
  ],
  wrap: { id: 'w', name: 'The wrapper: delivery, evaluation, cost and governance',
    what: 'The work that keeps an AI system of any era tested, affordable, safe and used.' },
  passes: [
    { n: 1, name: 'Intuition', parts: [6, 1], what: 'See it work, on small examples.' },
    { n: 2, name: 'Edge cases', parts: [2, 3], what: 'Break it, and learn where it fails.' },
    { n: 3, name: 'Production', parts: [4, 5], what: 'Build it properly, for real users.' },
    { n: 4, name: 'Delivery', parts: [7, 8], what: 'Sell it, ship it and run it in an organisation.' }
  ],
  hops: [
    { id: 'query', name: 'User query', short: 'Query',
      what: 'A person with a problem types a question. Product work decides which problem, for whom, and what good looks like.',
      labs: ['archtree', 'raci'] },
    { id: 'pii', name: 'PII scrubber', short: 'PII',
      what: 'Personal data such as Aadhaar, PAN and phone numbers is found and masked before anything leaves.',
      labs: ['packetflow', 'aclpipe'] },
    { id: 'router', name: 'Model router', short: 'Router',
      what: 'A gateway picks which model answers: a small cheap one or a large one, within the budget.',
      labs: ['routesim', 'costmodel', 'tco', 'reasoning'] },
    { id: 'rag', name: 'Retrieval and tools (RAG, MCP)', short: 'RAG/tools',
      what: 'The system finds the right documents, or calls a tool, and puts what it found in front of the model.',
      labs: ['packetflow', 'chunker', 'meaningmap', 'fusion', 'agentloop', 'mcpa2a'] },
    { id: 'llm', name: 'LLM inference', short: 'LLM',
      what: 'The model reads the tokens in its window and writes an answer, one token at a time.',
      labs: ['tokenizer', 'temperature', 'ttftrace', 'ctxbudget', 'contextrot'] },
    { id: 'guard', name: 'Guardrail', short: 'Guard',
      what: 'Checks on the way out: the right shape, no leaked data, no obeyed attack, an honest refusal when unsure.',
      labs: ['injection', 'trifecta', 'confui', 'incidentclock'] },
    { id: 'trace', name: 'Eval and trace', short: 'Trace',
      what: 'Every step is logged and scored, so you can see what it cost, how long it took and whether it was right.',
      labs: ['oteltree', 'judge', 'prdial'] }
  ],
  /* chapter id -> [era ('e1'..'e4' or 'w'), hop] */
  chapters: {
    ch0: ['w', 'query'], a1: ['w', 'query'], a1g: ['w', 'trace'], a2: ['w', 'query'], a3: ['w', 'query'],
    a4s: ['w', 'trace'], a4: ['w', 'query'], a5: ['w', 'query'], a6: ['w', 'query'], a7: ['w', 'query'],
    a8: ['e1', 'llm'],
    ch05: ['e2', 'llm'], chpy: ['e2', 'llm'], ch1: ['e2', 'llm'], ch15b: ['e2', 'llm'], ch2: ['e2', 'llm'],
    ch21: ['e2', 'llm'], ch22: ['e2', 'trace'], ch23: ['e2', 'llm'], ch24: ['e2', 'llm'], ch25: ['e2', 'llm'],
    ch3: ['e3', 'rag'], ch4: ['e3', 'rag'], ch5: ['e3', 'rag'], ch6: ['e3', 'trace'], ch7: ['e3', 'rag'],
    ch75: ['e3', 'rag'], ch8: ['e2', 'guard'], ch85: ['e2', 'guard'], ch9: ['e4', 'rag'], ch10: ['e3', 'llm'],
    ch11: ['e2', 'router'], ch115: ['e2', 'llm'], ch12: ['e3', 'rag'], ch13: ['e3', 'guard'],
    ch14: ['w', 'trace'], ch145: ['w', 'trace'], ch15: ['w', 'router'], ch16: ['e3', 'rag'], ch165: ['w', 'pii'],
    ch17: ['w', 'guard'], ch18: ['w', 'query'],
    ch185: ['w', 'router'], ch19: ['e2', 'llm'], ch20: ['w', 'guard'], ch205: ['w', 'trace'],
    ch8f: ['e2', 'llm'], ch9t: ['e2', 'llm'], ch9m: ['e2', 'router'], ch9g: ['e2', 'llm'], ch10c: ['e3', 'rag'], ch11r: ['e3', 'rag'], ch12t: ['e4', 'rag'],
    ch13a: ['e4', 'rag'], ch13s: ['e4', 'rag'], ch13u: ['e4', 'rag'], ch14p: ['e4', 'rag'], ch15mm: ['e2', 'llm'], ch16e: ['w', 'trace'], ch17o: ['w', 'trace'],
    ch18s: ['w', 'guard'], ch19pm: ['w', 'query'], ch20d: ['w', 'router'], ch21cap: ['w', 'query'],
    b1: ['w', 'router'], b2: ['w', 'query'], b3: ['w', 'trace'], b4: ['w', 'query'], b5: ['e4', 'guard'],
    b6: ['w', 'trace'], b7: ['w', 'query'],
    c1: ['w', 'query'], c2: ['w', 'query'], c3: ['w', 'trace'], c4: ['e1', 'router'], c5: ['w', 'query'],
    c6: ['w', 'guard'], c7: ['w', 'pii'], c8: ['w', 'query']
  },
  /* the one line under each chapter's title: why its idea exists */
  why: {
    e1: 'Where it starts: how machines sorted and predicted before large language models.',
    e2: 'Built because rules and classical ML broke on messy, unstructured text.',
    e3: 'Built because LLMs alone answered from stale memory and made things up.',
    e4: 'Built because RAG could only answer questions, not take action.',
    w: 'The wrapper: what keeps an AI system of any era tested, affordable and safe.'
  },
  labels: {
    pass: 'Pass {n} of 4', era: 'Era {n}', hop: 'Where you are in the machine'
  }
};
