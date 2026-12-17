# Roadmap

Daggry is not publicly released. Read the waves to see the order Daggry is built in, and the open points to see what the design has not settled.

## The three waves

A wave is a milestone, accepted when its exit test passes. The exit test is written first. The design gives no dates.

| Wave | What you can do |
|---|---|
| 1. Spine | Install Daggry on Kubernetes with Helm charts. Describe work as a YAML workflow and run it with `run`, `status`, `logs`, `verify` and `approve`. Turn a work item into a delivered change, red then green: an agent step writes the plan and its criteria, you approve the plan, a test for each criterion is shown to fail first, and code decides on the result. The agent runs through the live agent adapter. Wave 1 builds software work only: an issue becomes a pull request, and facts are measured against the base commit for Rust projects. |
| 2. Crew and conversation | Define your crew and let a lead hand parts of the work to a delegate. Apply a project's own agent instructions on top of a run. Approve a plan or answer a question by a verified comment on the work item. Hold a dialogue with the agent on a work item, and let an agent ask a person a question with `ask_human`. Settle a disagreement about a frozen path. |
| 3. Model validator and review | Let a model decide one criterion you name, under a rubric you approve, labelled `assessed`. Set, for each criterion of a plan, how it is decided. Keep transcripts with secrets scrubbed. Run a review of a finished run that opens a work item whose citations code confirms. |

### What wave 1 builds

Wave 1 is the first working path from an issue to a pull request. Build these parts, at the depth the exit test needs.

