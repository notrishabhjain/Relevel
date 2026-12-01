---
title: Vibhaag Ko Bhi Chahiye
summary: Rhea Kapoor ek anurodh lekar lautti hain. Ek rajya vibhaag apne shikayat portal mein guard chahta hai. Koi kuch banaye usse pehle, woh team se likhwati hain ki kaun kiska maalik hai, sabse jokhim bhara idea paanch din mein jaanchwati hain, aur purane system ko tode bina jodne ka plan banwati hain. Aap AI project lifecycle, data gates, AI RACI, spikes, kill criteria, shadow mode aur canary releases se milte hain.
course: c1 c2 c3
goals:
  - bataiye ki AI project saadharan software project se kaise alag hai, aur data gates rakhiye
  - har AI kaam ke liye ek jawaabdeh insaan ke saath AI RACI likhiye
  - jaanchiye ki do experts labels par sahmat hain, aur data ke maalik ke saath data contract tay kijiye
  - samay-seema, threshold aur kill criterion ke saath spike plan kijiye
  - purane system mein shadow mode aur canary se, fallback ke saath, roll out kijiye
terms:
  - RACI | shaadi ki list jo bataye kaun pakata hai, kaun paise deta hai, kisse poochha jaata hai aur kise bataya jaata hai. Har kaam ke liye ek insaan jawaabdeh, baaki kaam karte hain, kuch se salaah li jaati hai aur kuch ko bataya jaata hai | RACIs
  - inter-annotator agreement | ek hi answer sheet jaanchte do teachers. Do experts ek hi case ko kitni baar ek jaisa label dete hain; kam sahmati ka matlab hai ki niyam saaf nahi hain | 
  - shadow mode | ek trainee driver jo chalane se pehle dekhta hai. Naya hissa asli traffic par chalta hai, par uske jawaab koi nahi dekhta; unhe log karke asal mein hue se milaya jaata hai | 
---

## March mein ek phone

Rhea Kapoor ne ek Tuesday ko phone kiya. Ek saal pehle unhone Anaya se apne CV mein madad maangi thi. Ab woh ek rajya vibhaag ki delivery lead thin, aur unhe kuch chahiye tha.

"Hamara shikayat portal mahine mein ek lakh shikayatein leta hai," unhone kaha. "Log khule text mein apne Aadhaar number, phone number aur pate likhte hain. Staff sab padhta hai. Kuch bahari tools ko bhi jaata hai. Kya aapka guard iske aage baith sakta hai?"

Anaya ne sochne se pehle haan keh diya. Rhea hansin. "Achha. Ab ise theek se karte hain."

Anaya jaanti thin ki Rhea ne unhe kyun bulaya. Guard banane ke ek saal ne unki team ko kuch chalta hua banana sikhaya tha. Usne yeh nahi sikhaya tha ki sarkari vibhaag ek tool kaise khareedta, manzoor karta aur chalata hai. Rhea ne table ke us taraf das saal bitaye the. Unhone achhe software ko mahinon bekaar pade dekha tha, kyunki kisi ne demo ke baad ka hissa plan nahi kiya tha. Unka woh dobara dekhne ka koi iraada nahi tha.

## Kaun kiska maalik hai

Rhea ki pehli meeting mein koi code nahi tha. Unhone whiteboard par ek table banayi. Ek taraf kaam the. Upar log the: Anaya, Imran, vibhaag ka ek data engineer, ek senior clerk jo shikayatein jaanta tha, security team aur Lakshmi.

"Yeh RACI hai," unhone kaha. "Har kaam ke liye ek insaan jawaabdeh hai. Sirf ek."

Saadharan kaam jaldi bhar gaye. Phir unhone chaar aur jode. Golden dataset ko taaza kaun rakhega? Evaluation par sign-off kaun karega? Live jaane se pehle model upgrade kaun test karega? Aur raat do baje switch kaun kheenchega?

