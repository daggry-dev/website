# The evidence trail

The evidence trail is every record of a tenant, signed and linked in order. A run's part of it is one sealed record for each thing that happened. To learn why you can trust a sealed record, read [Why you can trust a run](/guide/concepts/trust).

Nothing else decides anything in Daggry. Every validator, every specialist, every person who approves and `daggry verify` read the same records.

## What is in the trail

A trail holds ten kinds of record. Code seals every one of them: no agent and no person writes the trail. Find a kind by what causes it.

| Caused by | Kind | What it is | Sealed when |
|---|---|---|---|
| The start of a run | `daggry/work_item` | The objective: what was asked, who asked it at which tier, and which run it follows. | The run is accepted. Always the first record. |
| | `daggry/run_lock` | What the run pinned: the workflow, the order of its steps, every reference it resolved, the groups with their members, who started the run and by which rule, the baseline, the limits and the digest of the tenant view. | The first job of the run starts. Only `run-parked`, `run-stopped` and `run-refused` can come before it. |
| A step's work | `daggry/spec` | What the work must achieve. | An agent step that produces `daggry/spec` hands one in, or a person hands one in as a run input. |
| | `daggry/plan` | How the work is built and proved: the criteria. | An agent step that produces `daggry/plan` hands one in. |
| | `daggry/change` | A version of the workspace and the paths that changed. | A step that produces `daggry/change` changed the workspace. |
| A step's `approvals` | `daggry/measurement` | What one validator reported on one version. | A command validator in the list runs. |
| | `daggry/verdict` | What one validator decided: `pass`, `fail` or `error`, with facts. | A limit, a model validator or a shipped validator in the list decides. |
| | `daggry/approval` | A person's yes, bound to the digest of one version. | A member of the group that is asked says yes, by a review, a reply or `daggry approve`. Also when a person grants a stuck step one more allowance, or opens a frozen path. |
| The thread | `daggry/input` | Something said in the thread, as written, with where it came from. | A person who can write to the repository comments, reviews or edits the issue, an agent posts in the thread, or Daggry reports the reason a merge failed. |
| Code | `daggry/observation` | Something that happened: an effect delivered, a path was put back, a step will run again, a try failed, a step used its attempts, a wait expired, an engine did not answer, a run was parked, stopped or refused, a try or a call spent something, a group was asked, a merge was blocked, a tenant config was applied, a signing key was rotated, or a trigger skipped or refused a start. | An effect step delivers, or code steps in. |

Two more things are in a trail, and neither is an eleventh kind of Daggry's own.

