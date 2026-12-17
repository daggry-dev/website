# Project config

The project config is one YAML file in the workspace, `.daggry/project.yaml`. It says what is true of one repository: its areas, commands, validators and kinds, and the paths no agent can change. To write your first file, follow [Set up a project](/guide/how-to/set-up-a-project).

Daggry assumes one folder in the workspace, `.daggry/`. In it, Daggry finds this file and the folders `crew/` and `workflows/` by their place. Every other path, inside `.daggry/` or outside it, is one that a config names: Daggry never finds a script, a rubric or a file by its folder or file name. A run reads the file from the baseline, the head of the default branch when the run's pod first starts, and pins what it read in the run lock, the record after the work item. An agent's edit to the file changes nothing for its own run.

The files on this page are illustrative. `engine: coder` names an entry of `engines` in your team config, the coding-agent engine a specialist or a rubric uses.

<ProjectConfigMap />

## The file

The smallest file that lets a workflow list a validator in `approvals` defines one command and one validator.

```yaml
format: daggry/project@1
commands:
  run_tests: { run: [sh, .daggry/scripts/test.sh] }
validators:
  test: { uses: daggry/command, runs: project/run_tests }
```

Only `format` is required. The other keys are optional.

| Key | What it holds |
|---|---|
| `format` | Always `daggry/project@1`. |
| [`image`](#image-and-setup) | The image that every command and setup step runs in. |
| [`setup`](#image-and-setup) | The commands that prepare the workspace. |
| [`catalogs`](#catalogs) | Catalogs that only this project uses. |
| [`areas`](#areas) | Named groups of paths. |
| [`commands`](#commands) | The programs a command step or a command validator runs. Build, test and lint live here. |
| [`services`](#services) | The external services, such as a database, that commands need. |
| [`validators`](#validators) | What decides whether work passes: code, a model or a person, and named lists of them. |
| [`canonical`](#canonical) | The command validator that the shipped validators read. |
| [`kinds`](#kinds) | Kinds of your own, such as `review`. |
| [`protect`](#protect) | Areas that no step can change. |

Two folders beside the file complete it: [`crew/`](#crew) holds the project's crew, and `workflows/` holds its [workflow files](/reference/workflow-schema). Keep every other file that only Daggry uses in the same folder: the scripts that your commands run in `scripts/`, the rubric files of your model validators in `rubrics/`, and the JSON Schema files of your own kinds in `schemas/`. `.daggry/**` is always protected, so no agent can change any of them. A script that your developers or your CI also run stays where the project keeps it, and Daggry protects it too, because a command's `run` names it.

Every key of a section is a name: a lowercase letter, then lowercase letters, digits and `_`. A workflow writes it with the origin `project`, as in `project/developer`. Names are unique across the sections of one project. See [Unique names](/reference/names#unique-names).

The file never says which workflow runs, who is in a group, what starts a run or where a person must always approve, and it holds no credential. The team decides those. See [Team config](/reference/team-config). Every object is closed: a key this page does not define is refused. The file uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

## Image and setup {#image-and-setup}

Say which image your commands run in, and what prepares the workspace before a validator runs.

```yaml
image: docker.io/library/node:22
setup: [project/install]
```

| Key | Type | Meaning |
|---|---|---|
| `image` | image reference | The image that every command and setup step of the project runs in. The image alone holds the tools: the project config lists none. It holds no Daggry software: see [What the image needs, and what Daggry adds](/guide/how-to/prepare-images#what-the-image-needs-and-what-daggry-adds). Absent: the installation's runner image. See [Image references](#image-references). |
| `setup` | array of command references | Commands that prepare the workspace, in order. Daggry runs them in the run's pod when it starts, before the first step, and again in a replacement pod before the interrupted step continues. `HOME` and the tool caches such as `CARGO_HOME` live on the `cache` volume of the pod. Each names a command: `project/<name>` for an entry of [`commands`](#commands), or an entry of a catalog. |

A setup command is a command like any other. It reaches the network like every command, so an install can download packages.

### Image references {#image-references}

An image reference is `<origin>/<name>`, as every reference is. The origin is the registry. Write it as a registry host, such as `ghcr.io/acme/db`, or as the alias of a private registry in your team config, such as `acme/db`. A tag or a `sha256` digest can follow the name: `docker.io/library/postgres:16`. Always write the registry. A Docker Hub image is `docker.io/library/postgres:16`, never `postgres:16`. See [Image references](/reference/names#image-references) for the rule.

Daggry resolves a tag to a digest when the run starts and pins the digest in the run lock. A tag that moves later changes nothing for a run that has started. Pin a `sha256` digest in the reference to fix the image yourself. An image on a registry host is pulled without a credential. An image on a private registry needs an entry in [`registries`](/reference/team-config#registries).

## `catalogs`

Add a catalog that only this project uses, with no change to the team config. A catalog holds what several projects share. See [Catalog](/reference/catalog).

```yaml
catalogs:
  shared: { source: example/crew-catalog, digest: "9f2c0d1e7a3b4c5d6e7f8091a2b3c4d5e6f70812" }
```

| Key | Required | Meaning |
|---|---|---|
| `source` | yes | The workspace that holds the catalog. |
| `digest` | yes | The commit id that the catalog is pinned at, as 40 or 64 lowercase hexadecimal digits. Runs read the catalog at this commit and at no other. |

The key is the alias, and the alias is the origin of the entries: `shared/devgate`. The alias follows the rules of a [team alias](/reference/team-config#catalogs): a name that is not `daggry`, `project` or `catalog`. The catalogs of the team config apply to every project, and these apply to this project only. An alias that the team config already holds refuses the run (`alias-taken`): choose another alias. Daggry checks `digest` when the run's pod first starts and loads the project config, by the rule of the team entry: it must be a commit id, the commit must exist in `source`, and its `.daggry/catalog.yaml` must load. A new digest is a change to a file in `.daggry/`, so a person accepts it. See [Protected paths](/reference/protected-paths#protected-paths).

## `areas`

Give a group of paths a name, so a workflow, a specialist, a command and a validator can refer to a part of the project without knowing its paths. `areas` is a map from an area name to an area.

```yaml
areas:
  app:   { paths: ["src/**"] }
  tests: { paths: ["tests/**"] }
  docs:  { paths: ["docs/**"] }
```

| Key | Type | Required | Meaning |
|---|---|---|---|
| `paths` | array of globs | yes | The paths the area holds. At least one. |
| `description` | string | no | One or two sentences for a reader, person or agent. |

An area on its own grants and limits nothing. These places use an area.

| Who | Where | Written as | Effect |
|---|---|---|---|
| A specialist or a command | `writes` | `project/tests` | A step that this specialist leads, or that runs this command, can write only inside these areas. |
| A workflow step | `freeze`. See [Freeze](/reference/workflow-schema#freeze). | `project/tests` | The whole area is frozen from the end of the step, for the rest of the run. |
| A limit | `in`, `not_in`. See [A limit](/reference/validators#a-limit). | `project/docs` | The limit counts only the changed paths inside, or outside, the areas. |
| The project | `protect`. See [protect](#protect). | `project/docs` | No step can change a path the area holds. |

Areas can overlap. An area that this section lacks is refused: for a step or a specialist, the run is refused when it starts. For how these limits work together, see [What a step can write](/reference/protected-paths#what-a-step-can-write).

## `crew`

The crew is what your project defines to do the work of its agent steps. Each specialist is defined once: who it is, how it works, which engine it runs on and what it can write. An agent step names a specialist in `lead` and holds no instructions of its own. A specialist is a folder, not a key of this file: `.daggry/crew/<name>/`, with an `AGENT.md` and optional skills.

```text
.daggry/
  project.yaml
  crew/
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
engine: coder
skills: [write-tests]
tools: [read, search, edit]
writes: [project/app, project/tests]
timeout: 3600
max_spend: 10
---

You are the developer of this crew. Read the plan and the frozen tests.
Write the work that makes every test pass. Follow the conventions in CONTRIBUTING.md.
Ask in the thread when the plan leaves a choice open.
```

`timeout` and `max_spend` bound every step the specialist leads, in every workflow.

| Setting | Required | Meaning |
|---|---|---|
| `description` | yes | One or two sentences that say what the specialist is for. |
| `engine` | yes | The name of an entry of `engines` in the [Team config](/reference/team-config#engines). |
| `skills` | no | The skills the specialist can use, each a folder under `skills/` with a `SKILL.md`. |
| `tools` | no | The tools the specialist can use. It narrows what the specialist does. The limit that code enforces is `writes`. The values are those the engine module defines. For `daggry/claude-code` they are `read`, `search`, `edit` and `run`, and `run` runs commands. |
| `delegates` | no | Others in the crew that this one can hand part of its step to. |
| `writes` | no | Area references. What the specialist can write, in a step that produces `daggry/change`. In any other step its writes are discarded when the step ends. |
| `timeout` | no | The longest one try of a step can run, in seconds. At most the team's `limits.timeout`. |
| `max_spend` | no | The most one try of a step can spend, as a whole number in the team's `limits.unit`. At most the team's `limits.max_spend`. |

A specialist follows these rules.

- **Instructions say how, the objective says what.** The folder describes how this specialist always works. The run supplies the task: its objective, sealed when the run starts.
- **The workflow names the lead.** Whether the lead works alone, uses a subagent or hands part of the step to a delegate is the specialist's own business. The workflow never sees it, and every record still carries the lead's name.
- **`project/developer` is always this folder.** `lead: project/developer` is `.daggry/crew/developer/` of the project. `lead: org/developer` is a specialist of the catalog `org`, in a folder of the same form. See [The origin rule](/reference/names#the-origin-rule) and [Catalog](/reference/catalog).
- **No agent can change a specialist.** Daggry reads the folder from the baseline, and `.daggry/**` is always protected. A specialist cannot rewrite its own `AGENT.md` or a skill during a run. A change takes effect in the next run, once a person has accepted it into the workspace. See [Protected paths](/reference/protected-paths#protected-paths).
- **The trail names the specialist.** The run lock pins each specialist a run uses, with the digest of its whole folder: `AGENT.md` and every skill. Every record an agent step seals carries the specialist's reference (`project/developer`) and that digest. See [Stamped keys](/reference/envelope#stamped-keys).

## `commands`

A command is a program, defined once. A command step names it in `runs`, and so does a command validator. `commands` is a map from a command name to its definition. Write the reference `project/<name>`.

How to build, test and lint the project is defined here and nowhere else. A workflow holds only the reference, such as `runs: project/build`. Use the names `build`, `test` and `lint` for these commands, and add others, such as `export_data`, as the project needs them. A command and a validator cannot share a name, so name a validator for what it decides, such as `tests_pass`. Daggry and the agents of your crew find the commands of the project in this section, so a command that is not here is not part of how the project is built or checked.

```yaml
commands:
  export_data: { run: [sh, .daggry/scripts/export.sh], writes: [project/exports], timeout: 600 }
```

Only `run` is required.

| Key | Type | Meaning |
|---|---|---|
| `run` | command | What runs: the program and its arguments. The files it names are protected paths, wherever they are. |
| `writes` | array of area references | What the command can write, in a step that produces `daggry/change`. Ignored when a validator runs the command. |
| `timeout` | integer | The longest the command can run, in seconds. At most the team's `limits.timeout`. A command that runs longer is stopped: in a step, the step fails; in a validator, the measurement is `fail`. |
| `env` | array of names | The secrets that the command receives, as names of variables in the control plane's environment. The file holds names, never values. See [Secrets](#secrets). |

`runs` is a reference, and `run` is the program. A command that exits with a code other than 0 fails its step. See [A command step](/reference/workflow-schema#a-command-step). A validator that needs another timeout names another command.

### Environment variables {#environment-variables}

Daggry sets three `DAGGRY_` variables for a command. They hold paths, never secrets. It also sets `HOME` and `CARGO_HOME` to directories on the `cache` volume. Every other variable comes from the image's own environment, so `PATH` and the other tool homes of the image stay as the image sets them.

| Variable | Holds | Set for |
|---|---|---|
| `$DAGGRY_WORK_ITEM` | The path of a JSON file with the work item: objective, author, tier and trigger. | Every command |
| `$DAGGRY_ARTIFACTS` | The path of a directory with one file for each kind the step reads, named by the kind. A command step that hands in a kind that is not a change writes the file `<kind>` here. | Every command in a step or a validator |
| `$DAGGRY_CATALOG` | The path of the catalog's files, read-only. | A command of a catalog |

A variable of the control plane reaches a command only when `env` names it.

### Secrets {#secrets}

A command gets the variables its `env` names, with the values of the control plane. Nothing else. Use it for a private package token that `setup` or a test needs.

```yaml
commands:
  install: { run: [npm, ci], env: [NPM_TOKEN] }
```

`NPM_TOKEN` is a variable of the control plane, set at install time. See [Secrets](/reference/helm-chart#secrets). A name that is not set, or that starts with `DAGGRY_` or is an engine or registry `credential`, refuses the run at the first pod start (`secret-unavailable`). Three things follow.

- **An agent can read a secret of a command that it runs.** With open egress it can send the secret to any host. Name a secret on a `setup` command only, which runs before the agent step of the pod. Validator commands run code that the agent wrote, so name no secret on them. The runner starts the commands that an agent runs itself with no secret that is not named on them.
- **Daggry does not scrub output.** A command must not print a secret, and a secret in a report is sealed with it.
- **Every project of the team can name any variable.** No setting limits a project to some of them.

### The form of a command

A command line has one form: the `run` of a command. It is a list of strings. The first is the program, and the rest are its arguments.

No shell reads the list, so no quoting, pipe or variable applies. A command that needs a shell names it: `[sh, -c, "make test > out.txt"]`. The working directory is the workspace root.

## `services` {#services}

Declare the external services that your commands need, such as a database, a cache or a queue. A workflow never mentions a service: you declare it here, and Daggry starts the services of a run in its pod.

```yaml
services:
  db:
    image: docker.io/library/postgres:16
    ready: [pg_isready, -U, test]
    env: { POSTGRES_USER: test, POSTGRES_PASSWORD: test, POSTGRES_DB: app }
commands:
  test: { run: [sh, .daggry/scripts/test.sh] }
```

`image` names the image of the service. See [Set up a project](/guide/how-to/set-up-a-project#add-a-service) for the whole example.

| Key | Type | Required | Meaning |
|---|---|---|---|
| `image` | image reference | yes | The image of the service, such as `docker.io/library/postgres:16` or `acme/db` for a private registry. See [Image references](#image-references). |
| `ready` | command | yes | The program that tells Daggry the service is ready, as an argv array. It runs inside the service container as a readiness probe, and the service is ready when it exits with 0. |
| `ready_timeout` | integer | no | The longest Daggry waits for every service to be ready, in seconds, from 1 to 600. Absent: 60. |
| `env` | map | no | The environment variables of the service container, as plain values that the repository declares, such as a throwaway test password. Never put a secret here: the file is public to everyone who can read the repository. |

How a service runs:

- **Beside the commands.** Each service runs as a sidecar container in the pod of the run, with its own entrypoint. Daggry does not change the image. Commands reach it on `localhost`, at the port the image listens on, such as 5432 for Postgres. Daggry sets no variable for it: the script of the command holds the address, for example `postgresql://test:test@localhost:5432/app`. Services share `localhost`, so each one needs a port of its own.
- **Started with the first command, kept for the run.** Daggry starts the services when the first command of the run runs, a `setup` command included, and keeps them until the run ends. Commands share the services, so the project resets state itself, for example by running migrations in `setup`. A service restarts only when its pod does, and then it is empty.
- **Ready before the command.** The runner starts a command only when every service is ready. The wait does not count against the `timeout` of a command.
- **`error` when a service is not ready.** If a service does not become ready within `ready_timeout`, the command ends with the outcome `error`, not `fail`: Daggry could not run the work. The pod ends and Daggry replaces it, which costs one pod start and no attempt. See [Pod starts](/reference/workflow-rules#pod-starts).

A service has no volumes, no networks of its own and no dependency on another service. A service name is a name like any other in the project config. See [Unique names](/reference/names#unique-names).

## `validators`

A validator decides whether the work passes. The only difference is who does it: code, a model under a rubric that a person approved, or a person. `validators` is a map from a validator name to its declaration, or to a list of validators. A workflow lists the references in `approvals`. For what each validator decides and how a step passes, see [Validators](/reference/validators).

The key `uses` names the module, and the entry has the keys of that module and no others.

```yaml
validators:
  test:           { uses: daggry/command, runs: project/run_tests, report: junit, report_file: reports/junit.xml }
  tlc:            { uses: daggry/command, runs: project/run_tlc, subjects: [project/tla_spec] }
  plain_language: { uses: daggry/rubric, rubric: .daggry/rubrics/plain-language.md, engine: coder, criterion: AC-3 }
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

### Report formats {#report-formats}

The `report` key says how Daggry reads what a command validator reported. The command writes its report to `report_file`, or to standard output when `report_file` is absent, and the runner reads it. Whatever the format, Daggry seals the result in one form, a [measurement](/reference/kinds#daggry-measurement).

| `report` | Daggry reads | The measurement holds |
|---|---|---|
| `exit-code` | The exit code only. | Pass for 0, fail otherwise. No findings. |
| `document` | A [result document](#result-document) the command writes. | The outcome, findings and metrics of the document. |
| `junit` | A JUnit XML report, in the file that `report_file` names. `report_file` is required. | One finding for each `testcase`. |
| `tap` | Test Anything Protocol, version 13 or 14. | One finding for each test point. |
| `sarif` | A SARIF 2.1.0 document. | One finding for each result: `fail` at level `error`, else `pass`. The metrics `errors` and `warnings`. |
| `cobertura` | A Cobertura XML coverage report, in the file that `report_file` names. `report_file` is required. | No findings. The metrics `line_coverage` and `branch_coverage`, whole percentages from 0 to 100 (the `line-rate` and `branch-rate` of the report times 100, rounded down). A report with no branch rate gives no `branch_coverage`. |

The exit code is always recorded. A non-zero exit is `fail`, whatever the report holds. After exit 0, a report that is missing or does not parse makes the outcome `error`: see [Reruns and flaky tests](/reference/validators#reruns-and-flaky-tests). A `report` that is none of these values is refused when the file is read.

The list is closed. A format is in it only because Daggry ships a parser for it, and the list holds documented formats that tools in several stacks write. To read a number of a `cobertura` report, use a [limit](/reference/validators#a-limit) with `fact: metrics.line_coverage`.

::: details How the test formats map to findings
In the two test formats, a finding's id is the test's name in the report. For `junit` it is `classname.name`, and `name` alone when the `testcase` has no `classname`.

| Format | `pass` | `fail` | `skip` |
|---|---|---|---|
| `junit` | A `testcase` with no failure. | A `testcase` with a failure or an error. | A skipped `testcase`. |
| `tap` | `ok` | `not ok` | A `SKIP` directive. |
:::

### Result document

A result document is how a command reports more than pass or fail. The command writes it when its validator has `report: document`.

| Key | Type | Required | Meaning |
|---|---|---|---|
| `format` | string | yes | Always `daggry/result@1`. |
| `outcome` | string | yes | What the command decided: `pass`, `fail` or `error`. `error` means the command could not do its job: Daggry replaces the pod, which costs one pod start and no attempt. A command that ran and found a problem reports `fail`. |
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

A command validator is declared once and can run in two ways. Only the first produces evidence. It runs on the sealed change and reads the caches that `setup` filled. Install what a validator needs in `setup`.

| Use | Where it runs | Evidence |
|---|---|---|
| As an entry of a step's `approvals` | On the tree of the last sealed change, in the run's pod, after the agent step has ended. | Yes. One sealed measurement. |
| A preview, for a validator with `preview: true` | In the run's pod, on the agent's working copy. | Never. A preview seals nothing. |

To run the same validators on your own machine before you push, use [`daggry check`](/reference/cli#daggry-check). To run them on a run that has ended, with the validators as they are now, use [`daggry recheck`](/reference/cli#daggry-recheck). Neither is evidence.

## `canonical`

Name the command validator that the shipped validators `daggry/coverage`, `daggry/no_regression` and `daggry/fails_on_baseline` read. Set it to a reference of a validator in `validators`.

```yaml
canonical: project/test
```

Point `canonical` at a fast subset of your tests. Daggry runs the canonical validator on every try, and once on the change of the test step for the red proof, which holds one `red` measurement for each criterion. Put slow suites in a validator of their own.

The shipped validators read the findings of the canonical validator. To use `daggry/coverage` or `daggry/no_regression`, give the canonical validator `report: document` or a tool format: a validator with `exit-code` has no findings and covers no criterion.

A limit on a number that a validator reports is a limit with `of`, listed after that validator. See [A limit](/reference/validators#a-limit).

## Kinds of your own {#kinds}

Define kinds of your own, beside the ones Daggry ships. A step names such a kind in `consumes` and `produces`, as `project/review`, and hands its content in as a body. Daggry seals the body in the evidence trail. It is not a file in the workspace.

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

A kind has `media` or `schema`, never both. A kind with `extends` keeps every field of its base and adds its own: another project defines `migration_plan: { extends: daggry/plan, schema: .daggry/schemas/migration-plan.json }`. For the rules, see [Kinds of your own](/reference/kinds#kinds-of-your-own).

## `protect`

Add areas to the protected set. Daggry already protects `.daggry/**` and the files that a command's `run` names. See [Protected paths](/reference/protected-paths).

```yaml
protect: [project/style]
```

`protect` is a list of area references. To protect a path, define an area for it in [`areas`](#areas). The section only adds: no key removes a path from the protected set, and no `writes` opens one.

### What to protect

Daggry protects the script a command names and not the files the script reads. Protect the files that decide what "pass" means. Leave out a file that a feature must change, and ask a person with a limit that has `else`. See [A sensitive file that a feature may change](/reference/protected-paths#enforcement).

| Stack | Protect | Leave writable |
|---|---|---|
| Node | The test runner config (`jest.config.*`, `vitest.config.*`), `tsconfig.json`, the lint config, `.npmrc`, and the CI workflow files. | `package.json` and the lock file, in an area such as `manifests`, which a feature changes to add a dependency. Keep the test command in a protected script, and put the area under a limit with `else`. |
| Python | `pytest.ini`, `tox.ini`, every `conftest.py`, `.coveragerc`, the lint and type config, and the CI workflow files. | `pyproject.toml` and the lock file, in an area such as `manifests`, which a feature changes to add a dependency. Keep the test command in a protected script, and put the area under a limit with `else`. |
| Java | The build scripts that decide what a pass means, the test config and the CI workflow files. | `pom.xml` or `build.gradle` and the lock file, in an area such as `manifests`, with the same limit. |

A config that lives inside a writable manifest, such as the `scripts` or `jest` key of `package.json`, or the `[tool.pytest.ini_options]` table of `pyproject.toml`, is not protected. Move it to a file of its own, and protect that file. A `conftest.py` can sit in any folder, so protect all of them with `**/conftest.py`. The limit: no run can then add one, so keep shared test fixtures in an ordinary module under `tests/`.

A dependency is added in one of two ways: a specialist changes the manifest and the lock file, or a person opens a pull request first. `setup` runs when the pod starts, before the first step, so a dependency that a step adds shows in the diff of the pull request as a changed lock file. See [Protected paths](/reference/protected-paths#enforcement).

## Workspaces and work items

The files use general names, so the same keys describe any sort of work.

| Name | For a software project |
|---|---|
| Workspace | A git repository, named `<owner>/<name>`. |
| Revision | A commit, named by its 40 hex digits. |
| Baseline | The head of the default branch when the run's pod first starts, for every trigger. The run lock seals its commit id. |
| Change | The commits a step adds to the run's branch, `daggry/<run-id>`. |
| Work item | An issue, named by its URL. |
| Delivered result | A pull request, opened by `daggry/open_pull_request`. |
| Accepting a change | The pull request is merged: by a person, or by `daggry/merge_pull_request` once its `approvals` have passed. |

Other sorts of work use the same names. A handbook or a dataset in a git repository is a workspace, the request to revise it is a work item, and the validators are scripts that measure documents or data instead of tests.

## Where it lives

| Rule | Detail |
|---|---|
| Path | `.daggry/project.yaml` in the workspace. The folders beside it are in [The file](#the-file). |
| Read from | The baseline. Never the working copy of a step. |
| Protected | `.daggry/**` is always protected. A step that edits the file has its edit put back and recorded. |
| Checked | The shape when Daggry reads the file, and every reference when a run starts. See [When each check runs](/reference/names#when-each-check-runs). |
| Changed by | A person, through an ordinary pull request, outside every run. The next run reads it from the default branch. |

A lower place can lower a limit and never raise it. See [What a lower place can narrow](/reference/team-config#what-a-lower-place-can-narrow).

## Examples

### The example project

This is the project config of `example/shop-web`, the example project of the guide. It defines every name that the workflows of that project use.

```yaml
format: daggry/project@1
image: docker.io/library/node:22
setup: [project/install]
areas:
  app:        { paths: ["src/**"] }
  tests:      { paths: ["tests/**"] }
  docs:       { paths: ["docs/**"] }
  exports:    { paths: ["exports/**"] }
  migrations: { paths: ["db/migrations/**"] }
commands:
  install:           { run: [npm, ci], env: [NPM_TOKEN] }
  run_tests:         { run: [sh, .daggry/scripts/test.sh], timeout: 600 }
  scan_links:        { run: [sh, .daggry/scripts/links.sh] }
  export_data:       { run: [sh, .daggry/scripts/export.sh], writes: [project/exports], timeout: 600 }
  compare_export:    { run: [sh, .daggry/scripts/compare-export.sh] }
  run_tlc:           { run: [sh, .daggry/scripts/tlc.sh] }
  trace_conformance: { run: [sh, .daggry/scripts/trace.sh] }
validators:
  test:             { uses: daggry/command, runs: project/run_tests, report: junit, report_file: reports/junit.xml }
  links:            { uses: daggry/command, runs: project/scan_links, report: document }
  export_matches:   { uses: daggry/command, runs: project/compare_export, report: document }
  tlc:              { uses: daggry/command, runs: project/run_tlc, subjects: [project/tla_spec] }
  trace_conforms:   { uses: daggry/command, runs: project/trace_conformance, report: document, reads: [project/tla_spec] }
  no_skips:         { uses: daggry/limit, of: project/test, fact: findings.skip, max: 0 }
  docs_only:        { uses: daggry/limit, fact: files, not_in: [project/docs], max: 0 }
  small_change:     { uses: daggry/limit, fact: lines, max: 200 }
  nothing_restored: { uses: daggry/limit, fact: restored, max: 0 }
  no_migrations:    { uses: daggry/limit, fact: files, in: [project/migrations], max: 0, else: project/dba }
  product_owner:    { uses: daggry/human, group: product_owners, wait: 604800 }
  design_owner:     { uses: daggry/human, group: product_owners, subjects: [daggry/spec, daggry/plan] }
  maintainer:       { uses: daggry/human, group: maintainers }
  dba:              { uses: daggry/human, group: database_admins }
  core:             [project/test, project/no_skips]
  docs_ok:          [project/links, project/docs_only, project/small_change, project/nothing_restored]
canonical: project/test
kinds:
  review:   { media: text/markdown }
  tla_spec: { media: text/x-tla }
```

`.daggry/crew/` holds a crew of seven: `product_manager`, `software_architect`, `test_engineer`, `developer`, `code_reviewer`, `technical_writer` and `formal_methods_engineer`.

### A handbook

This workspace holds documents. Its canonical validator reviews every page and writes a result document. A second validator measures citations, and the agent can preview it. A limit on the reading grade sits in the list `core`. A workflow lists the validator `project/document_owner` to ask the document's owners. The file fits the workflow in [Review a document](/guide/how-to/workflow-patterns#review-a-document).

```yaml
format: daggry/project@1

image: docker.io/pandoc/core:3.5

areas:
  handbook:
    paths: ["handbook/**"]
    description: One Markdown page for each policy.
  style:
    paths: ["style/**"]

commands:
  review_handbook:
    run: [sh, .daggry/scripts/review-handbook.sh]
    timeout: 300
  scan_citations:
    run: [sh, .daggry/scripts/scan-citations.sh]

validators:
  review:
    uses: daggry/command
    runs: project/review_handbook
    report: document
    report_file: reports/review.json
  citations:
    uses: daggry/command
    runs: project/scan_citations
    report: document
    preview: true
  grade_ok:
    uses: daggry/limit
    of: project/review
    fact: metrics.reading_grade
    max: 9
  document_owner:
    uses: daggry/human
    group: document_owners
  core: [project/review, project/citations, project/grade_ok]

canonical: project/review

protect: [project/style]
```

`project/style` protects the house style the commands read. The default protection covers the scripts a `run` names, not the files those scripts read.

### Software project: Python

`pytest` writes a JUnit report. The area `config` holds the files that decide what a pass means, and `protect` lists it. `pyproject.toml` and the lock file are in the area `manifests`, which stays writable because a feature adds dependencies there. The validator `test` reruns the command up to twice after a fail, and a finding that passes on a rerun is marked `flaky`. `setup` installs from the lock file.

```yaml
format: daggry/project@1

image: ghcr.io/astral-sh/uv:python3.12-bookworm

setup: [project/sync]

areas:
  src:    { paths: ["src/**"] }
  tests:  { paths: ["tests/**"] }
  config: { paths: ["pytest.ini", "tox.ini", ".coveragerc", "**/conftest.py", "ruff.toml"] }
  manifests: { paths: ["pyproject.toml", "uv.lock"] }

commands:
  sync:       { run: [uv, sync, --frozen] }
  run_pytest: { run: [sh, .daggry/scripts/test.sh], timeout: 900 }

validators:
  test:
    uses: daggry/command
    runs: project/run_pytest
    report: junit
    report_file: reports/junit.xml
    reruns: 2
  no_skips: { uses: daggry/limit, of: project/test, fact: findings.skip, max: 0 }
  core: [project/test, project/no_skips]

canonical: project/test

protect: [project/config]
```

`.daggry/scripts/test.sh` runs `uv run --frozen --no-sync pytest --junitxml=reports/junit.xml`. `.daggry/**` protects the script, as it protects every file in the folder. A workflow lists the shipped validator `daggry/no_regression` after `project/core`, so that it reads the measurement of `project/test` before it. To add a code-coverage floor, define a second command that writes a Cobertura report, a validator with `report: cobertura`, and a limit on `metrics.line_coverage`: one command gives one report.

### Software project: Rust

The `ci` profile of `cargo nextest` writes a JUnit report, and the `junit` format reads it from `report_file`. A limit refuses a skipped test. The command `build_release` and the validators `build_ok` and `changelog_format` fit the workflow in [Verify a release](/guide/how-to/workflow-patterns#verify-a-release).

```yaml
format: daggry/project@1

image: docker.io/library/rust:1.90

areas:
  crates:
    paths: ["crates/**"]
  dist:
    paths: ["dist/**"]
  changelog:
    paths: ["CHANGELOG.md"]

commands:
  build_release:
    run: [sh, .daggry/scripts/build-release.sh]
    writes: [project/dist]
    timeout: 1800
  cargo_test:
    run: [cargo, nextest, run, --workspace, --profile, ci]
    timeout: 1200
  cargo_clippy:
    run: [cargo, clippy, --workspace, --, -D, warnings]
  scan_build:
    run: [sh, .daggry/scripts/scan-build.sh]
  scan_changelog:
    run: [sh, .daggry/scripts/scan-changelog.sh]

validators:
  test:
    uses: daggry/command
    runs: project/cargo_test
    report: junit
    report_file: target/nextest/ci/junit.xml
  clippy:
    uses: daggry/command
    runs: project/cargo_clippy
    preview: true
  build_ok:
    uses: daggry/command
    runs: project/scan_build
    report: document
  changelog_format:
    uses: daggry/command
    runs: project/scan_changelog
    report: document
  no_skips:
    uses: daggry/limit
    of: project/test
    fact: findings.skip
    max: 0
  release_manager:
    uses: daggry/human
    group: release_managers
  core: [project/test, project/clippy, project/no_skips]

canonical: project/test
```

::: details Files that Daggry refuses
Daggry refuses these files, among others.

| Input | Refusal |
|---|---|
| No `format` key, or `format: daggry/project@2` | Missing `format`, or a version Daggry does not know. |
| `validatrs:` at the top level | An unknown key: a misspelt `validators`. |
| A command with `run: sh .daggry/scripts/test.sh --all` | A string. A command is a list: `[sh, .daggry/scripts/test.sh, --all]`. |
| A validator with `run: [sh, .daggry/scripts/test.sh]` | An unknown key. `run` belongs in `commands`, and a validator names the command in `runs`. |
| `uses: daggry/command` with no `runs` | Nothing to run. |
| A validator with `uses: daggry/tester` | An unknown module. |
| A validator with `uses: project/command` | Schema. `uses` names a module of `daggry`. |
| `runs: export_data` or `lead: developer` | Schema. A reference has an origin: `project/export_data`. |
| A key `project/run_tests` in `commands` | Schema. A defining key is a plain name. |
| A validator named `licence-terms` | Not a name. A name holds lowercase letters, digits and `_`. |
| `report: lcov` | Schema. `report` is one of the formats in [Report formats](#report-formats). |
| `report_file: /tmp/out.json` | Not a path relative to the workspace root. |
| A command with `env:` that holds `TOKEN=abc` | Not a variable name. The file holds names, never values. |
| `canonical:` with a reference that `validators` lacks | No such validator. |
| A limit with neither `min` nor `max` | A limit needs a bound. |
| A limit with `else` only: `{ uses: daggry/limit, fact: files, else: project/maintainer }` | A limit needs `min` or `max`. |
| A limit with `of: project/test` and `fact: lines` | `of` is for a measurement fact only. |
| A limit with `in` and `not_in` | Use one of the two. |
| A limit with `else` that names a validator that is not a person validator | `wrong-sort`. |
| A list with no member: `docs_ok: []` | A list has at least one member. |
| A list that contains itself | `cycle`. |
| A kind with `media` and `schema` | A kind has one of the two. |
| A kind with `extends: daggry/change` | `extends-not-allowed`. Nothing extends a change. |
| An area and a kind that are both named `docs` | A name used twice. Names are unique across the sections. |
| `protect: [project/web]` where `areas` holds no `web` | No such area. |
| `protect: ["templates/**"]`, a glob | Schema. `protect` lists areas: `project/templates`. |
| `project:` at the top level, or `role:` on an area | Schema. The file has no `project` section and no `role`. |
| `setup: [[npm, ci]]`, an inline command | Schema. `setup` lists command references: `[project/install]`. |
| `in: [docs]` on a limit | Schema. An area has an origin and is the project's: `project/docs`. |

The schema checks shape only. The loader refuses the rows that name an error code or a reference that matches nothing: a `canonical` that names a validator `validators` lacks, a name used twice, a list that contains itself, an `else` that is not a person validator and an area that `protect` names and `areas` does not define. It refuses a project `catalogs` alias that the team config already holds (`alias-taken`), and an image whose registry alias is not in the team config (`unknown-origin`). For when each check runs, see [When each check runs](/reference/names#when-each-check-runs).
:::

## Schemas

The project config and the result document each have a published JSON Schema (draft 2020-12): [daggry-project-v1.json](/schemas/daggry-project-v1.json) and [daggry-result-v1.json](/schemas/daggry-result-v1.json). A schema checks shape only. It does not check that a reference matches a definition, such as a validator in `canonical`, an area in `writes` or a member of a list, that a name is used once or that a list does not contain itself.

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
  "properties": {
    "format": {
      "const": "daggry/project@1",
      "description": "Always daggry/project@1."
    },
    "image": {
      "$ref": "#/$defs/imageReference",
      "description": "The runner image for the project's commands and setup. It holds every tool they need. Absent: the installation's runner image."
    },
    "setup": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/reference"
      },
      "description": "Commands that prepare the workspace, as references such as project/install, in order. Daggry runs them when the run's pod starts and again in a replacement pod."
    },
    "catalogs": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/catalog"
      },
      "propertyNames": {
        "$ref": "#/$defs/alias"
      },
      "description": "Catalogs that only this project uses, keyed by alias. The alias is the origin of the entries of the catalog. An alias that the team config already holds refuses the run."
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
    "services": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/service"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "The external services the project's commands need, such as a database, keyed by service name. Daggry starts every service as a sidecar of the run's pod, when the first command runs, and keeps it for the run."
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
    "canonical": {
      "$ref": "#/$defs/reference",
      "description": "The command validator that daggry/coverage, daggry/no_regression and daggry/fails_on_baseline read."
    },
    "kinds": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/kind"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Kinds of your own, keyed by kind name."
    },
    "protect": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/areaReference"
      },
      "minItems": 1,
      "uniqueItems": true,
      "description": "Areas, as project/name. Every path of each area is protected: no step can change it, beside the paths Daggry protects itself."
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
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the team config."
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
            "pattern": "^daggry/(agent|command|open_pull_request|merge_pull_request|revert|rubric|limit)$"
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
    "area": {
      "type": "object",
      "required": [
        "paths"
      ],
      "additionalProperties": false,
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
          "description": "The longest the command can run, in seconds. Absent: the team's limits.timeout. It can only lower that limit."
        },
        "env": {
          "type": "array",
          "items": {
            "type": "string",
            "pattern": "^[A-Za-z_][A-Za-z0-9_]*$"
          },
          "uniqueItems": true,
          "description": "The names of variables of the control plane's environment that Daggry passes to the command, with their values. The file holds names, never values. A name that starts with DAGGRY_, or that an engine or a registry uses for its credential, is refused."
        }
      },
      "description": "One command."
    },
    "service": {
      "type": "object",
      "required": [
        "image",
        "ready"
      ],
      "additionalProperties": false,
      "properties": {
        "image": {
          "$ref": "#/$defs/imageReference",
          "description": "The image of the service, such as docker.io/library/postgres:16 or acme/db."
        },
        "ready": {
          "$ref": "#/$defs/argv",
          "description": "The command that tells Daggry the service is ready, as an argv array. It runs inside the service container as a readiness probe, and the service is ready when it exits with 0."
        },
        "ready_timeout": {
          "type": "integer",
          "minimum": 1,
          "maximum": 600,
          "description": "The longest Daggry waits for every service to be ready, in seconds. A service that is not ready in time ends the command with the outcome error. Absent: 60."
        },
        "env": {
          "type": "object",
          "additionalProperties": {
            "type": "string"
          },
          "propertyNames": {
            "pattern": "^[A-Za-z_][A-Za-z0-9_]*$"
          },
          "description": "Environment variables of the service container, as plain values that the repository declares. It is not a place for secrets."
        }
      },
      "description": "One service."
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
        },
        "reruns": {
          "type": "integer",
          "minimum": 0,
          "maximum": 5,
          "description": "Extra runs after a fail: up to this many. A pass in any run is a pass. Every run is sealed, and a finding that passed on a rerun is marked flaky. Absent: 0."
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
          "description": "The engine that answers: a name in engines of the team config."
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
    "humanValidator": {
      "type": "object",
      "required": [
        "uses"
      ],
      "additionalProperties": false,
      "properties": {
        "uses": {
          "const": "daggry/human"
        },
        "group": {
          "$ref": "#/$defs/name",
          "description": "The group that is asked: a name in groups of the team config. Any one member can say yes. Absent: the team's default_group."
        },
        "wait": {
          "type": "integer",
          "minimum": 1,
          "description": "The longest a run waits for the group, in seconds. Absent: the team's limits.wait. It can only lower it."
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
    },
    "alias": {
      "allOf": [
        {
          "$ref": "#/$defs/name"
        },
        {
          "not": {
            "enum": [
              "daggry",
              "project",
              "catalog"
            ]
          }
        }
      ],
      "description": "An alias: a name that is not daggry, project or catalog. It is the origin of the entries of a catalog."
    },
    "catalog": {
      "type": "object",
      "required": [
        "source",
        "digest"
      ],
      "additionalProperties": false,
      "properties": {
        "source": {
          "$ref": "#/$defs/text",
          "description": "The workspace that holds the catalog."
        },
        "digest": {
          "type": "string",
          "pattern": "^([0-9a-f]{40}|[0-9a-f]{64})$",
          "description": "The commit id of the catalog's workspace that the catalog is pinned at. Runs read the catalog at this commit and at no other."
        }
      },
      "description": "One catalog."
    },
    "imageReference": {
      "type": "string",
      "pattern": "^[a-z0-9]([a-z0-9.-]*[a-z0-9])?(:[0-9]+)?/[a-z0-9]+([._-][a-z0-9]+)*(/[a-z0-9]+([._-][a-z0-9]+)*)*(:[A-Za-z0-9_][A-Za-z0-9_.-]{0,127})?(@sha256:[0-9a-f]{64})?$",
      "description": "An image reference, origin/name. The origin is a registry host such as ghcr.io, or an alias of a registry in the team config. A tag or a sha256 digest can follow the name. Always write the registry: docker.io/library/postgres:16, never postgres:16."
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
  "description": "What a command validator with report document writes: an outcome, and the findings and metrics behind it.",
  "type": "object",
  "required": [
    "format",
    "outcome"
  ],
  "additionalProperties": false,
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
