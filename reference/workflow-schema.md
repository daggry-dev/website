# Workflow file

A workflow is one YAML file with the steps of one piece of work, what each step needs and makes, and what must pass on the result. Look up every key you write here. To write your first workflow, follow [Write a workflow](/guide/how-to/write-a-workflow). For the order of steps, see [Workflow rules](/reference/workflow-rules).

Every step ends with a seal. Daggry signs what the step produced as a record and adds the record to the evidence trail, so the trail shows which step did what.

The examples on this page are illustrative. They are the files of one example project, `example/shop-web`.

<WorkflowAnatomy />

Read the parts of a workflow from top to bottom: the header, an agent step that a person approves, a step that writes and freezes the tests, a step that code decides on, and two effect steps. Each part is labelled with the records it seals.

## File shape

A workflow file has a `format` line and one `workflow` object. This file builds a feature from a spec that a person hands in.

```yaml
format: daggry/workflow@1
workflow:
  name: "build from a written spec"
  purpose: "Build a feature from a spec that a person hands in."
  inputs:  [daggry/work_item, daggry/spec]
  outputs: [daggry/pull_request]
  steps:
    architect:
      uses: daggry/agent
      lead: project/software_architect
      consumes: [daggry/spec]
      produces: [daggry/plan]
      approvals: [project/product_owner]
    build:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/plan]
      produces: [daggry/change]
      approvals: [project/core, daggry/coverage]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

| Key | Required | Meaning |
|---|---|---|
| `format` | yes | Always `daggry/workflow@1`. |
| `workflow.name` | yes | The title people see. It is not an identifier: a trigger and `daggry run` refer to the workflow by a reference, such as `project/issue_to_pr` or `org/issue_to_pr`. |
| `workflow.purpose` | yes | One line for people. `daggry inspect` prints it. It is never given to an agent and never interpreted. |
| `workflow.inputs` | yes | The kinds a run starts with. The list can be empty. |
| `workflow.outputs` | yes | The kinds a run ends with. A step must produce each of them. |
| `workflow.steps` | yes | A map of [steps](#steps), keyed by step name. It holds at least one step. |

A run is done when every step has passed.

**Run inputs.** Daggry seals `daggry/work_item`, the objective, for every run. Any other kind in `inputs` is a run input: a person hands it in, and the run waits for it (`waiting_for: input`). In the example, the person hands in the spec, and the record names them as its author. A member of a group the run pinned hands a run input in, through the thread. No command to hand in a run input is defined yet. See [Open points](/roadmap#open-points). A later step can amend a run input like any other kind.

**What the file never holds.** A workflow is structure only. It holds no path, no command line, no person, no channel, no text for an agent and no number other than `attempts`. Each of those has another home: see [The five places](/reference/names#the-five-places). The objective comes with each run: from the issue, from a trigger or from `daggry run`.

## Steps

A step is one entry of `workflow.steps`. Its key is the step name. A step says what does it, what it needs, what it makes, what must pass on the result, whether the first failure stops the rest, what it freezes and how many tries it gets.

| Key | Required | Meaning |
|---|---|---|
| `uses` | yes | What does the step: `daggry/agent`, `daggry/command`, `daggry/revert` or an effect, such as `daggry/open_pull_request`. Always a module of `daggry`. |
| `lead` | with `daggry/agent` | The specialist that leads the step. See [An agent step](#an-agent-step). |
| `runs` | with `daggry/command` | The reference of a command, such as `project/export_data`. See [A command step](#a-command-step). |
| `consumes` | no | The kinds that must exist before the step starts. See [Consumes and produces](#consumes-and-produces). |
| `produces` | yes | The kinds the step must seal, all of them. |
| `approvals` | no | Everything that must pass on what the step produced. See [Approvals](#approvals). |
| `fail_fast` | no | `true` stops the remaining entries of `approvals` after the first one that does not pass. Default: `false`. See [Fail fast](#fail-fast). |
| `freeze` | no | Area references, such as `project/tests`. Only on a step that produces `daggry/change`. See [Freeze](#freeze). |
| `attempts` | no | The most tries the step gets. Only on an agent step. See [Attempts](#attempts). |
| `update` | no | Only on a `daggry/merge_pull_request` step: `when-behind` (the default) or `never`. See [An effect step](#an-effect-step). |

A step name starts with a lowercase letter and holds lowercase letters, digits and `_`. It cannot be the name of a kind, such as `plan` or `pull_request`.

There are four sorts of step, and `uses` says which. No key changes what a sort does: an agent step never decides whether its own work passes, and a command step never starts an agent.

| Step | `uses` | What it does | What it seals |
|---|---|---|---|
| [Agent step](#an-agent-step) | `daggry/agent` | A specialist does work. | Each kind in `produces`, such as a `spec`, a `plan` or a `change`. |
| [Command step](#a-command-step) | `daggry/command` | A command you define runs in the runner. | Each kind in `produces`, most often a `change`. |
| [Revert step](#a-revert-step) | `daggry/revert` | Daggry reverts a merged change, with no agent. | A `change`. |
| [Effect step](#an-effect-step) | The reference of an effect | Daggry delivers a result outside the workspace. | An `observation` that names what was delivered. |

The file does not say in which order the steps run. Daggry derives the order from `consumes` and `produces`, and `daggry inspect` prints it. See [Order](/reference/workflow-rules#order).

### An agent step

A specialist does the work of the step. The step names who leads and holds no prompt and no task note: the specialist's instructions say how the work is done, and the objective of the run says what is wanted. This is the step `dev` of the [worked example](#a-worked-example).

```yaml
dev:
  uses: daggry/agent
  lead: project/developer
  consumes: [daggry/plan, daggry/change]
  produces: [daggry/change]
  approvals: [org/devgate, daggry/coverage]
  attempts: 5
