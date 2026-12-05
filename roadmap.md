# Roadmap

Daggry is not publicly released. Read the waves to see the order Daggry is built in, and the open points to see what the design has not settled.

## The three waves

A wave is a milestone, accepted when its exit test passes. The exit test is written first. The design gives no dates.

| Wave | What you can do |
|---|---|
| 1. Spine | Install Daggry on Kubernetes with Helm charts. Describe work as a YAML workflow and run it with `run`, `status`, `logs`, `verify` and `approve`. Turn a work item into a delivered change, red then green: an agent step writes the plan and its criteria, you approve the plan, a test for each criterion is shown to fail first, and code decides on the result. The agent runs through the live agent adapter or the replay engine. Wave 1 builds software work only: an issue becomes a pull request, and facts are measured against the base commit for Rust projects. |
| 2. Team and conversation | Define specialists for your team and let a lead hand parts of the work to a delegate. Apply a project's own agent instructions on top of a run. Approve a plan or answer a question by a verified comment on the work item. Hold a dialogue with the agent on a work item, and let an agent ask a person a question with `ask_human`. Settle a disagreement about a frozen path. |
| 3. Model validator and review | Let a model decide one criterion you name, under a rubric you approve, labelled `assessed`. Set, for each criterion of a plan, how it is decided. Keep transcripts with secrets scrubbed. Run a review of a finished run that opens a work item whose citations code confirms. |

### Exit tests

- **Wave 1.** For a software project, a real issue becomes a pull request with no human input beyond approving the plan, a step cannot tamper with the log, the stored files or a protected path, the validator measures exactly the version that is delivered, and a runner that is killed mid-run is replaced by a retry of the job.
- **Wave 2.** A real work item runs with a lead and one delegate, and a plan dialogue of several turns ends in an approval bound to the plan's digest.
- **Wave 3.** A model validator decides one criterion of an approved plan on a delivered change, and a review of a finished run opens a work item whose citations code confirms.

::: details What does the design hold beyond the three waves?
The design holds more than the three waves build. No item in the table belongs to a wave.

