# Judges

*Reference*

A judge turns the evidence trail of a run into a verdict. Validators in a step's `approvals` get a default judge, so most steps name none. Name a judge in `approvals` to add a condition, such as "every criterion is covered", or to write your own. This page is for anyone who writes workflows or project configs, and for anyone who builds a judge. For the validators that produce measurements, see [Validators](/reference/validators).

Validators measure, judges judge, and only an approver approves.

The examples on this page are illustrative.

## Name a judge in a step

List the judge in the step's `approvals`, after the validators it depends on. This step of the workflow `issue_to_pr` names one judge directly, `coverage@1`, and one more inside the check `devgate@3`.

```yaml
dev:
  uses: "agent@1"
  lead: "developer"
  consumes: ["plan@1", "change@1"]
  produces: ["change@1"]
  approvals: ["devgate@3", "coverage@1"]
  attempts: 5
```

`devgate@3` is a check that a catalog publishes. It expands to `project`, `licence_terms@1`, `no_regression@1`. So the step runs two validators and three judges: the default judge over the two measurements, then `no_regression@1`, then `coverage@1`.

A judge name is one that Daggry ships, such as `coverage@1`, a bare name from `judges` of your project config, or a name a catalog publishes. The shape of the name says which. See [References](/reference/names#the-shape-rule).

## The model

A step's `approvals` run in the order listed. A validator measures, and Daggry seals its measurement. After validators listed next to each other, the default judge seals one verdict over their measurements. Each judge you name seals one verdict of its own. The first entry that does not pass decides, and the entries after it do not run on that version.

Each part has one job.

- A **validator** measures and never produces a verdict.
- A **judge** decides and never touches the workspace. It returns an outcome, findings and facts. Daggry seals the verdict, and a judge never produces a measurement.
- An **approver** is a person's yes. No judge and no agent can give it.

When a verdict is not a pass, the work goes back to the step that produced the judged version. See [Rework](/reference/workflow-rules#rework). For the order and for the other sorts of entry, see [Approvals](/reference/approvals#order).

### What every judge is given

Every judge, of every sort, is given the same thing: the evidence trail of the run so far, as sealed. That is every sealed record, with its kind, id, digest, parents and fields, and with the class of each field, so a judge can tell `derived` from `claimed`. The trail holds the plan, every measurement of the run, including the baseline's, earlier verdicts, and so on.

- Each verdict is bound to the digest of the version it judges. That version is the first of the verdict's `parents`.
- A judge never gets the workspace, the network, the clock or the signing key.

What differs between the sorts is who wrote the judge and how it decides, not what it can see. A judge can read a claimed field as data, such as the criteria of a plan, but a pass rests on what code derived. See [Fact classes](/reference/evidence-trail#fact-classes).

## The four sorts of judge

<JudgeKinds />

The diagram shows the four sorts side by side: what each decides and who vouches for it. The table lists them, in the order you meet them. Only the default judge needs no name.

| Sort | Named in `approvals` as | Decides | Vouched for by |
|---|---|---|---|
| Default judge | Nothing. It follows validators listed next to each other. | Every measurement passes and the validator thresholds hold. | Daggry |
| Shipped judge | `coverage@1`, `no_regression@1` or `fails_on_baseline@1`. | One fixed condition. See [Shipped judges](#shipped-judges). | Daggry |
| Custom judge | A bare name from `judges` of `.daggry/project.yaml`, or a name a catalog publishes. | Whatever your command decides. | Your project config, read from the baseline, or the catalog at its pinned digest |
| Rubric judge | A bare name from `judges` of `.daggry/project.yaml`, or a name a catalog publishes. | One criterion, under a rubric. | A person, who approves the rubric |

## Default judge

The default judge turns measurements into a verdict, so a validator needs no judge of its own. It seals one verdict for each set of validators that are listed next to each other in `approvals`, with nothing between them.

The verdict is `pass` when every measurement of the set passes and the `verification.thresholds` of the project config hold for those validators. Otherwise it is `fail`, or `error` when an input is missing or malformed. It emits one finding for each validator: `pass` when the measurement's outcome is `pass`, else `fail`. See [verification](/reference/project-config#verification).

The table shows three lists and the verdicts the default judge seals.

| `approvals` | Verdicts of the default judge |
|---|---|
| `["export_matches"]` | One, over the measurement of `export_matches`. |
| `["project", "trace_conforms"]` | One, over the measurements of the project's validators and of `trace_conforms`. |
| `["devgate@3", "coverage@1"]` | One, over `project` and `licence_terms@1`. The two entries that follow are judges. |

The members of a check count as if they were written out, so a check does not start a new set.

## Shipped judges

Three judges ship with Daggry. You turn one on by listing its name in `approvals`. Each judges the change. The table lists them.

| Name | Passes when | Also reads | Needs |
|---|---|---|---|
| `coverage@1` | A passing finding of the canonical validator covers every criterion of the plan. It emits one finding for each criterion, in plan order. | `plan@1` | `project` listed before it. |
| `no_regression@1` | No finding of the baseline measurement disappeared or became skipped. It makes Daggry measure the baseline too, and emits one `fail` finding for each id that was removed or newly skipped. | Nothing | `project` listed before it. |
| `fails_on_baseline@1` | A frozen test for every criterion of the plan fails on the baseline. This shows that each test says something about the work. | `plan@1` | `freeze` on the step. |

Three rules follow from the table.

- **`project` comes first.** `coverage@1` and `no_regression@1` read the findings of the project's validators on the version they judge. So `project` must be listed before them, directly or inside a check. Without it the file is refused (`judge-without-measurement`). To fix it, write `["project", "coverage@1"]`.
- **The step must hold the plan.** A step that lists `coverage@1` or `fails_on_baseline@1` must consume or produce `plan@1`, or a kind that extends it. Otherwise the file is refused (`reads-not-present`).
- **`fails_on_baseline@1` needs `freeze`.** It is valid only on a step with `freeze`, and a file that lists it elsewhere is refused (`proof-without-freeze`). It does not need `project`: Daggry measures the frozen tests on the baseline itself. A step whose tests are meant to fail does not list `project`.

This step of `issue_to_pr` writes the tests and proves them.

```yaml
test_writer:
  uses: "agent@1"
  lead: "test_engineer"
  consumes: ["plan@1"]
  produces: ["change@1"]
  approvals: ["fails_on_baseline@1"]
  freeze: ["tests"]
```

For the idea and its use in a workflow, see [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first). For the exact rule, see [Baseline proof](/reference/conformance#baseline-proof).

## Facts a judge emits

A verdict holds facts beside its outcome and its findings. A fact says why the verdict came out as it did, for a person who reads the trail and for a later judge. A step passes on the outcome alone, and no key of a workflow reads a fact. The table lists every fact and the judge that emits it.

| Fact | Type | Emitted by | Meaning |
|---|---|---|---|
| `findings_fail`, `findings_error`, `findings_skip` | integer | Default judge | The findings with that outcome in a measurement. |
| `thresholds_missed` | integer | Default judge | The validator thresholds that do not hold. |
| `criteria_covered` | integer | `coverage@1` | Criteria covered by a passing finding. |
| `criteria_uncovered` | integer | `coverage@1` | Criteria with no passing finding. |
| `all_covered` | boolean | `coverage@1` | No criterion is uncovered. |
| `findings_removed` | integer | `no_regression@1` | Finding ids in the baseline that are absent now. |
| `findings_newly_skipped` | integer | `no_regression@1` | Finding ids that are skipped now and were not in the baseline. |
| `red` | boolean | `fails_on_baseline@1` | The test failed on the baseline. See [Baseline proof](/reference/conformance#baseline-proof). |
| `rubric_pass` | boolean, class `judged` | Rubric judge | The judge's answer for its criterion. |
| Any name the verdict holds | boolean, integer or string | Custom judge | Class `derived`. |

For the exact rules, see [Verification internals](/reference/conformance#verification-internals). For the record, see [evidence/verdict@1](/reference/kinds#evidence-verdict-1).

## Custom judge

A custom judge is your command. Use one when a rule needs more than the default judge or the shipped judges give, such as "the plan has at most 8 criteria". It is deterministic: the same trail gives the same verdict. It runs in the control plane's sandbox with only its own script, read from the baseline.

1. Write the command. Daggry writes the evidence trail to standard input as one JSON object, `{"records": [...]}`, with every sealed record of the run so far. Each record has its `kind`, `id`, `digest`, `parents`, `body` and `classes`, the class of each field of the body.

   ```json
   {"records": [
     {"kind": "evidence/plan@1", "id": "plan-1", "digest": "<digest>", "parents": ["<digest of the work item>"],
      "body": {"criteria": [{"id": "AC-1", "text": "An empty name is rejected"}]},
      "classes": {"criteria": "claimed"}}
   ]}
   ```

2. Write `outcome`, `findings` and `facts` to standard output, as one JSON object. Daggry builds the verdict from them and seals it. A fact has a `name` and a `value`, and Daggry marks each `derived`. A fact value is a boolean, an integer or a string. A nonzero exit or malformed output is an `error` verdict.

   ```js
   // scripts/judge-plan-size.mjs: a plan has at most 8 criteria.
   import { readFileSync } from 'node:fs'
   const { records } = JSON.parse(readFileSync(0, 'utf8'))
   const plan = records.filter((r) => r.kind === 'evidence/plan@1').at(-1)
   const n = plan ? plan.body.criteria.length : 0
   const ok = n >= 1 && n <= 8
   console.log(JSON.stringify({
     outcome: plan ? (ok ? 'pass' : 'fail') : 'error',
     findings: [{ id: 'plan_size', outcome: ok ? 'pass' : 'fail', message: `${n} criteria, at most 8` }],
     facts: [{ name: 'plan_criteria', value: n }],
   }))
   ```

   The script reads the latest plan of the run. In a record, the kind `plan@1` is written `evidence/plan@1`. See [Artifact kinds](/reference/kinds).

3. Define it in `judges` in `.daggry/project.yaml`. `run` is an argv array, as for a validator.

   ```yaml
   # .daggry/project.yaml (excerpt)
   judges:
     plan_size: { run: [node, scripts/judge-plan-size.mjs], judges: [plan@1] }
   ```

   `judges: [plan@1]` says what this judge decides on: the plan. The key is needed on a step that produces several kinds, and a judge without it is refused there (`no-single-subject`). On a step that produces one kind, a judge with no `judges` key decides on that kind. See [What a decider judges](/reference/approvals#what-a-decider-judges).

4. List it in the `approvals` of the step that produces the plan. This step of the workflow `feature_in_the_open` produces a spec and a plan, and `plan_size` runs before the person is asked.

   ```yaml
   design:
     uses: "agent@1"
     lead: "software_architect"
     consumes: ["work_item@1"]
     produces: ["spec@1", "plan@1"]
     approvals: ["plan_size", "design_owner"]
   ```

The word `judges` is used for two things. The section `judges` of the project config holds the judges you define. The key `judges` says what one of them decides on.

To share a custom judge across projects, publish it in a catalog. A workflow then lists it by its published name, and it runs from the catalog at the digest your tenant pinned. See [Catalog](/reference/catalog).

## Rubric judge

A rubric judge is a tightly bounded model. Use one when no command can decide a criterion, such as "the summary reads plainly". It is not an agent grading its own work: it is a different model, working under a rubric a person approved.

It is given the same trail as every other judge. What limits it is what it can say.

- It judges one criterion.
- The rubric is approved by a person and pinned by its digest.
- The model is pinned.
- It must answer `pass` or `fail`, and it must cite text quoted from the trail.
- Code confirms each citation. A finding that code cannot confirm is advice, and no pass rests on it.
- Its facts have the class `judged`. Its verdict counts only once a person has approved its rubric.

The trail marks agent-written fields as `claimed`, and the rubric says how to treat them.

Define it in `judges` with `rubric`, `engine` and `criterion` instead of `run`. All three are required, and a definition that lacks one is refused. The table lists the keys.

| Key | Meaning |
|---|---|
| `rubric` | The path of the rubric file. |
| `engine` | The name of an engine of the tenant config. |
| `criterion` | The id of one criterion of the plan, such as `AC-3`. The judge judges that criterion and no other. |

```yaml
# a rubric judge
judges:
  plain_language: { rubric: rubrics/plain-language.md, engine: judge_engine, criterion: AC-3 }
```

List it in `approvals` like any other judge, after the validators. A rubric judge emits one `judged` fact, `rubric_pass`.

A rubric judge always names its criterion. It cannot take the criteria of a plan one at a time.

## When a judge's verdict counts

A verdict lets a step pass only when Daggry can vouch for the judge. The table lists who does.

| Judge | Counts as evidence when |
|---|---|
| Default and shipped | Always. Daggry ships them. |
| Custom, in a project | The project config is read from the baseline, which an agent cannot change, and the files its `run` names are protected paths. |
| Custom, in a catalog | Your tenant allows the catalog and pins its digest. A new digest counts only after a person accepts it. |
| Rubric | A person approved the rubric. Until then its verdict does not count. |

With `trust_project: false` for a workspace, a project's own custom and rubric judges do not count, and a workflow that names one is refused when the run starts. The judges Daggry ships and the judges a catalog publishes still count. See [When a validator counts as evidence](/reference/validators#when-a-validator-counts-as-evidence).

## Next steps

The list names the pages to read next.

- For the `approvals` list and the order its entries run in, see [Approvals](/reference/approvals).
- For every key of a judge, see [Project config](/reference/project-config#judges).
- For a name for a list of validators and judges, see [Add a check](/guide/how-to/add-a-check).
- For the validators that feed the judges, see [Validators](/reference/validators).
