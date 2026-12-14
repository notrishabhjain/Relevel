---
title: Workflows, Agents Aur Standard Plug
summary: Bank ka teller balance dekh sakta hai, lekin kisi ke kehne par paisa nahi bhej sakta. Support console ke teen sawaal cheezein kaatkar tay hote hain. Model ko kitna tay karne dein? Use kaise rokein? Standard plug kya vaada karta hai, aur kya nahi? Chapter mein tool contracts, idempotency, fixed workflows, bounded agents aur MCP aate hain.
course: ch12t ch13a ch13s ch13u ch14p
goals:
  - tool contract likhna, aur samajhna ki permissions server tay karta hai, model nahi
  - idempotency samjhana, aur yeh ki retry tabhi safe hai jab action safe ho
  - crossing-out test se agent ke bajaay fixed workflow chunna, aur jab sach mein agent chahiye ho toh uspar limits lagana
  - batana ki MCP kya vaada karta hai aur kya nahi
  - shuru se ek agent loop likhna, tool registry, step budget, memory aur jawaab se pehle jaanch ke saath
  - agent ka kaam step view mein dikhana, aur tay karna ki kaun se actions undo de sakte hain aur kaun se insaan ka intezaar karein
terms:
  - tool contract | machine par chhape niyamon jaisa: ek function, jo model bula sakta hai, uska theek-theek likha hua agreement, jisme uska naam, woh kya karta hai aur kya nahi, parameters, errors, side effects, aur use kaun bula sakta hai likha hota hai | tool contracts
  - idempotency | lift ka button do baar dabane jaisa: aisa action jo do baar chalana safe hai, ya aise protect kiya gaya hai ki do baar chalne ka sirf ek hi asar ho; yeh tay karta hai ki retry safe hai ya nahi | idempotent
  - fixed workflow | kram se likhi recipe jaisa: steps pehle se tay hote hain aur code mein likhe hote hain, aur model sirf un steps mein use hota hai jinhe judgement chahiye | fixed workflows
  - bounded agent | errands ki list aur curfew wale helper jaisa: aisa AI agent jiske steps, time aur cost par hard limits hain, ek state jo woh saaf dikhata rakhta hai, aur ek "cannot resolve" ending, taaki woh hamesha ruke | bounded agents
  - plan-and-execute | ghar se nikalne se pehle din ke kaam list mein likhne aur phir unhe kaatne jaisa: agent pehle apna poora plan numbered steps mein likhta hai, phir unhe poora karta hai, aur jab koi step chaunkaaye to dobara plan karne ka niyam chahiye | 
  - MCP | Model Context Protocol: plug aur socket jaisa, AI applications ko tools aur data se jodne ka ek standard, jisse standard par bana koi bhi tool standard par bani kisi bhi application mein lag jaata hai | Model Context Protocol
  - tool registry | front desk par manzoor suppliers ki list jaisa: woh tools jinhe agent call kar sakta hai; jo tool list mein nahi, woh chal hi nahi sakta, model kaise bhi maange | 
  - agent memory | kaam ki diary aur sabakon ki notebook jaisa: haath ke kaam ka record, aur pichhle kaamon ke notes jo naya kaam milta-julta lage tab laaye jaate hain | 
  - reflection | chitthi post karne se pehle use ek baar aur padhne jaisa: draft ko final hone se pehle niyamon se jaanchna, agent khud kare ya ek doosra model, ek aur call ki keemat par | 
  - memory poisoning | diary mein chupke se rakhe jaali note jaisa: agent ki long-term memory mein rakhi ek instruction, jo phir har agle kaam mein laut aati hai | 
  - step view | courier app mein parcel ki tracking jaisa: ek screen jo agent ka kaam har step ki ek seedhi line mein, hote hi, dikhaati hai; har badlaav ki apni line hoti hai, aur kachcha record ek click door rehta hai | step views
  - undo window | food app mein order cancel karne ke ek minute jaisa: woh samay jismein koi action abhi bhi waapas liya ja sakta hai; koi action chal kar undo tabhi de sakta hai jab uski window kisi insaan ke notice karne ke samay se lambi ho | undo windows
  - background run | raat ke chowkidar jaisa jo tabhi jagaata hai jab kuch gadbad ho, aur subah report deta hai: agent ka aisa kaam jo insaan ke screen chhodne ke baad bhi chalta hai, aur tabhi bolta hai jab atke, fail ho ya use faisla chahiye | background runs
