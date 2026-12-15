---
title: Aap Kya Bhej Sakte Hain
summary: Ab tak team ne maana tha ki text bahar ki company ko bheja ja sakta hai. Ek fixed order mein poochhe gaye teen sawaal batate hain ki bhej sakte hain ya nahi. Phir ek vendor ki terms of service mein woh baatein nikalti hain jo kisi ne padhi nahi thi. Is chapter mein retention aur data residency aate hain.
course: ch165
goals:
  - teen sawaalon ko order mein poochhkar tay karna ki text vendor ko bheja ja sakta hai ya nahi
  - vendor ki asli terms mein retention, aapke data se service sudharne, aur data residency ko padhna
  - ek aisa rule likhna jo naya joiner follow kar sake, aur doubtful cases ke liye saaf raasta ho
  - samajhna ki retrieval store mein kya jaata hai, yeh chunna har aage ke sawaal ka faisla kyun hai
terms:
  - retention | us dukaandaar jaisa jo aapke jaane ke baad ek mahine tak bill ki copy rakhta hai; provider aapka bheja hua kitni der rakhta hai, jo aksar jawaab dene ke time se bahut zyada hota hai | 
  - data residency | us godown ke pate jaisa jahan aapka maal rakha hai; woh desh ya region jahan provider aapka bheja hua store aur handle karta hai | residency
  - pseudonymisation | roll number se jaanchi exam copies jaisa, naam ek alag register mein: data nikalne se pehle naam aur number stand-ins se badalna, aur chaabi ghar par rakhna | pseudonymise
---

July ke teesre Monday ko Lakshmi Iyer ne apni desk par teen documents rakhe. Usne unke kinare barabar kiye. Ek, usne Anaya se kaha, woh kisi ko bhi bhej degi. Ek woh kabhi nahi bhejegi. Teesre ke baare mein use pata nahi tha. Phir usne Anaya se kaha ki bataye kaun sa kaun sa hai, aur kyun. Anaya samajh gayi ki yeh ek test hai. Use pakka nahi tha ki test kis cheez ka hai.

Pehla document Late Payment and Refund Policy tha. Yeh wahi barah page ki policy thi jisne ek din glass-room ke farsh par tukdon mein bitaya tha. Sahaj ne use apni website par publish kiya tha. Koi bhi use padh sakta tha.

Doosra loan applications ki ek spreadsheet tha. Uske columns mein names, addresses, identity numbers aur monthly incomes the. Teesra pachaas support chats ka set tha. Unhe analysis ke liye export kiya gaya tha (system se file ki tarah nikaala gaya tha). Unhe haath se saaf kiya gaya tha, ya cover note toh yahi kehta tha.

## Case: teen documents

Anaya ne kaha ki pehla theek hai aur doosra nahi. Lakshmi ne poochha kyun. "Isme logon ki jaankari bhari hai," Anaya ne kaha.

Teesre ke baare mein woh pakka nahi thi. Haath se saaf karne mein kya chhoot jaata hai, yeh woh pehle hi naap chuki thi. Isliye use cover note par bharosa nahi tha. Lakshmi sahmat thi. Usne yeh bhi kaha ki teesra sabse kaam ka hai, kyunki yeh mushkil case hai. Is chapter mein ise theek se dekha jaata hai.

## Teen sawaal, order mein

Post office sochiye. Parcel jaane se pehle clerk poochta hai ki andar kya hai, kiska hai, aur kahan ja raha hai. Lakshmi ke paas aise hi teen sawaal the.

Ab tak ke har chapter ne maana ki text model ko bheja ja sakta hai. Asli zindagi mein iska matlab hai bahar ki company. Ho sakta hai woh company ho jisne jawaab likhe. Ho sakta hai woh jisne matlab ke naqshe banaye. Ho sakta hai woh jisne logs (jo hua uska likha record) store kiye.

Zyadatar features ke liye, Lakshmi ne kaha, yeh maan-na ya toh bilkul theek hai ya bahut bada problem. Kaun sa hai, yeh technology tay nahi karti. Teen sawaal tay karte hain. Woh kanoon par lecture nahi de rahi thi. Woh Anaya ko kanoon sikhane nahi ja rahi thi. Woh chahti thi ki Anaya jaane kaun se sawaal poochhne hain, aur har ek ka jawaab kiske paas hai.

