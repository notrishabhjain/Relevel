---
title: Woh File Jo Aage Badhti Hai
summary: Guard chalta hai, par launch tabhi hota hai jab file aage badhti hai. Rhea team ko sarkari delivery ke gates dikhati hain: approvals, GeM, India mein hosting, accessibility aur hosting se pehle security audit. Phir Anaya ek delivery plan likhti hain aur finance secretary ke saamne uska bachaav karti hain. Aap sarkari go-live gates aur delivery plan se milte hain.
course: c7 c8
goals:
  - woh gates bataiye jo AI seva sarkar mein live hone se pehle paar karti hai, aur har ek ka maalik
  - lambe samay wale gates jaldi book kijiye, aur aisa audit trail rakhiye jise auditor samajh sake
  - system integrator ke saath kaam aise baantiye ki galti trace ho sake, us par behas na ho
  - Delivery ke kaam ko ek plan mein jodiye, aur uske sabse kamzor hisse ka bachaav kijiye
terms:
  - GIGW | sarkari websites ka building code. Guidelines for Indian Government Websites quality, accessibility aur security ke niyam rakhti hain, hosting se pehle audit samet | GIGW 3.0
---

## File

Rhea ki ek aadat Anaya ko pehle ajeeb lagi. Har faisla, kitna bhi chhota, file mein jaata tha: kya tay hua, kisne kiya, aur kis saboot par. Guard use karne ki approval ke saath evaluation report judi thi. Aage badhne ki approval ke saath canary ke nateeje jude the.

"Paanch saal mein koi iska audit karega," Rhea ne kaha. "Woh hamse poochh nahi paayenge. File ko hamare liye jawaab dena hoga."

## Paanch gates

Ek page par Rhea ne woh gates likhe jo guard ko sabke liye live hone se pehle paar karne the.

Pehle approval aur uska audit trail. Phir khareed, jo GeM se hui. Phir hosting: vibhaag ka data India mein rehna tha, ek aise cloud par jise MeitY ne STQC audit ke baad empanel kiya tha. Imran ne har hissa jaancha, aur paaya ki ek logging tool copies videsh bhejta tha. Unhone use badal diya.

Phir accessibility. Sarkari websites GIGW 3.0 maanti hain, jiska lakshya WCAG 2.1 Level AA hai. Guard badalta tha ki nagrik kya dekhte hain, isliye chhupaya gaya text screen reader ke saath kaam karna chahiye tha. Shuru mein nahi karta tha. Vibhaag ke ek drishtiheen tester ne ise das minute mein pakad liya.

Aakhir mein security audit. GIGW ke tahat, NIC, STQC, STQC-empanelled lab ya CERT-In-empanelled auditor ke clearance certificate ke bina kuch bhi production hosting mein nahi jaata.

"Aapne auditor kab book kiya?" Anaya ne poochha.

"Pehle hafte," Rhea ne kaha. "Pichhli naukri mein ek project March mein har test pass kar gaya aur apne audit ke liye June tak ruka. Main woh galti do baar nahi karti."

## Screen reader

Accessibility test ki apni kahani hai. Tester, Mrs. Fernandes, roz screen reader use karti thin. Unhone ek chhupayi gayi shikayat kholi, aur reader ne baarah baar "x x x x x x x x x x x x" kaha.

Team mein kisi ne nahi socha tha ki chhupaya hua number sunne mein kaisa lagta hai. Anaya ne use sirf dekha tha. Imran ne mask badla taaki reader uski jagah "Aadhaar number chhupaya gaya" kahe. Mrs. Fernandes ne phir aazmaya aur sir hilaya. Phir unhone do aur samasyayein dhoondhin: bina label ka ek button, aur ek rang jo contrast niyam mein fail hota tha.

"Isiliye GIGW list mein hai," Rhea ne kaha. "Isliye nahi ki auditor maangta hai. Isliye ki woh bhi ek nagrik hain."

## Hosting ki jaanch

Imran ne maan liya tha ki sab kuch India mein chalta hai. Rhea ne unse hissa dar hissa saabit karne ko kaha. Portal India mein tha. Guard bhi. Model ek aise cloud par chalta tha jise vibhaag pehle se use karta tha, STQC audit ke baad MeitY dwara empanelled.

Phir unhone chhoti cheezein jaanchin. Ek logging seva error reports videsh ke ek server ko bhejti thi, aur ek error report mein shikayat ho sakti thi. Unhone use empanelled cloud ke andar ki seva par badal diya. Ismein ek dopahar laga. Audit mein ise pakde jaane mein ek mahina lagta.

## Galti kiski hai

Portal khud ek system integrator chalaata tha, ek bahari firm jise vibhaag ne saalon pehle rakha tha. Testing ke doosre hafte mein guard ek form par ek phone number chook gaya. Firm ne kaha ki vibhaag ka purana data ganda tha. Vibhaag ne kaha ki model badal gaya hai.

Imran ne traces khole. Woh ek saajhe format mein likhe the jise dono paksh padh sakte the. Form mein ek naya field tha, jo firm ne pichhle hafte joda tha, aur guard ne use kabhi dekha hi nahi tha. Kisi ne data contract use nahi kiya tha.

