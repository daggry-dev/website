# Validators

A validator decides whether the work passes. The only difference between validators is who decides: code, a model under a rubric that a person approved, or a person.

Define validators in the project config. List them in the `approvals` of a step. To add one, follow [Add a validator](/guide/how-to/add-a-validator).

The examples on this page are illustrative.

## One concept: code, a model or a person {#one-concept}

Every validator is an entry of `validators`, and `uses` says who decides. Daggry ships the modules `daggry/command`, `daggry/limit`, `daggry/rubric` and `daggry/human`, and three validators you list without an entry.

<WhoValidates />

| Who decides | `uses` | Daggry seals | The entry passes when |
|---|---|---|---|
| Code, from a command | `daggry/command` | A `measurement` | Its outcome is `pass`. |
| Code, from a number | `daggry/limit` | A `verdict` | Its outcome is `pass`. |
| Code that Daggry ships | `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline` | A `verdict` | Its outcome is `pass`. |
| A model | `daggry/rubric` | A `verdict` | Its outcome is `pass`. |
| A person | `daggry/human` | An `approval` for a yes, an `input` for any other reply | An `approval` exists for the digest, from a member of the group that was asked. |

- **Each record is bound to a digest.** It holds for one version of one kind, so the trail shows what passed on which version.
- **`daggry/no_regression` seals one more record.** It makes the runner measure the baseline too, a `base` measurement once in a run. The runner takes it at run start, after `setup` and before the first step, on the baseline checkout. A replacement pod takes it again if it is not sealed yet. Its id is `base` and it carries no step.
- **An agent never decides.** `daggry/agent` cannot appear in `approvals`. Daggry writes every measurement, verdict and approval itself.

For the order of the entries and how a step passes, see [Approvals](/reference/approvals).

## A command validator

A command validator runs a command on the work and reports. Use one for anything a program can decide: tests, a link scan, a build, a comparison of two files.

Define the command once in `commands`. The validator names it in `runs`.

```yaml
# .daggry/project.yaml (excerpt)
commands:
  compare_export: { run: [sh, scripts/compare-export.sh] }
validators:
  export_matches: { uses: daggry/command, runs: project/compare_export, report: document }
```

List the validator in the `approvals` of the step that produces the work.

```yaml
run_export:
  uses: daggry/command
  runs: project/export_data
  produces: [daggry/change]
  approvals: [project/export_matches]
```

