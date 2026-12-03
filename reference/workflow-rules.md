# Workflow rules

*Reference*

A workflow file says what depends on what, and Daggry works out the rest: the order of the steps, where work goes when it does not pass, which steps run again and when the repetition stops. This page gives those rules, every load error and what `daggry check` prints. Read it when a run is refused, when a step runs in an order you did not expect, or when you write a tool that produces workflows. For the keys of the file, see [Workflow file](/reference/workflow-schema).

A refused workflow starts no run, so it seals nothing. An accepted one is pinned: the run's first record, the run lock, holds the digest of the workflow text, and the trail shows which file every step followed.

The examples on this page are illustrative.

## Where a workflow comes from

A workflow lives in one of two places. The table lists them.

| Place | Referred to as | How |
|---|---|---|
| The project | A bare name, such as `issue_to_pr` | The file `.daggry/workflows/issue_to_pr.yaml` in the repository. |
| A catalog | A published name, such as `issue_to_pr@2` | An entry of the catalog's `workflows`. See [Catalog](/reference/catalog). |

Four rules hold in both cases.

- **The file is read from the baseline.** A run reads the workflow from the version of the repository it started from. Nothing a step writes during the run changes it, and `.daggry/**` is protected.
- **The digest is pinned.** The run lock holds the digest of the text. A workflow never changes during a run.
- **The tenant allows it.** A workspace can run only the workflows in `projects.<workspace>.workflows.allowed` of the [Tenant config](/reference/tenant-config#projects).
- **A workspace never assigns itself a workflow.** A trigger does, or the person who starts the run with `daggry run --workflow <name>`. That person must be a member of a group in the workspace's `start` list. See [CLI](/reference/cli).

## YAML subset

The loader reads a strict subset of YAML, so a file means one thing only. The project config, the catalog and the tenant config use the same subset. The table lists what the loader refuses.

| Construct | Result |
|---|---|
| Anchor `&name`, alias `*name` | Refused. |
| Tag `!tag` or `!!tag` | Refused. |
| Merge key `<<:` | Refused. |
| Duplicate mapping key | Refused. |
| The same characters inside a quoted or block scalar | Data. They load. |

Two more rules hold for a workflow file.

- **Every string is quoted.** The loader refuses `uses: agent@1` and accepts `uses: "agent@1"`. The published JSON Schema cannot check quoting, so a file can fit the schema and still be refused.
- **Every object is closed.** A key that [Workflow file](/reference/workflow-schema) does not define is refused, unless it is an [extension key](#extension-keys-in-a-workflow).

## Order

Nobody writes the order of the steps. Daggry derives it from `consumes` and `produces`, and `daggry check` prints it. The short form is enough for most files: **a step runs when the kinds it consumes exist.**

For each kind, a step is its creator, an amender or a reader. The table defines the three.

| Role | The step | Example in the file after the table |
|---|---|---|
| Creator | Produces the kind and does not consume it. A run input stands as the creator of its kind. | `build` creates `change@1`. |
| Amender | Consumes and produces the kind. | `address` amends `change@1`. |
| Reader | Consumes the kind and does not produce it. | `open`, `code_review` and `merge` read `change@1`. |

This workflow, `feature_in_the_open`, designs a feature, builds it on a draft pull request and addresses a review before the merge.

```yaml
format: "daggry/workflow@1"
workflow:
  name: "feature in the open"
  purpose: "Design a feature, build it on a draft pull request and address an independent review before merging."
  inputs:  ["work_item@1"]
  outputs: ["merge_commit@1"]
  steps:
    design:
      uses: "agent@1"
      lead: "software_architect"
      consumes: ["work_item@1"]
      produces: ["spec@1", "plan@1"]
      approvals: ["plan_size", "design_owner"]
    build:
      uses: "agent@1"
      lead: "developer"
      consumes: ["plan@1"]
      produces: ["change@1"]
      approvals: ["devgate@3"]
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
    code_review:
      uses: "agent@1"
      lead: "code_reviewer"
      consumes: ["change@1", "pull_request@1"]
      produces: ["review"]
    address:
      uses: "agent@1"
      lead: "developer"
      consumes: ["plan@1", "change@1", "review"]
      produces: ["change@1"]
      approvals: ["devgate@3", "coverage@1"]
    merge:
      uses: "merge_pull_request@1"
      consumes: ["change@1", "pull_request@1"]
      produces: ["merge_commit@1"]
      approvals: ["no_migrations", "human@3"]
```

The rules, in the order Daggry applies them:

1. **One creator, one chain of amenders.** A kind has one creator. Its amenders run after the creator, one after the other, each on the version of the one before.
2. **A step needs the steps that make what it consumes.** Step B needs step A when B consumes a kind that A created, or when B is the next amender after A. If A needs a third step, B needs that step too.
3. **A reader runs after the last amender.** A reader reads the final version of the kind.
4. **Unless a later amender needs the reader.** Then the reader runs just before the first amender that needs it. In other words: a reader reads the last version that was not made with the reader's own output.
5. **Steps that nothing orders run as written.** File order only breaks a tie. A tie never changes which version a step reads.
6. **One step runs at a time.** Each step runs once. It runs again only through [rework](#rework) or as a [stale step](#stale-steps).

In the example the steps run in this order: `design`, `build`, `open`, `code_review`, `address`, `merge`.

- `address` consumes `review`, so it needs `code_review`. `code_review` consumes `pull_request@1`, so it needs `open`.
- By rule 4, `open` and `code_review` read the version of the change that `build` made, and they run before `address`.
- `merge` reads the version that `address` made.

The pull request opens early only because `code_review` consumes it. Without `"pull_request@1"` in that step's `consumes`, the pull request would open after `address`. The file does not say this in words. `daggry check` prints the order and, for every reader, whose version it reads. See [The resolved view](#the-resolved-view).

::: details When the order cannot be derived
Four load errors come from these rules.

| Error | Cause | Remedy |
|---|---|---|
| `two-creators` | Two steps produce a kind and neither consumes it. | Let the later step also consume the kind. It then amends it. |
| `parallel-amend` | Two amenders of a kind with no order between them. Two steps that both consume and produce `change@1` and share no other kind are refused this way: the order they are written in does not count. | Let the later one consume a kind that only the earlier one produces. Where the earlier one produces no other kind, let it also produce a kind of your project, or split the work into two runs. |
| `cycle` | The needs of rule 2 form a circle. | Remove one of the `consumes` entries on the circle. |
| `ambiguous-order` | Rules 3 and 4 place two readers in a circle. This happens only when two amended kinds feed each other's readers. The message names the readers. | In the `consumes` of the amender that should come later, list the kind the reader produces. The need is then direct. When the readers truly need each other's result, no edit helps: split the work into more steps. |
:::

## When a step passes

Later steps can use what a step made only after the step has passed. A step passes when both of these hold.

- The latest version of every kind in `produces` is sealed.
- Every entry of `approvals` has passed on the digest it judges.

A step with no `approvals` passes when it seals. A try is one run of the step, whether or not it seals a version. So a try that seals only some of its kinds, or none, counts as an attempt, and the step tries again. For how the entries of `approvals` run, see [Approvals](/reference/approvals#order).

## Rework

When something in `approvals` does not pass, the work goes back to the step that produced the judged version. This is rework. The agent gets the findings and what people said, and seals a new version. Each try counts against the step's `attempts`.

A reply from the group that was asked counts the same way: a reply that is not a yes is input, and where an agent can take it, it is a request for rework. So a person can always ask a question without ending a run. A comment from anyone else who can write to the repository is input and no more.

The table says where the work returns.

| The version that did not pass was produced by | The work returns to |
|---|---|
| An agent step | That step. |
| An effect step, which produces no work of its own | The step that produced the change the effect delivers from. |
| A command step | The nearest agent step before it among the steps that made the kind. The amenders after that agent run again. |
| A command step with no agent step before it | Nowhere. A code non-pass fails the run. A person's reply is only input, and the wait continues until a yes, a stop or the wait limit. |

Three more rules apply.

- **A new version builds on the failed one.** Each change names the one before. A failed version stays in the branch history, and no later step can use it.
- **Only what did not pass is sealed again.** A step that produces several kinds must seal a new version of each kind that did not pass. It can seal the others again too, and they then lose their verdicts and approvals. A kind it leaves keeps its version, its verdicts and its approvals, so nobody approves unchanged text twice. A kind that nothing has judged yet keeps its version and is judged next.
- **A kind can be closed.** An effect delivers a fact kind from a kind it consumes: `merge_pull_request@1` delivers `merge_commit@1` from the change. Some effects cannot be repeated, and the merge is one. Once such an effect has delivered, the kind it delivered from is closed: nothing can amend it in this run. A person's reply about it is only input, and a code non-pass fails the run. After a merge, a change of mind needs a new run. A file that places an amender of that kind after such an effect is refused (`amend-after-close`), and `daggry check` prints which kinds close at which step.

Two examples from the file in [Order](#order):

- **Rework of `design`.** The design owner approves the spec and asks for a change to the plan. `design` runs again and seals a new plan only. The spec keeps its version and its approval. That was one attempt.
- **Late rework at `merge`.** The person replies with a change request. The change was last made by `address`, so `address` seals a new change and its `approvals` run again. `merge` then asks about the new digest.

## Stale steps

A step that already ran on a version that rework has replaced is stale, and it runs again. This keeps every later result about the version that will be delivered.

When rework seals a new version of a kind, three things happen.

- **Older decisions no longer count.** Every verdict and approval on an older digest is superseded. The `approvals` of the reworked step run again on the new digest.
- **Later steps that used the kind run again.** A step is stale when it runs after the reworked step in the derived order, it consumed the kind, directly or through something it consumed, and it already ran. Stale steps run again in the derived order. Daggry seals an `observation` with the event `step-stale` for each.
- **Earlier steps stand.** A step that ran before the reworked step read a version that still stands. It is never stale.

The table lists what a stale step costs.

| Stale step | What happens |
|---|---|
| An agent step | It runs again. This is not one of its attempts: one counted attempt of the reworked step caused it. A step that produces several kinds seals all of them again. If its own `approvals` then do not pass, its rework counts as usual. |
| An effect step | The effect is applied again, updates what it delivered and seals a new version of its fact kind. |
| An effect that cannot be repeated | It is never stale, because the kind it delivered from is closed. |

The two example workflows show the difference.

| Workflow | A reply that is not a yes at `merge` | Stale |
|---|---|---|
| `issue_to_pr`, in [A worked example](/reference/workflow-schema#a-worked-example) | Returns to `dev`. | `open` and `code_review`: both run after `dev` and consumed the change. The pull request is updated and the review is written again. |
| `feature_in_the_open`, in [Order](#order) | Returns to `address`. | Nothing. `open` and `code_review` run before `address`, and the version they read still stands. |

A later amender that seals a new version in the normal course of the run makes nothing stale.

## Bounds

Everything that repeats has a number, so no run goes on without end. The table lists each number and where it lives.

| What repeats | Bound | Where the number lives |
|---|---|---|
| Tries of an agent step, the first included | `attempts` | The workflow file, at most the tenant's `limits.attempts.max`. Absent: `limits.attempts.default`. Where the tenant sets none: 3. |
| Fresh allowances after a step is stuck | `limits.stuck_grants` | Tenant config. |
| Replies by an agent with no new version | `turns` | The approver's entry, at most the tenant's `limits.turns`. |
| A wait for a person | `wait`, after a reminder at `limits.remind` | The approver's entry, at most the tenant's `limits.wait`. Where the tenant sets none: a reminder after 172800 seconds (2 days) and a stop after 1209600 seconds (14 days). |
| One try of a step: time and spend | `timeout` and `max_spend` of a specialist, `timeout` of a command | The specialist or the command, at most the tenant's `limits.step`. |
| A run's spend | `limits.run.max_spend` | Tenant config. |
| Retries of one job after a crash | `orchestration.attempts.max` | Tenant config. |

For the tenant's keys, see [Limits](/reference/tenant-config#limits).

**When a step has used its attempts**, one of two things happens, and Daggry seals an `observation` with the event `attempts-exhausted`.

| The step's `approvals` | The run |
|---|---|
| Name a person | Waits, with `waiting_for: stuck`, and asks one question: grant one more allowance, or stop. A grant is sealed as an approval, bound to the digest of the version the step last failed on. It gives the step one more allowance of attempts, up to `limits.stuck_grants` times. When the grants are used up too, the run ends `failed`. |
| Name no person | Ends `failed` at once. An unattended run never holds its issue open. |

An agent that has used its `turns` is stuck in the same way: the run waits, with `waiting_for: stuck`, and asks the same one question.

A try that runs out of time or spend fails, and it counts as an attempt. A wait for a person that expires ends the run `stopped`, with an `observation` with the event `wait-expired`.

::: details Two meanings of "attempt"
An **attempt of a step** is one try of an agent step. `attempts` in a workflow counts these.

A **retry of a job** is a new runner taking over after a crash. The step repeats from the last sealed version. `orchestration.attempts.max` bounds these, and a record's stamped `attempt` key counts them. A retry of a job is never an attempt of a step.
:::

## Load errors

The loader refuses a file it cannot fully understand, before anything runs. Each refusal names the error and the step or key at fault. A schema error gives a JSON pointer to the value, such as `/workflow/steps/run_export/uses`. The table lists every error.

| Error | Cause |
|---|---|
| A YAML or schema error | The text is not YAML, uses a construct outside the [YAML subset](#yaml-subset), has an unknown key, lacks a required key, or holds an unquoted value or a value that is not a list where a list is needed. |
| `unresolved-reference` | A name does not resolve by its shape. See [References](/reference/names). |
| `ambiguous-reference` | A published name is found in two allowed catalogs. |
| `wrong-sort` | A name is not the sort its place needs, such as a validator in `lead`. |
| `missing-requirement` | A bare name in a catalog entry that the project lacks. |
| `always-readable-kind` | `input@1`, a decision kind, `observation@1` or `run_lock@1` in `inputs`, `outputs`, `consumes` or `produces`. |
| `never-produced` | A consumed kind, other than `work_item@1`, that neither `inputs` nor a step supplies, or a kind in `outputs` that no step makes. |
| `two-creators`, `parallel-amend`, `cycle`, `ambiguous-order` | See [Order](#order). |
| `amend-after-close` | An amender of a kind placed after an effect that cannot be repeated and delivers from that kind. See [Rework](#rework). |
| `step-name-is-kind` | A step named like a kind, fact kinds included. |
| `performer-requirement` | `lead` without `agent@1`, `runs` without `command@1`, `attempts` on a command step or an effect step, or an effect step whose `consumes` lacks something the effect requires. |
| `effect-produces-mismatch` | An effect step whose `produces` is not exactly the kind the effect delivers, or that kind produced by any other step. |
| `decider-matches-nothing`, `no-single-subject` | An entry of `approvals` that judges none of the kinds the step produces, or an approver or a judge with no `judges` key on a step that produces several kinds. See [What a decider judges](/reference/approvals#what-a-decider-judges). |
| `judge-without-measurement` | `coverage@1` or `no_regression@1` with no `project` listed before it. |
| `proof-without-freeze` | `fails_on_baseline@1` on a step with no `freeze`. |
| `reads-not-present` | A validator or judge that reads a kind the step neither consumes nor produces. |
| `ambiguous-read` | A step that holds two kinds that both match one `reads`, such as `plan@1` and a kind that extends it. |
| `duplicate-decider` | A validator, judge, threshold or approver that appears twice in one `approvals` list after checks are expanded. |
| `freeze-without-change` | `freeze` on a step that does not produce `change@1`. |
| `extends-not-allowed` | A kind that extends something other than `spec@1`, `plan@1` or another extension kind. |
| `attempts-over-limit` | `attempts` above the tenant's maximum. |
| `workflow-limit` | A workflow a model wrote that is outside the tenant's limits. See [Workflows a model writes](#workflows-a-model-writes). |

One case is not an error. Where the tenant forces an approval and the step lists no approver that judges the kind, the loader adds `human@3` to the step's `approvals` and prints it. See [Forced approvals](/reference/approvals#forced-approvals).

Some names depend on the workspace, so Daggry checks them when a run starts and refuses the run if one fails: an area the project config lacks, a tool the image lacks, a group the workspace cannot use, a runner class a catalog cannot use. Everything the run resolved is pinned in the run lock.

::: details Examples the loader refuses
The table is a short, representative set.

| Input | Refusal |
|---|---|
| `steps: [` | Not YAML. |
| A step written as `&a { uses: "agent@1" }` | An anchor. |
| No `format` key, or any other `format` value | Schema. |
| `uses: agent@1` | An unquoted value. |
| An agent step with `prompt: "Write the plan."` | Schema. A step names a specialist and holds no instructions. |
| An agent step with no `lead` | Schema. |
| `owner: "platform-team"` at the top level | Schema. A key without a namespace. |
| `attempts: 0` | Schema. |
| `uses: "parallel@1"` | `unresolved-reference`. Nothing publishes that name. |
| `approvals: ["agent@1"]` | Schema. An agent never decides. |
| A step named `plan` | `step-name-is-kind`. The schema refuses it too. |
| `consumes: ["input@1"]` | `always-readable-kind`. The schema refuses it too. |
| `consumes: ["evidence/plan@1"]` | Schema. A prefix names a catalog, and `evidence` and `daggry` are not catalog names. Write `plan@1`. |
| `freeze: ["src/**"]` | Schema. `freeze` takes area names, not globs. |
| `approvals: ["coverage@1"]` with no `project` before it | `judge-without-measurement`. |
| `approvals: ["devgate@3", "project"]` | `duplicate-decider`. The check already holds `project`. |
:::

## The resolved view

`daggry check <file>` prints what the loader made of a file. Run it before you commit a workflow, and read it when a step runs in an order you did not expect. The list names what it prints.

- The derived order of the steps.
- For each reader, the step whose version it reads.
- Each check, expanded to its members.
- Each entry of `approvals`, with the kinds it judges.
- The `attempts` each step gets.
- Every name, with where it is defined and its digest.
- What the workflow requires of the project.
- Each `human@3` the loader added for a forced approval.
- The kinds that close, and at which step.
- The highest number of agent starts the run can take.

When a run starts, the run lock pins the parts of this view that a verifier of the trail needs: the order, the expanded checks, every name with its digest, the groups with their members, and, for a workflow a model wrote, its author.

This is the part of the printout that gives the order of `feature_in_the_open`. The layout is illustrative.

```text
order
  1  design        creates spec@1, plan@1
  2  build         creates change@1
  3  open          reads change@1 from build
  4  code_review   reads change@1 from build
  5  address       amends change@1
  6  merge         reads change@1 from address
closes
  merge            change@1
```

During a run, each step has a state, shown with its reason. The table lists the eight.

| State | Meaning |
|---|---|
| `blocked` | A kind it consumes does not exist yet. The reason names the kind. |
| `ready` | It can start. |
| `running` | The agent, the command or the effect is at work. |
| `judging` | Its `approvals` are running. |
| `waiting` | It waits for a person. The reason names for whom and about which digest. |
| `passed` | It sealed what it produces, and everything in `approvals` passed. |
| `stale` | It will run again. The reason names the version that caused it. |
| `failed` | It failed the run. |

`passed` and `failed` are states of a step. The outcome of a verdict is `pass`, `fail` or `error`. For the states of a run and the values of `waiting_for`, see [States and reasons](/reference/api#states-and-reasons).

## Workflows a model writes

A model can write a workflow file for one request. Most teams never need this. Daggry loads such a file like any other and then holds it to `workflow_limits` of the [Tenant config](/reference/tenant-config#workflow_limits). The table lists what the limits require.

| Key | Requires |
|---|---|
| `change_needs_one_of` | Every step that produces `change@1` lists at least one of these in `approvals`. |
| `effect_needs_group_of` | Every effect step lists an approver bound to one of these groups, or `human@3` when the default group is one of them. The rule names groups, so a project cannot meet it with a look-alike name. |
| `freeze_required` | A step whose change touches one of these areas lists the area in `freeze`. This is checked when the step seals. |
| `allowed` | Specialists, commands and effects come from these lists. |
| `steps_max`, `attempts_total_max` | The file stays within both. |
| `author_approval` | Unless it is `waived`, the run waits, with `waiting_for: workflow`, until a person says yes to the digest of the file. |

A file outside the limits is refused with `workflow-limit`. An accepted one is sealed in the run lock with its digest and its author: the model and its engine. Three things keep such a file safe to load. It cannot change during the run. It has no syntax that defines a validator, a judge, an approver or a kind. Its `name` and `purpose` reach no agent.

## Extension keys in a workflow

You can add keys of your own to a workflow, for example to record an owner or a cost centre. An extension key has the form `<namespace>/<key>`, and Daggry ignores its value and keeps it. This is `nightly_export` with two extension keys added.

```yaml
format: "daggry/workflow@1"
acme/owner: "platform-team"
workflow:
  name: "nightly export"
  purpose: "Produce the nightly export and verify it."
  inputs:  []
  outputs: ["change@1"]
  steps:
    run_export:
      uses: "command@1"
      runs: "export_data"
      produces: ["change@1"]
      approvals: ["export_matches"]
      acme/cost-centre: "build"
```

An extension key can sit at the top level, in `workflow` and on a step. It never widens what a step can write, raises `attempts` or changes the meaning of a key that Daggry defines. For the full rules, see [Extension keys](/reference/open-formats#extension-keys).

## Next steps

The list names the pages to read next.

- For the keys of the file, see [Workflow file](/reference/workflow-schema).
- For what can be listed in `approvals`, see [Approvals](/reference/approvals).
- For how a name is resolved, see [References](/reference/names).
- For `daggry check` and starting a run, see [CLI](/reference/cli).
