# Kaam kaise karein, aur ship kaise karein

[Plan aur tracker tab](#plan) route ka har step dikhata hai. Steps khud playbook aur book mein hain. Wahan har idea aur hands-on kaam poora samjhaya gaya hai. Yeh tab uske aas-paas ki cheezein batata hai: chapter ka first pass kaise karein, ek baar ka setup, aur apna kaam publish kaise karein taaki doosre use dekh sakein.

## “Ship” ka matlab

Chitthi post karna sochiye. Jab tak woh dabbe mein nahi jaati, bheji nahi gayi. Koi cheez tab ship hoti hai jab ek ajnabi ek link khol kar use dekh sake. Usse kam sab draft hai. Jab koi hafta publish karne ko kahe, yeh checklist dekhiye:

1. **Public link.** Yeh GitHub repo (aapki files ka online folder), GitHub Pages page, Hugging Face Space ya published post ho sakta hai. Aapki machine ki file nahi ginti. Private repo bhi nahi ginta.
2. **Page jo nateeje se khulta hai.** Number pehle rakhiye, jaise “sorter ne 50 mein se 47 sahi kiye”. Phir bataiye ki yeh kaise kaam karta hai.
3. **Ek imaandaar failure.** Ek case dikhaiye jahan yeh ab bhi tootta hai. Isi se yeh demo nahi, jaancha hua product banta hai.
4. **Sirf public data.** Course ke banaye hue records istemaal kijiye. Client data kabhi nahi. Employer ya client ke NDA (raaz rakhne ka vaada) mein aane wali koi cheez kabhi nahi.
5. **Ship-log ki ek line.** Har Itwaar log mein ek line likhiye: tareekh, hafta, aur aapne kya poora kiya ([recipe](#ship-log)).

Samay kam pade to 80% par publish kijiye. Ek theek-thaak page jo log dekh sakein, us perfect page se behtar hai jise koi nahi dekh sakta.

## Chapter ka first pass {#first-pass}

**Weeks 1–24 and 26. Ship:** hafte ke steps tick hue. **Samay:** har step ke liye route jitna kehta hai.

Route ka har hafta kram se kuch steps hai. Pehle ek book chapter. Phir use practice karne wala playbook chapter. Kabhi ek chhota try. Phir Shukrawaar ka look back. Pehle kahani padhiye. Uska chapter usi din ya agle din kijiye, jab kahani taaza ho. Har tarah ka step aise kijiye.

1. **Book chapter.** Use book mein padhiye, English ya Hinglish mein. Ant tak pahunchne par yeh khud tick hota hai, site ke har page par aur aapke account mein. Agar chapter do din mein banta hai, to pehla aadha tab tick hota hai jab aap doosre tak pahunchte hain.
2. **Playbook chapter.** Padhiye aur saath-saath boxes ke jawaab dijiye. Browser mein chalne wale hands-on steps kijiye. Phir uske project task ka chhota version kijiye: uske notes box mein kuch lines, jo khud save hoti hain. Route ke minute mein yeh shaamil hai. Ant mein “Mark chapter complete” dabaiye. Isi se step tick hota hai.
3. **First pass.** Track A aur Track B mein lambe “Build it” hisse hain. Route par aap chapter padhte hain, boxes ke jawaab dete hain aur complete mark karte hain. Build ko baad ke liye chhod dijiye. Samay milne par wapas aaiye.
4. **Try.** Page ke bahar ka ek chhota kaam. Agar kuch lines likhni hon, to box route page par us step ke neeche hain. Phir wahan ya is tab par tick kijiye.
5. **Look back.** Route page par step ke neeche teen chhote box bhariye: kya samajh aaya, kya nahi, aur ek sawaal. Ve khud My answers, in the app mein save hote hain. Phir tick kijiye.

**Poora kab:** jab hafte ke har step par tick ho. Agar hafta lamba ho jaaye, agla hafta pehle khule step se shuru kijiye. Tareekhein guide hain, judge nahi.

## Ek baar ka setup {#setup}

**Week 5. Ship:** model juda hua aur test call chalti hui. **Samay:** lagbhag 15 minute, ek baar.

Setup ek hi jagah hai: [playbook ka setup page](../app/#/setup). Aap ek muft API key (model ka secret password) lete hain. Use ek baar paste karte hain. Phir test button dabate hain. Uske baad har chapter ka code usi page par chalta hai. Kuch install nahi karna. Yeh Chapter 0.5 ke theek baad aata hai, jahan aapne apne text par tokens aur cost dekhe. Isliye aap jaante hain ki key kis cheez ka paisa deti hai.

1. Ek baar mein ek section kijiye. Din ke das minute poore hon to kisi bhi section ke baad rukiye.
2. Koi step fail ho to page wajah batata hai. Exact error message apne notes mein copy kijiye, step ke naam ke saath.
3. Key setup page mein, aapke browser mein rehti hai. Use code cell ya chat mein kabhi paste mat kijiye.

**Poora kab:** jab setup page ka test cell `setup works` print kare.

## Project publish kijiye {#publish}

**Week 25. Ship:** ek public write-up, jiska link koi bhi khol sake. **Samay:** 2 ghante, sakht seema ke saath.

Publish karna poore kiye kaam ko aisi cheez banata hai jise doosre dekh sakein. Hafte 8, 12, 15 aur 21 mein aap chhota version publish karte hain ([small publish](#small-publish)). Hafte 25 mein poora capstone. Do ghante par rukiye.

1. Write-up repo ke README (ya `docs/report.md`) mein daaliye. Kram: **Nateeja** (ek mukhya number), **Samasya**, **Maine kya banaya** (ek diagram ya screenshot), **Maine kaise jaancha** (data, metrics, tareeka), **Kya fail hua** (do udaharan aur ginti), **Cost aur latency**, **Aage kya karunga**, **Dobara kaise chalayein**.
2. Ek release tag kijiye (`v1.0`). Isse aapka bataya version sthir ho jaata hai.
3. Agar project mein dikhne wali cheez ya demo hai, to muft publish kijiye. [GitHub Pages](https://docs.github.com/en/pages/quickstart) par static page, ya [Hugging Face Spaces](https://huggingface.co/docs/hub/spaces-overview) par app.
4. Ek chhota demo record kijiye ([demo-video](#demo-video)). Use README ke upar link kijiye.
5. LinkedIn par teen vaakya likhiye: nateeja number ke saath, ek cheez jisne aapko chaunkaya, aur link. English mein likhiye. Madad kare to ek Hinglish udaharan jodiye.
6. Itwaar ki ship-log line jodiye ([ship-log](#ship-log)).

**Poora kab:** jab aap kisi ajnabi ko ek link bhej sakein, aur woh 60 second mein nateeja samajh jaaye.

## Small publish: teen vaakya aur ek link {#small-publish}

**Weeks 8, 12, 15 and 21. Ship:** ek chhoti public post ya README. **Samay:** 20 se 30 minute.

Small publish launch nahi hai. Yeh ek nateeja uske number ke saath jaldi dikhata hai, taaki recruiter use aaj dekh sake. Koi `v1.0` tag nahi, koi video nahi.

1. Teen vaakya likhiye: nateeja number ke saath, ek cheez jisne chaunkaya, aur ek link. English mein likhiye. Madad kare to Hinglish udaharan jodiye.
2. Inhe repository ke README mein, LinkedIn post mein, ya dono mein daaliye.
3. Dekhiye ki har udaharan banaye hue data ka hai. Repository public karne se pehle uski history mein keys aur asli personal details dhoondhiye. Kuch mile to hataiye aur use rotate karne (radd karke nayi banane) mein madad maangiye.
4. Sirf hafte 12 mein: findings page ko notes box se README mein laaiye, aur repository public kijiye.
5. Itwaar ki ship-log line jodiye ([ship-log](#ship-log)).

**Poora kab:** jab koi ajnabi ek link khol kar 30 second mein number padh sake.

## Demo video: teen minute, bina editing {#demo-video}

**Week 25.** Koi bhi screen recorder istemaal kijiye (Loom, ya phone se screen record). Sirf screen chahiye, chehra nahi. Video teen minute ka rakhiye. Yeh saadi script chalaiye:

1. 0:00–0:20: samasya, ek vaakya mein, aur nateeje ka number.
2. 0:20–2:00: do inputs par live run. Ek chalta hai. Ek fail hota hai ya mana kiya jaata hai.
3. 2:00–2:40: eval table, ya CI gate (kharaab badlaav rokne wali automatic jaanch) laal aur hara hota hua.
4. 2:40–3:00: aage kya karenge. Ek hi take mein kijiye, chhoti atkan rehne dijiye.

Ise unlisted upload kijiye, aur README ke upar link kijiye.

## Portfolio site {#portfolio-site}

**Weeks 26 and 27. Ship:** Bharat Privacy Guard ka live page. **Samay:** hafte 27 mein lagbhag 2 ghante, hafte 26 ki 60-minute shuruaat ke baad.

Yeh aapke kaam ka mukhya darwaza hai. Ise saada, jaldi padhne layak aur numbers mein imaandaar rakhiye. Hafte 26 mein aap project ko wahan rakhte hain jahan log dekh sakein. Hafte 27 mein page poora karte hain aur us se case study link karte hain.

1. `<your-username>.github.io` naam ka repo banaiye, ya Pages wala koi bhi repo ([quickstart](https://docs.github.com/en/pages/quickstart)). Saada HTML ya Markdown kaafi hai.
2. Project ko ek page dijiye, is kram mein: samasya, tareeka, evals, nateeje ka number, failure ka udaharan, aage kya karenge, aur findings document aur demo video ke links.
3. Ek chhota home page jodiye: do vaakya mein aap kaun hain, project ek card ke roop mein mukhya number ke saath, aur aapse sampark kaise karein.
4. Ise phone par kholiye, aur jo screen se bahar jaaye use theek kijiye. Phir ek insaan se kahiye ki 30 second mein aapka sabse achha nateeja dhoondhe.

**Poora kab:** jab link private browser window mein khule aur project card par number dikhe.

## Mock interviews {#mock-interviews}

**Weeks 13, 23 and 28. Ship:** zor se bole gaye practice jawaab, look backs par likhi chhah career stories, aur samay baandhkar ek build. **Samay:** hafte 13 aur 23 mein 15 minute, hafte 28 mein lagbhag do ghante.

Aap zor se practice karte hain. Mann mein jawaab dena bolne se kahin aasaan hai. Hafte 13 aur 23 mein ek-ek sawaal hai. Hafte 28 tak zyaadatar stories likhi ja chuki hain, isliye woh hafta unhe bolne ka hai. Sawaal Curriculum tab ke unnees hain.

1. [Question bank](https://github.com/landedjobs/ai-pm-interview-prep) aur [Exponent ki product sense guide](https://www.tryexponent.com/blog/product-sense-interview) istemaal kijiye. Mushkil lagne wale sawaal chuniye. Claude ya Gemini se kahiye ki ek rubric (ank dene ki list: samasya ka framing, AI kyon, metrics, evals, failure, cost) ke saath aapka interview le aur ank de. Phir apna sabse kamzor jawaab dohraiye.
2. Zor se jawaab dijiye aur record kijiye. Har sawaal ka aakhri jawaab apne shabdon mein likhiye.
3. Yeh dhaancha rakhiye: user aur samasya, AI kyon ya kyon nahi, tareeka, failure mein vyavahaar, metrics (product, model, guardrail), evals, cost aur latency, risks, launch plan.
4. Career stories ko STAR (Situation, Task, Action, Result number ke saath) mein likhiye. Hafte 4, 8, 12, 16, 20 aur 24 ke look back par ek-ek. Inmein ho: ek roka gaya feature, senior stakeholder se asehmati, asaaf halaat mein ship karna, ek failure aur us se ubarna, aur data se badla gaya ek faisla.
5. “AI PM kyon, jab aapka background project management ka hai?” ka seedha jawaab taiyaar kijiye. Us se shuru kijiye jo aapne is route par ship kiya aur jaancha.
6. Hafte 23 mein 45 minute ka timed requirements document hai. Interview chal rahe hon to route ke baad ek mock take-home jodiye: 3 ghante ka product task, 2 page mein.
7. Hafte 28 mein 45 minute ka timed build hai. Muft prototyping tool mein Bharat Privacy Guard ki paste-and-clean screen banaiye aur kaam karte hue boliye. Bataiye ki kya ship nahi karenge, aur ek failure case test kijiye. Record kijiye.

**Poora kab:** jab aap kam se kam chaar jawaab zor se bol chuke hon, career stories likh chuke hon, aur timed build record kar chuke hon.

## Retro: {{weeks}} hafton ka review {#retro}

**Week 28. Ship:** ek page ka review aur agla learning loop. **Samay:** lagbhag 90 minute.

Yeh aakhri hafta hai. Peechhe dekhiye ki aapne kya kiya. Jo kaam aaya use aage le jaaiye. Aage kya hai, tay kijiye.

1. Ship log padhiye. Giniye ki kya ship hua, kya khiska aur kya kaata.
2. Jo metric badla ho, use portfolio site par update kijiye.
3. Likhiye ki kya kaam aaya, aur agle {{weeks}} hafton mein kya badlenge.
4. Route ke baad ka loop hafte ke 3 ghante par set kijiye: 60 minute release notes; mahine mein ek baar naye model par capstone test set dobara chalana aur fark likhna; aur har mahine Track A ya Track B ke ek “Build it” ka doosra pass.

**Poora kab:** jab review likha ho aur agle teen Itwaar tay hon.

## Ship log: har Itwaar ek line {#ship-log}

Log wahan rakhiye jahan aap roz likhte hain. Sabse aasaan jagah plan mein hafte ka Note field hai. Notepad, private note ya `SHIPLOG.md` file bhi chalti hai. Yeh aisa dikhta hai:

```
2026-10-25  W1  Start here, the preface and book chapters 1-2. First three lines.
2026-11-15  W4  Ten test messages: the chat assistant got 8/10. Missed the phone number written in words.
```

Das minute wale hafte ki bhi ek line hoti hai. Line na hona matlab zero hafta.
