# Workflow rules

A workflow file says what depends on what. Daggry works out the order of the steps, where work goes when it does not pass, and when repetition stops. Look up these rules, every load error and what `daggry inspect` prints when a run is refused or a step runs in an unexpected order. For the keys of the file, see [Workflow file](/reference/workflow-schema).

A refused workflow starts no run, so it seals nothing. An accepted one is pinned: the run's first record, the run lock, holds the digest of the workflow text, and the trail shows which file every step followed.

The examples on this page are illustrative.

## Where a workflow comes from

A workflow lives in one of two places.

| Place | Referred to as | How |
|---|---|---|
| The project | `project/issue_to_pr` | The file `.daggry/workflows/issue_to_pr.yaml` in the repository. |
| A catalog | `org/issue_to_pr` | An entry of the `workflows` of the catalog `org`. See [Catalog](/reference/catalog). |

Four rules hold in both cases.

- **The file is read from the baseline.** A run reads the workflow from the version of the repository it started from. Nothing a step writes during the run changes it, and `.daggry/**` is protected.
- **The digest is pinned.** The run lock holds the digest of the text. A workflow never changes during a run.
- **The tenant allows it.** A repository can run a workflow that one of its triggers names, and the others that its `workflows` setting lists, such as one that a person starts with `daggry run`. See [`defaults`](/reference/tenant-config#defaults).
- **A workspace never assigns itself a workflow.** A trigger does, or the person who starts the run with `daggry run --workflow <reference>`. That person must be able to write to the repository and, where `start` is set, be a member of one of its groups. See [CLI](/reference/cli).

## YAML subset

The loader reads a strict subset of YAML, so a file means one thing only. The project config, the catalog and the tenant config use the same subset.

| Construct | Result |
|---|---|
| Anchor `&name`, alias `*name` | Refused. |
| Tag `!tag` or `!!tag` | Refused. |
| Merge key `<<:` | Refused. |
| Duplicate mapping key | Refused. |
| The same characters inside a quoted or block scalar | Data. They load. |

One more rule holds for a workflow file.

- **Every object is closed.** A key that [Workflow file](/reference/workflow-schema) does not define is refused.

## Order

Nobody writes the order of the steps. Daggry derives it from `consumes` and `produces`, and `daggry inspect` prints it. The short form is enough for most files: **a step runs when the kinds it consumes exist.**

For each kind, a step is its creator, an amender or a reader. The table defines the three.

| Role | The step | Example in the file after the table |
|---|---|---|
| Creator | Produces the kind and does not consume it. A run input stands as the creator of its kind. | `build` creates `daggry/change`. |
| Amender | Consumes and produces the kind. | `address` amends `daggry/change`. |
| Reader | Consumes the kind and does not produce it. | `open`, `code_review` and `merge` read `daggry/change`. |

This workflow, `feature_in_the_open`, designs a feature, builds it on a draft pull request and addresses a review before the merge.

```yaml
format: daggry/workflow@1
workflow:
  name: "feature in the open"
  purpose: "Design a feature, build it on a draft pull request and address an independent review before merging."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
  steps:
    design:
      uses: daggry/agent
      lead: project/software_architect
      consumes: [daggry/work_item]
      produces: [daggry/spec, daggry/plan]
      approvals: [project/design_owner]
    build:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/plan]
      produces: [daggry/change]
      approvals: [org/devgate]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
    code_review:
      uses: daggry/agent
      lead: project/code_reviewer
      consumes: [daggry/change, daggry/pull_request]
      produces: [project/review]
    address:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/plan, daggry/change, project/review]
      produces: [daggry/change]
      approvals: [org/devgate, daggry/coverage]
    merge:
      uses: daggry/merge_pull_request
      consumes: [daggry/change, daggry/pull_request]
      produces: [daggry/merge_commit]
      approvals: [project/no_migrations, daggry/human]
```

The rules, in the order Daggry applies them:

1. **One creator, one chain of amenders.** A kind has one creator. Its amenders run after the creator, one after the other, each on the version of the one before.
2. **A step needs the steps that make what it consumes.** Step B needs step A when B consumes a kind that A created, or when B is the next amender after A. If A needs a third step, B needs that step too.
3. **A reader runs after the last amender.** A reader reads the final version of the kind.
4. **Unless a later amender needs the reader.** Then the reader runs before the first amender that needs it. So a reader reads the last version that was not made with the reader's own output.
5. **Steps that nothing orders run as written.** File order only breaks a tie. A tie never changes which version a step reads.
6. **One step runs at a time.** Each step runs once. It runs again only through [rework](#rework) or as a [stale step](#stale-steps).

In the example the steps run in this order: `design`, `build`, `open`, `code_review`, `address`, `merge`.

- `address` consumes `review`, so it needs `code_review`. `code_review` consumes `daggry/pull_request`, so it needs `open`.
- By rule 4, `open` and `code_review` read the version of the change that `build` made, and they run before `address`.
- `merge` reads the version that `address` made.

The pull request opens early only because `code_review` consumes it. Without `daggry/pull_request` in that step's `consumes`, the pull request would open after `address`. The file does not say this in words. `daggry inspect` prints the order and, for every reader, whose version it reads. See [The resolved view](#the-resolved-view).

::: details When the order cannot be derived
Four load errors come from these rules.

| Error | Cause | Remedy |
|---|---|---|
| `two-creators` | Two steps produce a kind and neither consumes it. | Let the later step also consume the kind. It then amends it. |
| `parallel-amend` | Two amenders of a kind with no order between them. Two steps that both consume and produce `daggry/change` and share no other kind are refused this way: the order they are written in does not count. | Let the later one consume a kind that only the earlier one produces. Where the earlier one produces no other kind, let it also produce a kind of your project, or split the work into two runs. |
| `cycle` | The needs of rule 2 form a circle. | Remove one of the `consumes` entries on the circle. |
| `ambiguous-order` | Rules 3 and 4 place two readers in a circle. This happens only when two amended kinds feed each other's readers. The message names the readers. | In the `consumes` of the amender that should come later, list the kind the reader produces. The need is then direct. When the readers need each other's result, no edit helps: split the work into more steps. |
:::

## When a step passes

Later steps can use what a step made only after the step has passed. A step passes when both of these hold.

- The latest version of every kind in `produces` is sealed.
- Every entry of `approvals` has passed on the digest it decides on.

A step with no `approvals` passes when it seals. A try is one run of the step, whether or not it seals a version. So a try that seals only some of its kinds, or none, counts as an attempt, and the step tries again. For how the entries of `approvals` run, see [Approvals](/reference/approvals#order).

## Rework

When something in `approvals` does not pass, the work goes back to the step that produced the version. This is rework. The agent gets every failing finding and what people said, and seals a new version. Each try counts against the step's `attempts`.

A reply from the group that was asked counts the same way: a reply that is not a yes is input, and where an agent can take it, it is a request for rework. So a person can always ask a question without ending a run. A comment from anyone else who can write to the repository is input and no more.

| The version that did not pass was produced by | The work returns to |
|---|---|
| An agent step | That step. |
| An effect step, which produces no work of its own | The step that produced the change the effect delivers from. |
| A command step | The nearest agent step before it among the steps that made the kind. The amenders after that agent run again. |
| A command step with no agent step before it | Nowhere. A code non-pass fails the run. A person's reply is only input, and the wait continues until a yes, a stop or the wait limit. |

Three more rules apply.

- **A new version builds on the failed one.** Each change names the one before. A failed version stays in the branch history, and no later step can use it.
- **Only what did not pass is sealed again.** A step that produces several kinds must seal a new version of each kind that did not pass. It can seal the others again too, and they then lose their verdicts and approvals. A kind it leaves keeps its version, its verdicts and its approvals, so nobody approves unchanged text twice. A kind that no validator has decided on yet keeps its version and is validated next.
- **A kind can be closed.** An effect delivers a fact kind from a kind it consumes: `daggry/merge_pull_request` delivers `daggry/merge_commit` from the change. Some effects cannot be repeated, and the merge is one. Once such an effect has delivered, the kind it delivered from is closed: nothing can amend it in this run. A person's reply about it is only input, and a code non-pass fails the run. After a merge, a change of mind needs a new run. A file that places an amender of that kind after such an effect is refused (`amend-after-close`), and `daggry inspect` prints which kinds close at which step.

Two examples from the file in [Order](#order):

- **Rework of `design`.** The design owner approves the spec and asks for a change to the plan. `design` runs again and seals a new plan only. The spec keeps its version and its approval. That was one attempt.
- **Late rework at `merge`.** The person replies with a change request. The change was last made by `address`, so `address` seals a new change and its `approvals` run again. `merge` then asks about the new digest.

## Stale steps

A step that already ran on a version that rework has replaced is stale, and it runs again. This keeps every later result about the version that will be delivered.

When rework seals a new version of a kind, three things happen.

- **Older decisions no longer count.** Every record on an older digest is superseded. The `approvals` of the reworked step run again on the new digest.
- **Later steps that used the kind run again.** A step is stale when it runs after the reworked step in the derived order, it consumed the kind, directly or through something it consumed, and it already ran. Stale steps run again in the derived order. Daggry seals an `observation` with the event `step-stale` for each.
- **Earlier steps stand.** A step that ran before the reworked step read a version that still stands. It is never stale.

| Stale step | What happens |
|---|---|
| An agent step | It runs again. This is not one of its attempts: one counted attempt of the reworked step caused it. A step that produces several kinds seals all of them again. If its own `approvals` then do not pass, its rework counts as usual. |
| An effect step | The effect is applied again, updates what it delivered and seals a new version of its fact kind. |
| An effect that cannot be repeated | It is never stale, because the kind it delivered from is closed. |

Compare the two example workflows.

| Workflow | A reply that is not a yes at `merge` | Stale |
|---|---|---|
| `issue_to_pr`, in [A worked example](/reference/workflow-schema#a-worked-example) | Returns to `dev`. | `open` and `code_review`: both run after `dev` and consumed the change. The pull request is updated and the review is written again. |
| `feature_in_the_open`, in [Order](#order) | Returns to `address`. | Nothing. `open` and `code_review` run before `address`, and the version they read still stands. |

A later amender that seals a new version in the normal course of the run makes nothing stale.

## Bounds

Everything that repeats has a number, so no run goes on without end.

| What repeats | Bound | Where the number lives |
|---|---|---|
| Tries of an agent step, including the first | `attempts` | The workflow file, at most the tenant's `limits.attempts`. Absent: `limits.attempts`. Where the tenant sets none: 10. |
| Fresh allowances after a step is stuck | `limits.stuck_grants` | Tenant config. |
| Replies by an agent with no new version | `turns` | The person validator's entry, at most the tenant's `limits.turns`. |
| A wait for a person | `wait`, after a reminder at `limits.remind` | The person validator's entry, at most the tenant's `limits.wait`. Daggry's defaults apply where the tenant sets none. |
| One try of a step: time and spend | `timeout` and `max_spend` of a specialist, `timeout` of a command | The specialist or the command, at most the tenant's `limits.timeout` and `limits.max_spend`. |
| A run's spend | `limits.run_max_spend` | Tenant config. |
| Jobs that run at one time | `limits.max_jobs` | Tenant config. |
| Retries of one job after a crash | A value of the installation | Not a tenant setting. |

For the tenant's keys, see [Limits](/reference/tenant-config#limits).

**When a step has used its attempts**, one of two things happens, and Daggry seals an `observation` with the event `attempts-exhausted`.

| The step's `approvals` | The run |
|---|---|
| Name a person validator | Waits, with `waiting_for: stuck`, and asks one question: grant one more allowance, or stop. A grant is sealed as an approval, bound to the digest of the version the step last failed on. It gives the step one more allowance of attempts, up to `limits.stuck_grants` times. When the grants are used up too, the run ends `failed`. |
| Name no person validator. A person who is named only in an `else` does not count. | Ends `failed` at once. An unattended run never holds its issue open. |

An agent that has used its `turns` is stuck in the same way: the run waits, with `waiting_for: stuck`, and asks the same one question.

A try that runs out of time or spend fails, and it counts as an attempt. A wait for a person that expires ends the run `stopped`, with an `observation` with the event `wait-expired`.

::: details Two meanings of "attempt"
An **attempt of a step** is one try of an agent step. `attempts` in a workflow counts these.

A **retry of a job** is a new runner taking over after a crash. The step repeats from the last sealed version. The installation bounds these, and a record's stamped `attempt` key counts them. A retry of a job is never an attempt of a step.
:::

## Load errors

The loader refuses a file it cannot fully understand, before anything runs. Each refusal names the error and the step or key at fault. A schema error gives a JSON pointer to the value, such as `/workflow/steps/run_export/uses`.

| Error | Cause |
|---|---|
| A YAML or schema error | The text is not YAML, uses a construct outside the [YAML subset](#yaml-subset); has an unknown key; lacks a required key; or holds a value that is not a list where a list is needed. |
| `unresolved-reference` | A known origin does not define the name. See [The origin rule](/reference/names#the-origin-rule). |
| `unknown-origin` | The origin is not `daggry`, `project` or an alias of a catalog of the tenant. `catalog/` outside a catalog file is one. |
| `wrong-sort` | A name is not the sort its place needs, such as a validator in `lead`, `of` that names a rubric, a person, a limit or a list, a list name in a slot for one entry, an effect in `approvals`, or an `else` that is not a person validator. |
| `missing-requirement` | A `project/` reference in a catalog entry that the project lacks. The workflow is treated as missing for that repository: no run starts there. See [What a catalog requires of a project](/reference/catalog#what-a-catalog-requires-of-a-project). |
| `unknown-login` | A login in a group of the tenant config that GitHub does not know, when the document is saved. |
| `unknown-repository` | A repository in `exclude` or `projects` that the installation lacks, when the document is saved. |
| `network-not-permitted` | A command, validator or workflow whose need for the network is above the [permit](/reference/tenant-config#network), when a run starts. |
| A group, image or engine that the tenant config lacks | The document or the run is refused, depending on the name. See [Names that resolve in the tenant config](/reference/tenant-config#names-that-resolve-in-the-tenant-config-and-when). |
| `always-readable-kind` | `daggry/input`, a decision kind, `daggry/observation` or `daggry/run_lock` in `inputs`, `outputs`, `consumes` or `produces`. |
| `never-produced` | A consumed kind, other than `daggry/work_item`, that neither `inputs` nor a step supplies, or a kind in `outputs` that no step makes. |
| `two-creators`, `parallel-amend`, `cycle`, `ambiguous-order` | See [Order](#order). |
| `amend-after-close` | An amender of a kind placed after an effect that cannot be repeated and delivers from that kind. See [Rework](#rework). |
| `step-name-is-kind` | A step named like a kind, including fact kinds. |
| `module-requirement` | `lead` without `daggry/agent`, `runs` without `daggry/command`, `attempts` on a command step or an effect step, or an effect step whose `consumes` lacks something the effect requires. |
| `effect-produces-mismatch` | An effect step whose `produces` is not exactly the kind the effect delivers, or that kind produced by any other step. |
| `validator-matches-nothing` | An entry whose `subjects` match none of the kinds the step produces, including a limit or a shipped validator on a step with no `daggry/change`. See [What a validator decides on](/reference/validators#what-a-validator-decides-on). |
| `no-single-subject` | A person or model validator with no `subjects` on a step that produces several kinds. |
| `validator-without-measurement` | `daggry/coverage`, `daggry/no_regression`, or a limit with `of`, with no measurement of that validator, or of the canonical one, before it in the list. A list that holds it, such as `project/core`, counts. |
| `proof-without-freeze` | `daggry/fails_on_baseline` on a step with no `freeze`. |
| `reads-not-present` | A command validator that reads a kind the step neither consumes nor produces, or `daggry/coverage`, `daggry/fails_on_baseline` or `daggry/rubric` on a step without `daggry/plan`. |
| `ambiguous-read` | A step that holds two kinds that both match one `reads`, such as `daggry/plan` and a kind that extends it, or two kinds of one name under two origins (`project/review` and `acme/review`). Also a kind of your own, a validator or a fact kind named like a kind Daggry ships or like another definition of the workflow, because ids and paths use the name alone, and two validators of one name from different origins in one `approvals` list (`project/test` and `org/test`). |
| `duplicate-validator` | A validator that appears twice in one `approvals` list after named lists are expanded, or a person who is both listed and named in an `else`. |
| `freeze-without-change` | `freeze` on a step that does not produce `daggry/change`. |
| `extends-not-allowed` | A kind that extends something other than `daggry/spec`, `daggry/plan` or another kind of your own. |
| `attempts-over-limit` | `attempts` above the tenant's maximum. |
| `workflow-limit` | A workflow a model wrote that is outside the tenant's limits. See [Workflows a model writes](#workflows-a-model-writes). |

One case is not an error. Where the tenant forces an approval and the step lists no person validator that decides on the kind, the loader adds `daggry/human` to the step's `approvals` and prints it. See [Forced approvals](/reference/approvals#forced-approvals).

Some references depend on the workspace, so Daggry checks them when a run starts and refuses the run if one fails: an area the project config lacks, a tool the image lacks, a group the tenant config lacks, a command, specialist or catalog entry whose need for the network is above the [permit](/reference/tenant-config#network) (`network-not-permitted`). Everything the run resolved is pinned in the run lock. For when each file is checked, see [When each check runs](/reference/names#when-each-check-runs).

::: details Examples the loader refuses
| Input | Refusal |
|---|---|
| `steps: [` | Not YAML. |
| A step written as `&a { uses: daggry/agent }` | An anchor. |
| No `format` key, or any other `format` value | Schema. |
| `lead: developer` | Schema. A reference has an origin: `project/developer`. |
| `uses: daggry/agent@1` | Schema. A reference has no version. |
| `uses: org/devgate` | Schema. A catalog holds entries, not modules. |
| `lead: partner/developer`, where the tenant has no alias `partner` | `unknown-origin`. |
| An agent step with `prompt: "Write the plan."` | Schema. A step names a specialist and holds no instructions. |
| An agent step with no `lead` | Schema. |
| `owner: "platform-team"` at the top level | Schema. An unknown key. |
| `attempts: 0` | Schema. |
| `uses: daggry/parallel` | `unresolved-reference`, by the loader. Daggry ships no such module. |
| `approvals: [daggry/agent]` | Schema. An agent never decides. |
| A step named `plan` | `step-name-is-kind`. The schema refuses it too. |
| `consumes: [daggry/input]` | `always-readable-kind`. The schema refuses it too. |
| `consumes: [project/review, acme/review]` | `ambiguous-read`. |
| `freeze: [src/**]` | Schema. `freeze` takes area references such as `project/tests`, not globs. |
| `freeze: [org/tests]` | Schema. An area is the project's: `project/tests`. |
| `approvals: [daggry/coverage]` with no measurement of the canonical validator before it | `validator-without-measurement`. |
| `approvals: [org/devgate, project/core]` | `duplicate-validator`. The named list `org/devgate` already holds `project/core`. |
| `approvals: [daggry/rubric]` | Schema. A model validator needs `rubric`, `engine` and `criterion`: define it in the project config and list its reference. |

The schema checks shape only. The loader refuses the rows that name an error code, such as `unresolved-reference`.
:::

## The resolved view

`daggry inspect <file>` prints what the loader made of a file. Run it before you commit a workflow, and read it when a step runs in an order you did not expect.

- The derived order of the steps.
- For each reader, the step whose version it reads.
- Each named list, expanded to its members.
- Each entry of `approvals`, with the kinds it decides on.
- The `attempts` each step gets.
- Every reference, with the module or entry it names and its release or digest.
- What the workflow requires of the project.
- Each `daggry/human` the loader added for a forced approval.
- The kinds that close, and at which step.
- The highest number of agent starts the run can take.

When a run starts, the run lock pins the parts of this view that a verifier of the trail needs: the order, each named list a step names and each list inside it, every reference with its digest, the groups with their members, `start`, and, for a workflow a model wrote, its author.

This is the part of the printout that gives the order of `feature_in_the_open`. The layout is illustrative.

```text
order
  1  design        creates daggry/spec, daggry/plan
  2  build         creates daggry/change
  3  open          reads daggry/change from build
  4  code_review   reads daggry/change from build
  5  address       amends daggry/change
  6  merge         reads daggry/change from address
closes
  merge            daggry/change
```

During a run, each step has a state, shown with its reason.

| State | Meaning |
|---|---|
| `blocked` | A kind it consumes does not exist yet. The reason names the kind. |
| `ready` | It can start. |
| `running` | The agent, the command or the effect is at work. |
| `validating` | Its `approvals` are running. |
| `waiting` | It waits for a person. The reason names for whom and about which digest. |
| `passed` | It sealed what it produces, and everything in `approvals` passed. |
| `stale` | It will run again. The reason names the version that caused it. |
| `failed` | It failed the run. |

`passed` and `failed` are states of a step. The outcome of a verdict is `pass`, `fail` or `error`. For the states of a run and the values of `waiting_for`, see [States and reasons](/reference/api#states-and-reasons).

## Workflows a model writes

A model can write a workflow file for one request. Most teams never need this. Daggry loads such a file like any other and then holds it to `model_workflows` of the [Tenant config](/reference/tenant-config#model_workflows).

A file outside the limits is refused with `workflow-limit`. An accepted one is sealed in the run lock with its digest and its author: the model and its engine. Three things keep such a file safe to load. It cannot change during the run. It has no syntax that defines a validator or a kind. Its `name` and `purpose` reach no agent.

## Next steps

Next, look up where a reference is defined in [References](/reference/names).
