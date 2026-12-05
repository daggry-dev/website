# What Daggry ships

Daggry ships the parts that need code: modules, effects, the kinds of record and the defaults. Look up a reference with the origin `daggry` here.

Only a release of Daggry changes this page. No workflow, project, catalog or tenant can redefine it, so `daggry/agent` means the same in every run.

## Modules

A module does something, and an entry names it in `uses`. The entry holds exactly the keys of the module. A step uses a step module or an effect. A validator uses a validator module. A runner class of the tenant config uses a runner module.

The origin of a module is `daggry`. On a step it can also be an alias of `extensions.effects`: `uses: ops/tag_release`. It is never `project/` and never a catalog alias (`wrong-sort`), because a project and a catalog hold entries, not modules. The schema refuses a key the module does not have and a missing key it requires.

```yaml
uses: daggry/command
runs: project/export_data
```

| Module | Slot | Keys | What it does |
|---|---|---|---|
| `daggry/agent` | Step | `lead` (required), `attempts`, `freeze` | Starts the specialist's coding agent in a runner. Seals each kind in `produces`. See [An agent step](/reference/workflow-schema#an-agent-step). |
| `daggry/command` | Step | `runs` (required), `freeze` | Runs a command in a runner, with no agent. Seals each kind in `produces`. See [A command step](/reference/workflow-schema#a-command-step). |
| `daggry/command` | Validator | `runs` (required), `output`, `output_file`, `role`, `expose`, `subjects`, `reads` | Runs a command on a clean copy of the workspace. Seals a `measurement`. |
| `daggry/open_pull_request`, `daggry/merge_pull_request`, an effect of your tenant | Step | None | Delivers a result. Seals an `observation` with the event `effect-delivered`. See [Effects](#effects). |
| `daggry/rubric` | Validator | `rubric`, `engine`, `criterion` (all required), `subjects` | A model decides one criterion under an approved rubric. Seals a `verdict`. |
| `daggry/human` | Validator | `group`, `wait`, `turns`, `subjects` (all optional) | Asks a group of people. Seals an `approval` for a yes and an `input` for any other reply. |
| `daggry/limit` | Validator | `fact` (required), `of`, `in`, `not_in`, `min`, `max`, `else` | Holds a number to a bound. Seals a `verdict`. |
| `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline` | Validator | None | One fixed condition. Seals a `verdict`. You list it directly, never as an entry. |
| `daggry/agent_runner` | Runner class | `network` (required), `model_credential` | Runs agent steps. See [runners](/reference/tenant-config#runners). |
| `daggry/deterministic_runner` | Runner class | `network` (required) | Runs command steps, validators and output readers. It never holds an engine's credential. |

- **An agent never decides.** See [Validators](/reference/validators#one-concept).
- **Some modules are listed directly.** A step lists the three shipped validators and `daggry/human` with no entry of their own: `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline` and `daggry/human`. The schema refuses `daggry/agent`, `daggry/command`, the two shipped effects, `daggry/rubric` and `daggry/limit` in `approvals`, because the last two need keys. The loader refuses an effect of your tenant there (`wrong-sort`).
- **`daggry/human` listed directly is the default group.** It asks the tenant's `approval.default_group` about the one kind the step produces, and its limits are the tenant's. The loader adds it where a tenant forces an approval. See [Forced approvals](/reference/approvals#forced-approvals).

For the keys of each validator module, see [Validators](/reference/validators).

## Effects

An effect delivers a result outside the workspace, such as a pull request. A step names one in `uses`. An effect runs in the control plane, never in a runner, so no agent holds the credential that delivers. Daggry ships two.

| Effect | `requires` | `subject` | `delivers` | `repeatable` |
|---|---|---|---|---|
| `daggry/open_pull_request` | `daggry/change` | `daggry/change` | `daggry/pull_request` | Yes |
| `daggry/merge_pull_request` | `daggry/change`, `daggry/pull_request` | `daggry/change` | `daggry/merge_commit` | No |

| Column | Meaning |
|---|---|
| `requires` | The kinds, as references, the step's `consumes` must hold. A step that lacks one is refused (`module-requirement`). |
| `subject` | The one consumed kind, as a reference, that the step's `approvals` decide on. For both effects, a person or a validator on the step decides on the change. |
| `delivers` | The kind the step's `produces` must be, exactly (`effect-produces-mismatch`). It is a fact kind: only Daggry writes it. See [Fact kinds](/reference/kinds#fact-kinds). |
| `repeatable` | Whether the effect can be applied again. After an effect that is not repeatable has delivered, its subject is closed: nothing can amend it in the run. See [Rework](/reference/workflow-rules#rework). |

**`daggry/open_pull_request`** opens a draft pull request for the run's branch. The pull request follows the branch, so a later version of the change updates it. When the step is stale and runs again, the effect updates the same pull request and seals a new version of `daggry/pull_request`.

**`daggry/merge_pull_request`** marks the pull request ready and merges it as one squashed commit. It first brings the branch up to date with `main`, runs validators on the result and waits for the repository's own required status checks. Which validators run is open: see the [open points](/roadmap#open-points). It never bypasses branch protection.

Both effects follow these rules.

- **Approvals come first.** The `approvals` of an effect step are asked before the effect applies. The pull request is a draft while they are asked, and it is still a draft after rework.
- **Only the merge marks a pull request ready.** A workflow that ends with `daggry/open_pull_request` ends with a draft pull request for a person to read.
- **A failed or stopped run leaves the draft open**, with the reason. Closing it is a person's act.
- **A retry after a crash delivers once.** It returns the same result and seals no second delivery.

Daggry seals each delivery as an `observation` with the event `effect-delivered`. Your tenant can register more effects, such as `ops/tag_release`. See [extensions](/reference/tenant-config#extensions).

## Kinds

A kind is what a workflow names in `inputs`, `outputs`, `consumes` and `produces`. Daggry ships these.

| Kinds | What they are | A workflow can name them |
|---|---|---|
| `daggry/work_item` | The objective of a run. Daggry seals it when the run starts. | In `inputs` and `consumes`. |
| `daggry/spec`, `daggry/plan`, `daggry/change` | Work products. A step produces them. A person can hand in a spec as a run input, through the thread: no command for it is defined. Whether a person can hand in a plan or a change is not defined. See [Open points](/roadmap#open-points). | Everywhere. |
| `daggry/pull_request`, `daggry/merge_commit` | Fact kinds. An effect delivers them. | In `outputs` and `consumes`, and in the `produces` of the effect step. |
| `daggry/input`, `daggry/measurement`, `daggry/verdict`, `daggry/approval`, `daggry/observation`, `daggry/run_lock` | Records that Daggry writes: what people said, what code decided and what happened. | Nowhere. |

A project or a catalog can define more kinds. For the fields of every kind, see [Artifact kinds](/reference/kinds).

## Output readers

An output reader turns what a validator reported into a measurement. A validator names one in `output`. Daggry ships six: `exit-code` (the default), `document`, `junit`, `tap`, `libtest` and `sarif`. For what each reads and what its measurement holds, see [Output formats](/reference/project-config#output-formats). A tenant can register a reader for one more format in [extensions](/reference/tenant-config#extensions).

## Defaults

Daggry has three defaults. Each applies only where the tenant config sets no value.

| Setting | Default | Tenant key |
|---|---|---|
| The tries an agent step gets | 3 | `limits.attempts.default` |
| The time before a waiting run reminds the people it asked | 172800 seconds (2 days) | `limits.remind` |
| The time before a wait expires and the run ends `stopped` | 1209600 seconds (14 days) | `limits.wait` |

See [limits](/reference/tenant-config#limits).

## States

Daggry also ships the loader, which reads every file before anything runs, and the states a run moves through.

| List | Values | Page |
|---|---|---|
| The states of a run | `queued`, `running`, `waiting`, `parked`, `succeeded`, `failed`, `stopped` | [States and reasons](/reference/api#states-and-reasons) |
| The states of a step | `blocked`, `ready`, `running`, `validating`, `waiting`, `passed`, `stale`, `failed` | [The resolved view](/reference/workflow-rules#the-resolved-view) |
| Load errors | Such as `unresolved-reference` and `unknown-origin` | [Load errors](/reference/workflow-rules#load-errors) |

`daggry inspect <file>` prints what the loader made of a workflow: the order of the steps, every reference with its digest, and what the workflow requires of the project.

## Next steps

Next, look up how a step's validators run in [Approvals](/reference/approvals).
