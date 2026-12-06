# Catalog

A catalog holds what several projects share: workflows, specialists, commands, validators and kinds, each under a name, such as `devgate`. Define a catalog file when you share definitions between repositories, and have the tenant allow it. For the steps, follow [Share a team and its validators across projects](/guide/how-to/use-a-catalog).

A run reads a catalog at the digest the tenant pinned, and the run lock records the digest of every catalog entry the run uses. So the evidence trail shows the exact definition behind every reference to a catalog.

The files on this page are illustrative.

## What a catalog is

A catalog is a workspace, such as a git repository, with one file at its root: `catalog.yaml`. The scripts and folders the file names are in the same workspace. A publisher owns it: your organisation, or a third party.

This is the catalog of the example organisation, in the workspace `example/factory-catalog`.

```yaml
format: daggry/catalog@1
specialists:
  developer:     { path: specialists/developer }
commands:
  licence_scan:  { run: [sh, licence/scan.sh] }
  style_scan:    { run: [sh, style/scan.sh] }
validators:
  licence_terms: { uses: daggry/command, runs: catalog/licence_scan, report: document }
  house_style:   { uses: daggry/command, runs: catalog/style_scan, report: document }
  devgate:       [project/core, catalog/licence_terms, daggry/no_regression]
```

The tenant gives the catalog an alias, here `org`. A workflow of any project that the tenant serves can then list `org/devgate` in `approvals`, or name `org/developer` in `lead`. The named list `org/devgate` expands to `project/core`, `org/licence_terms` and `daggry/no_regression`.

Three rules make a catalog safe to share.

