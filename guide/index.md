# What is Daggry?

An agent can do a night's work, but its own report is the only proof.
Daggry runs the work as fixed steps, has code check each step, and signs every result into an evidence trail you can verify yourself.

Daggry is a factory kit: you set it up as your own factory, where agents do the work and validators decide whether it passes. Daggry is Danish for dawn. You start the work and go to sleep. At dawn the work is done and checked, or the run has stopped and says why.

## One night with Daggry

In this example the work item is an issue and the result is a pull request.

**22:00.** You write an issue. An agent drafts a plan from it: a list of criteria. You approve the plan before bed.

**Overnight.** Each job runs in its own throwaway runner, which never holds the signing key. The agents work through the plan. One writes a test for each criterion, and Daggry shows that each test fails. Another makes the tests pass, and Daggry runs them again on a clean copy of the repository. If a machine dies at 03:00, a new runner starts from the last sealed change and repeats the interrupted step.

**06:30.** The pull request is open, with the evidence trail beside it. A run that needed you stopped and says why.

## What you find in the morning

You do not read a report in the morning. You read a trail of records that code checked and signed, each linked to the one before.

<MorningTrail />

Look for four answers in the trail of one night.

- **Who did it.** A record of an agent's step names the specialist that did the work and the digest of its folder: the instructions and skills it worked under. A specialist is a named agent your team defines once.
- **What changed.** A change record holds the new version of the workspace (the project's files) and the paths the step changed.
- **What proves it.** A validator decides whether the work passes. Daggry seals the result of each one on a clean copy of the workspace: a measurement or a verdict, or an approval when a person decides.
- **What you approved.** Your approval is bound to the digest of the exact plan you read, so nobody can move it to another plan. A later version of the plan needs a new yes.

Change one byte of a record, and `daggry verify` shows where. For the words digest and seal, see the [glossary](/reference/glossary). For what the trail proves and what it does not, see [Why you can trust a run](/guide/concepts/trust).

## A factory kit

You are not buying one fixed machine: you set up the kit as your own factory.

- **The work is a file.** A workflow is a file you can read and change. It lists the steps, what each step makes and what must pass on it: the plan you approve, the tests that fail first, the pull request.
- **The rules are files too.** Who is on the team, how the work is validated, how many jobs run at a time and where a person must approve are settings you write. [Five places](/guide/configure) hold everything a run uses.
- **You can replace a part.** Daggry is built from four parts, each with one job. You can replace any of them.

Software is the first kind of work, not the only one. Daggry works for any work a script can check.

## Who it is for

Daggry fits you if your work lives in files and a script can check it. You put agents on work of your own, and you want it to finish while you are away.

You decide where it matters: you approve the plan, and you review the result. In between, you do not have to take the agent's word for the result, because validators decide and Daggry seals what they decided. Daggry guards against an agent that makes mistakes, not one that attacks: see [Why you can trust a run](/guide/concepts/trust).

Next, see [what you can use it for](/guide/use-cases).
