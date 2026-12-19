---
title: Log Product Kaise Dhoondhte Hain Aur Kyun Tikte Hain
summary: Jis tool ko koi dhoondh hi na paaye, woh kisi ko bachata nahi. Paanch developers ko sirf ek README milta hai, aur ek stopwatch dikhata hai ki woh kahan chhod dete hain. Ek spelling checker dikhata hai ki value ka pehla pal kahan aana chahiye. Aap AARRR, activation, time-to-value, Fogg behaviour model, product-led growth, growth loop, network effect, virality aur dark pattern se milte hain.
course: b2
goals:
  - AARRR ke paanch stages ke naam batana, aur har ek ko ek aisa event dena jise gina ja sake
  - activation moment dhoondhna aur time-to-value naapna, phir value ko mehnat se pehle le aana
  - Fogg behaviour model ko prompt, ability aur motivation ko ulte order mein check karke use karna
  - virality aur network effect mein fark samajhna, customer tak ka raasta chunna, aur dark patterns se mana karna
terms:
  - AARRR | dukaan ki ek visit ke kadmon jaisa: log andar aate hain, kuch try karte hain, wapas aate hain, doston ko laate hain aur paisa dete hain. Yeh growth ke paanch stages hain, har ek ko ek event milta hai jise gina ja sake: acquisition, activation, retention, referral aur revenue | 
  - activation moment | achhi chai ki pehli chuski jaisa. Woh pehli baar jab user ko woh value milti hai jiska product ne waada kiya tha. Uske pehle ka sab kuch user ke liye cost hai | 
  - time-to-value | chai ke intezaar jaisa. Naye user ko activation moment tak pahunchne mein kitna time lagta hai, sign-up se ginkar | 
  - Fogg behaviour model | ghanti, khaali haath aur ichha jaisa. Insaan tab kaam karta hai jab motivation, ability aur prompt ek hi pal mein milte hain. Agar woh nahi ho raha, toh unhe ulte order mein check kijiye | 
  - product-led growth | dukaan ke free sample jaisa. Users khud sign up karte hain aur value paate hain, aur kuch baad mein paisa dete hain. Yeh tab fit hota hai jab value minutes mein dikhe aur price kam ho | PLG
  - growth loop | aisa pahiya jo khud ko khilata hai. Ek user ke actions agle user ko laate hain, isliye output wapas input ban jaata hai | growth loops
  - network effect | phone book jaisa jo zyada logon ke judne se zyada kaam ka ho jaata hai. Jaise-jaise zyada log product use karte hain, woh sabke liye behtar hota hai. Yeh users ka doosre users ko laana nahi hai | network effects
  - virality | muh-zubaani phailne wali khabar jaisa. Users ka doosre users ko laana | viral
  - dark pattern | aisi dukaan jaisa jisme exit chhupa diya gaya ho. Aisa design jo users ko apne hi khilaaf kaam karne par dhokhe se majboor kare, jaise pehle se tick kiya box, banaayi hui kami, ya chhupa hua cancel button | dark patterns
  - retention curve | match ke baad stadium ki batiyaan ek-ek karke bujhne jaisa: yeh dikhata hai ki kitni seats roshan rehti hain. Jo curve sapaat ho jaata hai uska matlab hai ki ek mool samooh ko product kaam ka laga | 
---

January ke teesre hafte mein paanch developers ek table ke ek taraf ek line mein baithe the. Har ek ke saamne laptop tha. Har kisi ke chehre par halka sa doshi bhaav tha. Jaise kisi experiment mein hissa lene wale ko hota hai, jise pata nahi ki kya naapa ja raha hai.

Anaya ne unhe kaagaz ka ek hi page diya tha. Woh README tha, developer kit ka pehla instructions wala page. Uske alawa unke paas kuch nahi tha. Na demo, na call, na madad. Table par ek stopwatch rakha tha.

Usne kaha tha, "Ise ek chhote chat program mein jodiye aur ek message saaf kijiye. Ho jaye toh mujhe bataiye. Main madad nahi karungi." Phir woh khidki ke paas peeche haath baandh kar khadi ho gayi. Haathon ko rokne ka yehi ek tareeka tha.

Kit live tha. Mr. Menon ki company ne ek trial sign kar liya tha. Ab asli baat yeh thi ki koi aur ise use kar sakta hai ya nahi. Yeh chapter batata hai ki stopwatch ne kya dikhaya. Yeh bhi batata hai ki isse Anaya ne kya seekha: log product ko kaise dhoondhte hain aur uske saath kaise tikte hain.

