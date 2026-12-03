# Roadmap

Every other page of this site describes Daggry as designed, so you cannot tell from them what works today. This page is the one place that states build status: what is built, what is not built, the three waves with their exit tests and the points the design leaves open. Read it before you plan to depend on a feature.

Daggry is not publicly released. Installation is from source, for early users.

The pages describe the designed shape of four files: the workflow file, the project config, the catalog and the tenant config. Each is at version 1, and so is every kind of record. The built binary reads an earlier shape of the workflow file, and it has no project config, catalog or tenant config in the designed form. The design does not get a new version number when the binary adopts it: the header of a workflow file stays `daggry/workflow@1`.

## What you can do today

The list names what an early user can do with what is built.

- Install Daggry on your Kubernetes cluster from source, with the Helm charts.
- Start a run from a workflow file, a git repository and an issue, with `daggry run`.
- Follow the run with `daggry status` and `daggry logs`, and say yes to what it waits for with `daggry approve`.
- Verify the evidence trail on your own machine with `daggry verify`.
- Work on software only: an issue becomes a pull request.

The binary reads an earlier shape of the workflow file. The table under [Names the binary still uses](#names-the-binary-still-uses) maps it to the shape the other pages describe. To see the designed first run, read [Run your first workflow](/guide/getting-started).

## Build status

The table lists, for each area, what is built and what is not built. What is built is software work only: a git repository as the workspace, an issue as the work item and a pull request as the delivered change.

Status as of 2026-11-25. No wave exit test has passed, and the shapes of the schemas can still change.

| Area | Built | Not built |
|---|---|---|
| Evidence | The envelope, digests, the signed chain, one log for each tenant, fact classes, eight kinds with schemas and `daggry verify`. Kinds from a namespace other than `evidence` and `daggry` are refused as unknown. | The `spec` and `input` kinds, extension kinds and fact kinds. Lineage by `parents` for every kind: it is filled for `verdict` and `approval` only. `daggry verify` checks the chain and the stored files, and not yet the lineage or who approved. The observation events `effect-delivered`, `threshold-held`, `threshold-missed`, `attempts-exhausted`, `step-stale` and `wait-expired`. The order, the names with their digests, the expanded checks and the groups in a run lock. The approver, the group, the channel and the step of an approval. The signed head, revocation, tombstoning and the decoding of an older version of a kind. |
| Measurement | A measurement with a label, a revision, an exit code and one record for each test, in a `tests` field. | The `validator`, `output`, `outcome`, `findings` and `metrics` fields, one measurement for each validator you define, and findings for validator thresholds. |
| Validators | A `verify` step runs one command of the project on a clean copy of the workspace, as a different unix user. `criterion-coverage` and `red-proof` run in a run, under those names and in their test form. | Validators as entries of a step's `approvals`. Validators you define in the project config or publish in a catalog, with `judges` and `reads`. `trust_project`, the neutral form of the baseline proof and `judged` facts. See [Validators](/reference/validators). |
| Judges | `criterion-coverage` and `red-proof` run in a run, under those names. | Judges as entries of `approvals`, the default judge, the shipped judges `coverage@1`, `no_regression@1` and `fails_on_baseline@1`, custom judges in the project config or a catalog, and rubric judges. See [Judges](/reference/judges). |
| Checks and thresholds | Nothing. | `checks`, change thresholds with `else`, and the facts of a change that a threshold reads. See [Approvals](/reference/approvals). |
| Result document | Nothing. | `daggry/result@1`, and the `output` values `document` and `exit-code`. |
| Output formats | The reader of libtest-style result lines, built into the runner. | The `output` key, the `junit`, `tap` and `sarif` formats, and formats a tenant registers. |
| Kinds of work | Software: a git repository, a commit, an issue and the `open-pr` effect. | The general forms of `work-item` and `change`. The effects `open_pull_request@1` and `merge_pull_request@1`, effects a tenant registers, and the record of a delivery. Any work that is not software. |
| The thread | A run starts with `daggry run`, and a person answers with `daggry approve`. | Triggers, channels, status comments, replies sealed as `input` or `approval`, questions from an agent, turns, reminders and wait limits, and run inputs. See [Comments and approvals](/reference/conversation). |
| People and groups | Nothing. A yes carries the identity of the tenant token. | `people` and `groups` in the tenant config, approvers bound to a group, `start` groups, forced approvals and the default approver `human@3`. |
| Specialists | An `agent` step names an `engine` and holds its own `prompt`. | Specialist folders in the project and in a catalog, `lead` on a step, `writes` and the other standing limits, the specialist and the digest of its folder on each record, and specialists in the run lock. |
| Workflow | Strict YAML. A file that holds `steps` only, run in the order written. Five kinds of step: `agent`, `command`, `verify`, `human` and `effect`. Bounded loops. `approve` and `approve --unfreeze`. Frozen paths are named by a step's `tests` key, and a `command` step's `run` is a shell line. | The whole designed shape: the `format` header and the `workflow` object, steps as a map with `uses`, `consumes`, `produces`, `approvals`, `freeze` and `attempts`, the derived order, rework, stale steps, closed kinds, extension keys and `daggry check`. Delegation to other agents and a review of the finished run. See [Workflow file](/reference/workflow-schema). |
| Loops and gate expressions | A loop with `until` and `max`, and a gate grammar that reads derived fields. | Nothing. The design has neither: rework and `attempts` replace the loop, and the entries of `approvals` replace the expression. |
| Names | Nothing. | The shape rule: a published name, `name@N`, and a bare name, each pinned by digest in the run lock. See [References](/reference/names). |
| Project config | A file in the workspace that holds one verification command. | `.daggry/project.yaml`: the `format` header, `project`, `areas`, `commands`, the validators you define, `verification`, `judges`, `checks`, `kinds`, `thresholds`, `approvers`, `conversation`, `protect` and extension keys. |
| Catalog | Nothing. | The catalog file, `catalogs` in the tenant config and every published entry. See [Catalog](/reference/catalog). |
| Tenant config | You set the lease length, the concurrency cap, the job image and the model credential once for the whole installation. A workflow reaches the control plane as a file given to `daggry run --workflow <file>`. | The tenant config document: `people`, `groups`, `approval`, `catalogs`, `agents`, `limits`, `conversation`, `projects` with their triggers and `workflow_limits`, orchestration limits for each tenant, runner images and classes, and `extensions`. |
| Protection | The always-protected paths, the scope of a step, frozen paths, restore in the pod and a recheck in the control plane. Daggry's own instructions are read-only in the pod. A project's own agent config is read from the working copy and protected by the boundary check. | `writes` on a specialist and on a command, the tenant's areas for a workspace, `freeze` by area, the paths a project adds, and the default protection of the files that a validator, a judge or a command runs. |
| Modules | The control plane holds the keys, seals, judges and serves the API. It also decides the next step and manages leases, and a launcher turns each try of a job into a pod. A lapsed lease starts a retry of the job from the last sealed version. One runner in one pod runs commands, validators and the engine. | The conductor as its own module behind the conductor interface. Separate runner classes for the deterministic runner and the agent runner. Runners other than Kubernetes pods. A forge other than a git host. Published tests for each contract. |
| Engine | The engine adapter, the replay engine, one live engine and the tool server that offers `submit` and `validate`. | `ask_human` and `delegate`. |
| Conformance | The published test vectors. | A conformance suite, with tests for each row of the contracts table. |
| Interfaces and deployment | The CLI commands `run`, `status`, `logs`, `verify` and `approve`. `run` takes a workflow file, `--repo <owner>/<name>` and an issue URL. Helm charts with a SQLite log and filesystem blobs. | `daggry check`. `--workflow <name>` and `--workspace` on `run`. The `waiting_for` values `stuck`, `input` and `workflow`, and the states of a step. `stop`, `retry`, `doctor` and `update`. Postgres and S3 storage. |

### Names the binary still uses

The pages describe one design with one name for each thing. The built binary differs from it in the shape of the workflow file and in a number of names. Until the binary adopts the design, an early user writes what the left column shows.

| Built today | The design, and every other page | Where |
|---|---|---|
| A workflow file holds `steps` only, as a list in the order the steps run. It has no `format` header. | `format: "daggry/workflow@1"` and `workflow`, with `name`, `purpose`, `inputs`, `outputs` and a map of `steps`. The order is derived. | [File shape](/reference/workflow-schema#file-shape) |
| A step has an `id` and a `kind`: `agent`, `command`, `verify`, `human` or `effect`. | A step is a map key with `uses`: `agent@1`, `command@1` or an effect. There is no `verify` step and no `human` step. | [Steps](/reference/workflow-schema#steps) |
| An `agent` step names an `engine` and holds a `prompt`, or a `transcript` on the `replay` engine, and lists `outputs`. | `uses: "agent@1"`, `lead: "<specialist>"` and `produces`. The specialist's folder holds the engine and the instructions. A step holds no instructions. | [An agent step](/reference/workflow-schema#an-agent-step), [specialists](/reference/project-config#specialists) |
| A `command` step's `run` is a shell line, such as `run: echo hello > hello.txt`. | `runs` names a command. Its `run` is a list in `commands` of the project config: a program and its arguments, such as `[sh, -c, "echo hello > hello.txt"]`. | [A command step](/reference/workflow-schema#a-command-step), [commands](/reference/project-config#commands) |
| A step's `tests` key names the frozen paths. | `freeze` names areas. | [Freeze](/reference/workflow-schema#freeze) |
| The `verify` step runs one command of the project on a clean copy. | Validators and judges in the `approvals` of the step that produced the work. | [Approvals](/reference/approvals) |
| A `human` step with `waiting_for`. `daggry approve` completes it. | An approver in `approvals`. `daggry approve` says yes to what the run waits for. | [Approvers](/reference/approvals#approvers), [daggry approve](/reference/cli#daggry-approve) |
| A loop: `until`, `max` and `steps`, with `over` required. A gate grammar that reads `inputs.<kind>.<field>` and `steps.<id>.<kind>.<field>`. | No loop and no expression. A non-pass sends the work back, and `attempts` bounds the tries. | [Rework](/reference/workflow-rules#rework), [Bounds](/reference/workflow-rules#bounds) |
| A step has a scope. | `writes` on a specialist or a command, and the tenant's areas for the workspace. | [What a step can write](/reference/protected-paths#what-a-step-can-write) |
| The checks `criterion-coverage` and `red-proof`. | The judges `coverage@1` and `fails_on_baseline@1`. | [Shipped judges](/reference/judges#shipped-judges) |
| A validator is referred to as `project/<name>`, `tenant/<name>` or `daggry/<name>`. | A bare name is the project's, and `name@N` is published. | [Referring to a validator](/reference/validators#referring-to-a-validator) |
| The `open-pr` effect, which seals no record. | `open_pull_request@1`, which seals an `observation` with the event `effect-delivered` as a version of `pull_request@1`. | [Effects](/reference/platform#effects) |
| `daggry run --workflow <file>` with `--repo <owner>/<name>`. | `daggry run --workflow <name> --workspace <workspace>`, and `daggry check <file>`. | [CLI](/reference/cli) |
| One project file with one verification command. | `.daggry/project.yaml`, with the header `daggry/project@1`. | [Project config](/reference/project-config) |
| Settings for the whole installation, and no tenant document. | The tenant config, with the header `daggry/tenant@1`. | [Tenant config](/reference/tenant-config) |
| A measurement's `tests` field, with the outcomes `passed`, `failed` and `ignored`. | `findings`, with the outcomes `pass`, `fail` and `skip`. | [evidence/measurement@1](/reference/kinds#evidence-measurement-1) |
| A measurement's `contract` field, and a tool format written as `software/junit`. | `output`, and `junit`. | [evidence/measurement@1](/reference/kinds#evidence-measurement-1) |
| A validator's `result.contract` and `result.path`. | `output` and `output_file`. `output` is `exit-code`, `document` or a plain tool format name such as `junit`. | [Output formats](/reference/project-config#output-formats) |
| `projects.<workspace>.validators.admit` (`all`, `none` or a list). | None: a project's validators count by default. `projects.<workspace>.trust_project: false` is the one switch. | [projects](/reference/tenant-config#projects) |
| A verdict's `status`, with the value `inconclusive`. | `outcome`, with the value `error`. | [evidence/verdict@1](/reference/kinds#evidence-verdict-1) |
| A verdict's `findings`, each only a `message`, such as `uncovered: AC-2`. | Each finding has an `id`, an `outcome` and a `message`, as in a measurement. | [evidence/verdict@1](/reference/kinds#evidence-verdict-1) |
| A run lock lists each validator as `name` and `version`. | `validator` and `version`. | [daggry/run-lock@1](/reference/kinds#daggry-run-lock-1) |
| An observation's `record` field. | `event`. | [daggry/observation@1](/reference/kinds#daggry-observation-1) |
| A spec and a plan have the id `<step>-<n>`. | `spec-<n>` and `plan-<n>`. | [Who seals what](/reference/kinds#who-seals-what) |

One thing the binary already does as designed: a separate step writes the tests before the step that does the work. In the design that step carries `freeze` and the judge `fails_on_baseline@1`. See [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first).

### What the binary adopts

The list names the parts of the design that the binary does not have yet. Each item is a change the binary adopts.

- **The five places and the shape rule.** The workflow file, the project config, the catalog, what Daggry ships and the tenant config. A published name, `name@N`, and a bare name. Nothing is searched in an order, and a lower place can only narrow. See [References](/reference/names).
- **The workflow file.** The `format` header and the `workflow` object with `name`, `purpose`, `inputs`, `outputs` and a map of `steps`. A step with `uses`, `lead` or `runs`, `consumes`, `produces`, `approvals`, `freeze` and `attempts`. Every string quoted. No kinds of step, no loop, no expression and no scope.
- **Derived order.** The order of the steps follows from `consumes` and `produces`, with the load errors `two-creators`, `parallel-amend`, `cycle` and `ambiguous-order`.
- **`approvals` and the five sorts.** Validators, judges, checks, thresholds and approvers in one list on the step that produced the work. The entries run in the listed order, and the first non-pass decides.
- **Rework, stale steps and bounds.** A non-pass returns the work to the step that produced the judged version. A step that used the replaced version runs again. `attempts`, the `stuck` wait and its grants, `turns`, and the reminder and the wait as tenant limits.
- **Checks and change thresholds.** `checks` as named lists of validators and judges. `thresholds` with `within`, `outside`, `files_max`, `lines_max`, `restored_max` and `else`, and the facts of a change they read.
- **Approvers, people and groups.** `people` and `groups` in the tenant config, `approvers` in the project config, `start` groups, forced approvals with `approval.require`, and the default approver `human@3`.
- **Catalogs.** The catalog file, `catalogs` in the tenant config with a pinned digest, and what a catalog entry requires of a project.
- **Effects, fact kinds and closed kinds.** `open_pull_request@1` and `merge_pull_request@1` as effect steps that run in the control plane, the fact kinds `pull_request@1` and `merge_commit@1`, effects a tenant registers, and a kind that is closed after an effect that cannot be repeated.
- **A merge that lands.** `merge_pull_request@1` brings the branch up to date, runs the project's validators on the result, waits for the repository's own required status checks and squashes.
- **Extension kinds.** `kinds` in a project config or a catalog, with `media` or `schema` and optional `extends`. A step hands such a kind in as a body.
- **Specialists.** A folder for each, `.daggry/specialists/<name>/AGENT.md` with optional skills, in a project or published by a catalog. `lead` on an agent step in place of `engine` and `prompt`. `writes`, `timeout` and `max_spend` as standing limits. The specialist and the digest of its folder on every record of an agent step, and in the run lock.
- **Validators and judges by name.** The four sorts of judge, the result document with `outcome` and `findings`, the output formats, validator thresholds, `judges` and `reads` on a definition, and `trust_project`.
- **Areas and commands.** Named groups of paths, used by `writes`, `freeze`, a threshold and the tenant. Commands as named lists in `commands`: a program and its arguments.
- **One thread for each run.** Channels, with `conversation.allowed` in the tenant config and `conversation.via` in the project config. Every comment from a person who can write is sealed as an `input` with its tier. A reply is a yes or it is input. A question from an agent, a run input that a person hands in, and a status comment at each step boundary.
- **Starting work without a command.** `triggers` in the tenant config: a label, an issue type, a new pull request or a schedule starts a workflow, and removing the label or closing the issue stops the run.
- **Objectives.** `objective`, `origin`, `trigger` and `event` on the work item, `objective` on a trigger, `--objective` on `daggry run` and `objective` in the run request. The built work item holds the repository and the issue only.
- **The tenant config and the project config.** Both as documents with a `format` header, the sections the reference pages list, and extension keys.
- **The records that changed.** The observation events `effect-delivered`, `threshold-held`, `threshold-missed`, `attempts-exhausted`, `step-stale` and `wait-expired`. The order, the names with their digests, the expanded checks, the groups and the author of the workflow in the run lock. The approver, the group, the channel and the step in an approval.
- **Lineage for every kind.** `parents` filled for every kind: a version names the versions its step consumed, the version before it and every input sealed since. A verdict names the version it judges first. The ids `spec-<n>` and `plan-<n>`. See [What points at what](/reference/evidence-trail#what-points-at-what).
- **Superseded approvals.** `daggry logs` prints what an approval approves and `superseded-by:<id>` when a later version exists. No new kind and no new field.
- **A verifier that walks the lineage.** `daggry verify` also checks that every parent is an earlier record, and, for each approval, that the author is a member of the group the approval names, as the run lock of the same run pinned it. For an approval that names no group, such as an unfreeze grant, it checks that the author is a member of a group the run pinned.
- **A specialist cannot rewrite itself.** A project's specialist folders are read from the baseline, and a catalog's from its pinned digest. Both are read-only in the pod, and the run lock pins the digest of the whole folder.
- **The seven modules.** The conductor as a module of its own beside the control plane, and a published contract for each module.
- **The command line and the API.** `daggry check`, `daggry run --workflow <name> --workspace <workspace>`, the five values of `waiting_for` and the eight states of a step.

## The three waves

A wave is a milestone, accepted when its exit test passes. The exit test is written first. The design gives no dates. The table lists what each wave adds, in terms of what you can do.

| Wave | What you can do |
|---|---|
| 1. Spine | Install Daggry on Kubernetes with Helm charts. Describe work as a YAML workflow and run it with `run`, `status`, `logs`, `verify` and `approve`. Turn a work item into a delivered change, red then green: an agent step writes the plan and its criteria, you approve the plan, a test for each criterion is shown to fail first, and code decides on the result. The agent runs through the live agent adapter or the replay engine. Wave 1 builds software work only: an issue becomes a pull request, and facts are measured against the base commit for Rust projects. |
| 2. Team and conversation | Define specialists for your team and let a lead hand parts of the work to a delegate. Apply a project's own agent instructions on top of a run. Approve a plan or answer a question by a verified comment on the work item. Hold a dialogue with the agent on a work item, and let an agent ask a person a question with `ask_human`. Settle a disagreement about a frozen path. |
| 3. Judge and review | Let a model judge one criterion you name, under rules you approve, labelled `judged`. Set, for each criterion of a plan, how it is decided. Keep transcripts with secrets scrubbed. Run a review of a finished run that opens a work item whose citations code confirms. |

### Exit tests

A wave is accepted when its exit test passes.

- **Wave 1.** For a software project, a real issue becomes a pull request with no human input beyond approving the plan, a step cannot tamper with the log, the stored files or a protected path, the validator measures exactly the version that is delivered, and a runner that is killed mid-run is replaced by a retry of the job.
- **Wave 2.** A real work item runs with a lead and one delegate, and a plan dialogue of several turns ends in an approval bound to the plan's digest.
- **Wave 3.** An approved plan with a `judged` criterion decides on a delivered change, and a review of a finished run opens a work item whose citations code confirms.

::: details What does the design hold beyond the three waves?
The design holds more than the three waves build. No item in the table belongs to a wave.

| Area | Design |
|---|---|
| Modules and open formats | The project config, the catalog, the tenant config, the workflow `format` header and its extension keys, the output formats, the conductor as its own module and the separate runner classes. See [The modules and where they run](/guide/concepts/modules) and [Formats and versioning](/reference/open-formats). |
| Kinds of work other than software | The result document, the output formats and work that is not software. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items). |
| Sharing across projects | Catalogs, published names and the pinning of each entry by digest. See [Catalog](/reference/catalog). |
| Your own validators | Validators you define in a project config or a catalog and list in `approvals`, and the `trust_project` switch. See [Validators](/reference/validators). |
| Your own judges | Custom judges in a project config or a catalog, and rubric judges with a rubric that a person approves. See [Judges](/reference/judges). |
| Deciding from the size of a change | Change thresholds, and a merge with no person where one holds. See [Thresholds](/reference/approvals#thresholds). |
| Workflows a model writes | A workflow file that a model writes for one request, held to the tenant's `workflow_limits`. See [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes). |
| Replaceable modules | Each module behind a published contract with published tests. See [Module contracts](/reference/conformance#module-contracts). |
| Signed head | A signed chain head kept outside the cluster, so that dropping entries from the end of a chain is visible. |
| Revocation and tombstoning | Revoking an approval as its own artifact. Removing a transcript blob without breaking the chain. |
| Decoding an older version | A reader decodes an older version of a kind for audit only. |
| Validator extension SDK | A way for a party outside Daggry to ship validators that read sealed records. |
| `stop` and `retry` | CLI commands to stop a run and to retry one. |
| `doctor` and `update` | Commands to repair an installation and to update it with a health-gated rollback. |
| `harness_change` workflow | The one path for changing agent instruction and tool-setting files. |
| More approval reasons | `answer-to-question` and `review-of-handover`, the second being a review of what one step passes to the next. |

The design leaves these out on purpose, and a workflow cannot express them:

- **Per-item work.** One pass of a step for each item of a list. Give one step several tries, or start one run for each item.
- **Composition of workflows.** A workflow that uses another workflow.
- **Quorum and separation of duties.** A count of yeses from one group, or a rule that two different people answer.
- **Two steps at the same time.** A run has one workspace and one branch, and one step runs at a time.

See [What a workflow cannot say](/reference/workflow-schema#what-a-workflow-cannot-say).

The design lists these as non-goals: a web interface, a policy language, a code index, agent memory, evaluations and a plugin marketplace.
:::

## Open points

The design leaves the points in this section undecided. Read the group that concerns what you build on.

**Workflows and runs**

- **Two amenders with no order.** Two steps that amend one kind and share no other kind are refused, and the order they are written in does not count. Whether file order could settle it is open.
- **The `turns` bound.** An agent that has used its turns is stuck. Which observation is sealed then, and whether a grant gives more turns or more attempts, is not defined.
- **Who grants at `stuck`.** A person grants a stuck step one more allowance. Whether that is any member of a pinned group or only the group the step asks is not defined.
- **A threshold's `else` at the bound.** Whether a step whose only person is the `else` approver of a threshold counts as a step that names a person, and so waits as `stuck` instead of failing, is not defined.
- **`human@3` on a step that produces several kinds.** `human@3` has no `judges` key, so a workflow that lists it on such a step is refused. Whether it should ask once for each kind is open.
- **What the run lock pins.** It pins the order, the expanded checks, every name with its digest, the groups and the author of the workflow. Whether it pins the rest of the resolved view, and which groups it pins, is open.
- **The cost of a put-back.** Whether a write that Daggry puts back should cost the step anything beyond the try it happened in is open.
- **Run inputs other than a spec.** Whether a person can hand in a plan or a change as a run input, and how, is not defined.
- **The baseline of a run that starts again.** A new run for the same issue works from the last sealed change of the earlier run. Which version is then its baseline, and whether a step that writes the tests first still passes when the earlier work is in it, is not defined.
- **An absent `writes`.** Whether a specialist or a command with no `writes` can write nothing, or anything the other limits allow, is not defined.
- **A write outside `writes`.** It is put back and sealed with the event `protected-restored`. The `reason` the observation carries is not defined.
- **`$DAGGRY_HANDIN` and `$DAGGRY_ARTIFACTS`.** The two variables are proposed names. How a published kind is spelled in the path under them is not defined.
- **The version a custom judge judges.** A custom judge gets the whole trail. How it learns which version it is asked about is not defined.
- **`trust_project: false` and `project`.** The name `project` stands for the project's own validators, so it is refused in such a workspace, and with it every check that holds it, such as `devgate@3`. Whether that is intended is open.
- **A rubric judge in a catalog.** A catalog can publish one. Who approves its rubric is not defined.
- **The update before a merge.** `merge_pull_request@1` brings the branch up to date before it merges. Whether that update is sealed as a change of its own, which would supersede the approval of the change before it, is not defined.
- **The link to an earlier run.** A new run for the same issue links to the trail of the earlier run. The field that holds the link is not defined.
- **The version of a judge.** A shipped judge has a name with a version, such as `coverage@1`, and a verdict also carries a version of the judge, such as `0.1.0`. Which of the two changes with a breaking change is not defined.

**People and the thread**

- **A person's identity on a channel.** Daggry uses the identity under the first segment of the channel's name: `github` for `github-issue`. Whether that rule holds for every channel is open.
- **The caller on the command line.** `daggry approve` records the caller's identity as the author of the approval. How the CLI identifies the caller, and how a tenant token maps to a person's `cli` identity, is not defined.
- **Replies on the channel `cli`.** `daggry approve` says yes. No command is defined for a reply that is not a yes or for an answer to an agent's question.
- **Opening a frozen path.** In the thread, a member of a pinned group can open a frozen path without being asked. On the command line, `--unfreeze` is valid only while the run waits for a person. Whether the difference is intended is open.
- **Stopping a run with no issue.** A run stops when its label is removed or its issue or pull request is closed. How a run that has neither is stopped is not defined.
- **How GitHub events reach the control plane.** Whether the events of a run are delivered by the App's webhook or fetched without one is not defined: a label added or removed, a comment, a review, a reaction such as a thumbs-up, and an issue or a pull request closed.
- **Permissions of the GitHub App.** Which permission lets Daggry read who can write to a repository, and which lets it read the repository's own required status checks, is not defined.
- **The channel when none is set.** Which channel a run uses when the project config has no `conversation`, and where `human@3` then asks, is not defined.
- **The default group.** Whether `approval.default_group` is required when the tenant forces an approval or a workflow lists `human@3`, and what is refused without it, is not defined.
- **Tiers on other channels.** The tiers `approver` and `writer` rest on the permission to write to the repository. What replaces that check on a channel other than `github-issue` is not defined.
- **A reply by an agent.** An agent's post in the thread is sealed as an input, and a question that makes the run wait seals nothing. Whether a turn is sealed as an input is open.
- **A scheduled run on `cli`.** On `github-issue`, Daggry opens an issue for each scheduled run. Whether a run whose only channel is `cli` opens one is not defined.
- **A disagreement about a frozen path.** The design has the unfreeze grant. Wave 2 names more: a way to settle a disagreement. Its form is open.

**The tenant config and catalogs**

- **Loading the tenant config.** The control plane holds the document. How a tenant admin loads it there, and changes it, is not defined.
- **Required keys.** Only `format` is required in a tenant config. Which sections a run needs, and whether a missing one is refused when the document is written or when a run starts, is not defined.
- **Absent limits.** Three limits have a default. Whether an absent `limits.attempts.max`, `stuck_grants`, `turns`, `step`, `run.max_spend` or `body_bytes` means no limit is not defined.
- **An absent `start` or `workflows.allowed`.** What either means for a workspace is not defined.
- **`workflow_limits` at two levels.** How the tenant-wide limits and a workspace's own combine is not defined.
- **An agent runner with no network.** A runner class sets `network` to `none` or `open`. What an agent runner with `network: none` can reach, such as its engine, is not defined.
- **Runner classes.** Whether Daggry ships any runner class, so that a catalog entry can name one the tenant config does not declare, is not defined.
- **A catalog's digest.** How a tenant admin obtains the digest to pin is not defined.
- **The catalog file.** The name `catalog.yaml` at the root of the catalog's workspace is a choice. Whether one catalog can hold two versions of one name is not stated.

**Commands and records**

- **Handing in a run input.** A member of a pinned group hands it in, through the thread. No command for it is defined.
- **`daggry check` and the tenant.** The resolved view holds forced approvals and digests, which depend on the tenant config and the workspace. How the command names the workspace, and the route behind it, are not defined.
- **The states of a step in `daggry status`.** Each step has a state with a reason. The field that carries them in a status report is not defined.
- **New fields of records.** The field names of the new observation events, of the order, the names, the checks and the groups in a run lock, and of the approver, the group, the channel and the step in an approval are proposed.
- **The attempt of a step in a record.** No stamped key carries it. `daggry/attempt` counts the tries of a job.

Where the design gives a direction and no detail, Daggry makes a choice. For those choices, see [Specification choices not confirmed](/reference/conformance#specification-choices-not-confirmed).
