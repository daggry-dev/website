# Project config

*Reference*

The project config is one YAML file in the workspace, `.daggry/project.yaml`. It says what is true of one repository and what its bare names mean: its areas, commands, validators, judges, checks, kinds, thresholds and approvers, and the paths no agent can change. Read this page to look up a key. To write your first file, follow [Set up a project](/guide/how-to/set-up-a-project).

Daggry uses only what this file names, with two conventions: the folders `specialists/` and `workflows/` beside it. It never finds a script or a path by its folder or its file name. A run reads the file from the baseline, the version of the workspace the run starts from, and pins what it read in the run lock, the first record of the run. The evidence trail therefore shows which validators, judges and specialists a run ran under, and an agent's edit to the file changes nothing for its own run.

The files on this page are illustrative. `<engine>` stands for the name of a coding-agent engine your installation provides.

<ProjectConfigMap />

The diagram pairs the main sections of the file with what each gives a run.

## The file

The smallest file that lets a workflow list `project` in `approvals` declares one validator and makes it the canonical validator.

```yaml
format: daggry/project@1
validators:
  review:
    run: [sh, scripts/review.sh]
verification:
  canonical: review
```

The table lists the keys of the file. Only `format` is required.

| Key | What it holds |
|---|---|
| `format` | Always `daggry/project@1`. |
| [`project`](#project) | The project's name and what a copy of the workspace needs. |
| [`areas`](#areas) | Named groups of paths. |
| [`commands`](#commands) | The commands a command step can run. |
| [`validators`](#validators) | The commands that measure the work. |
| [`verification`](#verification) | Which validators the name `project` stands for, and validator thresholds. |
| [`judges`](#judges) | Judges of the project's own. |
| [`checks`](#checks) | Names for lists of validators and judges. |
| [`kinds`](#kinds) | Kinds of the project's own, such as `review`. |
| [`thresholds`](#thresholds) | Named limits on the facts of a change. |
| [`approvers`](#approvers) | Names a workflow can list, each bound to a group of people. |
| [`conversation`](#conversation) | The channels of a run's thread. |
| [`protect`](#protect) | Paths the project adds to the protected set. |

Two folders beside the file complete it: [`specialists/`](#specialists) holds the project's specialists, and `workflows/` holds its [workflow files](/reference/workflow-schema).

Every key of a section is a bare name: a lowercase letter, then lowercase letters, digits and `_`. A workflow refers to it by that name. Names are unique across the sections and the specialist folders of one project, so a specialist, an approver, an area and a kind cannot share a name. See [References](/reference/names).

The file never says which workflow runs, who is in a group, what starts a run or where a person must always approve, and it holds no credential. The tenant decides those. See [Tenant config](/reference/tenant-config). Every object is closed: a key this page does not define is refused, unless it is an [extension key](/reference/open-formats#extension-keys). The file uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

## project

The `project` section says what a fresh copy of the workspace needs before a validator can run. The table lists its keys.

| Key | Type | Meaning |
|---|---|---|
| `project.name` | string | The project's name. |
| `project.tools` | array of labels | The tools a copy needs, such as `node-22` or `pandoc-3`. |
| `project.setup` | array of commands | Commands that prepare a fresh copy, in order. Daggry runs them before the first validator. |
| `project.entry_points` | array of paths | The files a reader starts from. |

A label is a short name of ASCII letters, digits, `.`, `_` and `-`. Labels are an open list: Daggry keeps a label it does not know and applies nothing.

## areas

An area gives a group of paths a name, so a workflow, a specialist and the tenant can refer to a part of the project without knowing its paths. `areas` is a map from an area name to an area.

```yaml
areas:
  app:        { paths: ["src/**"], role: source }
  tests:      { paths: ["tests/**"], role: tests }
  docs:       { paths: ["docs/**"], role: docs }
```

The table lists the keys of an area.

| Key | Type | Required | Meaning |
|---|---|---|---|
| `paths` | array of globs | yes | The paths the area holds. At least one. |
| `role` | label | no | What the paths are for, such as `source`, `tests`, `docs`, `config`, `generated` or `vendor`. |
| `description` | string | no | One or two sentences for a reader, person or agent. |

An area on its own grants and limits nothing. The table lists who uses an area name.

| Who | Where | Written as | Effect |
|---|---|---|---|
| A specialist or a command | `writes` | `tests` | A step that this specialist leads, or that runs this command, can write only inside these areas. |
| A workflow step | `freeze`. See [Freeze](/reference/workflow-schema#freeze). | `tests` | The files the step wrote inside the area are frozen for the rest of the run. |
| A threshold | `within`, `outside`. See [thresholds](#thresholds). | `docs` | The threshold holds when the changed paths are inside, or outside, the areas. |
| The tenant | `projects.<workspace>.areas`. See [projects](/reference/tenant-config#projects). | `docs` | A run can change only paths inside the named areas. |
| The project | `protect.paths`. See [protect](#protect). | `area:docs` | No step can change a path the area holds. |

`protect.paths` writes `area:<name>` because it also takes globs. Every other place takes area names only, so it writes the bare name.

Areas can overlap. A name that this section lacks is refused: for a step, a specialist or the tenant, the run is refused when it starts. For how these limits work together, see [What a step can write](/reference/protected-paths#what-a-step-can-write).

## specialists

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
writes: [app, tests]
timeout: 3600
max_spend: 10
needs:
  runner: offline
---

You are the developer of this team. Read the plan and the frozen tests.
Write the work that makes every test pass. Follow the conventions in CONTRIBUTING.md.
Ask in the thread when the plan leaves a choice open.
```

The table lists the settings. The last four are standing limits: they hold for every step the specialist leads, in every workflow.

| Setting | Required | Meaning |
|---|---|---|
| `description` | yes | One or two sentences that say what the specialist is for. |
| `engine` | yes | The name of an engine in `agents.engines` of the [Tenant config](/reference/tenant-config#agents). |
| `skills` | no | The skills the specialist can use, each a folder under `skills/` with a `SKILL.md`. |
| `tools` | no | The tools the specialist can use. It narrows what the specialist does. The limit that code enforces is `writes`. |
| `delegates` | no | Other specialists this one can hand part of its step to. |
| `writes` | no | Area names. What the specialist can write, in a step that produces `change@1`. In any other step the workspace is read-only. |
| `timeout` | no | The longest one try of a step can run, in seconds. At most the tenant's `limits.step.timeout`. |
| `max_spend` | no | The most one try of a step can spend. At most the tenant's `limits.step.max_spend`. |
| `needs.runner` | no | The runner class the specialist needs, by its name in the tenant config. |

These rules apply to a specialist.

- **Instructions say how, the objective says what.** The folder describes how this member of the team always works. The run supplies the task: its objective, sealed when the run starts.
- **The workflow names the lead.** Whether the lead works alone, uses a subagent or hands part of the step to a delegate is the specialist's own business. The workflow never sees it, and every record still carries the lead's name.
- **A bare name is always this folder.** `lead: "developer"` is `.daggry/specialists/developer/` of the project. `lead: "developer@1"` is a specialist that a catalog publishes, in a folder of the same form. The two never collide, and neither hides the other. See [Catalog](/reference/catalog).
- **No agent can change a specialist.** Daggry reads the folder from the baseline, and `.daggry/**` is always protected. A specialist cannot rewrite its own `AGENT.md` or a skill during a run. A change takes effect in the next run, once a person has accepted it into the workspace. See [Protected paths](/reference/protected-paths#protected-paths).
- **The trail names the specialist.** The run lock pins each specialist a run uses, with the digest of its whole folder: `AGENT.md` and every skill. Every record an agent step seals carries the specialist's name and that digest. See [Stamped keys](/reference/envelope#stamped-keys).

## commands

A command is a program that a command step runs. The step names it in `runs`, and the definition here holds the program and its limits. `commands` is a map from a command name to its definition.

```yaml
commands:
  export_data: { run: [sh, scripts/export.sh], writes: [exports], timeout: 600 }
```

The table lists the keys of a command. Only `run` is required.

| Key | Type | Meaning |
|---|---|---|
| `run` | command | What runs: the program and its arguments. |
| `writes` | array of area names | What the command can write, in a step that produces `change@1`. |
| `timeout` | integer | The longest the command can run, in seconds. At most the tenant's `limits.step.timeout`. |
| `env` | array of names | The environment variables Daggry can pass to the command. The file holds names, never values. |
| `needs.tools` | array of labels | The tools the command needs, by the labels of `project.tools`. |
| `needs.runner` | string | The runner class the command needs, by its name in the tenant config. |

`runs` on a step is a name, and `run` in a definition is the program. A command that exits with a code other than 0 fails the run. See [A command step](/reference/workflow-schema#a-command-step).

### The form of a command

A command line has one form everywhere: the `run` of a command, a validator or a judge, and each entry of `project.setup`. It is a list of strings. The first is the program, and the rest are its arguments.

No shell reads the list, so no quoting, pipe or variable applies. A command that needs a shell names it: `[sh, -c, "make test > out.txt"]`. The working directory is the workspace root.

## validators

A validator is a command that measures the work. It exists only as an entry in this section, a map from a validator name to its declaration, or as an entry of a catalog. For what a validator is and how a step lists one, see [Validators](/reference/validators).

```yaml
validators:
  test:           { run: [sh, scripts/test.sh], output: junit, output_file: reports/junit.xml, timeout: 600 }
  tlc:            { run: [sh, scripts/tlc.sh], judges: [tla_spec] }
  trace_conforms: { run: [sh, scripts/trace.sh], output: document, reads: [tla_spec] }
```

The table lists the keys of a validator. Only `run` is required.

| Key | Type | Meaning |
|---|---|---|
| `run` | command | What runs. The files it names are protected paths. |
| `output` | string | How Daggry reads the output: `exit-code`, `document` or a tool format. Default `exit-code`. See [Output formats](#output-formats). |
| `output_file` | path | The file the validator writes, relative to the workspace root. Absent: standard output. |
| `role` | label | What the validator looks at, such as `tests`, `lint`, `format`, `types`, `build`, `coverage` or `security`. Default `custom`. |
| `timeout` | integer | The longest the validator can run, in seconds. One that runs longer is stopped and fails. |
| `env` | array of names | The environment variables Daggry can pass to the validator. The file holds names, never values. |
| `needs.tools` | array of labels | The tools the validator needs, by the labels of `project.tools`. |
| `needs.runner` | string | The runner class the validator needs, by its name in the tenant config. |
| `expose` | string | `factory` (the default) or `agent`. See [Who runs a validator](#who-runs-a-validator). |
| `judges` | array of kinds | The kinds this validator decides on. `judges: [tla_spec]`: this decides on the TLA+ spec. Absent: `change@1`. |
| `reads` | array of kinds | More kinds the command needs. The step that lists the validator must consume or produce each (`reads-not-present`). |

The name `project` is reserved: no validator, judge, check, threshold or approver can take it. In `approvals` it stands for the validators of [verification](#verification).

### Output formats

The `output` key says how Daggry reads what a validator reported. Whatever the format, Daggry seals the result in one form, a [measurement](/reference/kinds#evidence-measurement-1). The table lists the values.

| `output` | Daggry reads | The measurement holds |
|---|---|---|
| `exit-code` | The exit code only. | Pass for 0, fail otherwise. No findings. |
| `document` | A [result document](#result-document) the validator writes. | The outcome, findings and metrics of the document. |
| `junit` | A JUnit XML report, in the file that `output_file` names. `output_file` is required. | One finding for each `testcase`. |
| `tap` | Test Anything Protocol, version 13 or 14. | One finding for each test point. |
| `libtest` | The result lines of Rust's test harness, on standard output. | One finding for each result line. |
| `sarif` | A SARIF 2.1.0 document. | One finding for each result: `fail` at level `error`, else `pass`. The metrics `errors` and `warnings`. |

The exit code is always recorded. A report that is missing or does not parse makes the outcome `error`. An `output` that is none of these values, and that the tenant has registered no reader for, refuses the run when it starts.

::: details How the test formats map to findings
In the three test formats, a finding's id is the test's name in the report. The table lists the outcomes.

| Format | `pass` | `fail` | `skip` |
|---|---|---|---|
| `junit` | A `testcase` with no failure. | A `testcase` with a failure or an error. | A skipped `testcase`. |
| `tap` | `ok` | `not ok` | A `SKIP` directive. |
| `libtest` | `test <name> ... ok` | `test <name> ... FAILED` | `test <name> ... ignored` |

The `libtest` reader skips every other line, and the captured output between `failures:` and the next `test result:` line. `cargo test` prints these lines, and any other program can print the same lines.
:::

### Result document

A result document is how a validator reports more than pass or fail. The validator writes it with `output: document`. The table lists its keys.

| Key | Type | Required | Meaning |
|---|---|---|---|
| `format` | string | yes | Always `daggry/result@1`. |
| `outcome` | string | yes | What the validator decided: `pass`, `fail` or `error`. `error` means it could not inspect the workspace, and counts as a fail. |
| `findings` | array | no | What the validator found. |
| `findings[].id` | string | yes | The name of the finding, such as a rule or a test. Two findings can share an id. |
| `findings[].outcome` | string | yes | `pass`, `fail`, `error` or `skip`. |
| `findings[].locator` | string | no | Where the finding is, such as `<path>:<line>`. |
| `findings[].message` | string | yes | Any text. It can be empty. |
| `metrics` | map | no | Numbers the validator measured, from a name to a number. |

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

The outcome is the validator's decision. Findings and metrics explain it and do not change it.

### Who runs a validator

A validator is declared once and can run in two ways. Only the first produces evidence. The table lists the two.

| Use | Where it runs | Evidence |
|---|---|---|
| As an entry of a step's `approvals` | On a clean copy of the last sealed version, as an unprivileged user, after the agent process has ended. | Yes. One sealed measurement. |
| A preview, for a validator with `expose: agent` | In the agent's runner, on its working copy. | Never. A preview seals nothing. |

## verification

The `verification` section says which validators the reserved name `project` stands for in a step's `approvals`. The table lists the keys.

| Key | Type | Meaning |
|---|---|---|
| `verification.canonical` | validator name | Required. The project's canonical validator. The guide calls it the main validator. |
| `verification.also` | array of validator names | Validators that run with the canonical one. |
| `verification.thresholds` | array | Validator thresholds: limits on numbers those validators report. |
| `verification.thresholds[].validator` | validator name | The canonical validator or one in `also`. |
| `verification.thresholds[].read` | string | The number: `exit_code`, `findings`, `findings.<outcome>` or `metrics.<name>`. |
| `verification.thresholds[].min`, `max` | number | The lowest and the highest value that passes. At least one. |

This illustrative section adds a second validator and one validator threshold.

```yaml
verification:
  canonical: test
  also: [line_coverage]
  thresholds:
    - validator: line_coverage
      read: metrics.line_coverage_pct
      min: 80
```

A step that lists `project` in `approvals` runs the canonical validator and each validator in `also`, and Daggry seals one measurement for each. A missed validator threshold is sealed as a failing finding, and the default judge's verdict is then `fail`. See [Threshold findings](/reference/kinds#threshold-findings).

The judges `coverage@1`, `no_regression@1` and `fails_on_baseline@1` read the findings of the canonical validator. They need one with `output: document` or a tool format: a validator with `exit-code` has no findings and covers no criterion.

A validator threshold is not a change threshold. An entry of the top-level [`thresholds`](#thresholds) limits the size and the place of a change.

## judges

The `judges` section holds the project's custom and rubric judges, as a map from a judge name to its declaration. The judges that ship with Daggry need no declaration: the default judge, `coverage@1`, `no_regression@1` and `fails_on_baseline@1`. For what each judge does, see [Judges](/reference/judges).

```yaml
judges:
  plan_size: { run: [node, scripts/judge-plan-size.mjs], judges: [plan@1] }
```

The table lists the keys.

| Key | Used by | Meaning |
|---|---|---|
| `run` | A custom judge | The command. It gets the evidence trail on standard input and writes `outcome`, `findings` and `facts`. See [Custom judge](/reference/judges#custom-judge). |
| `timeout` | A custom judge | The longest the judge can run, in seconds. |
| `rubric` | A rubric judge | The rubric file. A person approves it, and Daggry pins its digest. |
| `engine` | A rubric judge | The name of an engine in the tenant config. |
| `criterion` | A rubric judge | A fixed criterion id of the plan, such as `AC-3`. Required with `rubric`. |
| `judges` | Both | The kinds this judge decides on. `judges: [plan@1]`: this decides on the plan. Absent: the one kind the step produces. |

A declaration has `run`, or `rubric`, `engine` and `criterion`, never both. This is a rubric judge:

```yaml
# a rubric judge
judges:
  plain_language: { rubric: rubrics/plain-language.md, engine: judge_engine, criterion: AC-3 }
```

The word `judges` is used for two things. The section `judges` holds the judges you define. The key `judges` says what one validator, judge or approver decides on. See [What a decider judges](/reference/approvals#what-a-decider-judges).

## checks

A check is a name for a list of validators and judges that you would otherwise repeat on every step. `checks` is a map from a check name to its members, in order.

```yaml
# a check, in a project config
checks:
  docs_ok: [links]
```

A member is a validator or a judge: a bare name of this file, the name `project`, or a published name such as `no_regression@1`. A check has at least one member, and holds no check, no threshold and no approver. It seals nothing of its own. For the rules, see [Checks](/reference/approvals#checks).

## kinds

The `kinds` section defines kinds of the project's own, beside the ones Daggry ships. A step names such a kind in `consumes` and `produces`, and hands its content in as a body. Daggry seals the body in the evidence trail. It is not a file in the workspace.

```yaml
kinds:
  review:   { media: text/markdown }
  tla_spec: { media: text/x-tla }
```

The table lists the keys of a kind.

| Key | Meaning |
|---|---|
| `media` | The media type of the body, such as `text/markdown`. |
| `schema` | A JSON Schema file that describes the body, as a path in the workspace. Daggry checks each body against it. |
| `extends` | The kind this one adds fields to: `spec@1`, `plan@1` or another kind of the project or a catalog. Never `change@1`. |

A kind has `media` or `schema`, never both. A kind with `extends` keeps every field of its base and adds its own: another project defines `migration_plan: { extends: plan@1, schema: schemas/migration-plan.json }`. For the rules, see [Extension kinds](/reference/kinds#extension-kinds).

## thresholds

A threshold is a named limit on the facts of a change. Code decides from the size and the place of the change, with no expression to write. `thresholds` is a map from a threshold name to its limits.

```yaml
thresholds:
  small_docs:    { within: [docs], lines_max: 200, restored_max: 0 }
  no_migrations: { outside: [migrations], else: dba }
```

The keys are `within` and `outside` (area names), `files_max`, `lines_max` and `restored_max` (whole numbers), and `else` (an approver who is asked when the threshold does not hold). A threshold has at least one of the five limits. For what each key means and what Daggry seals, see [Thresholds](/reference/approvals#thresholds).

## approvers

An approver is a name that a workflow can list in `approvals`, bound to a group of people that the tenant defines. It is not a person. `approvers` is a map from an approver name to its entry.

```yaml
approvers:
  product_owner: { group: product_owners, wait: 604800, turns: 5 }
  design_owner:  { group: product_owners, judges: [spec@1, plan@1] }
  maintainer:    { group: maintainers }
  dba:           { group: database_admins }
```

The table lists the keys.

| Key | Required | Meaning |
|---|---|---|
| `group` | yes | A group of the [Tenant config](/reference/tenant-config#people-and-groups). The tenant must allow the group for this workspace. |
| `wait` | no | How long a run waits for this approver, in seconds. It can only lower the tenant's limit. |
| `turns` | no | The most replies an agent can give with no new version while this approver is asked. It can only lower the tenant's limit. |
| `judges` | no | The kinds this approver approves. Absent: the one kind the step produces. |

For how a person is asked and what a reply does, see [Approvers](/reference/approvals#approvers).

## conversation

The `conversation` section says on which channels the thread of a run happens. The workflow never names a channel.

```yaml
conversation:
  via: [github-issue, cli]
```

| Key | Meaning |
|---|---|
| `conversation.via` | The channels, from those the tenant allows in `conversation.allowed`. At least one. The first is the place of record. The others mirror it, and a person can reply on any of them. |

A trigger in the tenant config can set other channels for the runs it starts. See [Triggers](/reference/tenant-config#triggers) and [Comments and approvals](/reference/conversation).

## protect

The `protect` section adds paths to the protected set. Daggry already protects `.daggry/**` and the files that a command's, a validator's or a judge's `run` names. See [Protected paths](/reference/protected-paths).

```yaml
protect:
  paths:
    - "area:style"
    - "templates/**"
```

Each entry of `protect.paths` is a glob or an area, as `area:<name>`. The section only adds: no key removes a path from the protected set, and no `writes` opens one.

## Workspaces and work items

The files use general names, so the same keys describe any sort of work. The table says what each name is for a software project.

| Name | For a software project |
|---|---|
| Workspace | A git repository, named `<owner>/<name>`. |
| Revision | A commit, named by its 40 hex digits. |
| Baseline | The commit a run starts from. |
| Change | The commits a step adds to the run's branch, `daggry/<run-id>`. |
| Work item | An issue, named by its URL. |
| Delivered result | A pull request, opened by `open_pull_request@1`. |
| Accepting a change | The pull request is merged: by a person, or by `merge_pull_request@1` once its `approvals` have passed. |

Other sorts of work use the same names. A handbook or a dataset in a git repository is a workspace, the request to revise it is a work item, and the validators are scripts that measure documents or data instead of tests.

## Where it lives

The table says where the file is read from and who changes it.

| Rule | Detail |
|---|---|
| Path | `.daggry/project.yaml` in the workspace, with `.daggry/specialists/` and `.daggry/workflows/` beside it. |
| Read from | The baseline. Never the working copy of a step. |
| Protected | `.daggry/**` is always protected. A step that edits the file has its edit put back and recorded. |
| Changed by | A person, outside every run. The change applies from the next run whose baseline holds it. |

A lower place can only narrow. The order is platform, tenant config, catalog, project config, workflow file: this file can lower a limit the tenant sets and cannot raise one, and a workflow can narrow what this file allows and cannot widen it. See [Who can narrow what](/reference/tenant-config#who-can-narrow-what).

## Examples

### The example project

This is the project config of `example/shop-web`, the example project of this site. It defines every bare name that the site's example workflows use.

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
  export_data: { run: [sh, scripts/export.sh], writes: [exports], timeout: 600 }
validators:
  test:           { run: [sh, scripts/test.sh], output: junit, output_file: reports/junit.xml, timeout: 600 }
  links:          { run: [sh, scripts/links.sh], output: document }
  export_matches: { run: [sh, scripts/compare-export.sh], output: document }
  tlc:            { run: [sh, scripts/tlc.sh], judges: [tla_spec] }
  trace_conforms: { run: [sh, scripts/trace.sh], output: document, reads: [tla_spec] }
verification:
  canonical: test
judges:
  plan_size: { run: [node, scripts/judge-plan-size.mjs], judges: [plan@1] }
checks:
  docs_ok: [links]
kinds:
  review:   { media: text/markdown }
  tla_spec: { media: text/x-tla }
thresholds:
  small_docs:    { within: [docs], lines_max: 200, restored_max: 0 }
  no_migrations: { outside: [migrations], else: dba }
approvers:
  product_owner: { group: product_owners, wait: 604800, turns: 5 }
  design_owner:  { group: product_owners, judges: [spec@1, plan@1] }
  maintainer:    { group: maintainers }
  dba:           { group: database_admins }
conversation:
  via: [github-issue, cli]
```

The specialists are seven folders beside the file: `product_manager`, `software_architect`, `test_engineer`, `developer`, `code_reviewer`, `technical_writer` and `formal_methods_engineer`.

### A handbook

This workspace holds documents. Its canonical validator reviews every page and writes a result document. A second validator measures citations, and the agent can preview it. One validator threshold limits the reading grade. The approver `document_owner` is the name a workflow lists to ask the document's owners. The file fits the workflow in [Review a document](/guide/how-to/workflow-patterns#review-a-document).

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

validators:
  review:
    run: [sh, scripts/review-handbook.sh]
    role: style
    output: document
    output_file: reports/review.json
    timeout: 300
  citations:
    run: [sh, scripts/check-citations.sh]
    role: citations
    output: document
    expose: agent

verification:
  canonical: review
  also: [citations]
  thresholds:
    - validator: review
      read: metrics.reading_grade
      max: 9

approvers:
  document_owner:
    group: document_owners

conversation:
  via: [github-issue]

protect:
  paths:
    - "area:style"
```

`area:style` protects the house style the validators read. The default protection covers the scripts a `run` names, not the files those scripts read.

### Software project: Rust

`cargo test` prints one result line for each test, and the `libtest` format reads those lines from standard output, so the validator needs no report file. A validator threshold refuses a skipped test. The command `build_release` and the validators `build_ok` and `changelog_format` fit the workflow in [Verify a release](/guide/how-to/workflow-patterns#verify-a-release).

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
    writes: [dist]
    timeout: 1800

validators:
  test:
    run: [cargo, test, --workspace]
    role: tests
    output: libtest
    timeout: 1200
  clippy:
    run: [cargo, clippy, --workspace, --, -D, warnings]
    role: lint
    expose: agent
  build_ok:
    run: [sh, scripts/check-build.sh]
    role: build
    output: document
  changelog_format:
    run: [sh, scripts/check-changelog.sh]
    role: format
    output: document

verification:
  canonical: test
  also: [clippy]
  thresholds:
    - validator: test
      read: findings.skip
      max: 0

approvers:
  release_manager:
    group: release_managers
```

::: details Files that Daggry refuses
The table is a short, representative set.

| Input | Refusal |
|---|---|
| No `format` key, or `format: daggry/project@2` | Missing `format`, or a version Daggry does not know. |
| `validatrs:` at the top level | An unknown key: a misspelt `validators`. |
| `run: sh check.sh --all` | A string. A command is a list: `[sh, check.sh, --all]`. |
| A validator with no `run` | Nothing to run. |
| A validator named `project` | A reserved name. |
| A validator named `licence-terms` | Not a name. A name holds lowercase letters, digits and `_`. |
| `output: report` | An unknown format. The run is refused when it starts. |
| `output_file: /tmp/out.json` | Not a path relative to the workspace root. |
| `env:` with `TOKEN=abc` | Not a variable name. The file holds names, never values. |
| `verification:` with no `canonical`, or with a name `validators` lacks | No canonical validator. |
| A validator threshold with neither `min` nor `max` | A validator threshold needs a limit. |
| A threshold with `else` only: `big: { else: maintainer }` | A threshold needs at least one limit. |
| A kind with `media` and `schema` | A kind has one of the two. |
| A kind with `extends: change@1` | `extends-not-allowed`. Nothing extends a change. |
| A check with no member: `docs_ok: []` | A check has at least one member. |
| A check with the member `human@3` | A check holds no approver. |
| A rubric judge with no `criterion` | A rubric judge names a fixed criterion. |
| An approver with no `group` | An approver is bound to a group. |
| An area and a kind that are both named `docs` | A name used twice. Names are unique across the sections. |
| `protect.paths` with `area:web` where `areas` holds no `web` | No such area. |
:::

## Schemas

The project config and the result document each have a published JSON Schema (draft 2020-12): [daggry-project-v1.json](/schemas/daggry-project-v1.json) and [daggry-result-v1.json](/schemas/daggry-result-v1.json). A schema checks shape only. It does not check that a name exists, such as a validator in `canonical`, an area in `writes` or a member of a check, that a name is used once, or that a validator with `output: junit` has an `output_file`.

::: details Schema: project config
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/project@1",
  "title": "daggry/project@1: the project config",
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
      "const": "daggry/project@1"
    },
    "project": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "name": {
          "$ref": "#/$defs/text"
        },
        "tools": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/label"
          }
        },
        "setup": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/argv"
          }
        },
        "entry_points": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/path"
          }
        }
      }
    },
    "areas": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^[a-z][a-z0-9_]*$": {
          "$ref": "#/$defs/area"
        }
      },
      "description": "Named groups of paths, keyed by area name."
    },
    "commands": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^[a-z][a-z0-9_]*$": {
          "$ref": "#/$defs/command"
        }
      },
      "description": "What a command step's runs can name, keyed by command name."
    },
    "validators": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!project$)[a-z][a-z0-9_]*$": {
          "$ref": "#/$defs/validator"
        }
      },
      "description": "Commands that measure, keyed by validator name. project is reserved."
    },
    "verification": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "canonical": {
          "$ref": "#/$defs/validatorName"
        },
        "also": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/validatorName"
          },
          "uniqueItems": true
        },
        "thresholds": {
          "type": "array",
          "items": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "validator": {
                "$ref": "#/$defs/validatorName"
              },
              "read": {
                "type": "string",
                "pattern": "^(exit_code|findings|findings\\.(pass|fail|error|skip)|metrics\\.[a-z][a-z0-9_]*)$"
              },
              "min": {
                "type": "number"
              },
              "max": {
                "type": "number"
              }
            },
            "required": [
              "validator",
              "read"
            ],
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
            ]
          }
        }
      },
      "required": [
        "canonical"
      ],
      "description": "What the reserved name project stands for."
    },
    "judges": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!project$)[a-z][a-z0-9_]*$": {
          "$ref": "#/$defs/judge"
        }
      },
      "description": "Custom and rubric judges, keyed by judge name."
    },
    "checks": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!project$)[a-z][a-z0-9_]*$": {
          "$ref": "#/$defs/check"
        }
      },
      "description": "Names for lists of validators and judges, keyed by check name."
    },
    "kinds": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^[a-z][a-z0-9_]*$": {
          "$ref": "#/$defs/kind"
        }
      },
      "description": "Extension kinds, keyed by kind name."
    },
    "thresholds": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!project$)[a-z][a-z0-9_]*$": {
          "$ref": "#/$defs/threshold"
        }
      },
      "description": "Limits on the facts of a change, keyed by threshold name."
    },
    "approvers": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true,
        "^(?!project$)[a-z][a-z0-9_]*$": {
          "$ref": "#/$defs/approver"
        }
      },
      "description": "Names a workflow can list in approvals, each bound to a tenant group."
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
            "type": "string",
            "pattern": "^[a-z][a-z0-9-]*$"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The channels of a run's thread, from those the tenant allows, such as github-issue and cli."
        }
      }
    },
    "protect": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "paths": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/pathEntry"
          }
        }
      }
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
      "description": "A name this project defines: a lowercase letter, then lowercase letters, digits and _."
    },
    "publishedName": {
      "type": "string",
      "pattern": "^(?!(evidence|daggry)/)([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*$",
      "description": "A published name, name@N: the platform's or an allowed catalog's."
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
    "validatorName": {
      "type": "string",
      "pattern": "^(?!project$)[a-z][a-z0-9_]*$"
    },
    "pathEntry": {
      "type": "string",
      "minLength": 1,
      "anyOf": [
        {
          "pattern": "^area:[a-z][a-z0-9_]*$"
        },
        {
          "not": {
            "pattern": "^area:"
          }
        }
      ]
    },
    "area": {
      "type": "object",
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
          "minItems": 1
        },
        "role": {
          "$ref": "#/$defs/label"
        },
        "description": {
          "$ref": "#/$defs/text"
        }
      },
      "required": [
        "paths"
      ]
    },
    "approver": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "group": {
          "$ref": "#/$defs/bareName",
          "description": "A group in the tenant config. Any one member can say yes."
        },
        "wait": {
          "type": "integer",
          "minimum": 1,
          "description": "Seconds a run waits for this approver. It can only lower the tenant's limits.wait."
        },
        "turns": {
          "type": "integer",
          "minimum": 1,
          "description": "The most replies with no new version. It can only lower the tenant's limits.turns."
        },
        "judges": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/subjectRef"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The kinds this approver decides on. Absent: the one kind the step produces."
        }
      },
      "required": [
        "group"
      ]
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
      "const": "daggry/result@1"
    },
    "outcome": {
      "enum": [
        "pass",
        "fail",
        "error"
      ]
    },
    "findings": {
      "type": "array",
      "items": {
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
            "minLength": 1
          },
          "outcome": {
            "enum": [
              "pass",
              "fail",
              "error",
              "skip"
            ]
          },
          "locator": {
            "type": "string",
            "minLength": 1
          },
          "message": {
            "type": "string"
          }
        }
      }
    },
    "metrics": {
      "type": "object",
      "propertyNames": {
        "pattern": "^[a-z][a-z0-9_]*$"
      },
      "additionalProperties": {
        "type": "number"
      }
    }
  }
}
```
:::

## Next steps

The list names the pages to read next.

- For how a step lists a validator and when one counts as evidence, see [Validators](/reference/validators).
- For the judges, see [Judges](/reference/judges).
- For everything a step's `approvals` can hold, see [Approvals](/reference/approvals).
- For the tenant's side, including people, groups and which workflows run on a workspace, see [Tenant config](/reference/tenant-config).
- For the paths Daggry always protects, see [Protected paths](/reference/protected-paths).
