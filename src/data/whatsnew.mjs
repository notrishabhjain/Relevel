/* What is new, in one place (Dec 2026).

   The app, the worksheet and the What's new page all read this list, so a new
   section is marked, linked and explained the same way everywhere. Each row names
   the chapter, the exact heading of the new section (the heading is also the
   Hinglish key, so it needs no translation here), the skill that practises it,
   and one thing to do with it. */
export const slug = s => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const WHATSNEW = {
  date: 'Dec 2026',
  sections: [
    { ch: 'a3', head: 'Label every line: finding or hypothesis', skill: 'S34', do: 'Take your last interview notes and mark each line F for finding or H for hypothesis.' },
    { ch: 'a3', head: 'Finding people to ask, and a form to send before the call', skill: 'S34', do: 'Send a three-question workflow form before your next call.' },
    { ch: 'a4', head: 'Turn competitor notes into a battlecard', skill: 'S35', do: 'Write a one-page battlecard for your closest rival, with a date on it.' },
    { ch: 'a4', head: 'Two old checklists, used lightly: SWOT and PESTEL', skill: 'S35', do: 'Fill a SWOT in twenty minutes, then turn each box into one choice.' },
    { ch: 'a5', head: 'Pick a beachhead: the first customers you can win completely', skill: 'S36', do: 'Write your ideal customer profile in five lines and name ten real companies that fit.' },
    { ch: 'a5', head: 'Not every feature earns love the same way: the Kano model', skill: 'S36', do: 'Sort your top five features into basic, performance and delighter.' },
    { ch: 'a7', head: 'Write the announcement first: Working Backwards', skill: 'S38', do: 'Write the half-page announcement for your product, with an imagined customer quote.' },
    { ch: 'a7', head: 'What does “done” mean?', skill: 'S38', do: 'Agree a definition of done with six or seven lines, including the AI checks.' },
    { ch: 'a7', head: 'A retrospective that changes something', skill: 'S38', do: 'Run a retro that ends with two actions, each with an owner and a date.' },
    { ch: 'b1', head: 'Choose what you count: the value metric', skill: 'S39', do: 'Test your value metric against the four questions.' },
    { ch: 'b1', head: 'One page for the whole model', skill: 'S39', do: 'Fill a business model canvas: evidence in one colour, guesses in another.' },
    { ch: 'b1', head: 'Test the price before you set it', skill: 'S39', do: 'Plan a price test: the groups, the deciding measure and a floor.' },
    { ch: 'b2', head: 'A retention playbook in four layers', skill: 'S40', do: 'List three warning signs from your own customers who left.' },
    { ch: 'b3', head: 'Retention in rupees: the curve and net revenue retention', skill: 'S41', do: 'Draw a retention curve for one week’s new users and work out your NRR.' },
    { ch: 'b3', head: 'Before you trust a result: four checks', skill: 'S41', do: 'Run the split check on your last test before you read its result.' },
    { ch: 'b6', head: 'Triage a pile of feedback', skill: 'S42', do: 'Triage twenty real messages into a register, clusters and a score.' },
    { ch: 'ch19pm', head: 'Challenge your own spec before anyone else does', skill: 'S28', do: 'Attack your spec on the five lines and move the biggest risk to page one.' },
  ],
  tools: [
    { title: 'The AI tutor teaches from the chapter', body: 'It reads the chapter, the course questions and your record, and asks one question at a time.', cta: 'Open the AI tutor', href: '#/tutor' },
    { title: 'A question from earlier, every day', body: 'One question from an earlier chapter turns up with no warning. Answer it on Today.', cta: 'Go to Today', href: '#/' },
    { title: 'Devil’s advocate', body: 'Answer right and at least leaning, and a colleague argues for a wrong option. Defend yours.', cta: 'Try a practice question', href: '#/practice' },
    { title: 'Think it through', body: 'After a wrong answer, say in a sentence why you picked it, then compare with the Why.', cta: 'Try a practice question', href: '#/practice' },
    { title: 'Levels you earn', body: 'Every answer tells you if your level moved, or why it is held back.', cta: 'Open my skills', href: '#/skills' },
    { title: 'Skill map and study state', body: 'See where you stand by area, or copy a short summary to paste into any AI chat.', cta: 'Open my skills', href: '#/skills' },
  ],
};
export const sectionsOf = ch => WHATSNEW.sections.filter(s => s.ch === ch);
export const sectionId = s => 'sec-' + slug(s.head);
