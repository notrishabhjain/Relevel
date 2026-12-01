---
title: The Department Wants It Too
summary: Rhea Kapoor comes back with a request. A state department wants the guard inside its grievance portal. Before anyone builds, she makes the team write down who owns what, test the riskiest idea in five days, and plan how to join an old system without breaking it. You meet the AI project lifecycle, data gates, the AI RACI, spikes, kill criteria, shadow mode and canary releases.
course: c1 c2 c3
goals:
  - say how an AI project differs from a normal software project, and set data gates
  - write an AI RACI with one accountable person for each AI job
  - check that two experts agree on labels, and agree a data contract with the data's owner
  - plan a spike with a time box, a threshold and a kill criterion
  - roll out into an old system through shadow mode and a canary, with a fallback
terms:
  - RACI | a wedding list that says who cooks, who pays, who is asked and who is told. For each job, one person is accountable, others do the work, some are consulted and some are informed | RACIs
  - inter-annotator agreement | two teachers marking the same answer sheet. How often two experts give the same label to the same case; low agreement means the rules are unclear | 
  - shadow mode | a trainee driver who watches before driving. A new part runs on real traffic, but nobody sees its answers; they are logged and compared with what really happened | 
---

## A phone call in March

Rhea Kapoor phoned on a Tuesday. A year ago she had asked Anaya for help with her CV. Now she was the delivery lead for a state department, and she wanted something.

"Our grievance portal takes a lakh complaints a month," she said. "People type their Aadhaar numbers, phone numbers and addresses into the free text. Staff read all of it. Some of it goes to outside tools. Can your guard sit in front of it?"

Anaya said yes before she had thought about it. Rhea laughed. "Good. Now we do it properly."

Anaya knew why Rhea had called her. A year of building the guard had taught her team how to make something work. It had not taught them how a government department buys, approves and runs a tool. Rhea had spent ten years on that side of the table. She had watched good software sit unused for months because nobody had planned the part after the demo. She did not intend to watch it again.

## Who owns what

Rhea's first meeting had no code in it. She drew a table on the whiteboard. Down the side were jobs. Across the top were people: Anaya, Imran, a data engineer from the department, a senior clerk who knew the complaints, the security team and Lakshmi.

"This is a RACI," she said. "For each job, one person is accountable. Only one."

The ordinary jobs filled quickly. Then she added four more. Who keeps the golden dataset fresh? Who signs off the evaluation? Who tests a model upgrade before it goes live? And who pulls the switch at two in the morning?

The room went quiet at the last one. Imran said, "Me, I suppose." Rhea wrote his name, then a backup. "Supposing is how it fails," she said.

She put the senior clerk down as accountable for signing off the evaluation. "The person who built it should not be the one who says it works," she said. Imran did not argue.

## The gate that said no

Next came the data. Rhea had three questions, and she called them gates. Were they allowed to use the complaints for this? Were there enough real examples? Was a golden dataset ready, labelled by someone who knew the work?

The first gate passed, with a letter from the department. The third would take a week. The second failed.

Many complaints came as scanned forms. Of the forty scans they were given, only three had a handwritten Aadhaar number. "Three is not a test," Lakshmi said. "Three is an anecdote."

## The clerk's key

The third gate took longer than a week. The senior clerk, Mr. Pillai, had read grievances for twenty years. Rhea asked him to label two hundred complaints by hand: every Aadhaar number, every phone number, every address.

He was slow at first. Then he started finding things the team had never thought of. A pension number that looked like a phone number. A village name that was also a person's name. A complaint that gave an Aadhaar number in words, not digits.

"These are the cases that will hurt us," Anaya said.

"These are the cases that come every day," Mr. Pillai said.

His two hundred labels became the golden dataset. Rhea wrote his name next to it in the RACI, as the person who would keep it fresh. Every month he would add twenty new real complaints, so the test never went stale. Imran asked what happened if Mr. Pillai went on leave. Rhea wrote a second name.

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

## The old system

The portal was ten years old. Rhea's rule was simple: one narrow door. Every call to the guard went through a single small service the team owned, with one switch to turn it off.

First, shadow mode. For two weeks the guard ran on real complaints, but nobody saw its output. They logged what it would have masked and compared it with what a person would have masked.

The shadow results were humbling. The guard masked well, but it also masked things it should not have. It covered a court case number in every complaint about a pending case, because the number looked like an ID. Staff would have lost the one detail they needed.

Mr. Pillai found it in the logs before anyone else did. They added a rule for court case numbers and ran shadow mode for one more week. Nobody outside the room ever saw the mistake, which was the whole point of shadow mode.

Then a canary. Five per cent of complaints went through the guard for real. Masking misses fell from four per cent to one. But complaints that forms were "stuck" rose from two a day to fifteen.

Imran found it in an afternoon. The old database slowed down every evening, and the guard waited for it. Rhea switched the canary group back to the old flow, the fallback, while he fixed the timeout. Then they ran the canary again, with the same numbers to pass.

"Every number," Rhea said. "Not just the one you hoped would move."

## Summary

An AI project is a loop, not a line. Data can stop it, its answers vary, and it keeps changing after launch.

- Data gates ask three things: allowed, enough and ready. A gate that never says no is not a gate.
- An AI RACI names one accountable person for the jobs only AI projects have, including the 2 a.m. switch.
- Before you label more, check that two experts agree, and write a data contract with the team that owns the data.
- A spike has a question, a time box, a threshold and a kill criterion, written before it starts.
- Join an old system through one narrow door. Roll out through shadow mode and a canary, with a fallback at every step.

Next, the guard needs the right tool for each job, a contract, people to review it, and a plan for the night something goes wrong.
