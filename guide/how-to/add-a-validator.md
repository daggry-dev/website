# Add a validator

A validator decides whether a step's work passes. The only difference between validators is who decides: code, a model under a rubric that a person approved, or a person.
Add one when an agent's word is not enough. A step passes only when everything in its `approvals` passes.

Daggry seals what each validator decides into the evidence trail. The agent's own report is never sealed.

The examples on this page are illustrative. `engine: coder` names an entry of `engines` in your tenant config, the coding-agent engine a rubric uses.

## Add a command validator

A command validator runs a script of yours. The script exits with 0 when the work passes.

1. Write the script `scripts/summaries.sh`. It starts in the root of the workspace.

   ```sh
   #!/bin/sh
   # scripts/summaries.sh: every page has a summary line.
   for page in handbook/*.md; do
     grep -q '^Summary: ' "$page" || exit 1
   done
   ```

2. Define the command and the validator in `.daggry/project.yaml`, and commit both files.

   ```yaml
   # .daggry/project.yaml (excerpt)
   commands:
     scan_summaries: { run: [sh, scripts/summaries.sh] }
   validators:
     summaries: { uses: daggry/command, runs: project/scan_summaries }
   ```

   `commands` says what runs, once. `uses: daggry/command` makes the validator a command validator, and `runs` names the command. To set a timeout, add `timeout: 120` to the command.

3. List the validator in the `approvals` of the step that produces the change.

   ```yaml
   approvals: [project/core, project/summaries, org/house_style]
   ```

`approvals` lists everything that must pass on what the step produced. The step passes when all three entries pass.

| Reference | What it is |
|---|---|
| `project/core` | The list `core` in your project config: the validators your project runs wherever a step lists it. |
| `project/summaries` | The validator you wrote. The origin `project` is your project config. |
| `org/house_style` | A validator that the catalog `org` holds for every project of your organisation. |

Daggry runs the command on a clean copy of the workspace, after the agent has finished, and seals what it reports as a measurement. The validator passes when the outcome of the measurement is `pass`.

- A run takes your validators from the baseline. The files that the `run` of a command names are protected paths, so an agent cannot pass by weakening its validator.
- Your validators count as evidence with no setup.
- When a validator does not pass, the work goes back to the agent with the findings, and the step tries again. See [When work does not pass](/guide/how-to/rework-and-attempts).

