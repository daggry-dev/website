# Why you can trust a run

An agent says "all tests pass". That sentence is a claim: the agent can be wrong, can misread a result, or can pass a test it rewrote.
Daggry replaces the claim with an evidence trail: one sealed record for each result, which you can verify yourself.
Read this page if you decide whether to rely on a run, or if someone asks you why they should.

<Compare />

The comparison shows two accounts of the same work. Without Daggry, the agent's own words are the only account. With Daggry, code checked the work again and sealed the result into a trail you can verify.

## The evidence trail

You rely on a run by reading its trail, so you need six words.

- A **claim** is what an agent says it did, before code has checked it. A claim is never evidence.
- To **seal** a result is to check it with code, then sign it so that a later change shows.
- A **record** is one sealed result. **Evidence** is sealed records, and nothing else.
- A **digest** is a short code computed from every byte of a record. It names the record by its content.
- The **signing key** signs records. It stays in the control plane and never enters a runner, so no agent can sign a record.

The evidence trail is the signed, linked list of every record of your tenant, in order. Every step of a run adds to it.

<StepTrail />

The diagram shows what each part of a run seals. The start of a run seals what the run is pinned to and the work item. An agent step or a command step seals each kind it produces, such as a spec, a plan or a change. An agent step's records carry the name of its specialist and the digest of its folder. What must pass on that work seals its own records: one measurement for each validator, one verdict for each judge, and a person's yes as an approval, bound to a digest, or their reply as input. An effect step seals what it delivered, such as a pull request.

Each record also names the records it builds on. A second draft names the first draft and the reply that caused it, and an approval names the one version it approves. For the whole map, see [The evidence trail](/reference/evidence-trail).

So the trail answers four questions for every result: what was asked and who asked it, who did the work and under which instructions, what code measured, and what a person approved. The first is the objective of the run. Daggry seals it before any agent works, with its origin: an issue, a trigger or a command.

## Code decides, not a model

An agent that grades an agent can be persuaded, and can answer differently on different days. So no agent judges an agent's work. Agents work, code decides, people approve.

<CheckFlow />

The diagram shows the evidence trail going into a judge, the judge returning a verdict, and what follows: on a pass, later steps can use the work, and on a non-pass, the work goes back to the step that made it.

A validator is a command you declare. It runs on a clean copy of the workspace, after the agent process has ended, and Daggry seals what it reports as a measurement. A judge is given the trail and decides a verdict, which Daggry seals too.

Each step of a workflow lists what must pass on its work, in `approvals`: validators and judges first, people last. A step passes only when the code in its `approvals` passed, and a person said yes where you list one. Nothing in that list reads the agent's words, and an agent can never be in it. See [Approvals](/reference/approvals).

For example, a criterion of the plan counts as covered only when a passing finding carries its id. The agent can say "AC-2 is covered", but the `coverage@1` judge agrees only when the result shows it.

Two limits keep this rule whole. A review that an agent writes is a claim, even after Daggry seals it as a record: the next step reads it and people read it, and it never decides whether a step passes. And the one model that can judge is a rubric judge: a bounded model that answers for one criterion, under a rubric a person approved. See [Validators](/reference/validators) and [Judges](/reference/judges).

## Sealing: a change to the trail shows

A record you can edit later proves nothing. To seal a record, Daggry takes its digest, combines the digest with a link to the trail so far, and signs the result. Each record therefore vouches for all the records before it.

<SealFlow />

The diagram shows a record becoming a digest, the digest combined with the trail so far, and the combination signed.

Suppose someone changes the `exit_code` of an old record from 1 to 0. Its digest changes, so its signature fails, and so does every later record. One command finds the change.

```sh
daggry verify
```

```text
daggry: entry 2: digest does not match the content
```

The output calls one record in the trail an entry. Every record format is a published JSON Schema under `/schemas/` on this site, so your own tools can read the trail too. See [Verify a run](/guide/how-to/verify-a-run).

## What a seal does not prove

Know the limits before you rely on the trail.

<SealedRecord />

The diagram shows what a sealed record contains: the result, what code added at sealing, the digest and the signature. It also shows what a seal proves and what it does not.

- **A seal is not a quality stamp.** It proves that code checked the result and that the record is unchanged. It does not prove that the result is true or that you chose the right validators. A result is only as good as the validator behind it.
- **The trail is tamper-evident, not tamper-proof.** `daggry verify` takes the public key from the same control plane that serves the trail. It proves that nobody without the signing key changed, reordered or removed a record in the middle of the trail. Two cases need a signed copy of the newest link, kept outside the cluster: someone drops the newest records, or someone with the signing key rewrites everything.
- **Daggry guards against an agent that makes mistakes, not one that attacks.** Every specialist reads the whole trail of its run, and part of it is text that people wrote: the objective and every reply. That text can mislead an agent. Daggry hands it over as data, each reply marked with who wrote it, and not as instructions, which lowers the risk and does not remove it.
- **A comment is a claim until it is sealed.** Anyone can write on an issue. Daggry seals a comment only from a person who can write to the repository, never from a bot, and counts a yes only from a member of the group that was asked, a group the tenant defines. What limits the damage from misleading text is that only such a yes approves, and only code decides whether work passes a validator or a judge. See [Who can write an input](/reference/evidence-trail#who-can-write-an-input).
- **Unattended is not unsupervised.** A run waits wherever you list a person, and you still review the result. For software, you decide on the issue and on the pull request.

For what a trail holds and how to read one, see [The evidence trail](/reference/evidence-trail). For every field of a record, see the [Evidence envelope](/reference/envelope).

Related:

- [Verify a run](/guide/how-to/verify-a-run)
- [What an agent cannot change](/guide/concepts/protection)
- [Add a validator](/guide/how-to/add-a-validator)
