# Why use it

When an agent works unattended, you get its own report in the morning and nothing else.
Daggry replaces the report with evidence: results that code checked and signed, in a trail you can verify.

## The problem

An agent can say "Done, all tests pass" whether or not the tests pass. That sentence is a claim. You then have two choices: trust the claim, or redo the work to find out.

<Compare />

With Daggry, the agent's report is not proof. Daggry runs your validators again on the sealed change, writes down the result and seals it. For the word seal, see the [glossary](/reference/glossary).

## What you get

- **You can leave the work alone.** A run follows the steps you wrote, an agent step has a limit on its tries, and a lost pod restarts from the last sealed change.
- **You decide only where it matters.** The run stops at the approvals you chose, and each approval is sealed against the exact plan or change you saw.
- **A pass means the same thing every time.** Code gives the same work the same result, and an agent cannot persuade a validator or change its validators, its instructions or its limits.
- **You can prove what happened.** Run `daggry verify` on your own machine, and a record that anyone changed shows up; see [What is Daggry?](/guide/#what-you-find-in-the-morning).

## What it does not prove

Know the limits before you rely on the evidence trail. A seal proves that the work was checked and that the record is unchanged; it does not prove that you chose the right validators. Daggry guards against an agent that makes mistakes, not one that attacks. Text in a work item can still mislead an agent, and Daggry lowers that risk and does not remove it.

For the full account, see [Why you can trust a run](/guide/concepts/trust).

Next, learn [what Daggry does](/guide/features).