- **A body of a kind of your own.** A step that produces a kind your project or a catalog defines, such as `project/review`, hands in a body. Daggry seals it as a record of that kind. See [Kinds of your own](/reference/kinds#kinds-of-your-own).
- **A version of a fact kind.** What an effect delivers, such as a pull request, is a kind too: `daggry/pull_request`. Its version in the trail is the `observation` that the effect step seals. See [Fact kinds](/reference/kinds#fact-kinds).

Which records a run holds follows from its workflow. For the exact records of each step, with counts and conditions, see [What each step seals](/reference/workflow-schema#what-each-step-seals). For the fields of each kind, see [Artifact kinds](/reference/kinds).

## Two orders: time and lineage

Every record sits in two orders that answer different questions. Use time to check that nothing was changed, and lineage to find what caused a record.

| Order | Field | Answers | Covers |
|---|---|---|---|
| Time | `prev` | What was sealed just before this record? Has anything been changed, reordered or removed? | Every record of your tenant, in one chain. |
| Lineage | `parents` | What does this record build on? What caused it? | The records of one run. |

`prev` is mechanical: each record links to the one sealed before it, whatever its kind, and the signature covers the link. `parents` carries meaning: a record names the digests of the records it builds on. A plan sealed at 22:10 can have a `prev` that belongs to another run, while its `parents` are the spec and the reply it answers.

For how a link and a digest are computed, see [Chain link](/reference/envelope#chain-link).

## What points at what

Lineage lets you walk backwards from any record to its causes: from a merge to the change, from the change to the reply behind it, from the plan to the spec and the issue.

<TrailLineage />

| Kind | Its parents |
|---|---|
| `daggry/work_item`, `daggry/run_lock` | None. They start the run. |
| `daggry/spec`, `daggry/plan`, a body of a kind of your own | The latest version of each kind its step consumes. Then the version before it of its own kind, if there is one. Then every input sealed since. |
| `daggry/change` | The same. For a step that amends the change, the change before it is one of the versions it consumes. |
| A run input, such as a `daggry/spec` a person hands in | The work item. |
| `daggry/input` | The version it answers. For a reply from the group that is asked, that is the version it was asked about. For any other input, it is the latest sealed spec, plan or change when it arrived, or the work item before the first. |
| `daggry/measurement` | The version it measured. None for a measurement of the baseline. |
| `daggry/verdict` | The version it decides on, first. Then the measurements it decided from, and the version of each kind its validator also reads, such as the plan for `daggry/coverage`. |
| `daggry/approval` | The one version it approves. For a person's answer to a limit that did not hold: that version, then the limit's verdict. For a grant to a stuck step: the version the step last failed on. For an unfreeze grant: the latest change. For a yes to a workflow that a model wrote: the run lock. |
| `daggry/observation`, event `effect-delivered` | The versions its effect step consumes. The record is itself the version of the fact kind the effect delivers. |
| Any other `observation` | What it concerns: the new version that made a step stale, the latest change for a path put back. |

Three rules make the map useful.

- **What a step consumed is what its work builds on.** The `consumes` of a step names kinds, and the latest version of each is a parent of what the step produces. A first version whose step consumes nothing names the work item.
- **A new version names what caused it.** `spec-2` names `spec-1` and the reply that came between them. So the conversation is in the lineage: from any version you can walk back to the words that led to it.
- **Code fills `parents`.** A specialist hands in a body and nothing else. It cannot claim a parent it did not have, or leave one out.

For the id of each kind, see [Who seals what](/reference/kinds#who-seals-what).

## How a run ends

A run that ends seals exactly one observation that says how. Read that record first when you ask why a run stopped.

| The run ends | The observation |
|---|---|
| `failed` | `attempts-exhausted` (reason `failed` or `code`), `spend-exceeded`, `parking-expired`, `run-timeout`, `run-refused`, `head-changed` or `base-conflict`. |
| `stopped` | `run-stopped` with its reason, or `wait-expired`. |
| `succeeded` | None. The last step seals its own records. |

A revert run that merges adds one more record, `reverted-by`, to the trail of the run it reverted. A `step-failed` observation is the failure of one try of a job, with the number of the try. It ends a run only in the cases of [How a run ends](/reference/kinds#how-a-run-ends). For every event and field, see [`daggry/observation`](/reference/kinds#daggry-observation).

## One run, record by record

Follow one run of `issue_to_pr`, the workflow in [A worked example](/reference/workflow-schema#a-worked-example), for the issue in [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr). The run is illustrative.

<TrailTimeline />

Look for three things in this run.

- **The work goes back once.** At `merge`, the maintainer's reply is not a yes. It is sealed as an input, and `dev` seals `change-5`, which names `change-4` and the replies since.
- **Two steps run again.** `open` and `code_review` had used `change-4`. Daggry seals a `step-stale` observation for each, updates the pull request and seals a second review.
- **The yes is about the last version.** The maintainer's approval is bound to the digest of `change-5`, and the merge delivers from `change-5`.

## Fact classes

A step passes because of what a validator decides on, never because of what an agent says about its own work. To keep the two apart, every field of every record has one of three classes or none. Check the last column before you rest a pass on a field.

<FactClasses />

| Class | Meaning | A pass can rest on it |
|---|---|---|
| `claimed` | An agent, a person or an engine module reported it. | No. |
| `derived` | Code computed it from sealed records. | Yes. |
| `assessed` | The answer of a [model validator](/reference/validators#a-model-validator), with citations that code confirmed. | Only once a person has approved the rubric. |
| none | The schema gives the field no class. | No. |

What a validator reads decides what it can rest on.

| Validator | Reads |
|---|---|
| A command validator | The work itself, on a clean copy. Its report becomes a `measurement`, and every field Daggry fills in it is `derived`. |
| A model validator | The trail. Its verdict rests on the model's answer, which is `assessed` and counts once a person has approved the rubric. |
| A shipped validator | The trail. It can read a `claimed` field as data, such as the criteria of a plan, but its verdict rests on what code derived. `daggry/coverage` reads the criteria and passes only on the findings of a command validator. |
| A limit | `derived` facts only: the [facts of a change](#the-facts-of-a-change) and the numbers of a measurement. |
| A person validator | Everything. The yes is the person's own act. |

The words of an input, the summary of a spec and the text of a review are `claimed`. They inform an agent and a person, and no code decides from them. One field is `claimed` by a part of Daggry and not by an agent: the `amount` of a `usage` record, which the engine module reports. Code sums the amounts, and a spend limit rests on that sum, so the limit is as exact as the engine module's report. A [rubric](/reference/validators#a-model-validator) counts only once its digest is in the tenant's `rubrics`, and a person chose it. The class of every field of every kind is in [Fact classes by kind](/reference/kinds#fact-classes-by-kind). For the validators in `approvals`, see [Approvals](/reference/approvals).

## Derived facts

Code computes some facts from the records, so that a rule can rest on them and a reader can check them.

### The facts of a change

A [limit](/reference/validators#a-limit) never reads what an agent reports about its change. It reads facts that code computes from the sealed changes of the run. Read a fact with the `fact` key of a limit.

| Fact | Type | Value | Read by `fact` |
|---|---|---|---|
| `change_files` | integer | The paths the run has changed against `base`. | `files` |
| `change_lines` | integer | The lines the run has added and removed against `base`. | `lines` |
| `change_files_in` | integer | The changed paths that are inside the areas named in `in`. | `files` with `in` |
| `change_files_not_in` | integer | The changed paths that are outside the areas named in `not_in`. | `files` with `not_in` |
| `change_restored` | integer | The put-backs of the run: every time Daggry put a path back, of a protected or a frozen path alike. | `restored` |

`base` is the default-branch head that the latest change was last merged with, so a path that came in from the default branch is never counted. A limit seals one `verdict`, so the trail shows why a change passed with no person, or why a person was asked.

### What passed means

A verdict and an approval hold for one digest: the digest of the version they were sealed against. Nothing carries over to another version.

- **A new version starts with nothing.** When a step seals a new version of a kind, every measurement, verdict and approval on the older digest is superseded. The validators in `approvals` run again on the new digest.
- **A step has passed** when the latest version of every kind it produces is sealed, and every validator in its `approvals` has passed on that digest. See [When a step passes](/reference/workflow-rules#when-a-step-passes).
- **A limit with `else` can be answered by a person.** A `fail` verdict of a limit with `else` is answered by an approval on the same digest whose `validator` is the limit's `else`. The approval names the verdict among its `parents`. An `error` verdict is never answered: the work goes back.
- **A version that did not change keeps what it has.** When a step that produces two kinds seals only one of them again, the other keeps its version, its verdicts and its approvals.
- **Only a person's act creates an approval.** Daggry seals one only for a yes from a member of the group that is asked: an approving review, a reply to Daggry's latest request, or `daggry approve` with the digest. A specialist, a person outside the group and code can never approve. A grant to a stuck step and an [unfreeze grant](/reference/protected-paths#unfreeze-grant) are sealed as approvals too, and neither approves a version.

### Superseded approvals

An approval is never removed and never moves. It stays bound to the digest it approved. When a later version of that kind is sealed, the approval is superseded: it still proves that a person approved the earlier version, and it says nothing about the new one.

`daggry logs` shows this. After each approval it prints what was approved and, when a later version exists, which version superseded it.

```text
daggry/spec spec-1 control 2019b48c668e
daggry/approval approval-1 control 77c0d41e9a02 spec-1 superseded-by:spec-2
daggry/spec spec-2 control 8a31f0c5d7e4
```

These lines are from a run of `feature_in_the_open`, whose first step produces a spec and a plan, and whose person validator decides on both. See [What a validator decides on](/reference/validators#what-a-validator-decides-on). The design owner approved the spec and asked for a change to the plan. The specialist sealed a new plan, and it sealed the spec again too. So nobody has approved `spec-2`: the approval names `spec-1`, and the design owner is asked about the spec again. Had the specialist left the spec as it was, `spec-1` would still be the latest spec, and its approval would stand.

An approval of `spec-2` would print `spec-2` and nothing after it. Superseded is how a reader shows a record. It is not a kind and not a field.

## The tenant config in the trail

A run depends on the tenant config as well as on its own files, so the trail holds the config too. Each `daggry tenant apply` seals a `tenant-applied` observation. The tenant credential is the actor, so the record names no person. Daggry stores the resolved view of the config as a blob. The observation names its digest in `config_digest`, and its `changes` list covers every top-level key of the config. `daggry key rotate` seals `key-rotated` in the same way. Both belong to the tenant, not to a run. Each run lock holds the digest of the view the run started under in `view_digest`. So you can tell which groups, limits, engines and registries a run worked under, and `daggry verify` re-hashes the stored view like any other stored file. An apply during a run changes nothing for that run. A trigger that skips or refuses a start seals `start-skipped` or `start-refused` in the tenant, so a start that did not happen has a record too.

## Who can write an input

Every step can read the whole trail, so it matters whose words are in it. Three sources can cause an input: a person who comments, an agent that posts in the thread, and Daggry itself. Daggry seals a comment only after it has checked who wrote it, and stamps the input with a `tier`. The tier sets what the input can do.

The tiers are `member`, `writer`, `specialist` and `code`. For who each tier is, how Daggry checks it and what it can do, see [Who Daggry listens to](/reference/conversation#who-daggry-listens-to). A comment from anyone else is ignored and sealed as nothing.

::: warning Limits
The objective and every input are text that people wrote, and every specialist reads them. Daggry hands them to a specialist as data, each input with its tier, and not as instructions. That lowers the risk that text misleads an agent, and it does not remove it: a writer's comment can still steer a draft the wrong way. What holds whatever the text says: only a person's act approves, only your validators decide what passes, and no agent can change its validators, its specialist's folder or its limits. See [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).
:::

## How daggry verify walks the trail

`daggry verify` checks the trail on your own machine in both orders. The check starts from a public key that you pinned. Take that first pin on the day you install Daggry: it rests on trust, and it is the limit of what a verifier can prove.

1. **Fetch.** It fetches every record of your tenant and the public half of each signing key.
2. **Walk the chain.** For each record, in order, it recomputes the link from `prev`, the digest from the content, and checks the signature. A `key-rotated` record is signed by the old key and carries the new public key. After it, every entry must be signed by the key it names, and an earlier key that signs again fails. It stops at the first mismatch.
3. **Check the stored files.** It hashes each stored file that a record points at. Four fields name one, and no other field does: `workflow_digest` and `view_digest` of the run lock, `diff_digest` of a change, and `config_digest` of `tenant-applied`.
4. **Walk the lineage.** It checks that every digest in `parents` names a record sealed earlier in the trail.
5. **Check who approved.** For each approval, it checks that the author is a member of the group the approval names, as the run lock of the same run pinned it. For an approval that names no group, such as an unfreeze grant, it checks that the author is a member of a group the run pinned. For a run that a group started, it checks in the same way that `start.by` is a member of one of the groups in `start.groups`. A start by write access is a fact that the control plane read from GitHub and sealed: `daggry verify` cannot check it offline.

The command does not run a validator again and does not decide a verdict again. It proves that the records are the ones Daggry sealed, in that order, and that every approval came from someone who could approve when the run started. With `--run <run-id>` it checks every step for the records of that run, and the chain links between the entries of that run only: it does not check the links to the entries of other runs. With `--dir <dir> --key <file>` it reads an export and checks the signatures against a public key that you pinned earlier. `daggry export --run <run-id> <dir>` writes the records of one run, so an auditor can check one run offline without the rest of the trail. A walk of one run cannot show that records of other runs were dropped. A full walk against a head you kept can. It prints the head, the link of the newest entry it checked: keep it, because records that are dropped after the last head you kept can then be detected. See [`daggry verify`](/reference/cli#daggry-verify). For the task and the messages, see [Verify a run](/guide/how-to/verify-a-run) and [Verification errors](/reference/envelope#verification-errors).

## Next steps

Next, look up what you write in a workflow in [Workflow file](/reference/workflow-schema).
