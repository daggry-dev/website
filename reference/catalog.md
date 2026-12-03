# Catalog

*Reference*

A catalog holds what several projects share: workflows, specialists, commands, validators, judges, checks, kinds and thresholds, each under a name with a version, such as `devgate@3`. This page defines the catalog file and says how a tenant allows a catalog. Read it when you publish definitions for more than one repository, or when a workflow uses a name with `@`. For the steps, follow [Share a team and its checks across projects](/guide/how-to/use-a-catalog).

A run reads a catalog at the digest the tenant pinned, and the run lock records the digest of every catalog entry the run uses. So the evidence trail shows the exact definition behind every published name.

The files on this page are illustrative.

## What a catalog is

A catalog is a workspace, such as a git repository, with one file at its root: `catalog.yaml`. The scripts and folders the file names are in the same workspace. A publisher owns it: your organisation, or a third party.

This is the catalog of the example organisation, in the workspace `example/factory-catalog`.

```yaml
format: daggry/catalog@1
specialists:
  developer@1:     { path: specialists/developer }
validators:
  licence_terms@1: { run: [sh, licence/check.sh], output: document }
  house_style@1:   { run: [sh, style/check.sh], output: document }
checks:
  devgate@3: [project, licence_terms@1, no_regression@1]
```

A workflow of any project that the tenant serves can then list `"devgate@3"` in `approvals`, or name `"developer@1"` in `lead`. The check `devgate@3` expands to `project`, `licence_terms@1`, `no_regression@1`.

Three rules make a catalog safe to share.

