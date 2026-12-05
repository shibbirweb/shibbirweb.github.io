---
title: 'How I Reduced My AI Coding Usage by Splitting Big Tasks Into Small Sessions'
description: 'Big tasks with my AI coding agent made my usage climb fast, so I watched it all the time and compacted by hand, and the agent forgot details. Here is the problem I faced, and how I fixed it myself by building split-plan-skill, shown on a made-up bookstore project.'
date: '2026-12-06'
tags: ['AI Agents', 'Agent Skills', 'Claude Code', 'Developer Tools']
category: 'AI Engineering'
difficulty: 'Intermediate'
tech: ['split-plan-skill', 'Claude Code', 'Codex', 'Node.js']
learn:
    - 'Why my long AI sessions used so much usage.'
    - 'Why compacting, by hand or automatically, was not the fix I wanted.'
    - 'How I fixed it by moving the plan out of the chat and into files.'
    - 'What kept the code quality good, even with small sessions.'
    - 'How much usage the split plan saves, and when I still skip it.'
---

I use Claude Code on Claude's $100 a month plan. For a while, every big task with it meant the same thing: I had to keep watching my usage, and compact the session by hand to keep it under control.

This post is about that problem, and how I fixed it myself. The fix became a skill I built and published: [split-plan-skill](https://github.com/shibbirweb/split-plan-skill). Since I started using it on my big tasks, my usage grows much more slowly, and the code quality stayed good.

> **Note:** This is my experience in December 2026, on Claude's $100 a month plan, with split-plan-skill 1.1.0. AI agents, models and usage limits change fast, so this may not stay true forever. The token counts of the skill's files are measured. Everything else is my own experience and some rough math.

I can't share the real project I used it on. So I show everything here on a made-up project instead: a bookstore app that wants to show prices in the customer's own currency. The same example comes with the skill in `examples/sample-plan/`.

## The problem: I had to watch my usage all the time

The first hour of a big task was always great. The agent read the code, made a plan and wrote good changes.

Then the session got long, and every new turn cost more than the one before. Near the end of a task, even a small question to the agent used a lot of usage.

My limit never ran out, but only because I kept an eye on it. I had my usage open the whole time, and I adjusted by hand whenever a session got too big.

When I looked into why it climbed so fast, the reason was simple. The agent does not remember the conversation. On every turn, it sends the whole history to the model again: every instruction, every file it read, every test output, every answer.

So turn 30 pays for turns 1 to 29 again. Turn 100 pays for turns 1 to 99 again. The longer the session, the more each turn costs.

Here is what that looks like, prompt after prompt, with the same round numbers I use later in this post. Open the interactive view and step through it, or switch to the second scenario to see what one prompt really sends:

```reactflow
title: Why every new prompt uses more than the one before
direction: TB

scenario "Prompt after prompt"
> Each new prompt sends everything before it again. The context gets bigger every time, so every prompt uses more than the last one. Thirty prompts send about 2.1 million tokens in total, but only about 128,000 of that is new text.

Prompt 1 [sends about 12k tokens]
> Just the instructions and my first question. Cheap.

Prompt 2 [sends about 16k tokens]
> The instructions, prompt 1 and its answer, plus my new question.

Prompt 10 [sends about 48k tokens] {blocked}
> Four times the first prompt, even if my question is just as short.

Prompt 30 [sends about 128k tokens] {blocked}
> Ten times the first prompt. All 30 prompts together have sent about 2.1 million tokens. This is where I used to stop and compact by hand.

Prompt 1 --> Prompt 2 (+4k)
> The history now has one more question, one more answer, and whatever files the agent read.

Prompt 2 --> Prompt 10 (+32k) {blocked}
> Eight more prompts, and the history keeps growing by about 4k each time. Small steps, but they never go away.

Prompt 10 --> Prompt 30 (+80k) {blocked}
> Twenty more prompts, and every one of them carries all of this with it. Each prompt pays for all the ones before it.

scenario "What prompt 4 sends"
> I type one short question, but the agent sends the model everything again. Only the new question is new. The rest was already sent three times before.

Me [type prompt 4]
> A short question, maybe one line.

Instructions [about 12k, sent every time]
> The system prompt and my project rules. They go with every single prompt.

Prompts 1 to 3 [about 12k, sent again]
> My old questions, the agent's answers, the files it read and the test outputs.

Agent [Claude Code]
> It does not remember anything between prompts. It builds the full context again each time.

Model [reads about 24k tokens]
> It reads all of it, every time, and that is what my usage counts.

Me --> Agent (new question)
> The only new part.

Instructions --> Agent (sent again) {blocked}
> Same as last time, and the time before.

Prompts 1 to 3 --> Agent (sent again) {blocked}
> The history from earlier prompts goes along too.

Agent --> Model (about 24k tokens)
> For one short question. Prompt 5 will send even more.
```

## The second problem: compacting by hand made the agent forget

My way to adjust was to compact the session by hand. Compacting squeezes the history into a short summary, so each new turn is cheap again. Many agents can also do this by themselves, called autocompact.

It worked for the usage. But it saves tokens by forgetting. The summary keeps the big picture and drops the small details.

After a compact, the agent started to forget things we had already decided. Sometimes it asked again. Sometimes it just guessed. Every wrong guess took more turns to find and fix, and those turns pushed my usage up again.

And it never ended. Watch the usage, compact, explain again what got lost, watch the usage again.

So compacting, by hand or automatically, was not the fix I wanted. I did not want fewer tokens by losing details. I wanted fewer tokens and the same details, without watching my usage the whole time.

## How I fixed it: I moved the plan out of the chat

My idea was simple. If the long chat is the problem, the plan should not live in the chat. It should live in files.

So I split a big task into small parts. Each part runs in a brand new session. That session reads only what its part needs from the files, saves its result back to the files, and stops. The next part starts fresh again.

Here is the difference on the bookstore example. Click a scenario to switch, or open the interactive view to go step by step:

```reactflow
title: The bookstore task, before and after my fix
direction: TB

scenario "Before: one long session"
> Every turn sends the whole history again. The history gets bigger and bigger. When it is too big, the agent squeezes it into a short summary, and details get lost.

Me [asks for the whole task]
> One request: show prices in the customer's currency.

Long session [does everything]
> Reads the code, changes the database, writes the price code, checkout and the shop pages. All in one conversation.

History [grows every turn] {blocked}
> Every file it read and every test output stays in the history. All of it is sent again on the next turn.

Short summary [details lost] {blocked}
> To make room, the agent writes a summary of its own history. The summary keeps the big picture but drops small facts that matter.

Me --> Long session (the whole task)
> At the start, turns are cheap.

Long session --> History (every turn adds more) {blocked}
> Turn 30 pays for turns 1 to 29 again.

History --> Short summary (too big, so summarized) {blocked}
> From now on, the agent works from its summary, not from what it really read.

scenario "After: split plan"
> The plan is saved in files. Each part starts a new session, reads only what it needs from the files, saves its result back to the files, and stops. The advisor checks the files, then starts the next part.

Advisor [the session I talk to] {allowed}
> It wrote the plan. Now it starts each part, one at a time.

Plan files [README, part file, listed files] {allowed}
> The rules, the checked facts, the progress list and the notes from earlier parts.

Part 3 session [new and small] {allowed}
> Reads the README, its own part file and a few listed files. Nothing from older sessions.

Results and Handoff [saved in the plan files] {allowed}
> The work it did, the progress list ticked, and a short note for the next session.

Advisor checks [then starts part 4] {allowed}
> The advisor trusts the files, not the session's own report. If everything is there, it starts part 4 in a new session.

Advisor --> Part 3 session (start part 3) {allowed}
> A short message of about five lines: which part to do, what it may change, and how to report back.

Plan files --> Part 3 session (reads only these) {allowed}
> A few thousand tokens of checked notes, instead of an hour of history.

Part 3 session --> Results and Handoff (writes back) {allowed}
> The result goes into files, so the next session can read it. Then this session stops.

Results and Handoff --> Advisor checks (checks the files) {allowed}
> The advisor reads only these files, never the part's whole chat. That keeps the advisor small too.
```

I turned this way of working into a skill, so my agent does it the same way every time. I published the first version on December 4, 2026. Below are the pieces, in the order each one solved a problem for me.

## First, a plan folder instead of a long chat

The first piece is a planner. It reads the code, checks the facts, and writes the whole plan into a folder. It does not do the work itself.

On the bookstore example, I would ask:

```text
Plan the multi-currency task with split-plan-skill so each part runs in a new session.
```

And the planner would break it into five parts. Each part makes one clear thing, and only needs the parts before it:

| Part | What it makes                                                                       |
| ---- | ----------------------------------------------------------------------------------- |
| 1    | `touchpoints.md`: a list of every place in the code that uses a price (P01, P02...) |
| 2    | Database changes: prices stored with a currency code, plus a table of rates         |
| 3    | One price service that converts and rounds money, with tests                        |
| 4    | Checkout and invoices in the chosen currency                                        |
| 5    | A currency switcher on the shop pages, and a final check of every price place       |

I like starting with a part that only finds things. Part 1 turns "change prices everywhere" into a list of nine places. After that, every later part knows exactly what to change, and the last part has a list to check against.

The whole plan is just a folder. Each part has one short file, and the README ties them together:

```tree
docs/plan/multi-currency/
    README.md                          # the rules, the parts, progress, decisions and the handoff
    part-01-price-touchpoints.md       # part 1: list every place in the code that uses a price
    part-02-data-model.md              # part 2: store prices with a currency, add a rates table
    part-03-price-service.md           # part 3: one service to convert and round money
    part-04-checkout-invoices.md       # part 4: checkout and invoices in the chosen currency
    part-05-storefront-and-check.md    # part 5: currency switcher, then check every price place
    touchpoints.md                     # the shared result file the parts fill in
```

I also added a small checker, so the planner can make sure the folder is complete before any part starts:

```bash
node .agents/skills/split-plan-skill/scripts/validate_plan.js docs/plan/multi-currency
```

## Then, notes that a new session can trust

Small sessions fixed the cost, but they brought a new worry. A new session knows nothing. Would it make worse choices than the long session that had "seen everything"?

Then I realized the long session had not really kept everything either. After a summary, it only had the summary. So I made sure a new session gets something better: short notes that were checked and written down.

These are the rules I built into the plan for that:

- **Facts come with their source.** The planner writes each fact with the file and line, the commit and the date. So a later session can tell if a fact might be old.
- **Each part has a clear finish line.** Like "the tests in `tests/pricing/` pass, and P04 and P05 use the new service". Not "looks done".
- **Results are saved right away.** If a session stops early, nothing it already wrote is lost.
- **Decisions get a number.** Like `D1: store amounts in the smallest unit (like cents), with a currency code`. Part 5 reads the same decision that part 2 used.

The one I rely on most is the **Handoff**. It is a short note at the end of the README, and every part rewrites it before it stops. It always has five lines: Done, Left, Decisions, Files, Open questions.

This is a good one on the bookstore example, after part 3:

```markdown
## Handoff

- Done: part 3. `PriceService` with conversion and per-currency rounding in
  `src/pricing/price_service.py`, 14 unit tests passing (`tests/pricing/`). Touchpoints
  P04 and P05 marked "uses service". Not committed.
- Left: part 4 (checkout and invoices), then part 5.
- Decisions: D4 (2026-01-18): round half to even for all currencies. Reason: matches the
  payment provider's settlement, agreed with the person.
- Files: `src/pricing/price_service.py`, `tests/pricing/test_price_service.py`,
  `touchpoints.md`.
- Open questions: the 10% discount (P05) is applied before conversion; should it apply
  after conversion for currencies with no minor unit, such as JPY?
```

And this is the kind of note a long, tired session tends to leave:

```markdown
## Handoff

Did the pricing stuff, mostly works. Some tests. Next do checkout. See chat for details.
```

"See chat" does not help anyone. The next session will never see that chat. With the good note, a brand new session can pick up part 4 right away.

## Then, one session that runs the rest for me

Now I had a new small problem. I did not want to open five sessions by hand and paste a line into each one.

So the session I talk to becomes the **advisor**. When my agent can start new sessions, the advisor runs the whole plan for me. It starts part 1, waits, checks the result, then starts part 2, and so on. For me it feels like one normal conversation, with one short update per part.

To keep the advisor itself small, I gave it one rule: check each part from the files. It never reads the part's whole chat, and it does not just trust what the part says about itself.

This is what happens when part 4 finishes. Try the three scenarios:

```reactflow
title: What the advisor does when part 4 of the bookstore plan ends
direction: TB

scenario "Check passes"
> The files match the report: part 4 is ticked, the Handoff is new, the outputs exist, and the checker prints OK. The advisor tells me in one line and starts part 5.

Part 4 session [checkout and invoices]
> Ends with one line, like "Part 4 done: checkout and invoices use PriceService, 22 tests pass".

Advisor [reads only the files] {allowed}
> It never reads the part's whole chat. That keeps the advisor small for the whole plan.

Plan files [README, touchpoints.md] {allowed}
> The progress list, the Handoff, the outputs, and one or two facts to double check.

Me [gets one short update]
> "Part 4 done: checkout and invoices use PriceService. Starting part 5."

Part 5 session [shop pages and final check] {allowed}
> A new session, started with the same short message.

Wrong Handoff [still talks about part 3] {blocked}
> The report said done, but the files say something else.

Question for me [Push now?]
> The advisor stops and waits for my answer. When I say yes, it lets part 4 push and carries on.

Part 4 session --> Advisor (end report)
> One line: "Part 4 done: ..." or "Part 4 blocked: ...". The advisor acts on it, and I can read it fast.

Advisor --> Plan files (check the files) {allowed}
> A report says what the session thinks. The files show what is true.

Advisor --> Me (one short update) {allowed}
> Nothing to approve and nothing blocked, so it does not stop.

Advisor --> Part 5 session (start part 5) {allowed}
> The next part starts fresh and small.

scenario "Check fails"
> The report says done, but the Handoff was not updated. The advisor sends the problem back to the part 4 session to fix. It does not fix it by itself.

Part 4 session --> Advisor (end report)

Advisor --> Plan files (check the files)

Plan files --> Wrong Handoff (check fails) {blocked}
> If nobody caught this, part 5 would start from old notes.

Advisor --> Part 4 session (please fix the Handoff) {allowed}
> It tells the part what failed. If it fails a second time, the advisor stops and asks me.

scenario "Needs me"
> Part 4 ends with "Part 4 blocked: needs a push". Pushing needs my OK, so the advisor stops and asks me instead of guessing.

Part 4 session --> Advisor (end report)

Advisor --> Question for me (stops and asks) {blocked}
> It only stops for approvals, pushes, blocked parts and open questions. A part never does things outside its limits on its own.
```

If the advisor session itself gets long, it stops right after a part passes. Everything is in the files, so a new session can take over as advisor just by reading the README.

## I made sure the skill itself stayed small

It would be silly if a skill that saves tokens cost a lot of tokens itself. So each session reads only the piece of the skill it needs.

Only a short description loads in every session. When the skill is used, each role opens just one more file:

```mermaid
flowchart LR
    Every(["Every session"]) --> Description["description<br/>97 tokens"]
    Part(["Part session"]) --> PartSkill["SKILL.md<br/>1,348"] --> Runner["running-a-part.md<br/>1,305"]
    Advisor(["Advisor"]) --> AdvisorSkill["SKILL.md<br/>1,348"] --> AdvisorRef["advisor.md<br/>1,894"]
    Planner(["Planner"]) --> PlannerSkill["SKILL.md<br/>1,348"] --> PlanningRef["planning.md<br/>2,568"]
```

These numbers come from a test I wrote for the skill. A part session reads about **2,650 tokens** of skill text, not all 11,000. The test fails if the files grow too big, so they can't grow by accident.

Other than that, a part session reads only the README, its own part file, and the few files its part file lists. Not the whole codebase, and not the old chat.

## The last piece: a cheaper model for the easy parts

Not every part needs the strongest model. So in version 1.1.0, on December 6, 2026, I added a **delivery mode** for plans that write code on one branch:

- **Each part picks a model.** Easy parts, like writing tests from a clear list, renaming things or wiring up a finished piece, run on a cheaper model. Hard parts, and the advisor, run on the strongest model. If a cheap part fails twice, it runs again on the strong model.
- **The advisor writes the code plan just before each part.** It lists the exact files, every new name, and some pseudocode, with the existing code to copy from. The part session just follows it. It does not have to decide names or structure, so a cheaper model can do it safely.

All parts commit to one plan branch. I say yes to that branch once, when the plan is made. Merging still asks me.

## The result: how much usage it saves

In my own use, the difference was clear: my usage grew much more slowly, and the code stayed good. To show why, I did some rough math with round numbers. It is not a real measurement, just a way to see the shape:

- The agent starts with about **12,000 tokens** (system prompt, project rules, my request).
- Each turn adds about **4,000 tokens** (a file read, a test run, a code change).
- The whole job takes **120 turns**.

I compared three ways to do the same job:

1. **No compaction, 1M context.** One long session on a model with a 1M token context window, so it never has to summarize.
2. **Compact at 400k.** The same session, compacted when it reaches 400,000 tokens. That is what I used to do by hand, and what autocompact does by itself. After the summary, it is down to about 40,000.
3. **My split plan.** Five new sessions of 24 turns each. Each one starts at about 17,000 tokens. Plus a planner session and an advisor.

This is how big the context gets on each turn. Hover over the chart, or focus it and use the arrow keys, to read every line at any turn. Click a name above the chart to hide or show its line:

```chart
{
    "title": "Context sent at each turn (thousands of tokens, a model)",
    "x": { "label": "Turn of the work", "name": "Turn", "start": 1 },
    "y": { "label": "Thousands of tokens", "suffix": "k" },
    "series": [
        {
            "name": "My split plan",
            "values": [17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 69, 73, 77, 81, 85, 89, 93, 97, 101, 105, 109, 17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 69, 73, 77, 81, 85, 89, 93, 97, 101, 105, 109, 17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 69, 73, 77, 81, 85, 89, 93, 97, 101, 105, 109, 17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 69, 73, 77, 81, 85, 89, 93, 97, 101, 105, 109, 17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57, 61, 65, 69, 73, 77, 81, 85, 89, 93, 97, 101, 105, 109]
        },
        {
            "name": "Compacted at 400k",
            "values": [12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 100, 104, 108, 112, 116, 120, 124, 128, 132, 136, 140, 144, 148, 152, 156, 160, 164, 168, 172, 176, 180, 184, 188, 192, 196, 200, 204, 208, 212, 216, 220, 224, 228, 232, 236, 240, 244, 248, 252, 256, 260, 264, 268, 272, 276, 280, 284, 288, 292, 296, 300, 304, 308, 312, 316, 320, 324, 328, 332, 336, 340, 344, 348, 352, 356, 360, 364, 368, 372, 376, 380, 384, 388, 392, 396, 400, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 100, 104, 108, 112, 116, 120, 124]
        },
        {
            "name": "No compaction (1M context)",
            "values": [12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96, 100, 104, 108, 112, 116, 120, 124, 128, 132, 136, 140, 144, 148, 152, 156, 160, 164, 168, 172, 176, 180, 184, 188, 192, 196, 200, 204, 208, 212, 216, 220, 224, 228, 232, 236, 240, 244, 248, 252, 256, 260, 264, 268, 272, 276, 280, 284, 288, 292, 296, 300, 304, 308, 312, 316, 320, 324, 328, 332, 336, 340, 344, 348, 352, 356, 360, 364, 368, 372, 376, 380, 384, 388, 392, 396, 400, 404, 408, 412, 416, 420, 424, 428, 432, 436, 440, 444, 448, 452, 456, 460, 464, 468, 472, 476, 480, 484, 488]
        }
    ]
}
```

- **No compaction (1M context)** just keeps going up. At turn 120 it is at about 488k, still under half of its 1M window.
- **Compacted at 400k** is the same line as no compaction until turn 98. Then it drops after the summary and climbs again.
- **My split plan** starts small again with every part, so it never gets high.

And this is the total, if I add up every turn:

| Way                                         | Total tokens sent     | Biggest context   |
| ------------------------------------------- | --------------------- | ----------------- |
| One long session, no compaction, 1M context | about 30 million      | about 488,000     |
| One long session, compacted at 400k         | about 22.4 million    | about 400,000     |
| Split plan: planner (12 turns)              | about 410,000         | about 56,000      |
| Split plan: advisor (5 checks)              | about 300,000         | about 64,000      |
| Split plan: 5 part sessions (24 turns each) | about 7.6 million     | about 109,000     |
| **Split plan, all together**                | **about 8.3 million** | **about 109,000** |

So in this example:

- Compacting saves about **25%** compared to no compaction.
- My split plan uses about **63% fewer** tokens than compacting.
- My split plan uses about **72% fewer** tokens than no compaction.

That is even after paying for the planner and the advisor.

And look at where the compact happens: turn 99. That is during the last part, the shop pages and the final check of every price place. It is the work that needs the small details from the first hour the most, like the exact rounding rule. The split plan never summarizes anything, so those details are still in the files when part 5 needs them.

> **Note:** Many agents use prompt caching, which makes sending the same history again cheaper. That helps, but it is not free, and it does not stop the context from filling up.

## Pros and cons

After using it for a while, this is how I see it.

### Pros

- **Much less usage.** Each part starts small, so no turn pays for an hour of old history.
- **No compaction, no lost details.** Nothing is summarized. The facts, decisions and notes stay in files, word for word.
- **Checked facts.** The planner writes each fact with its file, line, commit and date, so later parts do not build on a guess.
- **I can stop and come back.** Status and the Handoff hold all the progress, so a new session can pick up any time, even days later.
- **One conversation for me.** The advisor starts each part and checks it, and I only get one short update per part.
- **A cheaper model where it is safe.** Easy parts can run on a cheaper model, and the hard parts keep the strongest one.
- **A record of why.** The plan folder keeps the decisions and the reasons, which a diff alone never shows.
- **Not tied to one agent.** It uses the open Agent Skills format, so it works in Claude Code, Codex, Cursor and others.

### Cons

- **It costs time up front.** The planner has to read the code and write the plan before any real work starts.
- **Too much for small tasks.** For a bug fix or one file, the plan costs more than it saves.
- **Every part has a start-up cost.** Each new session reads the README and its part file again.
- **The best mode needs the right agent.** The advisor runs parts by itself only when the agent can start new sessions. Otherwise I paste one line per part myself.
- **The plan can get old.** If the code changes a lot while the plan is running, the facts in it can drift and need a fresh look.
- **More files to manage.** A plan folder sits in the project while the work runs, and gets archived at the end.
- **It needs some discipline.** Parts must be cut well. A part that is too big runs out of room, and parts that are too small waste their start-up cost.

## Where I still do not use it

The skill is not free:

- **The planner costs a session.** It has to read the code and write the plan before any work starts.
- **Every part reads the README.** That is a small cost, but it is paid once per part.

So I skip it, and just work in one session like before, for:

- **A bug fix**
- **A one-file change**
- **Anything one session can finish easily.** A plan with only one or two parts costs more than it saves.

I reach for it when:

- **The task first needs a list** of everything to change.
- **It touches several areas** that build on each other.
- **I already know I would have to compact** one session at least once.

## Where it stands today

That is how I run big tasks with my agent now. It started as a fix for my own problem, and so far it has saved me a lot of usage without making the code worse.

It uses the open [Agent Skills](https://agentskills.io/) format, so it works with Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode and other agents that read skills. If you want to try it, this installs it in a project (Node 18 or newer):

```bash
npx @shibbirweb/split-plan-skill
```

- **[GitHub](https://github.com/shibbirweb/split-plan-skill)**: the skill, the bookstore example plan, and the changelog.
- **[npm](https://www.npmjs.com/package/@shibbirweb/split-plan-skill)**: the installer.

The numbers will change as agents and models change, and I will probably keep changing the skill too. But I think the main idea will stay true: short, checked notes in a file work better than a long history that has to be squeezed into a summary.
