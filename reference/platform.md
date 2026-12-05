# What Daggry ships

Daggry ships what needs code: modules, effects, the kinds of record and the defaults. Look up a reference with the origin `daggry` here.

Only a release of Daggry changes this page. No workflow, project, catalog or tenant can redefine it, so `daggry/agent` means the same in every run.

## Modules

A module is code that Daggry ships, and an entry names it in `uses`. The entry holds exactly the keys of the module. A step uses a step module or an effect, a validator uses a validator module, a trigger uses a trigger module and an engine uses an engine module.

The origin of a module is `daggry`. It is never `project/` and never a catalog alias (the schema refuses it), because a project and a catalog hold entries, not modules. The schema refuses a key the module does not have and a missing key it requires.

```yaml
uses: daggry/command
runs: project/export_data
```

| Module | Slot | Keys | What it does |
|---|---|---|---|
| `daggry/agent` | Step | `lead` (required), `attempts`, `freeze` | Starts the specialist's coding agent in a runner. Seals each kind in `produces`. See [An agent step](/reference/workflow-schema#an-agent-step). |
| `daggry/command` | Step | `runs` (required), `freeze` | Runs a command in a runner, with no agent. Seals each kind in `produces`. See [A command step](/reference/workflow-schema#a-command-step). |
| `daggry/command` | Validator | `runs` (required), `report`, `report_file`, `preview`, `subjects`, `reads` | Runs a command on a clean copy of the workspace. Seals a `measurement`. |
| `daggry/open_pull_request`, `daggry/merge_pull_request` | Step | None | Delivers a result. Seals an `observation` with the event `effect-delivered`. See [Effects](#effects). |
| `daggry/rubric` | Validator | `rubric`, `engine`, `criterion` (all required), `subjects` | A model decides one criterion under an approved rubric. Seals a `verdict`. |
| `daggry/human` | Validator | `group`, `wait`, `turns`, `subjects` (all optional) | Asks a group of people. Seals an `approval` for a yes and an `input` for any other reply. |
| `daggry/limit` | Validator | `fact` (required), `of`, `in`, `not_in`, `min`, `max`, `else` | Holds a number to a bound. Seals a `verdict`. |
| `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline` | Validator | None | One fixed condition. Seals a `verdict`. You list it directly, never as an entry. |
| `daggry/issue_labeled` | Trigger | `label`, `workflow` (required), `objective`, `channels` | Starts a run when someone puts the label on an issue. |
| `daggry/issue_typed` | Trigger | `issue_type`, `workflow` (required), `objective`, `channels` | Starts a run when an issue gets the type. |
| `daggry/pull_request_opened` | Trigger | `workflow` (required), `objective`, `channels` | Starts a run when someone opens a pull request. |
| `daggry/schedule` | Trigger | `cron`, `objective`, `workflow` (required), `channels` | Starts a run at the times of the cron expression. No person starts it. |
| `daggry/<engine>` | Engine | `credential` (required) | Runs the coding-agent program of one engine. The names in a specialist's `tools` belong to it. |

`<engine>` stands for each engine that your installation provides. The site names none. An entry of `engines` in the tenant config names one: `engines.coder: { uses: daggry/<engine>, credential: model-credential }`. Two entries can use one module with two credentials. For the keys of a trigger, see [triggers](/reference/tenant-config#triggers).

- **An agent never decides.** See [Validators](/reference/validators#one-concept).
- **Some modules are listed directly.** A step lists the three shipped validators and `daggry/human` with no entry of their own: `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline` and `daggry/human`. The schema refuses `daggry/agent`, `daggry/command`, the two effects, `daggry/rubric` and `daggry/limit` in `approvals`, because the last two need keys.
- **A `daggry/human` that a step lists directly asks the default group.** It asks the tenant's `default_group` about the one kind the step produces, and its limits are the tenant's. The loader adds it where a tenant forces an approval. See [Forced approvals](/reference/approvals#forced-approvals).

For the keys of each validator module, see [Validators](/reference/validators).

## Parts

A part is a process of the deployment. A part runs modules, and no file names a part. The chart deploys the four parts, and each keeps a contract that you can read in [Conformance and part contracts](/reference/conformance#part-contracts).

| Part | Runs | What it does |
|---|---|---|
| Conductor | No module | Decides which step runs next, and leases each job to one runner. |
| Control plane | The effects, the trigger modules and `daggry/limit` | Holds the keys, checks results and seals the evidence trail. |
| Runner | `daggry/agent`, `daggry/command` and the engine modules | Runs the steps of one job in a throwaway environment. |
| Store | No module | Keeps the evidence trail and the files it points at. |

For where each part runs, see [The parts and where they run](/guide/concepts/parts).

## What the installation provides

Some names have no key in any file, because the installation provides them. Each is fixed when the cluster admin installs Daggry. A file only chooses among them.

| Provided | What it covers | Where a file chooses |
|---|---|---|
| The forge | The repositories of the installation, who can write to each, the lookup of a login, the events that start triggers, the channel `github-issue` and the identity prefix `github:`. For software, the forge is a GitHub App. | `exclude`, `start`, `groups` and `channels` in the [tenant config](/reference/tenant-config) |
| The runner | The network a command can reach and the default runner image. | `network` and `image` in the [tenant config](/reference/tenant-config), `needs.network` of a command |
| Stored secrets | The credential of each engine, the key of the GitHub App and the signing key. A file names a secret and never holds its value. | `credential` of an entry of `engines` |

No key names the forge. Identities are written `github:<login>`. Other forges are an [open point](/roadmap#open-points).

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

Daggry seals each delivery as an `observation` with the event `effect-delivered`.

## Kinds

A kind is what a workflow names in `inputs`, `outputs`, `consumes` and `produces`. Daggry ships these.

| Kinds | What they are | A workflow can name them |
|---|---|---|
| `daggry/work_item` | The objective of a run. Daggry seals it when the run starts. | In `inputs` and `consumes`. |
| `daggry/spec`, `daggry/plan`, `daggry/change` | Work products. A step produces them. A person can hand in a spec as a run input, through the thread: no command for it is defined. Whether a person can hand in a plan or a change is not defined. See [Open points](/roadmap#open-points). | Everywhere. |
| `daggry/pull_request`, `daggry/merge_commit` | Fact kinds. An effect delivers them. | In `outputs` and `consumes`, and in the `produces` of the effect step. |
| `daggry/input`, `daggry/measurement`, `daggry/verdict`, `daggry/approval`, `daggry/observation`, `daggry/run_lock` | Records that Daggry writes: what people said, what code decided and what happened. | Nowhere. |

A project or a catalog can define kinds of its own. For the fields of every kind, see [Artifact kinds](/reference/kinds).

## Report formats {#report-formats}

A validator names how Daggry reads what its command reported in `report`. `report` is one of five values: `exit-code` (the default), `document`, `junit`, `tap` and `sarif`. For what each reads and what its measurement holds, see [Report formats](/reference/project-config#report-formats). A tool with another format writes a result document.

## Defaults

Daggry has a default for every number and every setting. Each applies only where the tenant config sets no value. Spend has no default: nothing bounds it until you set `max_spend` or `run_max_spend`.

| `limits` key | Default | Meaning |
|---|---|---|
| `attempts` | 10 | The most tries a step can have |
| `stuck_grants` | 3 | The times a person can grant a stuck step one more allowance |
| `turns` | 10 | The agent replies in the thread with no new version |
| `remind` | 172800 seconds (2 days) | The wait before a run reminds the people it asked |
| `wait` | 1209600 seconds (14 days) | The wait before the run ends `stopped` |
| `timeout` | 3600 seconds | The longest one try of a step can run |
| `body_bytes` | 1048576 | The largest body a step can hand in |
| `max_jobs` | Built-in | The jobs that run at one time |

| Repository setting | Default |
|---|---|
| `triggers` | None: nothing starts a run |
| `start` | Everyone who can write to the repository |
| `workflows` | The workflows that the triggers of the repository name |
| `require_approval` | No forced approval |
| `channels` | `[github-issue, cli]` |
| `network` | `none` |
| `image` | The installation's runner image |
| `trust_project` | `true` |
| `model_workflows` | Absent: a workflow that a model writes is refused |

See [limits](/reference/tenant-config#limits) and [`defaults`](/reference/tenant-config#defaults).

## States

Daggry also ships the loader, which reads every file before anything runs, and the states a run moves through.

| List | Values | Page |
|---|---|---|
| The states of a run | `queued`, `running`, `waiting`, `parked`, `succeeded`, `failed`, `stopped` | [States and reasons](/reference/api#states-and-reasons) |
| The states of a step | `blocked`, `ready`, `running`, `validating`, `waiting`, `passed`, `stale`, `failed` | [The resolved view](/reference/workflow-rules#the-resolved-view) |
| Load errors | Such as `unresolved-reference` and `unknown-origin` | [Load errors](/reference/workflow-rules#load-errors) |

`daggry inspect <file>` prints what the loader made of a workflow: the order of the steps, every reference with its digest, what the workflow requires of the project, and for each `uses` the module and the release of Daggry that ships it.

## Next steps

Next, look up how a step's validators run in [Approvals](/reference/approvals).