Table ko aakhri column se padhna shuru kijiye. Woh dikhata hai ki teeno jawaabon mein se koi bhi engineers ka nahi hai.

Table: Vendor ko text bhejne se pehle teen sawaal
| Order | Sawaal | Kyun zaroori hai | Jawaab kiske paas |
| --- | --- | --- | --- |
| 1 | Kya yeh kisi insaan ko pehchanta hai? | Naam, contact details, case numbers, jo kuch bhi kisi ki taraf ishaara kare. Agar haan, toh rules lagu hain, aap kahin bhi ho, aur woh optional nahi hain | Compliance |
| 2 | Yeh kiski confidential jaankari hai? | Agar aapki hai, toh bhejna business decision hai. Agar customer, supplier ya partner ki hai, toh yeh contract ka maamla hai. Jawaab na ho sakta hai, vendor chahe kitna bhi dhyaan rakhe. Jin banks ke zariye Sahaj ne loan diya, unke saath ke agreements mein likha tha ki kuch data kahan ja sakta hai. Anaya aur Imran, dono ne unhe padha nahi tha | Business, legal salah ke saath |
| 3 | Vendor ise ke saath kya karta hai? | Kitni der rakhta hai, kya ismein se seekhta hai, aur kis desh mein store hota hai | Product manager, jo yahan sabse zyada value jodta hai. Engineers aksar maan lete hain ki yeh tay hai. Vendors ise tasalli dene wale shabdon mein bataate hain |

Order matter karta hai. Is order mein poochhne par sawaal zyadatar cases kam mehnat mein tay kar dete hain. Pehle sawaal ne spreadsheet ko ek line mein nipta diya.

## Das minute ka padhna

Phir Lakshmi ne Anaya ko das minute ka kaam diya. Use jitna pata tha, Sahaj mein kisi ne yeh kiya nahi tha. Kaam tha bahar ki company ki asli terms padhna. Website ka dostana page nahi. Asli terms woh lambi chhoti likhai hoti hai, jaise loan form ke chhote akshar.

Anaya ko woh usi dopahar mil gayi. Woh lambi aur feeki thi. Lekin derh page mein, acceptable use ke hisse ke theek baad, teen cheezein thi. Usne har ek ko bilkul waise hi likh liya jaisa woh tha.

Teen mein se do ke naam hain. Pehla hai **retention**. Ek dukaandaar sochiye jo aapke jaane ke baad ek mahine tak aapke bill ki copy rakhta hai. Retention yeh hai ki provider aapka bheja hua kitni der rakhta hai. Teesra hai **data residency**. Us godown ka pata sochiye jahan aapka maal rakha hai. Data residency woh desh hai jahan aapka bheja hua store aur handle hota hai. Doosri line ka koi khaas naam nahi hai. Lekin usne Anaya ko sabse zyada chaunkaya.

Table: Vendor ki terms ki teen lines
| Terms mein kya likha tha | Iska matlab |
| --- | --- |
| "Requests may be retained for up to thirty days for safety monitoring." | Yeh *retention* hai: provider ko bheja hua kitni der tak rakhta hai, jo jawaab dene ke time se bahut zyada ho sakta hai |
| "Requests may be used to improve the service unless the customer has agreed otherwise in writing." | Sahaj ne alag se agree nahi kiya tha. Kisi se poochha hi nahi gaya tha |
| "Requests are processed in data centres in the following regions", uske baad ek list, jisme India nahi tha | Yeh *data residency* hai: woh desh jahan bheja hua store aur handle hota hai |

Teeno us plan ke saath badal sakte hain jo aap kharidte hain. Anaya ka andaaza tha ki Sahaj ne sabse sasta plan liya tha.

Woh yeh lines Lakshmi ke paas le gayi, jisne unhe khade-khade padha. "Customer ka Aadhaar number March se isi ke andar hai," usne kaha. Anaya ne kaha use pata hai. Lakshmi ne kaha ki yeh uski galti nahi hai. Anaya ne kaha ki use phir bhi March mein padhna chahiye tha. Lakshmi sahmat thi. Phir usne jodha ki Anaya ab company mein pehli insaan hai jisne padha.

## Teesra document