---

October ke pehle hafte mein pilot chal raha tha. Farah Sheikh ne ek request ki jo bilkul vajib lagti thi. Woh chahti thi ki support console ka apna ek assistant ho. Console woh screen hai jahan support agents customers ko jawaab dete hain. Assistant agent ko tez kaam karne mein madad karega.

Woh orders look up karega. Agar agent ke paas achhi wajah ho, toh woh kisi hidden detail ko dobara dikhayega. Aur agar theek lage, toh customer ko payment link bhej dega. Yeh sab apne aap, ek smooth step mein.

Imran Qureshi ne ek design review kholi jo kisi ne maangi nahi thi. Usne ek misaal se shuru kiya. Bank ka teller aapka balance dekh sakta hai, usne kaha. Lekin woh aapke kehne par aapka paisa kahin nahi bhej sakta. Teller bharose ke laayak nahi hote, aisa nahi hai.

Kuch actions ka asar bank ke bahar tak jaata hai. Rule action ke baare mein hai, insaan ke baare mein nahi. Usne board par Farah ki teen requests likhi. Unke upar bade akshron mein teen sawaal likhe: woh kya kar sakta hai, kis data ke saath, aur kaun check karega?

## Case: ek assistant jo sab kuch kare

Farah ki requests mein bilkul alag-alag kism ke actions mile hue the. Chitthiyon ke dher ko teen thaliyon mein baantne jaisa sochiye. Yeh chapter unhe teen steps mein baantta hai. Pehla, har function ke liye likha hua agreement. Doosra, yeh test ki model ko kitna tay karne dein. Teesra, yeh jaanch ki standard connector kya vaada karta hai, aur kya nahi.

## Ek function, likha hua

Model sirf ek function ke zariye kuch asli kar sakta hai, jo woh maang sake. Function ek naam wali recipe hai. Phir us function ka ek likha hua agreement chahiye. Woh itna theek hona chahiye ki koi ajnabi bata sake ki function kya kar sakta hai aur kya nahi. Yeh hai **tool contract**. Yeh machine par chhape niyamon jaisa hai.

Anaya ek chhota roop vasant mein dekh chuki thi. Ek dhundhli description ne model se galat function chunwa diya tha. Contract isse bahut aage jaata hai.

Table: Tool contract kya batata hai
| Element | Yeh kya kehta hai |
| --- | --- |
| Naam aur maqsad | Function kya lautata hai aur kya nahi |
| Parameters | Kass ke tay kiye jaate hain, taaki kuch legal values wala field sirf wahi le |
| Errors | Aise form mein likhe jaate hain jo program padh sake |
| Side effects | Use bulane se kya badalta hai |
| Use kaun bula sakta hai | Server tay karta hai, logged-in session ke aadhaar par, model ke kehne par nahi |

Imran ne aakhri row par sabse zyada waqt diya. Model authorisation layer nahi hai. Authorisation matlab yeh tay karna ki kise ijaazat hai. Maan lijiye lookup function order number leta hai. Server tay karta hai ki yeh agent yeh order dekh sakta hai ya nahi. Woh logged-in session se tay karta hai. Team garmiyon mein yeh kar chuki thi. Contract ise sirf likh deta hai.

### Do baar chal gaya toh kya hoga

Phir Imran ne poochha ki agar ek call do baar chal jaaye toh kya hoga. Anaya ne socha: network ladkhada raha hai aur customer button dabata hai. Request server tak pahunchi. Jawaab kabhi wapas nahi aaya. Toh app ne dobara koshish ki. Maan lijiye action tha "yeh detail dobara dikhao". Doosri koshish se koi nuksaan nahi hua. Maan lijiye action tha "payment link bhejo". Customer ko do mil gaye.