- **A key is a plain name.** A project or a workflow writes it with the alias your tenant gave the catalog: `org/devgate`. See [The origin rule](/reference/names#the-origin-rule).
- **The tenant pins the content.** A run reads the catalog at one digest, the one the tenant config holds. New content reaches your runs only after a person accepts its digest.
- **A catalog knows no project.** It holds no people, no paths of your repository and no credentials.

## The file

The file has a `format` line and up to five sections. Only `format`, always `daggry/catalog@1`, is required. An entry has the keys of the entry of the same section in a project config, except for the [differences from a project config](#differences-from-a-project-config).

| Section | An entry is | Same keys as |
|---|---|---|
| `workflows` | `path`: a workflow file in the catalog's workspace. Example: `issue_to_pr: { path: workflows/issue_to_pr.yaml }`. | [Workflow file](/reference/workflow-schema) |
| `specialists` | `path`: a specialist folder in the catalog's workspace, with an `AGENT.md` and optional skills. | [specialists](/reference/project-config#specialists) |
| `commands` | A command: `run`, `writes`, `timeout`, `env`, `needs`. | [commands](/reference/project-config#commands) |
| `validators` | A command, model or limit validator, or a named list of validators. Never a person validator. | [validators](/reference/project-config#validators) |
| `kinds` | A kind: `media` or `schema`, and optional `extends`. | [kinds](/reference/project-config#kinds) |

### Differences from a project config

Inside a catalog file, and inside a workflow file the catalog holds, a reference has one of three origins.

| Origin | Means |
|---|---|
| `daggry/` | What Daggry ships. |
| `catalog/` | An entry of this catalog: `runs: catalog/licence_scan`. |
| `project/` | A requirement on the project that uses the entry: `project/core`, `project/docs`, `project/dba`. |

A catalog cannot know the alias a tenant gives it, so it cannot name an alias, and it cannot name another catalog. The schema refuses an alias in `catalog.yaml`. For a workflow file that the catalog holds, the loader refuses it (`unknown-origin`). Outside the catalog, the same entry is written with the alias (`org/licence_scan`), and the run lock records it that way.

| Rule | Detail |
|---|---|
| Keys | A key of a section is a plain name: a lowercase letter, then lowercase letters, digits and `_`. |
| Unique names | A name is used once in the file, across all sections. |
| Paths | Every `run` and every `path` is relative to the root of the catalog's workspace, at the pinned digest. |
| `uses` | Names a module that Daggry ships: `daggry/command`, `daggry/rubric` or `daggry/limit`. It never names a catalog entry. |
| `runs`, `of` | Name a `catalog/` entry or a `project/` command or validator. A `project/` reference is a requirement on the project. See [What a catalog requires of a project](#what-a-catalog-requires-of-a-project). |
| `else` | Names `daggry/human`, or a `project/` person validator, which is a requirement on the project. |
| Lists | A list can name `catalog/` entries, `project/` entries and shipped validators such as `daggry/no_regression`, and can name `daggry/human`. `project/core` must not hold a shipped validator that the catalog's list adds, because Daggry refuses duplicates (`duplicate-validator`). |

A catalog validator runs on the project's workspace, on a clean copy of the last sealed version, with the files of the catalog beside it and read-only. The working directory is the root of the project's workspace. `$DAGGRY_CATALOG` (see [Environment variables](/reference/project-config#environment-variables)) holds the path of the catalog's files, read-only, for a script that reads another file of the catalog, such as a list of licences. The paths in `run` are relative to the catalog's root.

Every object is closed: a key this page does not define is refused. The file uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

**What a catalog never holds.** A catalog has no people and no groups, so no person validator. It has no triggers, no credentials, no areas and no effects. People and triggers belong to the [Tenant config](/reference/tenant-config), and areas and person validators to the [Project config](/reference/project-config). Effects ship with Daggry. A catalog list or `else` that needs a person names `daggry/human`, or a person validator that the project must define.

## What a catalog requires of a project

A catalog cannot know your project, so a `project/` reference inside a catalog entry is a requirement on the project that uses the entry.

| In the catalog | Requires of the project |
|---|---|
| The list `devgate: [project/core, catalog/licence_terms, daggry/no_regression]` | The entry `core` in `validators` of the project config, and the validator in `canonical` for `daggry/no_regression`. |
| A workflow with `lead: project/developer` | The specialist folder `.daggry/specialists/developer/`. |
| A command with `writes: [project/site]` | The area `site` in the project config. |
| A limit with `in: [project/docs]` | The area `docs` in the project config. |
| A limit with `else: project/dba` | The person validator `dba` in the project config. |
| A `project/` reference in any other slot of an entry: a specialist's `writes: [project/app]`, a workflow's `approvals: [project/maintainer]`, `freeze: [project/tests]` or `consumes: [project/review]`, a validator's `of: project/test` | The area, validator or kind of that name in the project. |

The loader derives the list of requirements. It checks the list for each repository where the tenant allows a catalog workflow. A repository that lacks a requirement is treated like a repository that lacks the workflow (`missing-requirement`): no run starts there, nothing refuses the save of the tenant config, and the resolved view shows the trigger as "missing requirement". `daggry inspect` prints the list.

The `engine` of a specialist or a model validator names an entry of `engines` in the tenant config, and resolves there and nowhere else. A catalog that needs an engine says so in its description, because the tenant chooses the names.

## How a tenant allows a catalog

A reference to a catalog resolves only when the tenant allows the catalog. The tenant config lists each allowed catalog under an alias, pinned at a digest.

```yaml
# the tenant config (excerpt)
catalogs:
  org:  { source: example/factory-catalog, digest: "<digest>", network: open }
  acme: { source: acme/factory-catalog, digest: "<digest>" }
```

For the keys, see [catalogs](/reference/tenant-config#catalogs).

| Part | What it does |
|---|---|
| The alias, such as `org` | The origin of every entry of the catalog: `org/devgate`. It is always written. |
| `source` | The workspace that holds the catalog. |
| `digest` | The content the tenant accepted. A publisher can change a catalog at any time, and your runs use the new content only after a person changes the digest. `daggry tenant apply` checks it: the commit must exist in `source` and its `catalog.yaml` must load, or the apply is refused. |
| `network` | The permit for the network that the catalog's entries can ask for. It takes the four values of `needs.network`, from least to most: `none` (the default), `engine`, a list of hosts, `open`. The lower of this and the repository permit applies. A run whose entry asks for more is refused at the first job (`run-refused`, `network-not-permitted`). See [Network](/reference/tenant-config#network). |

**When a catalog entry counts as evidence.** A validator of an allowed catalog always counts, because it is pinned at a digest and no agent can change it. A catalog entry counts. A catalog list counts only when its `project/` members do. See [When a validator counts as evidence](/reference/validators#when-a-validator-counts-as-evidence).

::: details Files that Daggry refuses
Daggry refuses these files, among others.

| Input | Refusal |
|---|---|
| No `format` key, or `format: daggry/catalog@2` | Missing `format`, or a version Daggry does not know. |
| A catalog with the key `licence_scan@2` or `acme/licence_scan` | A catalog key is a plain name. |
| A validator `[acme/licence_terms]` | A catalog cannot name an alias. Write `catalog/licence_terms`. |
| A validator with `uses: daggry/human` | A catalog holds no people or groups. |
| A validator with `uses: catalog/licence_terms` | `uses` names a module of `daggry`, never a catalog entry. |
| A validator with `runs: licence_scan` | A reference has an origin: `catalog/licence_scan`. |
| A validator with `uses: daggry/command@1` | A reference has no version. |
| An entry that names `project/dba`, used by a project with no `dba` | `missing-requirement`. A trigger starts no run of that workflow in that project and says nothing. `daggry run` is refused, and the first job ends the run with `run-refused`. |
| `areas:` or `groups:` at the top level | An unknown key. A catalog holds no areas and no groups. |
| A section other than `workflows`, `specialists`, `commands`, `validators` and `kinds` | An unknown key. The `validators` section holds validators and named lists. |
| A specialist entry with no `path` | Nothing to read. |
| `path: ../shared/developer` | Not a path inside the catalog's workspace. |
| A command with `run: sh licence/scan.sh` | A string. A command is a list: `[sh, licence/scan.sh]`. |
| A validator and a command that are both named `licence_scan` | A name used twice. |

The schema checks shape. The loader checks what needs the whole file or the project: a name used twice, and `missing-requirement`, which it checks when it resolves the project.
:::

## Schema

The catalog file has a published JSON Schema (draft 2020-12): [daggry-catalog-v1.json](/schemas/daggry-catalog-v1.json). A schema checks shape only. It does not check that a path exists, that a member of a list is defined or that a name is used once.

::: details Schema: catalog
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/catalog@1",
  "title": "daggry/catalog@1: the catalog file",
  "description": "What several projects share. Every key of a section is a plain name. Inside an entry, catalog/ names this catalog and project/ is a requirement on the project that uses the entry.",
  "type": "object",
  "required": [
    "format"
  ],
  "additionalProperties": false,
  "properties": {
    "format": {
      "const": "daggry/catalog@1",
      "description": "Always daggry/catalog@1."
    },
    "workflows": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/workflow"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Workflow files, keyed by name."
    },
    "specialists": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/specialist"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Specialist folders, keyed by name."
    },
    "commands": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/command"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Commands, keyed by name. A step and a validator name one in runs."
    },
    "validators": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/validator"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Validators and named lists of validators, keyed by name."
    },
    "kinds": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/kind"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Kinds of your own, keyed by name."
    }
  },
  "$defs": {
    "name": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A name: a lowercase letter, then lowercase letters, digits and _."
    },
    "reference": {
      "type": "string",
      "pattern": "^(daggry|project|catalog)/[a-z][a-z0-9_]*$",
      "description": "A reference, origin/name. The origin is daggry, catalog (this catalog) or project (the project that uses the entry)."
    },
    "areaReference": {
      "type": "string",
      "pattern": "^project/[a-z][a-z0-9_]*$",
      "description": "An area of the project: project/name."
    },
    "kindReference": {
      "allOf": [
        {
          "$ref": "#/$defs/reference"
        },
        {
          "not": {
            "pattern": "^daggry/(input|measurement|verdict|approval|observation|run_lock)$"
          }
        }
      ],
      "description": "A kind that a step can consume or produce. Never a record that only Daggry writes: daggry/input, daggry/measurement, daggry/verdict, daggry/approval, daggry/observation or daggry/run_lock."
    },
    "subjectReference": {
      "allOf": [
        {
          "$ref": "#/$defs/reference"
        },
        {
          "not": {
            "pattern": "^daggry/(input|measurement|verdict|approval|observation|run_lock|pull_request|merge_commit|work_item)$"
          }
        }
      ],
      "description": "A kind that a validator can decide on: a work product. Never the work item, a fact kind or a record that only Daggry writes."
    },
    "baseKindReference": {
      "allOf": [
        {
          "$ref": "#/$defs/reference"
        },
        {
          "not": {
            "pattern": "^daggry/(input|measurement|verdict|approval|observation|run_lock|pull_request|merge_commit|work_item|change)$"
          }
        }
      ],
      "description": "A kind that a kind of your own can extend: daggry/spec, daggry/plan or another kind of your own."
    },
    "validatorReference": {
      "allOf": [
        {
          "$ref": "#/$defs/reference"
        },
        {
          "not": {
            "pattern": "^daggry/(agent|command|open_pull_request|merge_pull_request|rubric|limit)$"
          }
        }
      ],
      "description": "A validator, a named list or a shipped validator. Never a step module, and never daggry/rubric or daggry/limit, which need keys."
    },
    "text": {
      "type": "string",
      "minLength": 1,
      "description": "Text of at least one character."
    },
    "label": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]*$",
      "description": "A label: letters, digits, ., _ and -, such as node-22."
    },
    "path": {
      "type": "string",
      "pattern": "^(?!/)(?!.*(^|/)\\.\\.(/|$))\\S+$",
      "description": "A path relative to the root. It has no leading / and no .. segment."
    },
    "argv": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "minItems": 1,
      "description": "A program and its arguments. The first string is the program. No shell reads the list."
    },
    "reportFormat": {
      "enum": [
        "exit-code",
        "document",
        "junit",
        "tap",
        "sarif",
        "cobertura"
      ],
      "description": "How Daggry reads what a command reported: exit-code, document, junit, tap, sarif or cobertura."
    },
    "workflow": {
      "type": "object",
      "required": [
        "path"
      ],
      "additionalProperties": false,
      "properties": {
        "path": {
          "$ref": "#/$defs/path",
          "description": "The workflow file, as a path in the catalog's own source at the pinned digest."
        }
      },
      "description": "One workflow of the catalog."
    },
    "specialist": {
      "type": "object",
      "required": [
        "path"
      ],
      "additionalProperties": false,
      "properties": {
        "path": {
          "$ref": "#/$defs/path",
          "description": "The specialist folder, as a path in the catalog's own source at the pinned digest."
        }
      },
      "description": "One specialist of the catalog."
    },
    "command": {
      "type": "object",
      "required": [
        "run"
      ],
      "additionalProperties": false,
      "properties": {
        "run": {
          "$ref": "#/$defs/argv",
          "description": "What runs."
        },
        "writes": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/areaReference"
          },
          "uniqueItems": true,
          "description": "Areas, as project/name. What the command can write in a step that produces daggry/change."
        },
        "timeout": {
          "type": "integer",
          "minimum": 1,
          "description": "The longest the command can run, in seconds. Absent: the tenant's limits.timeout. It can only lower that limit."
        },
        "env": {
          "type": "array",
          "items": {
            "type": "string",
            "pattern": "^[A-Za-z_][A-Za-z0-9_]*$"
          },
          "uniqueItems": true,
          "description": "The names of the environment variables Daggry can pass to the command. Never their values."
        },
        "needs": {
          "type": "object",
          "additionalProperties": false,
          "properties": {
            "tools": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/label"
              },
              "uniqueItems": true,
              "description": "The tools the command needs, by the labels in the tools of the project that uses the entry."
            },
            "network": {
              "anyOf": [
                {
                  "enum": [
                    "none",
                    "engine",
                    "open"
                  ]
                },
                {
                  "type": "array",
                  "items": {
                    "type": "string",
                    "minLength": 1
                  },
                  "minItems": 1,
                  "uniqueItems": true
                }
              ],
              "description": "The network the command asks for: none, engine (agent steps only: only the hosts of the engine), open, or a list of hosts. The tenant permit must allow it. Absent: none for a command or validator, engine for an agent step."
            }
          },
          "description": "What the command needs from its runner."
        }
      },
      "description": "One command."
    },
    "kind": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "media": {
          "type": "string",
          "pattern": "^[a-z0-9][a-z0-9.+-]*/[a-z0-9][a-z0-9.+-]*$",
          "description": "The media type of the body, such as text/markdown."
        },
        "schema": {
          "$ref": "#/$defs/path",
          "description": "A JSON Schema file that describes the body, as a path in the catalog's own source."
        },
        "extends": {
          "$ref": "#/$defs/baseKindReference",
          "description": "The kind this one adds fields to."
        }
      },
      "oneOf": [
        {
          "required": [
            "media"
          ]
        },
        {
          "required": [
            "schema"
          ]
        }
      ],
      "description": "One kind of your own. It has media or schema, not both."
    },
    "validator": {
      "oneOf": [
        {
          "$ref": "#/$defs/validatorList"
        },
        {
          "$ref": "#/$defs/commandValidator"
        },
        {
          "$ref": "#/$defs/rubricValidator"
        },
        {
          "$ref": "#/$defs/limitValidator"
        }
      ],
      "description": "A named list, or one validator: uses names its module, and the other keys are that module's. A catalog holds no people, so it has no daggry/human entry."
    },
    "validatorList": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/validatorReference"
      },
      "minItems": 1,
      "uniqueItems": true,
      "description": "A named list: validators and other named lists, run in order."
    },
    "commandValidator": {
      "type": "object",
      "required": [
        "uses",
        "runs"
      ],
      "additionalProperties": false,
      "properties": {
        "uses": {
          "const": "daggry/command"
        },
        "runs": {
          "$ref": "#/$defs/reference",
          "description": "The command that runs."
        },
        "report": {
          "$ref": "#/$defs/reportFormat",
          "description": "How Daggry reads what the command reported. Absent: exit-code."
        },
        "report_file": {
          "$ref": "#/$defs/path",
          "description": "The file the command writes its report to. Required with report junit or cobertura. Absent: standard output."
        },
        "preview": {
          "type": "boolean",
          "description": "true: an agent can also run the validator on its working copy, as a preview that seals nothing. Absent: false."
        },
        "subjects": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/subjectReference"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The kinds the validator decides on. Absent: daggry/change."
        },
        "reads": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindReference"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "More kinds the command needs. The step must consume or produce each."
        }
      },
      "description": "A command validator. It seals a measurement.",
      "if": {
        "properties": {
          "report": {
            "enum": [
              "junit",
              "cobertura"
            ]
          }
        },
        "required": [
          "report"
        ]
      },
      "then": {
        "required": [
          "report_file"
        ]
      }
    },
    "rubricValidator": {
      "type": "object",
      "required": [
        "uses",
        "rubric",
        "engine"
      ],
      "additionalProperties": false,
      "properties": {
        "uses": {
          "const": "daggry/rubric"
        },
        "rubric": {
          "$ref": "#/$defs/path",
          "description": "The rubric file. A person approves it, and Daggry pins its digest."
        },
        "engine": {
          "$ref": "#/$defs/text",
          "description": "The engine that answers: a name in engines of the tenant config."
        },
        "criterion": {
          "$ref": "#/$defs/text",
          "description": "The id of the one criterion of the plan that the validator decides. Absent: the model decides on the change and receives its diff."
        },
        "subjects": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/subjectReference"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The kinds the validator decides on. Absent: the one kind the step produces."
        }
      },
      "description": "A model validator. It seals a verdict."
    },
    "limitValidator": {
      "type": "object",
      "required": [
        "uses",
        "fact"
      ],
      "additionalProperties": false,
      "properties": {
        "uses": {
          "const": "daggry/limit"
        },
        "fact": {
          "type": "string",
          "pattern": "^(files|lines|restored|exit_code|findings|findings\\.(pass|fail|error|skip)|metrics\\.[a-z][a-z0-9_]*)$",
          "description": "The number the limit reads. A fact of the change: files, lines or restored. With of, a number of that validator's measurement: exit_code, findings, findings.<outcome> or metrics.<name>."
        },
        "of": {
          "$ref": "#/$defs/reference",
          "description": "A command validator. Required for a number of a measurement, refused for a fact of the change."
        },
        "in": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/areaReference"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "Areas, as project/name. With fact files only: the limit counts the changed paths inside them."
        },
        "not_in": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/areaReference"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "Areas, as project/name. With fact files only: the limit counts the changed paths outside them."
        },
        "min": {
          "type": "integer",
          "description": "The least the number can be."
        },
        "max": {
          "type": "integer",
          "description": "The most the number can be."
        },
        "else": {
          "$ref": "#/$defs/reference",
          "description": "A person validator. It is asked when the limit does not hold, and its yes passes the limit."
        }
      },
      "anyOf": [
        {
          "required": [
            "min"
          ]
        },
        {
          "required": [
            "max"
          ]
        }
      ],
      "allOf": [
        {
          "if": {
            "required": [
              "fact"
            ],
            "properties": {
              "fact": {
                "enum": [
                  "files",
                  "lines",
                  "restored"
                ]
              }
            }
          },
          "then": {
            "not": {
              "required": [
                "of"
              ]
            }
          },
          "else": {
            "required": [
              "of"
            ]
          }
        },
        {
          "if": {
            "anyOf": [
              {
                "required": [
                  "in"
                ]
              },
              {
                "required": [
                  "not_in"
                ]
              }
            ]
          },
          "then": {
            "properties": {
              "fact": {
                "const": "files"
              }
            }
          }
        },
        {
          "not": {
            "required": [
              "in",
              "not_in"
            ]
          }
        }
      ],
      "description": "A limit. It seals a verdict. At least one of min and max."
    }
  }
}
```
:::

## Next steps

Next, look up who allows a catalog in [Tenant config](/reference/tenant-config#catalogs).
