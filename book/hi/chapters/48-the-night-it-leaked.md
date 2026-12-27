---
title: Woh Raat Jab Leak Hua
summary: Guard chhote, surakshit kadmon mein vibhaag ke purane portal se judta hai. Phir vibhaag ko woh sasta chahiye, phir ek contract, phir uska kaam jaanchne wale log. Anaya seekhti hain ki kab bees lines ke rules model ko harate hain, saboot par AI kaise khareedein, aur review queue kaise chalayein. Phir ek raat numbers ek public page par leak ho jaate hain, aur Rhea ka likhwaya runbook tay karta hai ki aage kya hoga. Aap shadow mode, canary releases, tool chunaav, RFPs, SLAs, review queues aur samay wale incident runbooks se milte hain.
course: c3 c4 c5 c6
goals:
  - purane system mein shadow mode aur canary se, fallback ke saath, roll out kijiye
  - ek kaam ke liye rules, classical ML aur language model mein ek number ke saath chuniye
  - aise RFP sawaal aur SLA clauses likhiye jo demo nahi, quality khareedein
  - pakke cases ke sample aur jaanchne walon ki jaanch ke saath review queue design kijiye
  - India ki reporting ghadiyon ke hisaab se incident chalaiye
terms:
  - shadow mode | ek trainee driver jo chalane se pehle dekhta hai. Naya hissa asli traffic par chalta hai, par uske jawaab koi nahi dekhta; unhe log karke asal mein hue se milaya jaata hai | 
  - review queue | senior ke sign ka intezaar karti files ki tray. Yeh un cases ko rakhti hai jinke baare mein model pakka nahi hai, jab tak koi trained insaan unhe na jaanche, samay ke lakshya aur pakke cases ke sample ke saath | review queues
---

## Purana system

Guard sardiyon se Sahaj ke chat mein chal raha tha. April mein, vaade ke mutabik, vibhaag ki baari aayi. August ka spec aur RACI daraaz se baahar nikle.

Vibhaag ka portal das saal purana tha. Rhea ka niyam saral tha: ek patla darwaza. Guard ko har call ek chhoti seva se jaati thi jiski maalik team thi, use band karne ke ek switch ke saath.

Pehle shadow mode. Do hafte guard asli shikayaton par chala, par uska output kisi ne nahi dekha. Unhone log kiya ki woh kya chhupata, aur use milaya ki ek insaan kya chhupata.

Shadow ke nateeje vinamra karne wale the. Guard achhi tarah chhupata tha, par woh cheezein bhi chhupata tha jo nahi chhupani chahiye thin. Woh har lambit case wali shikayat mein court case number dhak deta tha, kyunki woh number ID jaisa dikhta tha. Staff ke haath se woh ek detail chali jaati jiski unhe zaroorat thi.

Mr. Pillai ne ise sabse pehle logs mein pakda. Unhone court case numbers ke liye ek rule joda aur shadow mode ek hafta aur chalaya. Kamre ke bahar kisi ne kabhi woh galti nahi dekhi, aur shadow mode ka poora matlab yahi tha.

Phir canary. Paanch pratishat shikayatein sach mein guard se gayin. Masking ki chookein chaar pratishat se ek ho gayin. Par forms ke "atakne" ki shikayatein roz do se pandrah ho gayin.

Imran ne ise ek dopahar mein pakda. Purana database har shaam dheema hota tha, aur guard uska intezaar karta tha. Rhea ne canary samooh ko purane flow, yaani fallback, par wapas kiya, jab tak Imran ne timeout theek kiya. Phir unhone canary dobara chalaya, paar karne ke unhi numbers ke saath.

"Har number," Rhea ne kaha. "Sirf woh nahi jiske badalne ki aapko ummeed thi."

## Bees lines ke rules

Vibhaag ke finance officer ka Anaya ke liye ek sawaal tha. "Har shikayat model ke paas kyun jaati hai? Har call ka paisa lagta hai."

Anaya ke paas achha jawaab nahi tha. Us shaam unhone aur Imran ne guard ke kaamon ko teen dher mein baanta.

Aadhaar numbers ka pakka aakaar hota hai: baarah ank, ant mein ek jaanch ank ke saath. Ek rule ise theek theek, muft mein jaanch sakta tha, aur har jawaab samjha sakta tha. Phone numbers aur PIN codes bhi waise hi the. Sirf ek kaam sach mein bikhra tha: "mere pati ka number 4321 par khatam hota hai" jaise vaakya. Uske liye model chahiye tha.

