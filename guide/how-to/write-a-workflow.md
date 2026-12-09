# Write a workflow

An agent follows the workflow file and cannot change it, so the file is where you decide what validators decide and where a person says yes.
Go from six decisions on paper to a working file: a command step, an agent step, a person and a delivered result.
Write one yourself when no existing workflow fits your work. To start from a complete file instead, copy one from [Workflow examples](/guide/how-to/workflow-patterns).

A workflow is one YAML file in `.daggry/workflows/` of your repository. It lists steps. Each step says what does the work, what it needs, what it makes and what must pass on the result. Every step seals its result into the evidence trail, so the file also decides what the trail can show. For every key, see the [Workflow file reference](/reference/workflow-schema). The files on this page are illustrative.

## Decide before you write

A step that no validator decides on is a step you must review by hand. So make six decisions first, with one finished example of the work beside you.

1. **List what each step hands to the next.** Write each as a sentence: "The request becomes a list of criteria." "Each criterion becomes a changed file." A list of criteria is a `plan`. A difference made to the workspace is a `change`.
2. **Split what code can decide from what a person approves.** A script can decide that a file exists, a count matches or every link resolves. It cannot say whether prose reads well. What a script can decide becomes a command validator. What only a person can decide becomes a person validator.
3. **Say who does each step:** an agent, a command or an effect.
4. **List what must pass on each step,** in order.
5. **Choose which files to freeze,** and how many tries a step gets.
6. **Place the people.** Every person you ask stops the run, so ask few.

Use these rules for decisions 3 to 6.

| Decision | Rule |
|---|---|
| Who does it | An agent step for writing or analysis. A command step for a fixed script. An effect step to deliver the result, such as a pull request. |
| What must pass | Put code validators first and a person last. An agent never decides whether its own work passes. |
| Freeze | Freeze the tests before the work that must make them pass. See [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first). |
| Tries | Leave `attempts` out to get your tenant's `limits.attempts`. Raise it for a step that needs several tries to satisfy its validators. |
| People | Ask a person where a wrong guess would waste the night: on the plan, and on the change before it is merged. |

If an agent can do a piece of work but no code can decide it, keep the step small and ask a person about it.

You do not decide the order of the steps. A step runs when what it consumes exists, and `daggry inspect` prints the order.

## Write a one-step workflow

Start with one step so that you can run the file at once. This workflow, `nightly_export`, runs a script and checks what it wrote.

1. Define the command and its validator in the project config, `.daggry/project.yaml`. A workflow holds no command line, only a reference to a command.

   ```yaml
   # .daggry/project.yaml (excerpt)
   areas:
     exports: { paths: ["exports/**"] }
   commands:
     export_data:    { run: [sh, scripts/export.sh], writes: [project/exports], timeout: 600 }
     compare_export: { run: [sh, scripts/compare-export.sh] }
   validators:
     export_matches: { uses: daggry/command, runs: project/compare_export, report: document }
   ```

   `writes` says where the command can write: the area `exports`. For the whole file, see [Set up a project](/guide/how-to/set-up-a-project).

2. Create the file `.daggry/workflows/nightly_export.yaml`.

   ```yaml
   format: daggry/workflow@1
   workflow:
     name: "nightly export"
     purpose: "Produce the nightly export and verify it."
     inputs:  []
     outputs: [daggry/change]
     steps:
       run_export:
         uses: daggry/command
         runs: project/export_data
         produces: [daggry/change]
         approvals: [project/export_matches]
   ```

   | Line | Meaning |
   |---|---|
   | `run_export:` | The name of the step. You choose it. |
   | `uses: daggry/command` | A command does this step. |
   | `runs: project/export_data` | The command, by its name in the project config. |
   | `produces: [daggry/change]` | The step makes a change: a new version of the workspace. |
   | `approvals: [project/export_matches]` | What must pass on that change: here, one validator. |

   `inputs` can be empty: Daggry seals the work item for every run anyway.

3. Inspect the file.

   ```sh
   daggry inspect .daggry/workflows/nightly_export.yaml
   ```

   The command prints what Daggry made of the file: the order of the steps and every reference it uses. A file that is not valid is refused with the reason.

