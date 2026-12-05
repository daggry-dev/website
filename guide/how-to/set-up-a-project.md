# Set up a project

Daggry measures work against the rules your repository gives it.
The project config is the file `.daggry/project.yaml`, with folders beside it. It says how the project is measured, who is on its team, which paths have a name and which paths no agent can change.
You set up a project once, and add to it when a workflow needs a new name.

Daggry uses only what `.daggry/` names: it never looks for a script by folder or file name. A run reads `.daggry/` from the version of the workspace it started from and seals what your validators report, so the evidence trail shows which rule each result was measured against.

The files on this page are illustrative. `<engine>` stands for the name of a coding-agent engine your installation provides.

## Write the project config

Start with the smallest file that is useful. It defines one command and one validator that runs it, puts the validator in the list `core`, and names it the canonical validator. To use `daggry/coverage` and `daggry/no_regression`, which read the canonical validator's measurements, give it `output: document` or a tool format: see [Add a validator](/guide/how-to/add-a-validator). In a workflow, `project/core` stands for the validators that list holds: here, this one.

1. Write the script `scripts/test.sh`. It exits with 0 when the work is good.
2. Create `.daggry/project.yaml`. `commands.run_tests` names the script, `validators.test` makes it a validator, and `verification.canonical` picks it as the canonical validator.

   ```yaml
   format: daggry/project@1
   commands:
     run_tests: { run: [sh, scripts/test.sh] }
   validators:
     test:    { uses: daggry/command, runs: project/run_tests }
     core:    [project/test]
   verification:
     canonical: project/test
   ```

3. Commit both files. The next run uses them.

From the next run, a step that lists `project/core` in its `approvals` runs the validators of that list on a clean copy of the work. Daggry seals what a command validator reports as a measurement, and the validator passes when the outcome is `pass`. To report more than pass or fail, see [Add a validator](/guide/how-to/add-a-validator).

<FileTree kind="project" />

Put the project config, a workflow and a specialist under `.daggry/`, and the validator script in the repository.

## Add the team

An agent step names a specialist, and no specialist ships with Daggry. So add one folder for each specialist your workflows name. A step with `lead: project/developer` needs the folder `.daggry/specialists/developer/`.

```text
.daggry/
  specialists/
    developer/
      AGENT.md
      skills/
        write-tests/
          SKILL.md
```

A specialist is a folder with one file, `AGENT.md`: a few settings, then the instructions in plain text.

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

| Setting | Meaning |
|---|---|
| `description` | What the specialist is for, in one or two sentences. |
| `engine` | The engine it runs on: a name from `agents.engines` of the tenant config. |
| `skills` | The skills it can use, each a folder under `skills/` with a `SKILL.md`. |
| `tools` | The tools it can use. |
| `writes` | The areas it can write. Define areas in [Name what a workflow can use](#name-what-a-workflow-can-use). |
| `timeout`, `max_spend` | The most time, in seconds, and the most spend one try gets. |
| `needs.runner` | The runner class it needs: a name from `runners` of the tenant config. |

Instructions say who the specialist is and how it always works. What to do comes from the objective of each run, so one team serves many kinds of work.

No agent can rewrite a specialist. Everything under `.daggry/` is a protected path, and the run lock pins the digest of each specialist folder, so a changed instruction or skill shows in the next run's trail. For every setting, see [Specialists](/reference/project-config#specialists).

::: details How do I try a specialist?
Run a workflow with one agent step that names it, on a scratch project. A name that matches no folder refuses the run. The first line of `daggry logs <run-id>` is the run lock, which pins the specialist, and every record the step seals carries its name. See [Add an agent step](/guide/how-to/write-a-workflow#add-an-agent-step).
:::

## Name what a workflow can use

A workflow holds no path, no command line and no person. It holds references such as `project/export_data`, and the project config says what each one means here. Add a name when a workflow needs it.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  app:        { paths: ["src/**"], role: source }
  tests:      { paths: ["tests/**"], role: tests }
  exports:    { paths: ["exports/**"], role: generated }
commands:
  export_data: { run: [sh, scripts/export.sh], writes: [project/exports], timeout: 600 }
validators:
  maintainer: { uses: daggry/human, group: maintainers }
```

- **An area names a set of paths.** A specialist or a command lists areas in `writes`, and a step lists them in `freeze`. Nothing else in a workflow reaches a path. See [areas](/reference/project-config#areas).
- **A command names a command line.** A command step says `runs: project/export_data`, and the program and its arguments stay here. `writes` says where the command can write. See [commands](/reference/project-config#commands).
- **A person validator names a group of people.** A step lists `project/maintainer` in its `approvals`, and the tenant config says who is in the group `maintainers`. The project never lists a person. See [Ask a person](/guide/how-to/add-a-validator#ask-a-person).

A name means one thing in a project: a specialist, a validator, an area or a command cannot share a name. See [Unique names](/reference/names#unique-names). Validators are names too: see [Add a validator](/guide/how-to/add-a-validator).

## Protect more paths

Protect a file that decides what "good" means, such as a style guide your validator reads. An agent that could edit it could pass by weakening the rule.

Daggry always protects `.daggry/**`. It also protects the files that the `run` of each of your commands names, such as `scripts/test.sh`. Add your own paths under `protect.paths`, or whole areas under `protect.areas`.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  style: { paths: ["style/**"] }
protect:
  areas: [project/style]
  paths: ["templates/**"]
```

A path is a glob. An area protects every path in it. No step can write a protected path, whatever its specialist or command can write. See [What an agent cannot change](/guide/concepts/protection).

::: details What does a larger project config look like?
This is the project config of the example project `example/shop-web`. It defines every name that the example project's workflows use.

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

For every key, see the [Project config reference](/reference/project-config).
:::

Next, [write a workflow](/guide/how-to/write-a-workflow) with the names you defined here.
