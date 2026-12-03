# Workflow file

*Reference*

A workflow is one YAML file that says how one piece of work is wired: the steps, what each step needs, what it makes and what must pass on the result. This page defines every key you write, with one worked example. Read it when you write or review a workflow. To write your first one, follow [Write a workflow](/guide/how-to/write-a-workflow). For how Daggry orders the steps and sends work back, see [Workflow rules](/reference/workflow-rules). For how a name is resolved, see [References](/reference/names).

Every step ends with a seal. Daggry signs what the step produced as a record and adds the record to the evidence trail, so the trail shows which step did what. Each part of this page says what it seals.

The examples on this page are illustrative. They are the files of one example project, `example/shop-web`.

<WorkflowAnatomy />

The diagram shows the parts of a workflow from top to bottom: the header, an agent step that a person approves, a step that writes and freezes the tests, a step that code decides on, and two effect steps. Beside each part it names the records the part seals.

## File shape

A workflow file has a `format` line and one `workflow` object. This file builds a feature from a spec that a person hands in.

```yaml
format: "daggry/workflow@1"
workflow:
  name: "build from a written spec"
  purpose: "Build a feature from a spec that a person hands in."
  inputs:  ["work_item@1", "spec@1"]
  outputs: ["pull_request@1"]
  steps:
    architect:
      uses: "agent@1"
      lead: "software_architect"
      consumes: ["spec@1"]
      produces: ["plan@1"]
      approvals: ["product_owner"]
    build:
      uses: "agent@1"
      lead: "developer"
      consumes: ["plan@1"]
      produces: ["change@1"]
      approvals: ["project", "coverage@1"]
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
```

The table lists the keys of the file.