Terms haath mein thi. Isliye unhone teeno documents ko phir dekha. Policy teeno sawaal paas kar gayi. Usmein kisi insaan ka naam nahi tha. Woh public thi. Usmein kuch confidential nahi tha. Spreadsheet pehle sawaal par fail hui.

Chats dilchasp case thi. Woh kisi sawaal par saaf fail nahi hui. Saaf paas bhi nahi hui. Unhe haath se saaf kiya gaya tha, aur Anaya jaanti thi ki haath se saaf karna kitna kaam karta hai. Woh text ka kuch hissa, kabhi-kabhi pakadta tha.

Toh imaandaar jawaab yeh tha. Chats mein logon ki jaankari ho sakti hai. Unmein kisi bank ki confidential jaankari ho sakti hai. Aur woh ek aise vendor ke paas jaayengi jiski terms ab saamne page par thi. Unhe bhejna safe nahi tha. Kam se kam abhi nahi.

Phir Lakshmi ne ek aisa rule maanga jise naya joiner bina kisi se poochhe follow kar sake. Anaya ne aate waqt uski shape ke baare mein socha tha. Railway crossing ka signboard sochiye. Woh ek nazar mein saaf hona chahiye. Jo rule log follow kar sakein woh teen kaam karta hai. Woh aam cases saaf shabdon mein tay karta hai.

Woh ek aisi category ka naam leta hai jo kabhi nahi bheji jaati. Aur woh doubtful cases ke liye saaf raasta deta hai. "Apna vivek lagaiye" kehne wala rule fail hota hai. Jo insaan unsure hai aur jaldi mein hai, woh ise ijaazat samajhta hai.

::: example Anaya ka likha rule
Aap bhej sakte hain: Sahaj ke published help pages aur policies.
Kabhi na bhejein: identity numbers, bank details, ya loan application ka kuch bhi.
Agar customer se aaya hai: pehle guard se guzarta hai.
Agar aapko pakka nahi hai: data channel mein Lakshmi se poochhiye, aur jawaab ka intezaar kijiye.
:::

Lakshmi ne chaaron lines do baar padhi. Usne ek shabd badla. Usne kaha ki yeh woh rule hai jo woh deewar par lagayegi.

## Retrieval kya bhejta hai

Us hafte baad mein Imran ne ek aur cheez dekhi. Baad mein woh saaf lagi.

Open-book exam sochiye. Book mein jo kuch hai woh answer sheet par utaara ja sakta hai. Chatbot ke documents ka store dhyaan se chuna gaya tha. Sirf policies aur help pages andar gaye the. Lekin yaad kijiye chatbot kaise kaam karta hai. Woh sawaal se jude kuch tukde dhoondhta hai. Woh unhe har request ke saath bahar ki company ko bhejta hai.

Store mein jo kuch hai woh mil sakta hai. Jo mil jaata hai woh bheja jaata hai. "Store ke baare mein hamara faisla," Imran ne kaha, "har us sawaal ka faisla hai jo kabhi poochha jaayega."

Anaya ko yeh diagrams se samajh nahi aaya tha. Ek choice ek baar ki gayi thi, jab kisi ne ek folder system mein daala. Ab woh chat ki raftaar se lakhon baar dohraai ja rahi thi. Agar store mein kuch aisa tha jo bahar nahi jaana chahiye, toh woh bahar jaayega.

Har tukde par lage labels, jo June ka kaam the, ise rokne ka raasta dete the. Lekin pehli choice phir bhi yeh thi ki andar kya daalna hai. Woh choice ek insaan ki thi.

Jo bahar jaata tha uske liye Imran ke paas ek aur idea tha. Model ko yeh jaanne ki zaroorat nahi thi ki customer kaun hai, sirf yeh ki kya hua. Isliye message nikalne se pehle guard har naam aur number ko ek stand-in se badal sakta tha, Customer 1 ya Account A, aur chaabi Sahaj mein rakh sakta tha. Jawab stand-ins ke saath laut-ta, aur guard unhe wapas ghar ke naamon mein badal deta. Ise **pseudonymisation** kehte hain. Lakshmi ne ek chetavani jodi. Badla hua text phir bhi personal data tha, kyunki chaabi Sahaj ke paas thi. Isse bas yeh ghatta tha ki vendor par leak hone par kya saamne aa sakta hai.

