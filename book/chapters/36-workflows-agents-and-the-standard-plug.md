---
title: Workflows, Agents and the Standard Plug
summary: A bank teller can look up a balance but cannot send money on a customer's word. Three questions about a support console are settled by crossing things out. How much should a model decide? How do you stop it? What does a standard plug promise, and what does it not? The chapter teaches tool contracts, idempotency, fixed workflows, bounded agents and MCP.
course: ch12t ch13a ch13s ch13u ch14p
goals:
  - write a tool contract, and see why the server decides permissions, not the model
  - explain idempotency, and why a retry is safe only when the action is
  - use the crossing-out test to pick a fixed workflow over an agent, and put limits on an agent when you really need one
  - say what MCP promises and what it does not
  - write an agent loop from scratch, with a tool registry, a step budget, memory and a check before the answer
  - show an agent's work as a step view, and decide which actions may offer undo and which must wait for a person
terms:
  - tool contract | like the rules printed on a machine: a precise written agreement for one function a model may call, with its name, what it does and does not do, its parameters, its errors, its side effects and who may call it | tool contracts
  - idempotency | like pressing a lift button twice: an action that can safely run twice, or is protected so that running it twice has only one effect; it decides whether a retry is safe | idempotent
  - fixed workflow | like a recipe with the steps written in order: the steps are decided in advance and written into code, and a model is used only for the steps that need judgement | fixed workflows
  - bounded agent | like a helper with a list of errands and a curfew: an AI agent with hard limits on steps, time and cost, a state it keeps in plain view, and a "cannot resolve" ending, so it always stops | bounded agents
  - plan-and-execute | like writing the day's errands on a list before leaving home, then crossing them off: an agent writes its whole plan as numbered steps first, then carries them out, and needs a rule to replan when a step surprises it | 
  - MCP | Model Context Protocol: like a plug and a socket, a standard for connecting AI applications to tools and data, so any tool built to the standard fits any application built to it | Model Context Protocol
  - tool registry | like the list of approved suppliers at a front desk: the tools an agent may call; a tool not on the list cannot run, however the model asks | 
  - agent memory | like a work diary and a notebook of lessons: the record of the task in hand, and notes from earlier tasks fetched when a new one looks similar | 
  - reflection | like reading a letter once more before you post it: a check of a draft against rules before it is final, by the agent or by a second model, at the cost of one more call | 
  - memory poisoning | like a forged note slipped into a diary: an instruction planted in an agent's long-term memory, which then comes back in every later task | 
  - step view | like a courier app tracking a parcel: a screen that shows an agent's work one plain line per step, as it happens; every change gets its own line, and the raw record stays one click away | step views
  - undo window | like the minute a food app gives you to cancel an order: the time in which an action can still be taken back; an action may run and offer undo only if its window is longer than a person needs to notice it | undo windows
  - background run | like a night chowkidar who wakes you only when something is wrong, and reports in the morning: agent work that goes on after the person leaves the screen, and speaks up only when it is stuck, fails or needs a decision | background runs
---

In the first week of October, the pilot was running. Farah Sheikh made a request that sounded perfectly reasonable. She wanted the support console to have an assistant of its own. The console is the screen where support agents answer customers. The assistant would help an agent work faster.

It would look up orders. It would show a hidden detail again if the agent had a good reason. And if it seemed right, it would send a customer a payment link. All of this would happen by itself, in one smooth step.

Imran Qureshi opened a design review that nobody had asked for. He began with a comparison. A bank teller can look at your balance, he said. But a teller cannot send your money somewhere on your say-so. Tellers are not untrustworthy.

Some actions have effects outside the bank. The rule is about the action, not the person. He wrote Farah's three requests on the board. Above them, in capitals, he wrote three questions: what may it do, with what data, and who checks?

## The case: an assistant that does everything

Farah's requests mixed actions of very different kinds. Think of sorting a pile of letters into three trays. This chapter sorts them in three steps. First, a written agreement for each function. Second, a test for how much a model should decide. Third, a check on what a standard connector promises, and what it does not.

## One function, written down

A model can do something real only through a function it may ask for. A function is a recipe with a name. Then it needs a written agreement about that function. The agreement must be so exact that a stranger could say what the function can and cannot do. This is a **tool contract**. It is like the rules printed on a machine.

Anaya had met a small version of this in the spring. A vague description made the model pick the wrong function. A contract goes much further.

