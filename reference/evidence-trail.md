# The evidence trail

*Reference*

The evidence trail is every record of a tenant, signed and linked in order. A run's part of it is what the run leaves behind: one sealed record for each thing that happened. This page says what is in the trail, how the records are ordered, what points at what, and which facts code computes from it. Read it if you read a trail, write a validator or a judge, or build a tool that checks one. For why a sealed record can be trusted, read [Why you can trust a run](/guide/concepts/trust).

Nothing else decides anything in Daggry. A judge, a threshold, a specialist, a person who approves and `daggry verify` all read the same records.

## What is in the trail

A trail holds ten kinds of record. Code seals every one of them: no agent and no person writes the trail. The table lists the kinds by what causes each.

| Caused by | Kind | What it is | Sealed when |
|---|---|---|---|
| The start of a run | `run-lock` | What the run pinned: the workflow, the order of its steps, every name it resolved, and the groups with their members. | The run starts. Always the first record. |
| | `work-item` | The objective: what was asked, and who or what asked. | The run starts. Always the second record. |
| A step's work | `spec` | What the work must achieve. | An agent step that produces `spec@1` hands one in, or a person hands one in as a run input. |
| | `plan` | How the work is built and proved: the criteria. | An agent step that produces `plan@1` hands one in. |
| | `change` | A version of the workspace and the paths that changed. | A step that produces `change@1` changed the workspace. |
| A step's `approvals` | `measurement` | What one validator reported on one version. | A validator in the list runs. |
| | `verdict` | What one judge decided: `pass`, `fail` or `error`, with facts. | A judge in the list decides, or the default judge decides over the validators before it. |
| | `approval` | A person's yes, bound to the digest of one version. | A member of the group that is asked says yes. Also when a person grants a stuck step one more allowance, or opens a frozen path. |
| The thread | `input` | Something said in the thread, as written. | A person who can write to the repository comments, an agent posts in the thread, or Daggry reports something, such as the reason a merge failed. |
| Code | `observation` | Something that happened: an effect delivered, a threshold decided, a path was put back, a step will run again, a step used its attempts or failed, or a wait expired. | An effect step delivers, a threshold in `approvals` decides, or code steps in. |

Two more things are in a trail, and neither is an eleventh kind of Daggry's own.

