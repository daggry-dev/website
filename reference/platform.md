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
| `daggry/command` | Validator | `runs` (required), `report`, `report_file`, `preview`, `subjects`, `reads`, `reruns` | Runs a command on a clean copy of the workspace. Seals a `measurement`. |
| `daggry/open_pull_request` | Step | None | Delivers a result. Seals an `observation` with the event `effect-delivered`. See [Effects](#effects). |
| `daggry/merge_pull_request` | Step | `update` | Delivers a result as above. `update` is `when-behind` (the default) or `never`. See [Effects](#effects). |
| `daggry/rubric` | Validator | `rubric`, `engine` (required), `criterion`, `subjects` (optional) | A model decides under an approved rubric, on one criterion when `criterion` is set. Seals a `verdict`. |
| `daggry/human` | Validator | `group`, `wait`, `subjects` (all optional) | Asks a group of people. Seals an `approval` for a yes and an `input` for any other reply. |
| `daggry/limit` | Validator | `fact` (required), `of`, `in`, `not_in`, `min`, `max`, `else` | Holds a number to a bound. Seals a `verdict`. |
| `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline` | Validator | None | One fixed condition. Seals a `verdict`. You list it directly, never as an entry. |
| `daggry/issue_labeled` | Trigger | `label`, `workflow` (required), `objective`, `channels`, `concurrency`, `max_prs`, `urgent`, `enabled` | Starts a run when someone puts the label on an issue. A label that is already on the issue starts nothing again. |
| `daggry/issue_typed` | Trigger | `issue_type`, `workflow` (required), `objective`, `channels`, `concurrency`, `max_prs`, `urgent`, `enabled` | Starts a run when an issue gets the type. |
| `daggry/pull_request_opened` | Trigger | `workflow` (required), `objective`, `channels`, `concurrency`, `max_prs`, `urgent`, `enabled` | Starts a run when someone opens a pull request into the default branch. |
| `daggry/schedule` | Trigger | `cron`, `objective`, `workflow` (required), `channels`, `concurrency`, `max_prs`, `urgent`, `enabled` | Starts a run at the times of the cron expression. No person starts it. A missed tick is not made up. |
| `daggry/claude-code` | Engine | `credential` (required), `fallback` | Runs the coding-agent program of one engine. The names in a specialist's `tools` belong to it. |

`daggry/claude-code` is the engine module that Daggry ships. Other engine modules can follow. An entry of `engines` in the tenant config names one: `engines.coder: { uses: daggry/claude-code, credential: model-credential }`. Two entries can use one module with two credentials, and an entry can list `fallback` engines to try when it does not answer. See [Engine failure](/reference/workflow-rules#engine-failure). For the keys of a trigger, see [triggers](/reference/tenant-config#triggers).

- **An agent never decides.** See [Validators](/reference/validators#one-concept).
- **Some modules are listed directly.** A step lists the three shipped validators and `daggry/human` with no entry of their own: `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline` and `daggry/human`. The schema refuses `daggry/agent`, `daggry/command`, the two effects, `daggry/rubric` and `daggry/limit` in `approvals`, because the last two need keys.
- **A `daggry/human` that a step lists directly asks the default group.** It asks the tenant's `default_group` about the one kind the step produces, and its limits are the tenant's. The loader adds it where a tenant forces an approval. See [Forced approvals](/reference/approvals#forced-approvals).

For the keys of each validator module, see [Validators](/reference/validators).

## Parts

A part is a process of the deployment. A part runs modules, and no file names a part. The chart deploys the four parts, and each keeps a contract that you can read in [Conformance and part contracts](/reference/conformance#part-contracts).

| Part | Runs | What it does |
|---|---|---|
| Conductor | No module | Decides which step runs next, and leases each job to one runner. |
| Control plane | The effects, the trigger modules and `daggry/limit` | Holds the keys, checks results and seals the evidence trail. It also makes the calls of model validators, reads replies (the reader) and runs the egress proxy that holds the engine credential and measures spend. |
| Runner | `daggry/agent`, `daggry/command` and the engine modules | Runs the steps of one job in a throwaway environment. |
| Store | No module | Keeps the evidence trail and the files it points at. |

For where each part runs, see [The parts and where they run](/guide/concepts/parts).

## What the installation provides

Some names have no key in any file, because the installation provides them. Each is fixed when the cluster admin installs Daggry. A file only chooses among them.

| Provided | What it covers | Where a file chooses |
|---|---|---|
| The forge | The repositories of the installation, who can write to each, the lookup of a login, the events that start triggers, the channel `github-issue` and the identity prefix `github:`. For software, the forge is a GitHub App. | `exclude`, `start`, `groups` and `channels` in the [tenant config](/reference/tenant-config) |
| The runner | The default runner image and the services that run beside a command. | `image` and `services` in the [project config](/reference/project-config), `registries` in the [tenant config](/reference/tenant-config), `needs.services` of a command |
| Secrets | The credential of each engine and registry, the secrets that a command names, the key of the GitHub App and the signing key. A secret is an environment variable of the control plane. A file names a variable and never holds its value. | `credential` of an entry of `engines` or `registries`, `env` of a command |
| Engine cost | The cost of each provider request, which the engine module reports in `limits.unit`. | `limits.unit` in the [tenant config](/reference/tenant-config#limits) |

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

**`daggry/open_pull_request`** opens a draft pull request for the run's branch, so people can follow the run through. Daggry marks it ready when the run ends in success. The pull request follows the branch, so a later version of the change updates it. When the step is stale and runs again, the effect updates the same pull request and seals a new version of `daggry/pull_request`. A change that does not differ from `base` opens no pull request, and the step passes. A run whose last step produces nothing new ends `succeeded`. `max_prs` counts nothing for it.

**`daggry/merge_pull_request`** merges exactly the version that the group approved and never bypasses branch protection. The merge names the approved head to GitHub as the expected head sha, and GitHub refuses it when the head differs. It has one key, `update`: `when-behind` (the default) updates the branch with the default branch before the merge, and `never` merges the approved head as it is. It works in this order.

1. **It checks the head.** Daggry compares the head of the branch with the approved change. When they differ, the run waits for the group to choose. While the branch holds a commit that is not Daggry's, Daggry pushes nothing until the group has answered. Daggry never force-pushes, except to put the branch back to the sealed change after the group chose "keep Daggry's version". It writes the set-aside ref first, and a yes that was already given to the sealed change stays bound to its digest. See [A head that Daggry did not make](/reference/conversation#a-head-that-daggry-did-not-make).
2. **It updates the branch.** With `update: when-behind` and a default branch that has moved, Daggry merges the default branch into the run's branch and records the head it merged as `base` in the next change.
3. **It marks the pull request ready.**
4. **It waits for the required status checks.** The step is `waiting`, with `waiting_for: merge`. It holds no repository lock, Daggry polls every `github.pollSeconds`.
5. **It merges**, with a method that the repository allows. Squash is preferred. When the repository allows none, Daggry seals `merge-blocked` with the reason `protection`.

The group is asked after steps 1 and 2 and before step 3, about the head that will be merged. Steps 3 to 5 follow the yes.

**Update with the base.** The boundary scan and the limits on `files` and `lines` measure the run's own delta against `base`, so a path that came in from the default branch is never a violation, a frozen path included. The run lock keeps `baseline`, which `fails_on_baseline` and the baseline measurements use. `daggry/no_regression` compares against the baseline measurements, so a test that came from the base is new and not a regression. A finding id that the default branch removed since the baseline is not a regression either. Three cases follow.

- **Nothing to merge.** A clean update that leaves the run's tree unchanged seals nothing and runs nothing again.
- **A new tree.** Daggry seals the new change, runs every entry of the `approvals` of the step that produced the change that is not a person validator (code, limit, shipped and model validators), and then asks the group about what will be merged. A violation, or a model validator that does not pass, sends the work back like any non-pass. The new change is a new version that the merge step causes, and it makes no earlier step stale. The review in the trail describes the older change, and the request post says so in one sentence.
- **A conflict.** An update that conflicts sends the work back to the step that produced the change, with the conflicting paths as a finding. It costs an attempt.

A person says yes by a review or by `daggry approve` to merge the head as it is, and Daggry skips the update for that merge. With `update: never`, Daggry merges the approved head without updating when GitHub reports it mergeable, and runs nothing again. A repository that requires an up-to-date branch makes that `merge-blocked` with the reason `protection`.

**A rule Daggry cannot satisfy.** A required check that fails, or a rule such as a review from a code owner, stops the merge. Daggry says so in the pull request thread, in plain words, and seals an `observation` with the event `merge-blocked` and a reason from a closed list: `head`, `checks`, `protection` or `scan`. The run waits, with `waiting_for: head` when the cause is a head and `waiting_for: merge` otherwise. The group can reply: a request for change sends the work back to the step that made the change, and any other reply makes Daggry check again. A push to the branch while the run is blocked is queued: Daggry compares the head after the open question is answered. The reason that a merge failed is sealed as an input of tier `code`: Daggry's own posts are never input otherwise. Daggry also checks again whenever the pull request changes. A wait that nobody answers ends as any other wait does.

Both effects follow these rules.

- **For `daggry/open_pull_request`, approvals come first.** The `approvals` of the step are asked before the effect applies. For `daggry/merge_pull_request`, the head check and the update come before the ask, as the list above shows. The pull request is a draft while the group is asked, and it is still a draft after rework.
- **Daggry marks the pull request ready when the run is ready.** The pull request opens as a draft so people can follow the run through. Daggry marks it ready when the run ends in success, and at a merge step before it waits for the checks. A workflow that ends at `daggry/open_pull_request` marks it ready when the run succeeds.
- **A failed or stopped run leaves the pull request a draft**, with the reason. Closing it is a person's act.
- **A retry after a crash delivers once.** It returns the same result and seals no second delivery.

Daggry seals each delivery as an `observation` with the event `effect-delivered`.

## GitHub events and permissions

Daggry polls GitHub every `github.pollSeconds` (30 by default), so no inbound port is needed. A webhook is optional and only makes it faster. The control plane reads these events from each repository of the installation. Each event does one of three things: it starts a run, it carries what people say, or it stops or moves a run.

| Event | What Daggry does |
|---|---|
| An issue is labelled, typed or edited, or a label is removed | Starts a run, stops it, or seals an edit as an `input`. |
| A pull request is opened into the default branch | Starts a run for a trigger. The run starts at the pull request head, and the baseline is the head of the default branch. `.daggry/` is read from the default branch, and any difference from the baseline in a protected path is put back and sealed before the first step. |
| A comment is added to an issue or a pull request | Seals an `input`, or reads a reply as a yes or a request for change. |
| A pull request review is submitted, and its comments | The submitted state decides: a yes, a request for change or a reply. Comments of a review that is not submitted wait. |
| A commit is pushed to a pull request (`synchronize`), or a push reaches the run's branch | Compares the head with the sealed change. See [A head that Daggry did not make](/reference/conversation#a-head-that-daggry-did-not-make). |
| An issue or a pull request is closed | Stops the run when it is not merged. |

Daggry reads the required status checks of a pull request while the merge step waits.

The permissions that the App needs, with what each is used for, are in [Install Daggry](/guide/how-to/deploy#install-daggry). Reading the required status checks needs the permissions Checks and Commit statuses, both read only.

## Kinds

A kind is what a workflow names in `inputs`, `outputs`, `consumes` and `produces`. Daggry ships these.

| Kinds | What they are | A workflow can name them |
|---|---|---|
| `daggry/work_item` | The objective of a run. Daggry seals it when the run is accepted. | In `inputs` and `consumes`. |
| `daggry/spec`, `daggry/plan`, `daggry/change` | Work products. A step produces them. A person can hand in a spec as a run input, through the thread: no command for it is defined. Whether a person can hand in a plan or a change is not defined. See [Open points](/roadmap#open-points). | Everywhere. |
| `daggry/pull_request`, `daggry/merge_commit` | Fact kinds. An effect delivers them. | In `outputs` and `consumes`, and in the `produces` of the effect step. |
| `daggry/input`, `daggry/measurement`, `daggry/verdict`, `daggry/approval`, `daggry/observation`, `daggry/run_lock` | Records that Daggry writes: what people said, what code decided and what happened. | Nowhere. |

A project or a catalog can define kinds of its own. For the fields of every kind, see [Artifact kinds](/reference/kinds).

## Report formats {#report-formats}

A validator names how Daggry reads what its command reported in `report`. `report` is one of six values: `exit-code` (the default), `document`, `junit`, `tap`, `sarif` and `cobertura`. For what each reads and what its measurement holds, see [Report formats](/reference/project-config#report-formats). A tool with another format writes a result document.

## Defaults

Daggry has a default for every number and every setting, and it applies where the tenant config sets none. Spend and the time of a run have no default. See [limits](/reference/tenant-config#limits) and [`defaults`](/reference/tenant-config#defaults).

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
