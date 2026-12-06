# Why use it

When an agent works unattended, you get its own report in the morning and nothing else.
Daggry replaces the report with evidence: results that code checked and signed, in a trail you can verify.

## The problem

An agent can say "Done, all tests pass" whether or not the tests pass. That sentence is a claim. You then have two choices: trust the claim, or redo the work to find out.

<Compare />

With Daggry, the agent's report is not proof. Daggry runs your validators again on a clean copy of the project's files, writes down the result and seals it. For the word seal, see the [glossary](/reference/glossary).

## What you get

- **You can leave the work alone.** A run follows the steps you wrote. An agent step has a limit on its tries, so an agent cannot run all night on work that will not pass. If a machine dies in the night, a new runner starts from the last sealed change.
- **You decide only where it matters.** The run stops at the approvals you chose and says why. Normally that is twice: you approve the plan, then you review the result. Each approval is sealed against the exact plan or change you saw.
- **A pass means the same thing every time.** A validator decides whether the work passes. It is code you wrote, a model under a rubric that a person approved, or a person you ask. Code gives the same work the same result, and an agent cannot persuade it. An agent cannot change its validators, its instructions or its limits.
- **You can prove what happened.** Run `daggry verify` on your own machine, and a record that anyone changed shows up. For what the trail shows, see [What is Daggry?](/guide/#what-you-find-in-the-morning).

## What it does not prove

Know the limits before you rely on the evidence trail. A seal proves that the work was checked and that the record is unchanged; it does not prove that you chose the right validators. Daggry guards against an agent that makes mistakes, not one that attacks. Text in a work item can still mislead an agent, and Daggry lowers that risk and does not remove it.

For the full account, see [Why you can trust a run](/guide/concepts/trust).

Next, learn [what Daggry does](/guide/features).
