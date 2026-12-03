# Write a workflow

An agent follows the workflow file and cannot change it, so the file is where you decide what code decides and where a person says yes.
This page takes you from six decisions on paper to a working file: a command step, an agent step, a person and a delivered result.
Read it when no existing workflow fits your work. To start from a complete file instead, see [Workflow examples](/guide/how-to/workflow-patterns).

A workflow is one YAML file in `.daggry/workflows/` of your repository. It lists steps. Each step says what does it, what it needs, what it makes and what must pass on the result. Every step seals its result into the evidence trail, so the file also decides what the trail can show. For every key, see the [Workflow file reference](/reference/workflow-schema). The files on this page are illustrative.

## Decide before you write

A step that nothing judges is a step you must review by hand. So make six decisions first, with one finished example of the work beside you.

1. **List what each step hands to the next.** Write each as a sentence: "The request becomes a list of criteria." "Each criterion becomes a changed file." A list of criteria is a `plan`. A difference made to the workspace is a `change`.
2. **Split what code can decide from what a person approves.** A script can decide that a file exists, a count matches or every link resolves. It cannot say whether prose reads well. What a script can decide becomes a validator. What only a person can decide becomes an approval.
3. **Say who does each step:** an agent, a command or an effect.
4. **List what must pass on each step,** in order.
5. **Choose which files to freeze,** and how many tries a step gets.
6. **Place the people.** Every person you ask stops the run, so ask few.

The table gives a rule of thumb for decisions 3 to 6.

| Decision | Rule of thumb |
|---|---|
| Who does it | An agent step for writing or judgement. A command step for a fixed script. An effect step to deliver the result, such as a pull request. |
| What must pass | Put validators first and a person last. An agent never decides whether its own work passes. |
| Freeze | Freeze the tests before the work that must make them pass. See [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first). |
| Tries | Leave `attempts` out to get your tenant's default. Raise it for a step that needs several tries to satisfy its validators. |
| People | Ask a person where a wrong guess would waste the night: on the plan, and on the change before it is merged. |

If an agent can do a piece of work but no code can judge it, keep the step small and ask a person about it.

You do not decide the order of the steps. A step runs when what it consumes exists, and `daggry check` prints the order.

## Write a one-step workflow

Start with one step so that you can run the file at once. This workflow, `nightly_export`, runs a script and checks what it wrote.

1. Define the command and its validator in the project config, `.daggry/project.yaml`. A workflow holds no command line, only the name of a command.

   ```yaml
   # .daggry/project.yaml (excerpt)
   areas:
     exports:    { paths: ["exports/**"], role: generated }
   commands:
     export_data: { run: [sh, scripts/export.sh], writes: [exports], timeout: 600 }
   validators:
     export_matches: { run: [sh, scripts/compare-export.sh], output: document }
   ```

   `writes` says where the command can write: the area `exports`. For the whole file, see [Set up a project](/guide/how-to/set-up-a-project).

2. Create the file `.daggry/workflows/nightly_export.yaml`.

   ```yaml
   format: "daggry/workflow@1"
   workflow:
     name: "nightly export"
     purpose: "Produce the nightly export and verify it."
     inputs:  []
     outputs: ["change@1"]
     steps:
       run_export:
         uses: "command@1"
         runs: "export_data"
         produces: ["change@1"]
         approvals: ["export_matches"]
   ```

   The table explains each line of the step.

   | Line | Meaning |
   |---|---|
   | `run_export:` | The name of the step. You choose it. |
   | `uses: "command@1"` | A command does this step. |
   | `runs: "export_data"` | The command, by its name in the project config. |
   | `produces: ["change@1"]` | The step makes a change: a new version of the workspace. |
   | `approvals: ["export_matches"]` | What must pass on that change: here, one validator. |

   Every string in a workflow is quoted. `inputs` can be empty: Daggry seals the work item for every run anyway.

   A name with `@1` is one that Daggry or a catalog publishes. A bare name, such as `"export_data"`, is defined in your project.

3. Check the file.

   ```sh
   daggry check .daggry/workflows/nightly_export.yaml
   ```

   The command prints what Daggry made of the file: the order of the steps and where every name is defined. A file that is not valid is refused with the reason.

4. Commit both files. A run reads its workflow from the version of the repository it starts from. Your tenant must also allow the workflow for the workspace, and you must be in a group that can start runs. See [Set up a tenant](/guide/how-to/set-up-a-tenant).

5. Start a run.

   ```sh
   daggry run --workflow nightly_export --workspace <workspace> --objective "Refresh the export."
   ```

   `<workspace>` is your project's workspace, named as the tenant config names it. For software, it is a git repository, `<owner>/<name>`. The objective says what the run is asked to do. On success, the command prints a run ID.

   ```text
   run-0123456789abcdef
   ```

When the step ends, Daggry seals a `change`: the version of the workspace the command produced and the paths it changed. The validator then runs on a [clean copy](/reference/validators) of that version, and Daggry seals its measurement and a verdict. If the verdict is not a pass, the run fails, because no agent is there to fix the export.

