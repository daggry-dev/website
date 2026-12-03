# Set up a tenant

No run starts until Daggry knows who your people are and which repositories they work on.
The tenant config is one file that says so. To put a team on your issues you write five things in it: people and groups, a default group, a credential for the engine, a project entry and one trigger.
Read this page if you are the tenant admin: the person who runs Daggry for a team. Project developers do not need it.

The control plane holds the file outside every runner, so no agent can change it. Each run pins what it used from the file in its first record, so the evidence trail shows who could start the run and who could approve.

The files on this page are illustrative. `<engine>` stands for the name of a coding-agent engine your installation provides, and `<digest>` for the digest of a catalog.

## Start with five things

This is a complete tenant config. A member of a `start` group who labels an issue `factory` on this repository starts a run of the workflow `issue_to_pr`.

```yaml
format: daggry/tenant@1
people:
  anna: { github: 4411, cli: anna }
  ben:  { github: 5207 }
groups:
  product_owners: [anna]
  maintainers:    [anna, ben]
approval:
  default_group: maintainers
catalogs:
  own: { source: example/factory-catalog, digest: "<digest>", runners: [offline] }
agents:
  engines:
    <engine>:
      credential:
        ref: model-credential
projects:
  example/shop-web:
    start: [maintainers, product_owners]
    workflows:
      allowed: [issue_to_pr]
    groups:
      allowed: [product_owners, maintainers]
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: issue_to_pr }
```

1. **Name the people and put them in groups.** `people` gives each person a name and their identity on each channel, such as a numeric GitHub id. `groups` lists who can act as what. A workflow asks a group, never a person, and any one member can say yes.
2. **Pick the default group.** `approval.default_group` is the group Daggry asks when a workflow asks for a person without a name of its own.
3. **Give the engine a credential.** `credential.ref` names a stored secret. The file never holds the secret.
4. **Add the project.** The key is the workspace: for software, a repository. `start` lists the groups whose members can start a run on it. `workflows.allowed` lists the workflows it can run, and `groups.allowed` the groups its approvers can be bound to.
5. **Add one trigger.** It connects a label on the repository to a workflow.

The repository must also have Daggry's GitHub App installed on it. The cluster admin does that once: see [Connect GitHub](/guide/how-to/deploy#install-daggry).

How a tenant config is loaded into the control plane is not defined yet. See [Open points](/roadmap#open-points).

The `catalogs` line allows the catalog that `issue_to_pr` takes a shared check from. Leave it out until your projects share something. See [Share a team and its checks across projects](/guide/how-to/use-a-catalog).

<FileTree kind="tenant" />

The tree shows where each file of the example lives: the tenant config in the control plane, the catalog in its own repository and the project config in the project.

The tenant config does not hold the workflow or the team. The workflow `issue_to_pr` is a file in the repository, and so are its specialists and its validators. See [Set up a project](/guide/how-to/set-up-a-project). To see what the trigger starts, read [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr).

## Require a person and set limits

Add these two sections when you want the same rule on every workflow, whatever its author wrote.

```yaml
# the tenant config (excerpt)
approval:
  require: [plan]
  default_group: maintainers
limits:
  attempts: { default: 3, max: 8 }
  stuck_grants: 3
  remind: 172800
  wait: 1209600
```

- **Require a person.** `require: [plan]` puts a person on every plan. Where a step makes a plan and lists no approver for it, Daggry adds `human@3` to the step, and `daggry check` prints it. No workflow and no project can remove a forced approval. To require a person before every effect too, add `effect`. See [Forced approvals](/reference/approvals#forced-approvals).
- **Set limits.** Everything that repeats has a number. `attempts` sets how many tries an agent step gets and the most a workflow can ask for. `remind` and `wait` set, in seconds, when a waiting run reminds people and when it stops. See [limits](/reference/tenant-config#limits).

Leave `limits` out, and Daggry uses its defaults: 3 tries for a step, a reminder after 172800 seconds (2 days) and a stop after 1209600 seconds (14 days).

## Open more to a project

A project can use only what its entry allows. Widen the entry when the project needs another workflow, another group or another trigger.

```yaml
# the tenant config (excerpt)
projects:
  example/shop-web:
    start: [maintainers, product_owners]
    workflows:
      allowed: [issue_to_pr, fix_docs, nightly_export]
    areas: [app, tests, docs, exports, migrations]
    groups:
      allowed: [product_owners, maintainers, database_admins]
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: issue_to_pr }
      docs_label:    { on: issue-labeled, label: docs, workflow: fix_docs }
```

The table explains the keys of a project entry.

| Key | Meaning |
|---|---|
| `start` | The groups whose members can start a run, by a trigger or from the command line. |
| `workflows.allowed` | The workflows the workspace can run. A workspace never assigns itself a workflow: a trigger does, or the person who starts the run. |
| `areas` | The areas of the project that a run on this workspace can write. Leave it out, and the tenant does not narrow them. |
| `groups.allowed` | The groups the project's approvers can be bound to. Leave it out, and the tenant does not narrow them. |
| `triggers` | What starts a run: an event, and the workflow it starts. |

The entry names a third group, `database_admins`, which this tenant defines in `groups` beside the two of the first example. For every key, see [projects](/reference/tenant-config#projects).

## Add rules when you need them

Every other section is optional. Add one when you have a reason. The table lists the common ones.

| You want to | Add | See |
|---|---|---|
| Start work from another label or from a schedule | More `triggers` | [Triggers](/reference/tenant-config#triggers) |
| Share a team and its checks across projects | `catalogs` | [Share a team and its checks across projects](/guide/how-to/use-a-catalog) |
| Stop counting a project's own validators as evidence | `trust_project: false` in the project entry | [projects](/reference/tenant-config#projects) |
| Choose where the conversation of a run can happen | `conversation` | [conversation](/reference/tenant-config#conversation) |
| Deliver a result Daggry does not ship, such as a release tag | `extensions.effects` | [extensions](/reference/tenant-config#extensions) |

A catalog, a project and a workflow can only narrow what the tenant config allows. Only a person widens a rule, and the act is sealed. An agent can change none of these files.

Related:

- [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr)
- [Send the team on a mission](/guide/how-to/autonomy)
- [Tenant config reference](/reference/tenant-config)