Aakhri sawaal par kamra chup ho gaya. Imran ne kaha, "Main, shayad." Rhea ne unka naam likha, phir ek backup. "Shayad se hi cheezein fail hoti hain," unhone kaha.

Unhone evaluation sign-off ke liye senior clerk ko jawaabdeh rakha. "Jisne ise banaya, wahi yeh na kahe ki yeh chalta hai," unhone kaha. Imran ne bahas nahi ki.

## Woh gate jisne mana kiya

Phir data aaya. Rhea ke teen sawaal the, aur woh unhe gates kehti thin. Kya shikayaton ko is kaam ke liye use karne ki anumati hai? Kya kaafi asli udaharan hain? Kya golden dataset taiyaar hai, kaam jaanne wale ne label kiya hua?

Pehla gate vibhaag ki chitthi ke saath paar hua. Teesre mein ek hafta lagta. Doosra fail hua.

Kai shikayatein scan kiye forms ki tarah aati thin. Unhe mile chaalees scans mein se sirf teen mein haath se likha Aadhaar number tha. "Teen test nahi hai," Lakshmi ne kaha. "Teen ek kahani hai."

## Clerk ki answer key

Teesre gate mein ek hafte se zyada laga. Senior clerk, Mr. Pillai, bees saal se shikayatein padh rahe the. Rhea ne unse do sau shikayaton ko haath se label karne ko kaha: har Aadhaar number, har phone number, har pata.

Pehle woh dheere the. Phir woh aisi cheezein dhoondhne lage jo team ne kabhi nahi sochi thin. Ek pension number jo phone number jaisa dikhta tha. Ek gaon ka naam jo kisi insaan ka naam bhi tha. Ek shikayat jo Aadhaar number ankon mein nahi, shabdon mein deti thi.

"Yahi cases hamein chot denge," Anaya ne kaha.

"Yahi cases roz aate hain," Mr. Pillai ne kaha.

Unke do sau labels golden dataset ban gaye. Rhea ne RACI mein uske saamne unka naam likha, us insaan ki tarah jo ise taaza rakhega. Har mahine woh bees nayi asli shikayatein jodte, taaki test kabhi purana na pade. Imran ne poochha ki Mr. Pillai chhutti par gaye to kya hoga. Rhea ne ek doosra naam likha.

## Doosri jodi aankhein

Rhea ka data ke saath kaam abhi khatam nahi hua tha. Unhone ek doosri clerk, Mrs. Das, se wahi pachaas shikayatein label karne ko kaha, Mr. Pillai ke jawaab dekhe bina.

Dono iktalees par sahmat the. Jin nau par asahmati thi, unmein zyaadatar pension numbers the. Mr. Pillai ne unhe mask kiya. Mrs. Das ne chhod diya, kyonki niyam ki sheet mein unka zikr hi nahi tha.

"Agar kaam jaanne waale do log sahmat nahi ho sakte, to model bhi nahi hoga," Lakshmi ne kaha. "Is jaanch ka ek naam hai: inter-annotator agreement. Kam sahmati ka matlab hai ki niyam saaf nahi hain. Iska matlab yeh nahi ki log laparwaah hain."

Unhone niyam ki sheet mein pension numbers ke baare mein ek line jodi. Agli pachaas shikayaton par dono clerk adtalees par sahmat the.

Phir Rhea portal team ke paas gayin. "Jab aap form ka koi field badalte hain, to hamein kaun batata hai?" Kisi ke paas jawaab nahi tha. To unhone ek data contract likha: ek page jismein fields, unka format, woh kitni baar badalte hain, aur kisi bhi badlaav se ek hafta pehle kaun kise batayega, sab likha tha. Portal team ke lead ne us par sign kiya.

"Aur jab vibhaag naya circular bheje?" Mr. Pillai ne poochha. Rhea ne uske liye bhi ek line jodi. Woh har naye circular ko flag karenge, aur Imran do din ke andar un documents ko update karenge jo guard jaanchta hai.

## Paanch din, aur pehle likha number

