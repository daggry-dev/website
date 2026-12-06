# References

Write every reference as `<origin>/<name>`. The origin says where the name is defined. A name that does not resolve refuses the run.

<NameShapes />

## The origin rule

| Origin | Means | Example |
|---|---|---|
| `daggry` | What Daggry ships | `daggry/agent`, `daggry/plan` |
| `project` | This project | `project/developer`, `project/tests` |
| A catalog alias | A catalog pinned in the tenant config or in the project config | `org/devgate`, `org/developer` |

Inside a catalog file, `catalog/<name>` means this catalog. An alias cannot be `daggry`, `project` or `catalog`.

Three rules apply to every reference.

1. **Every reference has an origin and no version.** `developer` and `daggry/plan@1` are refused. Quotes are not needed in YAML: `approvals: [daggry/coverage, project/docs_ok]`.
2. **A key that defines something is a plain name.** Write `validators: { docs_ok: ... }` and a folder `.daggry/specialists/developer/`. Only a value that points at a definition has an origin.
3. **The slot fixes the sort.** A reference in `lead` must be a specialist, and one in `freeze` must be an area. Another sort is refused (`wrong-sort`). See [Slots](#slots).

An origin that is not `daggry`, `project` or a catalog alias, or `catalog/` outside a catalog file, refuses the run (`unknown-origin`). A known origin that does not define the name is `unresolved-reference`.

Daggry resolves every reference when the first job of the run starts and pins its digest in the run lock.

These values are not references: `default_group`, `group`, `engine`, `needs.services`, `report`, a channel, a step name, a group in `start`, an identity such as `github:anna`, the `credential` of an engine and the keys of `meta`, such as `daggry/run`.

## Slots

The place where a reference is written fixes what sort of thing it must be. A reference of another sort is refused (`wrong-sort`). `daggry/claude-code` is the engine module that Daggry ships. Other engine modules can follow.

| Slot | Sort | Origins |
|---|---|---|
| `image` of a project or a service | Image | A registry host; an alias of a registry. See [Image references](#image-references) |
| `uses` of a step | Step module or effect | `daggry` |
| `uses` of a validator, of a trigger and of an engine | Validator module; trigger module; engine module | `daggry` |
| `lead` | Specialist | `project`; a catalog alias |
| `runs` of a step or a validator; `setup` | Command | `project`; a catalog alias |
| `inputs`, `outputs`, `consumes`, `produces`, `subjects`, `reads`, `extends` | Kind | `daggry`; `project`; a catalog alias |
| `approvals`; a member of a named list; `change_needs_one_of` | Validator or named list | `daggry` (`coverage`, `no_regression`, `fails_on_baseline`, `human`); `project`; a catalog alias |
| `of`; `canonical` | Command validator | `project`; a catalog alias |
| `else` | Person validator | `project`; `daggry/human` |
| `freeze`, `in`, `not_in`, `writes`, `protect`, `freeze_required` | Area | `project` only |
| `workflow` of a trigger; `workflows`; `daggry run --workflow` | Workflow | `project`; a catalog alias |

In a catalog file, read "a catalog alias" as `catalog`. Three more rules apply to slots.

- **A list takes a slot for a list.** Only `approvals` and the members of a named list take a list name. `of`, `else`, `runs` and `canonical` take one entry, and a list name there is refused. See [Named lists](/reference/validators#named-lists).
- **A step name is not a reference.** It is defined by the workflow itself, and it cannot be the name of a kind.
- **Some values name a tenant thing.** `group` of a person validator, and `engine` of a specialist and of a model validator, resolve in the tenant config and nowhere else. `group` names an entry of `groups`, and `engine` names an entry of `engines`.

## Image references {#image-references}

An `image` is a reference with one exception. The origin is the registry: a registry host, as in `ghcr.io/acme/db`, or the alias of a private registry in the tenant config, as in `acme/db`. The name can hold more than one `/`, and a tag or a `@sha256:` digest can follow it, as the image format requires: `docker.io/library/postgres:16`. Always write the registry. Daggry accepts no short Docker Hub name such as `postgres:16`. Daggry resolves a tag to a digest when the run starts and pins the digest in the run lock.

## The module rule

A value that selects behaviour is a module in `uses`, or one of a closed list that the schema holds.

A value in a file names something in one of four ways.

| Way | Written | Names | Checked by |
|---|---|---|---|
| A module | `uses: daggry/command` | Code that Daggry ships. The origin is `daggry`, never `project/` or a catalog alias. See [Modules](/reference/platform#modules). | The schema, for the keys of the module. The loader, for the name. |
| An entry | `project/developer`, `org/devgate` | Data that a file defines: a command, a validator, a kind, an area, a specialist or a workflow. | The loader: `unresolved-reference`, `wrong-sort`. |
| A name of the tenant | `group: maintainers`, `engine: coder` | An entry of the tenant config. | The loader. |
| A closed value | `report: junit`, `channels: [cli]` | One choice from a list that the schema fixes. | The schema. |

A catalog can hold a command that runs a program. It can never hold a module.

## The five places

Everything a run uses is defined in one of five places, and each place answers one question. Use the table to decide where a new definition belongs.

| Place | Answers | Owner | Holds | Never holds |
|---|---|---|---|---|
| Workflow file (`.daggry/workflows/<name>.yaml`, or a catalog entry) | What happens in this piece of work, and what depends on what? | The workflow's author | `format`; `workflow.name`, `purpose`, `inputs`, `outputs`, `steps`; for each step `uses`, `lead` or `runs`, `consumes`, `produces`, `approvals`, `freeze`, `attempts` | A path, a command line, a person, a channel, text for an agent, a number other than `attempts` |
| Project config (`.daggry/project.yaml`, `.daggry/specialists/`, `.daggry/workflows/`) | What is true of this repository, and what does `project/` mean in it? | The project owner | `image`, `setup`, `catalogs`, `areas`, `commands`, `services`, `validators`, `canonical`, `kinds`, `protect`; specialist folders | Which workflow runs, groups and their members, triggers, forced approvals, credentials |
| Catalog (a workspace at a pinned commit id) | What do several projects share and pin by commit id? | A publisher: the organisation or a third party | `workflows`, `specialists`, `commands`, `validators`, `kinds`, each key a plain name | People, groups, triggers, credentials, areas |
| What Daggry ships | What has behaviour that needs code? | A release | The modules `daggry/agent`, `daggry/command`, `daggry/rubric`, `daggry/human`, `daggry/limit`, the trigger modules and the engine modules; `daggry/open_pull_request`, `daggry/merge_pull_request`; `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline`; the record kinds; the output formats; the loader and `daggry inspect`; the defaults; the states | Anything of yours |
| Tenant config (in the control plane) | Who can approve, what starts a run, which variables hold the credentials, what are the limits? | The tenant admin | `groups`, `default_group`, `catalogs`, `engines`, `registries`, `reader`, `rubrics`, `limits`, `exclude`; in `defaults` and in an entry of `projects`, the seven settings `triggers`, `start`, `workflows`, `require_approval`, `channels`, `trust_project` and `model_workflows` | A path of a project, a validator, a specialist |

**A lower place can lower a limit and never raise it.** A project names its own image, services and catalogs, with no entry in the tenant config. See [What a lower place can narrow](/reference/tenant-config#what-a-lower-place-can-narrow).

For the pages of each place, see [Workflow file](/reference/workflow-schema), [Project config](/reference/project-config), [Catalog](/reference/catalog), [What Daggry ships](/reference/platform) and [Tenant config](/reference/tenant-config).

## Unique names

A name means one thing, so Daggry refuses anything that would give it two meanings.

| Rule | Detail |
|---|---|
| Unique in a project | Names are unique across the sections of one project config. A specialist, a command, a service, a validator, an area and a kind cannot share a name. The same holds inside one catalog. |
| One alias, one place | An alias is declared once, in `catalogs` of the tenant config or of the project config, and an alias of the tenant config cannot be declared again in a project (`alias-taken`). A registry alias in `registries` follows the same name rules. It is never `daggry`, `project` or `catalog`. |
| One name for each definition in a workflow | A workflow cannot use two definitions of one name, because ids and paths use the name alone (`ambiguous-read`). Two cases are refused: a kind of your own, a validator or a fact kind named like a kind Daggry ships or like another definition of the workflow (`project/review` with `acme/review`, or `project/input`), and two validators of one name in one step's `approvals` (`project/test` with `org/test`). |

## When each check runs

A file is checked twice: for its shape when it is read, and for its names at the trigger and again when the first job of a run starts. The tenant config is checked when it is saved, because only then can Daggry ask GitHub. For each cause and its record, see [Start checks](/reference/workflow-rules#start-checks).

| File | What is checked | When |
|---|---|---|
| Workflow file, project config, catalog | The shape: the keys, the closed values and the strict YAML subset. | The file is read |
| Workflow file, project config, catalog | The names: every reference resolves in its origin, in the sort its slot needs. | The trigger or request, and the first job of the run |
| Workflow file, project config, catalog | Every `project/` requirement of a catalog entry is met. A trigger skips a repository that fails this, and says nothing. | `daggry run`, and the first job of the run |
| Tenant config | The shape and the rules inside the document: the groups that `start`, `default_group` and `effect_needs_group_of` name, a `default_group` where `require_approval` or `model_workflows` appears. See [Names that resolve in the tenant config, and when](/reference/tenant-config#names-that-resolve-in-the-tenant-config-and-when). | The document is saved |
| Tenant config | The names at GitHub: each login in a group (`unknown-login`) and each repository in `exclude` and `projects` (`unknown-repository`). Daggry stores the id of each, so a rename keeps its meaning. | The document is saved |
| Tenant config | Each catalog digest: the commit must exist in `source` and its `catalog.yaml` must load. A failure refuses the save. | The document is applied |
| Tenant config | A workflow that lists `daggry/human` when the document has no `default_group`; a specialist `engine` that the tenant config lacks; the `group` of a person validator; an image that cannot be resolved to a digest (`image-unresolved`); a rubric whose digest is not in `rubrics`. | The first job of the run |

A trigger that cannot start a run seals `start-refused` with the error code, and posts one line where a thread exists. A run that is accepted is checked again when its lock is sealed, and ends `failed` with `run-refused` and the reason. For the errors, see [Load errors](/reference/workflow-rules#load-errors).

## Pinning

A catalog can change its content under the same alias. Your runs use it only after a person accepts the new digest in `catalogs` of the [Tenant config](/reference/tenant-config#catalogs) or of the [Project config](/reference/project-config#catalogs). A run pins the digest of the stored tenant view, `view_digest`, with the catalog pins in it, so a `daggry tenant apply` during a run changes nothing for that run. To use two versions of one catalog, give them two aliases: `acme` and `acme_next`.

## Requirements of a catalog entry

A `project/` reference inside a catalog entry is a requirement on the project that uses it. For the full table and the check, see [What a catalog requires of a project](/reference/catalog#what-a-catalog-requires-of-a-project).

## Next steps

Next, look up the keys of a project in [Project config](/reference/project-config).