::: details What if the file is refused?
Daggry reads the file again when a run starts. If the file is not valid, no run starts. `daggry run` prints the reason and exits with 1.

```text
daggry: refused: workflow: workflow schema: ... (at `/workflow/steps/run_export/uses`)
```

The text in backticks points at the value at fault: here, `uses` of the step `run_export`. For each reason, see [Load errors](/reference/workflow-rules#load-errors).
:::

## Add an agent step

Add an agent step when the work needs writing or judgement. The step names a specialist, not a prompt. This section and the next build a second workflow, `fix_docs`, which corrects a documentation issue. The whole file is in [Update documentation](/guide/how-to/workflow-patterns#update-documentation). After the `format` line it starts with these lines.

```yaml
workflow:
  name: "fix documentation"
  purpose: "Correct a reported documentation issue."
  inputs:  ["work_item@1"]
  outputs: ["merge_commit@1"]
```

This is its first step.

```yaml
write:
  uses: "agent@1"
  lead: "technical_writer"
  consumes: ["work_item@1"]
  produces: ["change@1"]
  approvals: ["docs_ok", "small_docs"]
  attempts: 3
```

The table explains the lines that are new.

| Line | Meaning |
|---|---|
| `uses: "agent@1"` | An agent does this step. |
| `lead: "technical_writer"` | The specialist that leads it: the folder `.daggry/specialists/technical_writer/` of your repository. |
| `consumes: ["work_item@1"]` | What the step needs: here the work item, which holds the objective. Every step can read the work item, so this line is optional. |
| `approvals: ["docs_ok", "small_docs"]` | What must pass, in this order. |
| `attempts: 3` | The most tries the step gets. |

A specialist is a member of your team that is defined once, as a folder: who it is, how it works, which engine it runs on and where it can write. What to do comes from the objective of the run, so the workflow holds no task of its own. To define one, see [Set up a project](/guide/how-to/set-up-a-project#add-the-team).

The two names in `approvals` are defined in the project config.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  links:          { run: [sh, scripts/links.sh], output: document }
checks:
  docs_ok: [links]
thresholds:
  small_docs:    { within: [docs], lines_max: 200, restored_max: 0 }
```

`docs_ok` is a check: a name for a list of validators, here the one validator `links`. `small_docs` is a threshold: it holds when the change stays inside the area `docs` and within 200 lines, and no protected or frozen path was put back in the run. When either does not pass, the technical writer gets the findings and tries again, up to 3 tries in all. See [When work does not pass](/guide/how-to/rework-and-attempts).

The table lists what the step seals.

| Part | Sealed into the evidence trail |
|---|---|
| The work | The change, with the name of the specialist and the digest of its folder, so the trail shows who did the work and under which instructions. A digest identifies one exact version. |
| `docs_ok` | One measurement for `links`, then one verdict. |
| `small_docs` | One observation with the facts it read: where the change is and how large. |

For the exact records, see [What each step seals](/reference/workflow-schema#what-each-step-seals). To write a validator of your own, see [Add a validator](/guide/how-to/add-a-validator).

## Ask a person and deliver the result

End the file with the steps that deliver, and put a person where you want to decide.

**Deliver.** An effect step delivers the result outside the workspace. These two steps complete `fix_docs`: the first opens a draft pull request, and the second merges it.

```yaml
open:
  uses: "open_pull_request@1"
  consumes: ["change@1"]
  produces: ["pull_request@1"]
publish:
  uses: "merge_pull_request@1"
  consumes: ["change@1", "pull_request@1"]
  produces: ["merge_commit@1"]
```

With these steps `fix_docs` runs with no person: code decides, and a small fix is merged. To choose how much a run does alone, see [Send the team on a mission](/guide/how-to/autonomy).

**Ask a person.** To have a person decide, list an approver last in a step's `approvals`. To ask a maintainer before the merge, add one line to `publish`:

```yaml
approvals: ["maintainer"]
```

`maintainer` is an approver: a name that your project config binds to a group of people in the tenant config.

```yaml
# .daggry/project.yaml (excerpt)
approvers:
  maintainer:    { group: maintainers }
```

Daggry asks the group in the thread of the run and waits. A yes from any member seals an approval, bound to that exact version, and the pull request is merged. Any other reply is sealed as input, and the work goes back to `write`, the step that made the change. See [Ask a person to approve](/guide/how-to/add-an-approver).

**Print the order.** Run `daggry check` on the finished file to see the order Daggry derived. For `fix_docs` the steps run in this order: `write`, `open`, `publish`. `open` runs after `write` because it consumes the change that `write` produces, and `publish` runs after `open` because it consumes the pull request.

Related:

- [When work does not pass](/guide/how-to/rework-and-attempts)
- [Workflow examples](/guide/how-to/workflow-patterns)
- [Workflow file reference](/reference/workflow-schema)
