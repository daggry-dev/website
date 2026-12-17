# Set up a project

Daggry measures work against the rules your repository gives it.
The project config is the file `.daggry/project.yaml`, with folders beside it. It says how the project is measured, who is on its crew, which paths have a name and which paths no agent can change.
You set up a project once, and add to it when a workflow needs a new name.

Daggry finds only `crew/` and `workflows/` by their place in `.daggry/`. It reads a script or a rubric file only where a `run` or a `rubric` names it. A run reads `.daggry/` from the head of the default branch when it starts, and seals what your validators report, so the evidence trail shows which rule each result was measured against.

The files on this page are illustrative. `engine: coder` names an entry of `engines` in your team config, the coding-agent engine a specialist uses.

## Write the project config

Start with the smallest file that is useful. It defines one command and one validator that runs it.

1. Write the script `.daggry/scripts/test.sh`. It exits with 0 when the work is good.
2. Create `.daggry/project.yaml`. `commands.test` names the script, and `validators.tests_pass` makes it a validator. A command and a validator cannot share a name, so name the validator for what it decides. Define how to build, test and lint the project in `commands`, with the names `build`, `test` and `lint`. Daggry and your agents find them there, and a workflow holds only the reference, such as `project/test`.

   ```yaml
   format: daggry/project@1
   commands:
     test: { run: [sh, .daggry/scripts/test.sh] }
   validators:
     tests_pass: { uses: daggry/command, runs: project/test }
   ```

3. Commit both files. The next run uses them.

From the next run, a step that lists `project/tests_pass` in its `approvals` runs the validator on the sealed change. Daggry seals what a command validator reports as a measurement, and the validator passes when the outcome is `pass`. To report more than pass or fail, or to group validators in a list such as `core`, see [Add a validator](/guide/how-to/add-a-validator).

If your commands need tools, name an image that holds them: `image: docker.io/library/node:22`. If the workspace needs an install step, add `setup: [project/install]`, where `install` is a command in `commands`. Validators run later in the same pod, on what `setup` left, so `setup` installs what a test needs. See [Build an image for your stack](/guide/how-to/prepare-images).

If the install needs a private package token, name the variable in `env`: `install: { run: [npm, ci], env: [NPM_TOKEN] }`. Name a secret on a `setup` command only: it runs before the agent step. Validator commands run code that the agent wrote, so name no secret on them. See [Secrets](/reference/project-config#secrets).

### Add a service

If a command needs a database, a cache or a queue, declare it under `services`. A workflow says nothing about services.

```yaml
# .daggry/project.yaml (excerpt)
services:
  db:
    image: docker.io/library/postgres:16
    ready: [pg_isready, -U, test]
    env: { POSTGRES_USER: test, POSTGRES_PASSWORD: test, POSTGRES_DB: app }
commands:
  test: { run: [sh, .daggry/scripts/test.sh] }
```

`image` names the image of the service, in the same form as the project's own image. You need no approval from the team admin. Daggry starts the service in the run's pod, as a sidecar with its own entrypoint, when the first command runs, and keeps it until the run ends. A command starts only when `ready` exits with 0. A service restarts only when the pod does, and then it is empty, so reset its state yourself: run the migrations in `setup`. The script reaches the service on `localhost` and the port of the image, here `postgresql://test:test@localhost:5432/app`. The `env` values are plain text in the repository: use a throwaway password, never a secret. For every key, see [`services`](/reference/project-config#services).

<FileTree kind="project" />

Put the project config, a workflow, a specialist and the validator script under `.daggry/`. Daggry protects all of `.daggry/`, so no agent can change any of it. A person changes it through a pull request.

## Add the crew

An agent step names a specialist, and no specialist ships with Daggry. So add one folder in `.daggry/crew/` for each specialist your workflows name. A step with `lead: project/developer` needs the folder `.daggry/crew/developer/`.

```text
.daggry/
  crew/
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

| Setting | Meaning |
|---|---|
| `description` | What the specialist is for, in one or two sentences. |
| `engine` | The engine it runs on: a name from `engines` of the team config. |
| `skills` | The skills it can use, each a folder under `skills/` with a `SKILL.md`. |
| `tools` | The tools it can use. |
| `writes` | The areas it can write. Define areas in [Name what a workflow can use](#name-what-a-workflow-can-use). |
| `timeout`, `max_spend` | The most time, in seconds, and the most spend one try gets. |

Instructions say who the specialist is and how it always works. What to do comes from the objective of each run, so one crew serves many kinds of work.

No agent can rewrite a specialist. Everything under `.daggry/` is a protected path, and the run lock pins the digest of each specialist folder, so a changed instruction or skill shows in the next run's trail. For every setting, see [Crew](/reference/project-config#crew).

::: details How do I try a specialist?
Run a workflow with one agent step that names it, on a scratch project. A name that matches no folder refuses the run. The second line of `daggry logs <run-id>` is the run lock, which pins the specialist, and every record the step seals carries its name. See [Add an agent step](/guide/how-to/write-a-workflow#add-an-agent-step).
:::

## Name what a workflow can use

A workflow holds no path, no command line and no person. It holds references such as `project/export_data`, and the project config says what each one means here. Add a name when a workflow needs it.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  app:     { paths: ["src/**"] }
  tests:   { paths: ["tests/**"] }
  exports: { paths: ["exports/**"] }
commands:
  export_data: { run: [sh, .daggry/scripts/export.sh], writes: [project/exports], timeout: 600 }
validators:
  maintainer: { uses: daggry/human, group: maintainers }
```

- **An area names a set of paths.** A specialist or a command lists areas in `writes`, and a step lists them in `freeze`. Nothing else in a workflow reaches a path. See [areas](/reference/project-config#areas).
- **A command names a command line.** A command step says `runs: project/export_data`, and the program and its arguments stay here. `writes` says where the command can write. See [commands](/reference/project-config#commands).
- **A person validator names a group of people.** A step lists `project/maintainer` in its `approvals`, and the team config says who is in the group `maintainers`. The project never lists a person. See [Ask a person](/guide/how-to/add-a-validator#ask-a-person).

A name means one thing in a project: a specialist, a validator, an area or a command cannot share a name. See [Unique names](/reference/names#unique-names). Validators are names too: see [Add a validator](/guide/how-to/add-a-validator).

## Protect more paths

Protect a file that decides what "good" means, such as a style guide your validator reads. An agent that could edit it could pass by weakening the rule.

Daggry always protects `.daggry/**`. It also protects the files that the `run` of each of your commands names, wherever they are. To protect more, define an area for the paths and list it in `protect`.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  style:     { paths: ["style/**"] }
  templates: { paths: ["templates/**"] }
protect: [project/style, project/templates]
```

An area holds globs, and protecting an area protects every path in it. No step can write a protected path, whatever its specialist or command can write. Daggry protects the script a command names, and not the files the script reads, so list your test configuration too. Keep `package.json` and the lock file in a writable area such as `manifests`, for a feature that adds a dependency, and see [Protected paths](/reference/protected-paths#enforcement). Require a review on `.daggry/**` in GitHub as well: see [Before you rely on it](/guide/concepts/protection#before-you-rely-on-it).

For a larger file with every key, see [The example project](/reference/project-config#the-example-project) in the Project config reference.

Next, [write a workflow](/guide/how-to/write-a-workflow) with the names you defined here.
