# Configure Daggry

A setting in the wrong place is hard to find and easy to get wrong.
Five places hold everything a run uses. Pick the place for each setting before you set up a project.

The examples on this page are illustrative.

## Five places, five questions

Each place answers one question and has one owner. Ask the question, and you know where a setting belongs and whom to ask for a change.

| Place | The question it answers | Who owns it |
|---|---|---|
| Workflow file | What happens in this piece of work, and what depends on what? | The workflow's author |
| Project config | What is true of this repository, and what do its names mean? | The project owner |
| Catalog | What do several projects share and pin? | A publisher: your organisation or a third party |
| What Daggry ships | What has behaviour that needs code? | A release of Daggry |
| Tenant config | Who can approve, what starts a run, where must a person approve and what are the limits? | The tenant admin |

<WhereThingsLive />

You write up to four kinds of file. The fifth place ships with Daggry.

**The workflow file** says how one piece of work is wired: the steps, who does each, what it needs, what it makes and what must pass on the result. It holds no path, no command line, no person and no text for an agent. It lives in the repository, as `.daggry/workflows/<name>.yaml`, or in a catalog.

```yaml
dev:
  uses: daggry/agent
  lead: project/developer
  consumes: [daggry/plan, daggry/change]
  produces: [daggry/change]
  approvals: [org/devgate, daggry/coverage]
  attempts: 5
```

**The project config** says what the names mean in one repository: its areas, commands and validators, and its specialists as folders beside the file. It never says which workflow runs or who is in a group. It lives in the repository, as `.daggry/project.yaml`.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  tests:      { paths: ["tests/**"] }
validators:
  maintainer: { uses: daggry/human, group: maintainers }
```

**A catalog** holds what several projects share: workflows, specialists, commands, validators and kinds. It holds no groups and no paths of your project. It is a repository of its own.

```yaml
# catalog.yaml (excerpt)
validators:
  devgate: [project/core, catalog/licence_terms, daggry/no_regression]
```

**What Daggry ships** is everything that needs code: the agent step and the command step, the effects that open and merge a pull request, the record kinds, and validators such as `daggry/coverage`, `daggry/rubric`, `daggry/limit` and `daggry/human`. It changes with a release, and it holds nothing of yours.

**The tenant config** holds what your organisation decides: the groups that can approve, what starts a run, which workflows a repository can run, where a person must always approve, the limits, and the names of the variables that hold your engine and registry credentials. It holds no secret value. A secret is an environment variable of the control plane. It never holds a path of a project. It lives in the control plane, outside every run.

```yaml
# the tenant config (excerpt)
defaults:
  triggers:
    factory_label: { uses: daggry/issue_labeled, label: factory, workflow: project/issue_to_pr }
```

For everything each place holds and never holds, see [The five places](/reference/names#the-five-places).

## Three rules

- **The origin says where a name is defined.** `daggry/agent` ships with Daggry, `project/developer` is defined in your project, and `org/devgate` comes from a catalog that is pinned for your project. See [References](/reference/names).
- **A lower place can lower a limit, never raise it.** A project names its own image, services and catalogs, with no leave from the tenant. Only a person widens a rule. See [The five places](/reference/names#the-five-places).
- **Agents work, validators decide, only a person approves.** Nothing an agent writes is evidence. See [Validators](/reference/validators#one-concept).

## What a run pins

A setting that changes during a run would make the trail hard to read. So Daggry seals a run lock when the first job of a run starts. It follows the work item, the first record, and it pins the workflow and the order of its steps. It also pins every reference the workflow uses, with the digest of its definition, each named list of validators with its members, the groups with their members, who may start the run (`start`), the baseline (the head of the default branch when the first job starts), the limits, the boundary rules and the runner image. It pins the tenant side as one digest, `view_digest`: the whole resolved view of the tenant config for the repository, without the triggers and `exclude`.

A specialist is pinned by the digest of its whole folder, so a changed instruction shows in the trail. The evidence trail therefore shows which rules a run ran under. A later change to a file applies to new runs only, and a `daggry tenant apply` during a run changes nothing for that run.

## The five tasks

Do these five tasks, each on its own page.

1. [Set up a tenant](/guide/how-to/set-up-a-tenant): name the groups that can approve, say what starts a run and where a person must approve.
2. [Set up a project](/guide/how-to/set-up-a-project): tell Daggry how to measure your project, who is on its team and what to protect in it.
3. [Write a workflow](/guide/how-to/write-a-workflow): turn a piece of work into a file an agent must follow.
4. [Add a validator](/guide/how-to/add-a-validator): make Daggry enforce a rule of your own.
5. [Share a team and its validators across projects](/guide/how-to/use-a-catalog): publish what several projects use.

For every key of each file, see the [Reference](/reference/).

Next, learn [how it works](/guide/how-it-works).
