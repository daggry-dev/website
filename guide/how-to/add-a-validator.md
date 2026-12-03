# Add a validator

An agent can say the work is done.
A validator is a command that Daggry runs to measure it, and a judge decides the verdict, so a step passes only when your rule holds.
Read this page if you write workflows or own a project.

Daggry seals what your validator reports as a measurement, then the verdict, and both land in the evidence trail. The agent's own report is never sealed.

The examples on this page are illustrative.

## Add a validator in three steps

A validator is a command that you define in `.daggry/project.yaml`. Daggry only uses what that file names. The command exits with 0 when the work passes. The definition needs one key, `run`, and the rest has defaults.

1. Write the script `scripts/summaries.sh`. It starts in the root of the workspace.

   ```sh
   #!/bin/sh
   # scripts/summaries.sh: every page has a summary line.
   for page in handbook/*.md; do
     grep -q '^Summary: ' "$page" || exit 1
   done
   ```

2. Define it in `validators` of `.daggry/project.yaml`, and commit both files.

   ```yaml
   # .daggry/project.yaml (excerpt)
   validators:
     summaries:
       run: [sh, scripts/summaries.sh]
   ```

3. Add it to the `approvals` of the step that produces the change.

   ```yaml
   approvals: ["project", "summaries", "house_style@1"]
   ```

`approvals` lists everything that must pass on what the step produced. This list names three validators, and the step passes when all three pass. The table says where each comes from.

| Name | What it is |
|---|---|
| `"project"` | The project's own set of validators: the main validator, and any other that `verification` of your project config names. |
| `"summaries"` | The script you wrote. A bare name is defined in your project. |
| `"house_style@1"` | A validator that a catalog publishes for every project of your organisation. A name with `@1` is published. |

Your name never hides a published one: `"summaries"` is always yours.

To set an option such as a timeout, add it to the definition.

```yaml
validators:
  summaries:
    run: [sh, scripts/summaries.sh]
    timeout: 120
```

To make it the project's main validator, see [Set up a project](/guide/how-to/set-up-a-project).

## Your validator measures, a judge decides

You need this to trust a result. Your script reports, and a judge decides the verdict. Validators listed next to each other share one verdict of the default judge, so the list in step 3 needs nothing more. See [Judges](/reference/judges).

- Daggry runs the script on a clean copy of the workspace, after the agent has finished.
- A run takes your validators from the version of the repository it started from. The files a validator's `run` names are protected paths, so an agent cannot pass by weakening its validator.
- Your validators count as evidence with no setup.

When the verdict is not a pass, the work goes back to the agent with the findings, and the step tries again. See [When work does not pass](/guide/how-to/rework-and-attempts). For why the result holds, see [Why you can trust a run](/guide/concepts/trust).

::: details How does a script report more than pass or fail?
By default Daggry reads the exit code alone. A script can also write a result file: an outcome and a list of findings, each with an id and its own outcome. Set `output: document` in the definition.

```yaml
validators:
  summaries:
    run: [sh, scripts/summaries.sh]
    output: document
    output_file: reports/summaries.json
```

`output` can also name the format of a tool you already run, such as `junit` or `sarif`. For the result file's fields, see [Result document](/reference/project-config#result-document).
:::

## Go further: coverage, checks and sharing

Most steps need only validators and the default judge. Three additions cover the rest.

- **Require that every criterion is covered.** Add the judge `"coverage@1"` after `"project"`: it passes when every criterion of the plan has a passing finding. Coverage needs findings, so the main validator must report them, in a result file or in a tool format such as `junit`. A criterion passes only when a passing finding carries its id. `"no_regression@1"` requires that no finding of the baseline is lost. You can also write a judge of your own. See [Judges](/reference/judges).
- **Give a list a name.** When several steps repeat the same validators, name the list once. See [Add a check](/guide/how-to/add-a-check).
- **Share a validator across projects.** Publish it in a catalog, as `house_style@1` is. See [Share a team and its checks across projects](/guide/how-to/use-a-catalog).

Related:

- [Set up a project](/guide/how-to/set-up-a-project)
- [Write a workflow](/guide/how-to/write-a-workflow)
- [Add a check](/guide/how-to/add-a-check)
- [Validators reference](/reference/validators)
- [Judges reference](/reference/judges)
