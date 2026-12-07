# Formats and versioning

Daggry has five published formats: you write up to four sorts of file, and Daggry writes the fifth, the evidence trail. Use the schemas and the version rules here to build a tool that reads these files. To write the files, start with [Configure Daggry](/guide/configure).

## The five formats

| Format | What it says | Who writes it | Defined in |
|---|---|---|---|
| Workflow | How one piece of work is wired: the steps, what each needs and makes, and what must pass on the result. | The workflow's author, as a file in the project or in a catalog. | [Workflow file](/reference/workflow-schema) |
| Project config | What is true of one repository and what `project/` means in it: its areas, commands, validators and the paths it protects. | The project owner, as a file in the workspace. | [Project config](/reference/project-config) |
| Catalog | What several projects share, each entry under a name. | A publisher: your organisation or a third party. | [Catalog](/reference/catalog) |
| Tenant config | What the organisation decides: the groups that can approve, what starts a run, where a person must always approve, and every limit. | The tenant admin. | [Tenant config](/reference/tenant-config) |
| Evidence trail | What happened: one sealed record for each result, signed and linked to the record before it. | Code only. The control plane seals each record. | [Evidence envelope](/reference/envelope), [Artifact kinds](/reference/kinds) |

Check a file you write against its JSON Schema (draft 2020-12). For the schemas of the records, see [Artifact kinds](/reference/kinds#download).

| Format | Schema |
|---|---|
| Workflow | [workflow.json](/schemas/workflow.json) |
| Project config | [daggry-project-v1.json](/schemas/daggry-project-v1.json) |
| Catalog | [daggry-catalog-v1.json](/schemas/daggry-catalog-v1.json) |
| Tenant config | [daggry-tenant-v1.json](/schemas/daggry-tenant-v1.json) |

The formats name no tool. For software, the workspace is a git repository, the work item is an issue and the delivered change is a pull request. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items).

## Versioning

Each file names its format and version in a `format` header, in the form `<namespace>/<name>@<version>`. Write the header exactly as shown.

| File | Header |
|---|---|
| Workflow | `format: daggry/workflow@1` |
| Project config | `format: daggry/project@1` |
| Catalog | `format: daggry/catalog@1` |
| Tenant config | `format: daggry/tenant@1` |
| Sealed record | `"format": "evidence/envelope@1"` |

Only a format has a version. A reference never has one: see [References](/reference/names).

Every format follows four rules.

- **The header is required.** A reader refuses a file without one, a malformed one and a version it does not know. It never guesses.
- **A breaking change gets a new number.** A sealed record never changes, so a record of an older version stays valid under the schema it was sealed with.
- **Every object is closed.** A key that the format does not define is refused, so a misspelt key is an error.
- **A reader refuses a kind it does not know.** See [Artifact kinds](/reference/kinds).

The four files use a strict subset of YAML. See [YAML subset](/reference/workflow-rules#yaml-subset).

For what a tool of your own must do to read and write the formats, see [Conformance and part contracts](/reference/conformance).

## Next steps

Next, read the sealed record that every format shares in [Evidence envelope](/reference/envelope).
