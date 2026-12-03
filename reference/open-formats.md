# Formats and versioning

*Reference*

Daggry has five published formats: you write up to four sorts of file, and Daggry writes the fifth, the evidence trail. This page says what each format holds, how a format is versioned and how you add a key of your own. Read it if you write a tool that reads these files. To write the files, start with [Configure Daggry](/guide/configure).

## The five formats

The table names each format, what it says and who writes it.

| Format | What it says | Who writes it | Defined in |
|---|---|---|---|
| Workflow | How one piece of work is wired: the steps, what each needs and makes, and what must pass on the result. | The workflow's author, as a file in the project or in a catalog. | [Workflow file](/reference/workflow-schema) |
| Project config | What is true of one repository and what its bare names mean: its areas, commands, validators and approvers, and the paths it protects. | The project owner, as a file in the workspace. | [Project config](/reference/project-config) |
| Catalog | What several projects share, each entry under a name with a version. | A publisher: your organisation or a third party. | [Catalog](/reference/catalog) |
| Tenant config | What the organisation decides: the people and their groups, what starts a run, what each repository is allowed, and every limit. | The tenant admin. | [Tenant config](/reference/tenant-config) |
| Evidence trail | What happened: one sealed record for each result, signed and linked to the record before it. | Code only. The control plane seals each record. | [Evidence envelope](/reference/envelope), [Artifact kinds](/reference/kinds) |

Each format has a JSON Schema (draft 2020-12) on this site, so your own tools can read and check a file. The table lists the schemas of the files you write. For the schemas of the records, see [Artifact kinds](/reference/kinds#download).

| Format | Schema |
|---|---|
| Workflow | [workflow.json](/schemas/workflow.json) |
| Project config | [daggry-project-v1.json](/schemas/daggry-project-v1.json) |
| Catalog | [daggry-catalog-v1.json](/schemas/daggry-catalog-v1.json) |
| Tenant config | [daggry-tenant-v1.json](/schemas/daggry-tenant-v1.json) |

The formats name no tool. For software, the workspace is a git repository, the work item is an issue and the delivered change is a pull request. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items).

## Versioning

Each file names its format and version in a `format` header, in the form `<namespace>/<name>@<version>`. A record names its kind the same way. The table lists the headers.

| File | Header |
|---|---|
| Workflow | `format: "daggry/workflow@1"` |
| Project config | `format: daggry/project@1` |
| Catalog | `format: daggry/catalog@1` |
| Tenant config | `format: daggry/tenant@1` |
| Sealed record | `"format": "evidence/envelope@1"`, and a `kind` such as `evidence/plan@1` |

A version is written the same way everywhere: a name, `@` and a number. The header of a file is `daggry/project@1`, the kind of a record is `evidence/plan@1`, and a workflow refers to that kind as `plan@1` and to a catalog's check as `devgate@3`. For how a reference in a workflow maps to the kind of a record, see [Pinning](/reference/names#pinning).

These rules apply to every format.

- **The header is required.** A reader refuses a file without one, a malformed one and a version it does not know. It never guesses.
- **A breaking change gets a new number.** A sealed record never changes, so a record of an older version stays valid under the schema it was sealed with.
- **Every object is closed.** A key that the format does not define and that is not an extension key is refused, so a misspelt key is an error.
- **A kind of record lives in a namespace.** The `evidence` namespace holds `spec`, `plan`, `measurement`, `verdict`, `approval` and `input`. Daggry's own kinds are in `daggry`. A reader refuses a kind it does not know. See [Artifact kinds](/reference/kinds).

The four files use a strict subset of YAML. In a workflow file, every string is also quoted. See [YAML subset](/reference/workflow-rules#yaml-subset).

## Extension keys

An extension key carries a value that a format does not define, so you can add to a file without a new version of the format. The rules are the same in the workflow, the project config, the catalog and the tenant config. The table lists them.

| Rule | Detail |
|---|---|
| Form | `<namespace>/<key>`, for example `acme/cost-centre`. Pattern `^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$`. |
| Namespace | Names the party that defines the key. One party owns every key under its namespace. A key of the envelope's [meta](/reference/envelope#meta) has the same form. |
| Place | At the top level and inside any object whose keys the format defines, such as a step or a validator. |
| Value | Any YAML value in the strict subset. In a workflow file, a string value is quoted. |
| A reader that knows the key | Applies it. |
| A reader that does not know the key | Ignores the value and preserves it: a tool that rewrites the file writes the key back unchanged. |
| A key without a namespace | Refused, unless the format defines it. |
| Limit | An extension narrows or adds. It never widens a rule of the workflow, the project, the catalog or the tenant, and never changes the meaning of a key the format defines. |

This illustrative fragment of a project config carries one extension key.

```yaml
acme/review:
  owner: docs-team
```

For what a tool of your own must do to read and write the formats, see [Conformance and module contracts](/reference/conformance).