Jo action do baar chalana safe hai, uska ek naam hai: **idempotency**. Yeh lift ka button do baar dabane jaisa hai. Lift phir bhi ek hi baar aati hai. Kuch actions swabhaav se idempotent hote hain. Baaki ko har request ko ek anokha number dekar aisa banaya jaata hai. Tab server dohrav pehchaan leta hai aur kuch nahi karta. Retry tabhi safe hai jab action safe ho. Isliye Imran ne contract mein ek rule joda. Jo bhi action kuch badalta hai, use batana hoga ki dohraye jaane par kya hoga.

## Jo rule kar sakta hai, use kaat do

Phir Imran ne poochha ki Farah ki teen requests mein se kaun si model ki choice honi chahiye. Usne ek exercise rakhi. Usme paanch minute lage aur project ka ek mahina bacha. Assistant ke jitne bhi function ho sakte hain, sab likho. Phir har woh function kaat do jo ek seedha rule sau mein se paanchanve baar se zyada sahi chunta hai. Seedha rule railway signal jaisa hai: laal ka matlab ruko, har baar.

Table: Cross out karne ki exercise
| Function | Kya judgement chahiye? | Natija |
| --- | --- | --- |
| Order look up karna | Nahi: agent button dabata hai | Kat gaya |
| Hidden detail dobara dikhana | Nahi: ek aur button, jisme box mein wajah likhi jaati hai | Kat gaya |
| Payment link bhejna | Nahi: insaan hi tay karta hai, hamesha | Kat gaya |

List mein kuch nahi bacha. Jawaab tha **fixed workflow**. Yeh kram se likhi recipe jaisa hai. Steps maloom hain, isliye woh code mein fixed hain. Model sirf wahi hissa karta hai jisme judgement chahiye. Zyadatar asli products aise hi bante hain.

Yeh model ko apna raasta khud chunne dene se zyada safe hai. Har step dikhta hai. Har failure ki ek jagah hoti hai. Model ko tool tabhi dijiye jab uski choice se kuch faayda ho. Har tool hamle ka ek naya raasta jodta hai. Woh deri, kharch aur toot-phoot ka naya source bhi jodta hai.

Fixed workflows aam taur par kuch shakl ke hote hain. Ek hai sequence. Ek hai router, jo message ko kai raaston mein se ek par bhejta hai. Ek mein steps saath-saath chalte hain jab woh ek doosre par nirbhar nahi. Ek jodi hai, jisme ek step likhta hai aur doosra use check karta hai. Sab ka rule ek hi hai. Sabse saadi shakl chuniye jo acceptance criteria poore kare.

## Woh ek kaam jo alag tha

Sahaj ka ek kaam fixed raaste mein nahi baitha. Anaya ek mahine se uske chakkar kaat rahi thi. Har raat guard ek queue chhodta tha, un cases ki jinke baare mein woh pakka nahi tha. Yeh sau mein se woh kuch the jo usne surakshit rehne ke liye hide kar diye the. Har subah kisi ko ek-ek karke tay karna padta tha ki kya hona chahiye tha. Har case mein alag-alag look up lagta tha. Fixed sequence ismein fit nahi baithi.

Toh unhone ek model ko limits ke andar yeh sambhalne diya. AI agent ek loop hai: tay karo, karo, check karo, phir tay karo. Yeh errands ki list nipatate helper jaisa hai. Loop use lachila banata hai. Yeh use khatarnak bhi banata hai. Aisi cheez mein jo kuch bigadta hai, zyadatar rukne par bigadta hai. **Bounded agent** ki limits shuru hone se pehle likh di jaati hain. Helper ke curfew jaisa sochiye.

Table: Agent ko kya bandhta hai
| Bound | Vivaran |
| --- | --- |
| Steps | Ek maximum ginti |
| Time | Ek maximum samay |
| Cost | Ek chhat |
| Ending | "Cannot resolve" naam ka ek saaf natija, jo use andaaza lagane ki jagah istemaal karna hai |
| State | Goal, liye gaye steps, jo usne dekha aur uski status ka dikhta hua record, na ki badhta hua text ka dher jo use dobara padhna pade |
| Logging | Har run kyun khatam hua |