## Case: paanch developers aur ek stopwatch

Ek aisi dukaan sochiye jiska darwaza tapakta hai. Zyada log andar kheenchne se kuch nahi hota, agar sab wapas nikal jaate hain. Imran Qureshi ne use pehle hi bata diya tha ki use kya seekhne ko milega. Uska ek pasandida sentence tha: agar log tikte nahi, toh zyada sign-ups ka matlab bas yeh hai ki aap logon ko aur tezi se kho rahe hain.

## Ek funnel aur uski limits

Rasoi ki funnel sochiye. Upar se bahut kuch jaata hai, aur neeche se thoda sa nikalta hai. Growth ke paanch stages hain, ek chhote naam ke saath: *AARRR*. Ye letters acquisition, activation, retention, referral aur revenue ke liye hain. Har stage par pehla kaam ek aisa event chunna hai jise gina ja sake. Table mein har stage ke liye guard ka event hai.

Table: Paanch stages aur har ek ke liye guard ka event
| Stage | Sawaal | Guard ka event |
| --- | --- | --- |
| Acquisition | Kya woh aaye? | Ek developer demo page kholta hai aur ek message paste karta hai |
| Activation | Kya unhe value mili? | Kit unke apne project ke andar ek message saaf karta hai |
| Retention | Kya woh wapas aaye? | Chaar hafte baad bhi woh chal raha hai, aur messages saaf kar raha hai |
| Referral | Kya woh doosron ko laaye? | Doosri company ka ek colleague share kiye gaye link se demo page kholta hai |
| Revenue | Kya unhone paisa diya? | Woh trial se ek plan par jaate hain |

Anaya jaanti thi ki yeh tasveer cheezon ko saral banati hai. Yeh ek seedhi line jaisi dikhti hai. Asli log shared links se aate hain aur mahino baad wapas aate hain. Yeh team ko funnel ke upar se cheezein theek karne ke liye bhi lalchaati hai. Lekin jo stage aam taur par tay karta hai ki product chalta hai ya nahi, woh retention hai. Funnel use chauthe number par rakhta hai.

## Value ka pehla pal

Achhi chai ki pehli chuski sochiye. Us se pehle aapne bas intezaar kiya hota hai. Us subah Anaya ko sabse zyada us measure ki parwaah thi jo tay karta hai ki koi aage ke stages tak pahunchega ya nahi. Yeh hai *activation moment*. Yeh woh pehli baar hai jab user ko woh value milti hai jiska product waada karta hai.

Guard ke liye yeh woh pal tha jab developer ko apna message doosri taraf se nikalta dikha. Usmein Aadhaar number tha, aur number gayab tha. Us pal se pehle ka sab kuch user ke liye cost hai. Yeh woh mehnat hai jo kuch achha hone se pehle lag rahi hai. Is pal tak pahunchne mein kitna time lagta hai, ise *time-to-value* kehte hain. Ise us pal se ginte hain jab insaan shuru karta hai.

Stopwatch ne use times de diye. Usne unhe aate hi likh liya.

Table: Paanch developers kahan tak pahunche
| Step | Kitne developers ne khatam kiya | Median time |
| --- | --- | --- |
| README kholna | 5 mein se 5 | 1 minute |
| Account banana aur key lena | 5 mein se 4 | 7 minute |
| Kit install karna | 5 mein se 4 | 11 minute |
| Pehla message saaf karna | 5 mein se 3 | 24 minute |

Median woh beech ka time hai jo sabko order mein lagane par aata hai. Ek developer account par ruk gaya. Ek aur chauthe step par kho gaya. Teen value ke pal tak pahunche, median mein 24 minute baad. Jo developer pehli rukawat par chala gaya tha, usne ek chhota note chhoda tha. Anaya ne use unke jaane ke baad padha: "main bhi yahin se chala jaata." Imran ne uske kandhe ke upar se dekha. Usne kaha ki log mushkil hisse par nahi jaate. Woh usse pehle chale jaate hain.

Ilaaj use agle kuch dinon mein soojha. Agar value ka pehla pal account se pehle aa jaye toh? Demo page developer ko apna ek message paste karne de sakta tha aur use saaf hota dikha sakta tha. Koi sign-up nahi chahiye hota. Tab activation moment mushkil step se pehle aa jaata. Jab tak unse email maanga jaata, woh ise kaam karte dekh chuke hote.

## Raat ke khaane par ek teardown

