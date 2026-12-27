---
title: The Department Wants It Too
summary: Rhea Kapoor runs a delivery project for a state department, and she wants the guard inside its grievance portal. The guard is not finished. So she makes the team plan first: who owns what, whether the data is ready, and whether the riskiest idea works at all. You meet the AI project lifecycle, data gates, the AI RACI, spikes and kill criteria.
course: c1 c2
goals:
  - say how an AI project differs from a normal software project, and set data gates
  - write an AI RACI with one accountable person for each AI job
  - check that two experts agree on labels, and agree a data contract with the data's owner
  - plan a spike with a time box, a threshold and a kill criterion
terms:
  - RACI | a wedding list that says who cooks, who pays, who is asked and who is told. For each job, one person is accountable, others do the work, some are consulted and some are informed | RACIs
  - inter-annotator agreement | two teachers marking the same answer sheet. How often two experts give the same label to the same case; low agreement means the rules are unclear | 
  - data contract | the quiet promise between two parts of a system about the data passed along, like "the form will always have a name box"; for example, a field will be there and a list will not be empty | 
  - data gate | a toll gate on a road: no yes, no passing. A question about the data that must be answered before the project may go on: is it allowed, is there enough, is it ready? | data gates, gates, gate
---

## A phone call in August

While the team was rewriting the guard's requirements, a call came on a Tuesday in the second week of August. It was Rhea Kapoor. Anaya had met her once, at a meetup in the spring. Rhea had asked the speaker the one question nobody else dared to ask. She was the delivery lead for a state department, and she wanted something.

"Our grievance portal takes a lakh complaints a month," she said. "People type their Aadhaar numbers, phone numbers and addresses into the free text. Staff read all of it. Some of it goes to outside tools. Can your guard sit in front of it?"

Anaya said yes before she had thought about it. Then she was honest. The guard was a prototype. It had an answer key and a draft of its rules, and it had never met a real customer.

Rhea laughed. "Good. Then we are not too late to do it properly."

Five months of building had taught Anaya's team how to make something work. It had not taught them how a project like this is planned, approved and stopped. Rhea had spent six years on that side of the table. She had watched good software sit unused for months because nobody had planned the part after the demo. She did not intend to watch it again. Sahaj would launch first, on its own chat. The department would follow in the spring. But the planning, she said, starts now, and it is the same planning for both.

## Who owns what

Rhea's first meeting had no code in it. She drew a table on the whiteboard. Down the side were jobs. Across the top were people: Anaya, Imran, a data engineer from the department, a senior clerk who knew the complaints, the security team and Lakshmi.

"This is a RACI," she said. "For each job, one person is accountable. Only one."

The ordinary jobs filled quickly. Then she added four more. Who keeps the answer key fresh? Who signs off the evaluation? Who tests a model upgrade before it goes live? And who pulls the switch at two in the morning?

The room went quiet at the last one. Imran said, "Me, I suppose." Rhea wrote his name, then a backup. "Supposing is how it fails," she said.

She put the senior clerk down as accountable for signing off the evaluation. "The person who built it should not be the one who says it works," she said. Imran did not argue.

## The gate that said no

Next came the data. Rhea had three questions, and she called them gates. Were they allowed to use the complaints for this? Were there enough real examples? Was an answer key ready, labelled by someone who knew the work?

The first gate passed, with a letter from the department. The third would take a week. The second failed.

Many complaints came as scanned forms. Of the forty scans they were given, only three had a handwritten Aadhaar number. "Three is not a test," Lakshmi said. "Three is an anecdote."

## The clerk's key

The third gate took longer than a week. The senior clerk, Mr. Pillai, had read grievances for twenty years. Rhea asked him to label two hundred complaints by hand: every Aadhaar number, every phone number, every address.

He was slow at first. Then he started finding things the team had never thought of. A pension number that looked like a phone number. A village name that was also a person's name. A complaint that gave an Aadhaar number in words, not digits.

"These are the cases that will hurt us," Anaya said.

"These are the cases that come every day," Mr. Pillai said.

His two hundred labels became the answer key. Rhea wrote his name next to it in the RACI, as the person who would keep it fresh. Every month he would add twenty new real complaints, so the test never went stale. Imran asked what happened if Mr. Pillai went on leave. Rhea wrote a second name.

## A second pair of eyes

Rhea was not finished with the data. She asked a second clerk, Mrs. Das, to label fifty of the same complaints, without seeing Mr. Pillai's answers.

They agreed on forty-one. Most of the nine they disagreed on were pension numbers. Mr. Pillai masked them. Mrs. Das left them, because the rule sheet never mentioned them.

"If two people who know the work cannot agree, the model will not either," Lakshmi said. "This check has a name: inter-annotator agreement. Low agreement means the rules are unclear. It does not mean the people are careless."

They added one line to the rule sheet about pension numbers. On the next fifty complaints, the two clerks agreed on forty-eight.

Then Rhea went to the portal team. "When you change a field on the form, who tells us?" Nobody had an answer. So they wrote a data contract: one page with the fields, their format, how often they changed, and who must warn whom a week before any change. The portal team's lead signed it.

"And when the department sends a new circular?" Mr. Pillai asked. Rhea added a line for that too. He would flag each new circular, and Imran would update the documents the guard checked within two days.

## Five days, and a number written first

Nobody knew if the model could read handwriting well enough. So Rhea did not ask for an estimate. She asked for a spike.

Anaya wrote the card. The question: could the guard find handwritten Aadhaar numbers in their scans? The time box: five working days. Yes meant at least ninety per cent found, on fifty labelled scans. Stop meant below seventy. In between, they would ship typed forms first and put handwriting on the later list.

The department sent fifty more scans. The clerk labelled them. On the fifth day the score was eighty-two per cent.

"One more week and we will hit ninety," Imran said.

Anaya pointed at the card. The grey-zone rule was already written. Typed forms would go first. Handwriting went into the kill-criterion log, with the date and the score. Imran grumbled, then agreed. A week later he admitted the extra week would have become a month.

## Summary

An AI project is a loop, not a line. Data can stop it, its answers vary, and it keeps changing after launch.

- Data gates ask three things: allowed, enough and ready. A gate that never says no is not a gate.
- An AI RACI names one accountable person for the jobs only AI projects have, including the 2 a.m. switch.
- Before you label more, check that two experts agree, and write a data contract with the team that owns the data.
- A spike has a question, a time box, a threshold and a kill criterion, written before it starts.

Next, a vendor sends two people to Sahaj. Anaya has to decide whether to build the next piece or buy it.