::: key Jo rule yaad par nirbhar hai woh ek ichha hai
Guard likhe hue rule ko lagu karta hai. Rule kehta hai ki identity number kabhi mat bhejo. Guard woh hai jo kisi ko galti se bhi aisa karne se rokta hai. Lakshmi ne kaha ki jo rule logon ke yaad rakhne par nirbhar hai woh sirf ek ichha hai.
:::

Phir Anaya ne specification (tool ka likha hua plan) mein ek line jodi. Woh is baare mein thi ki careful judge kahan chalega. Rule ne jawaab pehle hi de diya tha. Judge woh sentences padhta hai jinmein identity number ho sakta hai.

Isliye building ke bahar kisi ko unhe padhne nahi diya ja sakta, jab tak terms likhit mein alag na kahe. Abhi terms aisa nahi kehti thi. Toh judge ek aisa model hona chahiye jo Sahaj khud chalaye. Aise models hain, woh samajhti thi. Aage ke chapters dikhayenge ki woh kaise kaam karta hai.

## Act ke peeche ke Rules

Jaane se pehle Lakshmi ne folder mein ek page joda. "Act batata hai kya. Rules batate hain kaise, aur kab."

DPDP Rules 2025 13 November 2025 ko notify hue. Yeh kadamon mein shuru hote hain. Board pehle aaya. Consent Managers, yaani woh registered companies jo logon ko consent dene aur wapas lene mein madad karti hain, ek saal baad shuru hote hain. Zyadatar duties 13 May 2027 se shuru hoti hain. Yeh hain notice, suraksha, breach report, data mitana, bachchon ka data aur logon ke adhikar.

Unhone guard ke liye teen lines par nishaan lagaya. Breach ki khabar prabhavit logon ko bina der kiye, saral shabdon mein deni hogi. Board ko bhi bina der kiye batana hoga, aur 72 ghante ke andar poori report deni hogi. Bachche ke data ke liye pehle asli maata-pita ka consent chahiye. Aur ek badi sanstha ko Significant Data Fiduciary ghoshit kiya ja sakta hai. Tab us par har saal impact assessment aur audit ki zimmedari hoti hai, aur yeh jaanchne ki ki uske algorithms logon ke adhikaron ko khatre mein na daalein.

"Bank ko aisa ghoshit kiya ja sakta hai," unhone kaha. "Isliye guard ke logs aise likhiye jaise koi auditor unhe padhega. Koi padhega."

*Aakhri baar jaancha gaya: November 2026. Sources aur unki taareekhein app mein, reference pages ke Appendix E mein di gayi hain.*

## Summary

Text vendor ko bheja ja sakta hai ya nahi, yeh teen sawaalon par aata hai, order mein. Kya yeh kisi insaan ko pehchanta hai? Yeh kiski confidential jaankari hai? Vendor ise ke saath kya karta hai?

- Teesre sawaal mein product manager sabse zyada value jodta hai. Jawaab vendor ki asli terms mein hai. Aapka bheja hua kitni der rakhte hain (retention)? Kya ismein se seekhte hain? Yeh kahan store hota hai (data residency)? Teeno us plan ke saath badal sakte hain jo aap kharidte hain.
- Jo rule log follow kar sakein woh aam cases saaf shabdon mein tay karta hai. Woh batata hai ki kya kabhi nahi bheja jaata. Woh doubtful cases ke liye saaf raasta deta hai.
- Retrieval jo kuch dhoondhta hai woh bhej deta hai. Isliye store mein kya jaayega, yeh choice us par poochhe gaye har sawaal ki choice hai.
- Jo rule logon ke yaad rakhne par nirbhar hai woh sirf ek ichha hai. Jo tool ise lagu karta hai woh ek control hai.
- DPDP Rules 2025 batate hain kaise aur kab: zyadatar duties 13 May 2027 se shuru hoti hain. Breach ki khabar logon aur Board ko bina der kiye jaati hai, 72 ghante ke andar poori report ke saath.

Agle chapter mein Lakshmi August ki ek lambi dopahar ek rule se shuru karti hai: jo likha nahi gaya, woh hua hi nahi. Woh Anaya se guard ke peeche ka paper maangti hai.
