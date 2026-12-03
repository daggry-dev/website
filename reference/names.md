# References

*Reference*

A workflow and a config refer to things by name: a specialist, a command, a kind, a validator, an area. This page says where each name is defined and how Daggry finds it. Read it when a run is refused because a name does not resolve, or when you decide where a new definition belongs.

A reference never points at an agent's words. Every name resolves to a definition that is pinned by digest when the run starts, so everything a run depends on is in the evidence trail.

<NameShapes />

The diagram shows the two shapes of a name side by side: a name with `@N` is published by Daggry or by a catalog, a bare name is defined in the project, and both are pinned in the run lock by digest.

## The shape rule

The shape of a name says where it is defined. Nothing is searched in an order, and no definition hides another.

| Shape | Example | Defined in |
|---|---|---|
| A published name, `name@N` | `"agent@1"`, `"devgate@3"` | What Daggry ships, a catalog your tenant allows, or an effect your tenant registered. |
| A bare name, with no `@` | `"developer"`, `"maintainer"` | This project: a key of `.daggry/project.yaml`, or a folder or file beside it for a specialist or a workflow. |

To use your own `developer`, write `"developer"`. To use the published one, write `"developer@1"`. The two never collide, so a project cannot replace a published definition by reusing its name.

A name is a lowercase letter followed by lowercase letters, digits and `_`. Daggry resolves every name when the run starts. A name that matches nothing refuses the run (`unresolved-reference`).

## Slots

The place where a name is written fixes what sort of thing it must be. A name of another sort is refused (`wrong-sort`). The table lists every slot, and where a bare name and a published name of that sort are defined.

| Slot | Sort | A bare name is defined in | A published name is defined in |
|---|---|---|---|
| `uses` of a step | Performer or effect | Never bare. | What Daggry ships: `agent@1`, `command@1`, `open_pull_request@1`, `merge_pull_request@1`. An effect can also be one your tenant registered. |
| `lead` of a step | Specialist | The folder `.daggry/specialists/<name>/`. | `specialists` of a catalog. |
| `runs` of a step | Command | `commands` of the project config. | `commands` of a catalog. |
| `inputs`, `outputs`, `consumes`, `produces` | Kind | `kinds` of the project config. | What Daggry ships, such as `plan@1`; `kinds` of a catalog; the fact kind of an effect. |
| `approvals` of a step | Validator, judge, check, threshold or approver | `validators`, `judges`, `checks`, `thresholds` and `approvers` of the project config. | What Daggry ships, such as `coverage@1` and `human@3`; `validators`, `judges`, `checks` and `thresholds` of a catalog. |
| `freeze` of a step; `writes`, `within` and `outside` in a definition | Area | `areas` of the project config. | Never published. |
| `workflow` of a trigger; `daggry run --workflow` | Workflow | The file `.daggry/workflows/<name>.yaml`. | `workflows` of a catalog. |

Three notes complete the table.