| Key | Required | Meaning |
|---|---|---|
| `format` | yes | Always `"daggry/workflow@1"`. |
| `workflow.name` | yes | The title people see. It is not an identifier: a trigger, a catalog and `daggry run` refer to the workflow by its file name or its catalog key. |
| `workflow.purpose` | yes | One line for people. `daggry check` prints it. It is never given to an agent and never interpreted. |
| `workflow.inputs` | yes | The kinds a run starts with. The list can be empty. |
| `workflow.outputs` | yes | The kinds a run ends with. A step must produce each of them. |
| `workflow.steps` | yes | A map of [steps](#steps), keyed by step name. It holds at least one step. |

A run is done when every step has passed.

**Run inputs.** Daggry seals `work_item@1`, the objective, for every run. Any other kind in `inputs` is a run input: a person hands it in, and the run waits for it (`waiting_for: input`). In the example, the person hands in the spec, and the record names them as its author. A member of a group the run pinned hands a run input in, through the thread. No command to hand in a run input is defined yet. See [Open points](/roadmap#open-points). A later step can amend a run input like any other kind.

**What the file never holds.** A workflow is structure only. It holds no path, no command line, no person, no channel, no text for an agent and no number other than `attempts`. Each of those has another home: see [The five places](/reference/names#the-five-places). The objective comes with each run: from the issue, from a trigger or from `daggry run`.

**Quoting.** In a workflow file every string is quoted, and the loader refuses an unquoted value. The examples also write every list in flow form, `["a", "b"]`. For the YAML the loader accepts, see [YAML subset](/reference/workflow-rules#yaml-subset).

## Steps

A step is one entry of `workflow.steps`. Its key is the step name. A step says what does it, what it needs, what it makes, what must pass on the result, what it freezes and how many tries it gets. The table lists the keys.

| Key | Required | Meaning |
|---|---|---|
| `uses` | yes | What does the step: `agent@1`, `command@1` or an effect, such as `open_pull_request@1`. Always a published name. |
| `lead` | with `agent@1` | The specialist that leads the step. See [An agent step](#an-agent-step). |
| `runs` | with `command@1` | The name of a command. See [A command step](#a-command-step). |
| `consumes` | no | The kinds that must exist before the step starts. See [Consumes and produces](#consumes-and-produces). |
| `produces` | yes | The kinds the step must seal, all of them. |
| `approvals` | no | Everything that must pass on what the step produced. See [Approvals](#approvals). |
| `freeze` | no | Area names. Only on a step that produces `change@1`. See [Freeze](#freeze). |
| `attempts` | no | The most tries the step gets. Only on an agent step. See [Attempts](#attempts). |

A step name starts with a lowercase letter and holds lowercase letters, digits and `_`. It cannot be the name of a kind, such as `plan` or `pull_request`.

There are three sorts of step, and `uses` says which. No key changes what a sort does: an agent step never decides whether its own work passes, and a command step never starts an agent.

| Step | `uses` | What it does | What it seals |
|---|---|---|---|
| [Agent step](#an-agent-step) | `agent@1` | A specialist does work. | Each kind in `produces`, such as a `spec`, a `plan` or a `change`. |
| [Command step](#a-command-step) | `command@1` | A command you define runs in the runner. | Each kind in `produces`, most often a `change`. |
| [Effect step](#an-effect-step) | The name of an effect | Daggry delivers a result outside the workspace. | An `observation` that names what was delivered. |

The file does not say in which order the steps run. Daggry derives the order from `consumes` and `produces`, and `daggry check` prints it. See [Order](/reference/workflow-rules#order).

### An agent step

A specialist does the work of the step. The step names who leads and holds no prompt and no task note: the specialist's instructions say how the work is done, and the objective of the run says what is wanted. This is the step `dev` of the [worked example](#a-worked-example).

```yaml
dev:
  uses: "agent@1"
  lead: "developer"
  consumes: ["plan@1", "change@1"]
  produces: ["change@1"]
  approvals: ["devgate@3", "coverage@1"]
  attempts: 5
```

`lead` names a specialist, which is a folder with its instructions, its engine and its standing limits. A bare name, `"developer"`, is the folder `.daggry/specialists/developer/` of the project. A name such as `"developer@1"` is one a catalog publishes. See [Specialists](/reference/project-config#specialists).

<SpecialistReceives />

The diagram shows what an agent step is given: the specialist's instructions, the objective of the run, the evidence trail so far, the kinds it must produce and what it can write.

Four rules hold for every agent step.

- **It reads the whole trail.** `consumes` sets the order of the steps and the lineage of the records, and nothing else. The specialist can read every record of the run, with the consumed versions first: the latest spec and plan, what people said since, and the findings that still fail.
- **The workflow names only the lead.** Whether the lead hands part of the work to a subagent or to another specialist is the specialist's own business, and the workflow never sees it.
- **It can ask.** When the specialist needs something only a person knows, it posts a question in the thread, and the run waits for the reply. The reply is sealed as input.
- **It writes only when it produces a change.** A step that produces `change@1` can write the workspace, inside the `writes` of its specialist. Any other step gets the workspace read-only. A write outside what the step can write is put back to the content it had before the step wrote it, which for a protected path is the baseline, and recorded as a `protected-restored` observation. The step does not fail for it, and a put-back adds no try beyond the one it happened in. See [What a step can write](/reference/protected-paths#what-a-step-can-write) and [Enforcement](/reference/protected-paths#enforcement).

**Sealed:** each kind in `produces`. Every record carries the specialist's name and the digest of its folder, so the trail shows who did the work and under which version of the instructions.

### A command step

A command you define runs in the runner. Use it for work that a fixed program does, with no agent. This is the only step of the workflow `nightly_export`.

```yaml
format: "daggry/workflow@1"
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
```

`runs` on the step is the name of a command, and `run` in the command's definition is the program and its arguments. The project config defines the command:

```yaml
# .daggry/project.yaml (excerpt)
commands:
  export_data: { run: [sh, scripts/export.sh], writes: [exports], timeout: 600 }
```

For the keys of a command, see [Commands](/reference/project-config#commands). Three rules hold for every command step.

- **It takes no `attempts`.** When what it produced does not pass, the work goes back to the nearest agent step before it. With no agent step before it, as here, a code non-pass fails the run.
- **A command that exits with a code other than 0 fails the run.**
- **It can hand in a kind that is not a change.** The command writes the body to `$DAGGRY_HANDIN/<kind>`, and Daggry checks and seals it. See [Extension kinds](/reference/kinds#extension-kinds).

`inputs: []` is valid. Daggry still seals the work item, with the objective of the trigger or of `daggry run`, and no step waits for it.

**Sealed:** each kind in `produces`. In the example that is a `change` for what the command wrote.

### An effect step

An effect delivers a result outside the workspace, such as a pull request. An effect runs in the control plane, never in a runner, so no agent holds the credential that delivers. These are the last two steps of the workflow `fix_docs`.

```yaml
open:
  uses: "open_pull_request@1"
  consumes: ["change@1"]
  produces: ["pull_request@1"]
publish:
  uses: "merge_pull_request@1"
  consumes: ["change@1", "pull_request@1"]
  produces: ["merge_commit@1"]
```

The table lists the two effects that ship with Daggry. For what each does in full, see [Effects](/reference/platform#effects).

| `uses` | `consumes` must hold | `produces` must be | What it does |
|---|---|---|---|
| `open_pull_request@1` | `change@1` | `pull_request@1` | Opens a draft pull request. The pull request follows the run's branch, so a later version of the change updates it. |
| `merge_pull_request@1` | `change@1`, `pull_request@1` | `merge_commit@1` | Marks the pull request ready and merges it. |

The table lists the rules of an effect step.

| Rule | Detail |
|---|---|
| Keys | `uses`, `consumes`, `produces` and `approvals`. An effect step takes no `lead`, `runs`, `freeze` or `attempts`. |
| `produces` | Exactly the one kind the effect delivers. Such a kind is a fact kind: only Daggry writes it. The effect delivers it from a kind it consumes: both shipped effects deliver from the change. See [Fact kinds](/reference/kinds#fact-kinds). |
| `approvals` | They are asked before the effect applies, and they judge the change the effect delivers from. The pull request stays a draft until they pass. |
| A failed or stopped run | An open pull request stays open as a draft, with the reason. Closing it is a person's act. |
| Other effects | Your tenant can register more, such as `tag_release@1`. See [Extensions](/reference/tenant-config#extensions). |

Some effects cannot be taken back. After `merge_pull_request@1` has delivered from a change, the change is closed, and nothing in the run can amend it. See [Rework](/reference/workflow-rules#rework).

**Sealed:** the records of its `approvals`, then an `observation` with the event `effect-delivered`, the name of the effect and what it delivered.

## Consumes and produces

`consumes` and `produces` name kinds, and they do two jobs. They order the steps, and they set the lineage of the records: the versions a step consumed are the parents of what it produces.

A kind is `spec@1`, `plan@1`, `change@1` or `work_item@1`, a kind your project or a catalog defines, such as `review`, or a fact kind that an effect delivers, such as `pull_request@1`. See [Artifact kinds](/reference/kinds).

For each kind, a step is one of three things. The table lists them.

| The step | Is called | Runs |
|---|---|---|
| Produces the kind and does not consume it | Its creator | When the kinds it consumes exist. |
| Consumes and produces the kind | An amender | After the step that made the version it amends. |
| Consumes the kind and does not produce it | A reader | After the last step that amends the kind. For the one exception, see [Order](/reference/workflow-rules#order). |

In the agent step shown earlier, `dev` consumes and produces `change@1`, so it amends the change that an earlier step created.

Four rules complete the picture.

- **A step must seal every kind in `produces`.** A try that seals only some of them, or none, counts as an attempt, and the step tries again.
- **A kind has one creator.** A second step that makes the same kind must also consume it. Otherwise the file is refused.
- **The work item is always readable.** Every step can read the work item and every input, whatever it consumes. Writing `work_item@1` in `inputs` or `consumes` is allowed, changes nothing and is never required. A step with no `consumes` is ready when the run starts.
- **Inputs and decisions are never named.** `input@1`, `measurement@1`, `verdict@1`, `approval@1`, `observation@1` and `run_lock@1` cannot appear in `inputs`, `outputs`, `consumes` or `produces`. An input can arrive at any time, so it cannot order anything. A decision is the result of `approvals`. Daggry writes an observation and the run lock itself.

## Approvals

`approvals` lists everything that must pass on what the step produced: code first, people last. Code seals a verdict; only a person seals an approval.

```yaml
approvals: ["devgate@3", "coverage@1"]
```

An entry is a validator, a judge, a check, a threshold or an approver. The entries run in the order listed, and the first one that does not pass decides. So a person is asked only after everything listed before them has passed. A step with no `approvals` passes when it seals what it produces.

When an entry does not pass, the work goes back to the step that produced it. See [Rework](/reference/workflow-rules#rework). For the five sorts of entry, what each seals and how a tenant forces an approval, see [Approvals](/reference/approvals).

## Freeze

`freeze` keeps files fixed for the rest of the run, so that a later step cannot change the tests that prove its work.

```yaml
test_writer:
  uses: "agent@1"
  lead: "test_engineer"
  consumes: ["plan@1"]
  produces: ["change@1"]
  approvals: ["fails_on_baseline@1"]
  freeze: ["tests"]
```

The value is a list of area names. An area is a named group of paths that the [Project config](/reference/project-config#areas) defines. The table lists the rules.

| Rule | Detail |
|---|---|
| Where | Only on a step that produces `change@1`. |
| What is frozen | The files the step wrote inside those areas, each with its file digest. A file the step did not write is not frozen. |
| When | When the step has passed and later steps can use its change. |
| For how long | For every later step of the run. A changed or missing frozen file is put back and recorded as a `protected-restored` observation. The step does not fail for it. See [Enforcement](/reference/protected-paths#enforcement). |
| A step that froze nothing | Has not passed. The try counts as an attempt. Nothing is checked when the file is loaded, so a repository with no tests yet loads. |
| `fails_on_baseline@1` | Valid only on a step with `freeze`. It passes when a frozen test for every criterion of the plan fails on the baseline. See [Baseline proof](/reference/conformance#baseline-proof). |

Only a person can open a frozen path, and only one path at a time. A specialist that believes a frozen file is wrong asks in the thread and names the path. A yes from a member of a group the run pinned opens that path for the next attempt, and Daggry seals the grant as an approval. See [Frozen paths](/reference/protected-paths#frozen-paths).

`freeze` is the one setting about paths in a workflow, and it can only narrow. What a step can write is a standing limit, set outside the workflow: the `writes` of the specialist or the command, the tenant's areas for the workspace, and the protected paths.

## Attempts

`attempts` is the most tries an agent step gets, the first included. The limit keeps a run from repeating without end.

```yaml
attempts: 5
```

The table lists the rules.

| Rule | Detail |
|---|---|
| Where | Only on an agent step. |
| Absent | The tenant's default, `limits.attempts.default`. Where the tenant sets none, 3. |
| Highest value | The tenant's `limits.attempts.max`. A file that asks for more is refused. |
| What counts | Each try, once. A try is one run of the step, whether or not it seals a version, and however many records it seals. |
| What does not count | A step that runs again because an earlier step was reworked, a retry of a job after a crash, and a reply in the thread with no new version. |

For what happens when a step has used its attempts, see [Bounds](/reference/workflow-rules#bounds).

## What a workflow cannot say

A workflow file is data: steps, kinds and names. Some things you might look for have no key, on purpose. The table lists them and what to do instead.

| Not in a workflow | What to do instead |
|---|---|
| A condition, a branch, an expression, a variable or a repeat instruction | Use a [threshold](/reference/approvals#thresholds) to ask a person only when a change passes a limit. Use triggers in the tenant config to route work to one workflow or another. Repetition comes from [rework](/reference/workflow-rules#rework), bounded by `attempts`. |
| Two steps that work at the same time | Write them in sequence, or use two runs. A run has one workspace and one branch, and one step runs at a time. |
| A workflow that uses another workflow | Copy the steps. |
| One pass of a step for each item of a list | Give one step several tries, or start one run for each item. See [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first), which ends with both workarounds. |
| A person as a step | List an approver in `approvals`, or let a person hand in a [run input](#file-shape). |
| A count of yeses, or a rule that two different people answer | Not available. To ask two groups, list two approvers. See [Approvers](/reference/approvals#approvers). |
| What one step can write | The `writes` of the specialist or the command. It is a standing limit. |
| A time or a spend limit | `timeout` and `max_spend` of a specialist, `timeout` of a command, and the tenant config. See [Bounds](/reference/workflow-rules#bounds). |
| A handler for a failed step, or a clean-up step | Nothing. A failed run keeps its trail and its draft pull request. |
| "Nothing to do" as a good result | A command that finds nothing to do exits with a code other than 0, and the run ends `failed` with the reason. |
| A change to the workflow during a run | Start a new run. |

## What each step seals

The evidence trail of a run follows from its workflow: each part of a step seals a fixed set of records. Read this section to predict the trail of a workflow, or to find a step in one. For the whole-run picture, with lineage and a timeline, see [The evidence trail](/reference/evidence-trail).

<StepTrail />

The diagram shows one row for each point of a run and the records it seals. The tables give the exact rule for each.

Three rules hold for every record.

- **A step hands in a body, and code adds the rest.** A specialist writes the body of a spec or a plan and nothing else. Code adds the parents, the producer, the time, the `meta` keys, the digest and the signature. See [Fields](/reference/envelope#fields).
- **`parents` is the lineage.** The versions a step consumed are the parents of what it produces. A new version of a kind also names the version before it and every input sealed since. See [What points at what](/reference/evidence-trail#what-points-at-what).
- **An id counts.** `spec-2` is the second spec of the run and `change-4` its fourth change, whichever step or attempt sealed it.

### When the run starts

These records do not depend on the steps.

| Record | How many | Parents |
|---|---|---|
| `run-lock`, then `work-item` | One each | None |
| A run input, such as a `spec` | One for each kind in `inputs` other than `work_item@1`, when a person hands it in | The work item |

### An agent or command step seals

| Record | How many | When |
|---|---|---|
| Each kind in `produces` | One version for each attempt that sealed it | The step handed the kind in. For `change`: the step changed the workspace. |
| `measurement`, label `red` | One for each criterion of the plan. They share the id `<step>-red`, and the field `criterion` tells them apart. | The step has `freeze` |

- **Frozen files:** a `change` of a step with `freeze` also holds the set of frozen paths and their file digests.
- **Who did it:** a record of an agent step carries the specialist's name and the digest of its folder. A record of a command step carries no specialist.
- **Nothing sealed:** a question to a person seals nothing. The answer is an `input`.

### Its approvals seal

Each entry of `approvals` seals its own record, bound to the digest of the version it judges.

| Entry | Record | How many |
|---|---|---|
| Validator | `measurement`, label `head` | One for each validator. `project` counts as each validator of `verification` in the project config. |
| Validators listed next to each other | `verdict` of the default judge | One for each such list of neighbours, over their measurements |
| Judge | `verdict` | One for each judge |
| `no_regression@1` | `measurement`, label `base` | One in a run, when the baseline is not measured yet |
| Threshold | `observation`, event `threshold-held` or `threshold-missed` | One, with the facts it read |
| Approver | `approval` or `input` | One for each reply: an `approval` for a yes, an `input` for anything else |

A check seals nothing of its own: the trail holds what its members seal. An entry that comes after the first non-pass does not run on that version, so it seals nothing for it.

### An effect step seals

| Record | How many | When |
|---|---|---|
| The records of its `approvals` | As in the table before this one | Before the effect applies |
| `observation`, event `effect-delivered` | One for each delivery | The effect delivered its result. The record is the version of the fact kind, such as `pull_request@1`. |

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
| A step fails the run | `observation`, event `step-failed` |

### Reading a workflow's trail

To predict a trail, walk the workflow in its derived order and apply the tables. This is the trail of `issue_to_pr`, the workflow in [A worked example](#a-worked-example), by step. A range covers the tries a step can take.

| Step | Records | How many |
|---|---|---|
| The start | `run-lock`, `work-item` | 1 each |
| `pm` | `spec`, then an `approval`, or an `input` for each reply that is not a yes | 1 to 4 specs, 1 approval |
| `architect` | `plan`, then an `approval` or inputs | 1 to 3 plans with the default of 3 attempts, 1 approval |
| `test_writer` | `change` with the frozen tests, the `red` measurements and the verdict of `fails_on_baseline@1` | 1 to 3 changes. For each: 1 `red` measurement for each criterion, 1 verdict |
| `dev` | `change`, then measurements and verdicts | 1 to 5 changes. For each: 1 measurement for `test` and 1 for `licence_terms@1`, then up to 3 verdicts (the default judge, `no_regression@1`, `coverage@1`). 1 `base` measurement the first time. |
| `open` | `observation`, `effect-delivered` | 1, and 1 more each time the step runs again |
| `code_review` | `review` | 1, and 1 more each time the step runs again |
| `merge` | An `approval`, or an `input` for each reply that is not a yes. Then `observation`, `effect-delivered`. | 1 approval, 1 observation |
| Any time | `input` for each comment. `protected-restored`, `step-stale`, `attempts-exhausted`, `wait-expired` and `step-failed` observations when they happen. | 0 or more |

A step that waits as `stuck` gets a fresh allowance when a person grants one, so its counts can pass the ranges. For one run of this workflow record by record, see [One run, record by record](/reference/evidence-trail#one-run-record-by-record). For the fields of each record, see [Artifact kinds](/reference/kinds). To verify a trail yourself, see [Verify a run](/guide/how-to/verify-a-run).

## A worked example

This is `issue_to_pr`, the main example of this site: from an issue to a merged pull request, with the tests written first. It is the file `.daggry/workflows/issue_to_pr.yaml` of the project `example/shop-web`.

```yaml
format: "daggry/workflow@1"
workflow:
  name: "issue to PR"
  purpose: "Fix a reported defect and merge the fix."
  inputs:  ["work_item@1"]
  outputs: ["merge_commit@1"]
  steps:
    pm:
      uses: "agent@1"
      lead: "product_manager"
      consumes: ["work_item@1"]
      produces: ["spec@1"]
      approvals: ["product_owner"]
      attempts: 4
    architect:
      uses: "agent@1"
      lead: "software_architect"
      consumes: ["spec@1"]
      produces: ["plan@1"]
      approvals: ["product_owner"]
    test_writer:
      uses: "agent@1"
      lead: "test_engineer"
      consumes: ["plan@1"]
      produces: ["change@1"]
      approvals: ["fails_on_baseline@1"]
      freeze: ["tests"]
    dev:
      uses: "agent@1"
      lead: "developer"
      consumes: ["plan@1", "change@1"]
      produces: ["change@1"]
      approvals: ["devgate@3", "coverage@1"]
      attempts: 5
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
    code_review:
      uses: "agent@1"
      lead: "code_reviewer"
      consumes: ["spec@1", "plan@1", "change@1"]
      produces: ["review"]
    merge:
      uses: "merge_pull_request@1"
      consumes: ["change@1", "pull_request@1", "review"]
      produces: ["merge_commit@1"]
      approvals: ["maintainer"]
```

The steps run in this order: `pm`, `architect`, `test_writer`, `dev`, `open`, `code_review`, `merge`. The table says where each name is defined.

| Name | Defined in |
|---|---|
| `agent@1`, `open_pull_request@1`, `merge_pull_request@1`, `fails_on_baseline@1`, `coverage@1`, and the kinds with `@1` | What Daggry ships. |
| `devgate@3` | A catalog. It is a check, and it expands to `project`, `licence_terms@1`, `no_regression@1`. |
| `product_manager`, `software_architect`, `test_engineer`, `developer`, `code_reviewer` | Specialist folders of the project. |
| `product_owner`, `maintainer` | `approvers` of the project config. Each is bound to a group of the tenant. |
| `tests` | `areas` of the project config. |
| `review` | `kinds` of the project config. |

The table follows the run through the trail.

| Step | What happens | What the trail gains |
|---|---|---|
| `pm` | The product manager writes a spec from the objective. The product owner replies, and the specialist writes it again. A yes passes the step. | A `spec` for each try, an `input` for each reply, an `approval` bound to the last spec. |
| `architect` | The software architect reads the approved spec and writes a plan, the same way. | A `plan` for each try, inputs, an `approval`. |
| `test_writer` | The test engineer writes one test for each criterion. `fails_on_baseline@1` passes when each fails on the baseline. The files it wrote in `tests` are frozen. | A `change`, the `red` measurements and a verdict. |
| `dev` | The developer amends the change until `devgate@3` and `coverage@1` pass. Each non-pass sends the findings back, and each try counts against its 5 attempts. | A `change`, measurements and verdicts for each try. |
| `open` | Daggry opens a draft pull request. | An `observation`. |
| `code_review` | The code reviewer reads the spec, the plan and the change and writes a review. | A `review`. |
| `merge` | Daggry asks the maintainer about the change. After a yes, Daggry marks the pull request ready and merges it. | An `approval` bound to the change, then an `observation`. |

Three things follow from the rules.

- **A reply at `merge` goes back to `dev`.** When the maintainer replies with anything but a yes at `merge`, `dev` gets the reply and seals a new change (one of its 5 attempts). `open` and `code_review` are stale: the pull request is updated and the review is written again. `merge` then asks about the new digest.
- **A new version needs a new yes.** An approval is bound to a digest, so a change that is sealed after an approval is not approved, as with a stale approval on a pull request.
- **A run does not go back to the plan from `merge`.** A reply at `merge` returns to the step that made the change. The plan is reworked only when something listed on the step that made it does not pass. To redo the plan later, start a new run. After the merge the change is closed, and a change of mind needs a new run too.

For the rules behind these, see [Rework](/reference/workflow-rules#rework) and [Stale steps](/reference/workflow-rules#stale-steps).

## Schema

The workflow file has a published JSON Schema (draft 2020-12): [workflow.json](/schemas/workflow.json). The schema checks the shape of a file: the keys, the form of a name, and which keys go with which `uses`. The table lists what it cannot check. The loader checks those when you run `daggry check` and when a run starts.

| Not checked by the schema | Checked by |
|---|---|
| That every string is quoted | The loader. See [YAML subset](/reference/workflow-rules#yaml-subset). |
| That a name resolves, and that it is the sort its place needs | The loader. See [References](/reference/names). |
| The order of the steps | The loader. See [Order](/reference/workflow-rules#order). |
| Every other rule | The loader. See [Load errors](/reference/workflow-rules#load-errors). |

::: details Schema: workflow file
This is the content of [workflow.json](/schemas/workflow.json).

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/workflow@1",
  "title": "daggry/workflow@1: the workflow file",
  "type": "object",
  "required": [
    "format",
    "workflow"
  ],
  "additionalProperties": false,
  "patternProperties": {
    "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
  },
  "properties": {
    "format": {
      "const": "daggry/workflow@1"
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
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "name": {
          "type": "string",
          "minLength": 1,
          "description": "The title people see. It is not an identifier: a trigger refers to the workflow by its file name or its catalog key."
        },
        "purpose": {
          "type": "string",
          "minLength": 1,
          "description": "One line for people. No agent receives it."
        },
        "inputs": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindRef"
          },
          "uniqueItems": true,
          "description": "The kinds a run starts with. Daggry seals work_item@1 for every run. A person hands in any other kind, and the run waits for it."
        },
        "outputs": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindRef"
          },
          "uniqueItems": true,
          "description": "The kinds a run ends with. A step must produce each."
        },
        "steps": {
          "type": "object",
          "minProperties": 1,
          "propertyNames": {
            "$ref": "#/$defs/stepName"
          },
          "additionalProperties": {
            "$ref": "#/$defs/step"
          },
          "description": "The steps, keyed by step name. Order is derived from consumes and produces."
        }
      }
    }
  },
  "$defs": {
    "bareName": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A name this project defines: a lowercase letter, then lowercase letters, digits and _."
    },
    "publishedName": {
      "type": "string",
      "pattern": "^(?!(evidence|daggry)/)([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*$",
      "description": "A published name, name@N: the platform's, an allowed catalog's, or an effect the tenant registered. An optional catalog prefix, catalog/name@N, names one catalog. evidence and daggry are never catalog names."
    },
    "ref": {
      "anyOf": [
        {
          "$ref": "#/$defs/bareName"
        },
        {
          "$ref": "#/$defs/publishedName"
        }
      ],
      "description": "A bare name or a published name."
    },
    "kindRef": {
      "allOf": [
        {
          "$ref": "#/$defs/ref"
        },
        {
          "not": {
            "pattern": "^([a-z][a-z0-9_]*/)?(input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$"
          }
        }
      ],
      "description": "A kind. input@1, measurement@1, verdict@1, approval@1, observation@1 and run_lock@1 cannot be named in a workflow, with or without a catalog prefix."
    },
    "stepName": {
      "allOf": [
        {
          "$ref": "#/$defs/bareName"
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
      "description": "A step name. It cannot be the name of a kind."
    },
    "step": {
      "type": "object",
      "required": [
        "uses",
        "produces"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "uses": {
          "$ref": "#/$defs/publishedName",
          "description": "What does the step: agent@1, command@1 or an effect such as open_pull_request@1."
        },
        "lead": {
          "$ref": "#/$defs/ref",
          "description": "With agent@1: the specialist that leads the step."
        },
        "runs": {
          "$ref": "#/$defs/ref",
          "description": "With command@1: the name of a command. Its argv is in the command's definition."
        },
        "consumes": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindRef"
          },
          "uniqueItems": true,
          "description": "The kinds that must exist before the step starts. They are also the parents of what the step hands in."
        },
        "produces": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindRef"
          },
          "uniqueItems": true,
          "description": "The kinds the step must seal, all of them. For an effect: the one fact kind it delivers.",
          "minItems": 1
        },
        "approvals": {
          "type": "array",
          "uniqueItems": true,
          "items": {
            "allOf": [
              {
                "$ref": "#/$defs/ref"
              },
              {
                "not": {
                  "pattern": "^([a-z][a-z0-9_]*/)?(agent@1|command@1)$"
                }
              }
            ]
          },
          "description": "Everything that must pass on what the step produced, in listed order: validators, judges, checks, thresholds and approvers."
        },
        "freeze": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/bareName"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "Area names. The files the step wrote inside them are frozen when its change becomes available."
        },
        "attempts": {
          "type": "integer",
          "minimum": 1,
          "description": "The most tries the step gets, the first included. Agent steps only. Absent: the tenant's default."
        }
      },
      "allOf": [
        {
          "if": {
            "properties": {
              "uses": {
                "const": "agent@1"
              }
            },
            "required": [
              "uses"
            ]
          },
          "then": {
            "required": [
              "lead"
            ],
            "properties": {
              "runs": false
            }
          }
        },
        {
          "if": {
            "properties": {
              "uses": {
                "const": "command@1"
              }
            },
            "required": [
              "uses"
            ]
          },
          "then": {
            "required": [
              "runs"
            ],
            "properties": {
              "lead": false,
              "attempts": false
            }
          }
        },
        {
          "if": {
            "properties": {
              "uses": {
                "allOf": [
                  {
                    "$ref": "#/$defs/publishedName"
                  },
                  {
                    "not": {
                      "enum": [
                        "agent@1",
                        "command@1"
                      ]
                    }
                  }
                ]
              }
            },
            "required": [
              "uses"
            ]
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
        }
      ]
    }
  }
}
```
:::

## Next steps

The list names the pages to read next.

- For order, rework, stale steps, bounds and every load error, see [Workflow rules](/reference/workflow-rules).
- For what can be listed in `approvals`, see [Approvals](/reference/approvals).
- For how a name is resolved, see [References](/reference/names).
- For defining a specialist, see [Specialists](/reference/project-config#specialists).