Limits kaam karti hain, yeh kaise pata chale? Saabit kijiye, Imran ne kaha. Aisa loop banaiye jo apna jawaab kabhi na dhoondh sake. Phir use rukta dekhiye. Uske baad usne wahi baat kahi jise Anaya chapter ka kendra maanne lagi.

::: key Har action ko mark kijiye, aur aakhri kism ke liye insaan zaroori kijiye
Har action ko teen kismon mein se ek mark kijiye. Woh read-only hai. Ya woh aisa write hai jo undo ho sakta hai. Ya woh aisa write hai jo undo nahi ho sakta. Aakhri kism ke liye insaan zaroori kijiye. Jo insaan approve karta hai, use kuch exact approve karna chahiye. Agar approval ke baad payload badal jaaye, toh action rok dijiye. Payload woh exact cheez hai jo bheji ja rahi hai. Iske bina approval ek popup hai, control nahi.
:::

Night queue ke liye har action read-only tha. Agent ne propose kiya. Insaan ne subah tay kiya.

Read-only ka matlab yeh nahi tha ki agent ko akela chhoda ja sakta hai. Imran ne ek doosra paimana joda. Yeh naapta hai ki insaan kitna loop mein rehta hai. Team chaar levels par raazi hui.

Table: Autonomy ke chaar levels
| Level | Agent kya karta hai | Insaan kahan aata hai |
| --- | --- | --- |
| Suggests | Action propose karta hai aur ruk jaata hai | Insaan use karta hai |
| Acts with approval | Action taiyaar karta hai aur intezaar karta hai | Insaan usi exact action ko approve karta hai |
| Acts and reports | Karta hai, phir kisi ko batata hai | Insaan baad mein use undo kar sakta hai |
| Acts alone | Karta hai aur kuch nahi kehta | Koi nahi, jab tak kuch toote nahi |

Night queue pehle level par thi. Jo action undo nahi ho sakta tha, woh doosre level se upar kabhi nahi gaya.

### Raaste ko mark karna, sirf jawaab ko nahi

Phir Imran ne use ek raat dikhayi jo galat gayi, jabki jawaab sahi tha. Roka hua case ek barah ankon ka number tha. Woh order number ho sakta tha ya Aadhaar number. Yeh hai agent ka run, har row mein ek step.

Table: Night-queue ka ek run, step-by-step mark kiya hua
| Step | Agent ne kya maanga | Kya wapas aaya | Reviewer kya mark karta hai |
| --- | --- | --- | --- |
| 1 | Number ko order ki tarah look up kiya | Aisa koi order nahi | Sahi pehla step |
| 2 | Wahi number dobara look up kiya | Aisa koi order nahi | Faltu dohrav |
| 3 | Wahi number dobara look up kiya | Aisa koi order nahi | Faltu dohrav |
| 4 | Customer ke pehle ke messages padhe | Do messages, koi order ka zikr nahi | Sahi tool, kaam ka result |
| 5 | Koi tool nahi: usne likha "shayad Aadhaar number hai" | Kuch nahi | Ek andaaza jise koi step support nahi karta |
| 6 | Run ko "keep hidden" par khatam kiya | Run khatam | "Cannot resolve" par khatam hona chahiye tha |

"Keep hidden" sahi jawaab tha. Sirf jawaab ki jaanch yeh run paas kar deti. Lekin chhe mein se teen steps bekaar ya andaaze the. Agent ne woh ending istemaal nahi ki jo use di gayi thi. Koi doosra number isi tarah ja sakta tha aur galat khatam ho sakta tha.

Isliye team ne jawaab ke saath raasta bhi mark kiya. Agent ne jo steps liye, unki kram se list uski trajectory hai. Yeh helper ka liya hua raasta hai, sirf yeh nahi ki woh kahan pahuncha. Ise final jawaab se alag score karna *trajectory evaluation* hai. Chaar sawaal ise cover karte hain. Kya agent ne sahi tool use kiya? Kya usne faltu steps liye? Kya woh sahi tareeke se ruka? Kya woh apni bounds ke andar raha? Anaya ne run ko answer key mein ek case ki tarah jod diya. Sahi raasta sahi jawaab ke bagal mein likha tha.

