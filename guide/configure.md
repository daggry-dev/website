# Configure Daggry

A setting in the wrong place is hard to find and easy to get wrong.
Five places hold everything a run uses, and this page tells you which place a setting goes in.
Read it before you set up a project. Tenant settings matter only to the tenant admin.

The examples on this page are illustrative.

## Five places, five questions

Each place answers one question and has one owner. Ask the question, and you know where a setting belongs and whom to ask for a change. The table lists the five places.

| Place | The question it answers | Who owns it |
|---|---|---|
| Workflow file | What happens in this piece of work, and what depends on what? | The workflow's author |
| Project config | What is true of this repository, and what do its names mean? | The project owner |
| Catalog | What do several projects share and pin by version? | A publisher: your organisation or a third party |
| What Daggry ships | What has behaviour that needs code? | A release of Daggry |
| Tenant config | Who are the people, what starts a run, what is allowed and what are the limits? | The tenant admin |

<WhereThingsLive />

The diagram shows the five places side by side, with what each holds. You write up to four kinds of file. The fifth place ships with Daggry.

**The workflow file** says how one piece of work is wired: the steps, who does each, what it needs, what it makes and what must pass on the result. It holds no path, no command line, no person and no text for an agent. It lives in the repository, as `.daggry/workflows/<name>.yaml`, or in a catalog.

```yaml
dev:
  uses: "agent@1"
  lead: "developer"
  consumes: ["plan@1", "change@1"]
  produces: ["change@1"]
  approvals: ["devgate@3", "coverage@1"]
  attempts: 5
```

**The project config** says what the names mean in one repository: its areas, commands, validators, checks and approvers, and its specialists as folders beside the file. It never says which workflow runs or who is in a group. It lives in the repository, as `.daggry/project.yaml`.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  tests:      { paths: ["tests/**"], role: tests }
approvers:
  maintainer:    { group: maintainers }
```

**A catalog** holds what several projects share, each entry with a version: workflows, specialists, commands, validators, checks. It holds no people and no paths of your project. It is a repository of its own.

```yaml
# catalog.yaml (excerpt)
checks:
  devgate@3: [project, licence_terms@1, no_regression@1]
```

**What Daggry ships** is everything that needs code: the agent step and the command step, the effects that open and merge a pull request, the record kinds, judges such as `coverage@1` and the approver `human@3`. It changes with a release, and it holds nothing of yours.

**The tenant config** holds what your organisation decides: the people and their groups, what starts a run, which workflows and catalogs a repository can use, where a person must always approve, the limits and the secrets. It never holds a path of a project. It lives in the control plane, outside every run.

```yaml
# the tenant config (excerpt)
projects:
  example/shop-web:
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: issue_to_pr }
```

For everything each place holds and never holds, see [The five places](/reference/names#the-five-places).

## Three rules

Three rules tie the five places together. They tell you what a name means, who can change a limit and what counts as a pass.

- **The shape of a name says where it is defined.** A name with a version, such as `"devgate@3"`, is published: Daggry ships it, or a catalog your tenant allows does. A bare name, such as `"developer"`, is defined in your project. Nothing is searched in an order, and no definition hides another. See [References](/reference/names).
- **A lower place can only narrow.** The order is what Daggry ships, the tenant config, a catalog, the project config, the workflow file. A project can lower a limit the tenant sets and cannot raise it. Only a person widens a rule, and the act is sealed. An agent can change none of the five places.
- **Agents work, code decides, people approve.** An agent hands in work. Validators and judges decide whether it passes. Only a person seals an approval. Nothing an agent writes is evidence. See [Approvals](/reference/approvals).

## What a run pins

A setting that changes during a run would make the trail hard to read. So the first record of every run is a run lock. It pins the workflow and the order of its steps, every name the workflow uses with the digest of its definition, each check with its members, the groups with their members, the boundary rules and the runner image.

A specialist is pinned by the digest of its whole folder, so a changed instruction shows in the trail. The evidence trail therefore shows which rules a run ran under. A later change to a file applies to new runs only.

## The five tasks

Configuring Daggry comes down to five tasks. Each has its own page.

1. [Set up a tenant](/guide/how-to/set-up-a-tenant): name your people and groups, say what starts a run and where a person must approve.
2. [Set up a project](/guide/how-to/set-up-a-project): tell Daggry how to measure your project, who is on its team and what to protect in it.
3. [Write a workflow](/guide/how-to/write-a-workflow): turn a piece of work into a file an agent must follow.
4. [Add a validator](/guide/how-to/add-a-validator): make Daggry enforce a rule of your own.
5. [Share a team and its checks across projects](/guide/how-to/use-a-catalog): publish what several projects use.

For every key of each file, see the [Reference](/reference/).

Next: [How it works](/guide/how-it-works)
