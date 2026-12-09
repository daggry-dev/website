# Run work on a schedule or without a person

A team that can only do one thing is a script. You want your agents to build what an issue asks today, fix a page of documentation tomorrow and refresh an export every night.
Each kind of work is three things: a trigger that says when it starts, an objective that says what is wanted, and a workflow that says how much a person decides.
To start other work, or to be asked less often, give each kind of work its own trigger and workflow.

The files on this page are from the example project `example/shop-web`, and they are illustrative.

<WorkKinds />

One project can run four kinds of work. Each has its own trigger, objective and workflow, and every run ends in the same kind of evidence trail.

## A trigger, an objective and a workflow

A workflow holds no task of its own, so one workflow can serve many kinds of work. The trigger brings the objective and names the workflow. Four kinds of work on one project:

| Kind of work | What starts it | The objective | The workflow | Who decides |
|---|---|---|---|---|
| Build what an issue asks | The label `factory` on an issue | The issue | `issue_to_pr` | A product owner approves the spec and the plan. A maintainer approves the change before the merge. |
| Fix a documentation issue | The label `docs` on an issue | The issue | `fix_docs` | Nobody, while the change stays small and inside `docs`. |
| Refresh the export every night | A schedule | "Refresh the export." | `nightly_export` | Nobody. A validator decides. |
| Fix one page on request | `daggry run` | The text you give | `fix_docs` | Nobody, as for the label `docs`. |

The first three are triggers. Triggers live in the tenant config and never in the repository: a workspace never assigns itself a workflow.

```yaml
# the tenant config (excerpt)
defaults:
  triggers:
    factory_label: { uses: daggry/issue_labeled, label: factory, workflow: project/issue_to_pr }
    docs_label:    { uses: daggry/issue_labeled, label: docs, workflow: project/fix_docs }
    nightly:
      uses: daggry/schedule
      cron: "0 2 * * *"
      objective: Refresh the export.
      workflow: project/nightly_export
      channels: [cli]
```