| Key | Required | Meaning |
|---|---|---|
| `uses` | yes | `daggry/command`. |
| `runs` | yes | The reference of a command: `project/<name>` for a key of `commands`. The command is an argv array, and it holds `timeout`, `env` and `needs`. A timeout stops the command and the measurement is `fail`. |
| `report` | no | How Daggry reads what the command reported: one of `exit-code`, `document`, `junit`, `tap`, `sarif` or `cobertura`. Default: `exit-code`. See [How Daggry reads the report](#how-daggry-reads-the-report). |
| `report_file` | no | The file the command writes its report to, relative to the workspace root. The runner reads it. Absent: the runner reads standard output. Required for `junit` and `cobertura`. |
| `reruns` | no | Project config only: the catalog schema does not take it. A whole number from 0 to 5. After a fail, the command runs up to this many more times. Default: `0`. See [Reruns and flaky tests](#reruns-and-flaky-tests). |
| `preview` | no | `true` lets the agent also run the validator on its working copy, as a preview that seals nothing. Default: `false`. See [Who runs a validator](/reference/project-config#who-runs-a-validator). |
| `subjects` | no | The kinds the validator decides on. Default: `[daggry/change]`. See [What a validator decides on](#what-a-validator-decides-on). |
| `reads` | no | More kinds the command needs. See [What a validator decides on](#what-a-validator-decides-on). |

The command runs on the tree of the latest sealed change, in the run's pod. A sealed commit is the unit that the trail records. See [Who runs a validator](/reference/project-config#who-runs-a-validator).

### From command to measurement {#from-command-to-verdict}

<ValidatorFlow />

The command reports and Daggry seals the report as a measurement. The validator passes when the outcome of the measurement is `pass`. Daggry seals no verdict over a command validator. The other entries that are not a person still run, and the work goes back with every failing finding. See [Order](/reference/approvals#order).

### How Daggry reads the report

The `report` key picks how Daggry turns what the command reported into a [measurement](/reference/kinds#daggry-measurement). The default is `exit-code`: 0 is `pass`, non-zero is `fail`, and a command that could not run is `error`. For `document` and the formats of tools, see [Report formats](/reference/project-config#report-formats). The command writes its report to `report_file`, or to standard output when `report_file` is absent. The runner reads the file or the output and parses it by `report`. Code that an agent wrote can forge the report of a validator that runs it, and the human review of the pull request is the backstop.

To require a level of code coverage, read a Cobertura report with a command validator, and list a `daggry/limit` on its `metrics.line_coverage` after it.

### Reruns and flaky tests

A test that fails now and then wastes attempts. Set `reruns: 2` and the command runs up to two more times after a fail.

- **A pass in any run is a pass.** Daggry seals every run.
- **A finding that passed on a rerun is marked `flaky: true`.** The trail shows which tests needed it.
- **A command that ran is `fail` or `pass`, never `error`.** A command that ran and exited non-zero is `fail`, with or without a report. A Rust compile error is a `fail`, so the work goes back for rework. `error` means the command could not run: setup failed, a service was not ready, the pod was lost, or a report that is required is unreadable after exit 0. An `error` costs no attempt. The pod ends and Daggry replaces it, which costs one pod start: see [Pod starts](/reference/workflow-rules#pod-starts).

`reruns` lets the work pass. It does not repair the test. Read the `flaky: true` marks in the trail and fix those tests.

### What the agent sees on a fail

The agent gets the failing findings and the tail of the command's output, as data. The output is a run log, not evidence: it is not sealed. To give the agent more, report findings with a message and a locator in a result document.

## A model validator

A model validator decides one criterion that no command can decide, such as "the summary reads plainly". It is not an agent that grades its own work: it is a different model, working under a rubric that a person approved.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  plain_language: { uses: daggry/rubric, rubric: rubrics/plain-language.md, engine: coder, criterion: AC-3 }
```

| Key | Required | Meaning |
|---|---|---|
| `uses` | yes | `daggry/rubric`. |
| `rubric` | yes | The path of the rubric file. |
| `engine` | yes | The name of an entry of `engines` in the tenant config. |
| `criterion` | no | The id of one criterion of the plan, such as `AC-3`. The validator decides that criterion and no other. Absent: the model decides on the change as a whole and receives its diff. |
| `subjects` | no | The kinds it decides on. Absent: the one kind the step produces. |

List it after the command validators. When `criterion` is set, the step must hold `daggry/plan`. See [Add a model validator](/guide/how-to/add-a-validator#add-a-model-validator) for the steps to approve a rubric.

- **It reads the trail.** It is given the evidence trail of the run so far, as sealed. The trail holds text that an attacker can write, such as an issue or a comment, so a rubric can be misled. Without `criterion` it also gets the diff, a blob that Daggry stores with the change and names by `diff_digest`. The diff is the diff against `base`. It never gets the workspace, the network or the signing key.
- **It answers `pass` or `fail`.** It must cite text that it quotes from the trail or the diff. Code confirms that each quotation exists in that text. It does not confirm that the quotation supports the pass, so a rubric alone never decides a step. A finding that code cannot confirm is advice, and no pass rests on it.
- **It runs in the control plane.** The credential of its engine stays there, and the cost is sealed as `usage`.
- **Its answer has the class `assessed`.** The rubric file is read from the baseline. Keep it in the area `rubrics`, which is protected by default.
- **A rubric counts when a tenant admin approved it.** The digest, the sha256 of the rubric file at the baseline, must be in the tenant's `rubrics`. Daggry checks this at the first pod start. A rubric that is not approved ends the run `failed` with `run-refused` and the reason `rubric-not-approved`. No attempt is spent and no engine money. `daggry inspect` prints the digest. See [`rubrics`](/reference/tenant-config#rubrics).
- **It runs again on an update from the base.** A `fail` on the result is a finding that sends the work back, like any other non-pass.

A rubric is advice that a person chose to count. It is never the only validator of a step.

| Refused | Error |
|---|---|
| A step whose rubric validators are not accompanied by a code or limit entry that decides on the same subject | `rubric-alone` |

Use a different engine entry for the rubric than for the lead of the step. Daggry cannot check that two entries reach different models.

It takes one criterion, or the whole change. To decide several criteria, define one validator for each.

## A person validator

A person validator asks a group of people and waits. Use one for the decisions that a person must own, such as a plan, a spec or a merge.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  product_owner: { uses: daggry/human, group: product_owners, wait: 604800 }
  design_owner:  { uses: daggry/human, group: product_owners, subjects: [daggry/spec, daggry/plan] }
  maintainer:    { uses: daggry/human, group: maintainers }
  dba:           { uses: daggry/human, group: database_admins }
```

All keys except `uses` are optional.

| Key | Meaning |
|---|---|
| `group` | A group of the [tenant config](/reference/tenant-config#groups). Any one member can say yes. Absent: the tenant's `default_group`. |
| `wait` | How long the run waits, in seconds. It can only lower the tenant's `limits.wait`. |
| `subjects` | The kinds it decides on. Absent: the one kind the step produces. On a step that produces several kinds, refused (`no-single-subject`). |

A `daggry/human` that you list directly is a person validator with the default group and no other key. Use it when you have no validator of your own to list. A catalog can list it too, so a catalog entry can ask a person without requiring a validator from the project.

When everything before it has passed, Daggry asks the group in the thread of the run.

A yes seals an `approval` bound to the digest of the version. Any other reply seals an `input`. For what each reply does, see [What counts as a yes](/reference/conversation#what-counts-as-a-yes).

- **The asked group decides.** A member of another group, a person outside the groups, a specialist and code can never approve. Membership is enough: write access is not needed. A run pins the members of each group when it starts.
- **The outcome is the person's yes.** A person validator seals no verdict.
- **To ask two groups, list two person validators.** Daggry does not require two different people in one entry and cannot count yeses from one group. For two people, see [Require two people](/guide/how-to/add-a-validator#require-two-people).
- **The approval names the validator that was asked.** A grant to a stuck step names the first person validator of the step. An unfreeze grant names none. A yes to a workflow that a model wrote names `daggry/human`.

For how Daggry knows a person on a channel and who it listens to, see [Comments and approvals](/reference/conversation).

## A limit

A limit holds a number to a bound. Use one to keep a change small, to count findings, or to ask a person only when a change touches something sensitive.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  test:          { uses: daggry/command, runs: project/run_tests, report: junit, report_file: reports/junit.xml }
  dba:           { uses: daggry/human, group: database_admins }
  small_change:  { uses: daggry/limit, fact: lines, max: 200 }
  no_skips:      { uses: daggry/limit, of: project/test, fact: findings.skip, max: 0 }
  no_migrations: { uses: daggry/limit, fact: files, in: [project/migrations], max: 0, else: project/dba }
```

| Key | Required | Meaning |
|---|---|---|
| `uses` | yes | `daggry/limit`. |
| `fact` | yes | A change fact: `files`, `lines` or `restored`. With `of`, a whole number from the measurement of that validator: `exit_code`, `findings`, `findings.<outcome>` or `metrics.<name>`. |
| `of` | with a measurement fact | A command validator, as a reference. Refused for a change fact. List it before the limit (`validator-without-measurement`). |
| `in`, `not_in` | no | Area references, such as `project/docs`. Only with `fact: files`, and not both. The limit counts only the changed paths inside (`in`) or outside (`not_in`) the areas. |
| `min`, `max` | at least one | Whole numbers. The limit holds when the fact is within them. |
| `else` | no | A person validator, as a reference: `project/dba` or `daggry/human`. |

- **Change facts come from the sealed change.** Code computes `files` and `lines` over the run's own delta against the `base` of the change, so a path that came in from the default branch is never counted. No agent reports them. A limit never reads the facts of a verdict.
- **`restored` counts every put-back of the run.** A protected path and a frozen path count alike, and it is not the count of one version. A limit with `fact: restored, max: 0` cannot hold again in the run after one put-back. See [Enforcement](/reference/protected-paths#enforcement).
- **A limit decides on `daggry/change`.** With `of`, it decides on the kinds that validator decides on. Put it on any step whose validators decide on the change.
- **A limit entry is not one of the tenant's `limits`.** A limit entry is yours and lives in the project.

A limit seals one verdict. It is `pass` when the fact is within `min` and `max`, `fail` when it is not, and `error` when an input is missing or a metric is not a whole number. It has one finding, with the `fact` as id and a message such as "lines is 38, max is 200".

**`else` asks a person.** A limit with `else` that does not hold still seals a `fail` verdict, so the trail shows why. Then Daggry asks the person validator that `else` names, but only when every other entry of the pass has passed. If another entry fails, the work goes back and nobody is asked. The entry passes when its verdict passes or when that validator has an approval on the same digest. The approval has the limit's verdict among its `parents`, so the lineage shows which `fail` it answered.

- A `fail` that `else` answers does not send the work back. A reply that is not a yes does, as for any person validator.
- An `error` never asks the `else` person. The work goes back.
- A person who is both listed and named in an `else` of one step is refused (`duplicate-validator`).

Put a limit in one of two places.

- **On the step that makes the change**, as `small_change` on a writing step: a change over 200 lines is a non-pass, and the writer gets the facts and makes the change smaller.
- **On an effect step**, as `no_migrations` on the `merge` step of `feature_in_the_open`, which lists `approvals: [project/no_migrations, daggry/human]`: the database administrators are asked only when the change touches `migrations`.

A tenant's [forced approval](/reference/approvals#forced-approvals) applies whatever a limit says.

## Shipped validators

Three validators ship with Daggry. List one in `approvals`. It has no entry and no keys. Each decides on the change.

| Reference | Passes when | Also reads | Needs |
|---|---|---|---|
| `daggry/coverage` (criteria coverage, not code coverage) | Every criterion of the plan is covered by a passing finding of the canonical validator, and no failing finding carries the id of a criterion. One finding for each criterion, in plan order. | `daggry/plan` | A measurement of the canonical validator before it. |
| `daggry/no_regression` | No finding of the baseline measurement disappeared or became skipped. A test that came from the default branch is new, not a regression. A finding id that the default branch removed since the baseline is not a regression either. One `fail` finding for each id that was removed or newly skipped. | Nothing | A measurement of the canonical validator before it. |
| `daggry/fails_on_baseline` | A test for every criterion of the plan fails on the change of the test step, which holds only the stub of the new behaviour. Each test then says something about the work. | `daggry/plan` | `freeze` on the step. |

- **List the canonical validator first.** `daggry/coverage` and `daggry/no_regression` read the findings of `canonical` on the version they decide on. List that validator, or a list that holds it such as `project/core`, before them. Otherwise the file is refused (`validator-without-measurement`).
- **The step must hold the plan.** A step that lists `daggry/coverage` or `daggry/fails_on_baseline` consumes or produces `daggry/plan`, or a kind that extends it. Otherwise the file is refused (`reads-not-present`). The same holds for `daggry/rubric` when `criterion` is set.
- **`daggry/fails_on_baseline` needs `freeze` on its step.** It needs no measurement before it in the list: Daggry takes the `red` measurements with the canonical validator when it seals the change. See [Baseline proof](#baseline-proof).

For the idea in a workflow, see [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first).

## Named lists

A named list is a validator entry whose value is a list of validators. Use one to write the same group of validators once and name it on every step.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  links:        { uses: daggry/command, runs: project/scan_links, report: document }
  small_change: { uses: daggry/limit, fact: lines, max: 200 }
  docs_ok:      [project/links, project/docs_only, project/small_change, project/nothing_restored]
  ship_ready:   [project/core, project/docs_ok, daggry/no_regression, daggry/coverage]
```

A step lists `project/docs_ok` like any validator. The loader replaces the reference with its members, in order, before any other rule runs. `daggry inspect` prints the expanded list.

| Rule | Detail |
|---|---|
| Members | Validators, shipped validators such as `daggry/coverage`, and other lists. A project list can also hold person validators. |
| Nesting | A list can hold a list. A list that holds itself, directly or through others, is refused (`cycle`). |
| Empty | A list has at least one member. |
| Records | A list seals nothing of its own. The trail holds what its members seal. |
| `core` | An ordinary list, such as `core: [project/test, project/no_skips]`: the validators your project runs wherever a step lists `project/core`. |
| The same validator twice | A member that appears twice in a step's list after expansion is refused (`duplicate-validator`), as `project/core` does in `[org/devgate, project/core]` when `org/devgate` holds `project/core`. |
| One slot | A reference to a list where a slot takes one entry is refused (`wrong-sort`). See [Slots](/reference/names#slots). |

A catalog holds a list under a name such as `devgate`, and you write it `org/devgate`. See [Catalog](/reference/catalog).

## What a validator decides on

A record is about one version of one kind. Two keys of a command validator say which kind it decides on and what else the command reads. `subjects` is also a key of `daggry/rubric` and `daggry/human`.

| Key | Value | Meaning |
|---|---|---|
| `subjects` | A list of kinds | The kinds this validator decides on. Work products only: never the work item, a fact kind or a record kind. |
| `reads` | A list of kinds | More kinds the command needs. The step must consume or produce each of them. |

Most validators decide on the change and need neither key. These two use them.

```yaml
# .daggry/project.yaml (excerpt)
commands:
  run_tlc:   { run: [sh, scripts/tlc.sh] }
  trace_conformance: { run: [sh, scripts/trace.sh] }
validators:
  tlc:            { uses: daggry/command, runs: project/run_tlc, subjects: [project/tla_spec] }
  trace_conforms: { uses: daggry/command, runs: project/trace_conformance, report: document, reads: [project/tla_spec] }
```

The workflow `verified_feature` names both. Its first step produces a formal model, the kind `project/tla_spec`, and its second step writes the code.

```yaml
model:
  uses: daggry/agent
  lead: project/formal_methods_engineer
  consumes: [daggry/work_item]
  produces: [project/tla_spec]
  approvals: [project/tlc, project/product_owner]
implement:
  uses: daggry/agent
  lead: project/developer
  consumes: [project/tla_spec]
  produces: [daggry/change]
  approvals: [project/core, project/trace_conforms]
```

- **`tlc` decides on the model.** Its measurement is bound to the digest of the model. The product owner is asked only after `tlc` passed.
- **`trace_conforms` decides on the change and reads the model.** It has no `subjects`, so it decides on the change. `reads: [project/tla_spec]` gives the command the model too. The step `implement` consumes `project/tla_spec`, so the file loads.

A kind that is not a change is not a file in the workspace. The command finds the version it decides on, and each kind in `reads`, under `$DAGGRY_ARTIFACTS/<name>`: here, `$DAGGRY_ARTIFACTS/tla_spec`. See [Kinds of your own](/reference/kinds#kinds-of-your-own).

When `subjects` is absent, the default depends on the entry.

| Entry | Decides on |
|---|---|
| A command validator | `daggry/change`. |
| `daggry/rubric`, `daggry/human` | The one kind the step produces. On a step that produces several kinds, refused (`no-single-subject`). |
| `daggry/limit` with a change fact, and the shipped validators | `daggry/change`, always. |
| `daggry/limit` with `of` | The kinds the `of` validator decides on. |
| Any validator on an effect step | The kind the effect delivers from: the effect's `subject`. For both shipped effects, the change. |

A validator that names a base kind also matches a kind that extends it: one of `daggry/plan` decides on a `project/migration_plan` that extends it. No validator decides on a fact kind, such as `daggry/pull_request`. A command validator can list one in `reads`.

| Refused | Error |
|---|---|
| `subjects` that match none of the kinds the step produces, including a limit or a shipped validator on a step with no `daggry/change` | `validator-matches-nothing` |
| A person or model validator with no `subjects` on a step that produces several kinds | `no-single-subject` |
| A command validator that reads a kind the step neither consumes nor produces. `daggry/coverage` and `daggry/fails_on_baseline` need `daggry/plan` in the step in the same way, and so does `daggry/rubric` when `criterion` is set. | `reads-not-present` |
| A step that holds two kinds that both match one `reads`, such as `daggry/plan` and a kind that extends it | `ambiguous-read` |

## Referring to a validator

A step lists its validators in `approvals`. The origin of each reference says where the validator is defined.

| Reference | Resolves to |
|---|---|
| `project/summaries` | The entry `summaries` in `validators` of this project's config: a validator or a named list. |
| `org/house_style` | The entry `house_style` of the catalog `org`, which the tenant config or the project config pins. |
| `daggry/coverage` or `daggry/human` | The module Daggry ships, with no keys. |

A reference that matches nothing refuses the run (`unresolved-reference`). For the rule in full, see [The origin rule](/reference/names#the-origin-rule).

## When a validator counts as evidence

A validator you define counts as evidence by default, because an agent cannot change it. Daggry reads the project config from the baseline. The files that a command's `run` names are protected paths. See [What a project adds](/reference/protected-paths#what-a-project-adds).

| Validator | Counts when |
|---|---|
| Shipped | Always. Daggry ships it. |
| In the project | Daggry reads it from the baseline. |
| In a catalog | The tenant config pins the catalog at a digest. A catalog that the project config pins counts as the project's own. A new digest counts only after a person accepts it. A catalog list counts only when its `project/` members do. |
| A model validator | The digest of its rubric is in the tenant's `rubrics`. Until then its verdict does not count. |

A tenant can decide not to count what a project defines for itself, with `trust_project: false`. A catalog entry counts when the tenant config pins its catalog. A catalog list counts only when its `project/` members do. A named list of the project counts when all its members do, and `project/core` is such a list. See [`trust_project`](/reference/tenant-config#defaults).

A preview of a command validator on the agent's working copy is never evidence. See [Who runs a validator](/reference/project-config#who-runs-a-validator).

## Facts a validator emits

A verdict holds facts beside its outcome and its findings. A fact says why the verdict came out as it did, for a person who reads the trail. A step passes on the outcome alone, and no key of a workflow reads a fact of a verdict.

| Fact | Type | Emitted by | Meaning |
|---|---|---|---|
| `change_files`, `change_files_in`, `change_files_not_in` | integer | `daggry/limit` with `fact: files`, without or with `in` or `not_in` | Changed paths. |
| `change_lines` | integer | `daggry/limit` with `fact: lines` | Lines added and removed against the baseline. |
| `change_restored` | integer | `daggry/limit` with `fact: restored` | Put-backs in the run. |
| `value` | integer | `daggry/limit` with `of` | The number read from the measurement. The finding says which. |
| `criteria_covered` | integer | `daggry/coverage` | Criteria covered by a passing finding. |
| `criteria_uncovered` | integer | `daggry/coverage` | Criteria with no passing finding. |
| `all_covered` | boolean | `daggry/coverage` | No criterion is uncovered. |
| `findings_removed` | integer | `daggry/no_regression` | Finding ids in the baseline that are absent now. |
| `findings_newly_skipped` | integer | `daggry/no_regression` | Finding ids that are skipped now and were not in the baseline. |
| `red` | boolean | `daggry/fails_on_baseline` | The test failed on the change of the test step. See [Baseline proof](#baseline-proof). |
| `rubric_pass` | boolean, class `assessed` | `daggry/rubric` | The model's answer for its criterion. |

For the record, see [daggry/verdict](/reference/kinds#daggry-verdict).

## Verification rules

These exact rules produce the verdicts of limits and shipped validators. You do not need them to write a validator.

### Verdict rules

Code seals a verdict by these rules.

- A verdict carries `derived` facts, and `assessed` facts from a model validator, never `claimed` ones.
- A fact value is a boolean, an integer or a string. A fact name starts with a letter or `_`, then holds letters, digits, `_` or `-`, and is unique within a verdict.
- The same trail gives an equal verdict from a limit or a shipped validator. They read nothing but the trail.
- When an input is missing or malformed, the verdict is `error` with no facts, and it is still sealed.
- One malformed measurement makes every verdict that reads it an `error`. A measurement is malformed when its `label` is not `base`, `head` or `red`, when `criterion` is missing on `red` or present on another label, or when a field is missing or mistyped.

### Coverage and the carry rule

A criterion is covered when a finding with the outcome `pass` in the canonical validator's `head` measurement carries its id, and no finding that carries the id has the outcome `fail`. A finding with any other outcome covers nothing. One failing test that carries an id blocks that criterion, even when other tests that carry it pass. A repeated criterion id counts once.

Daggry cannot tell a test that matters from one that merely fails first. It matches ids and outcomes, not meaning. A weak test for a criterion still covers it, so review the tests that a plan's criteria name.

A finding carries an id when, after lowercasing both ids and replacing every non-alphanumeric character with `_`, the criterion id occurs in the finding id between characters that are not letters or digits, or at an end. An id with no alphanumeric character carries nothing.

For a software project, a finding is a test. With `junit`, its id is `classname.name`, and `name` alone when the report gives no `classname`. So `AC-1` is carried by the test `tests.orders.ac_1_rejects_empty` and is not carried by a test for `AC-10`.

### Baseline proof

A baseline proof shows that the test for a criterion says something about the work: the test fails on the baseline and passes after the work. In a workflow it is a step of its own. A step with `freeze` writes the tests and lists `daggry/fails_on_baseline` in its `approvals`, and a later step does the work.

| Rule | Detail |
|---|---|
| Where | `daggry/fails_on_baseline` is valid only on a step with `freeze`. Elsewhere the file is refused (`proof-without-freeze`). |
| What it decides on and reads | It decides on the change of that step and reads the plan. |
| The `red` measurement | The canonical validator's result on the sealed change of that step: the baseline plus everything the step wrote, the stub that makes a test compile included. Daggry runs the canonical validator once on that change and seals one `red` measurement for each criterion of the plan, each read from that one run. They share one id, and the field `criterion` tells them apart. |
| Red | The exit code is not 0, and a finding that carries the criterion id has the outcome `fail`. |
| The verdict | `pass` when the measurement of every criterion of the plan is red. The verdict holds the fact `red`. |
| What freezes | After the step passes, only the paths of the tests are frozen. A stub is ordinary code that a later step replaces. |

Every criterion of a plan must be behaviour that the baseline lacks: a criterion that already holds can never be red, and `daggry/no_regression` guards what must not change. For a software project, the proof is a new test that fails on the change of the test step, which holds only the stub of the new behaviour. A run with no test results, such as a compile failure, is not red.

Write each test so that the module under test is imported inside the test, with a dynamic `import()` in Node. A module that does not exist yet then fails as a test case, and the case carries the criterion id in its name. An import at the top of the file fails the whole file and leaves no finding with the id.

In Rust, a test of a function that does not exist yet does not compile, and a compile failure is not red. Make the test compile first. In the same step as the test, add a stub with the signature and a body that returns a wrong value or calls `todo!()`. The specialist of the step needs `writes` for the area of the stub. Red is measured on the change of that step, so the stub is part of it. The test then runs and fails at run time, and its name carries the criterion id.

```rust
// src/export.rs: the stub, so that the test compiles
pub fn to_csv(_orders: &[Order]) -> String {
    todo!()
}

// tests/orders.rs: the test for the criterion AC-1
#[test]
fn ac_1_export_has_a_header_row() {
    let csv = shop_web::export::to_csv(&[]);
    assert!(csv.starts_with("id,date,total"));
}
```

Read the result with `report: junit`: a Rust test runner such as `cargo nextest` writes JUnit XML. See [Rust](/guide/how-to/prepare-images#rust).

A proof that is not red reports one of these findings.

| Finding | Meaning |
|---|---|
| `no findings` | The measurement holds no finding. |
| `exit code is zero` | The validator passed on the change of the test step. |
| `no finding carries <id>` | No finding id carries the criterion id. |
| `no finding carrying <id> failed` | The findings that carry the id did not fail. |

### No-regression facts

`daggry/no_regression` compares the `base` measurement, which is the baseline measurement, with the `head` measurement. For a software project, it counts tests. A renamed finding id counts as removed, and a finding id that appears twice in one measurement counts as its last record. For the two facts it emits, see [Facts a validator emits](#facts-a-validator-emits).

**A revert is not a regression.** A change that a `daggry/revert` step produced passes `daggry/no_regression` with no comparison, because a revert removes tests on purpose. The other validators of the step decide as usual.

## Next steps

- [Protected paths](/reference/protected-paths)