- **`project` is reserved.** In `approvals`, the bare name `project` stands for the validators that `verification` of the project config names. See [Verification](/reference/project-config#verification).
- **A step name is not a reference.** It is defined by the workflow itself, and it cannot be the name of a kind.
- **Some values name a tenant thing.** `group` of an approver, `engine` of a specialist and `needs.runner` resolve in the tenant config and nowhere else.

A performer is what does the work of a step: `agent@1` or `command@1`. See [Performers](/reference/platform#performers).

## The five places

Everything a run uses is defined in one of five places, and each place answers one question. Use the table to decide where a new definition belongs.

| Place | Answers | Owner | Holds | Never holds |
|---|---|---|---|---|
| Workflow file (`.daggry/workflows/<name>.yaml`, or a catalog entry) | What happens in this piece of work, and what depends on what? | The workflow's author | `format`; `workflow.name`, `purpose`, `inputs`, `outputs`, `steps`; for each step `uses`, `lead` or `runs`, `consumes`, `produces`, `approvals`, `freeze`, `attempts` | A path, a command line, a person, a channel, text for an agent, a number other than `attempts` |
| Project config (`.daggry/project.yaml`, `.daggry/specialists/`, `.daggry/workflows/`) | What is true of this repository, and what do its bare names mean? | The project owner | `project`, `areas`, `commands`, `validators`, `verification`, `judges`, `checks`, `kinds`, `thresholds`, `approvers`, `conversation`, `protect`; specialist folders | Which workflow runs, groups and their members, triggers, forced approvals, credentials |
| Catalog (a workspace at a pinned digest) | What do several projects share and pin by version? | A publisher: the organisation or a third party | `workflows`, `specialists`, `commands`, `validators`, `judges`, `checks`, `kinds`, `thresholds`, each key `name@N` | People, groups, triggers, credentials, areas, effects |
| Platform (ships with Daggry) | What has behaviour that needs code? | A release | `agent@1`, `command@1`; `open_pull_request@1`, `merge_pull_request@1`; the record kinds; `coverage@1`, `no_regression@1`, `fails_on_baseline@1`; the default judge; `human@3`; the output readers; the threshold keys; the reserved name `project`; the loader and `daggry check`; the defaults (`attempts` 3, remind 172800, wait 1209600); the states | Anything of yours |
| Tenant config (in the control plane) | Who are the people, what starts a run, what is allowed, what are the limits, where are the secrets? | The tenant admin | `people`, `groups`, `approval`, `catalogs`, `agents`, `runners`, `orchestration`, `limits`, `conversation`, `extensions`, `workflow_limits`, `projects` (`start`, `workflows.allowed`, `areas`, `groups.allowed`, `trust_project`, `image`, `agents`, `approval`, `workflow_limits`, `triggers`) | A path of a project, a validator, a specialist |

**A lower place can only narrow.** The order is platform, tenant config, catalog, project config, workflow file. A project can lower a limit the tenant sets and cannot raise it. A workflow can freeze files and cannot open a path. Only a person widens a rule, and the act is sealed: an approval, an unfreeze grant, or a grant to a step that is stuck.

For the pages of each place, see [Workflow file](/reference/workflow-schema), [Project config](/reference/project-config), [Catalog](/reference/catalog), [What Daggry ships](/reference/platform) and [Tenant config](/reference/tenant-config).

## Unique names and collisions

A name means one thing, so Daggry refuses anything that would give it two meanings. The table lists the rules.

| Rule | Detail |
|---|---|
| Unique in a project | Names are unique across the sections of one project config. A specialist, an approver, an area and a kind cannot share a name. The same holds inside one catalog. |
| Platform names are reserved | No catalog and no tenant can publish a name that Daggry ships. |
| Two catalogs, one name | A published name that two allowed catalogs both define is refused (`ambiguous-reference`). Add the catalog's name as a prefix to pick one: `"acme/links@1"`. The prefix is otherwise optional. |
| `evidence` and `daggry` are reserved | No catalog can take either name, so a reference with a catalog prefix never looks like the kind of a record. |
| Reported early | A collision that a new catalog or a new registered effect would cause is reported when the tenant config is edited, before any workflow breaks. |

With `trust_project: false`, the tenant does not count a project's own validators, judges, checks and thresholds as evidence, and a workflow that names one is refused when the run starts. Published ones still count. See [projects](/reference/tenant-config#projects).

## Pinning

A name selects a definition, and a digest fixes it. `@N` selects a version. When a run starts, the loader resolves each reference to a digest, and the run lock pins it. So the trail shows the exact definition every step used.

A catalog can publish a new digest of the same version. Your runs use it only after a person accepts the new digest in `catalogs` of the [Tenant config](/reference/tenant-config#catalogs).

A version is written the same way everywhere: `plan@1` in a workflow, `daggry/project@1` in a `format` line and `evidence/plan@1` as the kind of a record. The kind of a record in the trail adds a namespace, `evidence/` or `daggry/`, and writes `-` for `_`: `plan@1` is `evidence/plan@1`, `work_item@1` is `daggry/work-item@1` and `run_lock@1` is `daggry/run-lock@1`. A workflow never writes that namespace: a prefix in a reference names a catalog, as in `acme/links@1`. See [Artifact kinds](/reference/kinds).

## Requirements of a catalog entry

A catalog cannot know your project, so a bare name inside a catalog entry is a requirement on the project that uses it. The table gives two examples.

| In the catalog | Requires of the project |
|---|---|
| The check `devgate@3: [project, licence_terms@1, no_regression@1]` | `verification` in the project config, which is what `project` stands for. |
| A workflow with `lead: "developer"` | The specialist folder `.daggry/specialists/developer/`. |

The loader derives the list of requirements. It checks the list when the tenant allows the workflow for a workspace, and it refuses a project that lacks one (`missing-requirement`). `daggry check` prints the list.

## Next steps

The list names the pages to read next.

- For the keys of a workflow, see [Workflow file](/reference/workflow-schema).
- For what can be listed in `approvals`, see [Approvals](/reference/approvals).
- For the bare names of a project, see [Project config](/reference/project-config).
- For sharing definitions across projects, see [Catalog](/reference/catalog).
