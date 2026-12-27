---
title: The Night It Leaked
summary: The guard joins the department's old portal in small, safe steps. Then the department wants it cheaper, then a contract, then people to check its work. Anaya learns when twenty lines of rules beat a model, how to buy AI on evidence, and how to run a review queue. Then, one night, numbers leak onto a public page, and the runbook Rhea made them write decides what happens next. You meet shadow mode, canary releases, tool choice, RFPs, SLAs, review queues and timed incident runbooks.
course: c3 c4 c5 c6
goals:
  - roll out into an old system through shadow mode and a canary, with a fallback
  - choose between rules, classical ML and a language model for one job, with a number
  - write RFP questions and SLA clauses that buy quality, not a demo
  - design a review queue with a sample of sure cases and a check on the checkers
  - run an incident against India’s reporting clocks
terms:
  - shadow mode | a trainee driver who watches before driving. A new part runs on real traffic, but nobody sees its answers; they are logged and compared with what really happened | 
  - review queue | a tray of files waiting for a senior’s signature. It holds the cases a model is unsure about until a trained person checks them, with a time target and a sample of sure cases checked too | review queues
---

## The old system

The guard had been running in Sahaj's chat since the winter. In April, as promised, it was the department's turn. The spec and the RACI from August came out of the drawer.

The department's portal was ten years old. Rhea's rule was simple: one narrow door. Every call to the guard went through a single small service the team owned, with one switch to turn it off.

First, shadow mode. For two weeks the guard ran on real complaints, but nobody saw its output. They logged what it would have masked and compared it with what a person would have masked.

The shadow results were humbling. The guard masked well, but it also masked things it should not have. It covered a court case number in every complaint about a pending case, because the number looked like an ID. Staff would have lost the one detail they needed.

Mr. Pillai found it in the logs before anyone else did. They added a rule for court case numbers and ran shadow mode for one more week. Nobody outside the room ever saw the mistake, which was the whole point of shadow mode.

Then a canary. Five per cent of complaints went through the guard for real. Masking misses fell from four per cent to one. But complaints that forms were "stuck" rose from two a day to fifteen.

Imran found it in an afternoon. The old database slowed down every evening, and the guard waited for it. Rhea switched the canary group back to the old flow, the fallback, while he fixed the timeout. Then they ran the canary again, with the same numbers to pass.

"Every number," Rhea said. "Not just the one you hoped would move."

## Twenty lines of rules

The department's finance officer had a question for Anaya. "Why does every complaint go to a model? Each call costs money."

Anaya did not have a good answer. That evening she and Imran sorted the guard's jobs into three piles.

Aadhaar numbers have a fixed shape: twelve digits, with a check digit at the end. A rule could test that exactly, for free, and explain every answer. Phone numbers and PIN codes were the same. Only one job was truly messy: sentences like "my husband's number ends in 4321". That needed a model.

They rebuilt the guard with the rules first. The model now saw one complaint in nine. The monthly bill fell by most of its size, and the scores did not move.

Rhea added one more line to the decision record. "Revisit if the rules miss more than two per cent." She liked records that could be checked.

## Buying it properly

The department could not just pay Anaya's team. It had to buy through GeM, the government's own marketplace, and it had to compare vendors.

Rhea wrote the questions with Anaya. The first was not "how accurate are you?" It was: here are fifty complaints we labelled; send us your answers. The second asked which ones each vendor got wrong, and why. The others asked where the data was kept, whether it was used for training, and how much notice they gave before changing the model.

One vendor gave a beautiful demo and refused to run the fifty cases. Rhea crossed it out. "We are not buying a demo," she said.

Before any bid arrived, Rhea wrote down how the bids would be scored. Half the marks went to the score on the fifty labelled complaints. A fifth went to the contract terms. The rest went to price. "If we write the weights after we see the bids," she said, "we will find a reason to pick the one we already like." Anaya checked that the service was listed on GeM. It was, under a category she had not known existed.

The contract had five clauses that mattered. Accuracy of at least ninety-five per cent on the agreed test set, measured every month. A p95 speed under two seconds. Data kept in India and never used for training. Sixty days' notice before a model change, with a new evaluation report. And a way out, with their data and labels returned.

## People in the loop

The guard was sure about most complaints. The rest went to a review queue. Four clerks checked them.