Ghadi kholkar dekhne ko sochiye ki woh kaise chalti hai. Us hafte Anaya ne woh kiya jo woh teen mahine se taal rahi thi. Usne ek aisa product khola jisne yeh problem pehle hi solve kar li thi. Usne ek aisa chuna jo Farah har waqt use karti thi. Woh ek spelling aur writing assistant tha, jo aap jo bhi type kar rahe hon, usi ke andar baitha rehta tha.

Dono ne use stage-by-stage dekha, Farah ke sofa par, beech mein uska laptop rakhkar. Har stage par unhone note kiya ki kya hota tha, aur kya copy kiya ja sakta tha.

Table: Ek writing assistant ka teardown
| Stage | Kya hua |
| --- | --- |
| Acquisition | Logon ne uske suggestions un tools mein dekhe jo woh pehle se use karte the, aur ek free plan ne use phailaya |
| Activation | Uski apni likhai mein pehla underline kiya hua suggestion, kuch second ke andar |
| Retention | Woh wahin rehta tha jahan log pehle se likhte hain, isliye koi nayi aadat banani nahi padi |
| Revenue | Zyada advanced suggestions ek paid plan ke peeche the |

Farah ne poocha ki Anaya kya copy karegi. "Value ka pal," Anaya ne dheere se kaha. Woh user ke apne kaam mein hota hai. Woh kisi alag page par nahi hota, na setup ke baad.

Use dikha ki kit ki value developer ke apne chat program ke andar rehti hai. Demo page uska ek stand-in tha, aur achha stand-in tha. Lekin asli activation tab hota jab kit unke code mein ho. Maksad pehle aur doosre ke beech ka raasta chhota karna tha.

## Kya insaan ko kaam karwata hai

School ki ghanti sochiye. Bachchi class mein tab jaati hai jab woh jaana chahti hai, wahan chal kar pahunch sakti hai, aur ghanti sunti hai. Retention ke liye (log wapas aayen), Anaya ek model ki taraf mudi jo Dr. Meenakshi Rao ne behaviour ki study se bataya tha. Insaan koi kaam tab karta hai jab teen cheezein ek hi pal mein milti hain. Woh karna chahta hai. Woh kar sakta hai. Kuch use prompt karta hai. Yehi *Fogg behaviour model* hai.

Iska rule kaam ka hai. Jab koi behaviour nahi ho raha, toh in teeno ko ulte order mein check kijiye. Prompt ka na hona sabse sasta theek hota hai. Phir ability aati hai. Aakhir mein motivation, jo hilana sabse mushkil hai.

Ek compliance buyer ke liye (jo rules ka jawaab deta hai) prompt dekhna aasaan tha. Woh Monday ka ek email tha jisme ek line hoti: "Is hafte guard ne 87,000 messages mein 1,204 details hide kiye. Do ko review ke liye flag kiya gaya." Ise kholne mein koi mehnat nahi lagti. Yeh buyer ko yaad dilata ki unke paas yeh tool kyun hai. Ek developer ke liye prompt ab tak ka sabse achha README tha. Ability yeh thi ki karne ko kitna kam bacha tha.

Team ne har hafte ke naye users ka retention curve bhi dekha. Jo line girti hai aur phir chapti ho jaati hai, uska matlab kisi ko tikne wala use mil gaya hai. Jo line girkar zero ho jaati hai, uska matlab nahi mila.

Sab nahi ruke. Anaya ne jo customers chale gaye unhe dekha aur poochha ki unke aakhri tees din kaise the. Phir usne yahi unse poochha jo ruke. Dono ke fark ne use apne teen chetavni ke sanket diye: do hafte se use girna, setup karne wale insaan ka chale jaana, aur ek ticket ka bina jawaab ke padhe rehna.

Uske playbook ki chaar parten thi. Roki: ek jaldi pehli jeet aur laut kar aane ki wajah. Beech mein aaiye: jab chetavni dikhe, chhoot nahi, madad ke saath sampark. Bachaiye: cancel button par, ek sawaal aur sahi hal, jaise pause ya chhota plan. Waapas laaiye: jaane walon ko ek sandesh, jis din Sahaj ne woh bheja jo unhone maanga tha. Usne dekha ki zyaadatar kaam cancel button se pehle hota hai.

## Customer kaise aata hai

Dukaan tak customer ke pahunchne ke teen tareeke sochiye. Woh khud chalkar aati hai. Ek salesman uske ghar aata hai. Ya woh khud cheez aazmati hai, aur salesman baad mein deal pakki karne aata hai. Anaya ne woh teen raaste banaye jinse ek customer kisi product ke baare mein sunne se paisa dene tak jaata hai.

