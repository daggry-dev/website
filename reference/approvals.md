# Approvals

*Reference*

A step's work counts only after everything in its `approvals` list has passed. This page defines what you can put in that list, what each entry judges, the order the entries run in and how a tenant forces a person into the list. Read it when you decide what must pass on a step, or when a run asks a person you did not expect.

`approvals` lists everything that must pass: code first, people last. Code seals a verdict; only a person seals an approval. Each record is bound to the digest of the version it judges, so the evidence trail shows what passed on exactly which version.

The examples on this page are illustrative.

## The five sorts

An entry of `approvals` is a name, and the name is one of five sorts of thing. An entry, once any check is replaced by its members, is called a decider. The table lists the sorts.

| Sort | What it is | Defined in | What Daggry seals |
|---|---|---|---|
| Validator | A command that measures. | `validators` of the project config, or a catalog. The name `project` stands for the validators of `verification`. | One `measurement`. After validators listed next to each other, the default judge seals one `verdict` over their measurements. |
| Judge | Code, or a rubric judge, that decides from the trail. | What Daggry ships, `judges` of the project config, or a catalog. | One `verdict`. |
| [Check](#checks) | A name for a list of validators and judges. | `checks` of the project config, or a catalog. | Exactly what its members seal. Nothing of its own. |
| [Threshold](#thresholds) | A named limit on the facts of a change. | `thresholds` of the project config, or a catalog. | One `observation`, with the facts it read. |
| [Approver](#approvers) | A name bound to a group of people. | `approvers` of the project config. `human@3` ships with Daggry. | One `approval` for a yes, or one `input` for any other reply. |

An agent is never a decider. `agent@1` cannot appear in `approvals`, and Daggry writes every measurement, verdict and approval itself: from a validator's output, from a judge's result or from a person's act. For validators and judges in full, see [Validators](/reference/validators) and [Judges](/reference/judges).

<FactClasses />

The diagram shows the three classes of fact and which of them a pass can rest on: never what an agent or a person claimed, always what code derived from sealed records, and a rubric judge's answer only once a person has approved the rubric. See [Fact classes](/reference/evidence-trail#fact-classes).

A judge can read a claimed field as data, such as the criteria of a plan, but its verdict rests on what code derived. `coverage@1` reads the criteria and passes only on the findings of a validator. A threshold reads derived facts only. An approver is a person and sees everything.

## What a decider judges

Each verdict or approval is about one version of one kind, so it holds for one digest. On a step that produces one kind, a decider judges that kind. On a step that produces several, the key `judges` in the decider's definition says which.

This step of the workflow `feature_in_the_open` produces a spec and a plan.

```yaml
design:
  uses: "agent@1"
  lead: "software_architect"
  consumes: ["work_item@1"]
  produces: ["spec@1", "plan@1"]
  approvals: ["plan_size", "design_owner"]
```

The project config says what each of the two judges.

```yaml
# .daggry/project.yaml (excerpt)
judges:
  plan_size: { run: [node, scripts/judge-plan-size.mjs], judges: [plan@1] }
approvers:
  design_owner:  { group: product_owners, judges: [spec@1, plan@1] }
```

`plan_size` decides on the plan and seals one verdict. `design_owner` decides on the spec and on the plan, and is asked once for each. The table lists the rules.

| Rule | Detail |
|---|---|
| `judges` | A list of kinds: "this decides on these kinds". It is a key of a validator, a judge and an approver. |
| Absent on a validator | The validator judges `change@1`. |
| Absent on an approver | The approver judges the one kind the step produces. On a step that produces several kinds, the file is refused (`no-single-subject`). An approver with no `judges`, such as `product_owner`, would be refused on `design`. |
| Absent on a judge you define | As for an approver. |
| Matches nothing | A decider whose `judges` matches none of the kinds the step produces is refused (`decider-matches-nothing`). |
| A threshold | Always judges `change@1`. |
| On an effect step | Every decider judges the kind the effect delivers from: the kind its definition names as `subject`. For the effects on this site that is the change. |
| A fact kind | No decider judges a fact kind, such as `pull_request@1`. A validator can list one in `reads`. |
| A kind that extends another | A decider that names the base kind also matches the extension. A judge of `plan@1` judges a `migration_plan` that extends it. |

The word `judges` is used for two things. The section `judges` of the project config holds the judges you define. The key `judges` says what one validator, judge or approver decides on.

## Order

Deciders run in the order listed, and the first one that does not pass decides. A decider listed after it does not run on that version.

Three things follow.

- **A person is asked only after the code before them passed.** List the approver last, and nobody is asked to read work that the validators reject.
- **Cheap entries belong first.** A fast validator that fails saves the cost of a slow judge. The other side of this: the findings of a later decider are not known until the earlier ones pass.
- **Validators listed next to each other share one verdict.** A validator measures and has no pass of its own. The default judge seals one verdict over each list of validators that stand next to each other with nothing between them. See [Default judge](/reference/judges#default-judge).

Two rules protect the meaning of a yes.

- **Each listing asks.** An approver that is listed on two steps is asked on both. An approval is never reused for another step.
- **A new version needs a new yes.** When a step seals a new version, every verdict and approval on the older digest is superseded. See [Stale steps](/reference/workflow-rules#stale-steps).

`coverage@1` and `no_regression@1` read the measurements of the project's validators, so `project` must be listed before them, directly or inside a check. See [Judges](/reference/judges).

## Checks

A check is a name for a list of validators and judges that you would otherwise repeat on every step.

```yaml
# a check, in a project config
checks:
  docs_ok: [links]
```

The loader replaces the name with its members, in order, before any other rule runs. `daggry check` prints the expanded list. The table lists the rules.

| Rule | Detail |
|---|---|
| Members | Validators and judges. A check holds no check, no threshold and no approver. |
| Records | A check seals nothing of its own. The trail holds the same measurements and verdicts as if the members were written out. |
| One member | A check with one validator means: this validator, then the default judge. |
| Published | A catalog publishes a check under a name such as `devgate@3`. It expands to `project`, `licence_terms@1`, `no_regression@1`. |
| The same decider twice | A member that appears twice in a step's list after expansion is refused (`duplicate-decider`), as `project` does in `["devgate@3", "project"]`. |

A check is always an entry of `checks`. To write one, see [Add a check](/guide/how-to/add-a-check).

## Thresholds

A threshold lets code decide from the size and the place of a change. Use one to keep a change small, or to ask a person only when a change touches something sensitive. This workflow, `fix_docs`, merges a small documentation fix with no person.

```yaml
format: "daggry/workflow@1"
workflow:
  name: "fix documentation"
  purpose: "Correct a reported documentation issue."
  inputs:  ["work_item@1"]
  outputs: ["merge_commit@1"]
  steps:
    write:
      uses: "agent@1"
      lead: "technical_writer"
      consumes: ["work_item@1"]
      produces: ["change@1"]
      approvals: ["docs_ok", "small_docs"]
      attempts: 3
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
    publish:
      uses: "merge_pull_request@1"
      consumes: ["change@1", "pull_request@1"]
      produces: ["merge_commit@1"]
```

The project config defines the two thresholds of the example project.

```yaml
# .daggry/project.yaml (excerpt)
thresholds:
  small_docs:    { within: [docs], lines_max: 200, restored_max: 0 }
  no_migrations: { outside: [migrations], else: dba }
```

A threshold is data: keys and limits, with no expression and no operator. It holds when every key it has holds. The table lists the keys.

| Key | Value | Holds when |
|---|---|---|
| `within` | Area names | Every changed path is inside one of these areas. |
| `outside` | Area names | No changed path is inside any of these areas. |
| `files_max` | A whole number | The run has changed at most this many paths against the baseline. |
| `lines_max` | A whole number | The run has added and removed at most this many lines against the baseline. |
| `restored_max` | A whole number | Daggry has put a path back at most this many times in the run. Every put-back counts, of a protected or a frozen path alike. |
| `else` | An approver | Not a limit. It names who is asked when the threshold does not hold. |

Code computes these facts from the sealed change. No agent reports them.

A write outside what a step can write is put back to the content it had before the step wrote it, which for a protected path is the baseline, and recorded as a `protected-restored` observation. The step does not fail for it, and a put-back adds no try beyond the one it happened in. See [Enforcement](/reference/protected-paths#enforcement). `restored_max` counts every put-back of the run, of a protected or a frozen path alike, not the put-backs of one version. So a threshold with `restored_max: 0` cannot hold again in a run after one put-back, whatever the agent seals next. One rule gives the outcome.

| The threshold | Outcome | Sealed |
|---|---|---|
| Holds | It passes. | An `observation`, event `threshold-held`, with the facts read. |
| Does not hold, and `else` names an approver | That approver is asked, and their answer decides. | An `observation`, event `threshold-missed`, with the facts read. Then the approver's `approval` or `input`. |
| Does not hold, with no `else` | A non-pass, like any other code decider. The work goes back. | An `observation`, event `threshold-missed`, with the facts read. |

**Where to put one.** A threshold is valid on any step whose deciders judge `change@1`.

- On the step that produces the change, as `small_docs` on `write`: a change outside `docs` or over 200 lines is a non-pass, and the writer gets the facts and makes the change smaller.
- On an effect step, as `no_migrations` on the `merge` step of `feature_in_the_open`, which lists `approvals: ["no_migrations", "human@3"]`: the database administrators are asked only when the change touches `migrations`.

A tenant's [forced approval](#forced-approvals) applies whatever a threshold says.

::: details Two meanings of "threshold"
A **change threshold** is an entry of `thresholds`, described here: a limit on the facts of a change.

A **validator threshold** is an entry of `verification.thresholds` in the project config: a limit on a number that a validator reports. See [Verification](/reference/project-config#verification). Neither can be written where the other is expected.
:::

## Approvers

An approver is a name that a workflow can list, bound to a group of people that the tenant defines. The workflow never names a person. These are the approvers of the example project.

```yaml
# .daggry/project.yaml (excerpt)
approvers:
  product_owner: { group: product_owners, wait: 604800, turns: 5 }
  design_owner:  { group: product_owners, judges: [spec@1, plan@1] }
  maintainer:    { group: maintainers }
  dba:           { group: database_admins }
```

The table lists the keys of an approver.

| Key | Required | Meaning |
|---|---|---|
| `group` | yes | A group of the [Tenant config](/reference/tenant-config#people-and-groups). Any one member can say yes. |
| `wait` | no | How long the run waits for this approver, in seconds. It can only lower the tenant's `limits.wait`. A value at or below the tenant's `limits.remind` is refused, because the run would stop before anyone was reminded. |
| `turns` | no | The most replies an agent can give with no new version while this approver is asked. It can only lower the tenant's `limits.turns`. |
| `judges` | no | The kinds this approver approves. See [What a decider judges](#what-a-decider-judges). |

When a step reaches an approver, Daggry asks the group in the thread of the run and waits. The table lists what a reply does.

| A member of the group | Daggry seals |
|---|---|
| Says yes: a thumbs-up, an approving review on the pull request, or a clear yes in words | An `approval`, bound to the digest of the version. |
| Says anything else | An `input`, with the reply as written. Where an agent step can take it, the work goes back and the agent seals a new version or answers in the thread. See [Rework](/reference/workflow-rules#rework). |
| Says yes to an older version | Nothing is applied. Daggry replies with the current version. |

Only a person's act creates an approval. A specialist, a person outside the group and code can never approve. For who Daggry listens to and how it reads a yes, see [Comments and approvals](/reference/conversation).

**`human@3`** is the approver that ships with Daggry. Its group is the tenant's `approval.default_group`, it has no `judges`, and its limits are the tenant's. Use it when you have no name of your own to list. It also lets a workflow in a catalog ask for a person without requiring an approver from the project.

To ask two groups, list two approvers that are bound to them. Daggry does not check that two different people answer, and it cannot require a count of yeses from one group.

Daggry knows a person on a channel by the identity the tenant config holds for them under the first segment of the channel's name: `github` for the channel `github-issue`.

## Forced approvals

A tenant can require a person at fixed points of every workflow, whatever the workflow lists. This is the tenant's last word: no workflow, project or threshold can remove it.

```yaml
# the tenant config (excerpt)
approval:
  require: [plan]
  default_group: maintainers
```

The table lists the two points.

| In `require` | Applies to | The person judges |
|---|---|---|
| `plan` | Every step that produces `plan@1`, or a kind that extends it. | The plan. |
| `effect` | Every effect step. | The change the effect delivers from. |

A forced approval never refuses a workflow. Where a point applies and the step lists no approver that judges the kind the point names, the loader adds `human@3` to the end of the step's `approvals`, and `daggry check` prints it. So `require: [plan]` is met only by an approver that judges the plan: an approver whose `judges` names only `spec@1` does not meet it. Where the step already lists an approver that judges the kind, nothing is added.

In the example, `require: [plan]` leaves `fix_docs` with no person, because that workflow makes no plan. With `require: [plan, effect]`, the loader adds `human@3` to `open` and to `publish`.

A project entry of the tenant config can add points for one workspace, in `projects.<workspace>.approval.require`. It can only add. See [approval](/reference/tenant-config#approval).

## Next steps

The list names the pages to read next.

- For the `approvals` key and the rest of a step, see [Workflow file](/reference/workflow-schema#approvals).
- For what happens after a non-pass, see [Rework](/reference/workflow-rules#rework).
- For validators and judges, see [Validators](/reference/validators) and [Judges](/reference/judges).
- To ask a person in your own workflow, see [Ask a person to approve](/guide/how-to/add-an-approver).