```

`lead` is the reference of a specialist, which is a folder with its instructions, its engine and its `writes`, `timeout` and `max_spend`. `project/developer` is the folder `.daggry/specialists/developer/` of the project. `org/developer` is an entry of the catalog `org`. See [Specialists](/reference/project-config#specialists).

<SpecialistReceives />

An agent step is given the specialist's instructions, the objective of the run, the evidence trail so far, the kinds it must produce and what it can write.

Four rules hold for every agent step.

- **It reads the whole trail.** `consumes` sets the order of the steps and the lineage of the records, and nothing else. The specialist can read every record of the run, with the consumed versions first: the latest spec and plan, what people said since, and the findings that still fail.
- **The workflow names only the lead.** Whether the lead hands part of the work to a subagent or to another specialist is the specialist's own business, and the workflow never sees it.
- **It can ask.** When the specialist needs something only a person knows, it posts a question in the thread, and the run waits for the reply. The reply is sealed as input.
- **It writes only when it produces a change.** A step that produces `daggry/change` can write the workspace, inside the `writes` of its specialist. The runner discards the writes of any other step when it ends. A write outside what the step can write is put back to the content it had before the step wrote it, which for a protected path is the baseline, and recorded as a `protected-restored` observation. The step does not fail for it, and a put-back adds no try beyond the one it happened in. See [What a step can write](/reference/protected-paths#what-a-step-can-write) and [Enforcement](/reference/protected-paths#enforcement).

**Sealed:** each kind in `produces`. Every record carries the specialist's reference and the digest of its folder, so the trail shows who did the work and under which version of the instructions.

### A command step

A command you define runs in the runner. Use it for work that a fixed program does, with no agent. This is the only step of the workflow `nightly_export`.

```yaml
format: daggry/workflow@1
workflow:
  name: "nightly export"
  purpose: "Produce the nightly export and verify it."
  inputs:  []
  outputs: [daggry/change]
  steps:
    run_export:
      uses: daggry/command
      runs: project/export_data
      produces: [daggry/change]
      approvals: [project/export_matches]
```

`runs` on the step is the reference of a command, and `run` in the command's definition is the program and its arguments. The project config defines the command:

```yaml
# .daggry/project.yaml (excerpt)
commands:
  export_data: { run: [sh, scripts/export.sh], writes: [project/exports], timeout: 600 }
```

For the keys of a command, see [Commands](/reference/project-config#commands). Three rules hold for every command step.

- **It takes no `attempts`.** When what it produced does not pass, the work goes back to the nearest agent step before it. With no agent step before it, as here, a code non-pass fails the run.
- **A command that exits with a code other than 0 fails its step.**
- **It can hand in a kind that is not a change.** The command writes the body to the file `<kind>` in the directory `$DAGGRY_ARTIFACTS`, and Daggry checks and seals it. See [Kinds of your own](/reference/kinds#kinds-of-your-own).

`inputs: []` is valid. Daggry still seals the work item, with the objective of the trigger or of `daggry run`, and no step waits for it.

**Sealed:** each kind in `produces`. In the example that is a `change` for what the command wrote.

### A revert step

Daggry makes the change itself, with no agent. The step reverts the merged commits of the run that the work item names in `reverts`, and seals the result as a `daggry/change`. It takes no key. It consumes `daggry/work_item` and produces `daggry/change`. `daggry/no_regression` and `daggry/coverage` do not apply to it: see [Undo a merged change](/guide/how-to/undo-a-merged-change).

### An effect step

An effect delivers a result outside the workspace, such as a pull request. An effect runs in the control plane, never in a runner, so no agent holds the credential that delivers. These are the last two steps of the workflow `fix_docs`.

```yaml
open:
  uses: daggry/open_pull_request
  consumes: [daggry/change]
  produces: [daggry/pull_request]