Rhea added two things the team had not thought of. A small random sample of the sure cases went into the queue too. "Otherwise you never learn whether sure means sure," she said. And a second clerk re-checked a few of every reviewer's cases.

After a month, one reviewer had approved every single case the guard sent. Rhea did not blame her. She sat with her for an afternoon. The clerk said she had not known she was allowed to disagree with the machine. They rewrote the training that week.

## Getting the clerks to use it

The tool worked, but in the first month half the clerks ignored the review queue. They kept reading complaints the old way, in full, and masked by hand.

Rhea did not send a circular. She sat in the grievance office for two mornings and watched. The queue showed each case without the sentence around it, so the clerks could not judge it. They went back to the full complaint because that was the only way to be sure.

Imran changed the screen so each case showed the whole sentence. Rhea asked the two fastest clerks to train the others, on real cases from that week. She stopped counting logins and started counting cases cleared from the queue. By the end of the month, the queue was being cleared every day before lunch.

Rhea did not stop at cases cleared. She added three numbers to the weekly report, next to accuracy. How often clerks changed the guard's answer. How many cases they sent up to a senior. And how many weeks it took a new clerk to use the queue on most complaints.

In the fourth week, the first number dropped almost to zero. Imran was pleased. Rhea was not. She pulled twenty cases the clerks had approved that week and checked them against the right answer. Three were wrong, and nobody had changed them.

"Nobody overrides a tool they have stopped reading," she said. The fastest clerks ran a short session on those three cases. After that, the queue also showed a few cases the guard was sure about, so the clerks kept checking.

Then Mr. Pillai mentioned that some staff still pasted long complaints into a free chat app on their phones, to get a summary. Rhea did not scold anyone. She asked the department to approve one summary tool inside its own cloud, and to say plainly that public chat apps were not for office files.

## The night it leaked

At eleven at night, in the last week of May, a reviewer noticed something on a public status page. Since six that evening, a few complaints had been showing with their Aadhaar numbers unmasked. A small change to the page had bypassed the guard.

Anaya's manager said, "Let's look at it in the morning."

Anaya opened the runbook instead. It had times in it. Within thirty minutes, Imran had switched off the change, put the old page back and saved the logs. Lakshmi was on the phone by midnight. Personal data had leaked. The breach duties under the DPDP Act had come into force two weeks before, on 13 May 2027, so that clock had started: the affected people and the Board had to be told without delay, with a full report within seventy-two hours. The security lead checked whether it was an incident CERT-In listed. It was, so the six hours ran from when the reviewer noticed.

By five in the morning, the report had gone to CERT-In. By noon, every affected citizen had a plain letter saying what had happened and whom to call.

Two weeks later they held the review. Nobody was blamed. The cause was a page that skipped the narrow door. The fix was a test that failed if any page did. Rhea added it to the regression suite.

## Why it went well

Later, Lakshmi asked Anaya why the night had gone so smoothly. Anaya thought about it. Nobody had needed to decide anything new at eleven o'clock. Every decision had been made weeks earlier, in daylight, by people who were not frightened.

Who switches off the AI part? Imran, with a named backup. Who decides whether CERT-In must be told? The security lead. Who writes to the citizens? Lakshmi. What goes in the letter? A template she had already drafted. The runbook did not make anyone brave. It made bravery unnecessary.

The test that came out of the review still runs on every change. It has never failed since. Rhea says that is the best kind of test: the one that guards the door you already know about.

## Summary

Join an old system in small steps. Use rules for what is certain and a model only for what is not. Buy on evidence. Run people in the loop with care. And write the incident runbook before the night you need it.

- Go in through one narrow door. Run in shadow mode, then as a canary, with a fallback at every step.
- Rules are free, fast and explainable for fixed shapes such as Aadhaar numbers. A model earns its cost on messy language.
- RFP questions should make vendors run your test set. An AI SLA needs accuracy, latency, data handling, model-change notice and exit.
- A review queue needs a sample of sure cases and a check on the checkers.
- Count adoption in numbers: how often staff change the answer, how many cases go up, and how long it takes to trust the tool. A number near zero can mean nobody checks.
- An incident runbook runs on a clock: contain in minutes, CERT-In within 6 hours where it applies, and, from 13 May 2027, DPDP notices without delay.

Next, the guard is ready, but the file is not. Rhea shows the team what it takes to go live inside government.