- **A name is a key with a version.** Every key of every section has the form `name@N`. A reference with `@` never means something a project defines, and a bare name never means something a catalog defines. See [The shape rule](/reference/names#the-shape-rule).
- **The tenant pins the content.** A run reads the catalog at one digest, the one the tenant config holds. A new version of the catalog's content reaches your runs only after a person accepts its digest.
- **A catalog knows no project.** It holds no people, no paths of your repository and no credentials.

## The file

The file has a `format` line and up to eight sections. Only `format`, always `daggry/catalog@1`, is required. The table lists the sections.

| Section | An entry is | Same keys as |
|---|---|---|
| `workflows` | `path`: a workflow file in the catalog's workspace. Example: `issue_to_pr@2: { path: workflows/issue_to_pr.yaml }`. | [Workflow file](/reference/workflow-schema) |
| `specialists` | `path`: a specialist folder in the catalog's workspace, with an `AGENT.md` and optional skills. | [specialists](/reference/project-config#specialists) |
| `commands` | A command: `run`, `writes`, `timeout`, `env`, `needs`. | [commands](/reference/project-config#commands) |
| `validators` | A validator: `run`, `output`, `output_file`, `role`, `timeout`, `env`, `needs`, `expose`, `judges`, `reads`. | [validators](/reference/project-config#validators) |
| `judges` | A custom judge or a rubric judge. | [judges](/reference/project-config#judges) |
| `checks` | A list of validators and judges, in order. | [checks](/reference/project-config#checks) |
| `kinds` | A kind: `media` or `schema`, and optional `extends`. | [kinds](/reference/project-config#kinds) |
| `thresholds` | A threshold: `within`, `outside`, `files_max`, `lines_max`, `restored_max`, `else`. | [thresholds](/reference/project-config#thresholds) |

An entry has the same keys as the entry of the same section in a project config. Four rules are particular to a catalog.

| Rule | Detail |
|---|---|
| Keys | Every key is a published name: a lowercase letter, then lowercase letters, digits and `_`, then `@` and a version number, as in `licence_terms@1`. The key holds no catalog prefix. |
| Reserved names | A key cannot be a name Daggry ships, such as `agent@1`, `coverage@1` or `plan@1`. See [Reserved names](/reference/platform#reserved-names). |
| Unique names | A name is used once in the file, across all sections. |
| Paths | Every `run` and every `path` is relative to the root of the catalog's workspace, at the pinned digest. |

A catalog validator runs on the project's workspace, on a clean copy of the last sealed version, with the files of the catalog beside it and read-only.

Every object is closed: a key this page does not define is refused, unless it is an [extension key](/reference/open-formats#extension-keys). The file uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

**What a catalog never holds.** A catalog has no approvers and no groups, no triggers, no credentials, no areas and no effects. People and triggers belong to the [Tenant config](/reference/tenant-config), areas and approvers to the [Project config](/reference/project-config), and effects ship with Daggry or are registered by the tenant. A catalog workflow that needs a person lists `human@3`, or an approver that the project must define.

## What a catalog requires of a project

A catalog cannot know your project, so a bare name inside a catalog entry is a requirement on the project that uses the entry. The table gives examples.

| In the catalog | Requires of the project |
|---|---|
| The check `devgate@3: [project, licence_terms@1, no_regression@1]` | `verification` in the project config, which is what `project` stands for. |
| A workflow with `lead: "developer"` | The specialist folder `.daggry/specialists/developer/`. |
| A command with `writes: [site]` | The area `site` in the project config. |
| A threshold with `within: [docs]` | The area `docs` in the project config. |

The loader derives the list of requirements. It checks the list when the tenant allows a catalog workflow for a workspace, and it refuses a project that lacks one (`missing-requirement`). `daggry check` prints the list. See [Requirements of a catalog entry](/reference/names#requirements-of-a-catalog-entry).

Some values name a thing of the tenant, in a catalog as in a project: the `engine` of a specialist or a rubric judge, and `needs.runner`. They resolve in the tenant config and nowhere else.

## How a tenant allows a catalog

A published name resolves only in a catalog that the tenant allows. The tenant config lists each allowed catalog, pinned at a digest.

```yaml
# the tenant config (excerpt)
catalogs:
  own:  { source: example/factory-catalog, digest: "<digest>", runners: [offline, networked] }
  acme: { source: acme/factory-catalog, digest: "<digest>", runners: [offline] }
```

The table says what each part does. For the keys, see [catalogs](/reference/tenant-config#catalogs).

| Part | What it does |
|---|---|
| The name, such as `acme` | An optional prefix in a reference: `"acme/links@1"`. It is needed only when two allowed catalogs publish the same name. Without the prefix, such a name is refused (`ambiguous-reference`). |
| `source` | The workspace that holds the catalog. |
| `digest` | The content the tenant accepted. A publisher can change a catalog at any time, and your runs use the new content only after a person changes the digest. |
| `runners` | The runner classes that the catalog's commands, validators and specialists can use. A run that needs another class for a catalog entry is refused when it starts. |

**When a catalog entry counts as evidence.** A validator, a judge, a check or a threshold of an allowed catalog always counts. It is pinned at a digest, it is held outside every run, and no agent can change it. This holds for a workspace with `trust_project: false` too, where the project's own validators, judges, checks and thresholds do not count. See [When a validator counts as evidence](/reference/validators#when-a-validator-counts-as-evidence).

::: details Files that Daggry refuses
The table is a short, representative set.

| Input | Refusal |
|---|---|
| No `format` key, or `format: daggry/catalog@2` | Missing `format`, or a version Daggry does not know. |
| `validators:` with the key `licence_terms` | Not a published name. A catalog key has a version: `licence_terms@1`. |
| `checks:` with the key `acme/devgate@3` | A key holds no catalog prefix. The tenant names the catalog. |
| `judges:` with the key `coverage@1` | A name Daggry ships. |
| `approvers:` at the top level | An unknown key. A catalog holds no approvers. |
| `areas:` at the top level | An unknown key. A catalog holds no areas. |
| A specialist entry with no `path` | Nothing to read. |
| `path: ../shared/developer` | Not a path inside the catalog's workspace. |
| `run: sh licence/check.sh` | A string. A command is a list: `[sh, licence/check.sh]`. |
| A validator and a check that are both named `devgate@3` | A name used twice. |
:::

## Schema

The catalog file has a published JSON Schema (draft 2020-12): [daggry-catalog-v1.json](/schemas/daggry-catalog-v1.json). A schema checks shape only. It does not check that a path exists, that a member of a check is defined or that a name is used once.

::: details Schema: catalog
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/catalog@1",
  "title": "daggry/catalog@1: the catalog file",
  "description": "Every key of a section is a published name, name@N. It cannot be a name Daggry ships. A bare name inside an entry is a requirement on the project that uses it.",
  "type": "object",
  "required": [
    "format"
  ],
  "additionalProperties": false,
  "patternProperties": {
    "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
  },
  "properties": {
    "format": {
      "const": "daggry/catalog@1"
    },
    "workflows": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!(agent@1|command@1|open_pull_request@1|merge_pull_request@1|coverage@1|no_regression@1|fails_on_baseline@1|human@3|spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$)[a-z][a-z0-9_]*@[1-9][0-9]*$": {
          "$ref": "#/$defs/entryPath"
        }
      },
      "description": "Workflow files, keyed by published name."
    },
    "specialists": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!(agent@1|command@1|open_pull_request@1|merge_pull_request@1|coverage@1|no_regression@1|fails_on_baseline@1|human@3|spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$)[a-z][a-z0-9_]*@[1-9][0-9]*$": {
          "$ref": "#/$defs/entryPath"
        }
      },
      "description": "Specialist folders, keyed by published name."
    },
    "commands": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!(agent@1|command@1|open_pull_request@1|merge_pull_request@1|coverage@1|no_regression@1|fails_on_baseline@1|human@3|spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$)[a-z][a-z0-9_]*@[1-9][0-9]*$": {
          "$ref": "#/$defs/command"
        }
      },
      "description": "Commands, keyed by published name."
    },
    "validators": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!(agent@1|command@1|open_pull_request@1|merge_pull_request@1|coverage@1|no_regression@1|fails_on_baseline@1|human@3|spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$)[a-z][a-z0-9_]*@[1-9][0-9]*$": {
          "$ref": "#/$defs/validator"
        }
      },
      "description": "Validators, keyed by published name."
    },
    "judges": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!(agent@1|command@1|open_pull_request@1|merge_pull_request@1|coverage@1|no_regression@1|fails_on_baseline@1|human@3|spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$)[a-z][a-z0-9_]*@[1-9][0-9]*$": {
          "$ref": "#/$defs/judge"
        }
      },
      "description": "Judges, keyed by published name."
    },
    "checks": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!(agent@1|command@1|open_pull_request@1|merge_pull_request@1|coverage@1|no_regression@1|fails_on_baseline@1|human@3|spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$)[a-z][a-z0-9_]*@[1-9][0-9]*$": {
          "$ref": "#/$defs/check"
        }
      },
      "description": "Checks, keyed by published name."
    },
    "kinds": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!(agent@1|command@1|open_pull_request@1|merge_pull_request@1|coverage@1|no_regression@1|fails_on_baseline@1|human@3|spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$)[a-z][a-z0-9_]*@[1-9][0-9]*$": {
          "$ref": "#/$defs/kind"
        }
      },
      "description": "Extension kinds, keyed by published name."
    },
    "thresholds": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!(agent@1|command@1|open_pull_request@1|merge_pull_request@1|coverage@1|no_regression@1|fails_on_baseline@1|human@3|spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$)[a-z][a-z0-9_]*@[1-9][0-9]*$": {
          "$ref": "#/$defs/threshold"
        }
      },
      "description": "Thresholds, keyed by published name."
    }
  },
  "$defs": {
    "text": {
      "type": "string",
      "minLength": 1
    },
    "label": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]*$"
    },
    "bareName": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A bare name: a lowercase letter, then lowercase letters, digits and _. Inside a catalog entry it is a requirement on the project that uses the entry."
    },
    "publishedName": {
      "type": "string",
      "pattern": "^(?!(evidence|daggry)/)([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*$",
      "description": "A published name, name@N: the platform's or a catalog's."
    },
    "ref": {
      "anyOf": [
        {
          "$ref": "#/$defs/bareName"
        },
        {
          "$ref": "#/$defs/publishedName"
        }
      ],
      "description": "A bare name or a published name."
    },
    "kindRef": {
      "allOf": [
        {
          "$ref": "#/$defs/ref"
        },
        {
          "not": {
            "pattern": "^([a-z][a-z0-9_]*/)?(input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$"
          }
        }
      ],
      "description": "A kind a step can consume or produce. input@1, measurement@1, verdict@1, approval@1, observation@1 and run_lock@1 cannot be named."
    },
    "subjectRef": {
      "allOf": [
        {
          "$ref": "#/$defs/ref"
        },
        {
          "not": {
            "pattern": "^([a-z][a-z0-9_]*/)?(input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1|pull_request@1|merge_commit@1|work_item@1)$"
          }
        }
      ],
      "description": "A kind a validator, a judge or an approver can decide on: a work product. Never the work item, a fact kind or a record-only kind."
    },
    "baseKindRef": {
      "allOf": [
        {
          "$ref": "#/$defs/ref"
        },
        {
          "not": {
            "pattern": "^([a-z][a-z0-9_]*/)?(input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1|pull_request@1|merge_commit@1|work_item@1|change@1)$"
          }
        }
      ],
      "description": "A kind an extension kind can extend: spec@1, plan@1 or another extension kind. Never change@1, the work item, a fact kind or a record-only kind."
    },
    "path": {
      "type": "string",
      "pattern": "^(?!/)(?!.*(^|/)\\.\\.(/|$))\\S+$"
    },
    "argv": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "string",
        "minLength": 1
      },
      "description": "A program and its arguments. The first string is the program. No shell reads the list."
    },
    "command": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "run": {
          "$ref": "#/$defs/argv",
          "description": "What runs."
        },
        "writes": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/bareName"
          },
          "uniqueItems": true,
          "description": "The areas the command can write."
        },
        "timeout": {
          "type": "integer",
          "minimum": 1
        },
        "env": {
          "type": "array",
          "items": {
            "type": "string",
            "pattern": "^[A-Za-z_][A-Za-z0-9_]*$"
          }
        },
        "needs": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "tools": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/label"
              }
            },
            "runner": {
              "$ref": "#/$defs/text",
              "description": "The name of a runner class in the tenant config."
            }
          }
        }
      },
      "required": [
        "run"
      ]
    },
    "validator": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "run": {
          "$ref": "#/$defs/argv",
          "description": "What runs. Required: a validator exists only as a declared entry."
        },
        "role": {
          "$ref": "#/$defs/label",
          "default": "custom"
        },
        "output": {
          "type": "string",
          "pattern": "^[a-z][a-z0-9_-]*$",
          "default": "exit-code",
          "description": "How Daggry reads the output: exit-code (default), document, or the name of a tool format such as junit or sarif."
        },
        "output_file": {
          "$ref": "#/$defs/path",
          "description": "The file the validator writes its output to. Absent: standard output."
        },
        "timeout": {
          "type": "integer",
          "minimum": 1
        },
        "env": {
          "type": "array",
          "items": {
            "type": "string",
            "pattern": "^[A-Za-z_][A-Za-z0-9_]*$"
          }
        },
        "needs": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "tools": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/label"
              }
            },
            "runner": {
              "$ref": "#/$defs/text",
              "description": "The name of a runner class in the tenant config."
            }
          }
        },
        "expose": {
          "enum": [
            "factory",
            "agent"
          ]
        },
        "judges": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/subjectRef"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The kinds this validator decides on. Absent: change@1."
        },
        "reads": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/kindRef"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "More kinds the command needs. The step must consume or produce each."
        }
      },
      "required": [
        "run"
      ]
    },
    "judge": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "run": {
          "$ref": "#/$defs/argv",
          "description": "A custom judge: what runs. Daggry writes the evidence trail as JSON on standard input ({\"records\": [...]}) and reads outcome, findings and facts from standard output, as one JSON object. Daggry builds the verdict from them and seals it."
        },
        "timeout": {
          "type": "integer",
          "minimum": 1
        },
        "criterion": {
          "type": "string",
          "minLength": 1,
          "description": "A rubric judge: a fixed criterion id of the plan. Required with rubric."
        },
        "rubric": {
          "$ref": "#/$defs/path",
          "description": "A rubric judge: the rubric file. A person approves it and Daggry pins its digest."
        },
        "engine": {
          "type": "string",
          "minLength": 1,
          "description": "A rubric judge: the name of an engine the tenant config declares."
        },
        "judges": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/subjectRef"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The kinds this judge decides on."
        }
      },
      "oneOf": [
        {
          "required": [
            "run"
          ]
        },
        {
          "required": [
            "rubric",
            "engine",
            "criterion"
          ]
        }
      ]
    },
    "check": {
      "type": "array",
      "items": {
        "allOf": [
          {
            "$ref": "#/$defs/ref"
          },
          {
            "not": {
              "pattern": "^([a-z][a-z0-9_]*/)?(human@3|agent@1|command@1|open_pull_request@1|merge_pull_request@1)$"
            }
          }
        ]
      },
      "minItems": 1,
      "uniqueItems": true,
      "description": "A name for a list of validators and judges, in order. project stands for the validators of verification. A check holds no approver."
    },
    "kind": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "media": {
          "type": "string",
          "pattern": "^[a-z0-9][a-z0-9.+-]*/[a-z0-9][a-z0-9.+-]*$",
          "description": "The media type of the body, such as text/markdown."
        },
        "schema": {
          "$ref": "#/$defs/path",
          "description": "A JSON Schema file that describes the body."
        },
        "extends": {
          "$ref": "#/$defs/baseKindRef",
          "description": "The kind this one adds fields to: spec@1, plan@1 or another extension kind."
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
      ]
    },
    "threshold": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "within": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/bareName"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "Every changed path is inside one of these areas."
        },
        "outside": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/bareName"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "No changed path is inside any of these areas."
        },
        "files_max": {
          "type": "integer",
          "minimum": 0,
          "description": "The most files the change touches."
        },
        "lines_max": {
          "type": "integer",
          "minimum": 0,
          "description": "The most lines the change adds and removes."
        },
        "restored_max": {
          "type": "integer",
          "minimum": 0,
          "description": "The most paths Daggry put back."
        },
        "else": {
          "$ref": "#/$defs/ref",
          "description": "The approver that is asked when the threshold does not hold."
        }
      },
      "anyOf": [
        {
          "required": [
            "within"
          ]
        },
        {
          "required": [
            "outside"
          ]
        },
        {
          "required": [
            "files_max"
          ]
        },
        {
          "required": [
            "lines_max"
          ]
        },
        {
          "required": [
            "restored_max"
          ]
        }
      ]
    },
    "entryPath": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "path": {
          "$ref": "#/$defs/path",
          "description": "A path in the catalog's own source at the pinned digest."
        }
      },
      "required": [
        "path"
      ]
    }
  }
}
```
:::

## Next steps

The list names the pages to read next.

- For how a name is resolved and pinned, see [References](/reference/names).
- For the keys of each entry, see [Project config](/reference/project-config).
- For the tenant's side, see [catalogs](/reference/tenant-config#catalogs).
- To publish and use a catalog step by step, see [Share a team and its checks across projects](/guide/how-to/use-a-catalog).