Unhone guard ko pehle rules ke saath dobara banaya. Model ab nau mein se ek shikayat dekhta tha. Mahine ka bill zyadatar gir gaya, aur scores nahi hile.

Rhea ne decision record mein ek aur line jodi. "Dobara dekhiye agar rules do pratishat se zyada chookein." Unhe aise records pasand the jinhe jaancha ja sake.

## Theek se khareedna

Vibhaag Anaya ki team ko seedhe paise nahi de sakta tha. Use GeM, sarkar ke apne bazaar, se khareedna tha, aur vendors ko milaana tha.

Rhea ne Anaya ke saath sawaal likhe. Pehla sawaal "aap kitne sateek hain?" nahi tha. Woh tha: yeh pachaas shikayatein hain jo humne label kin; hamein apne jawaab bhejiye. Doosra poochhta tha ki har vendor ne kaunse galat kiye, aur kyun. Baaki poochhte the ki data kahan rakha jaata hai, kya training mein use hota hai, aur model badalne se pehle kitni soochna di jaati hai.

Ek vendor ne sundar demo diya aur pachaas cases chalane se mana kar diya. Rhea ne use kaat diya. "Hum demo nahi khareed rahe," unhone kaha.

Koi bid aane se pehle Rhea ne likh diya ki bids ko kaise score kiya jaayega. Aadhe ank pachaas label ki hui shikayaton ke score ko gaye. Paanchva hissa contract ki sharton ko. Baaki daam ko. "Agar hum bids dekhne ke baad vazan likhenge," unhone kaha, "to hum use chunne ka kaaran dhoondh lenge jo hamein pehle se pasand hai." Anaya ne jaancha ki seva GeM par listed hai. Thi, ek aisi category mein jiske hone ka unhe pata nahi tha.

Contract mein paanch clauses maayne rakhte the. Tay test set par kam se kam pachaanve pratishat sateekta, har mahine naapi hui. Do second se kam p95 speed. India mein rakha data, kabhi training mein nahi. Model badlaav se pehle saath din ki soochna, nayi evaluation report ke saath. Aur nikalne ka raasta, unka data aur labels lautaye hue.

## Loop mein log

Guard zyadatar shikayaton ke baare mein pakka tha. Baaki review queue mein jaati thin. Chaar clerks unhe jaanchte the.

Rhea ne do cheezein jodin jo team ne nahi sochi thin. Pakke cases ka ek chhota random sample bhi queue mein jaata tha. "Nahi to aap kabhi nahi jaanenge ki pakka ka matlab pakka hai ya nahi," unhone kaha. Aur ek doosra clerk har reviewer ke kuch cases dobara jaanchta tha.

Ek mahine baad, ek reviewer ne guard ke bheje har case ko manzoor kiya tha. Rhea ne use dosh nahi diya. Woh ek dopahar uske saath baithin. Clerk ne bataya ki use pata hi nahi tha ki woh machine se asehmat ho sakti hai. Usi hafte unhone training dobara likhi.

## Clerks se ise use karwana

Tool chalta tha, par pehle mahine aadhe clerks ne review queue ko andekha kiya. Woh purane tareeke se shikayatein poori padhte rahe, aur haath se chhupate rahe.

Rhea ne circular nahi bheja. Woh do subah shikayat daftar mein baithin aur dekhti rahin. Queue har case ko uske aas-paas ke vaakya ke bina dikhati thi, isliye clerks use aank nahi paate the. Woh poori shikayat par lautte the kyunki pakka hone ka yahi ek tareeka tha.

Imran ne screen badli taaki har case poora vaakya dikhaye. Rhea ne do sabse tez clerks se baaki ko us hafte ke asli cases par sikhwaya. Unhone logins ginna band kiya aur queue se nipte cases ginna shuru kiya. Mahine ke ant tak queue har din lunch se pehle saaf ho jaati thi.

Rhea niptaaye gaye cases par nahi rukin. Unhone weekly report mein accuracy ke saath teen numbers jode. Clerk kitni baar guard ka jawaab badalte hain. Kitne cases woh kisi senior ko bhejte hain. Aur ek naye clerk ko zyaadatar shikayaton par queue use karne mein kitne hafte lagte hain.

Chauthe hafte pehla number lagbhag shoonya tak gir gaya. Imran khush the. Rhea nahi thin. Unhone us hafte clerkon ke approve kiye bees cases nikaale aur sahi jawaab se milaaye. Teen galat the, aur kisi ne unhe nahi badla tha.