- **A body of an extension kind.** A step that produces a kind your project or a catalog defines, such as `review`, hands in a body. Daggry seals it as a record of that kind. See [Extension kinds](/reference/kinds#extension-kinds).
- **A version of a fact kind.** What an effect delivers, such as a pull request, is a kind too: `pull_request@1`. Its version in the trail is the `observation` that the effect step seals. See [Fact kinds](/reference/kinds#fact-kinds).

Which records a run holds follows from its workflow. For the exact records of each step, with counts and conditions, see [What each step seals](/reference/workflow-schema#what-each-step-seals). For the fields of each kind, see [Artifact kinds](/reference/kinds).

## Two orders: time and lineage

Every record sits in two orders, and they answer different questions. The table names them.

| Order | Field | Answers | Covers |
|---|---|---|---|
| Time | `prev` | What was sealed just before this record? Has anything been changed, reordered or removed? | Every record of your tenant, in one chain. |
| Lineage | `parents` | What does this record build on? What caused it? | The records of one run. |

`prev` is mechanical: each record links to the one sealed before it, whatever its kind, and the signature covers the link. `parents` carries meaning: a record names the digests of the records it builds on. A plan sealed at 22:10 can have a `prev` that belongs to another run, while its `parents` are the spec and the reply it answers.

For how a link and a digest are computed, see [Chain link](/reference/envelope#chain-link).

## What points at what

Lineage lets you walk backwards from any record to its causes: from a merge to the change, from the change to the reply behind it, from the plan to the spec and the issue.

<TrailLineage />

The diagram shows each kind and the records it names in `parents`. The table gives the same map.

| Kind | Its parents |
|---|---|
| `run-lock`, `work-item` | None. They start the run. |
| `spec`, `plan`, a body of an extension kind | The latest version of each kind its step consumes. Then the version before it of its own kind, if there is one. Then every input sealed since. |
| `change` | The same. For a step that amends the change, the change before it is one of the versions it consumes. |
| A run input, such as a `spec` a person hands in | The work item. |
| `input` | The version it answers. For a reply from the group that is asked, that is the version in question. For any other input, it is the latest sealed spec, plan or change when it arrived, or the work item before the first. |
| `measurement` | The version it measured. None for a measurement of the baseline. |
| `verdict` | The version it judges, first. Then the measurements it decided from, and the version of each kind its judge also reads, such as the plan for `coverage@1`. |
| `approval` | The one version it approves. For a grant to a stuck step: the version the step last failed on. For an unfreeze grant: the latest change. For a yes to a workflow that a model wrote: the run lock. |
| `observation`, event `effect-delivered` | The versions its effect step consumes. The record is itself the version of the fact kind the effect delivers. |
| Any other `observation` | What it concerns: the change a threshold read, the new version that made a step stale, the latest change for a path put back. |

Three rules make the map useful.

- **What a step consumed is what its work builds on.** The `consumes` of a step names kinds, and the latest version of each is a parent of what the step produces. A first version whose step consumes nothing names the work item.
- **A new version names what caused it.** `spec-2` names `spec-1` and the reply that came between them. So the conversation is in the lineage: from any version you can walk back to the words that led to it.
- **Code fills `parents`.** A specialist hands in a body and nothing else. It cannot claim a parent it did not have, or leave one out.

For the id of each kind, see [Who seals what](/reference/kinds#who-seals-what).

## One run, record by record

This is one run of `issue_to_pr`, the workflow in [A worked example](/reference/workflow-schema#a-worked-example), for the issue in [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr). The run is illustrative.

<TrailTimeline />

The diagram lists the records from top to bottom in the order they were sealed, with who caused each and what each names as its parents.

Three things in this run are worth finding in the diagram.

- **The work goes back once.** At `merge`, the maintainer's reply is not a yes. It is sealed as an input, and `dev` seals `change-5`, which names `change-4` and the replies since.
- **Two steps run again.** `open` and `code_review` had used `change-4`. Daggry seals a `step-stale` observation for each, updates the pull request and seals a second review.
- **The yes is about the last version.** The maintainer's approval is bound to the digest of `change-5`, and the merge delivers from `change-5`.

## Fact classes

A step passes because of what code can check, never because of what an agent says about its own work. To keep the two apart, every field of every record has one of three classes or none. The table lists them.

| Class | Meaning | A pass can rest on it |
|---|---|---|
| `claimed` | An agent or a person wrote it. | No. |
| `derived` | Code computed it from sealed records. | Yes. |
| `judged` | The answer of a [rubric judge](/reference/judges#rubric-judge), with citations that code confirmed. | Only once a person has approved the rubric. |
| none | The schema gives the field no class. | No. |

The table says what each sort of entry in `approvals` reads.

| Entry | Reads |
|---|---|
| A validator | The work itself, on a clean copy. Its report becomes a `measurement`, and every field Daggry fills in it is `derived`. |
| A judge | The trail. It can read a `claimed` field as data, such as the criteria of a plan, but its verdict rests on what code derived. `coverage@1` reads the criteria and passes only on the findings of a validator. |
| A threshold | `derived` facts only: the [facts of a change](#derived-facts). |
| An approver | Everything. An approver is a person, and their yes is their own act. |

The words of an input, the summary of a spec and the text of a review are `claimed`. They inform an agent and a person, and no code decides from them. The class of every field of every kind is in [Fact classes by kind](/reference/kinds#fact-classes-by-kind). For the entries of `approvals`, see [Approvals](/reference/approvals).

## Derived facts

Code computes some facts from the records, so that a rule can rest on them and a reader can check them. This section lists the facts of a change and says what "passed" means for a version.

### The facts of a change

A [threshold](/reference/approvals#thresholds) never reads what an agent reports about its change. It reads facts that code computes from the sealed changes of the run. The table lists them.

| Fact | Type | Value | Read by the key |
|---|---|---|---|
| `change.files` | integer | The paths the run has changed against the baseline. | `files_max` |
| `change.lines` | integer | The lines the run has added and removed against the baseline. | `lines_max` |
| `change.within.<area>` | boolean | Every changed path is inside the area of that name in the project config. | `within` |
| `change.outside.<area>` | boolean | No changed path is inside the area of that name. | `outside` |
| `change.restored` | integer | The put-backs of the run: every time Daggry put a path back, of a protected or a frozen path alike. | `restored_max` |

A `within` or an `outside` that lists several areas is computed over all of them together. Each time a threshold decides, Daggry seals an `observation` with the event `threshold-held` or `threshold-missed` and every fact it read, with its value. So the trail shows why a change passed with no person, or why a person was asked. See [daggry/observation@1](/reference/kinds#daggry-observation-1).

### What passed means

A verdict and an approval hold for one digest: the digest of the version they were sealed against. Nothing carries over to another version.

- **A new version starts with nothing.** When a step seals a new version of a kind, every verdict and approval on the older digest is superseded. The entries of `approvals` run again on the new digest.
- **A step has passed** when the latest version of every kind it produces is sealed, and every entry of its `approvals` has passed on the digest it judges. See [When a step passes](/reference/workflow-rules#when-a-step-passes).
- **A version that did not change keeps what it has.** When a step that produces two kinds seals only one of them again, the other keeps its version, its verdicts and its approvals.
- **Only a person's act creates an approval.** Daggry seals one only for a yes from a member of the group that is asked, in the thread, or from a person who runs `daggry approve`. A specialist, a person outside the group and code can never approve. A grant to a stuck step and an [unfreeze grant](/reference/protected-paths#unfreeze-grant) are sealed as approvals too, and neither approves a version.

### Superseded approvals

An approval is never removed and never moves. It stays bound to the digest it approved. When a later version of that kind is sealed, the approval is superseded: it still proves that a person approved the earlier version, and it says nothing about the new one.

`daggry logs` shows this. After each approval it prints what was approved and, when a later version exists, which version superseded it.

```text
evidence/spec@1 spec-1 control 2019b48c668e
evidence/approval@1 approval-1 control 77c0d41e9a02 spec-1 superseded-by:spec-2
evidence/spec@1 spec-2 control 8a31f0c5d7e4
```

These lines are from a run of `feature_in_the_open`, whose first step produces a spec and a plan, and whose approver decides on both. See [What a decider judges](/reference/approvals#what-a-decider-judges). The design owner approved the spec and asked for a change to the plan. The specialist sealed a new plan, and it sealed the spec again too. So nobody has approved `spec-2`: the approval names `spec-1`, and the design owner is asked about the spec again. Had the specialist left the spec as it was, `spec-1` would still be the latest spec, and its approval would stand.

An approval of `spec-2` would print `spec-2` and nothing after it. Superseded is how a reader shows a record. It is not a kind and not a field.

## Who can write an input

Every step can read the whole trail, so it matters whose words are in it. Three sources can cause an input: a person who comments, an agent that posts in the thread, and Daggry itself. Daggry seals a comment only after it has checked who wrote it, and stamps the input with a `tier`. The table lists the four tiers.

| `tier` | Who | Checked how | Can |
|---|---|---|---|
| `approver` | A member of a group the run pinned, who can write to the repository. | Their identity on the channel, against the people and groups in the run lock. The write permission, for every comment. | Approve when their group is asked. Answer an agent's question, open a frozen path and hand in a run input. Start a run when their group is in the workspace's `start` list. |
| `writer` | Anyone else who can write to the repository. | The write permission, for every comment. | Be heard. Never approve. |
| `specialist` | An agent that posts in the thread. | The step that ran it. | Inform. Never approve. |
| `code` | Daggry itself, for example with the reason a merge failed. | Nothing to check: no agent can write it. | Inform the next step. |

A comment from anyone else, or from a bot, is ignored. It is sealed as nothing, so no specialist ever reads it.

An agent causes an input when it posts in the thread, tier `specialist`. The one exception is a question that makes the run wait, which seals nothing. A review that later steps use is not an input: the reviewing step produces it as a kind of its own, such as `review`. For the rules of the thread, see [Comments and approvals](/reference/conversation#who-daggry-listens-to).

::: warning Limits
The objective and every input are text that people wrote, and every specialist reads them. Daggry hands them to a specialist as data, each input with its tier, and not as instructions. That lowers the risk that text misleads an agent, and it does not remove it: a writer's comment can still steer a draft the wrong way. What holds whatever the text says: only a person's act approves, only code decides what passes, and no agent can change its validators, its specialist's folder or its limits. See [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).
:::

## How daggry verify walks the trail

`daggry verify` checks the trail on your own machine in both orders. The list gives its steps.

1. **Fetch.** It fetches every record of your tenant and the public half of each signing key.
2. **Walk the chain.** For each record, in order, it recomputes the link from `prev`, the digest from the content, and checks the signature. It stops at the first mismatch.
3. **Check the stored files.** It hashes each stored file that a record points at, such as the workflow of a run.
4. **Walk the lineage.** It checks that every digest in `parents` names a record sealed earlier in the trail.
5. **Check who approved.** For each approval, it checks that the author is a member of the group the approval names, as the run lock of the same run pinned it. For an approval that names no group, such as an unfreeze grant, it checks that the author is a member of a group the run pinned.

The command does not run a validator again and does not decide a verdict again. It proves that the records are the ones Daggry sealed, in that order, and that every approval came from someone who could approve when the run started. For the task and the messages, see [Verify a run](/guide/how-to/verify-a-run) and [Verification errors](/reference/envelope#verification-errors).

## Next steps

The list names the pages to read next.

- For the records each step seals, see [What each step seals](/reference/workflow-schema#what-each-step-seals).
- For the fields of each kind, see [Artifact kinds](/reference/kinds).
- For what must pass on a step, see [Approvals](/reference/approvals).
- For the envelope, the digest and the signature, see [Evidence envelope](/reference/envelope).
- For reading a trail after a run, see [Verify a run](/guide/how-to/verify-a-run).