A test that fails now and then wastes attempts. Add `reruns: 2` to a command validator in the project config (a catalog entry does not take `reruns`) and Daggry runs the command up to two more times after a fail. A pass in any run is a pass, every run is sealed, and a finding that passed on a rerun is marked `flaky: true`. A failure of the setup or of the machine is an `error`, costs no attempt and is retried as a job. See [Reruns and flaky tests](/reference/validators#reruns-and-flaky-tests).

To make a validator the canonical validator of the project, add `canonical: project/summaries` to the project config. See [canonical](/reference/project-config#canonical).

::: details How does a script report more than pass or fail?
By default Daggry reads the exit code alone. A script can also write a result file: an outcome and a list of findings, each with an id and its own outcome. Set `report: document` on the validator.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  summaries: { uses: daggry/command, runs: project/scan_summaries, report: document, report_file: reports/summaries.json }
```

`report` can also name the format of a tool you already run, such as `junit` or `sarif`. For the result file's fields, see [Result document](/reference/project-config#result-document).
:::

### Set a limit on a number

To stop work that is too large, or that skips tests, use a limit. A limit is a validator with no script: it decides on a number. It holds when the number is within `min` and `max`.

```yaml
# .daggry/project.yaml (excerpt)
areas:
  docs: { paths: ["docs/**"] }
commands:
  run_tests: { run: [sh, scripts/test.sh] }
validators:
  test:         { uses: daggry/command, runs: project/run_tests, report: junit, report_file: reports/junit.xml }
  no_skips:     { uses: daggry/limit, of: project/test, fact: findings.skip, max: 0 }
  small_change: { uses: daggry/limit, fact: lines, max: 200 }
  docs_only:    { uses: daggry/limit, fact: files, not_in: [project/docs], max: 0 }   # no changed file outside docs
```

- `small_change` counts the lines the run has added and removed against the baseline. `docs_only` counts the changed files outside the area `docs`. Both read the sealed change.
- `no_skips` reads a number from the measurement of the command validator `test`. List `test` before it in `approvals`.

A limit seals one verdict, with one finding such as `lines is 38, max is 200`. For every fact and key, see [A limit](/reference/validators#a-limit).

### Require that every criterion is covered

Add `daggry/coverage` after `project/core`. It is a validator that Daggry ships. It checks criteria coverage, not code coverage: it passes when every criterion of the plan has a passing finding. For a floor on code coverage, use a limit on `metrics.line_coverage` of a Cobertura report. That report needs a second command, because one command gives one report. See [Report formats](/reference/project-config#report-formats).

- Coverage needs findings, so the canonical validator must report them, in a result file or in a tool format such as `junit`. A criterion passes only when a passing finding carries its id and no failing finding carries it. With `junit`, a finding's id is `classname.name`.
- Daggry matches ids and outcomes, so it cannot tell a test that matters from one that merely fails first.
- The step must consume or produce `daggry/plan`.

See [Shipped validators](/reference/validators#shipped-validators).

## Add a model validator

Use a model validator for a rule that code cannot decide, such as whether a text reads in plain language. A model decides one criterion of the plan, under a rubric that a tenant admin approved. A rubric is advice that a person chose to count, so list it next to a code or limit entry that decides on the same subject, and never alone.

1. Write the rubric, `rubrics/plain-language.md`: what passes and what fails for that one criterion. Put the file in the area `rubrics`, which is protected by default.

2. Define the validator. `rubric` is the file, `engine` is the name of an entry of `engines` in your tenant config, and `criterion` is the id of the criterion of the plan. Leave `criterion` out and the model decides on the whole change and receives its diff.

   ```yaml
   # .daggry/project.yaml (excerpt)
   validators:
     plain_language: { uses: daggry/rubric, rubric: rubrics/plain-language.md, engine: coder, criterion: AC-3 }
   ```

3. List it in the `approvals` of a step. When `criterion` is set, the step must consume or produce `daggry/plan`.

   ```yaml
   approvals: [project/core, project/plain_language, project/document_owner]
   ```

The model reads the evidence trail and answers `pass` or `fail`, with text it quotes from the trail. The trail holds text that an attacker can write, so a rubric can be misled. Code confirms that each quotation exists, not that it supports the pass. A finding that code cannot confirm is advice, and does not decide. Daggry seals the answer as a verdict.

4. Approve the rubric before the first run. A tenant admin does these three steps.

   1. Compute the digest: the sha256 of the rubric file as it is at the baseline. `daggry inspect` prints it.
   2. Add the digest to `rubrics` in the tenant config and run `daggry tenant apply <file>`.
   3. Start the run.

   A run whose rubric is not approved ends `failed` at its first job with `run-refused` and the reason `rubric-not-approved`. No attempt is spent and no engine money. See [`rubrics`](/reference/tenant-config#rubrics).

For every key, see [A model validator](/reference/validators#a-model-validator).

## Ask a person

Some decisions are not for code: whether a plan is the right plan, or whether a change can be merged today.
To make a step wait for a person's yes, bind a name to a group of people and list that name on the step. Write a workflow first: see [Write a workflow](/guide/how-to/write-a-workflow).

A yes is sealed as an approval, bound to the digest of the exact version the person saw. The evidence trail shows who said yes to what. The files in this section are from the example project `example/shop-web`.

A workflow never names a person. It lists a person validator: a name that your project config binds to a group, and the tenant config says who is in the group. This example asks a maintainer before the merge.

1. Find the group in the tenant config. Your tenant admin keeps the groups there. A member is a GitHub login.

   ```yaml
   # the tenant config (excerpt)
   groups:
     product_owners: [github:anna]
     maintainers:    [github:anna, github:ben]
   ```

   If the group you need is missing, see [Set up a tenant](/guide/how-to/set-up-a-tenant).

2. Bind a name to the group, in `validators` of the project config.

   ```yaml
   # .daggry/project.yaml (excerpt)
   validators:
     maintainer: { uses: daggry/human, group: maintainers }
   ```

   You choose the name. It must be unique in the project.

3. List the name last in the `approvals` of the step. This is the step `merge` of the workflow `issue_to_pr`.

   ```yaml
   merge:
     uses: daggry/merge_pull_request
     consumes: [daggry/change, daggry/pull_request, project/review]
     produces: [daggry/merge_commit]
     approvals: [project/maintainer]
   ```

   A person who is listed last is asked only after everything before them has passed. See [Order](/reference/approvals#order).

4. Inspect the file. The command prints each entry of `approvals` with what it decides on.

   ```sh
   daggry inspect .daggry/workflows/issue_to_pr.yaml
   ```

5. Commit both files. A run reads them from the baseline.

When a run reaches `merge`, it waits, and `daggry status` shows `waiting_for: approval`.

### What the person sees, and what a reply does

Daggry asks the group in the thread of the run: on the issue or the pull request, or on the command line. Any one member can answer, with no write access needed. A person who is not a member gets one line that says who can say yes. A yes seals an approval, and the step goes on. Any other reply seals input, and the work goes back to the step that made it. At `merge`, only a review or `daggry approve --digest` counts as a yes. For every rule, see [Comments and approvals](/reference/conversation).

### Fit the person validator to the step

A person validator that binds a group is enough for most steps. Four more settings cover the rest. For every key, see [A person validator](/reference/validators#a-person-validator).

**Give the person less time.** Your tenant sets how long a run waits for a person (`limits.wait`). A person validator can lower it with `wait`, and never raise it.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  product_owner: { uses: daggry/human, group: product_owners, wait: 604800 }
```

`wait` is in seconds: here the run stops after 7 days with no answer.

**Approve two kinds from one step.** A step can produce several kinds, such as a spec and a plan. The key `subjects` says which of them the person decides on.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  design_owner: { uses: daggry/human, group: product_owners, subjects: [daggry/spec, daggry/plan] }
```

This person decides on the spec and on the plan, and is asked once for each. On a step that produces one kind you can leave `subjects` out. On a step that produces several, a person validator with no `subjects` is refused.

**Ask a person only when a limit does not hold.** Add `else: <person validator>` to a limit, such as `else: project/dba`. The person is asked only when the limit does not hold. See [Level 2 of Choose how much you decide](/guide/how-to/autonomy#choose-how-much-you-decide).

**Use `daggry/human` when you have no name of your own.** `daggry/human` is the person validator that ships with Daggry. It asks the group that your tenant names as `default_group`, and it needs no entry in your project config. In the `merge` step of `feature_in_the_open`, it asks that group about every merge.

Your tenant can also require a person at fixed points of every workflow. See [Forced approvals](/reference/approvals#forced-approvals).

### Require two people

A second pair of eyes needs two groups and two steps. Daggry takes one member of the group that is asked, and the groups need not be disjoint. Make them disjoint when one person must not say both yes.

1. In the tenant config, put the people who start runs in `start`, and the people who approve in two other groups.

   ```yaml
   # the tenant config (excerpt)
   groups:
     developers:     [github:carl, github:dana]
     product_owners: [github:anna]
     maintainers:    [github:ben]
   defaults:
     start: [developers]
   ```

2. List one person validator on each of two steps, such as `project/product_owner` on the plan and `project/maintainer` on the merge.

3. Keep `product_owners` and `maintainers` disjoint. A person who is in both can still say both yes.

### Stop at the first failure

By default every entry of `approvals` runs, so the agent gets every failing finding at once. When a later validator is slow or costs money, set `fail_fast: true` on the step. Daggry stops at the first entry that does not pass. See [Fail fast](/reference/workflow-schema#fail-fast).

## Name a list of validators

When several steps must pass the same validators, you repeat the same list on each of them.
A named list is an entry of `validators` whose value is a list. Write the list once, and each step names it.

1. List the members in `validators` of the project config. This list, `handbook_ok`, holds `summaries` and `small_change`, which you defined in the sections above.

   ```yaml
   # .daggry/project.yaml (excerpt)
   validators:
     handbook_ok: [project/summaries, project/small_change]
   ```

2. Name the list in the `approvals` of a step.

   ```yaml
   approvals: [project/handbook_ok]
   ```

3. Inspect the workflow. The command prints each list with its members, and each entry of `approvals` with what it decides on.

   ```sh
   daggry inspect .daggry/workflows/<name>.yaml
   ```

   `<name>` is the file name of your workflow. For a complete list in a working workflow, see [Level 3 of Choose how much you decide](/guide/how-to/autonomy#choose-how-much-you-decide).

### Put the entries in order

The entries run in the listed order, and a list takes the place of its name. A list can hold another list. See [Order](/reference/approvals#order).

- **Put people last.** A person is asked only after all the code before them has passed.
- **Put the canonical validator before `daggry/coverage` and `daggry/no_regression`**, directly or in a list that holds it, such as `project/core`. Both read its measurements. Without it before them, the step is refused (`validator-without-measurement`). In `[org/devgate, daggry/coverage]`, `org/devgate` supplies it through `project/core`.

A list cannot repeat an entry: `[org/devgate, project/core]` is refused when `org/devgate` holds `project/core` (`duplicate-validator`). See [Named lists](/reference/validators#named-lists).

## Share validators across projects

When every project of your organisation needs the same validators, put them once in a catalog. A project writes the alias of the catalog and the name of the entry, such as `org/devgate`. This step of the workflow `issue_to_pr` names it.

```yaml
dev:
  uses: daggry/agent
  lead: project/developer
  consumes: [daggry/plan, daggry/change]
  produces: [daggry/change]
  approvals: [org/devgate, daggry/coverage]
  attempts: 5
```

To set up the catalog and use its entries, see [Share a team and its validators across projects](/guide/how-to/use-a-catalog).

Next, see [what happens when work does not pass](/guide/how-to/rework-and-attempts).