A trigger applies in every repository that has the workflow it names. A schedule has no issue to read, so it carries a standing objective. On the channel `github-issue`, Daggry opens an issue for each scheduled run, with the objective as its text, and the run reports and asks there. The trigger `nightly` names its own channel instead: its runs use the command line, `cli`, in place of the channels of the tenant, so Daggry opens no issue for them. Read them with `daggry status` and `daggry logs`. A team that wants to see them on GitHub adds `github-issue` to the channels of the trigger. For every key, see [Triggers](/reference/tenant-config#triggers).

The fourth kind of work is one command. You must be able to write to the repository, and a member of a `start` group if the tenant sets one.

```sh
daggry run --workflow project/fix_docs --workspace example/shop-web --objective "Correct the install steps in docs/setup.md."
```

A standing objective is often vague, and a workflow with agents can take it: in `issue_to_pr` the product manager and the software architect turn the objective into a spec and a plan with criteria that code can decide on, as they do for an issue you wrote.

**In the trail:** every run seals its objective before any step starts, with the trigger that started it. You can always see what a run was asked to do, and whether a person or a schedule asked.

## Choose how much you decide

Approving everything by hand takes too much time. Approving nothing lets a bad change reach `main`. Pick a level for each kind of work.

<AutonomyLevels />

A level is what a workflow lists in `approvals`. To be asked less, list fewer person validators and more code. See [Approvals](/reference/approvals).

**Level 1: a person on the plan and the merge.** List a person validator on the step that makes the plan and on the step that merges. These are two steps of `issue_to_pr`.

```yaml
architect:
  uses: daggry/agent
  lead: project/software_architect
  consumes: [daggry/spec]
  produces: [daggry/plan]
  approvals: [project/product_owner]
merge:
  uses: daggry/merge_pull_request
  consumes: [daggry/change, daggry/pull_request, project/review]
  produces: [daggry/merge_commit]
  approvals: [project/maintainer]
```

**Level 2: a person only when a limit does not hold.** A limit is a validator that decides on a number. Its key `else` names the person validator to ask when the limit does not hold.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  migrations: { paths: ["db/migrations/**"] }
validators:
  no_migrations: { uses: daggry/limit, fact: files, in: [project/migrations], max: 0, else: project/dba }
  dba:           { uses: daggry/human, group: database_admins }
```

While the change stays outside the area `migrations`, `no_migrations` holds and asks nobody. When the change touches `migrations`, the database administrators are asked, and their yes answers the limit. The person is asked only when every other entry of the pass has passed: see [A limit](/reference/validators#a-limit). Whether `else` stays in the language is an [open point](/roadmap#open-points). The `merge` step of the workflow [`feature_in_the_open`](/reference/workflow-rules#order) lists it:

```yaml
merge:
  uses: daggry/merge_pull_request
  consumes: [daggry/change, daggry/pull_request]
  produces: [daggry/merge_commit]
  approvals: [project/no_migrations, daggry/human]
```

That step also lists `daggry/human`, so the tenant's default group is asked about every merge, and the database administrators only when they are needed. Leave the second entry out, and a person is asked only when the limit does not hold.

**Level 3: no person.** List only code. This is the first step of `fix_docs`.

```yaml
write:
  uses: daggry/agent
  lead: project/technical_writer
  consumes: [daggry/work_item]
  produces: [daggry/change]
  approvals: [project/docs_ok]
  attempts: 3
```

`project/docs_ok` is a named list of validators, defined in the project config.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  docs: { paths: ["docs/**"] }
commands:
  scan_links: { run: [sh, scripts/links.sh] }
validators:
  links:            { uses: daggry/command, runs: project/scan_links, report: document }
  docs_only:        { uses: daggry/limit, fact: files, not_in: [project/docs], max: 0 }
  small_change:     { uses: daggry/limit, fact: lines, max: 200 }
  nothing_restored: { uses: daggry/limit, fact: restored, max: 0 }
  docs_ok:          [project/links, project/docs_only, project/small_change, project/nothing_restored]
```

The links must resolve. The change must stay inside the area `docs` and within 200 lines, and Daggry must have put back no protected or frozen path. None of the limits has an `else`, so no person is asked. A change that misses one does not pass, and the technical writer gets the facts and makes the change smaller. The two steps that deliver list no `approvals`, so the fix is merged with no person.

**In the trail:** each limit seals a verdict with one finding, such as `lines is 38, max is 200`. You can always see why a change merged without a person. See [A limit](/reference/validators#a-limit).

::: details The whole workflow for the documentation fix
This is `fix_docs`, the file `.daggry/workflows/fix_docs.yaml` of the example project. The steps run in this order: `write`, `open`, `publish`.

```yaml
format: daggry/workflow@1
workflow:
  name: "fix documentation"
  purpose: "Correct a reported documentation issue."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
  steps:
    write:
      uses: daggry/agent
      lead: project/technical_writer
      consumes: [daggry/work_item]
      produces: [daggry/change]
      approvals: [project/docs_ok]
      attempts: 3
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
    publish:
      uses: daggry/merge_pull_request
      consumes: [daggry/change, daggry/pull_request]
      produces: [daggry/merge_commit]
```
:::

**The tenant can require approval.** A workflow can ask for less of you. It cannot overrule your organisation. The tenant config can require a person at fixed points of every workflow, whatever the workflow lists.

```yaml
# the tenant config (excerpt)
default_group: maintainers
defaults:
  require_approval: [plan, merge]
```

With `plan`, a person approves every plan. `fix_docs` makes no plan, so it still runs with no person. With `merge`, a person approves before every merge, and a run can still open its pull request with no person. With `effect`, a person approves before every effect, the pull request included. See [Forced approvals](/reference/approvals#forced-approvals).

## Keep runs from piling up, and stop one

Work that starts by itself can start too much. Bound it in the trigger, and stop any run with one command.

```yaml
# the tenant config (excerpt)
defaults:
  triggers:
    nightly:
      uses: daggry/schedule
      cron: "0 2 * * *"
      objective: Refresh the export.
      workflow: project/nightly_export
      channels: [cli]
      concurrency: 2
      max_prs: 1
```

- **Runs on one repository queue.** They start one at a time. Urgent runs go first, then runs that resume from a wait, in the order they resumed, then runs in the order they were accepted. A run that waits for the repository, a slot or a free place for its pod reads `queued`. A run that waits for a person, for required checks or for an engine holds neither the repository nor a slot, and is queued again when it can continue.
- **`concurrency` bounds a trigger.** It is the most runs of that trigger that are `running` at one time, across the repositories where it applies. The default is 1, so 14 repositories on one schedule run one after another. Raise it when they can run together.
- **`max_prs` bounds the open pull requests.** It counts the trigger's runs in one repository that are not final or whose pull request is still open on GitHub. A draft of a failed run counts until a person closes it. At the limit, Daggry starts no run and seals `start-skipped` with the reason `max-prs`. It posts one line on the issue for a label, or on the open pull request for a schedule when there is one. It is a cap, not a rate. For a weekly cap, use a weekly cron.
- **A schedule never overlaps itself.** When the previous run of the same trigger in the repository is still open, Daggry starts no second run and seals `start-skipped` with the reason `previous-run-open`. A missed tick is not made up.
- **Pause a trigger.** Set `enabled: false` on it, apply the config, and it starts nothing. A trigger that cannot start, for example because its workflow does not load, seals `start-refused` and posts one line where a thread exists.
- **Stop a run from any channel.** `daggry stop <run-id>` ends it as `stopped` and seals why, in any state that is not final. `daggry stop --trigger <name>` stops every open run of that trigger, queued ones included. See [`daggry stop`](/reference/cli#daggry-stop).
- **Bound the time of a run.** `limits.run_timeout` aborts a run that lasts longer, and it ends `failed`. Waits count, so set it above `limits.wait`.

For the rules, see [Queue](/reference/workflow-rules#queue).

## Know what code does not decide

Fewer approvals shift the weight to code.

- **An unattended run never waits.** When a step that lists no person has used its tries, the run fails at once. `write` gets 3 tries, and after the third non-pass the run of `fix_docs` ends `failed`.
- **A limit reads the size and the place of a change, or a number that a command reported.** It reads nothing about what the change says.
- **A pass means your validators passed.** It does not mean the change is right. A level is only as good as the validators behind it.

Start with a person on the plan and the merge, read a few trails, and remove a person validator from the list when the other validators have earned it.

When something is urgent, mark the trigger `urgent: true` or start the run with `daggry run --urgent`. The run goes first among the runs that wait and it never takes the repository from a run that is working: stop that run first. The trigger key is the admin's act. For a complete urgent workflow, see [Hotfix](/guide/how-to/workflow-patterns#hotfix).

Next, [verify a run](/guide/how-to/verify-a-run) that no person watched.