| Area | Design |
|---|---|
| Modules and open formats | The project config, the catalog, the tenant config, the workflow `format` header and its extension keys, the output formats, the conductor as its own module and the separate runner classes. See [The modules and where they run](/guide/concepts/modules) and [Formats and versioning](/reference/open-formats). |
| Kinds of work other than software | The result document, the output formats and work that is not software. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items). |
| Sharing across projects | Catalogs, the references to their entries and the pinning of each entry by digest. See [Catalog](/reference/catalog). |
| Your own validators | Command, model and person validators in a project config or a catalog, listed in `approvals`, and the `trust_project` switch. A model validator uses a rubric that a person approves. See [Validators](/reference/validators). |
| Deciding from the size of a change | Limits, and a merge with no person where one holds. See [A limit](/reference/validators#a-limit). |
| Workflows a model writes | A workflow file that a model writes for one request, held to the tenant's `workflow_limits`. See [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes). |
| Replaceable modules | Each module behind a published contract with published tests. See [Module contracts](/reference/conformance#module-contracts). |
| Signed head | A signed chain head kept outside the cluster, so that dropping entries from the end of a chain is visible. |
| Revocation and tombstoning | Revoking an approval as its own artifact. Removing a transcript blob without breaking the chain. |
| Decoding an older version | A reader decodes an older envelope format for audit only. |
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

Read the group that concerns what you build on. The design leaves these points undecided.

**Workflows and runs**

- **Two amenders with no order.** Two steps that amend one kind and share no other kind are refused, and the order they are written in does not count. Whether file order could settle it is open.
- **The `turns` bound.** An agent that has used its turns is stuck. Which observation is sealed then, and whether a grant gives more turns or more attempts, is not defined.
- **What the run lock pins.** It pins the order, the named lists, every reference with its digest, the groups and the author of the workflow. Whether it pins the rest of the resolved view is open.
- **The cost of a put-back.** Whether a write that Daggry puts back should cost the step anything beyond the try it happened in is open.
- **Run inputs other than a spec.** Whether a person can hand in a plan or a change as a run input, and how, is not defined.
- **The baseline of a run that starts again.** A new run for the same issue works from the last sealed change of the earlier run. Which version is then its baseline, and whether a step that writes the tests first still passes when the earlier work is in it, is not defined.
- **An absent `writes`.** Whether a specialist or a command with no `writes` can write nothing, or anything the other limits allow, is not defined.
- **A write outside `writes`.** It is put back and sealed with the event `protected-restored`. The `reason` the observation carries is not defined.
- **`$DAGGRY_HANDIN` and `$DAGGRY_ARTIFACTS`.** The two variables are proposed names.
- **A model validator in a catalog.** A catalog can hold one. Who approves its rubric is not defined.
- **How a person approves a rubric.** A model validator counts once a person approved its rubric. How the person approves it, and what a step does with a `pass` verdict that does not count yet, is not defined.
- **When an `else` person is asked.** A limit with `else` that does not hold is answered by a person. Whether that person is also asked when another entry of the same pass failed is not defined.
- **The rubric approval and the model in the trail.** A model validator uses a rubric that a person approves, and a model. The run lock holds neither, so the trail does not show them.
- **The update before a merge.** `daggry/merge_pull_request` brings the branch up to date before it merges. Whether that update is sealed as a change of its own, which would supersede the approval of the change before it, is not defined.
- **What the merge runs.** `daggry/merge_pull_request` runs validators on the result before it merges. Which ones, such as the list `project/core`, the canonical validator or the entries of the step that produced the change, is not defined.
- **The link to an earlier run.** A new run for the same issue links to the trail of the earlier run. The field that holds the link is not defined.

**People and the thread**

- **A person's identity on a channel.** Daggry uses the identity under the first segment of the channel's name: `github` for `github-issue`. Whether that rule holds for every channel is open.
- **The caller on the command line.** `daggry approve` records the caller's identity as the author of the approval. How the CLI identifies the caller, and how a tenant token maps to a person's `cli` identity, is not defined.
- **Replies on the channel `cli`.** `daggry approve` says yes. No command is defined for a reply that is not a yes or for an answer to an agent's question.
- **Opening a frozen path.** In the thread, a member of a pinned group can open a frozen path without being asked. On the command line, `--unfreeze` is valid only while the run waits for a person. Whether the difference is intended is open.
- **Stopping a run with no issue.** A run stops when its label is removed or its issue or pull request is closed. How a run that has neither is stopped is not defined.
- **How GitHub events reach the control plane.** Whether the events of a run are delivered by the App's webhook or fetched without one is not defined: a label added or removed, a comment, a review, a reaction such as a thumbs-up, and an issue or a pull request closed.
- **Permissions of the GitHub App.** Which permission lets Daggry read who can write to a repository, and which lets it read the repository's own required status checks, is not defined.
- **The channel when none is set.** Which channel a run uses when the project config has no `conversation`, and where `daggry/human` then asks, is not defined.
- **The default group.** Whether `approval.default_group` is required when the tenant forces an approval or a workflow lists `daggry/human`, and what is refused without it, is not defined.
- **Tiers on other channels.** The tiers `member` and `writer` rest on the permission to write to the repository. What replaces that check on a channel other than `github-issue` is not defined.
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
- **Runner classes.** Whether Daggry ships any runner class, so that a catalog entry can name one the tenant config does not declare, is not defined. Which class runs a command or a validator that sets no `needs.runner` is also not defined.
- **A catalog's digest.** How a tenant admin obtains the digest to pin is not defined.
- **The catalog file.** The name `catalog.yaml` at the root of the catalog's workspace is a choice.

**Commands and records**

- **Handing in a run input.** A member of a pinned group hands it in, through the thread. No command for it is defined.
- **`daggry inspect` and the tenant.** The resolved view holds forced approvals and digests, which depend on the tenant config and the workspace. How the command names the workspace, and the route behind it, are not defined.
- **The states of a step in `daggry status`.** Each step has a state with a reason. The field that carries them in a status report is not defined.
- **New fields of records.** The field names of the new observation events, of the order, the references, the named lists and the groups in a run lock, and of the validator, the group, the channel and the step in an approval are proposed.
- **The attempt of a step in a record.** No stamped key carries it. `daggry/attempt` counts the tries of a job.

**Names and modules**

- **Two meanings of "module".** A module in `uses` is code that Daggry ships, such as `daggry/agent`. The conductor, the runner and the other deployment parts are also called modules in the contracts. A runner class names its part as a module, `uses: daggry/agent_runner`. Whether the other deployment parts get another name, and whether the tenant key `extensions.effects.<alias>.<name>.module` does, is open.
- **`else` on a limit.** A limit with `else` asks a person only when a change touches an area, such as a migration. It is the one conditional in the language. Whether it stays is open.
- **Registrations outside the module rule.** `extensions.effects`, `extensions.output_readers` and `agents.engines` do not name a module with `uses`: each registers a name that another entry uses. Whether a registered effect becomes `{ uses: ..., ... }` with its contract in the module's manifest is open.
- **The word "limit".** The entry `daggry/limit` shares its word with the tenant's `limits` and `workflow_limits`. Whether `daggry/limit` gets another name is open.

**Choices that can still change**

Where the design gives a direction and no detail, Daggry makes a choice. Each choice can change.

- **The conductor and its contracts.** The conductor is a part of its own, and the conductor, runner, forge and store contracts hold the rules of each interface. See [Module contracts](/reference/conformance#module-contracts).
- **The forms of a finding id.** A verdict of `daggry/coverage` uses the id of the criterion, such as `AC-1`. A verdict of `daggry/no_regression` uses the id of the finding that was removed or newly skipped. A verdict of a limit uses the name of the fact.
- **The outcomes of the `sarif` format.** A result at level `error` is a `fail`, and every other level is a `pass`. See [Output formats](/reference/project-config#output-formats).
- **How a record names its specialist.** Two `meta` keys, `daggry/specialist` and `daggry/specialist_digest`, and the `specialists` of the run lock. See [Stamped keys](/reference/envelope#stamped-keys).
- **The lineage of a record.** A version names the versions its step consumed, the version before it and every input sealed since. A reply from the group that is asked names the version it was asked about. See [What points at what](/reference/evidence-trail#what-points-at-what).
- **How a verdict is bound to a version.** The version a verdict decides on is the first of its `parents`. See [daggry/verdict](/reference/kinds#daggry-verdict).
- **The ids of records.** `spec-<n>` and `plan-<n>`, counted for each kind in a run, `<kind>-<n>` for a body of an extension kind and `<step>-delivered-<n>` for a delivery. See [Who seals what](/reference/kinds#who-seals-what).
- **The fields of the observation events.** `kind` and `version` on `effect-delivered`, and `step` and `reason` on `attempts-exhausted`, `step-stale` and `wait-expired`. See [daggry/observation](/reference/kinds#daggry-observation).
- **The baseline proof in a record.** The `validator` of the verdict is `daggry/fails_on_baseline`, and its fact is `red`. See [Baseline proof](/reference/validators#baseline-proof).
- **The tiers of an input and how a yes is read.** Four tiers. A thumbs-up, an approving review or a clear yes in words. See [Comments and approvals](/reference/conversation#who-daggry-listens-to).
- **How a run starts by name.** `daggry run --workflow <reference>`. See [CLI](/reference/cli).
- **What the merge does beyond marking the pull request ready.** It brings the branch up to date, runs validators on the result, waits for the repository's own required status checks and squashes. See [Effects](/reference/platform#effects).
- **Defaults for a section a tenant config leaves out.** The defaults Daggry ships for `limits`, and no narrowing for `groups.allowed` and `areas`. See [Tenant config](/reference/tenant-config).
- **The unit of `max_spend`.** The unit your installation bills in. See [Project config](/reference/project-config#specialists).
- **How a reader shows a superseded approval.** `daggry logs` prints `superseded-by:<id>`. No field records it. See [Superseded approvals](/reference/evidence-trail#superseded-approvals).

## Next steps

Next, [run your first workflow](/guide/getting-started).
