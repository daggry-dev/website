# Ask a person to approve

Some decisions are not for code: whether a plan is the right plan, or whether a change can be merged today.
This page shows how to make a step wait for a person's yes: you bind a name to a group of people and list that name on the step.
Read it when you write a workflow and want a person to decide. It builds on [Write a workflow](/guide/how-to/write-a-workflow).

A yes is sealed as an approval, bound to the digest of the exact version the person saw. The evidence trail therefore shows who said yes to what. The files on this page are from the example project `example/shop-web`, and they are illustrative.

## Add an approver

A workflow never names a person. It lists an approver: a name that your project config binds to a group, and the tenant config says who is in the group. This example asks a maintainer before the merge.

1. Find the group in the tenant config. Your tenant admin keeps the people and the groups there, and says which groups your workspace can use.

   ```yaml
   # the tenant config (excerpt)
   people:
     anna: { github: 4411, cli: anna }
     ben:  { github: 5207 }
   groups:
     product_owners: [anna]
     maintainers:    [anna, ben]
   ```

   If the group you need is missing, see [Set up a tenant](/guide/how-to/set-up-a-tenant).

2. Bind a name to the group, in `approvers` of the project config.

   ```yaml
   # .daggry/project.yaml (excerpt)
   approvers:
     maintainer:    { group: maintainers }
   ```

   You choose the name. No specialist, area or kind of the project can have the same one.

3. List the name last in the `approvals` of the step. This is the step `merge` of the workflow `issue_to_pr`.

   ```yaml
   merge:
     uses: "merge_pull_request@1"
     consumes: ["change@1", "pull_request@1", "review"]
     produces: ["merge_commit@1"]
     approvals: ["maintainer"]
   ```

   `approvals` lists everything that must pass: code first, people last. Code seals a verdict; only a person seals an approval. The entries run in order, so a person who is listed last is asked only after everything before them has passed.

4. Check the file. The command prints each entry of `approvals` with what it judges.

   ```sh
   daggry check .daggry/workflows/issue_to_pr.yaml
   ```

5. Commit both files. A run reads them from the version of the repository it starts from.

When a run reaches `merge`, it waits, and `daggry status` shows `waiting_for: approval`.

## What the person sees, and what a reply does

Daggry asks the group in the thread of the run: on the issue or the pull request, or on the command line. It posts what is to be approved and waits. Any one member of the group can answer. The table lists what a reply does.

| A member of the group | What happens |
|---|---|
| Says yes: a thumbs-up, an approving review on the pull request, a clear yes in words or `daggry approve <run-id>` | Daggry seals an approval, bound to the digest of the version. The step goes on. |
| Says anything else | Daggry seals the reply as input. The work goes back to the step that made it, and the agent seals a new version or answers in the thread. A new version needs a new yes. |
| Says yes to an older version | Nothing is applied. Daggry replies with the current version. |

A comment from someone outside the group is sealed as input when they can write to the repository. It is read, and it never approves. For every rule, see [Comments and approvals](/reference/conversation).

## Fit the approver to the step

An approver that binds a group is enough for most steps. Four more settings cover the rest. For each key, see [Approvers](/reference/approvals#approvers).

**Give the person less time, or the agent fewer replies.** Your tenant sets how long a run waits for a person and how often an agent can reply without a new version. An approver can lower both, and never raise them.

```yaml
# .daggry/project.yaml (excerpt)
approvers:
  product_owner: { group: product_owners, wait: 604800, turns: 5 }
```

`wait` is in seconds: here the run stops after 7 days with no answer. `turns` is the most replies an agent can give with no new version while this approver is asked.

**Approve two kinds from one step.** A step can produce several kinds, such as a spec and a plan. The key `judges` says which of them the approver decides on.

```yaml
# .daggry/project.yaml (excerpt)
approvers:
  design_owner:  { group: product_owners, judges: [spec@1, plan@1] }
```

`judges: [spec@1, plan@1]`: this approver decides on the spec and on the plan, and is asked once for each. On a step that produces one kind you can leave `judges` out. On a step that produces several, an approver with no `judges` is refused.

**Ask a person only when a limit is passed.** A threshold is a limit that code decides on, and its key `else` names the approver to ask when the limit does not hold.

```yaml
# .daggry/project.yaml (excerpt)
thresholds:
  no_migrations: { outside: [migrations], else: dba }
approvers:
  dba:           { group: database_admins }
```

List the threshold in `approvals`, as the `merge` step of the workflow [`feature_in_the_open`](/reference/workflow-rules#order) does with `approvals: ["no_migrations", "human@3"]`. The database administrators are asked only when the change touches the area `migrations`. See [Thresholds](/reference/approvals#thresholds).

**Use `human@3` when you have no name of your own.** `human@3` is the approver that ships with Daggry. It asks the group that your tenant names as its default, and it needs no entry in your project config. In the `merge` step of `feature_in_the_open`, it asks that group about every merge.

Your tenant can also require a person at fixed points of every workflow. Where your step lists none, Daggry adds `human@3` for you, and `daggry check` prints it. See [Forced approvals](/reference/approvals#forced-approvals).

## Hand in a spec yourself

Sometimes the person does not approve the first piece of work: they write it. List its kind in `inputs`, and the run starts with it. This workflow, `build_from_spec`, builds a feature from a spec that a person hands in.

```yaml
format: "daggry/workflow@1"
workflow:
  name: "build from a written spec"
  purpose: "Build a feature from a spec that a person hands in."
  inputs:  ["work_item@1", "spec@1"]
  outputs: ["pull_request@1"]
  steps:
    architect:
      uses: "agent@1"
      lead: "software_architect"
      consumes: ["spec@1"]
      produces: ["plan@1"]
      approvals: ["product_owner"]
    build:
      uses: "agent@1"
      lead: "developer"
      consumes: ["plan@1"]
      produces: ["change@1"]
      approvals: ["project", "coverage@1"]
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
```

Daggry seals `work_item@1`, the objective, for every run. Any other kind in `inputs` is a run input. The run waits for it, and `daggry status` shows `waiting_for: input`. A member of a group the run pinned hands the spec in, through the thread. No command to hand in a run input is defined yet: see [Open points](/roadmap#open-points). Daggry seals it as a `spec`, and the record names that person as its author.

No step asks anyone to approve this spec: the person who handed it in wrote it. `architect` reads it and writes the plan, and the product owner approves the plan as in any other workflow. See [File shape](/reference/workflow-schema#file-shape).

Related:

- [Approvals](/reference/approvals)
- [Comments and approvals](/reference/conversation)
- [Send the team on a mission](/guide/how-to/autonomy)
- [When work does not pass](/guide/how-to/rework-and-attempts)