publish:
  uses: daggry/merge_pull_request
  consumes: [daggry/change, daggry/pull_request]
  produces: [daggry/merge_commit]
```

Two effects ship with Daggry. For what each does in full, see [Effects](/reference/platform#effects).

| `uses` | `consumes` must hold | `produces` must be | What it does |
|---|---|---|---|
| `daggry/open_pull_request` | `daggry/change` | `daggry/pull_request` | Opens a draft pull request so people can follow the run through. Daggry marks it ready when the run succeeds. The pull request follows the run's branch, so a later version of the change updates it. |
| `daggry/merge_pull_request` | `daggry/change`, `daggry/pull_request` | `daggry/merge_commit` | Marks the pull request ready, waits for the required checks and merges it. With `update: when-behind`, the default, it first updates the branch with the default branch when the branch is behind. With `update: never` it merges the approved head as it is, when GitHub reports it mergeable: use it for a hotfix, where no re-run is wanted. |

Follow these rules in an effect step.

| Rule | Detail |
|---|---|
| Keys | `uses`, `consumes`, `produces` and `approvals`. A `daggry/merge_pull_request` step also takes `update`. An effect step takes no `lead`, `runs`, `freeze` or `attempts`. |
| `produces` | Exactly the one kind the effect delivers. Such a kind is a fact kind: only Daggry writes it. The effect delivers it from a kind it consumes: both shipped effects deliver from the change. See [Fact kinds](/reference/kinds#fact-kinds). |
| `approvals` | They are asked before the effect applies, and they decide on the change the effect delivers from. A `daggry/merge_pull_request` step marks the pull request ready after they pass, before it waits for checks. |
| A failed or stopped run | The pull request stays a draft, with the reason. Closing it is a person's act. |

Some effects cannot be taken back. After `daggry/merge_pull_request` has delivered from a change, the change is closed, and nothing in the run can amend it. See [Rework](/reference/workflow-rules#rework).

**Sealed:** the records of its `approvals`, then an `observation` with the event `effect-delivered`, the name of the effect and what it delivered.

## Consumes and produces

`consumes` and `produces` name kinds, and they do two jobs. They order the steps, and they set the lineage of the records: the versions a step consumed are the parents of what it produces.

A kind is `daggry/spec`, `daggry/plan`, `daggry/change` or `daggry/work_item`, a kind your project or a catalog defines, such as `project/review`, or a fact kind that an effect delivers, such as `daggry/pull_request`. See [Artifact kinds](/reference/kinds).

For each kind, a step is one of three things.

| The step | Is called | Runs |
|---|---|---|
| Produces the kind and does not consume it | Its creator | When the kinds it consumes exist. |
| Consumes and produces the kind | An amender | After the step that made the version it amends. |
| Consumes the kind and does not produce it | A reader | After the last step that amends the kind. For the one exception, see [Order](/reference/workflow-rules#order). |

In the agent step in [An agent step](#an-agent-step), `dev` consumes and produces `daggry/change`, so it amends the change that an earlier step created.

Four rules complete the picture.

- **A step must seal every kind in `produces`.** A try that seals only some of them, or none, counts as an attempt, and the step tries again.
- **A kind has one creator.** A second step that makes the same kind must also consume it. Otherwise the file is refused.
- **The work item is always readable.** Every step can read the work item and every input, whatever it consumes. Writing `daggry/work_item` in `inputs` or `consumes` is allowed, changes nothing and is never required. A step with no `consumes` is ready when the run starts.
- **Inputs and decisions are never named.** `daggry/input`, `daggry/measurement`, `daggry/verdict`, `daggry/approval`, `daggry/observation` and `daggry/run_lock` cannot appear in `inputs`, `outputs`, `consumes` or `produces`. An input can arrive at any time, so it cannot order anything. A decision is the result of `approvals`. Daggry writes an observation and the run lock itself.

## Approvals

`approvals` lists everything that must pass on what the step produced. For the order and the pass rule, see [Approvals](/reference/approvals).

```yaml
approvals: [org/devgate, daggry/coverage]
```

An entry is the reference of a validator, of a named list of validators or of a shipped validator. A step with no `approvals` passes when it seals what it produces.

When an entry does not pass, the work goes back to the step that produced it. See [Rework](/reference/workflow-rules#rework). For what each validator seals, see [Validators](/reference/validators#one-concept).

## Fail fast

`fail_fast: true` stops a step's validators at the first one that does not pass. Use it when a later validator is slow or costs money, such as a model validator after a build.

```yaml
approvals: [project/build_ok, project/test, project/plain_language]
fail_fast: true
```

| Rule | Detail |
|---|---|
| Absent | `false`: every entry runs, and the work goes back with every failing finding. |
| `true` | Daggry stops after the first entry that does not pass. The entries after it do not run, and seal nothing. |
| People | A person validator is asked only when every entry before it passed, with or without `fail_fast`. |

## Freeze

`freeze` keeps files fixed for the rest of the run, so that a later step cannot change the tests that prove its work.

```yaml
test_writer:
  uses: daggry/agent
  lead: project/test_engineer
  consumes: [daggry/plan]
  produces: [daggry/change]
  approvals: [daggry/fails_on_baseline]
  freeze: [project/tests]
