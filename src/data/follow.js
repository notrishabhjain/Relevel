/* Smaller and smaller questions (Jan 2027), one series for every chapter.

   A tutor follows an answer with a narrower question. Where a chapter already
   has a prediction with a narrower question under it, these go on from there.
   Every other chapter gets its series at the end (c.follow). The last lines
   give a scored question to the chapters that had none. */
(function(){
const FOLLOW = {
 "ch0": [
  ["Sahaj’s help assistant gives a wrong answer. Is the app at fault, or the model?","It can be either. The app chooses what the model sees and what people see. The model only writes the words."],
  ["The app sent the model an old price list. Whose job is it to fix that, and why can the model not do it?","The app’s. The model answers from what it is sent, and it cannot know that the list is old."]
 ],
 "a1": [
  ["You gave yourself 2 out of 3 for discovery. What would a stranger need to see to agree?","One thing they can open, such as notes from real interviews and the decision those notes changed."],
  ["You have the notes, but no decision changed. Is it still a 2?","No. It shows effort, not effect. Call it a 1, and write down which decision the next interviews must settle."]
 ],
 "a1g": [
  ["You saved an API key in a private repository. Who could still see it one day?","Anyone you add later, any tool you connect, and everyone if the repository is ever made public."],
  ["You delete the key in a new commit. Is it safe now?","No. The old commit still holds it. Cancel the key at the provider and make a new one."]
 ],
 "a2": [
  ["People love the guard in a demo, but their company will not pay for it. Which of the four risks is this?","Viability. People want it and can use it, but it does not work as a business yet."],
  ["Name one cheap test that would tell you more about this risk next week.","Ask two buyers for a paid pilot or a signed letter. A yes that costs nothing proves little."]
 ],
 "a3": [
  ["A user says, “I would use this every day.” Why is that weak evidence?","It is a guess about the future, and people are polite. What they did last week is stronger."],
  ["Turn it into one question about the past.","“When did this last happen, and what did you do?” Then ask to see the message or the sheet."]
 ],
 "a4s": [
  ["Your sheet has 30% typed inside six formulas. What goes wrong when the number changes?","You fix five of them and miss one. The total is now wrong, and nothing warns you."],
  ["Where should the 30% live, and how do the formulas use it?","In one cell with a label beside it. Every formula points to that cell’s address."]
 ],
 "a4": [
  ["Your estimate says ₹12 lakh a month. Which number in it would you check first?","The one that is most of a guess and moves the total most. That is often the share you can really reach."],
  ["You halve that number, and the idea still works. What have you learned?","The idea does not rest on your weakest guess. Say so in the memo, with both totals."]
 ],
 "a5": [
  ["Your strategy says, “We will make chat safer for everyone.” What is missing?","A choice. It names no first user and nothing you will refuse to do."],
  ["Add one “we will not” line that would upset someone. Why is that a good sign?","If nobody minds, you have not given anything up. For example: “No other companies until Sahaj’s own chat works.”"]
 ],
 "a6": [
  ["A roadmap item says “Build photo support in March”. What is wrong with it?","It is an output with a date. It does not say what should change for the user."],
  ["Write it again as an outcome, with a rule for stopping.","“Numbers in photos are caught 9 times in 10. Stop if two weeks of tests stay under 6 in 10.”"]
 ],
 "a7": [
  ["A story says, “The guard hides personal details.” Why can nobody test it?","It does not say which details, in which languages, or how often it may miss."],
  ["Write one criterion for Aadhaar numbers that a tester could check today.","“Of 50 test messages with an Aadhaar number, at least 48 are hidden, and no order number is hidden by mistake.”"]
 ],
 "a8": [
  ["A bank must decide which payments look like fraud. Is that predictive or generative AI, and why?","Predictive. The answer is a label or a score, not new text."],
  ["Now the bank wants to explain each block to the customer. What changes?","Writing the message is a generative job. The decision stays with the first model, and the second only puts it in words."]
 ],
 "ch05": [
  ["The same sentence costs more tokens in Hindi script than in English. Why might that be?","The model saw less Hindi when its pieces were made, so Hindi words are cut into more, smaller pieces."],
  ["Your users write in both. What do you measure before you quote a price?","Count the tokens in real messages of each kind. Do not use the English rule of thumb for all of them."]
 ],
 "chpy": [
  ["The code says city = \"Pune\", then city = \"Delhi\". What does city hold at the end?","Delhi. The second line replaces the first, and Python keeps only the last value."],
  ["When would you use a dictionary instead of one name for each value?","When the values belong together, such as a customer’s name, city and order. Each one is found by its label."]
 ],
 "ch1": [
  ["Your habit catches nine made-up answers in ten. What should the customer see in the tenth case, so that the harm is small?","The source beside the answer, and a quick way to reach a person. Then a wrong answer can be spotted and put right."]
 ],
 "ch15b": [
  ["The chat “remembers” a customer’s name from last week. Where was the name kept?","In a store that the app owns. The app found it and put it into today’s request."],
  ["The customer asks you to forget the name. What must you delete, and is the model involved?","Delete it from the store, the logs and the backups. The model never held it, so nothing changes there."]
 ],
 "ch2": [
  ["One of the ten taglines makes a claim that is not true. Would a lower temperature have stopped it?","Not for sure. It makes the same words more likely each time, not more true. A person still checks the claims."]
 ],
 "ch21": [
  ["You add a second example to repair the normal case. How do you know the prompt is better, and not only different?","Run both versions on the same small set and count. Two good answers by eye are not enough."]
 ],
 "ch22": [
  ["Only one of the three changes helped. What do you do with the other two?","Take them out. Every extra line costs tokens, and it can clash with a later change."]
 ],
 "ch23": [
  ["The summary reads well but leaves out a penalty clause. Who can catch that, and how?","Someone with a list of what must appear. Check the summary against the list, not for style."]
 ],
 "ch24": [
  ["Your sorter is 92% right, but it gets only half of the fraud messages. Why does the 92% hide that?","Fraud messages are few, so missing them hardly moves the total."],
  ["Which number would you show your boss next to the 92%?","The share of fraud messages that were caught, with what one missed case costs."]
 ],
 "ch25": [
  ["A weekly report leaves out the one leak that matters. How would you have tested for that?","Write the must-have facts for each test week first. Then count how many of them appear."],
  ["The report now has every fact, and one that never happened. Which check finds that?","Go the other way: trace each line of the report back to a source line. What has no source comes out."]
 ],
 "ch3": [
  ["You now keep the exception with its clause, and the chunks are longer. What have you paid for that?","More tokens in each request, and matches that are less sharp. Check the answer key to see if it was worth it."]
 ],
 "ch4": [
  ["The top result scores low, so you refuse. What should the customer see, and what should you record?","Show “I could not find this” with a way to reach a person. Record the question, because it may be a missing page."]
 ],
 "ch5": [
  ["“Refund allowed” and “refund not allowed” score high. What would you add so the customer gets the right one?","Something that reads the words: a reranker, or the model with both chunks in front of it. Then check that answer on a test case."]
 ],
 "ch6": [
  ["You find that two of the four answers were never in any chunk. Does a better search method help those two?","No. Nothing can find what was lost in the cutting. Fix the chunks first, then measure the search again."]
 ],
 "ch7": [
  ["The right chunk was found in nine of the ten failures. Does that make the pricier model a better bet?","Yes, more than before. The evidence is there and the writing step fails, so test both models on those nine."]
 ],
 "ch75": [
  ["You found four gaps. How do you choose the one to fix first?","Take the one that hurts your own users most often, not the one that is most fun to build."],
  ["How will you know that the gap is closed?","Write the failing questions down now. After the fix, run the same ones again and compare."]
 ],
 "ch8": [
  ["You switch to a schema, and every reply now has the right shape. What can still be wrong inside it?","The values. An amount can be made up and still sit neatly in a number box."]
 ],
 "ch85": [
  ["A form asks for the customer’s age, and the chat never gives it. What will the model do?","It will often write a likely age, because the box must be filled."],
  ["You allow “not stated”. What else would let you catch a made-up age?","Ask for the exact words that gave it. If the quote is not in the chat, throw the value away."]
 ],
 "ch9": [
  ["You cut the history that each step sends again. What might the agent now get wrong?","It may forget an early result and call the same tool twice. Keep a short record of what each step found."]
 ],
 "ch10": [
  ["Your test moves the key fact to the middle of the long prompt, and the answer goes wrong. What does that prove?","Fitting in the window is not the same as being used. Send fewer and better chunks, with the key one near an end."]
 ],
 "ch11": [
  ["The lookup gives the price, but the customer asks which of three plans is cheapest for them. Does reasoning earn its cost now?","Perhaps. There is a comparison to work out. Test with and without it on ten such questions before you pay for it."]
 ],
 "ch115": [
  ["The slow user is the one with the longest chat. Which fix fits only that case?","Shorten the old messages before you send them. Caching does not help with text that is new each time."]
 ],
 "ch12": [
  ["On fifty new questions the gain is half as big. Do you keep the reranker?","Compare the gain with its price: extra waiting time and cost on each question. Half the gain may still be worth it."]
 ],
 "ch13": [
  ["You took the send tool away. Name one way that private data could still get out.","A link or an image address in the answer can carry it. Allow only links to places you trust."]
 ],
 "ch14": [
  ["You fixed the judge’s rubric on those 20 answers. Why mark 20 new ones before you trust it?","You may have taught it those 20. Only answers it has not seen show whether the fix holds."]
 ],
 "ch145": [
  ["Two people read the same failure and write different notes. What do you do first?","Talk it through and agree what the groups mean. Counting comes after that."],
  ["Your biggest group is “other”. What does that tell you?","The groups are too rough. Read those again and split them, because you cannot fix “other”."]
 ],
 "ch15": [
  ["Your new estimate is honest, and the boss says it is too high. Which part do you try to cut first?","The biggest line. Often that is the people who review, or calls that go to a big model when a small one would do."]
 ],
 "ch16": [
  ["In that first week, 30 of 100 scans cannot be read. What goes into the plan?","A route for bad scans: ask for a new photo or send them to a person. Put its cost in the plan too."]
 ],
 "ch165": [
  ["The bot uses a stand-in for the name, such as CUSTOMER_1. Where do you keep the list that links the two?","On your own system, locked and with a date for deleting it. If the list is sent too, the hiding was for nothing."]
 ],
 "ch17": [
  ["The client agrees to follow the guidelines. What would show, three months later, that they really do?","A record with dates: who reviewed what, what they changed, and the test scores at the time."]
 ],
 "ch18": [
  ["The new model passes your tests, but its answers are longer. Is the move finished?","No. Longer answers change the cost, the wait and the screen. Check those three before you switch."]
 ],
 "ch185": [
  ["The vendor wins on accuracy today. What could make that the wrong choice in a year?","A price rise, a model change you cannot test, or no way to take your data out."],
  ["Which one line do you write today so that you notice in time?","A trigger with a number, such as “look again if the price rises 20% or the score drops 3 points”."]
 ],
 "ch19": [
  ["The better evidence arrives and fixes 8 of the 10 failures. Do you still fine-tune for the last two?","Look at them first. Two cases are too few to train on. A clearer rule or a person may be enough."]
 ],
 "ch20": [
  ["People now accept every “not sure” answer without reading it. What does that tell you about your screen?","The warning shows too often, or asks for nothing. Show it less, and make the person check one named thing."]
 ],
 "ch205": [
  ["Your pilot has no comparison group. Redone work falls by 20%. Why can you not claim the 20%?","Something else may have changed: fewer messages, new staff or a quiet month."],
  ["You cannot split the team in two. What is the next best comparison?","Start the two halves in different weeks, or compare with a similar team that does not have the tool yet."]
 ],
 "ch8f": [
  ["A call to the model returns status code 429. Is the model broken?","No. You sent too many requests too fast. Wait a little, then try again."],
  ["Your code tries again at once, forever. What harm does that do?","It adds to the crowd and to the bill. Wait longer after each try, and stop after a few."]
 ],
 "ch9t": [
  ["Your tiny model learned “chai is hot” from its six sentences. Ask it about coffee. What will it do?","It has never seen coffee, so it can only guess from the patterns it has."],
  ["You want it to know today’s coffee price. Why is more training the wrong tool?","The price changes, and training is slow and hard to undo. Put the price in the request instead."]
 ],
 "ch9m": [
  ["A model leads every public ranking. Why might it lose on your ten cases?","The rankings hold few Hinglish chats with ID numbers. Yours are full of them."],
  ["It wins 9 to 8 on ten cases. Are you ready to switch?","No. One case apart can be luck. Add more cases, and compare the price and the wait as well."]
 ],
 "ch9g": [
  ["Your own GPU is busy for two hours a day. Why can it cost more per token than an API?","You pay for all 24 hours, and only two of them make tokens."],
  ["Lakshmi still wants it, because messages must not leave Sahaj. What do you put in front of her?","Both costs, side by side, and the reason in words. Privacy can be worth the price, if somebody decides so openly."]
 ],
 "ch10c": [
  ["The request is too long by 1,000 tokens. What goes first: the rules, the evidence or the old chat?","The old chat. Shorten it, and keep the order numbers and promises in it."],
  ["After you shorten it, the assistant asks for the order number again. What went wrong?","The short version dropped a fact the task needed. Keep such facts in a fixed list, outside the summary."]
 ],
 "ch11r": [
  ["The gift-card page was deleted last month, and the assistant still quotes it. Which step failed?","The deletion never reached the index. Deleting a document must remove its chunks too, and a test should check it."]
 ],
 "ch12t": [
  ["A tool called update_record can change any field. What would make you refuse to sign it off?","It can do too much. One slip can change a bank number, and the name does not say so."],
  ["Rewrite it as one narrow tool, and name one check before it runs.","hide_number(message_id, which one). The code first checks that this agent may change that message."]
 ],
 "ch13a": [
  ["Your rule makes the agent plan again after a failed step. What stops it from planning forever?","A budget: so many steps and so many new plans. After that it stops and hands over to a person."]
 ],
 "ch13s": [
  ["The refusal is in the record, and the model asks for the same tool again. Who must stop it, the model or your code?","Your code. Count refusals, and end the run after two of the same kind."]
 ],
 "ch13u": [
  ["People approve forty cards a day and now press yes in one second. What do you change?","Ask less often. Let actions with an undo run, and keep the card for the few that cannot be undone."]
 ],
 "ch14p": [
  ["A new tool server speaks MCP perfectly. Does that make its delete tool safe to connect?","No. MCP carries the call. Whether the call should be allowed is still your decision."],
  ["You connect it anyway for reading. What do you switch off, and where?","Leave out every tool that changes things, on your side. Do not rely on the server to hold back."]
 ],
 "ch15mm": [
  ["A voice note says “nine eight double three”. Which step is most likely to spoil it?","Turning speech into text. “Double three” may become one 3, and every later step trusts it."],
  ["The word error rate is low, yet calls fail. Which number would you count instead?","How many ID numbers come through the whole pipeline with every digit right."]
 ],
 "ch16e": [
  ["You add that second number, and it drops while the first one rises. Do you release?","No. Hold the release and read the cases that got worse. A gate that lets this through is not a gate."]
 ],
 "ch17o": [
  ["Farah asks why message 812 was hidden wrongly. What must the trace hold for you to answer?","The input, the chunks, the prompt version, the model version and each step’s result."],
  ["The trace shows a new prompt version went live that morning. What do you do first?","Go back to the old version, then add message 812 to the test set. Study the new prompt after that."]
 ],
 "ch18s": [
  ["You let that one kind of deletion run without asking. How would you notice if it went wrong next month?","Log each one, keep an undo for some days, and look at a sample each week."]
 ],
 "ch19pm": [
  ["The spec says, “The guard is accurate.” Turn that into a line a test can fail.","“On the 200-message set, it catches at least 95% of ID numbers, with at most 2 false alarms in 100.”"],
  ["The guard is not sure about a message. What should the screen do?","Show the message, mark the part in doubt and ask one clear question. Do not show a bare score."]
 ],
 "ch20d": [
  ["The average day is fine, but the festival evening is ten times busier. Which number do you plan for?","The busiest minute of that evening, and a bit more. An average hides the moment that breaks you."],
  ["You cannot buy ten times the machines. What do you let go of first?","Something users can do without for an evening, such as long answers. Decide it before the festival, not during it."]
 ],
 "ch21cap": [
  ["In your defence, an engineer asks what you chose not to solve. Why is “nothing” a bad answer?","Every real system has limits. “Nothing” tells them that you have not looked."],
  ["Name one limit of the guard, and say what it would take to remove it.","For example: it reads Hindi and English only. Adding Tamil needs 50 marked messages and a speaker to check them."]
 ],
 "b1": [
  ["One heavy customer runs 50 times more checks than the rest, on a flat price. What happens to your margin?","That customer can cost you more than they pay, and the happy average hides it."],
  ["Change the price so that this customer is welcome.","Keep a base fee with a fair number of checks inside, and charge a small price for each one above it."]
 ],
 "b2": [
  ["A thousand people sign up, and forty come back the next week. Is your first problem finding people or keeping them?","Keeping them. More sign-ups would pour into a leaking bucket."],
  ["What did the forty do on day one that the rest did not? How would you find out?","Compare the first-day events of the two groups, then watch three people who left."]
 ],
 "b3": [
  ["People who use the search box stay longer. Does the search box make them stay?","You cannot tell. Keen users may search more and stay longer anyway."],
  ["How would you find out whether it does?","Show it to a random half of new users and compare how many stay. Fix the size and the end date first."]
 ],
 "b4": [
  ["A new tool does three of your eleven jobs. What do you check before you swap?","Where it keeps your data and secrets, and how you would get them out again."],
  ["The vendor changes its API one night. How would you notice before your users do?","A small test that runs each day against the real tool and tells you when the answer changes shape."]
 ],
 "b5": [
  ["Your agent passes the easy tasks. What proof do you want before you give it a wider fence?","Its record on hard tasks: how often it finished, what it broke, and who caught it."],
  ["Which part of the harness gives you that proof, and what if it is weak?","The verifier. If it is weak, every success it reports is a guess, so improve it first."]
 ],
 "b6": [
  ["A tester says, “I love it”, and has not opened it since Monday. Which do you believe?","What they did. Ask about Monday: what were they doing, and what did they use instead?"],
  ["Five testers hit the same small problem, and one lost real work. Which do you fix first?","Usually the lost work. Weigh how often, how bad and how dear the fix is, and harm counts heavily."]
 ],
 "b7": [
  ["Your resume says, “Worked on an AI privacy tool.” What is missing?","Your decision, and what changed because of it."],
  ["Write it again with one decision and one number.","“Chose rules over a model for ID numbers. Misses fell from 20 to 6 in 100.”"]
 ],
 "c1": [
  ["The plan gives two weeks for data and ten for building. Why might that be upside down?","Most AI projects wait on data: getting it, cleaning it and agreeing on the labels."],
  ["The data turns out to be poor in week two. Who may stop the project, and where is that written?","The person marked accountable in the RACI, at the data gate. Agree on it before the start."]
 ],
 "c2": [
  ["Your spike card has a question and two weeks, but no pass mark. What will happen on the last day?","People will argue over whether the result is good, and hope will win."],
  ["The spike fails. What do you tell the funder, so that it counts as progress?","What you now know, what it cost, and what you saved by not building it."]
 ],
 "c3": [
  ["In shadow mode the new part disagrees with the old one in 8 cases of 100. Is the new part wrong?","Not always. Read the eight. Sometimes the old system was the one that was wrong."],
  ["It now serves 5% of users, and complaints double in that group. What do you do in the first ten minutes?","Send that 5% back to the old path. Look for the reason after that."]
 ],
 "c4": [
  ["A rule finds 90% of phone numbers, for free. Do you still need a model?","Only for the 10% that the rule misses, and only if those matter enough to pay for."],
  ["An auditor asks why one message was hidden. Which tool makes that easiest to answer?","The rule. You can point to the line that matched. A model can only give a likely reason."]
 ],
 "c5": [
  ["A vendor answers your RFP with “industry-leading accuracy”. What do you write back?","“Please run these 50 cases of ours, and send every answer, right and wrong.”"],
  ["They score well and sign. Six months later the scores fall. Which clause did you need?","Notice before any model change, and a test on your cases after it, with a right to leave."]
 ],
 "c6": [
  ["Reviewers agree with the tool in 99 cases of 100. Is that good news?","Maybe not. They may have stopped reading. Slip in a few cases you know are wrong, and see."],
  ["They miss half of the planted cases. What do you change first: the people or the queue?","The queue. Fewer cases and the doubtful part marked will do more than a warning."]
 ],
 "c7": [
  ["The guard is ready, and the security audit takes six weeks to book. What went wrong in the plan?","The audit was treated as a last step. Long waits are booked when the building starts."],
  ["Two years later someone asks who approved the go-live. What should they find?","One dated record: the name, the version, and the test results that the person saw."]
 ],
 "c8": [
  ["Your delivery plan rests on “officers will use it”. How do you test that before launch?","Let five officers use it on real cases for a week, and count how many they finish with it."],
  ["Two of the five go back to the old way. What goes into the plan now?","Their reason, one change that answers it, and a second small trial before the launch."]
 ]
};
const SCORED = {"a1g":["I722"],"a4s":["I715"],"ch23":["I729"],"ch165":["I710"],"ch9t":["I730"],"ch13s":["I731"],"ch13u":["I732"],"c4":["I725"],"c8":["I728"]};
const walk=(list,f)=>(list||[]).some(b=>Array.isArray(b)&&(f(b)||(b[0]==='do'&&walk(b[2],f))));
Object.keys(window).filter(k=>/^PART\w+$/.test(k)&&Array.isArray(window[k])).forEach(k=>window[k].forEach(c=>{
  if(!c||!c.id||!c.story) return;
  const more=FOLLOW[c.id];
  if(more){
    let last=null; walk(c.story,b=>{ if(b[0]==='pred'&&b[1]&&(b[1].ladder||[]).length) last=b[1]; return false; });
    if(last) last.ladder=last.ladder.concat(more); else c.follow=more;
  }
  const end=c.story.findIndex(b=>Array.isArray(b)&&b[0]==='h'&&b[1]==='Summary');
  (SCORED[c.id]||[]).forEach(id=>c.story.splice(end<0?c.story.length:end,0,['q',id]));
}));
})();