4. Commit both files. A run reads its workflow from the baseline. To run it with `daggry run`, you must be able to write to the repository, and a member of one of the groups in `start` where the tenant sets it. See [Who can start a run](/reference/tenant-config#who-can-start-a-run).

5. Start a run.

   ```sh
   daggry run --workflow project/nightly_export --workspace <workspace> --objective "Refresh the export."
   ```

   `<workspace>` is your project's workspace. For software, it is a git repository, `<owner>/<name>`. The objective says what the run is asked to do. On success, the command prints a run ID.

   ```text
   run-0123456789abcdef
   ```

When the step ends, Daggry seals a `change`: the version of the workspace the command produced and the paths it changed. The validator then runs on the sealed change, and Daggry seals its measurement. If the measurement is not a pass, the run fails, because no agent is there to fix the export.

::: details What if the file is refused?
Daggry reads the file again when a run starts. If the file is not valid, no run starts. `daggry run` prints the reason and exits with 1.

```text
daggry: refused: workflow: workflow schema: ... (at `/workflow/steps/run_export/uses`)
```

The text in backticks points at the value at fault: here, `uses` of the step `run_export`. For each reason, see [Load errors](/reference/workflow-rules#load-errors).
:::

## Add an agent step

Add an agent step when the work needs writing or analysis. The step names a specialist, not a prompt. This section and the next build a second workflow, `fix_docs`, which corrects a documentation issue. The whole file is in [Run work on a schedule or without a person](/guide/how-to/autonomy). After the `format` line it starts with these lines.

```yaml
workflow:
  name: "fix documentation"
  purpose: "Correct a reported documentation issue."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
```

Its first step, `write`, has an agent do the work.

```yaml
write:
  uses: daggry/agent
  lead: project/technical_writer
  consumes: [daggry/work_item]
  produces: [daggry/change]
  approvals: [project/docs_ok]
  attempts: 3
```

| Line | Meaning |
|---|---|
| `uses: daggry/agent` | An agent does this step. |
| `lead: project/technical_writer` | The specialist that leads it: the folder `.daggry/specialists/technical_writer/` of your repository. |
| `consumes: [daggry/work_item]` | What the step needs: here the work item, which holds the objective. Every step can read the work item, so this line is optional. |
| `approvals: [project/docs_ok]` | What must pass: here, one named list of validators. |
| `attempts: 3` | The most tries the step gets. |

A specialist is a member of your team that is defined once, as a folder: who it is, how it works, which engine it runs on and where it can write. What to do comes from the objective of the run, so the workflow holds no task of its own. To define one, see [Set up a project](/guide/how-to/set-up-a-project#add-the-team).

`docs_ok` is a named list of validators in the project config. See its definition in [Run work on a schedule or without a person](/guide/how-to/autonomy#choose-how-much-you-decide). `links` runs a command. The three limits hold when the change stays inside the area `docs`, within 200 lines, and no protected or frozen path was put back in the run. When any of them does not pass, the technical writer gets the findings and tries again, up to 3 tries in all. See [When work does not pass](/guide/how-to/rework-and-attempts).

Daggry seals these records for `write`.

| Part | Sealed into the evidence trail |
|---|---|
| The work | The change, with the name of the specialist and the digest of its folder, so the trail shows who did the work and under which instructions. |
| `docs_ok` | One measurement for `links`, then one verdict for each limit, such as `lines is 38, max is 200`. |

For the exact records, see [What each step seals](/reference/workflow-schema#what-each-step-seals). To write a validator of your own, see [Add a validator](/guide/how-to/add-a-validator).

## Ask a person and deliver the result

End the file with the steps that deliver, and put a person where you want to decide.

**Deliver.** An effect step delivers the result outside the workspace. These two steps complete `fix_docs`: the first opens a draft pull request, and the second merges it.

```yaml
open:
  uses: daggry/open_pull_request
  consumes: [daggry/change]
  produces: [daggry/pull_request]
publish:
  uses: daggry/merge_pull_request
  consumes: [daggry/change, daggry/pull_request]
  produces: [daggry/merge_commit]
```

With these steps `fix_docs` runs with no person: validators decide, and a small fix is merged. To choose how much a run does alone, see [Run work on a schedule or without a person](/guide/how-to/autonomy).

**Ask a person.** To have a person decide, list a person validator last in a step's `approvals`. To ask a maintainer before the merge, add one line to `publish`:

```yaml
approvals: [project/maintainer]
```

`maintainer` is a person validator: a name that your project config binds to a group in the tenant config.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  maintainer: { uses: daggry/human, group: maintainers }
```

Daggry asks the group in the thread of the run and waits. A yes from any member seals an approval, bound to that exact version, and the pull request is merged. Any other reply is sealed as input, and the work goes back to `write`, the step that made the change. See [Ask a person](/guide/how-to/add-a-validator#ask-a-person).

**Print the order.** Run `daggry inspect` on the finished file to see the order Daggry derived. For `fix_docs` the steps run in this order: `write`, `open`, `publish`. `open` runs after `write` because it consumes the change that `write` produces, and `publish` runs after `open` because it consumes the pull request.

## Hand in a spec yourself

Sometimes the person does not approve the first piece of work: they write it. List its kind in `inputs`, and the run starts with it. This workflow, `build_from_spec`, builds a feature from a spec that a person hands in.

```yaml
format: daggry/workflow@1
workflow:
  name: "build from a written spec"
  purpose: "Build a feature from a spec that a person hands in."
  inputs:  [daggry/work_item, daggry/spec]
  outputs: [daggry/pull_request]
  steps:
    architect:
      uses: daggry/agent
      lead: project/software_architect
      consumes: [daggry/spec]
      produces: [daggry/plan]
      approvals: [project/product_owner]
    build:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/plan]
      produces: [daggry/change]
      approvals: [project/core, daggry/coverage]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

Daggry seals `daggry/work_item`, the objective, for every run. Any other kind in `inputs` is a run input. The run waits for it, and `daggry status` shows `waiting_for: input`. A member of a group the run pinned hands the spec in, through the thread. No command to hand in a run input is defined yet: see [Open points](/roadmap#open-points). Daggry seals it as a `spec`, and the record names that person as its author.

No step asks anyone to approve this spec: the person who handed it in wrote it. `architect` reads it and writes the plan, and the product owner approves the plan as in any other workflow. See [File shape](/reference/workflow-schema#file-shape).

## A first set for a Rust crate

This is a complete set for a first run on a Rust crate: an issue becomes a pull request, a person approves the plan, the tests fail first, and code decides. It uses no catalog, no service and no reader. The files are illustrative. The three specialists are the architect, the test engineer and the developer of [Start with a team](/guide/how-to/start-with-a-team), kept in `.daggry/specialists/`. The test engineer needs `writes: [project/tests, project/app]` and the `run` tool, so that it can write a stub and run the tests: the file in [Start with a team](/guide/how-to/start-with-a-team) has both. That page leads with a catalog, a `reader` and replies in words, which come in wave 2: copy its specialist files and leave the catalog out. In wave 1 an agent works from the issue and has no question tool.

The tenant config:

```yaml
format: daggry/tenant@1
groups:
  maintainers: [github:anna]
default_group: maintainers
engines:
  coder: { uses: daggry/claude-code, credential: MODEL_CREDENTIAL }
limits:
  unit: cent
  run_max_spend: 5000
defaults:
  triggers:
    factory_label: { uses: daggry/issue_labeled, label: factory, workflow: project/issue_to_pr }
```

`.daggry/project.yaml`:

```yaml
format: daggry/project@1
image: ghcr.io/acme/runner-rust:1.85
setup: [project/fetch]
areas:
  app:       { paths: ["src/**"] }
  tests:     { paths: ["tests/**"] }
  config:    { paths: [".config/nextest.toml", ".cargo/**", "build.rs", "rust-toolchain.toml", "rustfmt.toml", "clippy.toml"] }
  manifests: { paths: ["Cargo.toml", "Cargo.lock"] }
commands:
  fetch:     { run: [cargo, fetch, --locked] }
  run_tests: { run: [cargo, nextest, run, --profile, ci], timeout: 1800 }
validators:
  test:
    uses: daggry/command
    runs: project/run_tests
    report: junit
    report_file: target/nextest/ci/junit.xml
  core: [project/test]
canonical: project/test
protect: [project/config]
```

`.config/nextest.toml` in the crate:

```toml
[profile.ci]
fail-fast = false

[profile.ci.junit]
path = "junit.xml"
```

`fail-fast = false` runs every test after the first failure, so each new test of the stub reports its own failing finding with its criterion id. That is what makes the test step red on behaviour that is missing. The `junit` section writes `target/nextest/ci/junit.xml`, the `report_file` above. The `config` area holds the file, so no agent can change it.

`.daggry/workflows/issue_to_pr.yaml`:

```yaml
format: daggry/workflow@1
workflow:
  name: "issue to pull request"
  purpose: "Turn a labelled issue into a pull request, with the tests written first."
  inputs:  [daggry/work_item]
  outputs: [daggry/pull_request]
  steps:
    architect:
      uses: daggry/agent
      lead: project/software_architect
      consumes: [daggry/work_item]
      produces: [daggry/plan]
      approvals: [daggry/human]
    test_writer:
      uses: daggry/agent
      lead: project/test_engineer
      consumes: [daggry/plan]
      produces: [daggry/change]
      approvals: [daggry/fails_on_baseline]
      freeze: [project/tests]
    dev:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/plan, daggry/change]
      produces: [daggry/change]
      approvals: [project/core, daggry/coverage, daggry/no_regression]
      attempts: 5
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

`daggry/human` asks the `default_group` about the plan, and a member answers with `daggry approve`. `test_writer` writes the tests and a stub that compiles, and `daggry/fails_on_baseline` passes when each test fails at run time. `dev` replaces the stub until `project/core` passes, `daggry/coverage` finds every criterion covered and `daggry/no_regression` finds no test lost. `limits.unit` is the label of the spend that `status` shows, and `run_max_spend` stops a run that spends 5000 `cent`.

Next, [add a validator](/guide/how-to/add-a-validator) to write the rule a step measures against.