Kisi ko nahi pata tha ki model haath ki likhaai kaafi achhe se padh sakta hai ya nahi. Isliye Rhea ne andaaza nahi maanga. Unhone spike maanga.

Anaya ne card likha. Sawaal: kya guard unke scans mein haath se likhe Aadhaar numbers dhoondh sakta hai? Samay-seema: paanch kaam ke din. Haan ka matlab tha pachaas label kiye scans par kam se kam nabbe pratishat mile. Rukne ka matlab tha sattar se neeche. Beech mein, woh pehle type kiye forms ship karte aur handwriting ko baad ki list mein daalte.

Vibhaag ne pachaas aur scans bheje. Clerk ne unhe label kiya. Paanchve din score bayaasi pratishat tha.

"Ek hafta aur, aur hum nabbe chhoo lenge," Imran ne kaha.

Anaya ne card ki taraf ishaara kiya. Dhoondhle kshetra ka niyam pehle se likha tha. Type kiye forms pehle jaate. Handwriting kill-criterion log mein gayi, taareekh aur score ke saath. Imran budbudaye, phir maan gaye. Ek hafte baad unhone maana ki woh extra hafta ek mahina ban jaata.

## Purana system

Portal das saal purana tha. Rhea ka niyam saral tha: ek patla darwaza. Guard ko har call ek chhoti seva se jaati thi jiski maalik team thi, use band karne ke ek switch ke saath.

Pehle shadow mode. Do hafte guard asli shikayaton par chala, par uska output kisi ne nahi dekha. Unhone log kiya ki woh kya chhupata, aur use milaya ki ek insaan kya chhupata.

Shadow ke nateeje vinamra karne wale the. Guard achhi tarah chhupata tha, par woh cheezein bhi chhupata tha jo nahi chhupani chahiye thin. Woh har lambit case wali shikayat mein court case number dhak deta tha, kyunki woh number ID jaisa dikhta tha. Staff ke haath se woh ek detail chali jaati jiski unhe zaroorat thi.

Mr. Pillai ne ise sabse pehle logs mein pakda. Unhone court case numbers ke liye ek rule joda aur shadow mode ek hafta aur chalaya. Kamre ke bahar kisi ne kabhi woh galti nahi dekhi, aur shadow mode ka poora matlab yahi tha.

Phir canary. Paanch pratishat shikayatein sach mein guard se gayin. Masking ki chookein chaar pratishat se ek ho gayin. Par forms ke "atakne" ki shikayatein roz do se pandrah ho gayin.

Imran ne ise ek dopahar mein pakda. Purana database har shaam dheema hota tha, aur guard uska intezaar karta tha. Rhea ne canary samooh ko purane flow, yaani fallback, par wapas kiya, jab tak Imran ne timeout theek kiya. Phir unhone canary dobara chalaya, paar karne ke unhi numbers ke saath.

"Har number," Rhea ne kaha. "Sirf woh nahi jiske badalne ki aapko ummeed thi."

## Saar

AI project ek loop hai, line nahi. Data ise rok sakta hai, iske jawaab badalte hain, aur yeh launch ke baad bhi badalta rehta hai.

- Data gates teen cheezein poochhte hain: anumati, kaafi aur taiyaar. Jo gate kabhi mana nahi karta, woh gate nahi hai.
- AI RACI un kaamon ke liye ek jawaabdeh insaan ka naam rakhta hai jo sirf AI projects mein hote hain, raat 2 baje ke switch samet.
- Aur labels lagane se pehle jaanchiye ki do experts sahmat hain, aur jis team ka data hai uske saath data contract likhiye.
- Spike mein ek sawaal, samay-seema, threshold aur kill criterion hota hai, shuru hone se pehle likhe hue.
- Purane system se ek patle darwaze se judiye. Shadow mode aur canary se roll out kijiye, har kadam par fallback ke saath.

Aage, guard ko har kaam ke liye sahi tool, ek contract, use review karne wale log, aur us raat ka plan chahiye jab kuch galat ho.