Rhea ne dono pakshon ko ek kamre mein bulaaya aur RACI mein teen rows jodi. Firm ki zimmedaari thi pipeline, speed, uptime aur traces. Vibhaag ki zimmedaari thi golden dataset, evaluation par sign-off aur source data. Dono ne raat do baje ke switch wali line par sign kiya, aur us line par bhi ki galat jawaab ko data ya model tak kaise trace kiya jaayega.

"Abhi likhiye," unhone kaha, "jab koi naaraz nahi hai."

## Ek plan

Finance secretary ko ek document chahiye tha. Anaya ne do weekends mein delivery plan likha.

Woh charter aur RACI se shuru hota tha: lakshya score, teen data gates aur har AI kaam ka ek jawaabdeh insaan. Phir spikes aaye, handwriting ke nateeje aur uski kill-criterion entry ke saath. Phir rollout: patla darwaza, shadow mode, canary aur fallback. Phir tool chunaav, contract clauses, review queue, incident runbook aur gates, har ek ke maalik aur taareekh ke saath.

Rhea ne ise auditor ki tarah padha. Unhone ek line par gola banaya. "Model retire hone par kya hoga?" Anaya ne model-migration checklist dikhayi. Rhea ne sir hilaya aur ek aur par gola banaya.

## Auditor ki tarah padhna

Kisi senior ke dekhne se pehle Rhea ne plan par poori dopahar lagayi. Unhone use waise padha jaise koi auditor paanch saal baad padhega, bina kisi se poochhe.

Har daave ko file mein ek source chahiye tha. "Sateekta chhiyaanve pratishat" evaluation report ki taraf ishaara karta tha, uski taareekh aur golden dataset ke version ke saath. "Data India mein rehta hai" Imran ki hissa-dar-hissa hosting jaanch ki taraf. "Security cleared" auditor ke certificate ki taraf, auditor ke empanelment number ke saath.

Do lines ka koi source nahi tha. Ek kehti thi ki staff ka apnana "achha" hai. Rhea ne woh shabd kaata aur uski jagah har din nipte cases ki ginti likhi. Doosri kehti thi ki vendor model badlaav ki "soochna dega". Unhone use contract clause se badla: saath din ki soochna aur nayi evaluation report.

"Auditor 'achha' ko jaanch nahi sakta," unhone kaha. "Auditor ek number aur ek taareekh jaanch sakta hai."

## Woh sawaal jisse woh darti thin

Meeting das minute chali. Finance secretary ne woh sawaal poochha jisse Anaya darti thin. "Agar abhi itna kharcha hai, to shikayatein dugni hone par kitna hoga?"

Anaya ke paas number tha. Rules nau mein se aath shikayatein sambhalte the. Shikayatein dugni hone se ek chhota bill dugna hota, bada nahi. Unhone cost model ki line dikhayi, aur decision record ka dobara-dekhne wala niyam.

Secretary ne sign kiya. Baad mein Rhea ne bas ek baat kahi. "Aapne number se jawaab diya. Isiliye file aage badhi."

## Live

Guard July ke pehle Monday ko har shikayat ke liye live hua. Kuch naatakeey nahi hua, aur yahi maqsad tha. Mr. Pillai ne us mahine apni bees nayi shikayatein jodin, jaise uske baad har mahine. Score tika raha. Review queue lunch se pehle saaf hoti rahi. Vendor ki pehli model-badlaav soochna August mein aayi, saath din pehle aur nayi evaluation report ke saath. Imran ne naye model par golden dataset chalaya, Hinglish shikayaton par ek chhoti giravat paayi, aur switch se pehle prompt theek kiya. Team ke bahar kisi ko pata nahi chala. Rhea ne kaha, bahar se achhi delivery aisi hi dikhti hai: bilkul kuch nahi.

## Rhea ne kya sambhaala

Aakhri din Rhea ne Anaya ko ek folder diya. Uske andar har cheez ki copy thi: charter, RACI, spike card, kill-criterion log, rollout plan, contract clauses, review procedure, runbook, gate checklist aur delivery plan.

"Ise rakhiye," unhone kaha. "Agli baar koi poochhe ki kya aap sirf bana hi nahi, deliver bhi kar sakti hain, to unhe yeh folder dikhaiye."

Anaya ko samajh aaya ki folder course ka doosra aadha tha. Pehle aadhe ne unhe aisi cheez banana sikhaya jo chalti hai. Is aadhe ne unhe use istemaal karwana sikhaya, surakshit tareeke se, ek aisi sanstha ke andar jo galti afford nahi kar sakti thi.

## Saar

Sarkari delivery gates jodti hai, aur launch tabhi hota hai jab file aage badhti hai.

- Aisi file rakhiye jo aapke liye jawaab de: har faisla, kisne liya, aur juda hua saboot.
- Gates hain approval, GeM se khareed, India mein hosting aur data, GIGW 3.0 ke tahat accessibility, aur hosting se pehle security audit.
- Lambe samay wale gates pehle hafte mein book kijiye.
- Delivery plan charter, spikes, rollout, tools, khareed, operations aur gates ko jodta hai. Uske sabse kamzor hisse ka bachaav ek number se kijiye.

Aage, portal live hai aur Rhea ka contract khatam hota hai. Unke paas Anaya ke liye ek sawaal hai, aur is baar woh unke apne baare mein hai.
