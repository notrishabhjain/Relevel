/* Boss levels: eight short PM decision games, one for each part of the course (the visual-learning brief, P1-8).

   Each game is five to seven decisions. Every choice moves four meters:
   accuracy (%), monthly cost (₹), latency (ms) and compliance (%). The
   numbers are made up but shaped like real trade-offs: there is rarely a
   choice that improves everything. At the end, a post-mortem shows each
   decision, the best choice and why, and a badge on the route page.

   Everything renders through T(), so each line has its Hinglish in
   src/data/hing-rw-zz-p12-play.js. */
window.SCENARIOS = [
  { id: 'discovery', part: 6, title: 'The first interview week', badge: 'Listener',
    brief: 'You are the PM for a new feature in a lending app: an AI assistant that explains why a loan was rejected. You have one week and five customer calls before the roadmap review.',
    start: { acc: 45, cost: 60000, lat: 3000, comp: 70 },
    target: { acc: 75, cost: 60000, lat: 3000, comp: 85 },
    steps: [
      { q: 'Who do you call first?',
        opts: [
          { t: 'People whose loan was rejected in the last month', fx: { acc: 10, comp: 3 }, best: true, why: 'They have the problem, and the memory is fresh. Their words become your evidence.' },
          { t: 'Friends who might use the app one day', fx: { acc: -6 }, why: 'Friendly guesses about the future are not evidence about a real problem.' },
          { t: 'The sales team, who hear complaints every day', fx: { acc: 2 }, why: 'Useful background, but second-hand. You still need the people themselves.' }] },
      { q: 'The call starts. What do you ask first?',
        opts: [
          { t: '"Tell me about the last time you were rejected. What did you do next?"', fx: { acc: 9 }, best: true, why: 'Asking about what people did gives facts. You learn that most simply tried another lender.' },
          { t: '"Would you use an AI that explains rejections?"', fx: { acc: -5 }, why: 'People say yes to be polite. Questions about the future predict little.' },
          { t: 'Show the prototype and ask what they think', fx: { acc: -2, cost: 5000 }, why: 'Too early: they react to your solution before you understand their problem.' }] },
      { q: 'Three of five say they only wanted to know what to fix. What do you write down?',
        opts: [
          { t: 'A problem statement: who, what they struggle with, and the evidence', fx: { acc: 7, comp: 3 }, best: true, why: 'A clear problem statement keeps the team from building the wrong thing well.' },
          { t: 'A list of ten features to build', fx: { acc: -4, cost: 15000 }, why: 'Features before the problem is clear is how roadmaps fill up with guesses.' },
          { t: '"Users love the idea of AI"', fx: { acc: -6 }, why: 'Nobody said that, and it tells the team nothing they can act on.' }] },
      { q: 'How big is the opportunity?',
        opts: [
          { t: 'Count rejected applicants a month, times the share who would reapply', fx: { acc: 6 }, best: true, why: 'A bottom-up estimate from your own numbers is small, honest and easy to check.' },
          { t: '"If we get 1% of India’s 140 crore people…"', fx: { acc: -7 }, why: 'Top-down percentages of the whole country are not a market size.' },
          { t: 'Skip sizing: the feature is obviously good', fx: { acc: -4 }, why: 'Without a size, nobody can compare this with the other ten ideas on the roadmap.' }] },
      { q: 'At the roadmap review the CFO asks: why this, and why now?',
        opts: [
          { t: 'Show one metric with a target: reapproval within 60 days, from 8% to 15%', fx: { acc: 5, comp: 6 }, best: true, why: 'A metric with a target turns a wish into a bet the room can judge.' },
          { t: '"AI is strategic for us"', fx: { acc: -3 }, why: 'Every team says that. It does not answer the question.' },
          { t: 'Promise the whole assistant by next quarter', fx: { cost: 25000, comp: -5 }, why: 'A big promise with no evidence is the fastest way to lose the room’s trust.' }] }] },
  { id: 'arch', part: 1, title: 'Architecture triage', badge: 'Architect',
    brief: 'A state transport office wants to sort 40,000 citizen complaints a month into 12 departments. Today two clerks do it by hand and fall a week behind. You choose how to build it.',
    start: { acc: 62, cost: 90000, lat: 4000, comp: 70 },
    target: { acc: 85, cost: 60000, lat: 3000, comp: 85 },
    steps: [
      { q: 'First move: what do you look at before choosing any technology?',
        opts: [
          { t: 'Read 200 real complaints and count how they are phrased', fx: { acc: 8, comp: 4 }, best: true, why: 'The data decides the architecture. You find that most complaints are free text in English, Hindi and Hinglish.' },
          { t: 'Ask a vendor which AI model is the best', fx: { cost: 15000 }, why: 'A vendor answers with their product. You still do not know what the complaints look like.' },
          { t: 'Start building a chatbot straight away', fx: { acc: -6, cost: 20000 }, why: 'Building before looking is how teams solve the wrong problem fast.' }] },
      { q: 'Complaints are messy free text in three languages. Which approach do you try first?',
        opts: [
          { t: 'Keyword rules written by the clerks', fx: { acc: -10, cost: -20000, lat: -3500 }, why: 'Cheap and fast, but rules break on every new phrasing. Accuracy drops on Hinglish.' },
          { t: 'A small LLM that classifies into the 12 departments', fx: { acc: 16, cost: 8000, lat: -3000 }, best: true, why: 'An LLM handles messy, mixed-language text without training data. A small one keeps cost down.' },
          { t: 'A full agent that reads, routes and replies to citizens', fx: { acc: 6, cost: 45000, comp: -15, lat: 2000 }, why: 'Far more than the job needs. Replying to citizens without review is a compliance risk.' }] },
      { q: 'You have 9,000 past complaints already labelled by the clerks. Now what?',
        opts: [
          { t: 'Use 300 of them as an answer key to test the LLM', fx: { acc: 6, comp: 6 }, best: true, why: 'A golden test set turns "it seems good" into a number you can defend.' },
          { t: 'Train a classical ML model on all 9,000 as well, and compare', fx: { acc: 4, cost: 5000 }, why: 'A fair idea: with this much labelled data, classical ML can be cheap and good. It costs a little time to compare.' },
          { t: 'Ignore them: the LLM does not need training', fx: { acc: -4 }, why: 'The LLM does not need training data, but you still need a way to test it.' }] },
      { q: 'Complaints include names, phone numbers and Aadhaar numbers. What do you do?',
        opts: [
          { t: 'Mask personal data before anything is sent to the model', fx: { comp: 18, lat: 150 }, best: true, why: 'Masking first means personal data never leaves your system. It adds a few milliseconds.' },
          { t: 'Send everything: the vendor promises not to store it', fx: { comp: -20 }, why: 'A promise is not a control. Under the DPDP Act you remain responsible for the data.' },
          { t: 'Drop any complaint that contains personal data', fx: { acc: -15, comp: 8 }, why: 'Safe, but most complaints contain some personal data, so most would never be sorted.' }] },
      { q: 'Accuracy is 88% on the answer key. How do you go live?',
        opts: [
          { t: 'Shadow mode for two weeks, then 10% of complaints, with clerks checking', fx: { acc: 3, comp: 6, cost: 3000 }, best: true, why: 'Shadow mode and a small canary find the surprises before citizens do.' },
          { t: 'Switch all complaints over on Monday', fx: { comp: -8, acc: -4 }, why: 'A big-bang launch turns every unknown case into a public mistake.' },
          { t: 'Wait until accuracy reaches 99%', fx: { cost: 12000 }, why: 'The clerks are at about 90% themselves. Waiting for 99% means never shipping.' }] }] },

  { id: 'ragfix', part: 2, title: 'RAG hallucination triage', badge: 'Debugger',
    brief: 'Your GST helpdesk bot answers from 2,000 circulars. Users report that it quotes the wrong refund deadline about one time in five. You have ₹50,000 a month to fix it. Find the cause before you spend.',
    start: { acc: 79, cost: 38000, lat: 1800, comp: 75 },
    target: { acc: 92, cost: 50000, lat: 2500, comp: 85 },
    steps: [
      { q: 'Where do you start?',
        opts: [
          { t: 'Pull 30 wrong answers and read what was retrieved for each', fx: { acc: 5 }, best: true, why: 'Error analysis by hand. You find that 19 of 30 had the right circular missing from the retrieved chunks.' },
          { t: 'Switch to the biggest, newest model', fx: { cost: 30000, acc: 2, lat: 900 }, why: 'Expensive, and a bigger model cannot answer from a document it was never shown.' },
          { t: 'Add "do not make things up" to the prompt', fx: { acc: 1 }, why: 'Prompts help a little, but the problem is upstream: the right text is not in the window.' }] },
      { q: 'The right circular is often missing. The chunks cut tables in half. What do you fix?',
        opts: [
          { t: 'Re-chunk by section and keep tables whole', fx: { acc: 7, cost: 2000 }, best: true, why: 'Chunks that respect the document structure keep a deadline next to the rule it belongs to.' },
          { t: 'Send 40 chunks instead of 8', fx: { acc: -2, cost: 14000, lat: 700 }, why: 'More chunks crowd the window. The right one gets lost in the middle, and every call costs more.' },
          { t: 'Make chunks tiny, one sentence each', fx: { acc: -4 }, why: 'Tiny chunks lose the context that says which rule a number belongs to.' }] },
      { q: 'Users type form numbers like "RFD-01". Meaning search misses them. What next?',
        opts: [
          { t: 'Add keyword search and fuse both lists', fx: { acc: 5, lat: 80 }, best: true, why: 'Hybrid search: keywords catch exact codes, meaning search catches the question. Fusion keeps the best of both.' },
          { t: 'Fine-tune the embedding model on form numbers', fx: { cost: 18000, acc: 2 }, why: 'It can help, but it is slow and costly for a problem keyword search solves today.' },
          { t: 'Ask users to describe the form in words instead', fx: { acc: -3, comp: -2 }, why: 'Making users adapt to the system is a product failure.' }] },
      { q: 'Old circulars that were replaced still get retrieved. What do you do?',
        opts: [
          { t: 'Tag each circular with its status and filter out superseded ones', fx: { acc: 5, comp: 6 }, best: true, why: 'A metadata filter is boring and powerful: a replaced rule can never be quoted again.' },
          { t: 'Delete all circulars older than two years', fx: { acc: -5, comp: -4 }, why: 'Some old circulars are still in force. Age is not the same as status.' },
          { t: 'Add a reranker and hope it prefers newer text', fx: { cost: 6000, lat: 300, acc: 1 }, why: 'A reranker judges relevance, not validity. The old circular is just as relevant.' }] },
      { q: 'How do you know the fix worked, and keeps working?',
        opts: [
          { t: 'Build a 150-question answer key and run it on every change', fx: { acc: 3, comp: 8, cost: 1500 }, best: true, why: 'A regression test catches the next break before users do.' },
          { t: 'Ask three colleagues to try it and say if it feels better', fx: { comp: -2 }, why: 'Vibes are not evidence. Feeling better is how the last bug shipped.' },
          { t: 'Watch the complaints inbox for a month', fx: { comp: -4, acc: -1 }, why: 'Users become the test set, and some never complain; they just stop trusting it.' }] },
      { q: 'One answer type still fails: "Will my refund come by Friday?" There is no source for that. What should the bot do?',
        opts: [
          { t: 'Say honestly it cannot promise a date, and show the official timeline', fx: { comp: 8, acc: 2 }, best: true, why: 'An honest refusal with the evidence beats a confident guess.' },
          { t: 'Give the most likely date from past refunds', fx: { comp: -10, acc: -3 }, why: 'A made-up promise from a government bot is worse than no answer.' },
          { t: 'Hide the question type from the bot entirely', fx: { acc: -2 }, why: 'Users still ask it. They just get a confusing non-answer.' }] }] },

  { id: 'evalcost', part: 3, title: 'The eval and cost review', badge: 'Measurer',
    brief: 'Your summariser for call-centre notes is ready to grow from 500 to 50,000 calls a day. Finance wants a cost per call, legal wants to know what data leaves the building, and your test set is 12 hand-picked examples.',
    start: { acc: 80, cost: 150000, lat: 2500, comp: 55 },
    target: { acc: 88, cost: 120000, lat: 3000, comp: 85 },
    steps: [
      { q: 'First, the test set. What do you do with the 12 examples?',
        opts: [
          { t: 'Grow it to 150 real calls, with the right summary written first, hard cases included', fx: { acc: 4, comp: 6, cost: 3000 }, best: true, why: 'A test set that looks like real traffic is the only number worth defending.' },
          { t: 'Keep the 12: they all pass', fx: { acc: -5 }, why: 'Twelve easy cases that pass tell you nothing about the other 49,988 calls.' },
          { t: 'Ask the model to invent 500 test calls', fx: { acc: -2, cost: 2000 }, why: 'Invented calls miss the mess of real ones. Use them only next to real cases.' }] },
      { q: 'How do you grade 150 summaries, again and again?',
        opts: [
          { t: 'Code checks for must-have facts, plus an LLM judge you checked against two people', fx: { acc: 4, comp: 4, cost: 2000 }, best: true, why: 'Cheap checks in code, fuzzy ones with a judge you have tested. Both run on every change.' },
          { t: 'An LLM judge, without checking it', fx: { acc: -4 }, why: 'An untested judge can be confidently wrong, and you would never know.' },
          { t: 'Read all of them by hand, every time', fx: { cost: 15000, lat: 0 }, why: 'Accurate once, impossible weekly. Hand reading is for finding failures, not for every run.' }] },
      { q: 'The pass rate is 82%. What next?',
        opts: [
          { t: 'Read 40 failures by hand and group them by cause', fx: { acc: 6 }, best: true, why: 'Error analysis shows that half the failures are one thing: refund amounts dropped from long calls.' },
          { t: 'Switch to the largest model', fx: { acc: 3, cost: 60000, lat: 900 }, why: 'Some gain, at four times the cost, without knowing what you fixed.' },
          { t: 'Change the prompt until the number goes up', fx: { acc: 1, comp: -3 }, why: 'Random tweaks overfit the test set and break other cases.' }] },
      { q: 'Finance asks for the cost per call. How do you work it out?',
        opts: [
          { t: 'Cost per correct summary, with retries, and send easy calls to a small model', fx: { cost: -60000, acc: -1 }, best: true, why: 'Cost per correct answer is the real number, and routing easy calls halves it.' },
          { t: 'Copy the price per token from the provider’s page', fx: { cost: 10000, comp: -2 }, why: 'The price page forgets retries, long calls and failed answers.' },
          { t: 'Ignore it until the first bill arrives', fx: { cost: 40000, comp: -5 }, why: 'A surprise bill at 50,000 calls a day ends projects.' }] },
      { q: 'Transcripts include card numbers and addresses. What do you tell legal?',
        opts: [
          { t: 'Mask them before sending, check the vendor’s retention and region, and record it in the data register', fx: { comp: 25, lat: 100 }, best: true, why: 'Masking, a checked vendor and a written record are what a review can sign off.' },
          { t: 'Send everything: summaries need the details', fx: { comp: -15 }, why: 'Card numbers are never needed for a summary, and sending them is a risk with no gain.' },
          { t: 'Stop the project until the law is clearer', fx: { comp: 5, acc: -8 }, why: 'The rules are clear enough to follow today. Stopping loses the value for no reason.' }] }] },
  { id: 'buildbuy', part: 4, title: 'The build-or-buy call', badge: 'Decider',
    brief: 'Your insurer wants AI to read claim documents: 2 lakh pages a month. A vendor offers it at ₹4 a page. Your team says they can build it in four months. The COO wants an answer on Friday.',
    start: { acc: 70, cost: 800000, lat: 5000, comp: 70 },
    target: { acc: 90, cost: 600000, lat: 5000, comp: 85 },
    steps: [
      { q: 'Where do you start?',
        opts: [
          { t: 'Run the vendor and a quick prototype on the same 100 real claims, with an answer key', fx: { acc: 6, cost: 10000 }, best: true, why: 'The same test for both turns a sales pitch and a hunch into two numbers.' },
          { t: 'Trust the vendor’s 98% accuracy claim', fx: { acc: -6 }, why: 'A vendor’s number is measured on their data, not your claims.' },
          { t: 'Ask the engineers what they feel', fx: { acc: -2 }, why: 'Engineers are honest, but a feeling is not a comparison.' }] },
      { q: 'The vendor gets 91%. Your two-week prototype gets 86%. How do you compare cost?',
        opts: [
          { t: 'Three-year cost: engineers, upkeep and hosting against per-page fees, seats and lock-in', fx: { cost: -150000, comp: 4 }, best: true, why: 'At this volume building wins from about month 18, if you can keep the team. Now the COO can choose.' },
          { t: 'Compare only the price per page', fx: { cost: 50000 }, why: 'Per-page prices hide the engineers, the upkeep and the cost of leaving a vendor.' },
          { t: 'Pick whichever is cheaper this quarter', fx: { cost: 100000, acc: -2 }, why: 'This quarter is the wrong horizon for a system you will run for years.' }] },
      { q: 'Your prototype keeps misreading one field: the policy number format. What do you try first?',
        opts: [
          { t: 'A better prompt with examples, and a validator for the format', fx: { acc: 7, cost: 5000 }, best: true, why: 'The cheapest fix first: examples and a format check fix most field errors.' },
          { t: 'Fine-tune a model straight away', fx: { acc: 5, cost: 120000 }, why: 'It can work, but it costs weeks for a problem a validator solves today.' },
          { t: 'Give up and buy the vendor', fx: { cost: 150000 }, why: 'One fixable field is not a reason to change the whole decision.' }] },
      { q: 'What does an adjuster see when the AI is unsure about a field?',
        opts: [
          { t: 'The value with its source highlighted and a confidence; low confidence goes to a person', fx: { acc: 5, comp: 12 }, best: true, why: 'Showing the evidence and routing doubt to people keeps errors out of payouts.' },
          { t: 'Always fill it in automatically', fx: { acc: -4, comp: -12 }, why: 'Silent guesses become wrong payouts, and nobody knows which ones.' },
          { t: 'Never fill anything in: show it as a suggestion only', fx: { acc: 0, lat: 2000 }, why: 'Safe, but adjusters retype everything and the time saving disappears.' }] },
      { q: 'How do you prove it helped?',
        opts: [
          { t: 'Half the adjusters with it, half without, for four weeks: handling time and error rate', fx: { comp: 8, acc: 3 }, best: true, why: 'A control group shows what the AI changed, not what the season changed.' },
          { t: 'A survey: do adjusters like it?', fx: { comp: -2 }, why: 'Liking it is good to know, but it does not measure time or errors.' },
          { t: 'Compare this month with last month', fx: { comp: -3 }, why: 'Claims rise and fall with the season. Before and after cannot separate that from the AI.' }] }] },
  { id: 'incident', part: 5, title: 'The 2 a.m. agent incident', badge: 'Firefighter',
    brief: 'It is 2 a.m. Your refund agent’s token spend is up 12 times in an hour, and a user reports seeing someone else’s PAN and GSTIN in a reply. The 6-hour CERT-In clock has started. You are the incident lead.',
    start: { acc: 70, cost: 240000, lat: 6000, comp: 30 },
    target: { acc: 70, cost: 60000, lat: 3000, comp: 80 },
    clock: 6,
    steps: [
      { q: 'First five minutes. What do you do?',
        opts: [
          { t: 'Pull the kill switch: route all traffic to the safe fallback', fx: { cost: -150000, comp: 15, acc: -10, lat: -3000 }, best: true, why: 'Contain first. The fallback is a plain form and a human queue: worse, but safe.' },
          { t: 'Open the code and look for the bug', fx: { cost: 40000, comp: -10 }, why: 'While you read code, the agent keeps leaking data and burning money.' },
          { t: 'Message the team and wait for the morning', fx: { cost: 120000, comp: -20 }, why: 'Six hours of leaks and spend, and the reporting clock runs out.' }] },
      { q: 'Traffic is safe. Why did spend jump 12 times?',
        opts: [
          { t: 'Open the traces and sort spans by tokens', fx: { comp: 4 }, best: true, why: 'The traces show one tool returning an error, and the agent retrying it in a loop with a growing context.' },
          { t: 'Blame the model provider’s price change', fx: { comp: -4 }, why: 'Guessing the cause without evidence wastes the hours you have.' },
          { t: 'Raise the monthly budget so it stops alerting', fx: { cost: 60000, comp: -6 }, why: 'Silencing the alarm is not fixing the fire.' }] },
      { q: 'How did another user’s PAN reach a reply?',
        opts: [
          { t: 'Check the cache: replies were cached by question, not by user', fx: { comp: 12 }, best: true, why: 'A shared cache served one person’s answer to another. Cache keys must include who is asking.' },
          { t: 'Assume the model hallucinated a PAN', fx: { comp: -8 }, why: 'Real PANs matching real people are not hallucinations. This is a data leak.' },
          { t: 'Add "never show PAN numbers" to the prompt', fx: { comp: 2 }, why: 'A prompt is a request, not a control. The leak came from the cache, not the model.' }] },
      { q: 'Hour 4. What goes to CERT-In and the affected users?',
        opts: [
          { t: 'File the CERT-In report now with what you know, and tell affected users in plain words', fx: { comp: 20 }, best: true, why: 'Report on time with known facts and update later. Late perfect reports break the rule.' },
          { t: 'Wait until the root cause is fully proven', fx: { comp: -18 }, why: 'The 6-hour window does not wait for certainty.' },
          { t: 'Report only if a journalist asks', fx: { comp: -30 }, why: 'Hiding an incident turns a bad night into a legal and trust disaster.' }] },
      { q: 'Before you switch the agent back on, what must be true?',
        opts: [
          { t: 'A step limit, a per-task token budget, user-scoped caching, and the leak case added to the test set', fx: { cost: -20000, comp: 15, acc: 8, lat: -500 }, best: true, why: 'Each fix is a control you can test. The leak becomes a regression test so it never returns.' },
          { t: 'The bug in the tool is fixed', fx: { comp: 2, acc: 4 }, why: 'Necessary but not enough: the next tool error would loop again.' },
          { t: 'Nothing: the fallback is fine forever', fx: { acc: -10, comp: 4 }, why: 'Safe, but users lose the product. Fix it properly and bring it back carefully.' }] }] },

  { id: 'launch', part: 7, title: 'Launch week', badge: 'Grower',
    brief: 'Your AI tax-filing helper launches to 20,000 people on the waiting list. Each AI session costs you ₹6. The free plan has unlimited sessions. The target is 2,000 paying users in a month.',
    start: { acc: 82, cost: 900000, lat: 2500, comp: 75 },
    target: { acc: 88, cost: 300000, lat: 2500, comp: 85 },
    steps: [
      { q: 'Pricing, before the launch email goes out.',
        opts: [
          { t: 'Free plan with three sessions a month; ₹299 for unlimited, with fair use', fx: { cost: -400000 }, best: true, why: 'Free users see the value; heavy users pay; the cost of each free user has a ceiling.' },
          { t: 'Keep unlimited free: growth first', fx: { cost: 300000 }, why: 'Every free session costs real money. Unlimited free can bankrupt a launch.' },
          { t: 'One plan only, ₹999', fx: { cost: -500000, acc: -3 }, why: 'Few people pay ₹999 for a tool they have not tried. Growth stalls.' }] },
      { q: 'A new user signs up. What happens first?',
        opts: [
          { t: 'They get one useful answer about their own Form 16 within two minutes', fx: { acc: 4 }, best: true, why: 'The first moment of value, fast, is what turns a sign-up into a user.' },
          { t: 'A six-screen tour of every feature', fx: { acc: -2 }, why: 'Tours get skipped. People learn by getting something done.' },
          { t: 'A 15-field profile form', fx: { acc: -4 }, why: 'Every field before value loses people. Ask later, when they trust you.' }] },
      { q: 'You want to test a new onboarding. How?',
        opts: [
          { t: 'Pick the metric and the sample size first, and run until the sample is reached', fx: { acc: 3, comp: 4 }, best: true, why: 'Decided in advance, the result means something. Peeking and stopping early does not.' },
          { t: 'Stop on day two because it looks good', fx: { comp: -4 }, why: 'Early winners often vanish. Stopping on a good day is how false wins ship.' },
          { t: 'Change five things at once', fx: { comp: -2 }, why: 'If it works, you will not know which change did it.' }] },
      { q: 'A rule changed and the bot now quotes an old deduction limit. What do you do?',
        opts: [
          { t: 'Update the source documents, add the change to the test set, show the rule’s date in answers', fx: { acc: 6, comp: 10 }, best: true, why: 'The harness around the model fixes it: fresh sources, a regression case and a visible date.' },
          { t: 'Tell users to double-check everything', fx: { comp: -4, acc: -2 }, why: 'Pushing the work back to users destroys trust in a tax tool.' },
          { t: 'Turn off all deduction answers for good', fx: { acc: -8 }, why: 'Safe, but it removes the reason people came.' }] },
      { q: 'Week two: a paying user costs ₹180 a month and pays ₹299. What now?',
        opts: [
          { t: 'Cache common answers, send simple questions to a small model, track margin per user', fx: { cost: -150000, acc: -1 }, best: true, why: 'The margin grows without touching the price, and you can see it every week.' },
          { t: 'Raise the price to ₹999', fx: { cost: -100000, acc: -2, comp: -2 }, why: 'Early users feel cheated, and growth stops before you learn anything.' },
          { t: 'Ignore it: growth first, margins later', fx: { cost: 200000 }, why: 'At 2,000 users that gap is ₹2.4 lakh a month and growing.' }] }] },
  { id: 'golive', part: 8, title: 'GovTech go-live gate', badge: 'Gatekeeper',
    brief: 'The state grievance AI is due to launch in 10 days at a minister’s event. The system integrator (SI) is pushing to ship. STQC testing and a VAPT security audit have open findings, consent screens are half done, and officers override 1 in 4 AI suggestions in the pilot.',
    start: { acc: 74, cost: 180000, lat: 2400, comp: 45 },
    target: { acc: 85, cost: 200000, lat: 3000, comp: 85 },
    steps: [
      { q: 'The VAPT audit lists two high-severity findings. The SI says they can be fixed after launch.',
        opts: [
          { t: 'High findings are a launch blocker: fix and re-test before go-live', fx: { comp: 18, cost: 15000 }, best: true, why: 'High-severity security findings in a public system are not a phase-two item.' },
          { t: 'Accept the SI’s promise in writing and launch', fx: { comp: -15 }, why: 'A written promise does not stop an attacker on launch day.' },
          { t: 'Hide the findings from the steering committee', fx: { comp: -30 }, why: 'Concealing risk from the people who own it is a career-ending decision.' }] },
      { q: 'Officers override 25% of AI suggestions. What do you do with that number?',
        opts: [
          { t: 'Read 100 overrides: find out when the officers are right and the AI is wrong', fx: { acc: 9, comp: 4 }, best: true, why: 'Overrides are free labelled data. Most were one category the AI kept confusing.' },
          { t: 'Remove the override button so officers follow the AI', fx: { acc: -6, comp: -20 }, why: 'Removing human control from a government decision is the opposite of safe.' },
          { t: 'Ignore it: officers are just resisting change', fx: { acc: -3, comp: -5 }, why: 'Sometimes that is true, but you will not know until you look.' }] },
      { q: 'The DPDP consent screens are half done. The launch date is fixed.',
        opts: [
          { t: 'Launch only the parts that do not need new consent, and phase the rest', fx: { comp: 15, acc: -2 }, best: true, why: 'A smaller, lawful launch beats a full, unlawful one.' },
          { t: 'Launch everything and add consent later', fx: { comp: -25 }, why: 'Processing personal data without valid consent is exactly what the DPDP Act forbids.' },
          { t: 'Cancel the launch', fx: { comp: 5, acc: -5 }, why: 'Safe, but there was a lawful smaller launch available.' }] },
      { q: 'The SI wants to swap to a cheaper model a week before launch to save cost.',
        opts: [
          { t: 'Only if it passes the same answer key and STQC re-test first', fx: { cost: -30000, comp: 5 }, best: true, why: 'Any model change is a release. It goes through the same gates.' },
          { t: 'Agree: the models are basically the same', fx: { cost: -40000, acc: -10, comp: -8 }, why: 'Untested swaps are how accuracy falls quietly in week one.' },
          { t: 'Refuse any change ever', fx: { cost: 10000 }, why: 'Too rigid. A tested change can be fine.' }] },
      { q: 'Launch day. Who can switch the AI off at 2 a.m., and how fast?',
        opts: [
          { t: 'A named on-call officer and a backup, a one-click switch, a tested manual fallback', fx: { comp: 12, lat: -200 }, best: true, why: 'A kill switch nobody has tested, or nobody owns, does not exist.' },
          { t: 'The SI’s support desk, by email ticket', fx: { comp: -10 }, why: 'An email ticket at 2 a.m. is a slow way to stop a leak.' },
          { t: 'Nobody: the system is tested, it will not fail', fx: { comp: -18 }, why: 'Every system fails eventually. The question is how quickly you notice and stop it.' }] }] }
];
window.SCENARIO_UI = {
  meters: { acc: 'Accuracy', cost: 'Monthly cost', lat: 'Latency', comp: 'Compliance' }
};
