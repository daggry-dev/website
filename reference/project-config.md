# Project config

The project config is one YAML file in the workspace, `.daggry/project.yaml`. It says what is true of one repository: its areas, commands, validators and kinds, and the paths no agent can change. To write your first file, follow [Set up a project](/guide/how-to/set-up-a-project).

Daggry uses only what this file names, with two conventions: the folders `specialists/` and `workflows/` beside it. It never finds a script or a path by its folder or file name. A run reads the file from the baseline, the version of the workspace the run starts from, and pins what it read in the run lock, the first record of the run. The evidence trail therefore shows which validators and specialists a run ran under, and an agent's edit to the file changes nothing for its own run.

The files on this page are illustrative. `<engine>` stands for the name of a coding-agent engine your installation provides.

<ProjectConfigMap />

## The file

The smallest file that lets a workflow list `project/core` in `approvals` defines one command, one validator, a list named `core` and the canonical validator.

```yaml
format: daggry/project@1
commands:
  run_review:
    run: [sh, scripts/review.sh]
validators:
  review:
    uses: daggry/command
    runs: project/run_review
  core: [project/review]
verification:
  canonical: project/review
```

The canonical validator here has the default `exit-code` output. That is enough to list `project/core`. To use `daggry/coverage` or `daggry/no_regression`, see [verification](#verification).

Only `format` is required.

| Key | What it holds |
|---|---|
| `format` | Always `daggry/project@1`. |
| [`project`](#project) | The project's name and what a copy of the workspace needs. |
| [`areas`](#areas) | Named groups of paths. |
| [`commands`](#commands) | The programs a command step or a command validator runs. |
| [`validators`](#validators) | What decides whether work passes: code, a model or a person, and named lists of them. |
| [`verification`](#verification) | The command validator that the shipped validators read. |
| [`kinds`](#kinds) | Kinds of the project's own, such as `review`. |
| [`conversation`](#conversation) | The channels of a run's thread. |
| [`protect`](#protect) | Paths the project adds to the protected set. |

Two folders beside the file complete it: [`specialists/`](#specialists) holds the project's specialists, and `workflows/` holds its [workflow files](/reference/workflow-schema).

Every key of a section is a name: a lowercase letter, then lowercase letters, digits and `_`. A workflow writes it with the origin `project`, as in `project/developer`. Names are unique across the sections of one project. See [Unique names](/reference/names#unique-names).

The file never says which workflow runs, who is in a group, what starts a run or where a person must always approve, and it holds no credential. The tenant decides those. See [Tenant config](/reference/tenant-config). Every object is closed: a key this page does not define is refused, unless it is an [extension key](/reference/open-formats#extension-keys). The file uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

## `project`

Say what a fresh copy of the workspace needs before a validator can run.

| Key | Type | Meaning |
|---|---|---|
| `project.name` | string | The project's name. |
| `project.tools` | array of labels | The tools a copy needs, such as `node-22` or `pandoc-3`. |
| `project.setup` | array of commands | Commands that prepare a fresh copy, in order. Daggry runs them before the first validator. Each is an inline command line, as in [The form of a command](#the-form-of-a-command). |
| `project.entry_points` | array of paths | The files a reader starts from. |

A label is a short name of ASCII letters, digits, `.`, `_` and `-`. Labels are an open list: Daggry keeps a label it does not know and applies nothing.

## `areas`

Give a group of paths a name, so a workflow, a specialist and the tenant can refer to a part of the project without knowing its paths. `areas` is a map from an area name to an area.

```yaml
areas:
  app:        { paths: ["src/**"], role: source }
  tests:      { paths: ["tests/**"], role: tests }
  docs:       { paths: ["docs/**"], role: docs }
```

| Key | Type | Required | Meaning |
|---|---|---|---|
| `paths` | array of globs | yes | The paths the area holds. At least one. |
| `role` | label | no | What the paths are for, such as `source`, `tests`, `docs`, `config`, `generated` or `vendor`. |
| `description` | string | no | One or two sentences for a reader, person or agent. |

An area on its own grants and limits nothing. These places use an area.

| Who | Where | Written as | Effect |
|---|---|---|---|
| A specialist or a command | `writes` | `project/tests` | A step that this specialist leads, or that runs this command, can write only inside these areas. |
| A workflow step | `freeze`. See [Freeze](/reference/workflow-schema#freeze). | `project/tests` | The files the step wrote inside the area are frozen for the rest of the run. |
| A limit | `in`, `not_in`. See [A limit](/reference/validators#a-limit). | `project/docs` | The limit counts only the changed paths inside, or outside, the areas. |
| The tenant | `projects.<workspace>.areas`. See [projects](/reference/tenant-config#projects). | `project/docs` | A run can change only paths inside the named areas. |
| The project | `protect.areas`. See [protect](#protect). | `project/docs` | No step can change a path the area holds. |

Areas can overlap. An area that this section lacks is refused: for a step, a specialist or the tenant, the run is refused when it starts. For how these limits work together, see [What a step can write](/reference/protected-paths#what-a-step-can-write).

## `specialists`

A specialist is a member of your team that you define once: who it is, how it works, which engine it runs on and what it can write. An agent step names a specialist in `lead` and holds no instructions of its own. A specialist is a folder, not a key of this file: `.daggry/specialists/<name>/`, with an `AGENT.md` and optional skills.

```text
.daggry/
  project.yaml
  specialists/
    developer/
      AGENT.md
      skills/
        write-tests/
          SKILL.md
  workflows/
    issue_to_pr.yaml
```

`AGENT.md` starts with a few settings and continues with the instructions, in plain text.

```markdown
---
description: Writes the work for a plan until the frozen tests pass.
engine: <engine>
skills: [write-tests]
tools: [read, search, edit]
writes: [project/app, project/tests]
timeout: 3600
max_spend: 10
needs:
  runner: offline
---

You are the developer of this team. Read the plan and the frozen tests.
Write the work that makes every test pass. Follow the conventions in CONTRIBUTING.md.
Ask in the thread when the plan leaves a choice open.
```

The last four bound every step the specialist leads, in every workflow.

| Setting | Required | Meaning |
|---|---|---|
| `description` | yes | One or two sentences that say what the specialist is for. |
| `engine` | yes | The name of an engine in `agents.engines` of the [Tenant config](/reference/tenant-config#agents). |
| `skills` | no | The skills the specialist can use, each a folder under `skills/` with a `SKILL.md`. |
| `tools` | no | The tools the specialist can use. It narrows what the specialist does. The limit that code enforces is `writes`. |
| `delegates` | no | Other specialists this one can hand part of its step to. |
| `writes` | no | Area references. What the specialist can write, in a step that produces `daggry/change`. In any other step the workspace is read-only. |
| `timeout` | no | The longest one try of a step can run, in seconds. At most the tenant's `limits.step.timeout`. |
| `max_spend` | no | The most one try of a step can spend. At most the tenant's `limits.step.max_spend`. |
| `needs.runner` | no | The runner class the specialist needs, by its name in the tenant config. |

A specialist follows these rules.

- **Instructions say how, the objective says what.** The folder describes how this member of the team always works. The run supplies the task: its objective, sealed when the run starts.
- **The workflow names the lead.** Whether the lead works alone, uses a subagent or hands part of the step to a delegate is the specialist's own business. The workflow never sees it, and every record still carries the lead's name.
- **`project/developer` is always this folder.** `lead: project/developer` is `.daggry/specialists/developer/` of the project. `lead: org/developer` is a specialist of the catalog `org`, in a folder of the same form. See [The origin rule](/reference/names#the-origin-rule) and [Catalog](/reference/catalog).
- **No agent can change a specialist.** Daggry reads the folder from the baseline, and `.daggry/**` is always protected. A specialist cannot rewrite its own `AGENT.md` or a skill during a run. A change takes effect in the next run, once a person has accepted it into the workspace. See [Protected paths](/reference/protected-paths#protected-paths).
- **The trail names the specialist.** The run lock pins each specialist a run uses, with the digest of its whole folder: `AGENT.md` and every skill. Every record an agent step seals carries the specialist's reference (`project/developer`) and that digest. See [Stamped keys](/reference/envelope#stamped-keys).

## `commands`

A command is a program, defined once. A command step names it in `runs`, and so does a command validator. `commands` is a map from a command name to its definition. Write the reference `project/<name>`.

```yaml
commands:
  export_data: { run: [sh, scripts/export.sh], writes: [project/exports], timeout: 600 }
```

Only `run` is required.

| Key | Type | Meaning |
|---|---|---|
| `run` | command | What runs: the program and its arguments. The files it names are protected paths. |
| `writes` | array of area references | What the command can write, in a step that produces `daggry/change`. Ignored when a validator runs the command. |
| `timeout` | integer | The longest the command can run, in seconds. At most the tenant's `limits.step.timeout`. A command that runs longer is stopped: in a step, the step fails; in a validator, the measurement is `fail`. |
| `env` | array of names | The environment variables Daggry can pass to the command. The file holds names, never values. |
| `needs.tools` | array of labels | The tools the command needs, by the labels of `project.tools`. |
| `needs.runner` | string | The runner class the command needs, by its name in the tenant config. |

`runs` is a reference, and `run` is the program. A command that exits with a code other than 0 fails its step. See [A command step](/reference/workflow-schema#a-command-step). A validator that needs another timeout names another command.

### The form of a command

A command line has one form everywhere: the `run` of a command and each entry of `project.setup`. It is a list of strings. The first is the program, and the rest are its arguments.

No shell reads the list, so no quoting, pipe or variable applies. A command that needs a shell names it: `[sh, -c, "make test > out.txt"]`. The working directory is the workspace root.

## `validators`

A validator decides whether the work passes. The only difference is who does it: code, a model under an approved rubric, or a person. `validators` is a map from a validator name to its declaration, or to a list of validators. A workflow lists the references in `approvals`. For what each validator decides and how a step passes, see [Validators](/reference/validators).

The key `uses` names the module, and the entry has the keys of that module and no others.

```yaml
validators:
  test:           { uses: daggry/command, runs: project/run_tests, output: junit, output_file: reports/junit.xml }
  tlc:            { uses: daggry/command, runs: project/run_tlc, subjects: [project/tla_spec] }
  plain_language: { uses: daggry/rubric, rubric: rubrics/plain-language.md, engine: <engine>, criterion: AC-3 }
  maintainer:     { uses: daggry/human, group: maintainers }
  no_skips:       { uses: daggry/limit, of: project/test, fact: findings.skip, max: 0 }
  core:           [project/test, project/no_skips]
```

| `uses` | Who decides | Seals |
|---|---|---|
| `daggry/command` | Code: a command from `commands` | A measurement |
| `daggry/rubric` | A model, under a rubric a person approved | A verdict |
| `daggry/human` | A person of a group | An approval, or an input for any other reply |
| `daggry/limit` | Code: a limit on a fact | A verdict |

For the keys of each module, see [A command validator](/reference/validators#a-command-validator), [A model validator](/reference/validators#a-model-validator), [A person validator](/reference/validators#a-person-validator) and [A limit](/reference/validators#a-limit). A value that is a list is a named list. See [Named lists](/reference/validators#named-lists).

### Output formats

The `output` key says how Daggry reads what a command validator reported. Whatever the format, Daggry seals the result in one form, a [measurement](/reference/kinds#daggry-measurement).

| `output` | Daggry reads | The measurement holds |
|---|---|---|
| `exit-code` | The exit code only. | Pass for 0, fail otherwise. No findings. |
| `document` | A [result document](#result-document) the command writes. | The outcome, findings and metrics of the document. |
| `junit` | A JUnit XML report, in the file that `output_file` names. `output_file` is required. | One finding for each `testcase`. |
| `tap` | Test Anything Protocol, version 13 or 14. | One finding for each test point. |
| `libtest` | The result lines of Rust's test harness, on standard output. | One finding for each result line. |
| `sarif` | A SARIF 2.1.0 document. | One finding for each result: `fail` at level `error`, else `pass`. The metrics `errors` and `warnings`. |

The exit code is always recorded. A report that is missing or does not parse makes the outcome `error`. An `output` that is none of these values, and that the tenant has registered no reader for, refuses the run when it starts.

::: details How the test formats map to findings
In the three test formats, a finding's id is the test's name in the report.

| Format | `pass` | `fail` | `skip` |
|---|---|---|---|
| `junit` | A `testcase` with no failure. | A `testcase` with a failure or an error. | A skipped `testcase`. |
| `tap` | `ok` | `not ok` | A `SKIP` directive. |
| `libtest` | `test <name> ... ok` | `test <name> ... FAILED` | `test <name> ... ignored` |

The `libtest` reader skips every other line, and the captured output between `failures:` and the next `test result:` line. `cargo test` prints these lines, and any other program can print the same lines.
:::

### Result document

A result document is how a command reports more than pass or fail. The command writes it when its validator has `output: document`.

| Key | Type | Required | Meaning |
|---|---|---|---|
| `format` | string | yes | Always `daggry/result@1`. |
| `outcome` | string | yes | What the command decided: `pass`, `fail` or `error`. `error` means it could not inspect the workspace, and counts as a fail. |
| `findings` | array | no | What the command found. |
| `findings[].id` | string | yes | The name of the finding, such as a rule or a test. Two findings can share an id. |
| `findings[].outcome` | string | yes | `pass`, `fail`, `error` or `skip`. |
| `findings[].locator` | string | no | Where the finding is, such as `<path>:<line>`. |
| `findings[].message` | string | yes | Any text. It can be empty. |
| `metrics` | map | no | Numbers the command measured, from a name to a number. |

```json
{
  "format": "daggry/result@1",
  "outcome": "fail",
  "findings": [
    {"id": "heading-order", "outcome": "pass", "locator": "handbook/leave.md", "message": ""},
    {"id": "sentence-length", "outcome": "fail", "locator": "handbook/pay.md:14", "message": "The sentence has 41 words. The limit is 30."}
  ],
  "metrics": {"pages": 12, "reading_grade": 8}
}
```

The outcome is the command's decision. Findings and metrics explain it and do not change it.

### Who runs a validator

A command validator is declared once and can run in two ways. Only the first produces evidence.

| Use | Where it runs | Evidence |
|---|---|---|
| As an entry of a step's `approvals` | On a clean copy of the last sealed version, as an unprivileged user, after the agent process has ended. | Yes. One sealed measurement. |
| A preview, for a validator with `expose: agent` | In the agent's runner, on its working copy. | Never. A preview seals nothing. |

## `verification`

Name the command validator that the shipped validators `daggry/coverage`, `daggry/no_regression` and `daggry/fails_on_baseline` read.

| Key | Type | Meaning |
|---|---|---|
| `verification.canonical` | reference of a command validator | Required. The project's canonical validator. |

```yaml
verification:
  canonical: project/test
```

The shipped validators read the findings of the canonical validator. To use `daggry/coverage` or `daggry/no_regression`, give the canonical validator `output: document` or a tool format: a validator with `exit-code` has no findings and covers no criterion.

A limit on a number that a validator reports is a limit with `of`, listed after that validator. See [A limit](/reference/validators#a-limit).

## `kinds`

Define kinds of the project's own, beside the ones Daggry ships. A step names such a kind in `consumes` and `produces`, as `project/review`, and hands its content in as a body. Daggry seals the body in the evidence trail. It is not a file in the workspace.

```yaml
kinds:
  review:   { media: text/markdown }
  tla_spec: { media: text/x-tla }
```

| Key | Meaning |
|---|---|
| `media` | The media type of the body, such as `text/markdown`. |
| `schema` | A JSON Schema file that describes the body, as a path in the workspace. Daggry validates each body against it. |
| `extends` | The kind this one adds fields to: `daggry/spec`, `daggry/plan` or another kind of the project or a catalog. Never `daggry/change`. |

A kind has `media` or `schema`, never both. A kind with `extends` keeps every field of its base and adds its own: another project defines `migration_plan: { extends: daggry/plan, schema: schemas/migration-plan.json }`. For the rules, see [Extension kinds](/reference/kinds#extension-kinds).

## `conversation`

Say on which channels the thread of a run happens. The workflow never names a channel.

```yaml
conversation:
  via: [github-issue, cli]
```

| Key | Meaning |
|---|---|
| `conversation.via` | The channels, from those the tenant allows in `conversation.allowed`. At least one. The first is the place of record. The others mirror it, and a person can reply on any of them. |

A trigger in the tenant config can set other channels for the runs it starts. See [Triggers](/reference/tenant-config#triggers) and [Comments and approvals](/reference/conversation).

## `protect`

Add paths to the protected set. Daggry already protects `.daggry/**` and the files that a command's `run` names. See [Protected paths](/reference/protected-paths).

```yaml
protect:
  areas: [project/style]
  paths: ["templates/**"]
```

`protect.areas` holds area references, and `protect.paths` holds globs. The section only adds: no key removes a path from the protected set, and no `writes` opens one.

## Workspaces and work items

The files use general names, so the same keys describe any sort of work.

| Name | For a software project |
|---|---|
| Workspace | A git repository, named `<owner>/<name>`. |
| Revision | A commit, named by its 40 hex digits. |
| Baseline | The commit a run starts from. |
| Change | The commits a step adds to the run's branch, `daggry/<run-id>`. |
| Work item | An issue, named by its URL. |
| Delivered result | A pull request, opened by `daggry/open_pull_request`. |
| Accepting a change | The pull request is merged: by a person, or by `daggry/merge_pull_request` once its `approvals` have passed. |

Other sorts of work use the same names. A handbook or a dataset in a git repository is a workspace, the request to revise it is a work item, and the validators are scripts that measure documents or data instead of tests.

## Where it lives

| Rule | Detail |
|---|---|
| Path | `.daggry/project.yaml` in the workspace, with `.daggry/specialists/` and `.daggry/workflows/` beside it. |
| Read from | The baseline. Never the working copy of a step. |
| Protected | `.daggry/**` is always protected. A step that edits the file has its edit put back and recorded. |
| Changed by | A person, outside every run. The change applies from the next run whose baseline holds it. |

A lower place can only narrow. See [Who can narrow what](/reference/tenant-config#who-can-narrow-what).

## Examples

### The example project

This is the project config of `example/shop-web`, the example project of the guide. It defines every name that the workflows of that project use.

```yaml
format: daggry/project@1
project:
  name: shop-web
  tools: [node-22]
  setup:
    - [npm, ci]
areas:
  app:        { paths: ["src/**"], role: source }
  tests:      { paths: ["tests/**"], role: tests }
  docs:       { paths: ["docs/**"], role: docs }
  exports:    { paths: ["exports/**"], role: generated }
  migrations: { paths: ["db/migrations/**"], role: source }
commands:
  run_tests:         { run: [sh, scripts/test.sh], timeout: 600 }
  scan_links:        { run: [sh, scripts/links.sh] }
  export_data:       { run: [sh, scripts/export.sh], writes: [project/exports], timeout: 600 }
  compare_export:    { run: [sh, scripts/compare-export.sh] }
  run_tlc:           { run: [sh, scripts/tlc.sh] }
  trace_conformance: { run: [sh, scripts/trace.sh] }
validators:
  test:             { uses: daggry/command, runs: project/run_tests, output: junit, output_file: reports/junit.xml }
  links:            { uses: daggry/command, runs: project/scan_links, output: document }
  export_matches:   { uses: daggry/command, runs: project/compare_export, output: document }
  tlc:              { uses: daggry/command, runs: project/run_tlc, subjects: [project/tla_spec] }
  trace_conforms:   { uses: daggry/command, runs: project/trace_conformance, output: document, reads: [project/tla_spec] }
  no_skips:         { uses: daggry/limit, of: project/test, fact: findings.skip, max: 0 }
  docs_only:        { uses: daggry/limit, fact: files, not_in: [project/docs], max: 0 }
  small_change:     { uses: daggry/limit, fact: lines, max: 200 }
  nothing_restored: { uses: daggry/limit, fact: restored, max: 0 }
  no_migrations:    { uses: daggry/limit, fact: files, in: [project/migrations], max: 0, else: project/dba }
  product_owner:    { uses: daggry/human, group: product_owners, wait: 604800, turns: 5 }
  design_owner:     { uses: daggry/human, group: product_owners, subjects: [daggry/spec, daggry/plan] }
  maintainer:       { uses: daggry/human, group: maintainers }
  dba:              { uses: daggry/human, group: database_admins }
  core:             [project/test, project/no_skips]
  docs_ok:          [project/links, project/docs_only, project/small_change, project/nothing_restored]
verification:
  canonical: project/test
kinds:
  review:   { media: text/markdown }
  tla_spec: { media: text/x-tla }
conversation:
  via: [github-issue, cli]
```

The specialists are seven folders beside the file: `product_manager`, `software_architect`, `test_engineer`, `developer`, `code_reviewer`, `technical_writer` and `formal_methods_engineer`.

### A handbook

This workspace holds documents. Its canonical validator reviews every page and writes a result document. A second validator measures citations, and the agent can preview it. A limit on the reading grade sits in the list `core`. A workflow lists the validator `project/document_owner` to ask the document's owners. The file fits the workflow in [Review a document](/guide/how-to/workflow-patterns#review-a-document).

```yaml
format: daggry/project@1

project:
  name: handbook
  tools: [pandoc-3]

areas:
  handbook:
    paths: ["handbook/**"]
    role: docs
    description: One Markdown page for each policy.
  style:
    paths: ["style/**"]
    role: config

commands:
  review_handbook:
    run: [sh, scripts/review-handbook.sh]
    timeout: 300
  scan_citations:
    run: [sh, scripts/scan-citations.sh]

validators:
  review:
    uses: daggry/command
    runs: project/review_handbook
    role: style
    output: document
    output_file: reports/review.json
  citations:
    uses: daggry/command
    runs: project/scan_citations
    role: citations
    output: document
    expose: agent
  grade_ok:
    uses: daggry/limit
    of: project/review
    fact: metrics.reading_grade
    max: 9
  document_owner:
    uses: daggry/human
    group: document_owners
  core: [project/review, project/citations, project/grade_ok]

verification:
  canonical: project/review

conversation:
  via: [github-issue]

protect:
  areas: [project/style]
```

`project/style` protects the house style the commands read. The default protection covers the scripts a `run` names, not the files those scripts read.

### Software project: Rust

`cargo test` prints one result line for each test, and the `libtest` format reads those lines from standard output, so the validator needs no report file. A limit refuses a skipped test. The command `build_release` and the validators `build_ok` and `changelog_format` fit the workflow in [Verify a release](/guide/how-to/workflow-patterns#verify-a-release).

```yaml
format: daggry/project@1

project:
  name: shop-core
  tools: [rust-1.90]

areas:
  crates:
    paths: ["crates/**"]
    role: source
  dist:
    paths: ["dist/**"]
    role: generated
  changelog:
    paths: ["CHANGELOG.md"]
    role: docs

commands:
  build_release:
    run: [sh, scripts/build-release.sh]
    writes: [project/dist]
    timeout: 1800
  cargo_test:
    run: [cargo, test, --workspace]
    timeout: 1200
  cargo_clippy:
    run: [cargo, clippy, --workspace, --, -D, warnings]
  scan_build:
    run: [sh, scripts/scan-build.sh]
  scan_changelog:
    run: [sh, scripts/scan-changelog.sh]

validators:
  test:
    uses: daggry/command
    runs: project/cargo_test
    role: tests
    output: libtest
  clippy:
    uses: daggry/command
    runs: project/cargo_clippy
    role: lint
    expose: agent
  build_ok:
    uses: daggry/command
    runs: project/scan_build
    role: build
    output: document
  changelog_format:
    uses: daggry/command
    runs: project/scan_changelog
    role: format
    output: document
  no_skips:
    uses: daggry/limit
    of: project/test
    fact: findings.skip
    max: 0
  release_manager:
    uses: daggry/human
    group: release_managers
  core: [project/test, project/clippy, project/no_skips]

verification:
  canonical: project/test
```

::: details Files that Daggry refuses
Daggry refuses these files, among others.

| Input | Refusal |
|---|---|
| No `format` key, or `format: daggry/project@2` | Missing `format`, or a version Daggry does not know. |
| `validatrs:` at the top level | An unknown key: a misspelt `validators`. |
| A command with `run: sh scripts/test.sh --all` | A string. A command is a list: `[sh, scripts/test.sh, --all]`. |
| A validator with `run: [sh, scripts/test.sh]` | An unknown key. `run` belongs in `commands`, and a validator names the command in `runs`. |
| `uses: daggry/command` with no `runs` | Nothing to run. |
| A validator with `uses: daggry/tester` | An unknown module. |
| A validator with `uses: project/command` | Schema. `uses` names a module of `daggry`. |
| `runs: export_data` or `lead: developer` | Schema. A reference has an origin: `project/export_data`. |
| A key `project/run_tests` in `commands` | Schema. A defining key is a plain name. |
| A validator named `licence-terms` | Not a name. A name holds lowercase letters, digits and `_`. |
| `output: report` | An unknown format. The run is refused when it starts. |
| `output_file: /tmp/out.json` | Not a path relative to the workspace root. |
| A command with `env:` that holds `TOKEN=abc` | Not a variable name. The file holds names, never values. |
| `verification:` with no `canonical`, or with a reference `validators` lacks | No canonical validator. |
| A limit with neither `min` nor `max` | A limit needs a bound. |
| A limit with `else` only: `{ uses: daggry/limit, fact: files, else: project/maintainer }` | A limit needs `min` or `max`. |
| A limit with `of: project/test` and `fact: lines` | `of` is for a measurement fact only. |
| A limit with `in` and `not_in` | Use one of the two. |
| A limit with `else` that names a validator that is not a person validator | `wrong-sort`. |
| A list with no member: `docs_ok: []` | A list has at least one member. |
| A list that contains itself | `cycle`. |
| `uses: daggry/rubric` with no `criterion` | A model validator names a fixed criterion. |
| A kind with `media` and `schema` | A kind has one of the two. |
| A kind with `extends: daggry/change` | `extends-not-allowed`. Nothing extends a change. |
| An area and a kind that are both named `docs` | A name used twice. Names are unique across the sections. |
| `protect.areas: [project/web]` where `areas` holds no `web` | No such area. |
| `protect.areas` with the old `area:` form of an area | Schema. Write `project/style`. |
| `in: [docs]` on a limit | Schema. An area has an origin and is the project's: `project/docs`. |

The schema checks shape only. The loader refuses the rows that name an error code or a reference that matches nothing: a `verification` that names a validator `validators` lacks, a name used twice, `output: report`, a list that contains itself, an `else` that is not a person validator and an area that `protect.areas` names and `areas` does not define.
:::

## Schemas

The project config and the result document each have a published JSON Schema (draft 2020-12): [daggry-project-v1.json](/schemas/daggry-project-v1.json) and [daggry-result-v1.json](/schemas/daggry-result-v1.json). A schema checks shape only. It does not check that a reference matches a definition, such as a validator in `canonical`, an area in `writes` or a member of a list, that a name is used once, that a list does not contain itself, or that a validator with `output: junit` has an `output_file`.

::: details Schema: project config
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/project@1",
  "title": "daggry/project@1: the project config",
  "description": "What is true of one repository: its areas, commands, validators and kinds. A reference with the origin project, in a workflow of the project, names an entry of this document.",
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
      "const": "daggry/project@1",
      "description": "Always daggry/project@1."
    },
    "project": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "name": {
          "$ref": "#/$defs/text",
          "description": "The project's name."
        },
        "tools": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/label"
          },
          "uniqueItems": true,
          "description": "The tools a copy of the project needs, such as node-22."
        },
        "setup": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/argv"
          },
          "description": "Commands that prepare a fresh copy, in order. Daggry runs them before the first validator."
        },
        "entry_points": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/path"
          },
          "uniqueItems": true,
          "description": "The files a reader starts from."
        }
      },
      "description": "What the project is and how a fresh copy is prepared."
    },
    "areas": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/area"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Named groups of paths, keyed by area name."
    },
    "commands": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/command"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Commands, keyed by command name. A step and a validator name one in runs."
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
    "verification": {
      "type": "object",
      "required": [
        "canonical"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "canonical": {
          "$ref": "#/$defs/reference",
          "description": "The command validator that daggry/coverage, daggry/no_regression and daggry/fails_on_baseline read."
        }
      },
      "description": "What the shipped validators read."
    },
    "kinds": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/kind"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Extension kinds, keyed by kind name."
    },
    "conversation": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "via": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/channel"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The channels of a run's thread, from those the tenant allows. The first is the place of record."
        }
      },
      "description": "Where the thread of a run happens."
    },
    "protect": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "areas": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/areaReference"
          },
          "uniqueItems": true,
          "description": "Areas, as project/name. Every path of each area is protected."
        },
        "paths": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/text"
          },
          "uniqueItems": true,
          "description": "More protected paths, as globs."
        }
      },
      "description": "Paths that no step can change, beside those Daggry protects itself."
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
      "pattern": "^[a-z][a-z0-9_]*/[a-z][a-z0-9_]*$",
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the tenant config."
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
      "description": "A kind that an extension kind can extend: daggry/spec, daggry/plan or another extension kind."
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
    "channel": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9-]*$",
      "description": "A channel, such as github-issue or cli."
    },
    "outputFormat": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_-]*$",
      "description": "The name of an output format: exit-code, document, or a tool format such as junit."
    },
    "area": {
      "type": "object",
      "required": [
        "paths"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "paths": {
          "type": "array",
          "items": {
            "type": "string",
            "minLength": 1
          },
          "minItems": 1,
          "description": "The globs of the paths the area holds."
        },
        "role": {
          "$ref": "#/$defs/label",
          "description": "What the paths are for, such as source, tests or docs."
        },
        "description": {
          "$ref": "#/$defs/text",
          "description": "One or two sentences for a reader, person or agent."
        }
      },
      "description": "One area."
    },
    "command": {
      "type": "object",
      "required": [
        "run"
      ],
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
            "$ref": "#/$defs/areaReference"
          },
          "uniqueItems": true,
          "description": "Areas, as project/name. What the command can write in a step that produces daggry/change."
        },
        "timeout": {
          "type": "integer",
          "minimum": 1,
          "description": "The longest the command can run, in seconds. Absent: the tenant's limits.step.timeout."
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
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "tools": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/label"
              },
              "uniqueItems": true,
              "description": "The tools the command needs, by the labels of project.tools."
            },
            "runner": {
              "$ref": "#/$defs/name",
              "description": "The runner class the command needs: a name in runners.classes of the tenant config."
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
          "description": "A JSON Schema file that describes the body, as a path in the workspace."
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
      "description": "One extension kind. It has media or schema, not both."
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
          "$ref": "#/$defs/humanValidator"
        },
        {
          "$ref": "#/$defs/limitValidator"
        }
      ],
      "description": "A named list, or one validator: uses names its module, and the other keys are that module's."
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
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "uses": {
          "const": "daggry/command"
        },
        "runs": {
          "$ref": "#/$defs/reference",
          "description": "The command that runs."
        },
        "output": {
          "$ref": "#/$defs/outputFormat",
          "description": "How Daggry reads what the command reported. Absent: exit-code."
        },
        "output_file": {
          "$ref": "#/$defs/path",
          "description": "The file the command writes its report to. Absent: standard output."
        },
        "role": {
          "$ref": "#/$defs/label",
          "description": "What the validator looks at, such as tests or lint. Absent: custom."
        },
        "expose": {
          "enum": [
            "factory",
            "agent"
          ],
          "description": "factory, or agent: an agent can also run the validator on its working copy, as a preview that seals nothing. Absent: factory."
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
      "description": "A command validator. It seals a measurement."
    },
    "rubricValidator": {
      "type": "object",
      "required": [
        "uses",
        "rubric",
        "engine",
        "criterion"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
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
          "description": "The engine that answers: a name in agents.engines of the tenant config."
        },
        "criterion": {
          "$ref": "#/$defs/text",
          "description": "The id of the one criterion of the plan that the validator decides."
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
    "humanValidator": {
      "type": "object",
      "required": [
        "uses"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "uses": {
          "const": "daggry/human"
        },
        "group": {
          "$ref": "#/$defs/name",
          "description": "The group that is asked: a name in groups of the tenant config. Any one member can say yes. Absent: the tenant's approval.default_group."
        },
        "wait": {
          "type": "integer",
          "minimum": 1,
          "description": "The longest a run waits for the group, in seconds. Absent: the tenant's limits.wait. It can only lower it."
        },
        "turns": {
          "type": "integer",
          "minimum": 1,
          "description": "The most replies by an agent with no new version. Absent: the tenant's limits.turns. It can only lower it."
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
      "description": "A person validator. It seals an approval for a yes and an input for any other reply."
    },
    "limitValidator": {
      "type": "object",
      "required": [
        "uses",
        "fact"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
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

::: details Schema: result document
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/result@1",
  "title": "daggry/result@1: the result document a validator writes",
  "description": "What a command validator with output document writes: an outcome, and the findings and metrics behind it.",
  "type": "object",
  "required": [
    "format",
    "outcome"
  ],
  "additionalProperties": false,
  "patternProperties": {
    "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
  },
  "properties": {
    "format": {
      "const": "daggry/result@1",
      "description": "Always daggry/result@1."
    },
    "outcome": {
      "$ref": "#/$defs/outcome",
      "description": "What the validator reports: pass, fail or error."
    },
    "findings": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/finding"
      },
      "description": "The findings. Absent: none."
    },
    "metrics": {
      "type": "object",
      "additionalProperties": {
        "type": "number"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Numbers the validator reports, keyed by metric name. Absent: none."
    }
  },
  "$defs": {
    "name": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A name: a lowercase letter, then lowercase letters, digits and _."
    },
    "outcome": {
      "enum": [
        "pass",
        "fail",
        "error"
      ],
      "description": "pass, fail or error."
    },
    "finding": {
      "type": "object",
      "required": [
        "id",
        "outcome",
        "message"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "id": {
          "type": "string",
          "minLength": 1,
          "description": "What the finding is about, such as the name of a test."
        },
        "outcome": {
          "enum": [
            "pass",
            "fail",
            "error",
            "skip"
          ],
          "description": "pass, fail, error or skip."
        },
        "locator": {
          "type": "string",
          "minLength": 1,
          "description": "Where the finding is, such as <path>:<line>."
        },
        "message": {
          "type": "string",
          "description": "What the validator said. It can be empty."
        }
      },
      "description": "One finding."
    }
  }
}
```
:::

## Next steps

Next, look up what a catalog holds in [Catalog](/reference/catalog).
