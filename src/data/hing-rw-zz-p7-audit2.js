/* Hinglish for the second audit batch (Dec 2026): synthetic test data, computer-use agents,
   copyright and labelling AI content, distillation; their questions and glossary terms. Keyed on the English. */
Object.assign(window.HING = window.HING || {}, {
  "Test cases you cannot collect: synthetic data":
    "Aise test cases jo aap jama nahi kar sakte: synthetic data",
  "Some cases are rare, and some are too private to copy into a test set. A real complaint with a citizen’s Aadhaar number should not sit in a spreadsheet. So teams make <strong>synthetic data</strong>: made-up cases that look like real ones but describe nobody. This course’s own Indian test messages are made this way.":
    "Kuch cases kam aate hain, aur kuch itne nijee hote hain ki unhe test set mein copy nahi karna chahiye. Kisi naagrik ke Aadhaar number wali asli shikayat spreadsheet mein nahi honi chahiye. Isliye teams <strong>synthetic data</strong> banaati hain: banaavti cases jo asli jaise dikhte hain par kisi ka varnan nahi karte. Is course ke apne Indian test messages isi tarah bane hain.",
  "A model can write hundreds of such cases in a minute. That speed is also the risk. Cases written by a model tend to sound like that model, so they can miss the messy ways real people write. And a model that is tested on its own style can look better than it is.":
    "Ek model ek minute mein aise saikdon cases likh sakta hai. Yahi tezi jokhim bhi hai. Model ke likhe cases usi model jaise lagte hain, isliye woh un bikhre tareekon ko chhod sakte hain jinse asli log likhte hain. Aur jo model apni hi shaili par test hota hai, woh asal se behtar dikh sakta hai.",
  "Start from real patterns: ask an expert for the shapes that really come, then generate cases in those shapes.":
    "Asli patterns se shuru kijiye: expert se poochhiye ki asal mein kaun se roop aate hain, phir unhi roopon mein cases banaiye.",
  "Have a person read a sample of the made-up cases and throw out the ones nobody would write.":
    "Ek insaan se banaavti cases ka ek namoona padhwaiye aur woh hata dijiye jo koi likhega hi nahi.",
  "Keep synthetic and real cases apart in the scores, so you can see if the tool does worse on real ones.":
    "Scores mein synthetic aur asli cases alag rakhiye, taaki dikhe ki tool asli cases par kharab to nahi karta.",
  "Never let the model you are testing write its own test cases.":
    "Jis model ko aap test kar rahe hain, use apne test cases khud kabhi mat likhne dijiye.",
  "Synthetic data fills gaps and protects privacy. It does not replace real cases: the score that counts is the score on real ones.":
    "Synthetic data kamiyan bharta hai aur privacy bachata hai. Yeh asli cases ki jagah nahi leta: jo score maayne rakhta hai, woh asli cases par score hai.",
  "Agents that use a screen":
    "Screen chalaane wale agents",
  "Some agents do not call tools through a neat interface. They look at a screen and click, type and scroll, like a person at a computer. This is called <strong>computer use</strong>, and browser agents are the most common kind. They can work with old portals that have no interface for software.":
    "Kuch agents saaf interface se tools nahi bulaate. Woh screen dekhte hain aur click, type aur scroll karte hain, jaise computer par baitha insaan. Ise <strong>computer use</strong> kehte hain, aur browser agents iska sabse aam roop hain. Yeh un purane portals ke saath kaam kar sakte hain jinmein software ke liye koi interface nahi hai.",
  "That reach is also the danger. Every page the agent reads can carry hidden instructions, so a web page can try to steer it. A wrong click can submit a form, pay a bill or delete a record. And it is slower and costs more than a direct tool call.":
    "Yahi pahunch khatra bhi hai. Agent jo bhi page padhta hai, usmein chhupe hue nirdesh ho sakte hain, isliye ek web page use bhatkaane ki koshish kar sakta hai. Ek galat click form jama kar sakta hai, bill bhar sakta hai ya record mita sakta hai. Aur yeh seedhi tool call se dheema aur mehnga hai.",
  "Use a direct tool or interface when one exists. Keep screen control for the systems that have none.":
    "Jahan seedha tool ya interface ho, wahi use kijiye. Screen control sirf un systems ke liye rakhiye jinmein koi interface nahi.",
  "Run it in a separate, locked-down browser or machine, with no saved logins it does not need.":
    "Ise ek alag, band browser ya machine mein chalaaiye, bina un saved logins ke jinki use zaroorat nahi.",
  "Make a person confirm any step that pays, submits, sends or deletes.":
    "Paise dene, jama karne, bhejne ya mitaane wale har kadam ko ek insaan se pakka karwaaiye.",
  "Record every step with a screenshot, so you can see what it did.":
    "Har kadam ka screenshot ke saath record rakhiye, taaki aap dekh sakein ki usne kya kiya.",
  "A screen-using agent can do anything the screen allows. Limit the screen, not just the instructions.":
    "Screen chalaane wala agent woh sab kar sakta hai jo screen allow kare. Sirf nirdesh nahi, screen ko seemit kijiye.",
  "The risks follow OWASP’s Top 10 for Agentic Applications (genai.owasp.org). Check your provider’s own guide to computer use before you build.":
    "Jokhim OWASP ke Top 10 for Agentic Applications (genai.owasp.org) ke hisaab se hain. Banane se pehle apne provider ki computer use guide dekhiye.",
  "Who owns what it makes, and how to label it":
    "Jo yeh banata hai uska maalik kaun, aur use label kaise karein",
  "Two questions come up in almost every AI product. Who owns what the model writes or draws? And how do people know a picture, voice or video was made by AI? The rules are still moving, so treat this section as a map, and ask your legal team before you decide.":
    "Lagbhag har AI product mein do sawaal aate hain. Model jo likhta ya banata hai, uska maalik kaun? Aur logon ko kaise pata chale ki koi tasveer, awaaz ya video AI ne banaya hai? Niyam abhi badal rahe hain, isliye is hisse ko ek naksha samjhiye, aur faisla karne se pehle apni legal team se poochhiye.",
  "On training, India has not settled the law. In December 2025, DPIIT published a working paper that proposes one licence for training on lawfully reached content, with royalties paid when the AI tool earns money. It is a proposal, not a rule. Until the law is clear, prefer providers that say what their models were trained on and that offer protection if someone claims copyright.":
    "Training par India ne kaanoon tay nahi kiya hai. December 2025 mein DPIIT ne ek working paper chhaapa jo kanooni roop se pahunche content par training ke liye ek licence ka prastaav deta hai, aur AI tool ke kamaane par royalty. Yeh prastaav hai, niyam nahi. Jab tak kaanoon saaf na ho, aise providers chuniye jo bataate hain ki unke models kis par train hue, aur jo copyright ka daava hone par suraksha dete hain.",
  "On labelling, the rule is already here. India’s IT Amendment Rules, 2026, in force from 20 February 2026, say that platforms must label <strong>synthetically generated information</strong>: audio, images or video made or changed by software so that it looks real. The label must be easy to see, and it must stay with the content.":
    "Label lagaane par niyam aa chuka hai. India ke IT Amendment Rules, 2026, jo 20 February 2026 se laagu hain, kehte hain ki platforms ko <strong>synthetically generated information</strong> par label lagaana hoga: aisi awaaz, tasveer ya video jo software ne banayi ya badli ho taaki asli lage. Label aasaani se dikhna chahiye, aur content ke saath bana rehna chahiye.",
  "One way to keep the label with the content is <strong>Content Credentials</strong>, an open standard from the C2PA group. It attaches a signed record of how a file was made. A visible note for people and a signed record for software work best together.":
    "Label ko content ke saath rakhne ka ek tareeka hai <strong>Content Credentials</strong>, C2PA group ka ek open standard. Yeh file ke saath ek signed record jodta hai ki woh kaise bani. Logon ke liye dikhne wala note aur software ke liye signed record, dono saath mein sabse achha kaam karte hain.",
  "If your product makes realistic images, voices or video, plan the label in the first sprint, not after a complaint.":
    "Agar aapka product asli jaisi tasveerein, awaazein ya video banata hai, to label pehle sprint mein plan kijiye, shikaayat ke baad nahi.",
  "IT Amendment Rules, 2026 (G.S.R. 120(E), 10 February 2026, in force 20 February 2026), on meity.gov.in and the eGazette. DPIIT working paper on generative AI and copyright, Part I (8 December 2025). C2PA specification on spec.c2pa.org. Check the Gazette text before you quote a clause.":
    "IT Amendment Rules, 2026 (G.S.R. 120(E), 10 February 2026, 20 February 2026 se laagu), meity.gov.in aur eGazette par. Generative AI aur copyright par DPIIT ka working paper, Part I (8 December 2025). C2PA specification spec.c2pa.org par. Kisi clause ko quote karne se pehle Gazette ka text dekhiye.",
  "A smaller model taught by a bigger one":
    "Bade model se seekha hua ek chhota model",
  "There is a middle path between buying the biggest model and training your own. In <strong>distillation</strong>, a big model answers many examples of your task, and a small model is trained to copy those answers. It is like a senior officer writing model answers that a trainee learns from.":
    "Sabse bada model khareedne aur apna train karne ke beech ek beech ka raasta hai. <strong>Distillation</strong> mein ek bada model aapke kaam ke kai udaaharanon ke jawaab deta hai, aur ek chhote model ko un jawaabon ki nakal karna sikhaaya jaata hai. Yeh aisa hai jaise ek senior adhikari aadarsh jawaab likhe aur ek trainee unse seekhe.",
  "The small model can then do that one task faster and more cheaply, and it can run on your own servers. It will be worse at everything else, so it suits a narrow, steady job, such as finding ID numbers in complaints.":
    "Phir chhota model wahi ek kaam tezi se aur saste mein kar sakta hai, aur aapke apne servers par chal sakta hai. Baaki har cheez mein woh kharab hoga, isliye yeh ek seemit, sthir kaam ke liye theek hai, jaise shikaayaton mein ID numbers dhoondhna.",
  "Check the big model’s terms first. Some providers do not allow their answers to be used to train another model.":
    "Pehle bade model ki shartein dekhiye. Kuch providers apne jawaabon se doosra model train karne ki ijaazat nahi dete.",
  "Test the small model on the same answer key, never on the big model’s own answers.":
    "Chhote model ko usi answer key par test kijiye, bade model ke apne jawaabon par kabhi nahi.",
  "Plan to repeat it when the task changes, because the small model learns nothing new by itself.":
    "Kaam badalne par ise dohraane ka plan rakhiye, kyonki chhota model apne aap kuch naya nahi seekhta.",
  "Distillation buys speed and cost for one narrow task. Use it after the task is stable and measured, not before.":
    "Distillation ek seemit kaam ke liye tezi aur bachat khareedta hai. Ise tab use kijiye jab kaam sthir aur naapa hua ho, pehle nahi.",
  "Hinton, Vinyals and Dean (2015), “Distilling the Knowledge in a Neural Network”, arXiv:1503.02531. For whether you may train on a provider’s answers, read that provider’s current terms of use.":
    "Hinton, Vinyals aur Dean (2015), “Distilling the Knowledge in a Neural Network”, arXiv:1503.02531. Kya aap kisi provider ke jawaabon par train kar sakte hain, iske liye us provider ki maujooda terms of use padhiye.",
  "You need 200 test cases with Aadhaar numbers, but real complaints are private. What is the safest plan?":
    "Aapko Aadhaar numbers wale 200 test cases chahiye, par asli shikaayatein nijee hain. Sabse surakshit plan kya hai?",
  "Ask the model you are testing to write them":
    "Jis model ko test kar rahe hain, usi se likhwaaiye",
  "Generate them in the shapes an expert names, have a person check a sample, and score them apart from real cases":
    "Expert ke bataaye roopon mein banaiye, ek insaan se namoona jaanchwaaiye, aur unhe asli cases se alag score kijiye",
  "Copy real complaints and change one digit in each number":
    "Asli shikaayatein copy kijiye aur har number ka ek ank badal dijiye",
  "Skip the rare cases":
    "Kam aane wale cases chhod dijiye",
  "Synthetic cases protect privacy and fill gaps, but only if they follow real patterns and a person checks them. Scoring them apart shows whether the tool does worse on real cases. Changing one digit still keeps real personal data.":
    "Synthetic cases privacy bachaate hain aur kamiyan bharte hain, par tabhi jab woh asli patterns par chalein aur ek insaan unhe jaanche. Alag score karne se dikhta hai ki tool asli cases par kharab to nahi. Ek ank badalne se bhi asli nijee data bana rehta hai.",
  "A browser agent will fill forms on an old state portal that has no API. What control matters most?":
    "Ek browser agent ek purane rajya portal par form bharega jismein koi API nahi hai. Kaunsa niyantran sabse zaroori hai?",
  "A longer system prompt":
    "Ek lamba system prompt",
  "A person confirms every submit or payment, and the agent runs in a locked-down browser":
    "Har submit ya payment ko ek insaan pakka kare, aur agent ek band browser mein chale",
  "A faster model":
    "Ek tez model",
  "Letting it use the officer’s saved logins":
    "Use adhikari ke saved logins use karne dena",
  "A screen-using agent can do whatever the screen allows, and any page can carry hidden instructions. Confirm the steps that cannot be undone, and keep it in a sandbox with only the access it needs.":
    "Screen chalaane wala agent woh sab kar sakta hai jo screen allow kare, aur koi bhi page chhupe nirdesh rakh sakta hai. Jo kadam palte nahi ja sakte unhe pakka karwaaiye, aur use sirf zaroori access ke saath ek sandbox mein rakhiye.",
  "Your app makes realistic voice messages in Hindi. Under India’s IT Amendment Rules, 2026, what must you plan for?":
    "Aapka app Hindi mein asli jaise voice messages banata hai. India ke IT Amendment Rules, 2026 ke hisaab se aapko kya plan karna chahiye?",
  "Nothing, because voice is not covered":
    "Kuch nahi, kyonki awaaz shaamil nahi hai",
  "A clear label that the audio is synthetic, kept with the content":
    "Saaf label ki audio synthetic hai, jo content ke saath rahe",
  "A note in the privacy policy only":
    "Sirf privacy policy mein ek note",
  "A watermark only on images":
    "Sirf tasveeron par watermark",
  "The 2026 rules cover synthetic audio, images and video that look real. The label must be easy to see and stay with the content. Content Credentials can carry a signed record alongside the visible label.":
    "2026 ke niyam asli jaisi synthetic awaaz, tasveer aur video ko shaamil karte hain. Label aasaani se dikhna chahiye aur content ke saath rehna chahiye. Content Credentials dikhne wale label ke saath ek signed record le ja sakte hain.",
  "When does distilling a big model into a small one make sense?":
    "Bade model ko chhote mein distill karna kab samajhdaari hai?",
  "At the start, before the task is clear":
    "Shuruaat mein, kaam saaf hone se pehle",
  "For a narrow, stable task that is already measured, if the big model’s terms allow it":
    "Ek seemit, sthir kaam ke liye jo pehle se naapa hua ho, agar bade model ki shartein ijaazat dein",
  "For a general assistant that must answer anything":
    "Ek aam assistant ke liye jo kuch bhi jawaab de",
  "Whenever the big model feels slow":
    "Jab bhi bada model dheema lage",
  "A distilled model copies one task well and is worse at the rest. It pays off on a narrow job you can already measure, and only where the provider allows training on its answers.":
    "Distilled model ek kaam achhe se nakal karta hai aur baaki mein kharab hota hai. Yeh ek seemit kaam par faayda deta hai jise aap pehle se naap sakte hain, aur sirf wahan jahan provider apne jawaabon par training ki ijaazat de.",
  "Think of practice question papers written by a teacher, not copied from a real exam. Synthetic data is made-up examples that look like real ones but describe nobody. It fills gaps and protects privacy, but the score that counts is still the one on real cases.":
    "Asli exam se copy nahi, teacher ke likhe practice question papers sochiye. Synthetic data banaavti udaaharan hain jo asli jaise dikhte hain par kisi ka varnan nahi karte. Yeh kamiyan bharta hai aur privacy bachata hai, par maayne rakhne wala score ab bhi asli cases par hai.",
  "Think of a new clerk using the office computer by looking and clicking. Computer use is an AI agent that sees a screen and clicks, types and scrolls. It reaches old systems with no software interface, and needs tight limits.":
    "Office computer ko dekh kar aur click karke chalaata naya clerk sochiye. Computer use ek AI agent hai jo screen dekhta hai aur click, type aur scroll karta hai. Yeh bina software interface wale purane systems tak pahunchta hai, aur ise kadi seemaon ki zaroorat hai.",
  "Think of a seal on a document that shows who made it and how. Content Credentials, from the C2PA standard, attach a signed record to a file saying how it was made, including whether AI made or changed it.":
    "Document par ek mohar sochiye jo bataaye ki use kisne aur kaise banaya. C2PA standard ke Content Credentials file ke saath ek signed record jodte hain ki woh kaise bani, yeh bhi ki use AI ne banaya ya badla.",
  "Think of a trainee learning from a senior’s model answers. Distillation trains a small model to copy a big model’s answers on one task, so the task runs faster and cheaper.":
    "Senior ke aadarsh jawaabon se seekhta trainee sochiye. Distillation ek chhote model ko ek kaam par bade model ke jawaabon ki nakal karna sikhaata hai, taaki kaam tez aur sasta chale.",
});