Table: What a tool contract states
| Element | What it says |
| --- | --- |
| Name and purpose | What the function returns and what it does not |
| Parameters | Set tightly, so that a field with a few legal values accepts only those |
| Errors | Listed in a form a program can read |
| Side effects | What changes as a result of calling it |
| Who may call it | Decided by the server on the logged-in session, not on anything the model says |

Imran spent the most time on the last row. The model is not the authorisation layer. Authorisation means deciding who is allowed. Say the lookup function takes an order number. The server decides whether this agent may see this order. It decides from the logged-in session. The team had done that in the summer. The contract only writes it down.

### What happens if it runs twice

Then Imran asked what happens if a call runs twice. Anaya pictured a customer pressing a button while the network faltered. The request reached the server. The reply never came back. So the app tried again. Suppose the action was "show this detail again". The second try did no harm. Suppose it was "send a payment link". The customer got two.

An action that can safely run twice has a name: **idempotency**. It is like pressing a lift button twice. The lift still comes once. Some actions are idempotent by nature. Others are made so by giving each request a unique number. Then the server spots a repeat and does nothing. A retry is safe only when the action is. So Imran added a rule to the contract. Every action that changes something must say what happens if it is repeated.

## Cross out what a rule can do

Next Imran asked which of Farah's three requests should be a model's choice. He set an exercise. It took five minutes and saved the project a month. Write down every function the assistant might have. Then cross out every one that a plain rule would choose correctly more than ninety-five times in a hundred. A plain rule is like a railway signal: red means stop, every time.

Table: The crossing-out exercise
| Function | Judgement needed? | Result |
| --- | --- | --- |
| Look up an order | No: the agent presses a button | Crossed out |
| Show a hidden detail again | No: another button, with a reason typed in a box | Crossed out |
| Send a payment link | No: a person decides, always | Crossed out |

Nothing was left on the list. The answer was a **fixed workflow**. It is like a recipe with the steps written in order. The steps are known, so they are fixed in code. The model does the part that needs judgement and nothing else. Most real products are built this way.

It is safer than letting a model choose its own path. Every step is visible. Every failure has a place. Give a model a tool only if its choice adds value. Each tool adds a new way to be attacked. It also adds a new source of delay, cost and breakage.

Fixed workflows usually take a few shapes. One is a sequence. One is a router, which sends a message down one of several paths. One runs steps side by side when they do not depend on each other. One is a pair, where one step writes and another checks it. The rule for all of them is the same. Use the simplest shape that meets the acceptance criteria.

## The one job that was different

One task at Sahaj did not fit a fixed path. Anaya had been circling it for a month. Each night the guard left a queue of unsure cases. These were the few in a hundred it had hidden to be safe. Every morning someone had to decide, one by one, what should have happened. Each case needed a different amount of looking up. A fixed sequence did not suit it.

So they let a model handle it, within limits. An AI agent is a loop: decide, act, check, decide again. It is like a helper going through a list of errands. The loop makes it flexible. It also makes it dangerous. Most of what goes wrong with such a thing goes wrong at the stopping. A **bounded agent** has its limits written down before it starts. Think of the helper's curfew.

Table: What bounds an agent
| Bound | Detail |
| --- | --- |
| Steps | A maximum number |
| Time | A maximum duration |
| Cost | A ceiling |
| Ending | An explicit result called "cannot resolve", which it must use instead of guessing |
| State | A visible record of the goal, the steps taken, what it has seen and its status, not a growing pile of text it must reread |
| Logging | Why each run ended |

How do you know the limits work? Prove it, said Imran. Build a loop that can never find its answer. Then watch it stop. After that he made the point Anaya came to see as the centre of the chapter.

::: key Mark every action, and require a person for the last kind
Mark every action as one of three kinds. It is read-only. Or it is a write that can be undone. Or it is a write that cannot be undone. For the last kind, require a person. A person who approves must be approving something exact. If the payload changes after approval, block the action. The payload is the exact content being sent. Without that, the approval is a popup and not a control.
:::

For the night queue, every action was read-only. The agent proposed. A person decided in the morning.

Read-only did not mean the agent could be left alone. Imran added a second scale. It measures how much a person stays in the loop. The team agreed on four levels.

Table: Four levels of autonomy
| Level | What the agent does | Where the person comes in |
| --- | --- | --- |
| Suggests | Proposes an action and stops | The person does it |
| Acts with approval | Prepares the action and waits | The person approves that exact action |
| Acts and reports | Does it, then tells someone | The person can undo it afterwards |
| Acts alone | Does it and says nothing | Nobody, unless something breaks |

