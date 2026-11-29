/* Hinglish for the audit's delivery gaps (Nov 2026): routing and gateways, A2A, OpenTelemetry,
   the data readiness gate, adoption numbers, the system integrator, Track C skills and questions,
   two templates, six glossary terms and the cost sheet's new rows. Keyed on the English. */
Object.assign(window.HING = window.HING || {}, {
  "Send easy work to a smaller model":
    "Aasaan kaam chhote model ko bhejiye",
  "Not every request needs your biggest model. Think of a hospital: a nurse sees most patients first, and only some go on to the specialist. <strong>Model routing</strong> works the same way. A small, cheap model answers the easy requests, and the big model gets only the hard ones.":
    "Har request ko aapke sabse bade model ki zaroorat nahin hoti. Ek hospital sochiye: zyaadatar mareezon ko pehle nurse dekhti hai, aur sirf kuch hi specialist tak jaate hain. <strong>Model routing</strong> isi tarah kaam karti hai. Aasaan requests ka jawaab ek chhota, sasta model deta hai, aur bade model ko sirf mushkil wali milti hain.",
  "Routing pays only if the small model is good enough on its share. So test it on the same answer key first. Send a kind of request to it only where it passes.":
    "Routing tabhi faayda deti hai jab chhota model apne hisse ke kaam par kaafi achha ho. Isliye pehle use usi answer key par test kijiye. Kisi tarah ki request use tabhi bhejiye jab woh usmein pass ho.",
  "Agents raise cost in a second way. An agent may call the model many times to finish one task: it plans, calls a tool, reads the result and tries again. So count <strong>model calls per task</strong>, not only the cost of one call. Ten calls per task cost ten times as much.":
    "Agents kharcha ek doosre tareeke se bhi badhate hain. Ek task poora karne ke liye agent model ko kai baar bula sakta hai: woh plan banata hai, tool bulata hai, nateeja padhta hai aur phir koshish karta hai. Isliye sirf ek call ka kharcha nahin, <strong>har task mein model calls</strong> giniye. Ek task mein das calls ka matlab das guna kharcha.",
  "Put a hard spending cap in front of every model call. Many teams do this in an <strong>AI gateway</strong>: one checkpoint that every call passes through. It can count spend, apply limits and switch models.":
    "Har model call ke aage kharche ki ek pakki seema lagaiye. Kai teams yeh ek <strong>AI gateway</strong> mein karti hain: ek checkpoint jisse har call guzarti hai. Woh kharcha gin sakta hai, seema laga sakta hai aur model badal sakta hai.",
  "The Cost model sheet has rows for this: the share of calls sent to the small model, model calls per task, and a monthly cap. Open it from Sheets and change one row at a time.":
    "Cost model sheet mein iske liye rows hain: chhote model ko bheji gayi calls ka hissa, har task mein model calls, aur mahine ki seema. Ise Sheets se kholiye aur ek baar mein ek row badaliye.",
  "Routing and spending caps follow the FinOps Foundation’s FinOps for AI guidance (finops.org). The prices in the sheet are made up: use your provider’s price page.":
    "Routing aur kharche ki seema FinOps Foundation ki FinOps for AI guidance (finops.org) ke hisaab se hain. Sheet ki keematein banaavti hain: apne provider ka price page dekhiye.",
  "MCP and A2A: two different plugs":
    "MCP aur A2A: do alag plug",
  "MCP connects one agent to its tools and data, like a socket for a kettle. <strong>A2A</strong>, short for Agent2Agent, connects one agent to another agent, like a phone line between two offices. With A2A, an agent can find another agent, hand it a task and get the result back, even when the two come from different companies.":
    "MCP ek agent ko uske tools aur data se jodta hai, jaise kettle ke liye socket. <strong>A2A</strong>, yaani Agent2Agent, ek agent ko doosre agent se jodta hai, jaise do offices ke beech phone line. A2A se ek agent doosre agent ko dhoondh sakta hai, use kaam saunp sakta hai aur nateeja wapas le sakta hai, chahe dono alag companies ke hon.",
  "A2A started at Google in 2025. It is now run by the Linux Foundation, a neutral home for open standards, and it has reached version 1.0, its first stable version.":
    "A2A 2025 mein Google mein shuru hua. Ab ise Linux Foundation chalaati hai, jo open standards ka ek nishpaksh ghar hai, aur yeh version 1.0 tak pahunch chuka hai, iska pehla stable version.",
  "For a project manager, the key question is who answers for the work. The message format matters less. When your agent hands a task to a supplier’s agent, write down four things: who the other agent is, what it may do, what it must send back, and who is accountable when it gets something wrong.":
    "Project manager ke liye asli sawaal yeh hai ki kaam ki zimmedaari kiski hai. Message ka format kam maayne rakhta hai. Jab aapka agent kisi supplier ke agent ko kaam saunpe, to chaar cheezein likhiye: doosra agent kaun hai, woh kya kar sakta hai, use kya wapas bhejna hai, aur galti hone par jawaabdeh kaun hai.",
  "MCP is agent to tool. A2A is agent to agent. Neither one decides what is allowed. That stays in your design and your contracts.":
    "MCP agent se tool hai. A2A agent se agent hai. Inmein se koi bhi tay nahin karta ki kya allowed hai. Woh aapke design aur aapke contracts mein hi rehta hai.",
  "The Linux Foundation’s releases on the Agent2Agent project (June 2025) and its one-year update (2026), and a2a-protocol.org. Check the current version before you quote it.":
    "Agent2Agent project par Linux Foundation ki releases (June 2025) aur uska ek saal ka update (2026), aur a2a-protocol.org. Quote karne se pehle maujooda version check kijiye.",
  "Traces any tool can read: OpenTelemetry":
    "Aise traces jo har tool padh sake: OpenTelemetry",
  "<strong>OpenTelemetry</strong> is a free, open standard for traces, metrics and logs, and most monitoring tools can read it. It has a shared set of names for AI calls, all starting with <code>gen_ai</code>. For example, <code>gen_ai.operation.name</code> says what kind of call it was, and <code>gen_ai.provider.name</code> says which provider answered.":
    "<strong>OpenTelemetry</strong> traces, metrics aur logs ka ek muft, open standard hai, aur zyaadatar monitoring tools ise padh sakte hain. Ismein AI calls ke liye naamon ka ek saajha set hai, jo sab <code>gen_ai</code> se shuru hote hain. Jaise, <code>gen_ai.operation.name</code> batata hai ki call kis tarah ki thi, aur <code>gen_ai.provider.name</code> batata hai ki kis provider ne jawaab diya.",
  "Why it matters to you: if your system writes traces with these shared names, you can change your monitoring tool later without rebuilding the system. If it writes only one vendor’s own format, you are tied to that vendor.":
    "Aapke liye yeh kyon zaroori hai: agar aapka system in saajhe naamon se traces likhta hai, to aap baad mein bina system dobara banaye monitoring tool badal sakte hain. Agar woh sirf ek vendor ka apna format likhta hai, to aap us vendor se bandh jaate hain.",
  "Write it into the contract with any supplier: traces use the OpenTelemetry GenAI names, and you can export them whenever you ask.":
    "Kisi bhi supplier ke contract mein likhiye: traces OpenTelemetry GenAI ke naam use karte hain, aur aap jab chahein unhein export kar sakte hain.",
  "Two cautions. The GenAI names are still marked “Development”, so some may change: record which version you used. And the text of prompts and replies can hold personal data, so decide before launch whether it is stored at all.":
    "Do saavdhaaniyan. GenAI naam abhi bhi “Development” mark hain, isliye kuch badal sakte hain: likhiye ki aapne kaunsa version use kiya. Aur prompts aur jawaabon ke text mein personal data ho sakta hai, isliye launch se pehle tay kijiye ki use store kiya jaaye ya nahin.",
  "opentelemetry.io, Semantic conventions for generative AI (status: Development), and the semantic-conventions-genai repository on GitHub. Check the current names before you write them into a contract.":
    "opentelemetry.io, generative AI ke semantic conventions (status: Development), aur GitHub par semantic-conventions-genai repository. Contract mein likhne se pehle maujooda naam check kijiye.",
  "Is the data ready? A gate before the spike":
    "Kya data taiyaar hai? Spike se pehle ek gate",
  "Many AI projects stall for one dull reason: the data is not ready. Before you start a spike, check the data the way a cook checks the kitchen before promising a dish.":
    "Kai AI projects ek seedhi si wajah se ruk jaate hain: data taiyaar nahin hota. Spike shuru karne se pehle data ko waise jaanchiye jaise ek cook dish ka vaada karne se pehle rasoi jaanchta hai.",
  "<strong>Source and shape.</strong> Where does the data come from, and does its format stay the same? Agree a <strong>data contract</strong> with the team that owns it: a short note on the fields, the format, how often it changes, and who warns whom before a change.":
    "<strong>Srot aur roop.</strong> Data kahan se aata hai, aur kya uska format ek jaisa rehta hai? Jo team iski maalik hai, uske saath ek <strong>data contract</strong> tay kijiye: fields, format, yeh kitni baar badalta hai, aur badlaav se pehle kaun kise batayega, is par ek chhota note.",
  "<strong>Labels and people.</strong> Who will write the right answers for the golden set? Book named experts and their hours in writing. Their time, not the model, is often the slowest part.":
    "<strong>Labels aur log.</strong> Golden set ke sahi jawaab kaun likhega? Naam wale experts aur unke ghante likhit mein book kijiye. Aksar sabse dheema hissa model nahin, unka samay hota hai.",
  "<strong>Agreement.</strong> Give the same 50 cases to two experts. If they often disagree, the guideline is unclear, and the model cannot beat them. This check is called <strong>inter-annotator agreement</strong>. Fix the guideline before you label more.":
    "<strong>Sahmati.</strong> Wahi 50 cases do experts ko dijiye. Agar woh aksar asahmat hon, to guideline saaf nahin hai, aur model unse behtar nahin kar sakta. Is jaanch ko <strong>inter-annotator agreement</strong> kehte hain. Aur labels lagane se pehle guideline theek kijiye.",
  "<strong>Change.</strong> Rules and circulars change. Decide who notices a new circular, how fast it reaches the documents the system searches, and when the search index is rebuilt.":
    "<strong>Badlaav.</strong> Niyam aur circulars badalte hain. Tay kijiye ki naya circular kaun dekhega, woh system ke khoje jaane wale documents tak kitni jaldi pahunchega, aur search index kab dobara banega.",
  "Teams often score agreement with Cohen’s kappa. It runs from 0, agreement by chance, to 1, full agreement. There is no single pass mark, so agree one before you start.":
    "Teams aksar sahmati ko Cohen’s kappa se naapti hain. Yeh 0 se chalta hai, yaani sanyog se sahmati, 1 tak, yaani poori sahmati. Koi ek pass mark nahin hai, isliye shuru karne se pehle ek tay kar lijiye.",
  "No data contract, no booked experts, or experts who disagree: the spike waits. Starting anyway only measures the mess.":
    "Data contract nahin, experts book nahin, ya experts asahmat: spike rukta hai. Phir bhi shuru karna sirf gadbad ko naapta hai.",
  "Cohen’s kappa: Cohen (1960), “A coefficient of agreement for nominal scales”. On writing guidelines and checking agreement: the Text Annotation Handbook (arXiv:2310.11780).":
    "Cohen’s kappa: Cohen (1960), “A coefficient of agreement for nominal scales”. Guidelines likhne aur sahmati jaanchne par: Text Annotation Handbook (arXiv:2310.11780).",
  "Adoption is a delivery number":
    "Apnaana bhi ek delivery number hai",
  "In a department, success means officers trust the tool enough to use it, and still check it when they should. Sign-ups do not show that. Track three numbers every week, next to accuracy:":
    "Ek vibhaag mein safalta ka matlab hai ki adhikari tool par itna bharosa karein ki use use karein, aur zaroorat par phir bhi use jaanchein. Sign-ups yeh nahin dikhaate. Har hafte accuracy ke saath teen numbers dekhiye:",
  "<strong>Override rate:</strong> how often officers change or reject the tool’s answer. Very high means they do not trust it. Close to zero can mean they have stopped checking.":
    "<strong>Override rate:</strong> adhikari kitni baar tool ka jawaab badalte ya thukraate hain. Bahut zyaada ka matlab hai ki unhein bharosa nahin. Lagbhag shoonya ka matlab ho sakta hai ki unhone jaanchna band kar diya hai.",
  "<strong>Escalations:</strong> how many cases go up to a senior officer or the review queue, and why.":
    "<strong>Escalations:</strong> kitne cases senior adhikari ya review queue tak jaate hain, aur kyon.",
  "<strong>Time to trust:</strong> how many weeks pass before an officer uses the tool on most of the cases it is meant for.":
    "<strong>Bharose ka samay:</strong> kitne hafte baad ek adhikari tool ko un zyaadatar cases par use karta hai jinke liye woh bana hai.",
  "Plan the change like a delivery, with owners and dates. Name a champion in each office. Train officers on their own real cases. Keep the old way of working ready as a fallback for the first weeks. And say clearly which public chat tools are not allowed for office files, with an approved tool to use instead, or shadow AI fills the gap.":
    "Badlaav ko ek delivery ki tarah plan kijiye, owners aur taareekhon ke saath. Har office mein ek champion chuniye. Adhikariyon ko unke apne asli cases par training dijiye. Pehle kuch hafton ke liye kaam ka purana tareeka fallback ke roop mein taiyaar rakhiye. Aur saaf bataaiye ki office files ke liye kaunse public chat tools allowed nahin hain, saath mein ek approved tool dijiye, warna shadow AI woh jagah bhar deta hai.",
  "If officers do not use the tool, or use it without checking, the project has not delivered, whatever the accuracy.":
    "Agar adhikari tool use nahin karte, ya bina jaanche use karte hain, to project ne deliver nahin kiya, accuracy chahe jo ho.",
  "When a system integrator builds it":
    "Jab system integrator ise banata hai",
  "Government projects are often built by a <strong>system integrator</strong>: an outside firm hired to build and run the system. When an answer is wrong, each side can blame the other. The firm says the department’s old data was dirty. The department says the model drifted. Settle it before it happens.":
    "Sarkaari projects aksar ek <strong>system integrator</strong> banata hai: ek bahari firm jise system banane aur chalaane ke liye rakha jaata hai. Jab koi jawaab galat hota hai, to dono taraf ek doosre ko dosh de sakte hain. Firm kehti hai ki vibhaag ka purana data ganda tha. Vibhaag kehta hai ki model badal gaya. Ise hone se pehle hi suljha lijiye.",
  "<strong>The integrator owns:</strong> the pipeline, response time, uptime, traces in an open format, and fixing its own faults on time.":
    "<strong>Integrator ki zimmedaari:</strong> pipeline, response time, uptime, open format mein traces, aur apni galtiyon ko samay par theek karna.",
  "<strong>The department owns:</strong> the golden dataset, sign-off on the evaluation by its own experts, the source data and its data contracts, and the decision to switch the tool off.":
    "<strong>Vibhaag ki zimmedaari:</strong> golden dataset, apne experts dwara evaluation par sign-off, source data aur uske data contracts, aur tool ko band karne ka faisla.",
  "<strong>Both write down:</strong> who may switch the tool off at 2 a.m., how a wrong answer is traced to the data or to the model, and who pays to fix each kind.":
    "<strong>Dono likhte hain:</strong> raat 2 baje tool ko kaun band kar sakta hai, galat jawaab ko data ya model tak kaise trace kiya jaata hai, aur har tarah ki galti theek karne ka kharcha kaun uthata hai.",
  "Hosting adds one more line. Government data usually stays on a MeitY-empanelled cloud in India. If any part, the model included, runs elsewhere, the RACI must say who approved that, and why.":
    "Hosting ek aur line jodti hai. Sarkaari data aam taur par India mein MeitY-empanelled cloud par rehta hai. Agar koi hissa, model samet, kahin aur chalta hai, to RACI mein likha hona chahiye ki use kisne approve kiya, aur kyon.",
  "Put the split into the RACI and the contract on day one. A blame argument during an incident costs hours you do not have.":
    "Yeh bantwaara pehle din hi RACI aur contract mein daaliye. Incident ke dauraan dosh ki behas un ghanton ko kha jaati hai jo aapke paas nahin hote.",
  "A small model costs a tenth of the big one per call. You plan to send it 70% of requests. What must you check before you count the saving?":
    "Ek chhota model har call par bade model ka dasvaan hissa kharcha karta hai. Aap use 70% requests bhejna chahte hain. Bachat ginne se pehle aapko kya jaanchna chahiye?",
  "That the small model is newer than the big one":
    "Ki chhota model bade se naya hai",
  "That the small model passes the answer key on the kinds of request you will send it":
    "Ki chhota model un tarah ki requests par answer key pass karta hai jo aap use bhejenge",
  "That the provider offers a discount for volume":
    "Ki provider zyaada istemaal par chhoot deta hai",
  "Nothing: a cheaper model is always a saving":
    "Kuch nahin: sasta model hamesha bachat hai",
  "Routing saves money only where the small model is good enough. If it fails on its share, users wait for retries and the big model gets the work anyway. Test it on the same answer key, per kind of request, before you route anything to it.":
    "Routing paisa tabhi bachaati hai jahan chhota model kaafi achha ho. Agar woh apne hisse par fail hota hai, to users retries ka intezaar karte hain aur kaam phir bhi bade model ke paas jaata hai. Kuch bhi route karne se pehle use usi answer key par, har tarah ki request ke liye, test kijiye.",
  "Your agent hands a refund check to a supplier’s agent over A2A. What does A2A settle for you?":
    "Aapka agent A2A ke zariye ek refund check supplier ke agent ko saunpta hai. A2A aapke liye kya tay karta hai?",
  "Who is accountable if the refund is wrong":
    "Agar refund galat ho to jawaabdeh kaun hai",
  "Whether the supplier’s agent may see the customer’s data":
    "Kya supplier ka agent customer ka data dekh sakta hai",
  "A standard way to find the other agent, hand over the task and get the result back":
    "Doosre agent ko dhoondhne, kaam saunpne aur nateeja wapas lene ka ek standard tareeka",
  "That the supplier’s agent gives correct answers":
    "Ki supplier ka agent sahi jawaab deta hai",
  "A2A carries the hand-over, as MCP carries a tool call. Who may see what, who is accountable and how good the answers are stay in your design and your contract.":
    "A2A kaam saunpne ko le jaata hai, jaise MCP tool call ko le jaata hai. Kaun kya dekh sakta hai, jawaabdeh kaun hai aur jawaab kitne achhe hain, yeh aapke design aur aapke contract mein hi rehta hai.",
  "Why ask a supplier to write traces with the OpenTelemetry GenAI names?":
    "Supplier se OpenTelemetry GenAI naamon ke saath traces likhne ko kyon kahein?",
  "So you can move to another monitoring tool without rebuilding the system":
    "Taaki aap bina system dobara banaye doosre monitoring tool par ja sakein",
  "Because it makes the model more accurate":
    "Kyonki isse model zyaada sahi hota hai",
  "Because the names will never change":
    "Kyonki naam kabhi nahin badlenge",
  "Because it removes personal data from prompts":
    "Kyonki yeh prompts se personal data hata deta hai",
  "Shared names keep your traces readable by many tools, so you are not tied to one vendor. They do not improve accuracy, they are still marked Development, and they do nothing about personal data: you decide what is stored.":
    "Saajhe naam aapke traces ko kai tools ke liye padhne laayak rakhte hain, isliye aap ek vendor se nahin bandhte. Inse accuracy nahin badhti, yeh abhi bhi Development mark hain, aur personal data ke baare mein kuch nahin karte: kya store hoga, yeh aap tay karte hain.",
  "Two experts label the same 50 cases and disagree on 18 of them. What do you do next?":
    "Do experts wahi 50 cases label karte hain aur unmein se 18 par asahmat hain. Aage aap kya karte hain?",
  "Start the spike: the model will sort it out":
    "Spike shuru kijiye: model ise suljha lega",
  "Keep the labels of the more senior expert":
    "Zyaada senior expert ke labels rakhiye",
  "Fix the labelling guideline with both experts, then check agreement again":
    "Dono experts ke saath labelling guideline theek kijiye, phir sahmati dobara jaanchiye",
  "Label more cases so the disagreement averages out":
    "Aur cases label kijiye taaki asahmati ka ausat nikal jaaye",
  "Frequent disagreement means the rule is unclear, and no model can beat its own answer key. Clear the guideline first, check agreement again, and only then label the golden set.":
    "Baar-baar asahmati ka matlab hai ki niyam saaf nahin hai, aur koi model apni hi answer key se behtar nahin kar sakta. Pehle guideline saaf kijiye, sahmati dobara jaanchiye, aur tab golden set label kijiye.",
  "Six weeks after launch, officers override the tool on almost no cases. What should you check first?":
    "Launch ke chhe hafte baad, adhikari lagbhag kisi bhi case par tool ko override nahin karte. Aapko pehle kya jaanchna chahiye?",
  "Nothing: a low override rate proves the tool is right":
    "Kuch nahin: kam override rate saabit karta hai ki tool sahi hai",
  "Whether officers have stopped checking the answers, using a sample of cases they approved":
    "Approve kiye gaye cases ke ek namoone se, kya adhikariyon ne jawaab jaanchna band kar diya hai",
  "Whether to remove the review queue to save time":
    "Kya samay bachaane ke liye review queue hata di jaaye",
  "Whether the officers need a new login":
    "Kya adhikariyon ko naya login chahiye",
  "An override rate close to zero can mean trust, or it can mean nobody checks any more. Pull a sample of approved cases and compare them with the right answer. If errors slipped through, retrain and add sure-case sampling to the queue.":
    "Shoonya ke paas override rate ka matlab bharosa ho sakta hai, ya yeh ki ab koi jaanchta hi nahin. Approve kiye gaye cases ka ek namoona nikaaliye aur sahi jawaab se milaaiye. Agar galtiyan nikal gayin, to dobara training dijiye aur queue mein pakke cases ki sampling jodiye.",
  "An integrator’s system gives a wrong answer. The firm blames old department data; the department blames model drift. What would have settled this quickly?":
    "Ek integrator ka system galat jawaab deta hai. Firm vibhaag ke purane data ko dosh deti hai; vibhaag model drift ko. Ise jaldi kya suljha deta?",
  "A bigger model":
    "Ek bada model",
  "A RACI and contract, written on day one, that split the jobs and say how a wrong answer is traced to data or model":
    "Pehle din likha gaya ek RACI aur contract, jo kaam baantta hai aur batata hai ki galat jawaab data ya model tak kaise trace hota hai",
  "A meeting with both sides after the incident":
    "Incident ke baad dono pakshon ki meeting",
  "Switching to a new integrator":
    "Naya integrator le lena",
  "Blame fights are settled before they start. The RACI and the contract name who owns the pipeline and who owns the data, and how a fault is traced. With traces in an open format, either side can check the claim.":
    "Dosh ki ladaiyan shuru hone se pehle hi suljhaayi jaati hain. RACI aur contract batate hain ki pipeline kiski hai aur data kiska, aur galti kaise trace hoti hai. Open format mein traces hon, to koi bhi paksh daave ko jaanch sakta hai.",
  "What makes a spike different from an ordinary task?":
    "Spike ek aam task se kaise alag hai?",
  "It has no deadline":
    "Iski koi deadline nahin hoti",
  "It answers one question in a fixed time, with a pass mark and a reason to stop written first":
    "Yeh tay samay mein ek sawaal ka jawaab deta hai, pass mark aur rukne ki wajah pehle se likhi hoti hai",
  "It is always done by the vendor":
    "Ise hamesha vendor karta hai",
  "It ends with a launch":
    "Iska ant launch se hota hai",
  "A spike buys an answer, not a feature. The time box, the threshold for yes and the kill criterion are written before it starts, so the result decides the next step.":
    "Spike ek jawaab khareedta hai, feature nahin. Samay ki seema, haan ki seema aur kill criterion shuru hone se pehle likhe jaate hain, taaki nateeja agla kadam tay kare.",
  "A new extraction model is ready. What is the safest first step on the live portal?":
    "Ek naya extraction model taiyaar hai. Live portal par sabse surakshit pehla kadam kya hai?",
  "Switch every user to it on Monday":
    "Somvaar ko har user ko us par switch kar dijiye",
  "Run it in shadow mode on real traffic, compare with what really happened, then show it to a small share first":
    "Ise asli traffic par shadow mode mein chalaaiye, jo sach mein hua usse milaaiye, phir pehle ek chhote hisse ko dikhaaiye",
  "Ask users to report any problems":
    "Users se koi bhi dikkat batane ko kahiye",
  "Wait for the vendor’s approval":
    "Vendor ki manzoori ka intezaar kijiye",
  "Shadow mode tests on real traffic with no one affected. A canary release then shows it to a few users first, with a way back if the numbers drop.":
    "Shadow mode asli traffic par bina kisi ko prabhaavit kiye test karta hai. Phir canary release ise pehle kuch users ko dikhaata hai, aur numbers girein to wapas jaane ka raasta rehta hai.",
  "Personal data leaks through the tool at 11 p.m. Under the CERT-In directions, how soon must the incident be reported?":
    "Raat 11 baje tool se personal data leak hota hai. CERT-In directions ke hisaab se incident kitni jaldi report karna hai?",
  "Within 6 hours of noticing it":
    "Pata chalne ke 6 ghante ke andar",
  "Within 72 hours":
    "72 ghante ke andar",
  "At the next monthly review":
    "Agle mahine ki review par",
  "Only if a customer complains":
    "Sirf tab jab koi customer shikaayat kare",
  "CERT-In’s 2022 directions ask for reportable incidents within 6 hours of noticing them. The DPDP breach notices run on their own clock as well, so the runbook names who files each one.":
    "CERT-In ke 2022 ke directions report karne laayak incidents ko pata chalne ke 6 ghante ke andar maangte hain. DPDP breach notices ki apni alag ghadi bhi hoti hai, isliye runbook batata hai ki har ek kaun file karega.",
  "Which SLA clause protects you best when you buy an AI service?":
    "AI service khareedte samay kaunsa SLA clause aapko sabse achhi suraksha deta hai?",
  "The vendor’s accuracy on its own benchmark":
    "Vendor ki apne benchmark par accuracy",
  "Accuracy on your own test set, with notice before any model change":
    "Aapke apne test set par accuracy, aur model badalne se pehle soochna",
  "A promise that the model is the latest one":
    "Vaada ki model sabse naya hai",
  "Unlimited calls for a fixed fee":
    "Ek tay fees par unlimited calls",
  "A benchmark is the vendor’s exam, not yours. Tie the SLA to your own test set, and ask for notice before the model behind the service changes, so you can test it again.":
    "Benchmark vendor ka imtihaan hai, aapka nahin. SLA ko apne test set se jodiye, aur service ke peeche ka model badalne se pehle soochna maangiye, taaki aap use dobara test kar sakein.",
  "Which step helps officers adopt a new tool most?":
    "Naya tool apnaane mein adhikariyon ki sabse zyaada madad kaunsa kadam karta hai?",
  "A launch email with a user manual":
    "User manual ke saath ek launch email",
  "Training on their own real cases, with a named champion in each office and the old way kept as a fallback":
    "Unke apne asli cases par training, har office mein ek naam wala champion aur purana tareeka fallback ke roop mein",
  "Counting logins every day":
    "Har din logins ginna",
  "Removing the old way of working on day one":
    "Pehle din hi kaam ka purana tareeka hata dena",
  "People trust what they have seen work on their own cases. A champion answers questions nearby, and a fallback lowers the risk of trying. Logins measure visits, not use.":
    "Log us par bharosa karte hain jo unhone apne cases par kaam karte dekha ho. Champion paas mein sawaalon ke jawaab deta hai, aur fallback koshish karne ka jokhim kam karta hai. Logins aana-jaana naapte hain, istemaal nahin.",
  "Scoping, buying, rolling out and running AI work, and getting people to use it.":
    "AI ke kaam ka scope tay karna, khareedna, rollout karna aur chalaana, aur logon se use karwana.",
  "Turn an open AI question into a time-boxed spike, with data that is ready and a reason to stop written first.":
    "Ek khule AI sawaal ko samay-seema wale spike mein badaliye, taiyaar data aur pehle se likhi rukne ki wajah ke saath.",
  "Knows an AI result is a chance, not a promise":
    "Jaanta hai ki AI ka nateeja ek sambhavna hai, vaada nahin",
  "Can write a spike with a time box, a threshold and a kill criterion":
    "Samay-seema, threshold aur kill criterion ke saath spike likh sakta hai",
  "Can run a data readiness gate: data contract, booked experts, agreement check":
    "Data readiness gate chala sakta hai: data contract, book kiye experts, sahmati ki jaanch",
  "Can give a range estimate with a confidence and defend it to a funder":
    "Confidence ke saath range estimate de sakta hai aur funder ke saamne uska bachaav kar sakta hai",
  "Put an AI part into a live system in safe steps, and keep it safe after launch.":
    "Ek AI hissa live system mein surakshit kadmon mein daaliye, aur launch ke baad bhi use surakshit rakhiye.",
  "Knows launch is the start of the work, not the end":
    "Jaanta hai ki launch kaam ki shuruaat hai, ant nahin",
  "Can plan shadow mode, a canary release and a fallback":
    "Shadow mode, canary release aur fallback plan kar sakta hai",
  "Can write an incident runbook timed to the reporting rules":
    "Reporting ke niyamon ke hisaab se samay wala incident runbook likh sakta hai",
  "Can plan a model migration before a deprecation date":
    "Deprecation ki taareekh se pehle model migration plan kar sakta hai",
  "Buy AI on your own evidence, and split the work with suppliers so faults can be traced.":
    "Apne saboot par AI khareediye, aur suppliers ke saath kaam aise baantiye ki galtiyan trace ho sakein.",
  "Knows a vendor benchmark is not your test":
    "Jaanta hai ki vendor ka benchmark aapka test nahin hai",
  "Can write RFP questions and SLA clauses tied to your own test set":
    "Apne test set se jude RFP sawaal aur SLA clauses likh sakta hai",
  "Can split jobs between an integrator and the department in a RACI":
    "RACI mein integrator aur vibhaag ke beech kaam baant sakta hai",
  "Can take a buying pack through GeM and the government gates":
    "Buying pack ko GeM aur sarkaari gates se guzaar sakta hai",
  "Get officers and staff to use the tool, and to keep checking it, and measure both.":
    "Adhikariyon aur staff se tool use karwaaiye, aur use jaanchte rehne ko kahiye, aur dono ko naapiye.",
  "Knows a tool nobody uses has delivered nothing":
    "Jaanta hai ki jo tool koi use nahin karta, usne kuch deliver nahin kiya",
  "Can track override rate, escalations and time to trust":
    "Override rate, escalations aur bharose ka samay track kar sakta hai",
  "Can plan champions, training on real cases and a fallback":
    "Champions, asli cases par training aur fallback plan kar sakta hai",
  "Can spot and answer shadow AI with an approved tool":
    "Shadow AI ko pehchaan sakta hai aur approved tool se jawaab de sakta hai",
  "Data readiness gate":
    "Data readiness gate",
  "Fill it before a spike starts. If any line is empty, the spike waits.":
    "Spike shuru hone se pehle ise bhariye. Agar koi line khaali hai, to spike rukta hai.",
  "Data source and owner":
    "Data ka srot aur maalik",
  "Where the data comes from, and the team that owns it":
    "Data kahan se aata hai, aur kaunsi team uski maalik hai",
  "Data contract":
    "Data contract",
  "Fields, format, how often it changes, and who warns whom before a change":
    "Fields, format, yeh kitni baar badalta hai, aur badlaav se pehle kaun kise batata hai",
  "Experts for the golden set":
    "Golden set ke experts",
  "Names, hours booked, and who approved their time":
    "Naam, book kiye ghante, aur unka samay kisne approve kiya",
  "Agreement check":
    "Sahmati ki jaanch",
  "Cases given to two experts, how many they agreed on, and the score agreed in advance":
    "Do experts ko diye cases, kitnon par woh sahmat the, aur pehle se tay score",
  "When rules change":
    "Jab niyam badlein",
  "Who notices a new circular, how fast documents are updated, and when the index is rebuilt":
    "Naya circular kaun dekhega, documents kitni jaldi update honge, aur index kab dobara banega",
  "Gate decision":
    "Gate ka faisla",
  "Go, or wait, and what is missing":
    "Aage badhiye, ya rukiye, aur kya kami hai",
  "Adoption plan":
    "Apnaane ka plan",
  "Fill it before launch. It names who must use the tool, how they learn it, and the weekly numbers that show whether they trust it.":
    "Launch se pehle ise bhariye. Yeh batata hai ki tool kise use karna hai, woh use kaise seekhenge, aur har hafte ke woh numbers jo dikhate hain ki unhein bharosa hai ya nahin.",
  "Who must use it":
    "Ise kise use karna hai",
  "Offices, roles and how many officers":
    "Offices, roles aur kitne adhikari",
  "Champions":
    "Champions",
  "One named person in each office":
    "Har office mein ek naam wala vyakti",
  "Training on real cases":
    "Asli cases par training",
  "Which cases, when, and who leads it":
    "Kaunse cases, kab, aur kaun karayega",
  "Fallback":
    "Fallback",
  "How the old way keeps working, and until when":
    "Purana tareeka kaise chalta rahega, aur kab tak",
  "Weekly numbers":
    "Har hafte ke numbers",
  "Override rate, escalations and time to trust: the targets, and who reads them":
    "Override rate, escalations aur bharose ka samay: lakshya, aur unhein kaun padhta hai",
  "Approved tool and shadow AI":
    "Approved tool aur shadow AI",
  "What staff may use for office files, and what they may not":
    "Office files ke liye staff kya use kar sakta hai, aur kya nahin",
  "Signs it is not working":
    "Kaam na karne ke sanket",
  "The numbers that would make you pause the rollout":
    "Woh numbers jinse aap rollout rok denge",
  "Think of a phone line between two offices. A2A is an open protocol that lets one AI agent find another agent, hand it a task and get the result back, even across companies. The Linux Foundation runs it.":
    "Do offices ke beech ek phone line sochiye. A2A ek open protocol hai jisse ek AI agent doosre agent ko dhoondh sakta hai, use kaam saunp sakta hai aur nateeja wapas le sakta hai, alag companies ke beech bhi. Ise Linux Foundation chalaati hai.",
  "Think of a shipping label every courier can read. OpenTelemetry is an open standard for traces, metrics and logs. Its gen_ai names describe AI calls the same way in every monitoring tool.":
    "Ek shipping label sochiye jo har courier padh sake. OpenTelemetry traces, metrics aur logs ka ek open standard hai. Iske gen_ai naam har monitoring tool mein AI calls ko ek hi tarah se bataate hain.",
  "Think of a toll booth on the only road out. An AI gateway is one checkpoint that every model call passes through, where spend is counted, limits are applied and models can be switched.":
    "Bahar jaane wali ikloti sadak par ek toll booth sochiye. AI gateway ek checkpoint hai jisse har model call guzarti hai, jahan kharcha gina jaata hai, seema lagti hai aur model badle ja sakte hain.",
  "Think of two teachers marking the same answer sheet. Inter-annotator agreement is how often two experts give the same label to the same case. Low agreement means the labelling guideline is unclear. Cohen’s kappa is one common score for it.":
    "Ek hi answer sheet jaanchte do teachers sochiye. Inter-annotator agreement yeh hai ki do experts ek hi case ko kitni baar ek jaisa label dete hain. Kam sahmati ka matlab hai ki labelling guideline saaf nahin hai. Cohen’s kappa iska ek aam score hai.",
  "Think of how often a driver takes over from cruise control. The override rate is how often people change or reject the tool’s answer. Very high means low trust; close to zero can mean nobody checks any more.":
    "Sochiye ki driver kitni baar cruise control se control wapas leta hai. Override rate yeh hai ki log kitni baar tool ka jawaab badalte ya thukraate hain. Bahut zyaada ka matlab kam bharosa; lagbhag shoonya ka matlab ho sakta hai ki ab koi jaanchta nahin.",
  "Think of a building contractor hired to build and look after an office. A system integrator is an outside firm hired to build and run a system for a department. The RACI and the contract say which faults are theirs.":
    "Ek office banane aur sambhaalne ke liye rakha gaya building contractor sochiye. System integrator ek bahari firm hai jise vibhaag ke liye system banane aur chalaane ke liye rakha jaata hai. RACI aur contract batate hain ki kaunsi galtiyan unki hain.",
  "Share of calls sent to the small model (%)":
    "Chhote model ko bheji gayi calls ka hissa (%)",
  "Small model: price per 1M input tokens ($)":
    "Chhota model: har 1M input tokens ki keemat ($)",
  "Small model: price per 1M output tokens ($)":
    "Chhota model: har 1M output tokens ki keemat ($)",
  "Model calls per task":
    "Har task mein model calls",
  "1 for a single answer; an agent that loops may call the model many times":
    "Ek jawaab ke liye 1; loop karne wala agent model ko kai baar bula sakta hai",
  "Monthly budget cap (₹)":
    "Mahine ki budget seema (₹)",
  "the AI gateway stops calls past this":
    "AI gateway iske baad calls rok deta hai",
  "Big model: input cost per call ($)":
    "Bada model: har call ka input kharcha ($)",
  "Big model: output cost per call ($)":
    "Bada model: har call ka output kharcha ($)",
  "Big model: cost per call ($)":
    "Bada model: har call ka kharcha ($)",
  "Small model: cost per call ($)":
    "Chhota model: har call ka kharcha ($)",
  "Cost per call after routing ($)":
    "Routing ke baad har call ka kharcha ($)",
  "Model calls per successful answer":
    "Har safal jawaab par model calls",
  "retries and agent loops both add calls":
    "retries aur agent loops dono calls badhate hain",
  "Budget left this month (₹)":
    "Is mahine bacha budget (₹)",
  "below zero means over the cap":
    "shoonya se neeche ka matlab seema se upar",
  "Cost per successful answer, big model only ($)":
    "Har safal jawaab ka kharcha, sirf bada model ($)",
  "Saving from routing (%)":
    "Routing se bachat (%)",
  "test the small model on the answer key first":
    "pehle chhote model ko answer key par test kijiye",
});