Table: Paying customer tak teen raaste
| Raasta | Kaise kaam karta hai | Kab fit hota hai |
| --- | --- | --- |
| Product-led growth | Log sign up karte hain aur khud value paate hain, aur kuch upgrade karte hain | Value minutes mein dikhe aur price kam ho |
| Sales-led | Ek insaan demos aur contract sambhalta hai | Deal bada ho ya security review chahiye |
| Beech ka | Pehle individuals product apnate hain, aur jab unki team badhti hai toh ek salesperson aata hai | Aisa product jo ek insaan try kar sake lekin ek team ko approve karna pade |

Guard beech mein baitha tha. Ek akela developer demo ko khud try kar sakta tha. Lekin poora chat system jodne ka matlab tha us security lead se guzarna jise Mr. Menon "the Wall" kehte the. Anaya ko dikha ki yehi woh pal tha jab ek insaan kaam aata.

## Ek badge, aur ek line jo woh paar nahi karegi

Dukaan ke darwaze par laga woh sticker sochiye jo kehta hai "We accept UPI". Doosre grahak use dekhkar us service ke baare mein jaan jaate hain. Aakhri baat ek loop ki thi. *Growth loop* ek aisa cycle hai jisme ek user ke actions agle user ko laate hain. Output wapas input ban jaata hai. Anaya ne chat window ke neeche ek chhote nishaan ke baare mein socha: "Protected by Bharat Privacy Guard", ek link ke saath. Customer ka customer ise dekhega. Ek aur developer is par click kar sakta hai.

Woh do terms ke baare mein saavdhaan thi. Jab users doosre users ko laate hain, toh woh *virality* hai. Jab product sabke liye behtar hota hai jaise-jaise zyada log use use karte hain, toh woh *network effect* hai. Bahut se products mein pehla hota hai aur doosra nahi. Use shak tha ki uska product bhi unmein se ek hai.

Positioning ne tay kiya ki kaun sa loop kaam kar sakta hai. Positioning matlab logon ke dimaag mein aapke product ki jagah. Badge samajh mein aata tha, kyunki guard un companies ke liye tha jo India mein customers se baat karti hain. Jo company saavdhaan dikhna chahti, woh us nishaan se khush hoti.

Phir usne margin mein ek rule likha, usi haath mein jisme "rarer is not fixed" likha tha.

::: watch Dark patterns nahi chalenge
*Dark pattern* aisi dukaan jaisa hai jisme exit chhupa diya gaya ho. Yeh aisa design hai jo user ko apne hi khilaaf kaam karne par dhokhe se majboor kare. Jaise pehle se tick kiya hua box, banaayi hui kami, ya cancel ka button jo koi dhoondh na paaye. Aise designs ek quarter ke liye ek number badha sakte hain.

Woh us bharose ko bhi tod dete hain jis par poora product tika hai. Anaya ne Imran se kaha ki customer badge ko bina poochhe band kar sake. Imran ne kaha ki isse thodi visibility jaayegi. "Haan," usne kaha. "Hum ek privacy tool hain. Hume woh nahi hona chahiye jo exit chhupaye."
:::

## Saar

Phir dukaan ko sochiye. Log andar aate hain, kuch try karte hain, wapas aate hain, doston ko laate hain aur paisa dete hain. Growth ke paanch ginne layak stages hain: acquisition, activation, retention, referral aur revenue. Jo stage aam taur par tay karta hai ki product chalta hai ya nahi, woh chauthe number par aata hai.

- Activation moment woh pehli baar hai jab user ko promised value milti hai. Ise jitna ho sake jaldi aana chahiye, kyunki uske pehle ka sab kuch user ke liye cost hai. Time-to-value us raaste ko naapta hai. Is pal ki sabse achhi jagah user ke apne kaam ke andar hai.
- Behaviour tab hota hai jab motivation, ability aur prompt milte hain. Jab woh nahi ho raha, toh unhe ulte order mein check kijiye.
- Customers khud aa sakte hain, salesperson ke zariye, ya dono se. Sahi raasta is par depend karta hai ki value kitni jaldi dikhti hai aur deal kitni badi hai.
- Growth loop users ko la sakta hai, lekin virality network effect nahi hai. Jo design logon ko dhokha deta hai, yaani dark pattern, woh ek number badha sakta hai. Woh us bharose ko tod deta hai jis par retention tikta hai.

Growth tab hi kaam ki hai jab aap use imaandari se gin sakein. Agla chapter isi ke baare mein hai.