```

The value is a list of area references. An area is a named group of paths that the [Project config](/reference/project-config#areas) defines.

| Rule | Detail |
|---|---|
| Where | Only on a step that produces `daggry/change`. |
| What is frozen | The whole area, from the end of the step: every path the areas hold, with the file digest of each file that exists. A new or changed file in a frozen area is put back, even one the step did not write. Put helpers in another area. |
| When | When the step has passed and later steps can use its change. |
| For how long | For every later step of the run. A changed or missing frozen file is put back and recorded as a `protected-restored` observation. The step does not fail for it. See [Enforcement](/reference/protected-paths#enforcement). |
| A step that froze nothing | Has not passed. The try counts as an attempt. Nothing is checked when the file is loaded, so a repository with no tests yet loads. |
| `daggry/fails_on_baseline` | Valid only on a step with `freeze`. It passes when a frozen test for every criterion of the plan fails on the change of the test step: the baseline plus the stub. See [Baseline proof](/reference/validators#baseline-proof). |

Only a person can open a frozen path, and only one path at a time. A specialist that believes a frozen file is wrong asks in the thread and names the path. A yes from a member of the group that is asked, or of `default_group`, opens that path for the next attempt, and Daggry seals the grant as an approval. The path can be a new one. See [Frozen paths](/reference/protected-paths#frozen-paths).

`freeze` is the one setting about paths in a workflow, and it can only narrow. What a step can write is set outside the workflow: the `writes` of the specialist or the command, the areas of the project, and the protected paths.

## Attempts

`attempts` is the most tries an agent step gets, including the first. The limit stops a run from repeating without end.

```yaml
attempts: 5
```

| Rule | Detail |
|---|---|
| Where | Only on an agent step. |
| Absent | The tenant's `limits.attempts`. Where the tenant sets none, 10. |
| Highest value | The tenant's `limits.attempts`. A file that asks for more is refused. |
| What counts | Each try, once. A try is one run of the step, whether or not it seals a version, and however many records it seals. |
| What does not count | A step that runs again because an earlier step was reworked, a new pod after a crash or another infrastructure failure, and a reply in the thread with no new version. |

For what happens when a step has used its attempts, see [Bounds](/reference/workflow-rules#bounds).

## What a workflow cannot say

A workflow file is data: steps, kinds and references. Some things you might look for have no key, on purpose.

| Not in a workflow | What to do instead |
|---|---|
| A condition, a branch, an expression, a variable or a repeat instruction | Use a [limit](/reference/validators#a-limit) with `else` to ask a person only when a change exceeds a bound. Use triggers in the tenant config to route work to one workflow or another. Repetition comes from [rework](/reference/workflow-rules#rework), bounded by `attempts`. |
| Two steps that work at the same time | Write them in sequence, or use two runs. A run has one workspace and one branch, and one step runs at a time. |
| A workflow that uses another workflow | Copy the steps. |
| One pass of a step for each item of a list | Give one step several tries, or start one run for each item. See [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first), which ends with both workarounds. |
| A person as a step | List a person validator in `approvals`, or let a person hand in a [run input](#file-shape). |
| A count of yeses, or a rule that two different people answer | Not available. To ask two groups, list two person validators. See [A person validator](/reference/validators#a-person-validator). |
| What one step can write | The `writes` of the specialist or the command. It bounds every step. |
| A time or a spend limit | `timeout` and `max_spend` of a specialist, `timeout` of a command, and the tenant config. See [Bounds](/reference/workflow-rules#bounds). |
| A handler for a failed step, or a clean-up step | Nothing. A failed run keeps its trail and its draft pull request. |
| "Nothing to do" as a good result | A command that finds nothing to do exits with a code other than 0, and the run ends `failed` with the reason. |
| A change to the workflow during a run | Start a new run. |

## What each step seals

The evidence trail of a run follows from its workflow: each part of a step seals a fixed set of records. Use this section to predict the trail of a workflow, or to find a step in one. For the whole-run picture, with lineage and a timeline, see [The evidence trail](/reference/evidence-trail).

<StepTrail />

Three rules hold for every record.

- **A step hands in a body, and code adds the rest.** A specialist writes the body of a spec or a plan and nothing else. Code adds the parents, the producer, the time, the `meta` keys, the digest and the signature. See [Fields](/reference/envelope#fields).
- **`parents` is the lineage.** The versions a step consumed are the parents of what it produces. A new version of a kind also names the version before it and every input sealed since. See [What points at what](/reference/evidence-trail#what-points-at-what).
- **An id counts.** `spec-2` is the second spec of the run and `change-4` its fourth change, whichever step or attempt sealed it.

### When the run starts

These records do not depend on the steps.

| Record | How many | Parents |
|---|---|---|
| `work-item`, then `run-lock` | One each | None |
| A run input, such as a `spec` | One for each kind in `inputs` other than `daggry/work_item`, when a person hands it in | The work item |

### An agent or command step seals

| Record | How many | When |
|---|---|---|
| Each kind in `produces` | One version for each attempt that sealed it | The step handed the kind in. For `change`: the step changed the workspace. |
| `measurement`, label `red` | One for each criterion of the plan, all read from one run of the canonical validator. They share the id `<step>-red`, and the field `criterion` tells them apart. | The step has `freeze` |

- **Frozen files:** a `change` of a step with `freeze` also holds the set of frozen paths and their file digests.
- **Who did it:** a record of an agent step carries the specialist's reference and the digest of its folder. A record of a command step carries no specialist.
- **Nothing sealed:** a question to a person seals nothing. The answer is an `input`.

### Its approvals seal

Each entry of `approvals` seals its own record, bound to the digest of the version it decides on.

| Entry | Record | How many |
|---|---|---|
| Command validator | `measurement`, label `head` | One for each command validator. |
| `daggry/limit`, `daggry/rubric` or a shipped validator | `verdict` | One for each entry |
| Person validator | `approval` or `input` | One for each reply: an `approval` for a yes, an `input` for anything else |

A named list seals nothing of its own: the trail holds what its members seal. The entries that are not a person validator all run, even after one did not pass. A person validator is asked only after everything before it passed, so after the first non-pass it seals nothing for that version.

### An effect step seals

| Record | How many | When |
|---|---|---|
| The records of its `approvals` | As in the table before this one | Before the effect applies |
| `observation`, event `effect-delivered` | One for each delivery | The effect delivered its result. The record is the version of the fact kind, such as `daggry/pull_request`. |

An effect that is applied again because its step is stale seals a new `effect-delivered` record. A retry after a crash returns the same result and seals no second delivery.

### At any time

| When | Record |
|---|---|
| A person who can write to the repository says something in the thread | `input`, one for each comment, review comment or edit |
| A step writes a path it cannot write | `observation`, event `protected-restored`, one for each path put back. The step goes on. |
| A step has used its attempts | `observation`, event `attempts-exhausted` |
| A person grants a step one more allowance, or opens a frozen path | `approval` |
| A step will run again because an earlier step was reworked | `observation`, event `step-stale` |
| A wait for a person expires | `observation`, event `wait-expired` |
| A run parks, or a parked run waits too long | `observation`, events `run-parked` and `parking-expired` |
| A run passes `limits.run_timeout` | `observation`, event `run-timeout` |
| An agent or Daggry asks a group in the thread | `observation`, event `asked` |
| A trigger cannot start a run | `observation`, event `start-refused` |
| A step fails the run | `observation`, event `step-failed` |

### Reading a workflow's trail

To predict a trail, walk the workflow in its derived order and apply the tables. This is the trail of `issue_to_pr`, the workflow in [A worked example](#a-worked-example), by step. A range covers the tries a step can take.

| Step | Records | How many |
|---|---|---|
| The start | `work-item`, `run-lock`, and `base` when a step lists `daggry/no_regression` | 1 each. The runner seals `base` after `setup` and before the first step, with the id `base` and no step stamp. |
| `pm` | `spec`, then an `approval`, or an `input` for each reply that is not a yes | 1 to 4 specs, 1 approval |
| `architect` | `plan`, then an `approval` or inputs | 1 to 10 plans with the default of 10 attempts, 1 approval |
| `test_writer` | `change` with the frozen tests, the `red` measurements and the verdict of `daggry/fails_on_baseline` | 1 to 3 changes. For each: 1 `red` measurement for each criterion, 1 verdict |
| `dev` | `change`, then measurements and verdicts | 1 to 5 changes. For each: 1 measurement for `project/test` and 1 for `org/licence_terms`, then 3 verdicts (`project/no_skips`, `daggry/no_regression`, `daggry/coverage`). |
| `open` | `observation`, `effect-delivered` | 1, and 1 more each time the step runs again |
| `code_review` | `project/review` | 1, and 1 more each time the step runs again |
| `merge` | An `approval`, or an `input` for each reply that is not a yes. Then `observation`, `effect-delivered`. | 1 approval, 1 observation |
| Any time | `input` for each comment, and any observation in the list of [observations](/reference/kinds#daggry-observation) that belongs to a run, when it happens. The tenant observations, such as `start-refused`, belong to no run. | 0 or more |

A step that waits as `stuck` gets one more allowance when a person grants one, so its counts can pass the ranges. For one run of this workflow record by record, see [One run, record by record](/reference/evidence-trail#one-run-record-by-record). For the fields of each record, see [Artifact kinds](/reference/kinds). To verify a trail yourself, see [Verify a run](/guide/how-to/verify-a-run).

## A worked example

This is `issue_to_pr`, the main example of this site: from an issue to a merged pull request, with the tests written first. It is the file `.daggry/workflows/issue_to_pr.yaml` of the project `example/shop-web`.

```yaml
format: daggry/workflow@1
workflow:
  name: "issue to PR"
  purpose: "Turn a labelled issue into a merged pull request, with the tests written first."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
  steps:
    pm:
      uses: daggry/agent
      lead: project/product_manager
      consumes: [daggry/work_item]
      produces: [daggry/spec]
      approvals: [project/product_owner]
      attempts: 4
    architect:
      uses: daggry/agent
      lead: project/software_architect
      consumes: [daggry/spec]
      produces: [daggry/plan]
      approvals: [project/product_owner]
    test_writer:
      uses: daggry/agent
      lead: project/test_engineer
      consumes: [daggry/plan]
      produces: [daggry/change]
      approvals: [daggry/fails_on_baseline]
      freeze: [project/tests]
    dev:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/plan, daggry/change]
      produces: [daggry/change]
      approvals: [org/devgate, daggry/coverage]
      attempts: 5
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
    code_review:
      uses: daggry/agent
      lead: project/code_reviewer
      consumes: [daggry/spec, daggry/plan, daggry/change]
      produces: [project/review]
    merge:
      uses: daggry/merge_pull_request
      consumes: [daggry/change, daggry/pull_request, project/review]
      produces: [daggry/merge_commit]
      approvals: [project/maintainer]
