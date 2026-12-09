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

A run starts with the work item, sealed when the run is accepted. The run lock follows when the run's pod first starts, and it seals what the run is pinned to. Every reference in the workflow resolves to a definition that is pinned by digest, and a reference never points at an agent's words. So everything a run depends on is in the trail. An agent step or a command step seals each kind it produces, such as a spec, a plan or a change. An agent step's records carry the name of its specialist and the digest of its folder.

What must pass on that work seals its own records: one measurement for each command validator, one verdict for each limit, model or shipped validator, and a person's yes as an approval, bound to a digest, or their reply as input. An effect step seals what it delivered, such as a pull request.

Each record also names the records it builds on. A second draft names the first draft and the reply that caused it, and an approval names the version it approves. For the whole map, see [The evidence trail](/reference/evidence-trail).

So the trail answers four questions for every result: what was asked and who asked it, who did the work and under which instructions, what validators decided, and what a person approved. The first is the objective of the run. Daggry seals it before any agent works, with its origin: an issue, a trigger or a command.

## A validator decides, never the agent

An agent that grades an agent can be persuaded, and can answer differently on different days. So an agent never decides whether an agent's work passes. Agents work, validators decide, only a person approves.

<VerdictFlow />

A validator decides whether the work passes, and Daggry seals the record of its decision. On a pass, later steps can use the work. On a non-pass, the work goes back to the step that made it.

A command validator is a command you declare. It runs on the sealed change, in the run's pod, after the agent step has ended, and Daggry seals what it reports as a measurement. A limit, a shipped validator and a model validator decide on the work and the trail, and Daggry seals their decision as a verdict.

Each step lists what must pass on its work in `approvals`. Nothing in that list takes the agent's word, and an agent step can never be in it. See [Approvals](/reference/approvals).

For example, a criterion of the plan counts as covered only when a passing finding carries its id. The agent can say "AC-2 is covered", but the `daggry/coverage` validator agrees only when the result shows it.