The night queue sat at the first level. An action that could not be undone never went above the second.

### Marking the path, not only the answer

Imran then showed her a night that went wrong although the answer was right. The held case was a twelve-digit number. It might be an order number or an Aadhaar number. Here is the agent's run, one step to a row.

Table: One night-queue run, marked step by step
| Step | What the agent asked for | What came back | What the reviewer marks |
| --- | --- | --- | --- |
| 1 | Look up the number as an order | No such order | Right first step |
| 2 | Look up the same number again | No such order | Needless repeat |
| 3 | Look up the same number again | No such order | Needless repeat |
| 4 | Read the customer's earlier messages | Two messages, no order mentioned | Right tool, useful result |
| 5 | No tool: it wrote "probably an Aadhaar number" | Nothing | A guess that no step supports |
| 6 | Ended the run with "keep hidden" | Run over | Should have ended with "cannot resolve" |

"Keep hidden" was the correct answer. A check on the answer alone would have passed this run. But three of the six steps were waste or guesswork. The agent had not used the ending it was given. A different number could go the same way and end wrong.

So the team marked the path as well as the answer. The ordered list of steps an agent took is its trajectory. It is the route the helper took, not just where it ended up. Scoring it separately from the final answer is *trajectory evaluation*. Four questions cover it. Did the agent use the right tool? Did it take needless steps? Did it stop properly? Did it stay inside its bounds? Anaya added the run to the answer key as a case. The correct path sat beside the correct answer.

Imran had one more run to show. On a long night the agent had first written itself a plan of five steps. This is **plan-and-execute**: plan first, then carry it out. Step two found that the order did not exist. The agent went on to step three anyway, which had been written for an order that did. A plan is a guess about the future, Imran said. It needs a rule for surprises. When a step comes back with something the plan did not expect, rewrite the rest of the plan, or stop with "cannot resolve". He added the rule to the agent's limits.

Anaya asked whether they would still choose an agent if nobody had called it one. Imran had run twenty test nights three ways. One way was a single call. One was a fixed sequence. One was the bounded agent. On ordinary nights, the sequence did nearly as well as the agent. It cost a quarter as much. The agent did better only on the strange nights. So the agent would be used for the strange ones.

She asked whether a second agent might help. Extra complexity must buy something you can measure, Imran said. No second agent had been asked to yet.

He had read a study of more than sixteen hundred runs of systems built from teams of agents. Most of their failures were not in any one model. They came from jobs nobody had written down tightly, from details lost when one agent handed work to the next, and from nobody checking the final answer. A team also costs more, because every agent reads and writes its own share. For the night queue, one bounded agent was enough.

## Forty lines on a whiteboard

Before Thursday's call with the vendor, Imran wanted the team to see the inside of an agent once. He wrote one on the whiteboard in plain Python. It took about forty lines.

At the top was the list of tools the agent could use: find the numbers, and mask them. He called it the **tool registry**. "If a tool is not on this list," he said, "it cannot run, however nicely the model asks."

Below it was the loop. Ask the model for the next step, written as JSON. Check that step against the registry. Run the tool. Write down what happened. Stop when the model says it has finished, or when five steps are used up, whichever comes first.

Anaya asked what happens when a tool breaks halfway. Imran added one more line under the loop. The error goes into the record like any other result, he said, and the model reads it on the next step. A crash would end the run and teach it nothing.

Farah asked what the agent remembers. Two things, said Imran. The record of this task, which grows with every step and is read again each time. And a notebook of lessons from earlier tasks, fetched when a new task looks similar. Both are **agent memory**, and the notebook needs an owner, because a lesson saved from a bad run turns into a bad instruction later.

Farah thought of the messages she read every day. What if a lesson was copied from a web page with an order hidden in it? Then the order would come back in every later task, said Imran. That is **memory poisoning**. They wrote the rule beside the notebook: save only what a person stated or approved, with the date and the task it came from.

Lakshmi asked how they would know an answer was safe before it went out. Imran added one line at the bottom: a check that held back any answer with five digits in a row. That is **reflection**, he said, a second look at the draft before it is final. A second model could do the check too, for the cost of one more call. But it needs a written rule to check against, he added. Asked only whether an answer is good, a model mostly says yes.

