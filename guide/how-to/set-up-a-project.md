# Set up a project

Daggry measures work against the rules your repository gives it.
The project config is the file `.daggry/project.yaml`, with folders beside it. It says how the project is measured, who is on its team, which paths have a name and which paths no agent can change.
Read this page if you own a project. You do it once, and add to it when a workflow needs a new name.

Daggry uses only what `.daggry/` names: it never looks for a script by folder or file name. A run reads `.daggry/` from the version of the workspace it started from and seals what your validators report, so the evidence trail shows which rule each result was measured against.

The files on this page are illustrative. `<engine>` stands for the name of a coding-agent engine your installation provides.

## Write the project config

Start with the smallest file that is useful. It defines one validator and makes it the main validator. In a workflow, the name `project` stands for the validators that `verification` names: here, this one.

```yaml
format: daggry/project@1
validators:
  test:
    run: [sh, scripts/test.sh]
verification:
  canonical: test
```

1. Write the script `scripts/test.sh`. It exits with 0 when the work is good.
2. Create `.daggry/project.yaml` with the content shown. `validators.test` names the script, and `verification.canonical` picks it as the main validator.
3. Commit both files. The next run uses them.

From the next run, a step that lists `project` in its `approvals` runs the validators of `verification` on a clean copy of the work: here, your main validator. Daggry seals what the validator reports as a measurement, and the default judge decides from it. To report more than pass or fail, see [Add a validator](/guide/how-to/add-a-validator).

<FileTree kind="project" />

The tree shows where the files of this page live: the project config, a workflow and a specialist under `.daggry/`, and the validator script in the repository.

## Add the team

An agent step names a specialist, and no specialist ships with Daggry. So add one folder for each specialist your workflows name. A step with `lead: "developer"` needs the folder `.daggry/specialists/developer/`.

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

The table explains the settings.

| Setting | Meaning |
|---|---|
| `description` | What the specialist is for, in one or two sentences. |
| `engine` | The engine it runs on: a name from `agents.engines` of the tenant config. |
| `skills` | The skills it can use, each a folder under `skills/` with a `SKILL.md`. |
| `tools` | The tools it can use. |
| `writes` | The areas it can write. The next section defines an area. |
| `timeout`, `max_spend` | The most time, in seconds, and the most spend one try gets. |
| `needs.runner` | The runner class it needs: a name from `runners` of the tenant config. |

Instructions say who the specialist is and how it always works. What to do comes from the objective of each run, so one team serves many kinds of work.

No agent can rewrite a specialist. Everything under `.daggry/` is a protected path, and the run lock pins the digest of each specialist folder, so a changed instruction or skill shows in the next run's trail. For every setting, see [Specialists](/reference/project-config#specialists).

::: details How do I try a specialist?
Run a workflow with one agent step that names it, on a scratch project. A name that matches no folder refuses the run. The first line of `daggry logs <run-id>` is the run lock, which pins the specialist, and every record the step seals carries its name. See [Add an agent step](/guide/how-to/write-a-workflow#add-an-agent-step).
:::

## Name what a workflow can use

A workflow holds no path, no command line and no person. It holds names, and the project config says what each name means here. Add a name when a workflow needs it.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  app:        { paths: ["src/**"], role: source }
  tests:      { paths: ["tests/**"], role: tests }
  exports:    { paths: ["exports/**"], role: generated }
commands:
  export_data: { run: [sh, scripts/export.sh], writes: [exports], timeout: 600 }
approvers:
  maintainer:    { group: maintainers }
```

- **An area names a set of paths.** A specialist or a command lists areas in `writes`, and a step lists them in `freeze`. Nothing else in a workflow reaches a path. See [areas](/reference/project-config#areas).
- **A command names a command line.** A command step says `runs: "export_data"`, and the program and its arguments stay here. `writes` says where the command can write. See [commands](/reference/project-config#commands).
- **An approver names a group of people.** A step lists `"maintainer"` in its `approvals`, and the tenant config says who is in the group `maintainers`. The project never lists a person. See [Ask a person to approve](/guide/how-to/add-an-approver).

A name means one thing in a project. A specialist, an approver, an area, a command and a kind cannot share a name.

Validators, checks and thresholds are names too. See [Add a validator](/guide/how-to/add-a-validator) and [Add a check](/guide/how-to/add-a-check).

## Protect more paths

Protect a file that decides what "good" means, such as a style guide your validator reads. An agent that could edit it could pass by weakening the rule.

Daggry always protects `.daggry/**`. It also protects the files that the `run` of each of your validators and commands names, such as `scripts/test.sh`. Add your own paths under `protect.paths`.

```yaml
# .daggry/project.yaml (excerpt)
protect:
  paths:
    - "style/**"
```

An entry is a glob, or `area:<name>` for every path in an area. No step can write a protected path, whatever its specialist or command can write. See [What an agent cannot change](/guide/concepts/protection).

::: details What does a larger project config look like?
This is the project config of the example project `example/shop-web`. It defines every bare name that the example workflows on this site use.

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

For every key, see the [Project config reference](/reference/project-config).
:::

Related:

- [Add a validator](/guide/how-to/add-a-validator)
- [Write a workflow](/guide/how-to/write-a-workflow)
- [Set up a tenant](/guide/how-to/set-up-a-tenant)
- [Project config reference](/reference/project-config)