Two rules keep this whole. A review that an agent writes is a claim, even after Daggry seals it as a record: the next step reads it and people read it, and it never decides whether a step passes. And the one model that can decide is a model validator, `daggry/rubric`: a bounded model that answers for one criterion, or for the whole change, under a rubric that a tenant admin approved. A rubric is advice that a person chose to count, and it never counts alone. It reads the trail, and the trail holds text that people wrote, so a rubric can be misled. When a rubric quotes the work, code confirms that the quote exists. It does not confirm that the quote supports the pass. See [Validators](/reference/validators#a-model-validator).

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
- **The trail is tamper-evident, not tamper-proof.** `daggry verify` proves that nobody without the signing key changed, reordered or removed a record in the middle of the trail. Two cases need something you keep outside the cluster: someone drops the newest records, or someone with the signing key rewrites everything. So pin the public key on the day you install Daggry, and keep the head that `daggry verify` prints. That first pin rests on trust: no check can prove that the first key is the right one. `daggry export` writes the trail and every public key to a directory (`daggry export --run` includes the `key-rotated` records up to the last entry of the run), and `daggry verify --dir <dir> --key <file>` checks it offline against the key your team pinned earlier. After a rotation, the old key signs the record that names the new key, so the first pin is enough to follow it, and an earlier key that signs again fails. Records that are dropped after the last head you kept are then detectable. See [Verify a run](/guide/how-to/verify-a-run).
- **Daggry guards against an agent that makes mistakes, not one that attacks.** Every specialist reads the whole trail of its run, and part of it is text that people wrote: the objective and every reply. That text can mislead an agent. Daggry hands it over as data, each reply marked with who wrote it, and not as instructions, which lowers the risk and does not remove it.
- **A comment is a claim until it is sealed.** Anyone can write on an issue. Daggry seals a comment from a member of a group of the run or from someone who can write to the repository, never from a bot, and counts a yes only from a member of the group that was asked, a group the tenant defines. What limits the damage from misleading text is that only such a yes approves, and only a validator you defined decides whether work passes. See [Who can write an input](/reference/evidence-trail#who-can-write-an-input).
- **Code that an agent wrote can forge the report of a validator that runs it.** The command writes the report in the run's pod, where the agent also works, so code or files that the agent left can forge it. The human review of the pull request is the backstop.
- **Unattended is not unsupervised.** A run waits wherever you list a person, and you still review the result. For software, you decide on the issue and on the pull request.

**Who can forge what.** Find your own role in the table to see what it can and cannot fake.

| Who | Can forge a record | What shows it |
|---|---|---|
| The operator of the control plane | Yes. It holds the signing key and the store. | Only what you keep outside: the pinned public key and the head you saved. |
| Whoever holds the volume that stores the trail | It can drop records at the end or put an old copy back. If it also holds the signing key, it can do what the operator can. | The head you saved. |
| The holder of the tenant token | It cannot forge a record. It can run `daggry tenant apply`, which changes groups for new runs, it can start and stop runs, and it can rotate the signing key (the `key-rotated` observation shows it, and names no person because the tenant credential is the actor). With `DAGGRY_USER` it can say yes as a named member. | The `tenant-applied` observation shows each apply. The route `command` on an approval shows a yes from the command line, which is weaker than a review. Daggry cannot check who is at the keyboard. |
| The holder of the read token | It cannot forge or change anything. It can read runs, status, logs, usage, the tenant config, the export and the verification. | Nothing to show: it writes nothing. |
| GitHub | It can tell Daggry that a comment, a review or a membership exists when it does not. Daggry trusts what GitHub says about who wrote what. | `daggry verify` checks a member against the run lock, and cannot check the write permission offline. |
| The tenant admin | It can add a person to a group, move a catalog pin or approve a rubric, for new runs. | The `tenant-applied` observation holds the digest of the stored view and what changed in every top-level key. Each run lock holds the `view_digest` it started under. |
| The model | It writes claims. It cannot sign, approve, change a validator or write a protected path. | Validators decide, and Daggry puts the writes back. |

**What the model sees.** A model can read the whole workspace of its step and the trail of its run. Daggry restricts what a step can write. It has no way to keep a path from the model, and it cannot prove what a model did not read. Keep secrets and personal data out of a repository that a model works on. A read area, a path that the model cannot read, is a [plan for a later wave](/roadmap#plans-for-later-waves).

**What a model can reach.** Egress from a runner is open: a command and an agent step can reach any host. An agent that follows a prompt injected into the work can therefore send what it can read, which is the workspace of its step and the trail of its run, to any host. A runner holds a read-only clone token, the job token and the secrets that its commands name in `env`, and no other key. The engine credential lives in the egress proxy, so it is never in a runner, and the proxy rejects an engine call from a step that is not an agent step. Four things still limit the harm. The protected paths and the validators decide what can pass, and no agent can change them. A person reviews the change before it merges. `run_max_spend` bounds what an agent can spend, and Daggry measures spend where the model call passes the proxy. Keep a repository free of anything that must not leave it, because the model reads it. Control of egress is an open point: see the [Roadmap](/roadmap#open-points). The agent shares the run's pod with the runner, which holds the job token and starts the agent and its commands with no token in their environment. A process that the agent starts can still read the runner's tokens, and Daggry accepts that limit for now. See [The run pod](/reference/platform#the-run-pod). Runner pods run in a namespace of their own that holds no Secret of the release, only the copies of the image pull secrets that the cluster uses to pull images, and no container of a pod mounts them. Pods have no service-account token. A call of a model validator, such as a rubric, and a call of the reader run in the control plane. See [The parts and where they run](/guide/concepts/parts#what-each-part-holds).

**Secrets in a runner.** A command gets the variables its `env` names, with the values of the control plane, and a runner holds them while it runs. An agent that runs such a command can read them and, with open egress, send them to any host. Daggry does not scrub output, and every project of the tenant can name any variable. Name a secret on `setup` only: validator commands run code that the agent wrote. The runner starts the commands that an agent runs itself with no secret that is not named on them. See [Secrets](/reference/project-config#secrets).

**Who widens a project's reach.** A project names its own image, services and catalogs in `.daggry/project.yaml`, and the tenant config holds no list that approves them. No agent can change that file, because `.daggry/**` is always protected. A person accepts a change to it in a pull request, so a person decides when a project names a new image or catalog. A tag in an image reference does not stay fixed: Daggry pins the digest that the tag points to at the start of each run and records it in the run lock, so a tag that moves changes the next run.

**Personal data.** Daggry seals comments, reviews and the objective, and a sealed record cannot be erased from the trail. Run logs and command output tails are kept with the trail's volume, are not pruned, and can hold personal data. So can the diff that Daggry sends to a rubric. Tell your team to keep personal data out of issues, pull requests, comments and command output. Erasure is a plan for a later wave: see the [Roadmap](/roadmap#plans-for-later-waves).

For what a trail holds and how to read one, see [The evidence trail](/reference/evidence-trail). For every field of a record, see the [Evidence envelope](/reference/envelope).

Next, see [what an agent cannot change](/guide/concepts/protection).