Then he crossed out the stand-in model at the top, wrote the name of their real one in its place, and left every other line as it was. "That is the only line a framework really changes," he said.

## What the morning shift sees

The next morning, Farah opened the night queue to see what the agent had done. Imran's first screen showed its record exactly as the loop kept it: JSON, timings in milliseconds, and the same lookup three times. Farah scrolled for a minute and stopped. "My team has ninety seconds a case," she said. "They will not read this."

Imran rewrote it as a **step view**: one plain line for each step, like a courier app that tracks a parcel. Read four earlier messages. Found two numbers that looked like Aadhaar. Proposed: "keep hidden". The raw record stayed one click away, for whoever needed to check. Steps that only read could share a line. A step that proposed or changed something always got a line of its own, so a person could check it.

Lakshmi went back to Imran's three kinds of action. A write that can be undone, she asked, can be undone until when? A note on a ticket can be removed at any time. A refund can be reversed only for a few days. The time in which an action can still be taken back is its **undo window**. It is like the minute a food app gives you to cancel an order. An action could run and offer undo only if its window was longer than a person needed to notice it. A shorter window was no window at all, and the action waited for a person.

Farah had one more question. The agent worked through the night while everyone slept. How would she know when it needed her? It was a **background run**, said Imran: work that goes on after the person leaves the screen. It would send one notice when it was stuck or needed a decision, and a summary at nine. A notice for every step would be muted within a week. Then the one notice that mattered would be missed too.

## The plug on the wall

On Thursday the console vendor made an announcement. A vendor is the company that sells you a product. Its product could now connect to AI assistants through MCP. **MCP**, the Model Context Protocol, is a standard way to connect an AI application to tools and data. Think of a wall socket. Any appliance made to the standard fits it. In the same way, any tool built to the MCP standard fits any application built to it.

It has three parts. The first is the application that holds the conversation. The second is a small connector inside it. The third is a separate program on the other side. It offers what it can do: its tools, its documents and its prepared instructions.

Anaya asked what the standard promises. Imran said it promises the plug fits. It does not promise the tool is safe. It does not decide who may switch it on. He opened the vendor's description of what its connector offered. Look up an order. List a customer's payments. Issue a refund. "There," he said. "It advertises a refund."

Anaya asked whether the agent had permission. That, he said, is the question. Can a tool be discovered? Are you allowed to use it? These are different matters. The first is the protocol's business. The second is the company's. It is decided on the server, from who is logged in. It is not decided by asking the model.

::: watch A standard interface to an unsafe tool is still an unsafe tool
Whatever comes back through a connector is also text that a stranger could have written. Anaya added this to the list from the summer. She put it under the rule about treating every document as untrusted. There is also a protocol for agents talking to agents, called A2A. It has the same kind of problem, with identity and delegation in place of tools. It solves how they talk. It does not solve whether to trust what they say.
:::

Imran had one more thing to check: which version of MCP the connector spoke. The version from July 2026 has no opening handshake. Every request carries its own version and abilities, and the server checks each one alone. He liked that. Permission could not leak from one call to the next. He also asked the vendor how they would warn him if a tool's description changed. A changed description is a new tool, he said, and it needs a new review.

By the end of the week, the console had no assistant of its own. It had a night queue with a bounded agent. The agent proposed and did not act. It also had a connector with the refund tool switched off. Anaya said this was less than Farah had asked for. Imran said it was what she had needed. It was also easier to build.

## Summary

A tool is a function a model may ask for. Each one needs a tool contract. The contract says exactly what the tool does and does not do. It says what it accepts, what errors it returns, what changes, and who may call it.

- The server enforces permissions. Never leave them to the model. An action that changes something must say what happens if it runs twice. That is idempotency.
- Many features that seem to need an agent are better as a fixed workflow. A model is used only where words must be understood. A quick test is to cross out every tool that a plain rule would choose correctly nearly every time.
- When you really need an agent, bound it. Limit steps, time and cost. Keep explicit state. Give it a "cannot resolve" ending. A person approves anything that cannot be undone.
- Show an agent's work as a step view, with every change on its own line. An action may run and offer undo only while its undo window is longer than a person needs to notice it. A background run speaks up only when someone must act.
- MCP is a standard plug. It promises that things fit. It says nothing about their safety. A tool that can be discovered is not thereby authorised.

Next, Farah plays a voice note twice. Anaya sees that the guard has only ever been tested on typed text.