- One installation on Kubernetes with the Helm chart, holding one team, and the runner that Daggry installs into the project's image when the run's pod starts.
- One forge: GitHub. A labelled issue starts a run, and the run ends in a pull request. One project language: Rust.
- The three config files, as in [A first set for a Rust crate](/guide/how-to/write-a-workflow#a-first-set-for-a-rust-crate): a workflow, a project config with command validators, and a team config with `groups`, `default_group`, `engines` and one trigger.
- The shipped rules that the exit test needs: `daggry/fails_on_baseline` (red first), `daggry/coverage` and `daggry/no_regression`, which the Rust first set lists on its steps. Code decides. Protected paths and `freeze` keep a step from changing what decides.
- Plan approval by a person, with `daggry approve` only. Plain comments on the issue move nothing, because replies in words need a `reader`, which comes in wave 2: see [Without a `reader`](/reference/conversation#how-daggry-reads-a-reply). Everyone who runs `approve` shares the team token, and the approval names the login that the caller types. The hardening list below holds the follow-up.
- The evidence trail, the signed log and `daggry verify`.
- The commands `run`, `status`, `logs`, `verify`, `approve`, `stop` and `team apply`, and the read-only `export`, `inspect`, `runs` and `show`.
- The agent through the live agent adapter.
- A lost pod is replaced by a new pod that clones the run branch and continues at the interrupted step.

### What wave 1 leaves out

These parts stay in the design and come later. The reference pages still describe them.

- Services, and the catalogs and registries of a project or a team. Wave 1 pulls public images only: a private project image has no path.
- A lead in the crew that hands parts of the work to a delegate.
- Conversation beyond approving the plan: replies in words, reviews as approvals, questions from an agent and a `reader`.
- The replay engine. Wave 1 uses the live adapter only.
- Model validators and rubrics.
- Delivery to production, revert and undo.
- The autonomy ramp beyond what `approve` needs: schedules, limits with `else` and runs without a person.

### Exit tests

- **Wave 1.** For a software project, a real issue becomes a pull request with no human input beyond approving the plan, `daggry/coverage` and `daggry/no_regression` pass, a step cannot tamper with the log, the stored files or a protected path, the validators measure exactly the commit that the pull request has when Daggry opens it, and a pod that is killed mid-run is replaced by a new pod that continues from the run branch.
- **Wave 2.** A real work item runs with a lead and one delegate, and a plan dialogue of several rounds ends in an approval bound to the plan's digest.
- **Wave 3.** A model validator decides one criterion of an approved plan on a delivered change, and a review of a finished run opens a work item whose citations code confirms.

::: details What does the design hold beyond the three waves?
The design holds more than the three waves build. No item in the table belongs to a wave.

| Area | Design |
|---|---|
| Parts and open formats | The project config, the catalog, the team config, the workflow `format` header, the report formats and the conductor as its own part. See [The parts and where they run](/guide/concepts/parts) and [Formats and versioning](/reference/open-formats). |
| Kinds of work other than software | The result document, the report formats and work that is not software. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items). |
| Sharing across projects | Catalogs, the references to their entries and the pinning of each entry by digest. See [Catalog](/reference/catalog). |
| Your own validators | Command, model and person validators in a project config or a catalog, listed in `approvals`, and the `trust_project` switch. A model validator uses a rubric that a person approves. See [Validators](/reference/validators). |
| Deciding from the size of a change | Limits, and a merge with no person where one holds. See [A limit](/reference/validators#a-limit). |
| Replaceable parts | Each part behind a published contract with published tests. See [Part contracts](/reference/conformance#part-contracts). |
| Signed head | A chain head that Daggry signs and publishes outside the cluster. A team can keep the head that `daggry verify` prints. |
| Revocation and tombstoning | Revoking an approval as its own artifact. Removing a transcript blob without breaking the chain. See [Plans for later waves](#plans-for-later-waves). |
| Decoding an older version | A reader decodes an older envelope format for audit only. |
| Validators from outside Daggry | A way for a party outside Daggry to ship validators that read sealed records. |
| `retry` | A CLI command to retry a run. |
| `doctor` and `update` | Commands to repair an installation and to update it with a health-gated rollback. |
| More approval reasons | `answer-to-question` and `review-of-handover`, the second being a review of what one step passes to the next. |

The design leaves these out on purpose, and a workflow cannot express them:

- **Per-item work.** One pass of a step for each item of a list. Give one step several tries, or start one run for each item.
- **Composition of workflows.** A workflow that uses another workflow.
- **Quorum and separation of duties.** A count of yeses from one group, or a rule that two different people answer.
- **Two steps at the same time.** A run has one workspace and one branch, and one step runs at a time.

See [What a workflow cannot say](/reference/workflow-schema#what-a-workflow-cannot-say).

The design lists these as non-goals: a web interface, a policy language, a code index, agent memory, evaluations and a plugin marketplace.
:::

## Plans for later waves

Daggry plans these for a later wave. Until then, the pages state the limit where it matters.

- **A login for each person on the command line.** A person signs in with a GitHub device login, and each approval or stop from the command line is recorded as that person. Until then, see the limit in [CLI](/reference/cli#environment-variables).
- **A read area.** Daggry has no way to keep a path from the model: a step can read the whole workspace. A read area names paths that a step cannot read. Until then, keep secrets and personal data out of the repositories Daggry works on. See [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).
- **Erasing personal data.** A way to remove personal data from a comment or an objective without breaking the chain. Until then a sealed record cannot be erased, so keep personal data out of issues, pull requests and comments.
- **Triggers from outside.** A trigger module can start a run from a signal such as an incident, and a run can watch production after a merge, so that a loop closes after the merge. This comes after the first release.
- **Test a validator.** A validator can hold examples that must pass and examples that must fail, so that a weak validator shows before a run relies on it.
- **A loop that improves the rules.** A scheduled workflow proposes edits to a path that is not protected, such as `proposals/`, and a person moves them into `.daggry/` through review. How such a workflow reads the trails of earlier runs is open.

## Open points

Read the group that concerns what you build on. The design leaves these points undecided.

**Workflows and runs**

- **Two amenders with no order.** Two steps that amend one kind and share no other kind are refused, and the order they are written in does not count. Whether file order could settle it is open.
- **The cost of a put-back.** Whether a write that Daggry puts back should cost the step anything beyond the try it happened in is open.
- **Run inputs other than a spec.** Whether a person can hand in a plan or a change as a run input, and how, is not defined.
- **A run that starts again.** A new run for the same issue works from the last sealed change of the earlier run, and its baseline is the head of the default branch. Whether a step that writes the tests first still passes when the earlier work is in it is not defined.
- **An absent `writes`.** Whether a specialist or a command with no `writes` can write nothing, or anything the other limits allow, is not defined.
- **A write outside `writes`.** It is put back and sealed with the event `protected-restored`. The `reason` the observation carries is not defined.
- **Adopting a pushed commit.** A commit that anyone but Daggry pushes to a run's branch ends the run `failed` with the reason `head-changed`. Whether a run can adopt such a commit, and how a person decides, is not designed.
- **Work across repositories.** One feature that changes several repositories is not designed. A run works on one repository.

**People and the thread**

- **Replies on the channel `cli`.** `daggry approve` says yes. No command is defined for a reply that is not a yes or for an answer to an agent's question.
- **Tiers on other channels.** The tier `writer` rests on the permission to write to the repository, and an approval rests on membership of the asked group. What replaces the write check on a channel other than `github-issue` is not defined.
- **A reply by an agent.** An agent's post in the thread is sealed as an input, and a question that makes the run wait is sealed as an `asked` observation.
- **A disagreement about a frozen path.** The design has the unfreeze grant. Wave 2 names more: a way to settle a disagreement. Its form is open.

**The team config and catalogs**

- **The catalog file.** The name `catalog.yaml`, and its place in the `.daggry/` folder of the catalog's workspace, are a choice.
- **Egress control.** A runner can reach any host. Whether a step can limit the hosts it reaches, and who sets the limit, is not designed.

**Commands and records**

- **Handing in a run input.** A member of a pinned group hands it in, through the thread. No command for it is defined.
- **New fields of records.** The field names of the observation events, of the order, the references, the named lists, the groups, the start, the baseline and the limits in a run lock, and of the validator, the group, the channel, the route, the request and the step in an approval are proposed.
- **The attempt of a step in a record.** No stamped key carries it. `daggry/attempt` counts the pod starts of a run.

**Names and modules**

- **`else` on a limit.** A limit with `else` asks a person only when a change touches an area, such as a migration. It is the one conditional in the language. Whether it stays is open.
- **Extensions, after the first release.** Daggry ships every module in the first release. Later, a catalog can register a script under a name in one line, and a project selects it with `uses: <alias>/<name>`; the keys of the entry reach the script as JSON. A module that holds a secret, such as an effect, a trigger or an engine, is registered by the team, which names the credential. A module that holds no secret needs no registration. Not designed in detail.
- **Other forges.** A forge is a module that `uses` names, its identities are written `<forge>:<name>` as `github:<login>` is, and its events map to the same trigger modules. Not designed yet.
- **The word "limit".** The entry `daggry/limit` shares its word with the team's `limits`. Whether `daggry/limit` gets another name is open.

**Choices that can still change**

Where the design gives a direction and no detail, Daggry makes a choice. Each choice can change.

- **The conductor and its contracts.** The conductor is a part of its own, and the contracts of the conductor, runner and store hold the rules of each interface. See [Part contracts](/reference/conformance#part-contracts).
- **The forms of a finding id.** A verdict of `daggry/coverage` uses the id of the criterion, such as `AC-1`. A verdict of `daggry/no_regression` uses the id of the finding that was removed or newly skipped. A verdict of a limit uses the name of the fact.
- **The outcomes of the `sarif` format.** A result at level `error` is a `fail`, and every other level is a `pass`. See [Report formats](/reference/project-config#report-formats).
- **How a record names its specialist.** Two `meta` keys, `daggry/specialist` and `daggry/specialist_digest`, and the `crew` of the run lock. See [Stamped keys](/reference/envelope#stamped-keys).
- **The lineage of a record.** A version names the versions its step consumed, the version before it and every input sealed since. A reply from the group that is asked names the version it was asked about. See [What points at what](/reference/evidence-trail#what-points-at-what).
- **How a verdict is bound to a version.** The version a verdict decides on is the first of its `parents`. See [daggry/verdict](/reference/kinds#daggry-verdict).
- **The ids of records.** `spec-<n>` and `plan-<n>`, counted for each kind in a run, `<kind>-<n>` for a body of a kind of your own and `<step>-delivered-<n>` for a delivery. See [Who seals what](/reference/kinds#who-seals-what).
- **The fields of the observation events.** `kind`, `version`, `revision` and `approved_change` on `effect-delivered`, `step` and `reason` on `attempts-exhausted`, `step-stale` and `wait-expired`, and the closed lists of `reason` on `run-stopped` and `start-skipped`. See [daggry/observation](/reference/kinds#daggry-observation).
- **The baseline proof in a record.** The `validator` of the verdict is `daggry/fails_on_baseline`, and its fact is `red`. See [Baseline proof](/reference/validators#baseline-proof).
- **The tiers of an input and how a yes is read.** Four tiers. Three routes count as a yes: an approving review, a reply to Daggry's latest request and `daggry approve` with the digest. At a step with an effect, only a review or the command counts. A reply is read as yes, not-yes or unclear. See [What counts as a yes](/reference/conversation#what-counts-as-a-yes).
- **The reader.** The engine that reads replies is named in `reader`. See [`reader`](/reference/team-config#reader).
- **How a run starts by name.** `daggry run --workflow <reference>`. See [CLI](/reference/cli).
- **Defaults for a key a team config leaves out.** The defaults Daggry ships for `limits` and for each repository setting. See [Team config](/reference/team-config).
- **How a reader shows a superseded approval.** `daggry logs` prints `superseded-by:<id>`. No field records it. See [Superseded approvals](/reference/evidence-trail#superseded-approvals).

### Security hardening

Daggry guards against an agent that makes mistakes. These points harden it against a hostile party, and the design leaves them open.

- **Secrets.** Scoping a secret to one repository, and giving a secret to `setup` only for the baseline.
- **Images.** Tags that move, and how a person pins an image by digest.
- **Credentials and people.** A credential that is narrower than the team token, a checked identity for the person who approves, separation of duties, and runs that bots start.
- **Workflow files.** Protection of `.github/**` and `CODEOWNERS` by default, and the App permission for workflows.
- **Scope of rules.** Approval and concurrency for each workflow, instead of for each repository and across repositories by trigger name.
- **Operation.** Monitoring, upgrade, restore and break-glass access, and how long data is kept.
- **The trail.** Anchoring it outside the control of the operator, a person on `team-applied` records, the production approval inside the trail, and staged delivery gates.
- **Isolating the agent from the validators.** A separate validators pod that starts from a fresh clone of the sealed commit, supervision of the processes that the agent starts, a read-only cache, per-container sockets, and a separate container for the agent that holds no token. A process sandbox such as bubblewrap is one way to do it. Until then the agent shares the pod with the runner and the validators: see [The run pod](/reference/platform#the-run-pod).

### Performance

Daggry plans these for speed and for the limits of the forge. The design leaves them open.

- **A repository mirror.** A mirror of large repositories, so that a pod does not clone from GitHub each time and the run stays within the rate limits.
- **Release the pod during long waits.** A run that waits for a person keeps its pod. Releasing it during a long wait frees the node.

## Next steps

Next, [run your first workflow](/guide/getting-started).