Imran ke paas dikhaane ko ek run aur tha. Ek lambi raat agent ne pehle apne liye paanch steps ka plan likha tha. Yahi **plan-and-execute** hai: pehle plan, phir use poora karna. Step do mein pata chala ki order tha hi nahi. Agent phir bhi step teen par chala gaya, jo ek maujood order ke liye likha gaya tha. Plan bhavishya ka ek andaaza hai, Imran ne kaha. Use achaanak hone wali baaton ka ek niyam chahiye. Jab koi step aisa kuch laaye jiski plan ko ummeed nahi thi, to plan ka baaki hissa dobara likho, ya "cannot resolve" ke saath ruko. Usne yeh niyam agent ki limits mein jod diya.

Anaya ne poochha ki agar koi use agent na kehta, toh bhi kya agent chuna jaata? Imran ne bees test raatein teen tareeke se chalayi thi. Ek tareeka ek single call tha. Ek fixed sequence tha. Ek bounded agent tha. Aam raaton mein sequence ne lagbhag agent jitna achha kiya. Uska kharch chauthai tha. Agent sirf ajeeb raaton mein behtar nikla. Toh agent ajeeb raaton ke liye use hoga.

Usne poochha ki kya doosra agent madad karega. Extra jatilta se kuch napne layak milna chahiye, Imran ne kaha. Kisi doosre agent se abhi tak yeh nahi maanga gaya tha.

Usne agents ki teams se bane systems ke solah sau se zyada runs ki ek study padhi thi. Unki zyaadatar failures kisi ek model mein nahi thi. Woh aise kaamon se aayi jinhe kisi ne kas kar nahi likha tha, un baaton se jo ek agent ke agle ko kaam saunpte waqt kho gayi, aur is se ki aakhri jawaab kisi ne nahi jaancha. Team ka kharch bhi zyada hota hai, kyunki har agent apna hissa padhta aur likhta hai. Night queue ke liye ek bounded agent kaafi tha.

## Whiteboard par chaalees lines

Vendor ke saath Thursday ki call se pehle, Imran chahta tha ki team ek baar agent ke andar jhaank le. Usne whiteboard par saade Python mein ek agent likha. Lagbhag chaalees lines lagin.

Sabse upar un tools ki list thi jinhe agent use kar sakta tha: numbers dhoondhna, aur unhe mask karna. Usne ise **tool registry** kaha. "Agar koi tool is list mein nahi hai," usne kaha, "to woh chal hi nahi sakta, model kitni bhi tameez se maange."

Uske neeche loop tha. Model se agla step maango, JSON mein likha hua. Us step ko registry se jaancho. Tool chalaao. Jo hua use likho. Ruko jab model kahe ki kaam ho gaya, ya jab paanch steps khatam ho jaayein, jo pehle ho.

Anaya ne poochha ki agar koi tool beech mein toot jaaye to kya hota hai. Imran ne loop ke neeche ek line aur jodi. Error baaki har nateeje ki tarah record mein jaata hai, usne kaha, aur model use agle step par padhta hai. Crash run ko khatam kar deta aur use kuch nahi sikhaata.

Farah ne poochha ki agent kya yaad rakhta hai. Do cheezein, Imran ne kaha. Is kaam ka record, jo har step ke saath badhta hai aur har baar dobara padha jaata hai. Aur pichhle kaamon ke sabakon ki ek notebook, jo naya kaam milta-julta lage tab laayi jaati hai. Dono **agent memory** hain, aur notebook ka ek maalik chahiye, kyunki kharab run se save hua sabak baad mein kharab instruction ban jaata hai.

Farah ne un messages ke baare mein socha jo woh har din padhti thi. Agar koi sabak kisi aise web page se copy hua ho jismein ek hukm chhupa ho? Tab woh hukm har agle kaam mein laut aayega, Imran ne kaha. Ise **memory poisoning** kehte hain. Unhone notebook ke paas niyam likh diya: sirf wahi save karo jo kisi insaan ne kaha ya manzoor kiya, taareekh aur us kaam ke saath jisse woh aaya.