```

The steps run in this order: `pm`, `architect`, `test_writer`, `dev`, `open`, `code_review`, `merge`.

| Reference | Defined in |
|---|---|
| `daggry/agent`, `daggry/open_pull_request`, `daggry/merge_pull_request`, `daggry/fails_on_baseline`, `daggry/coverage`, and the `daggry/` kinds | What Daggry ships. |
| `org/devgate` | The catalog `org`. It is a named list of validators. |
| `project/product_manager`, `project/software_architect`, `project/test_engineer`, `project/developer`, `project/code_reviewer` | Specialist folders of the project. |
| `project/product_owner`, `project/maintainer` | `validators` of the project config. Each is a person validator bound to a group of the tenant. |
| `project/tests` | `areas` of the project config. |
| `project/review` | `kinds` of the project config. |

Follow a run through the trail in this order.

| Step | What happens | What the trail gains |
|---|---|---|
| `pm` | The product manager writes a spec from the objective. The product owner replies, and the specialist writes it again. A yes passes the step. | A `spec` for each try, an `input` for each reply, an `approval` bound to the last spec. |
| `architect` | The software architect reads the approved spec and writes a plan, the same way. | A `plan` for each try, inputs, an `approval`. |
| `test_writer` | The test engineer writes one test for each criterion. `daggry/fails_on_baseline` passes when each fails on the baseline. The whole area `tests` is frozen. | A `change`, the `red` measurements and a verdict. |
| `dev` | The developer amends the change until `org/devgate` and `daggry/coverage` pass. Each non-pass sends the findings back, and each try counts against its 5 attempts. | A `change`, measurements and verdicts for each try. |
| `open` | Daggry opens a draft pull request, so people can follow the run through. | An `observation`. |
| `code_review` | The code reviewer reads the spec, the plan and the change and writes a review. | A `project/review`. |
| `merge` | Daggry asks the maintainer about the change. After a yes, Daggry marks the pull request ready, waits for the required checks and merges it. | An `approval` bound to the change, then an `observation`. |

Three things follow from the rules.

- **A reply at `merge` goes back to `dev`.** When the maintainer replies with anything but a yes at `merge`, `dev` gets the reply and seals a new change. `open` and `code_review` are stale: the pull request is updated and the review is written again. `merge` then asks about the new digest.
- **A new version needs a new yes.** An approval is bound to a digest, so a change that is sealed after an approval is not approved, as with a stale approval on a pull request.
- **A run does not go back to the plan from `merge`.** A reply at `merge` returns to the step that made the change. The plan is reworked only when something listed on the step that made it does not pass. To redo the plan later, start a new run. After the merge the change is closed, and a change of mind needs a new run too.

For the rules behind these, see [Rework](/reference/workflow-rules#rework) and [Stale steps](/reference/workflow-rules#stale-steps).

## Schema

The workflow file has a published JSON Schema (draft 2020-12): [workflow.json](/schemas/workflow.json). The schema checks the shape of a file: the keys, the form of a reference, and which keys go with which `uses`. It cannot check the rules in the next table. The loader checks those when you run `daggry inspect` and when a run starts.

| Not checked by the schema | Checked by |
|---|---|
| That a reference resolves, and that it is the sort its place needs | The loader. See [References](/reference/names). |
| The order of the steps | The loader. See [Order](/reference/workflow-rules#order). |
| Every other rule | The loader. See [Load errors](/reference/workflow-rules#load-errors). |

::: details Schema: workflow file
This is the content of [workflow.json](/schemas/workflow.json).

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/workflow@1",
  "title": "daggry/workflow@1: the workflow file",
  "description": "A workflow: what a run starts and ends with, and the steps. A step names its module in uses, and the other keys are the module's and the step's.",
  "type": "object",
  "required": [
    "format",
    "workflow"
  ],
  "additionalProperties": false,
  "properties": {
    "format": {
      "const": "daggry/workflow@1",
      "description": "Always daggry/workflow@1."
    },
    "workflow": {
      "type": "object",
      "required": [
        "name",
        "purpose",
        "inputs",
        "outputs",
        "steps"
      ],
      "additionalProperties": false,
      "properties": {
        "name": {
          "type": "string",
          "minLength": 1,
          "description": "The title people see. It is not an identifier: a trigger refers to the workflow by its reference, such as project/issue_to_pr or org/issue_to_pr."
        },
        "purpose": {
          "type": "string",
          "minLength": 1,
          "description": "One line for people. No agent receives it."
        },
        "inputs": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindReference"
          },
          "uniqueItems": true,
          "description": "The kinds a run starts with. Daggry seals daggry/work_item for every run. A person hands in any other kind, and the run waits for it."
        },
        "outputs": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindReference"
          },
          "uniqueItems": true,
          "description": "The kinds a run ends with. A step must produce each."
        },
        "steps": {
          "type": "object",
          "additionalProperties": {
            "$ref": "#/$defs/step"
          },
          "propertyNames": {
            "$ref": "#/$defs/stepName"
          },
          "minProperties": 1,
          "description": "The steps, keyed by step name. Order is derived from consumes and produces."
        }
      },
      "description": "The workflow."
    }
  },
  "$defs": {
    "name": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A name: a lowercase letter, then lowercase letters, digits and _."
    },
    "reference": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*/[a-z][a-z0-9_]*$",
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the tenant config."
    },
    "areaReference": {
      "type": "string",
      "pattern": "^project/[a-z][a-z0-9_]*$",
      "description": "An area of the project: project/name."
    },
    "kindReference": {
      "allOf": [
        {
          "$ref": "#/$defs/reference"
        },
        {
          "not": {
            "pattern": "^daggry/(input|measurement|verdict|approval|observation|run_lock)$"
          }
        }
      ],
      "description": "A kind that a step can consume or produce. Never a record that only Daggry writes: daggry/input, daggry/measurement, daggry/verdict, daggry/approval, daggry/observation or daggry/run_lock."
    },
    "validatorReference": {
      "allOf": [
        {
          "$ref": "#/$defs/reference"
        },
        {
          "not": {
            "pattern": "^daggry/(agent|command|open_pull_request|merge_pull_request|revert|rubric|limit)$"
          }
        }
      ],
      "description": "A validator, a named list or a shipped validator. Never a step module, and never daggry/rubric or daggry/limit, which need keys."
    },
    "stepName": {
      "allOf": [
        {
          "$ref": "#/$defs/name"
        },
        {
          "not": {
            "enum": [
              "spec",
              "plan",
              "change",
              "work_item",
              "input",
              "measurement",
              "verdict",
              "approval",
              "observation",
              "run_lock",
              "pull_request",
              "merge_commit"
            ]
          }
        }
      ],
      "description": "A step name: a name that is not the name of a kind Daggry ships."
    },
    "step": {
      "type": "object",
      "required": [
        "uses",
        "produces"
      ],
      "additionalProperties": false,
      "properties": {
        "uses": {
          "$ref": "#/$defs/module",
          "description": "The module that does the step: daggry/agent, daggry/command, or an effect of Daggry such as daggry/open_pull_request."
        },
        "lead": {
          "$ref": "#/$defs/reference",
          "description": "With daggry/agent: the specialist that leads the step."
        },
        "runs": {
          "$ref": "#/$defs/reference",
          "description": "With daggry/command: the command that runs."
        },
        "consumes": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindReference"
          },
          "uniqueItems": true,
          "description": "The kinds that must exist before the step starts. They are also the parents of what the step hands in."
        },
        "produces": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindReference"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The kinds the step must seal, all of them. For an effect: the one fact kind it delivers."
        },
        "approvals": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/validatorReference"
          },
          "uniqueItems": true,
          "description": "Everything that must pass on what the step produced, in listed order: validators or named lists of validators."
        },
        "fail_fast": {
          "type": "boolean",
          "description": "true: after the first entry of approvals that does not pass, the remaining entries do not run. Absent: false, and every entry runs."
        },
        "freeze": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/areaReference"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "Areas, as project/name. Every path of each area is frozen from the end of the step, when its change becomes available. Not on an effect step."
        },
        "attempts": {
          "type": "integer",
          "minimum": 1,
          "description": "With daggry/agent: the most tries the step gets, counting the first. Absent: the tenant's limits.attempts."
        },
        "update": {
          "enum": [
            "when-behind",
            "never"
          ],
          "description": "With daggry/merge_pull_request: when-behind (the default) updates the branch with the default branch before the merge when it is behind; never merges the approved head as it is, when GitHub reports it mergeable."
        }
      },
      "allOf": [
        {
          "if": {
            "required": [
              "uses"
            ],
            "properties": {
              "uses": {
                "const": "daggry/agent"
              }
            }
          },
          "then": {
            "required": [
              "lead"
            ],
            "properties": {
              "runs": false,
              "update": false
            }
          }
        },
        {
          "if": {
            "required": [
              "uses"
            ],
            "properties": {
              "uses": {
                "const": "daggry/command"
              }
            }
          },
          "then": {
            "required": [
              "runs"
            ],
            "properties": {
              "lead": false,
              "attempts": false,
              "update": false
            }
          }
        },
        {
          "if": {
            "required": [
              "uses"
            ],
            "properties": {
              "uses": {
                "allOf": [
                  {
                    "$ref": "#/$defs/module"
                  },
                  {
                    "not": {
                      "enum": [
                        "daggry/agent",
                        "daggry/command"
                      ]
                    }
                  }
                ]
              }
            }
          },
          "then": {
            "properties": {
              "produces": {
                "maxItems": 1
              },
              "lead": false,
              "runs": false,
              "attempts": false,
              "freeze": false
            }
          }
        },
        {
          "if": {
            "required": [
              "uses"
            ],
            "properties": {
              "uses": {
                "const": "daggry/open_pull_request"
              }
            }
          },
          "then": {
            "properties": {
              "update": false
            }
          }
        }
      ],
      "description": "One step. The keys consumes, produces and approvals belong to every step. The others belong to the module in uses."
    },
    "module": {
      "type": "string",
      "pattern": "^daggry/[a-z][a-z0-9_]*$",
      "description": "A module of Daggry: daggry/name."
    }
  }
}
```
:::

## Next steps

Next, learn the rules that order the steps and handle failures in [Workflow rules](/reference/workflow-rules).
