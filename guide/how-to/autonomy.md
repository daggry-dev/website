# Send the team on a mission

A team that can only do one thing is a script. You want your agents to build what an issue asks today, fix a page of documentation tomorrow and refresh an export every night.
With Daggry a mission is three things: a trigger that says when work starts, an objective that says what is wanted, and a workflow that says how much a person decides.
Read this page when one workflow runs on your issues and you want to start other work, or to be asked less often.

The files on this page are from the example project `example/shop-web`, and they are illustrative.

<Missions />

The diagram shows four missions on one project. Each has its own trigger, objective and workflow, and every run ends in the same kind of evidence trail.

## A trigger, an objective and a workflow

A workflow holds no task of its own, so one workflow can serve many missions. The trigger brings the objective and names the workflow. The table shows four missions.

| Mission | What starts it | The objective | The workflow | Who decides |
|---|---|---|---|---|
| Build what an issue asks | The label `factory` on an issue | The issue | `issue_to_pr` | A product owner approves the spec and the plan. A maintainer approves the change before the merge. |
| Fix a documentation issue | The label `docs` on an issue | The issue | `fix_docs` | Nobody, while the change stays small and inside `docs`. |
| Refresh the export every night | A schedule | "Refresh the export." | `nightly_export` | Nobody. A validator decides. |
| Fix one page on request | `daggry run` | The text you give | `fix_docs` | Nobody, as for the label `docs`. |

The first three are triggers. Triggers live in the tenant config and never in the repository: a workspace never assigns itself a workflow.

```yaml
# the tenant config (excerpt)
projects:
  example/shop-web:
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: issue_to_pr }
      docs_label:    { on: issue-labeled, label: docs, workflow: fix_docs }
      nightly:
        on: schedule
        cron: "0 2 * * *"
        objective: Refresh the export.
        workflow: nightly_export
        conversation: { via: [cli] }
```

A trigger names a workflow that the tenant allows for the workspace. A schedule has no issue to read, so it carries a standing objective. On the channel `github-issue`, Daggry opens an issue for each scheduled run, with the objective as its text, and the run reports and asks there. The trigger `nightly` names its own channel instead: its runs use the command line, `cli`, in place of the project's channels. For every key, see [Triggers](/reference/tenant-config#triggers).

The fourth mission is one command. You must be in a group that can start runs on the workspace.

```sh
daggry run --workflow fix_docs --workspace example/shop-web --objective "Correct the install steps in docs/setup.md."
```

A standing objective is often vague, and a workflow with agents can take it: in `issue_to_pr` the product manager and the software architect turn the objective into a spec and a plan with criteria that code can decide on, as they do for an issue you wrote.

**In the trail:** every run seals its objective before any step starts, with the trigger that started it. You can always see what a run was asked to do, and whether a person or a schedule asked.

## Choose how much you decide

Approving everything by hand does not scale, and approving nothing is how a bad change reaches `main`. Pick a level for each mission.

<AutonomyLevels />

The diagram shows three levels: a person approves the plan and the merge, a person is asked only when a threshold is missed, or no person is asked.

A level is what a workflow lists in `approvals`. `approvals` lists everything that must pass: code first, people last. Code seals a verdict; only a person seals an approval. To be asked less, list fewer approvers and more code.

**Level 1: a person on the plan and the merge.** List an approver on the step that makes the plan and on the step that merges. These are two steps of `issue_to_pr`.

```yaml
architect:
  uses: "agent@1"
  lead: "software_architect"
  consumes: ["spec@1"]
  produces: ["plan@1"]
  approvals: ["product_owner"]
merge:
  uses: "merge_pull_request@1"
  consumes: ["change@1", "pull_request@1", "review"]
  produces: ["merge_commit@1"]
  approvals: ["maintainer"]
```

**Level 2: a person only when a threshold is missed.** A threshold is a named limit on a change that code decides on. Its key `else` names the approver to ask when the limit does not hold.

```yaml
# .daggry/project.yaml (excerpt)
thresholds:
  no_migrations: { outside: [migrations], else: dba }
```

While the change stays outside the area `migrations`, `no_migrations` holds and asks nobody. When the change touches `migrations`, the database administrators are asked, and their answer decides. The `merge` step of the workflow [`feature_in_the_open`](/reference/workflow-rules#order) lists it:

```yaml
merge:
  uses: "merge_pull_request@1"
  consumes: ["change@1", "pull_request@1"]
  produces: ["merge_commit@1"]
  approvals: ["no_migrations", "human@3"]
```

That step also lists `human@3`, so the tenant's default group is asked about every merge, and the database administrators only when they are needed. Leave the second entry out, and a person is asked only when the threshold is missed.

**Level 3: no person.** List only code. This is the first step of `fix_docs`.

```yaml
write:
  uses: "agent@1"
  lead: "technical_writer"
  consumes: ["work_item@1"]
  produces: ["change@1"]
  approvals: ["docs_ok", "small_docs"]
  attempts: 3
```

`docs_ok` is a check: its validators must pass. `small_docs` is a threshold with no `else`: it holds when the change stays inside the area `docs` and within 200 lines, and Daggry had to put back no protected or frozen path. A change that misses it does not pass, and the technical writer gets the facts and makes the change smaller. The two steps that deliver list no `approvals`, so the fix is merged with no person.

**In the trail:** each time a threshold decides, Daggry seals an observation with the event `threshold-held` or `threshold-missed` and the facts it read. You can always see why a change merged without a person. See [Thresholds](/reference/approvals#thresholds).

::: details The whole workflow for the documentation mission
This is `fix_docs`, the file `.daggry/workflows/fix_docs.yaml` of the example project. The steps run in this order: `write`, `open`, `publish`.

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
:::

## The tenant has the last word

A workflow can ask for less of you. It cannot overrule your organisation. The tenant config can require a person at fixed points of every workflow, whatever the workflow lists.

```yaml
# the tenant config (excerpt)
approval:
  require: [plan]
  default_group: maintainers
```

With `plan`, a person approves every plan. `fix_docs` makes no plan, so it still runs with no person. With `effect` in the list too, a person approves before every effect: Daggry adds `human@3` to `open` and to `publish` of `fix_docs`, and `daggry check` prints it. No workflow, project or threshold can remove a forced approval. See [Forced approvals](/reference/approvals#forced-approvals).

## Know the limits

Fewer approvals shift the weight to code, so know what code does and does not decide.

- **An unattended run never waits.** When a step that lists no person has used its tries, the run fails at once. `write` gets 3 tries, and after the third non-pass the run of `fix_docs` ends `failed`.
- **A threshold reads the size and the place of a change.** It reads nothing about what the change says.
- **A pass means your validators passed.** It does not mean the change is right. A level is only as good as the validators behind it.

Start with a person on the plan and the merge, read a few trails, and remove an approver when the validators have earned it.

Related:

- [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr)
- [Ask a person to approve](/guide/how-to/add-an-approver)
- [Approvals](/reference/approvals)
- [Why you can trust a run](/guide/concepts/trust)
