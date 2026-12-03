# What Daggry ships

*Reference*

Daggry ships the parts of a factory that need code: what does the work of a step, what delivers a result, the kinds of record, a few judges and the defaults. This page lists them. Read it when you meet a name with `@` that no catalog of yours defines, or when you want to know what you get before you write any definition of your own.

Everything on this page changes only with a release of Daggry. No workflow, project, catalog or tenant can redefine it, so a name that Daggry ships means the same thing in every run and in every evidence trail.

The examples on this page are illustrative.

## Performers

A performer is what does the work of a step. A step names one in `uses`. Daggry ships two.

| Performer | Takes | What it does | Page |
|---|---|---|---|
| `agent@1` | `lead`: a specialist | Starts the specialist's coding agent in a runner. The agent produces the kinds in `produces`. The step can take `attempts`. | [An agent step](/reference/workflow-schema#an-agent-step) |
| `command@1` | `runs`: a command | Runs the command in a runner, with no agent. | [A command step](/reference/workflow-schema#a-command-step) |

A performer never decides whether its own work passes. `agent@1` cannot appear in `approvals`, and Daggry writes every measurement, verdict and approval itself.

## Effects

An effect delivers a result outside the workspace, such as a pull request. A step names one in `uses`. An effect runs in the control plane, never in a runner, so no agent holds the credential that delivers. Daggry ships two.

| Effect | `requires` | `subject` | `delivers` | `repeatable` |
|---|---|---|---|---|
| `open_pull_request@1` | `change@1` | `change@1` | `pull_request@1` | Yes |
| `merge_pull_request@1` | `change@1`, `pull_request@1` | `change@1` | `merge_commit@1` | No |

The table says what each column means for the step that uses the effect.

| Column | Meaning |
|---|---|
| `requires` | The kinds the step's `consumes` must hold. A step that lacks one is refused (`performer-requirement`). |
| `subject` | The one consumed kind that the step's `approvals` decide on. For both effects, a person or a validator on the step judges the change. |
| `delivers` | The kind the step's `produces` must be, exactly (`effect-produces-mismatch`). It is a fact kind: only Daggry writes it. See [Fact kinds](/reference/kinds#fact-kinds). |
| `repeatable` | Whether the effect can be applied again. After an effect that is not repeatable has delivered, its subject is closed: nothing can amend it in the run. See [Rework](/reference/workflow-rules#rework). |

**`open_pull_request@1`** opens a draft pull request for the run's branch. The pull request follows the branch, so a later version of the change updates it. When the step is stale and runs again, the effect updates the same pull request and seals a new version of `pull_request@1`.

**`merge_pull_request@1`** marks the pull request ready and merges it as one squashed commit. It first brings the branch up to date with `main`, runs the project's validators on the result and waits for the repository's own required status checks. It never bypasses branch protection.

These rules apply to both.

- **Approvals come first.** The `approvals` of an effect step are asked before the effect applies. The pull request is a draft while they are asked, and it is still a draft after rework.
- **Only the merge marks a pull request ready.** A workflow that ends with `open_pull_request@1` ends with a draft pull request for a person to read.
- **A failed or stopped run leaves the draft open**, with the reason. Closing it is a person's act.
- **A retry after a crash delivers once.** It returns the same result and seals no second delivery.

Daggry seals each delivery as an `observation` with the event `effect-delivered`. Your tenant can register more effects, such as `tag_release@1`. See [extensions](/reference/tenant-config#extensions).

## Kinds

A kind is what a workflow names in `inputs`, `outputs`, `consumes` and `produces`. Daggry ships these.

| Kinds | What they are | A workflow can name them |
|---|---|---|
| `work_item@1` | The objective of a run. Daggry seals it when the run starts. | In `inputs` and `consumes`. |
| `spec@1`, `plan@1`, `change@1` | Work products. A step produces them. A person can hand in a spec as a run input, through the thread: no command for it is defined. Whether a person can hand in a plan or a change is not defined. See [Open points](/roadmap#open-points). | Everywhere. |
| `pull_request@1`, `merge_commit@1` | Fact kinds. An effect delivers them. | In `outputs` and `consumes`, and in the `produces` of the effect step. |
| `input@1`, `measurement@1`, `verdict@1`, `approval@1`, `observation@1`, `run_lock@1` | Records that Daggry writes: what people said, what code decided and what happened. | Nowhere. |

A project or a catalog can define more kinds. For the fields of every kind, see [Artifact kinds](/reference/kinds).

## Judges

A judge is code that decides from the evidence trail and seals a verdict. Daggry ships the default judge and three more judges, the shipped judges.

| Judge | Passes when | Needs |
|---|---|---|
| The default judge | Every measurement of the validators listed next to each other passes, and the project's validator thresholds hold. | Nothing. It is not listed: it runs after each group of validators in `approvals`. |
| `coverage@1` | A passing finding of the canonical validator covers every criterion of the plan. | `project` listed before it. |
| `no_regression@1` | No finding of the baseline has disappeared or become skipped. | `project` listed before it. |
| `fails_on_baseline@1` | A frozen test for every criterion of the plan fails on the baseline. | `freeze` on the step. |

The three shipped judges decide on the change. For each in full, see [Judges](/reference/judges). To define a judge of your own, see [judges](/reference/project-config#judges).

## The default approver

`human@3` is the approver that ships with Daggry. A workflow lists it in `approvals` to ask a person without a name from the project. The table lists what it is.

| Property | Value |
|---|---|
| Group | The tenant's `approval.default_group`. Any one member can say yes. |
| Decides on | The one kind the step produces. On an effect step, the kind the effect delivers from. For a forced approval, the kind the forced point names. |
| Limits | The tenant's `limits.wait` and `limits.turns`. |

The loader adds `human@3` to a step where the tenant forces an approval and the step lists no approver for it. See [Forced approvals](/reference/approvals#forced-approvals) and [Approvers](/reference/approvals#approvers).

## Output readers

An output reader turns what a validator reported into a measurement. A validator names one in `output`. Daggry ships six.

| `output` | Reads |
|---|---|
| `exit-code` | The exit code only. The default. |
| `document` | A result document the validator writes. |
| `junit` | A JUnit XML report. |
| `tap` | Test Anything Protocol, version 13 or 14. |
| `libtest` | The result lines of Rust's test harness. |
| `sarif` | A SARIF 2.1.0 document. |

For what each measurement holds, see [Output formats](/reference/project-config#output-formats). A tenant can register a reader for one more format in [extensions](/reference/tenant-config#extensions).

## Threshold keys

A threshold is data that you write, and Daggry ships the code that reads it. The keys are fixed: `within`, `outside`, `files_max`, `lines_max` and `restored_max` are limits on the facts of a change, and `else` names an approver. Daggry computes the facts from the sealed change. See [Thresholds](/reference/approvals#thresholds).

## Reserved names

A name that Daggry ships is reserved: no catalog can publish it, and no tenant can register it. The table lists the reserved names.

| Reserved | Names |
|---|---|
| Performers and effects | `agent@1`, `command@1`, `open_pull_request@1`, `merge_pull_request@1` |
| Judges and the default approver | `coverage@1`, `no_regression@1`, `fails_on_baseline@1`, `human@3` |
| Kinds | `spec@1`, `plan@1`, `change@1`, `work_item@1`, `pull_request@1`, `merge_commit@1`, `input@1`, `measurement@1`, `verdict@1`, `approval@1`, `observation@1`, `run_lock@1` |
| The bare name `project` | In `approvals`, it stands for the validators of `verification` in the project config. No validator, judge, check, threshold or approver can take the name. |
| The prefixes `evidence` and `daggry` | No catalog can take either name. |

For how a name is resolved, see [References](/reference/names).

## Defaults

Daggry has three defaults. Each applies only where the tenant config sets no value.

| Setting | Default | Tenant key |
|---|---|---|
| The tries an agent step gets | 3 | `limits.attempts.default` |
| The time before a waiting run reminds the people it asked | 172800 seconds (2 days) | `limits.remind` |
| The time before a wait expires and the run ends `stopped` | 1209600 seconds (14 days) | `limits.wait` |

See [limits](/reference/tenant-config#limits).

## States

Daggry also ships the loader, which reads every file before anything runs, and the states a run moves through. The table points to each list.

| List | Values | Page |
|---|---|---|
| The states of a run | `queued`, `running`, `waiting`, `parked`, `succeeded`, `failed`, `stopped` | [States and reasons](/reference/api#states-and-reasons) |
| The states of a step | `blocked`, `ready`, `running`, `judging`, `waiting`, `passed`, `stale`, `failed` | [The resolved view](/reference/workflow-rules#the-resolved-view) |
| Load errors | Such as `unresolved-reference` | [Load errors](/reference/workflow-rules#load-errors) |

`daggry check <file>` prints what the loader made of a workflow: the order of the steps, every name with where it is defined, and what the workflow requires of the project.

## Next steps

The list names the pages to read next.

- For the keys of a step, see [Workflow file](/reference/workflow-schema).
- For the five places a definition can live, see [The five places](/reference/names#the-five-places).
- For what you define in a repository, see [Project config](/reference/project-config).
- For what your organisation decides, see [Tenant config](/reference/tenant-config).