Lakshmi ne poochha ki unhe kaise pata chalega ki jawaab bahar jaane se pehle surakshit hai. Imran ne neeche ek line jodi: ek jaanch jo lagaataar paanch ankon wale har jawaab ko rok leti thi. Yahi **reflection** hai, usne kaha, final hone se pehle draft par ek doosri nazar. Ek doosra model bhi yeh jaanch kar sakta hai, ek aur call ki keemat par. Par use milaane ke liye ek likha hua niyam chahiye, usne joda. Sirf yeh poochhne par ki jawaab achha hai ya nahi, model zyaadatar haan hi kehta hai.

Phir usne upar ka stand-in model kaata, uski jagah unke asli model ka naam likha, aur baaki har line waisi hi chhod di. "Framework asal mein bas yahi ek line badalta hai," usne kaha.

## Subah ki shift ko kya dikhta hai

Agli subah Farah ne night queue khola, yeh dekhne ke liye ki agent ne kya kiya. Imran ki pehli screen uska record bilkul waise hi dikhaati thi jaise loop use rakhta tha: JSON, milliseconds mein timings, aur ek hi lookup teen baar. Farah ne ek minute scroll kiya aur ruk gayi. "Meri team ke paas har case ke liye nabbe second hote hain," usne kaha. "Woh yeh nahi padhenge."

Imran ne ise **step view** ki tarah dobara likha: har step ki ek seedhi line, jaise courier app parcel ko track karta hai. Chaar purane messages padhe. Do numbers mile jo Aadhaar jaise lagte the. Prastaav: "keep hidden". Kachcha record ek click door raha, jise bhi jaanchna ho uske liye. Sirf padhne wale steps ek line baant sakte the. Jo step kuch propose kare ya badle, use hamesha apni alag line milti, taaki koi insaan use jaanch sake.

Lakshmi Imran ki action ki teen kismon par laut gayi. Jo write undo ho sakta hai, usne poochha, woh kab tak undo ho sakta hai? Ticket par note kabhi bhi hataaya ja sakta hai. Refund sirf kuch din tak palta ja sakta hai. Jis samay tak koi action abhi bhi waapas liya ja sakta hai, woh uski **undo window** hai. Yeh us ek minute jaisa hai jo food app order cancel karne ke liye deta hai. Koi action chal kar undo tabhi de sakta tha jab uski window us samay se lambi ho jo kisi insaan ko use notice karne mein lagta hai. Isse chhoti window, window thi hi nahi, aur woh action insaan ka intezaar karta.

Farah ka ek sawaal aur tha. Agent poori raat kaam karta tha, jab sab so rahe hote. Use kaise pata chalega ki agent ko uski zaroorat hai? Yeh ek **background run** hai, Imran ne kaha: aisa kaam jo insaan ke screen chhodne ke baad bhi chalta rehta hai. Woh tabhi ek notice bhejega jab atak jaaye ya use koi faisla chahiye, aur nau baje ek saaraansh. Har step par notice hafte bhar mein mute ho jaayega. Phir woh ek notice bhi chhoot jaayega jo sach mein zaroori tha.

## Deewar par plug

Guruwar ko console vendor ne ek elaan kiya. Vendor woh company hai jo aapko product bechti hai. Uska product ab MCP ke zariye AI assistants se jud sakta tha. **MCP**, yaani Model Context Protocol, AI application ko tools aur data se jodne ka ek standard tareeka hai. Deewar ke socket jaisa sochiye. Standard par bana koi bhi appliance usme lag jaata hai. Isi tarah MCP standard par bana koi bhi tool, usi par bani kisi bhi application mein lag jaata hai.

Iske teen hisse hain. Pehla woh application hai jo baatcheet sambhalti hai. Doosra uske andar ek chhota connector hai. Teesra doosri taraf ek alag program hai. Woh batata hai ki woh kya kar sakta hai: uske tools, uske documents aur uske taiyaar instructions.

