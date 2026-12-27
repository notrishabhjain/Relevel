---
title: The File That Moves
summary: The guard works, but the launch moves only when the file moves. Rhea walks the team through the gates of government delivery: approvals, GeM, hosting in India, accessibility and a security audit before hosting. Then Anaya writes one delivery plan and defends it to the finance secretary. You meet government go-live gates and the delivery plan.
course: c7 c8
goals:
  - name the gates an AI service passes before going live in government, and who owns each
  - book the long-lead gates early, and keep an audit trail an auditor can follow
  - split the work with a system integrator so a fault can be traced, not argued about
  - join the delivery work into one plan, and defend its weakest point
terms:
  - GIGW | the building code for government websites. The Guidelines for Indian Government Websites set rules for quality, accessibility and security, including an audit before hosting | GIGW 3.0
---

## The file

Rhea had a habit Anaya found strange at first. Every decision, however small, went into the file: what was decided, by whom, and on what evidence. The evaluation report was attached to the approval to use the guard. The canary results were attached to the approval to go wider.

"In five years someone will audit this," Rhea said. "They will not be able to ask us. The file has to answer for us."

## Five gates

On a single page, Rhea listed the gates the guard had to pass before it went live for everyone.

The approval and its audit trail came first. Then buying, which went through GeM. Then hosting: the department's data had to stay in India, on a cloud that MeitY had empanelled after an STQC audit. Imran checked every part, and found that one logging tool sent copies abroad. They replaced it.

Then accessibility. Government websites follow GIGW 3.0, which aims for WCAG 2.1 Level AA. The guard changed what citizens saw, so the masked text had to work with a screen reader. It did not, at first. A blind tester in the department found it in ten minutes.

Last came the security audit. Under GIGW, nothing goes into production hosting without a clearance certificate from NIC, STQC, an STQC-empanelled lab or a CERT-In-empanelled auditor.

"When did you book the auditor?" Anaya asked.

"Week one," Rhea said. "In my last job, a project passed every test in March and waited until June for its audit. I do not make that mistake twice."

## The screen reader

The accessibility test deserves its own story. The tester, Mrs. Fernandes, used a screen reader every day. She opened a masked complaint, and the reader said "x x x x x x x x x x x x" twelve times.

Nobody on the team had thought of how a masked number sounds. Anaya had only ever seen it. Imran changed the mask so the reader said "Aadhaar number hidden" instead. Mrs. Fernandes tried it again and nodded. Then she found two more problems: a button with no label, and a colour that failed the contrast rule.

"This is why GIGW is on the list," Rhea said. "Not because an auditor asks. Because she is a citizen too."

## The hosting check

Imran had assumed everything ran in India. Rhea asked him to prove it, part by part. The portal did. The guard did. The model ran on a cloud the department already used, empanelled by MeitY after an STQC audit.

Then he checked the small things. A logging service sent error reports to a server abroad, and an error report could hold a complaint. He switched it to a service inside the empanelled cloud. It took an afternoon. Finding it in an audit would have taken a month.

## Whose fault it is

The portal itself was run by a system integrator, an outside firm the department had hired years before. In the second week of testing, the guard missed a phone number on one form. The firm said the department's old data was dirty. The department said the model had drifted.

Imran opened the traces. They were written in a common format that both sides could read. The form had a new field, added by the firm the week before, and the guard had never seen it. Nobody had used the data contract.

Rhea called both sides into one room and added three rows to the RACI. The firm owned the pipeline, the speed, the uptime and the traces. The department owned the golden dataset, the sign-off on the evaluation and the source data. Both signed the line about the switch at two in the morning, and about how a wrong answer would be traced to the data or to the model.

"Write it now," she said, "while nobody is angry."

## One plan

The finance secretary wanted one document. Anaya wrote the delivery plan over two weekends.

It began with the charter and the RACI: the goal score, the three data gates and one accountable person for each AI job. Then came the spikes, with the handwriting result and its kill-criterion entry. Then the rollout: the narrow door, shadow mode, the canary and the fallback. Then the tool choices, the contract clauses, the review queue, the incident runbook and the gates, each with an owner and a date.

Rhea read it like an auditor. She circled one line. "What happens when the model is retired?" Anaya pointed to the model-migration checklist. Rhea nodded and circled another.

## Reading it like an auditor

Rhea spent a whole afternoon on the plan before anyone senior saw it. She read it the way an auditor would, five years from now, with no one to ask.

Every claim needed a source in the file. "Accuracy ninety-six per cent" pointed to the evaluation report, with its date and the golden dataset version. "Data stays in India" pointed to Imran's part-by-part hosting check. "Security cleared" pointed to the auditor's certificate, with the auditor's empanelment number.

Two lines had no source. One said staff adoption was "good". Rhea crossed out the word and wrote the number of cases cleared each day instead. The other said the vendor would "inform us" of model changes. She replaced it with the contract clause: sixty days' notice and a new evaluation report.

"An auditor cannot check 'good'," she said. "An auditor can check a number and a date."

## The question she feared

The meeting took ten minutes. The finance secretary asked the question Anaya had been afraid of. "If it costs this much now, what does it cost when complaints double?"

Anaya had the number. Rules handled eight complaints in nine. Doubling the complaints doubled a small bill, not a large one. She showed the line from the cost model, and the revisit rule in the decision record.

The secretary signed. Afterwards Rhea said only one thing. "You answered with a number. That is why it moved."

## Live

The guard went live for every complaint on the first Monday of July. Nothing dramatic happened, which was the point. Mr. Pillai added his twenty new complaints that month, as he did every month after. The score held. The review queue was cleared before lunch. The first model-change notice from the vendor arrived in August, with sixty days to spare and a new evaluation report attached. Imran ran the golden dataset against the new model, found one small drop on Hinglish complaints, and fixed the prompt before the switch. Nobody outside the team noticed. That, Rhea said, is what good delivery looks like from the outside: nothing at all.

## What Rhea kept

On the last day, Rhea gave Anaya a folder. Inside was a copy of everything: the charter, the RACI, the spike card, the kill-criterion log, the rollout plan, the contract clauses, the review procedure, the runbook, the gate checklist and the delivery plan.

"Keep this," she said. "Next time someone asks if you can deliver, not just build, show them this folder."

Anaya realised the folder was the second half of the course. The first half had taught her to build something that works. This half had taught her to get it used, safely, inside an organisation that could not afford to get it wrong.

## Summary

Government delivery adds gates, and a launch moves only when the file moves.

- Keep a file that answers for you: every decision, who made it, and the evidence attached.
- The gates are approval, buying through GeM, hosting and data in India, accessibility under GIGW 3.0, and a security audit before hosting.
- Book the long-lead gates in week one.
- A delivery plan joins the charter, spikes, rollout, tools, buying, operations and gates. Defend its weakest point with a number.

Next, the portal is live and Rhea's contract ends. She has a question for Anaya, and this time it is about herself.