"Jis tool ko log padhna band kar dete hain, use koi override nahi karta," unhone kaha. Sabse tez clerkon ne un teen cases par ek chhota session chalaya. Uske baad queue mein kuch aise cases bhi dikhne lage jin par guard pakka tha, taaki clerk jaanchte rahein.

Phir Mr. Pillai ne bataya ki kuch staff abhi bhi lambi shikayatein summary ke liye apne phone par ek muft chat app mein paste karte hain. Rhea ne kisi ko daanta nahi. Unhone vibhaag se uske apne cloud mein ek summary tool approve karne ko kaha, aur saaf kehne ko kaha ki public chat apps office files ke liye nahi hain.

## Woh raat jab leak hua

Raat gyaarah baje ek reviewer ne ek public status page par kuch dekha. Shaam chhe baje se kuch shikayatein bina chhupaye Aadhaar numbers ke saath dikh rahi thin. Page ke ek chhote badlaav ne guard ko chhod diya tha.

Anaya ke manager ne kaha, "Subah dekhte hain."

Anaya ne uski jagah runbook khola. Usmein samay likhe the. Tees minute ke andar Imran ne badlaav band kiya, purana page wapas lagaya aur logs surakshit kiye. Aadhi raat tak Lakshmi phone par thin. Personal data leak hua tha. DPDP Act ke breach wale farz do hafte pehle, 13 May 2027 ko, laagu hue the, isliye woh ghadi bhi shuru ho gayi thi: prabhavit logon aur Board ko bina der kiye batana tha, bahattar ghante mein poori report ke saath. Security lead ne jaancha ki kya yeh CERT-In ka listed incident hai. Tha, isliye chhe ghante reviewer ke dekhne ke samay se chale.

Subah paanch baje tak report CERT-In ko chali gayi thi. Dopahar tak har prabhavit nagrik ke paas ek saral chitthi thi jo batati thi ki kya hua aur kise phone karein.

Do hafte baad unhone review kiya. Kisi ko dosh nahi diya gaya. Kaaran ek page tha jo patle darwaze ko chhod deta tha. Fix ek test tha jo fail ho jaata agar koi page aisa kare. Rhea ne use regression suite mein joda.

## Sab theek kyun hua

Baad mein Lakshmi ne Anaya se poochha ki woh raat itni aasaani se kyun nipti. Anaya ne socha. Gyaarah baje kisi ko kuch naya tay nahi karna pada tha. Har faisla hafton pehle, din ki roshni mein, aise logon ne liya tha jo dare hue nahi the.

AI hissa kaun band karta hai? Imran, ek naamit backup ke saath. CERT-In ko batana hai ya nahi, yeh kaun tay karta hai? Security lead. Nagrikon ko kaun likhta hai? Lakshmi. Chitthi mein kya jaata hai? Ek template jo unhone pehle se likha tha. Runbook ne kisi ko bahadur nahi banaya. Usne bahaduri ki zaroorat hi khatam kar di.

Review se nikla test ab bhi har badlaav par chalta hai. Tab se woh kabhi fail nahi hua. Rhea kehti hain ki yeh sabse achha test hai: woh jo us darwaze ki raksha karta hai jiske baare mein aap pehle se jaante hain.

## Saar

Purane system se chhote kadmon mein judiye. Jo pakka hai uske liye rules aur jo nahi sirf uske liye model use kijiye. Saboot par khareediye. Loop mein logon ko dhyaan se chalaiye. Aur incident runbook us raat se pehle likhiye jab uski zaroorat ho.

- Ek patle darwaze se andar jaaiye. Pehle shadow mode, phir canary, har kadam par fallback ke saath.
- Aadhaar numbers jaise pakke aakaar ke liye rules muft, tez aur samjhane laayak hain. Model bikhri bhasha par apna kharcha kamaata hai.
- RFP sawaal vendors se aapka test set chalwayein. AI SLA ko sateekta, latency, data sambhaal, model-badlaav soochna aur exit chahiye.
- Review queue ko pakke cases ka sample aur jaanchne walon ki jaanch chahiye.
- Apnaane ko numbers mein giniye: staff kitni baar jawaab badalta hai, kitne cases upar jaate hain, aur tool par bharosa hone mein kitna samay lagta hai. Shoonya ke paas number ka matlab ho sakta hai ki koi jaanch nahi raha.
- Incident runbook ghadi par chalta hai: minuton mein rokiye, jahan laagu ho wahan 6 ghante mein CERT-In, aur 13 May 2027 se, bina der kiye DPDP soochnayein.

Aage, guard taiyaar hai, par file nahi. Rhea team ko dikhati hain ki sarkar ke andar live jaane mein kya lagta hai.