Anaya ne poochha ki standard kya vaada karta hai. Imran ne kaha, woh vaada karta hai ki plug fit hoga. Woh yeh vaada nahi karta ki tool safe hai. Woh yeh tay nahi karta ki use kaun chalu kar sakta hai. Usne vendor ka description kholaa ki uska connector kya offer karta hai. Order look up karo. Customer ki payments ki list lo. Refund jaari karo. "Yeh dekhiye," usne kaha. "Yeh refund ka vigyapan karta hai."

Anaya ne poochha ki kya agent ke paas permission thi. Wahi toh sawaal hai, usne kaha. Kya tool khoja ja sakta hai? Kya aapko use karne ki ijaazat hai? Yeh alag baatein hain. Pehli protocol ka kaam hai. Doosri company ka kaam hai. Yeh server par tay hoti hai, ki kaun logged in hai. Model se poochhkar tay nahi hoti.

::: watch Unsafe tool ka standard interface bhi unsafe tool hi hai
Connector ke zariye jo bhi wapas aata hai, woh bhi aisa text hai jo koi ajnabi likh sakta tha. Anaya ne ise garmiyon ki list mein joda. Usne ise us rule ke neeche rakha jo kehta hai ki har document ko untrusted maano. Agents ke aapas mein baat karne ka bhi ek protocol hai, jise A2A kehte hain. Uski bhi isi tarah ki samasya hai, tools ki jagah identity aur delegation ke saath. Woh yeh suljhata hai ki woh kaise baat karein. Woh yeh nahi suljhata ki unki baat par bharosa karein ya nahi.
:::

Imran ko ek aur cheez check karni thi: connector MCP ka kaun sa version bolta hai. July 2026 waale version mein shuru ka handshake nahi hota. Har request apna version aur kshamtayein saath laati hai, aur server har ek ko alag se check karta hai. Use yeh achha laga. Permission ek call se doosri mein leak nahi ho sakti thi. Usne vendor se yeh bhi poochha ki agar kisi tool ka description badla to woh use kaise batayenge. Badla hua description ek naya tool hai, usne kaha, aur use naya review chahiye.

Hafte ke ant tak console ka apna koi assistant nahi tha. Uske paas ek night queue thi jisme bounded agent tha. Agent propose karta tha, action nahi leta tha. Uske paas ek connector bhi tha jisme refund tool band tha. Anaya ne kaha ki yeh Farah ki maang se kam hai. Imran ne kaha ki yahi use chahiye tha. Yeh banana bhi aasaan tha.

## Saaraansh

Tool ek function hai jo model maang sakta hai. Har tool ko ek tool contract chahiye. Contract theek-theek batata hai ki tool kya karta hai aur kya nahi. Woh batata hai ki woh kya leta hai, kaun se errors lautata hai, kya badalta hai, aur use kaun bula sakta hai.

- Permissions server lagata hai. Unhe kabhi model ke bharose mat chhodiye. Jo action kuch badalta hai, use batana hoga ki do baar chalne par kya hoga. Yahi idempotency hai.
- Agent jaisi lagne wali kai features fixed workflow mein behtar hoti hain. Model sirf wahan use hota hai jahan shabd samajhne padte hain. Ek tez test hai: har woh tool kaat do jo ek seedha rule lagbhag har baar sahi chunta hai.
- Jab sach mein agent chahiye, use bound kijiye. Steps, time aur cost par limit lagaiye. Explicit state rakhiye. Use ek "cannot resolve" ending dijiye. Jo action undo nahi ho sakta, use insaan approve karta hai.
- Agent ka kaam step view mein dikhaiye, har badlaav ki apni line ke saath. Koi action chal kar undo tabhi de jab uski undo window kisi insaan ke notice karne ke samay se lambi ho. Background run tabhi bolta hai jab kisi ko kuch karna ho.
- MCP ek standard plug hai. Woh vaada karta hai ki cheezein fit hongi. Woh unki safety ke baare mein kuch nahi kehta. Jo tool khoja ja sake, woh isi wajah se authorised nahi ho jaata.

Agle chapter mein Farah ek voice note do baar bajaati hai. Anaya dekhti hai ki guard ko ab tak sirf typed text par test kiya gaya hai.
