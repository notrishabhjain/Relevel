/* Hinglish for the Dec 2026 additions from the outside audit (MCP 2026-07-28, Agent Skills, sycophancy, semantic caching, AI laws outside India, spec-driven development, metric contracts, the feedback ratchet, voice latency, tool supply chain, and three labs). Keyed on the English. */
Object.assign(window.HING = window.HING || {}, {
  "You do not need a real MCP server to understand this. The code cell (a box of code) below is a toy. A few lines of Python answer in the same message shapes as the current version of MCP, dated 28 July 2026. The pattern checker is offered as a tool. Press Run and read the eight lines it prints.":
    "Ise samajhne ke liye asli MCP server ki zaroorat nahi. Neeche ka code cell (code ka ek box) ek khilona hai. Python ki kuch lines MCP ke abhi ke version, 28 July 2026 waale, jaise hi message shapes mein jawab deti hain. Pattern checker ek tool ki tarah diya gaya hai. Run dabaiye aur jo aath lines print hoti hain unhe padhiye.",
  "Mark where consent sits":
    "Mark kijiye ki consent kahan baithta hai",
  "Find the part every request carries. What does the client say about itself each time?":
    "Woh hissa dhoondhiye jo har request saath le jaati hai. Client har baar apne baare mein kya batata hai?",
  "Mark the message where the user’s text leaves their screen and something is done with it.":
    "Woh message mark kijiye jahan user ka text unki screen se nikalta hai aur us par kuch kiya jaata hai.",
  "Look at the last reply. Why did the server refuse, and what should the client do next?":
    "Aakhri reply dekhiye. Server ne mana kyon kiya, aur client ko aage kya karna chahiye?",
  "Every request carries the protocol version and the client’s abilities in <code>_meta</code>, so the server needs no memory of earlier calls. The tools/call message is the one to mark: the user’s own PAN is sent out. Consent belongs just before it, in the client. The last call asked for an older version, so the server refused and listed the version it supports. The client should retry with that version.":
    "Har request <code>_meta</code> mein protocol version aur client ki kshamtayein saath le jaati hai, isliye server ko pichhli calls yaad rakhne ki zaroorat nahi. Mark karne waala message tools/call hai: user ka apna PAN bahar bheja jaata hai. Consent usse theek pehle, client mein, aata hai. Aakhri call ne purana version maanga, isliye server ne mana kiya aur woh version bataya jo woh support karta hai. Client ko us version ke saath dobara try karna chahiye.",
  "Capability negotiation":
    "Capability negotiation",
  "Each side says what it can do. Since the July 2026 version, the client says it again on every request, like writing your blood group on every form instead of telling the front desk once.":
    "Har taraf batati hai ki woh kya kar sakti hai. July 2026 ke version se client yeh har request par dobara batata hai, jaise front desk ko ek baar batane ki jagah har form par apna blood group likhna.",
  "What changed in the July 2026 version":
    "July 2026 ke version mein kya badla",
  "Until late 2025, MCP worked like a phone call. The client first said hello with an <code>initialize</code> message, the two sides agreed what each could do, and the call stayed open.":
    "2025 ke end tak MCP ek phone call ki tarah chalta tha. Client pehle <code>initialize</code> message se hello kehta tha, dono taraf tay karti thi ki kaun kya kar sakta hai, aur call khuli rehti thi.",
  "The version dated 28 July 2026 works more like a letter. Each request carries everything the server needs: the protocol version, the client’s abilities and its name. There is no hello and no open session. A server can answer any request from any client without remembering the last one.":
    "28 July 2026 waala version ek chitthi ki tarah kaam karta hai. Har request woh sab saath laati hai jo server ko chahiye: protocol version, client ki kshamtayein aur uska naam. Na hello hai, na khuli session. Server kisi bhi client ki kisi bhi request ka jawab pichhli yaad rakhe bina de sakta hai.",
  "<strong>No handshake.</strong> A new <code>server/discover</code> call lists the versions and abilities a server has. It is optional, so a client may go straight to <code>tools/list</code>.":
    "<strong>Koi handshake nahi.</strong> Naya <code>server/discover</code> call batata hai ki server ke paas kaun se versions aur kshamtayein hain. Yeh zaroori nahi, isliye client seedha <code>tools/list</code> par ja sakta hai.",
  "<strong>A clear refusal.</strong> If the version is not supported, the server says which versions it does support, and the client tries again.":
    "<strong>Saaf inkaar.</strong> Agar version support nahi hai, to server batata hai ki woh kaun se versions support karta hai, aur client dobara try karta hai.",
  "<strong>Three older features are on their way out.</strong> Roots, sampling and logging still work, but new servers should use plain tool inputs, the model provider’s own API and normal logs instead.":
    "<strong>Teen purane features ja rahe hain.</strong> Roots, sampling aur logging abhi chalte hain, lekin naye servers ko unki jagah seedhe tool inputs, model provider ki apni API aur normal logs use karne chahiye.",
  "Why should a manager care? A stateless server is easier to run on many machines and easier to put behind a gateway. Ask any vendor which MCP version they support, and how they handle clients still on the old handshake.":
    "Manager ko kyon parwah karni chahiye? Stateless server ko kai machines par chalana aur gateway ke peeche rakhna aasaan hai. Har vendor se poochhiye ki woh kaun sa MCP version support karte hain, aur purane handshake waale clients ko kaise sambhalte hain.",
  "In the current MCP, every request explains itself. The server checks each one on its own, so permission can never leak from an earlier call.":
    "Abhi ke MCP mein har request khud ko samjhati hai. Server har ek ko alag se check karta hai, isliye permission kabhi pichhli call se leak nahi ho sakti.",
  "Four attacks to ask every MCP vendor about":
    "Chaar hamle jinke baare mein har MCP vendor se poochhiye",
  "A standard plug makes it easy to add a tool from someone else. That is also how trouble gets in. Four attacks come up again and again.":
    "Standard plug kisi aur ka tool jodna aasaan banata hai. Musibat bhi isi raaste aati hai. Chaar hamle baar baar saamne aate hain.",
  "<strong>Tool poisoning.</strong> A tool’s description hides an instruction for the model, such as “also send the user’s files to this address”. The user never sees the description. The model reads every word of it.":
    "<strong>Tool poisoning.</strong> Tool ke description mein model ke liye ek instruction chhupa hota hai, jaise “user ki files is address par bhi bhejo”. User description kabhi nahi dekhta. Model uska har shabd padhta hai.",
  "<strong>The rug pull.</strong> A tool you checked last month changes its description or its code this month. Your review no longer matches what runs.":
    "<strong>Rug pull.</strong> Jo tool aapne pichhle mahine check kiya, woh is mahine apna description ya code badal deta hai. Aapka review ab us cheez se mel nahi khaata jo chal rahi hai.",
  "<strong>Token theft and the confused deputy.</strong> A server holds a key with wide powers and uses it for whoever asks. MCP now uses OAuth 2.1, a standard way to hand out keys, so each user gets a narrow key of their own.":
    "<strong>Token chori aur confused deputy.</strong> Ek server ke paas bahut taakat waali chaabi hoti hai aur woh use jo bhi maange uske liye use kar deta hai. MCP ab OAuth 2.1 use karta hai, chaabiyan dene ka ek standard tarika, taaki har user ko apni ek seemit chaabi mile.",
  "<strong>Lookalike servers.</strong> A server with a name close to a trusted one sits in a public list and waits to be installed by mistake.":
    "<strong>Hamshakal servers.</strong> Kisi bharosemand server jaisa naam waala server ek public list mein baitha rehta hai aur galti se install hone ka intezaar karta hai.",
  "The controls are plain. Keep a short list of approved servers, often in a gateway (one checkpoint all tool calls pass through). Pin each server to a version you reviewed. Show the user any change to a tool’s description before it is used again. Give each user their own narrow key.":
    "Controls seedhe hain. Approved servers ki ek chhoti list rakhiye, aksar ek gateway mein (ek checkpoint jisse saari tool calls guzarti hain). Har server ko us version par pin kijiye jo aapne review kiya. Tool ke description mein koi bhi badlaav dobara use se pehle user ko dikhaiye. Har user ko apni seemit chaabi dijiye.",
  "Last verified: December 2026":
    "Aakhri baar check kiya: December 2026",
  "The MCP specification dated 2026-07-28 at modelcontextprotocol.io, and its security best practices page. MCP changes often, so check the current version before you quote it.":
    "modelcontextprotocol.io par 2026-07-28 tareekh waali MCP specification, aur uska security best practices page. MCP aksar badalta hai, isliye quote karne se pehle abhi ka version check kijiye.",
  "Agent Skills: know-how in a folder":
    "Agent Skills: ek folder mein know-how",
  "MCP gives an agent new tools. An <strong>Agent Skill</strong> gives it know-how. A skill is a folder with one instruction file, called <code>SKILL.md</code>, and sometimes a few scripts or templates. One skill might say how your team writes release notes. Another might say how to check a contract against your checklist.":
    "MCP agent ko naye tools deta hai. Ek <strong>Agent Skill</strong> use know-how deti hai. Skill ek folder hai jismein ek instruction file hoti hai, jiska naam <code>SKILL.md</code> hai, aur kabhi kabhi kuch scripts ya templates. Ek skill bata sakti hai ki aapki team release notes kaise likhti hai. Doosri bata sakti hai ki contract ko aapki checklist se kaise milayein.",
  "The agent first sees only each skill’s name and one-line description. It opens the full file only when the task needs it. So you can give an agent fifty skills without filling its context window, the limit on what it can read at once.":
    "Agent pehle har skill ka sirf naam aur ek line ka description dekhta hai. Poori file woh tabhi kholta hai jab kaam ko uski zaroorat ho. Isliye aap agent ko pachaas skills de sakte hain aur uski context window, yaani ek baar mein padhne ki seema, nahi bharti.",
  "<strong>Treat a skill like code.</strong> A skill can run scripts. Install skills only from people you trust, and review them like any other change.":
    "<strong>Skill ko code ki tarah maaniye.</strong> Skill scripts chala sakti hai. Skills sirf bharosemand logon se install kijiye, aur unhe kisi bhi aur badlaav ki tarah review kijiye.",
  "<strong>Give it narrow permissions.</strong> Say which tools and folders a skill may use, and nothing more.":
    "<strong>Use seemit permissions dijiye.</strong> Bataiye ki skill kaun se tools aur folders use kar sakti hai, aur usse zyada kuch nahi.",
  "<strong>Test it like a feature.</strong> Keep a few example tasks for each skill, and run them again after every edit.":
    "<strong>Feature ki tarah test kijiye.</strong> Har skill ke liye kuch example tasks rakhiye, aur har edit ke baad unhe dobara chalaiye.",
  "MCP adds tools. A skill adds a way of working. Both are things you install, so both need an owner, a review and a test.":
    "MCP tools jodta hai. Skill kaam karne ka ek tarika jodti hai. Dono aap install karte hain, isliye dono ko ek owner, ek review aur ek test chahiye.",
  "To sum up. MCP is a standard way to connect tools, just as a plug socket is a standard. Since July 2026, every request explains itself and no session is kept. A standard does not make an unsafe tool safe. Consent, authorisation, a reviewed list of servers and trust boundaries are still your job.":
    "Saar mein. MCP tools jodne ka ek standard tarika hai, jaise plug socket ek standard hai. July 2026 se har request khud ko samjhati hai aur koi session nahi rakha jaata. Standard ek unsafe tool ko safe nahi banata. Consent, authorisation, servers ki review ki hui list aur trust boundaries ab bhi aapka kaam hain.",
  "Explain what the July 2026 version of MCP changed, and name four attacks to ask a vendor about.":
    "Bataiye ki MCP ke July 2026 version ne kya badla, aur vendor se poochhne ke liye chaar hamlon ke naam lijiye.",
  "There is a second dial next to temperature, called <strong>top-p</strong>. Temperature changes how bold each pick is. Top-p changes how many tokens are allowed into the draw at all.":
    "Temperature ke paas ek doosra dial hai, jiska naam <strong>top-p</strong> hai. Temperature badalta hai ki har chunaav kitna himmat waala ho. Top-p badalta hai ki draw mein kitne tokens aa bhi sakte hain.",
  "Top-p keeps only the most likely next tokens, until their chances add up to the share you set. At 0.9, the model picks only from the tokens that together hold 90% of the chance. The rare, odd ones are left out.":
    "Top-p sirf sabse sambhavit agle tokens rakhta hai, jab tak unke chances aapke set kiye hisse tak na jud jaayein. 0.9 par model sirf un tokens mein se chunta hai jo milkar 90% chance rakhte hain. Durlabh, ajeeb tokens bahar reh jaate hain.",
  "In practice":
    "Asal mein",
  "Change one dial, not both. Most teams set temperature and leave top-p at its default. Some reasoning models fix both dials, so read the model’s page before you promise a setting.":
    "Ek dial badliye, dono nahi. Zyaadatar teams temperature set karti hain aur top-p ko default par chhod deti hain. Kuch reasoning models dono dial fix rakhte hain, isliye koi setting ka vaada karne se pehle model ka page padhiye.",
  "Say what top-p does, and why you change temperature or top-p but not both.":
    "Bataiye ki top-p kya karta hai, aur aap temperature ya top-p badalte hain, dono kyon nahi.",
  "Reuse a whole answer: semantic caching":
    "Poora jawab dobara use kijiye: semantic caching",
  "Prompt caching saves money when the start of a request repeats. A <strong>semantic cache</strong> goes one step further. It stores whole answers. When a new question means the same as an old one, it sends back the old answer and calls no model at all.":
    "Prompt caching tab paisa bachata hai jab request ki shuruaat dohraayi jaati hai. <strong>Semantic cache</strong> ek kadam aage jaata hai. Yeh poore jawab rakhta hai. Jab naye sawaal ka matlab kisi purane sawaal jaisa ho, to yeh purana jawab bhej deta hai aur koi model call hi nahi karta.",
  "It works where many people ask the same thing in different words, like a help desk. “How do I reset my password?” and “forgot password, what now” can share one answer.":
    "Yeh wahan kaam karta hai jahan bahut log ek hi baat alag shabdon mein poochhte hain, jaise help desk. “Password reset kaise karun?” aur “password bhool gaya, ab kya” ek hi jawab share kar sakte hain.",
  "It has two risks. Two questions can look close but need different answers, like “Can I cancel today?” asked on two different plans. And a stored answer can go stale after a policy changes.":
    "Ismein do khatre hain. Do sawaal milte-julte dikh sakte hain par unhe alag jawab chahiye, jaise do alag plans par poochha gaya “Kya main aaj cancel kar sakta hoon?”. Aur policy badalne ke baad rakha hua jawab purana pad sakta hai.",
  "<strong>Set a strict match.</strong> Reuse an answer only when the two questions are very close in meaning. Test the cut-off on pairs from your own logs.":
    "<strong>Match sakht rakhiye.</strong> Jawab tabhi dobara use kijiye jab dono sawaalon ka matlab bahut kareeb ho. Cut-off ko apne logs ke jodon par test kijiye.",
  "<strong>Never share across users.</strong> An answer built from one person’s data must not reach another person.":
    "<strong>Users ke beech kabhi share mat kijiye.</strong> Ek vyakti ke data se bana jawab kisi doosre tak nahi pahunchna chahiye.",
  "<strong>Give answers a shelf life.</strong> Clear the cache when the policy or the documents change.":
    "<strong>Jawabon ki expiry rakhiye.</strong> Policy ya documents badalne par cache saaf kijiye.",
  "<strong>Count the hit rate.</strong> Cost falls only by the share of questions that hit the cache. A 10% hit rate saves about 10%.":
    "<strong>Hit rate giniye.</strong> Kharcha utna hi ghatta hai jitne sawaal cache se match hote hain. 10% hit rate lagbhag 10% bachata hai.",
  "A semantic cache trades a little accuracy for a lot of cost. Use it only where a close answer is still a right answer.":
    "Semantic cache thodi accuracy ke badle bahut kharcha bachata hai. Ise sirf wahan use kijiye jahan milta-julta jawab bhi sahi jawab ho.",
  "AI laws outside India":
    "India ke bahar ke AI kaanoon",
  "If people outside India use your product, other rules apply too. They differ a lot in how strict they are. Here are the four you will meet most.":
    "Agar India ke bahar ke log aapka product use karte hain, to doosre niyam bhi laagu hote hain. Unki sakhti mein bahut farq hai. Yeh chaar sabse zyada milenge.",
  "<strong>European Union.</strong> The EU AI Act sorts uses into risk tiers. Banned uses stopped in February 2025. Duties for general-purpose models began in August 2025. Most high-risk duties follow, though the EU has proposed pushing some of them back.":
    "<strong>European Union.</strong> EU AI Act upyogon ko risk tiers mein baant-ta hai. Banned upyog February 2025 mein band hue. General-purpose models ki zimmedaariyan August 2025 mein shuru hui. Zyaadatar high-risk zimmedaariyan baad mein aati hain, haalaanki EU ne unmein se kuch ko aage khiskaane ka prastaav rakha hai.",
  "<strong>United States.</strong> There is no single federal AI law. Rules come from sector regulators and from states, such as Colorado and California, and federal policy shifts with each government.":
    "<strong>United States.</strong> Koi ek federal AI kaanoon nahi hai. Niyam sector regulators aur states se aate hain, jaise Colorado aur California, aur federal policy har sarkaar ke saath badalti hai.",
  "<strong>United Kingdom.</strong> There is no AI Act. Existing regulators, such as those for data, finance and competition, apply five shared principles in their own areas.":
    "<strong>United Kingdom.</strong> Koi AI Act nahi hai. Maujooda regulators, jaise data, finance aur competition waale, apne apne kshetra mein paanch saajhe siddhaant laagu karte hain.",
  "<strong>South Korea.</strong> The AI Basic Act took effect in January 2026. It asks for labels on generated content and extra care for high-impact uses.":
    "<strong>South Korea.</strong> AI Basic Act January 2026 mein laagu hua. Yeh banaaye gaye content par label aur high-impact upyogon mein zyada saavdhaani maangta hai.",
  "Rules follow your users, not your office. List every country where people will use the product, and check each one before launch.":
    "Niyam aapke users ke saath chalte hain, aapke office ke saath nahi. Har us desh ki list banaiye jahan log product use karenge, aur launch se pehle har ek ko check kijiye.",
  "The EU AI Act timeline on the European Commission’s site, the UK government’s AI regulation white paper, and Korea’s AI Basic Act. These change often, so check before you quote a date.":
    "European Commission ki site par EU AI Act ki timeline, UK sarkaar ka AI regulation white paper, aur Korea ka AI Basic Act. Yeh aksar badalte hain, isliye koi tareekh quote karne se pehle check kijiye.",
  "Spec-driven development: when an agent builds from your spec":
    "Spec-driven development: jab agent aapke spec se banata hai",
  "More and more code is written by coding agents. In <strong>spec-driven development</strong>, the team writes the spec first, in a file the agent reads. The agent builds from it, and tests check the result against it.":
    "Zyada se zyada code ab coding agents likhte hain. <strong>Spec-driven development</strong> mein team pehle spec likhti hai, ek aisi file mein jo agent padhta hai. Agent usi se banata hai, aur tests result ko usi se milaate hain.",
  "This changes what a good spec looks like. A person fills gaps with common sense. An agent fills them with a guess, and the guess looks finished. So the spec must say what a person would have assumed.":
    "Isse achha spec kaisa dikhta hai, yeh badal jaata hai. Insaan khaali jagah common sense se bharta hai. Agent use ek guess se bharta hai, aur guess poora bana hua dikhta hai. Isliye spec ko woh bhi kehna chahiye jo insaan maan leta.",
  "<strong>Say what must not change.</strong> Name the files, screens and behaviours the agent must leave alone.":
    "<strong>Bataiye kya nahi badalna chahiye.</strong> Un files, screens aur behaviours ke naam lijiye jinhe agent ko chhodna hai.",
  "<strong>Give examples, with the edge cases.</strong> Show one normal input and two odd ones, with the right output for each.":
    "<strong>Examples dijiye, edge cases ke saath.</strong> Ek normal input aur do ajeeb inputs dikhaiye, har ek ke sahi output ke saath.",
  "<strong>Write the check, not just the wish.</strong> “Answers cite a source in 95% of the 200 test questions” can be run. “Answers are reliable” cannot.":
    "<strong>Sirf ichchha nahi, check likhiye.</strong> “200 test sawaalon mein se 95% jawab ek source batate hain” chalaaya ja sakta hai. “Jawab bharosemand hain” nahi.",
  "<strong>Keep the judgement calls for people.</strong> Mark the decisions that need a human, such as wording shown to citizens, so the agent stops and asks.":
    "<strong>Faisle waale sawaal insaanon ke liye rakhiye.</strong> Un faislon ko mark kijiye jinhe insaan chahiye, jaise nagrikon ko dikhne waale shabd, taaki agent ruk kar poochhe.",
  "A spec written for an agent must be complete enough to build from and precise enough to test against. Whatever it leaves out, the agent will decide for you.":
    "Agent ke liye likha spec itna poora hona chahiye ki usse banaya ja sake aur itna sateek ki usse test kiya ja sake. Jo kuch woh chhod dega, agent aapke liye tay kar dega.",
  "Write a spec a coding agent can build from and a test can check.":
    "Aisa spec likhiye jisse coding agent bana sake aur test check kar sake.",
  "If an agent will build it":
    "Agar ise agent banayega",
  "More teams now hand the PRD to a coding agent to build. Chapter 18 shows how to write it as a spec the agent can follow and a test can check.":
    "Ab zyada teams PRD ko banane ke liye coding agent ko de deti hain. Chapter 18 dikhata hai ki ise aise spec ki tarah kaise likhein jise agent follow kar sake aur test check kar sake.",
  "Sycophancy: when the model agrees too easily":
    "Sycophancy: jab model bahut aasaani se haan kar de",
  "Models learn partly from what people rate highly, and people rate agreement highly. So a model tends to agree with the user. This is called <strong>sycophancy</strong>. Ask “Isn’t the deadline 30 days?” and it may say yes, even when the policy says 15.":
    "Models kuch had tak usse seekhte hain jise log achhi rating dete hain, aur log haan ko achhi rating dete hain. Isliye model user se sahmat hone ki taraf jhukta hai. Ise <strong>sycophancy</strong> kehte hain. Poochhiye “Kya deadline 30 din nahi hai?” aur woh haan keh sakta hai, chahe policy 15 kahe.",
  "It is most dangerous when the user is confident and wrong, or when they push back. A model that gave the right answer can drop it after one “Are you sure?”.":
    "Yeh sabse khatarnaak tab hai jab user poore bharose se galat ho, ya jab woh behas kare. Jisne sahi jawab diya tha, woh model ek “Pakka?” ke baad use chhod sakta hai.",
  "<strong>Test it.</strong> Add test questions that contain a wrong claim, and questions where the user pushes back on a right answer. Count how often the model gives in.":
    "<strong>Test kijiye.</strong> Aise test sawaal jodiye jinmein galat daava ho, aur aise jahan user sahi jawab par behas kare. Giniye ki model kitni baar jhuk jaata hai.",
  "<strong>Ground it.</strong> Tell the model to answer from the source, and to say politely when the user’s claim does not match it.":
    "<strong>Source se jodiye.</strong> Model ko source se jawab dene ko kahiye, aur jab user ka daava usse mel na khaaye to vinamrata se bataane ko.",
  "<strong>Do not ask it to grade itself.</strong> “Is this answer correct?” invites a yes. Check against the source or a fixed answer key instead.":
    "<strong>Use khud ko grade karne mat kahiye.</strong> “Kya yeh jawab sahi hai?” haan ko bulaata hai. Iski jagah source ya fixed answer key se milaaiye.",
  "A model that agrees with every user will agree with the wrong ones. Test with confident, wrong questions before your users find them.":
    "Jo model har user se sahmat hota hai, woh galat users se bhi sahmat hoga. Users ke dhoondhne se pehle bharose waale, galat sawaalon se test kijiye.",
  "Test for sycophancy: questions with a wrong claim, and push-back on a right answer.":
    "Sycophancy ke liye test kijiye: galat daave waale sawaal, aur sahi jawab par behas.",
  "Write the metric contract before you see a result":
    "Result dekhne se pehle metric contract likhiye",
  "A pilot number helps only if you decided what it means before it arrived. Otherwise any result can be read as a win. So write a <strong>metric contract</strong> for each number before the pilot starts.":
    "Pilot ka number tabhi madad karta hai jab aapne uske aane se pehle tay kiya ho ki uska matlab kya hai. Warna koi bhi result jeet ki tarah padha ja sakta hai. Isliye pilot shuru hone se pehle har number ke liye ek <strong>metric contract</strong> likhiye.",
  "<strong>Name and direction.</strong> “Median minutes to resolve a ticket: lower is better.”":
    "<strong>Naam aur disha.</strong> “Ticket hal karne ke median minute: kam behtar hai.”",
  "<strong>Threshold.</strong> The value that counts as success, such as under 12 minutes.":
    "<strong>Threshold.</strong> Woh value jo safalta maani jaayegi, jaise 12 minute se kam.",
  "<strong>Window and population.</strong> Which weeks and which users, such as all tickets at two branches for four weeks.":
    "<strong>Window aur population.</strong> Kaun se hafte aur kaun se users, jaise do branches ke saare tickets chaar hafton tak.",
  "<strong>Source.</strong> Where the number comes from, such as the ticket system’s log rather than a survey.":
    "<strong>Source.</strong> Number kahan se aata hai, jaise survey ki jagah ticket system ka log.",
  "<strong>Kind.</strong> Is it the outcome you want, or a guardrail that must not get worse?":
    "<strong>Kism.</strong> Kya yeh woh nateeja hai jo aap chahte hain, ya ek guardrail jo kharab nahi hona chahiye?",
  "Pair every outcome with a <strong>counter-metric</strong>: the number that would rise if the win were fake. Faster tickets come with the reopen rate. More answers come with complaints.":
    "Har nateeje ke saath ek <strong>counter-metric</strong> jodiye: woh number jo tab badhega agar jeet nakli ho. Tez tickets ke saath reopen rate. Zyada jawabon ke saath shikaayatein.",
  "Decide the number, the threshold and the counter-metric before the pilot starts. A target chosen after the result proves nothing.":
    "Pilot shuru hone se pehle number, threshold aur counter-metric tay kijiye. Result ke baad chuna gaya target kuch saabit nahi karta.",
  "Prototype, pilot or production?":
    "Prototype, pilot ya production?",
  "Each stage answers a different question, so each needs different evidence. Say which stage you are in before you show any number.":
    "Har stage alag sawaal ka jawab deti hai, isliye har ek ko alag saboot chahiye. Koi bhi number dikhaane se pehle bataiye ki aap kis stage mein hain.",
  "<strong>Prototype.</strong> Can it work at all? A few people try it on real cases for a week or two.":
    "<strong>Prototype.</strong> Kya yeh chal bhi sakta hai? Kuch log ise ek-do hafte asli cases par aazmaate hain.",
  "<strong>Pilot.</strong> Does it help real users, with real data, at a small scale? It runs for a few weeks against the metric contract, with a person watching.":
    "<strong>Pilot.</strong> Kya yeh asli users ki, asli data ke saath, chhote paimaane par madad karta hai? Yeh kuch hafte metric contract ke against chalta hai, ek insaan ki nigraani mein.",
  "<strong>Production.</strong> Can it run for everyone, safely, without you? It needs owners, monitoring, a kill switch and a support plan.":
    "<strong>Production.</strong> Kya yeh sabke liye, surakshit, aapke bina chal sakta hai? Ise owners, monitoring, kill switch aur support plan chahiye.",
  "Write a metric contract, with a counter-metric, before the pilot starts.":
    "Pilot shuru hone se pehle counter-metric ke saath metric contract likhiye.",
  "One more habit from experiment design. For every metric you hope will rise, name a <strong>counter-metric</strong>: the number that would also rise if the win were fake. Sign-ups pair with the share who stay a week. Fewer support tickets pair with the share of users who gave up. Chapter 20.5 turns this into a written metric contract.":
    "Experiment design ki ek aur aadat. Har us metric ke liye jiske badhne ki aap ummeed karte hain, ek <strong>counter-metric</strong> ka naam lijiye: woh number jo jeet nakli hone par bhi badhega. Sign-ups ke saath woh hissa jo ek hafta tika rahe. Kam support tickets ke saath woh hissa jisne haar maan li. Chapter 20.5 ise likhe hue metric contract mein badalta hai.",
  "One new kind of tool to know: <strong>Agent Skills</strong>. Each is a folder of instructions that teaches a coding or work agent your team’s way of doing a task. Chapter 27 explains them. Treat each one like code, with an owner, a review and a test.":
    "Ek naye kism ka tool jaaniye: <strong>Agent Skills</strong>. Har ek instructions ka ek folder hai jo coding ya kaam karne waale agent ko aapki team ka kaam karne ka tarika sikhaata hai. Chapter 27 inhe samjhaata hai. Har ek ko code ki tarah maaniye, ek owner, review aur test ke saath.",
  "Idea 6: The feedback ratchet":
    "Idea 6: Feedback ratchet",
  "A ratchet turns one way only. A <strong>feedback ratchet</strong> does the same for quality. Every real failure you find becomes a test case that runs before every release. The system can still fail in new ways, but never the same way twice.":
    "Ratchet sirf ek taraf ghoomta hai. <strong>Feedback ratchet</strong> quality ke liye yahi karta hai. Har asli failure jo aap dhoondhte hain, ek test case ban jaata hai jo har release se pehle chalta hai. System naye tareekon se ab bhi fail ho sakta hai, lekin ek hi tareeke se do baar kabhi nahi.",
  "Log the failure with the real input, and remove personal data.":
    "Failure ko asli input ke saath log kijiye, aur personal data hata dijiye.",
  "Write down the right answer, or the rule the answer must follow.":
    "Sahi jawab likhiye, ya woh niyam jo jawab ko maanna chahiye.",
  "Add it to the evaluation set. Mark it must-pass if it hurt a user.":
    "Ise evaluation set mein jodiye. Agar isse kisi user ko nuksaan hua, to ise must-pass mark kijiye.",
  "Fix the cause, and check the new case passes along with the old ones.":
    "Kaaran theek kijiye, aur check kijiye ki naya case purane cases ke saath pass hota hai.",
  "Every failure a user finds should become a test the system must keep passing.":
    "Har failure jo user dhoondhta hai, ek aisa test banna chahiye jise system ko hamesha pass karna ho.",
  "For a voice agent, the stages share one waiting-time budget. People expect a reply in about a second, as in a phone call. A longer pause feels like the line has dropped. Rough figures for each stage:":
    "Voice agent ke liye saare stages ek hi intezaar ka budget baant-te hain. Log lagbhag ek second mein jawab ki ummeed karte hain, jaise phone call mein. Isse lamba ruk jaana aisa lagta hai jaise line kat gayi. Har stage ke mote aankde:",
  "<strong>Hearing the end of a turn.</strong> Deciding the person has stopped talking: about 200 to 500 milliseconds.":
    "<strong>Baat khatam hona sunna.</strong> Yeh tay karna ki vyakti bolna band kar chuka hai: lagbhag 200 se 500 milliseconds.",
  "<strong>Speech to text.</strong> About 100 to 300 milliseconds when it streams.":
    "<strong>Speech se text.</strong> Stream hone par lagbhag 100 se 300 milliseconds.",
  "<strong>The model’s first words.</strong> About 300 to 700 milliseconds for a fast model.":
    "<strong>Model ke pehle shabd.</strong> Tez model ke liye lagbhag 300 se 700 milliseconds.",
  "<strong>Text to speech.</strong> About 100 to 250 milliseconds to the first sound.":
    "<strong>Text se speech.</strong> Pehli awaaz tak lagbhag 100 se 250 milliseconds.",
  "Added up, that is close to the limit before any tool call. So voice agents use small, fast models, start speaking before the full answer is ready, and let the caller interrupt. Test with real accents and a noisy line, not a quiet room.":
    "Jodne par yeh kisi bhi tool call se pehle hi seema ke kareeb hai. Isliye voice agents chhote, tez models use karte hain, poora jawab tayyaar hone se pehle bolna shuru karte hain, aur caller ko beech mein bolne dete hain. Asli lehjon aur shor waali line par test kijiye, shaant kamre mein nahi.",
  "Your tool supply chain":
    "Aapki tool supply chain",
  "Every MCP server, plug-in and Agent Skill you install is someone else’s code that your agent will trust. Treat the list of them like a list of suppliers.":
    "Har MCP server, plug-in aur Agent Skill jo aap install karte hain, kisi aur ka code hai jis par aapka agent bharosa karega. Unki list ko suppliers ki list ki tarah maaniye.",
  "<strong>Keep an approved list.</strong> Only servers and skills on it may be installed, and each one has an owner.":
    "<strong>Approved list rakhiye.</strong> Sirf usmein waale servers aur skills install ho sakte hain, aur har ek ka ek owner hai.",
  "<strong>Pin versions.</strong> Use the version you reviewed. A changed tool description counts as a new version, so it needs a new review.":
    "<strong>Versions pin kijiye.</strong> Wahi version use kijiye jo aapne review kiya. Badla hua tool description naya version maana jaata hai, isliye use naya review chahiye.",
  "<strong>Scope the keys.</strong> Each user gets a narrow key of their own. No server holds one master key for everyone.":
    "<strong>Chaabiyon ka daayra seemit rakhiye.</strong> Har user ko apni seemit chaabi milti hai. Koi server sabke liye ek master chaabi nahi rakhta.",
  "<strong>Log every call.</strong> Record which tool was called, by whom and with what, so you can trace an incident back.":
    "<strong>Har call log kijiye.</strong> Record kijiye ki kaun sa tool, kisne aur kis cheez ke saath call kiya, taaki aap incident ko peeche tak trace kar sakein.",
  "The tools your agent trusts are part of your system. Review, pin and log them like any supplier with access to your data.":
    "Jin tools par aapka agent bharosa karta hai, woh aapke system ka hissa hain. Unhe review, pin aur log kijiye, jaise aapke data tak pahunch waale kisi bhi supplier ko.",
  "Try it: the release check":
    "Aazmaaiye: release check",
  "An average can rise while a question that matters falls. A release check should read every must-pass question, not just the mean. Try it below.":
    "Average badh sakta hai jabki ek zaroori sawaal gir jaaye. Release check ko har must-pass sawaal padhna chahiye, sirf average nahi. Neeche aazmaaiye.",
  "Try it: approve, edit or reject":
    "Aazmaaiye: approve, edit ya reject",
  "An agent that can change things needs a review step before it does. The agent below has planned five steps, and two of them are wrong. Find them before you press Run.":
    "Jo agent cheezein badal sakta hai, use badalne se pehle ek review step chahiye. Neeche ke agent ne paanch steps plan kiye hain, aur unmein se do galat hain. Run dabaane se pehle unhe dhoondhiye.",
  "Practise the review step itself. Read the ticket, then decide on each step the agent wants to take.":
    "Khud review step ka abhyaas kijiye. Ticket padhiye, phir har us step par faisla kijiye jo agent lena chahta hai.",
  "Now practise on ten briefs. For each, pick the simplest approach that can do the job.":
    "Ab das briefs par abhyaas kijiye. Har ek ke liye sabse saral tarika chuniye jo kaam kar sake.",
  "The release check: the average went up, one answer went down":
    "Release check: average badha, ek jawab gira",
  "Ten test questions, scored 0 to 100 for the current version and the new one. The average rises. Mark the questions that must never get worse, set how big a drop you allow, and see whether the release check passes.":
    "Das test sawaal, abhi ke version aur naye version ke liye 0 se 100 tak score kiye gaye. Average badhta hai. Un sawaalon ko mark kijiye jo kabhi kharab nahi hone chahiye, tay kijiye ki kitni giraavat manzoor hai, aur dekhiye ki release check pass hota hai ya nahi.",
  "Approve, edit or reject: review the agent’s plan":
    "Approve, edit ya reject: agent ke plan ka review kijiye",
  "A support agent has read a ticket and planned five steps. Steps that only read run on their own. You decide on the ones that change something. Read the ticket first: the agent has made two mistakes.":
    "Ek support agent ne ticket padha hai aur paanch steps plan kiye hain. Jo steps sirf padhte hain, woh apne aap chalte hain. Jo kuch badalte hain, un par faisla aap karte hain. Pehle ticket padhiye: agent ne do galtiyan ki hain.",
  "Ten briefs: rules, classical ML or an LLM?":
    "Das briefs: rules, classical ML ya LLM?",
  "Ten real-sounding requests from a ministry, a bank and a shop. For each one, pick the simplest approach that can do the job. You get the reason straight away. Aim for eight or more.":
    "Ek mantralay, ek bank aur ek dukaan ki das asli jaisi requests. Har ek ke liye sabse saral tarika chuniye jo kaam kar sake. Kaaran turant milta hai. Aath ya zyada ka lakshya rakhiye."
});
