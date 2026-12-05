# Why you can trust a run

An agent says "all tests pass". That sentence is a claim: the agent can be wrong, can misread a result, or can pass a test it rewrote.
Daggry replaces the claim with an evidence trail: one sealed record for each result, which you can verify yourself.
Decide from the trail whether to rely on a run.

<Compare />

Without Daggry, the agent's own words are the only account of the work. With Daggry, validators decided on the work and Daggry sealed the result into a trail you can verify.

## The evidence trail

Learn these words before you read a trail.

- A **claim** is what an agent says it did, before code has checked it. A claim is never evidence.
- To **seal** a result is to check it with code, then sign it so that a later change shows.
- A **record** is one sealed result. **Evidence** is sealed records, and nothing else.
- A **digest** is a short code computed from every byte of a record. It names the record by its content.
- The **signing key** signs records. It stays in the control plane and never enters a runner, so no agent can sign a record.

The evidence trail is the signed, linked list of every record of your tenant, in order. Every step of a run adds to it.

<StepTrail />

The start of a run seals what the run is pinned to and the work item. Every reference in the workflow resolves to a definition that is pinned by digest, and a reference never points at an agent's words. So everything a run depends on is in the trail. An agent step or a command step seals each kind it produces, such as a spec, a plan or a change. An agent step's records carry the name of its specialist and the digest of its folder.

What must pass on that work seals its own records: one measurement for each command validator, one verdict for each limit, model or shipped validator, and a person's yes as an approval, bound to a digest, or their reply as input. An effect step seals what it delivered, such as a pull request.

Each record also names the records it builds on. A second draft names the first draft and the reply that caused it, and an approval names the version it approves. For the whole map, see [The evidence trail](/reference/evidence-trail).

So the trail answers four questions for every result: what was asked and who asked it, who did the work and under which instructions, what validators decided, and what a person approved. The first is the objective of the run. Daggry seals it before any agent works, with its origin: an issue, a trigger or a command.

## A validator decides, never the agent

An agent that grades an agent can be persuaded, and can answer differently on different days. So an agent never decides whether an agent's work passes. Agents work, validators decide, only a person approves.

<VerdictFlow />

A validator decides whether the work passes, and Daggry seals the record of its decision. On a pass, later steps can use the work. On a non-pass, the work goes back to the step that made it.

A command validator is a command you declare. It runs on a clean copy of the workspace, after the agent process has ended, and Daggry seals what it reports as a measurement. A limit, a shipped validator and a model validator decide on the work and the trail, and Daggry seals their decision as a verdict.

Each step lists what must pass on its work in `approvals`. Nothing in that list takes the agent's word, and an agent step can never be in it. See [Approvals](/reference/approvals).

For example, a criterion of the plan counts as covered only when a passing finding carries its id. The agent can say "AC-2 is covered", but the `daggry/coverage` validator agrees only when the result shows it.

Two rules keep this whole. A review that an agent writes is a claim, even after Daggry seals it as a record: the next step reads it and people read it, and it never decides whether a step passes. And the one model that can decide is a model validator, `daggry/rubric`: a bounded model that answers for one criterion, under a rubric a person approved. See [Validators](/reference/validators#a-model-validator).

## Sealing: a change to the trail shows

A record you can edit later proves nothing. To seal a record, Daggry takes its digest, combines the digest with a link to the trail so far, and signs the result. Each record therefore vouches for all the records before it.

<SealFlow />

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

A sealed record holds the result, what code added at sealing, the digest and the signature. Note what a seal proves and what it does not.

- **A seal is not a quality stamp.** It proves that a validator decided on the result and that the record is unchanged. It does not prove that the result is true or that you chose the right validators. A result is only as good as the validator behind it.
- **The trail is tamper-evident, not tamper-proof.** `daggry verify` takes the public key from the same control plane that serves the trail. It proves that nobody without the signing key changed, reordered or removed a record in the middle of the trail. Two cases need a signed copy of the newest link that you keep outside the cluster: someone drops the newest records, or someone with the signing key rewrites everything.
- **Daggry guards against an agent that makes mistakes, not one that attacks.** Every specialist reads the whole trail of its run, and part of it is text that people wrote: the objective and every reply. That text can mislead an agent. Daggry hands it over as data, each reply marked with who wrote it, and not as instructions, which lowers the risk and does not remove it.
- **A comment is a claim until it is sealed.** Anyone can write on an issue. Daggry seals a comment only from a person who can write to the repository, never from a bot, and counts a yes only from a member of the group that was asked, a group the tenant defines. What limits the damage from misleading text is that only such a yes approves, and only a validator you defined decides whether work passes. See [Who can write an input](/reference/evidence-trail#who-can-write-an-input).
- **Unattended is not unsupervised.** A run waits wherever you list a person, and you still review the result. For software, you decide on the issue and on the pull request.

For what a trail holds and how to read one, see [The evidence trail](/reference/evidence-trail). For every field of a record, see the [Evidence envelope](/reference/envelope).

Next, see [what an agent cannot change](/guide/concepts/protection).
