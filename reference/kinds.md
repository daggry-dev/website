# Artifact kinds

Every record in the evidence trail has a kind. Look up the body fields, examples and sealer of each of the ten kinds Daggry defines, and the kinds that your project and your catalogs add. The envelope around every body is in [Evidence envelope](/reference/envelope).

A kind is a reference, such as `daggry/plan`. A kind of your project or of a catalog alias, such as `project/review`, is defined as data: see [Kinds of your own](#kinds-of-your-own).

The example bodies on this page are illustrative. Each is valid under the schema and the policy rules that follow it. Digests shown as short strings such as `ab` pass the schemas, which require only a non-empty string. Real digests are 64 lowercase hex digits.

<KindMap />

For how the records of one run point at each other, see [The evidence trail](/reference/evidence-trail). For the records each step seals, see [What each step seals](/reference/workflow-schema#what-each-step-seals).

## Download

Download the JSON Schema (draft 2020-12) for the `body` of any kind. The schema of the envelope is [evidence-envelope-v1.json](/schemas/evidence-envelope-v1.json).

| Kind | File |
|---|---|
| `daggry/spec` | [evidence-spec-v1.json](/schemas/evidence-spec-v1.json) |
| `daggry/plan` | [evidence-plan-v1.json](/schemas/evidence-plan-v1.json) |
| `daggry/measurement` | [evidence-measurement-v1.json](/schemas/evidence-measurement-v1.json) |
| `daggry/verdict` | [evidence-verdict-v1.json](/schemas/evidence-verdict-v1.json) |
| `daggry/approval` | [evidence-approval-v1.json](/schemas/evidence-approval-v1.json) |
| `daggry/input` | [evidence-input-v1.json](/schemas/evidence-input-v1.json) |
| `daggry/change` | [daggry-change-v1.json](/schemas/daggry-change-v1.json) |
| `daggry/observation` | [daggry-observation-v1.json](/schemas/daggry-observation-v1.json) |
| `daggry/run_lock` | [daggry-run-lock-v1.json](/schemas/daggry-run-lock-v1.json) |
| `daggry/work_item` | [daggry-work-item-v1.json](/schemas/daggry-work-item-v1.json) |

The result document a validator you define writes is not a sealed kind. Its schema, `daggry/result@1`, is in [Project config](/reference/project-config#result-document).

## The ten kinds

| Kind | Holds | Sealed by |
|---|---|---|
| `daggry/spec` | What the work must achieve: a summary and acceptance criteria. | Control plane, from the body an agent step hands in, or from a spec a person hands in as a run input. |
| `daggry/plan` | How the work is built and proved: the criteria a specialist plans. | Control plane, from the body an agent step hands in. |
| `daggry/measurement` | What a validator reported on one version. | Control plane, from the runner's record of a validator's run. |
| `daggry/verdict` | What a validator decided from the evidence trail. | Control plane, from the validator's verdict body. |
| `daggry/approval` | A person's yes, bound to one digest. | Control plane, when a member of the group that is asked says yes: an approving review, a reply or `daggry approve`. |
| `daggry/input` | Something said in the thread of a run. | Control plane, when a comment arrives, an agent posts in the thread or Daggry reports something, such as the reason a merge failed. |
| `daggry/change` | A version of the workspace, the paths it changed and the frozen set. | Control plane, after it accepts the work of a step that produces `daggry/change`. |
| `daggry/observation` | Something that happened in a run or in the tenant: an effect delivered its result, a protected path was restored, a step will run again, a try failed, a step used its attempts, a wait expired, an engine did not answer, a run was parked, stopped or refused, a try or call spent something, a group was asked, the head of a branch changed, a merge was blocked, a tenant config was applied, a signing key was rotated or a start was skipped or refused. | Control plane, from the runner's report or from its own state. |
| `daggry/run_lock` | What a run pins. | Control plane, when the run's pod first starts. |
| `daggry/work_item` | The objective of a run, and the workspace and request it is for. | Control plane, when the run is accepted. |

Each kind is a JSON Schema (draft 2020-12) for the artifact's `body`. Every object in every schema refuses unknown fields. The `$id` of a schema is the kind and the format version: `daggry/plan@1`.

A `daggry/` kind that Daggry does not ship is refused as an unknown kind.

A body that does not fit its schema is refused with the JSON pointer of the offending value: ``body of `<kind>`: <message> (at `<location>`)``.

### Reading the field tables

Each field table has these two columns besides the name, the type and the constraints.

| Column | Meaning |
|---|---|
| Req | Whether the schema requires the field. |
| Class | The field's fact class: `claimed` (an agent, a person or an engine module reported it), `derived` (code computed it from sealed records), `assessed` (a model validator's answer) or `-` (no class). A pass rests on `derived` fields, and on `assessed` fields once a person has approved the rubric. See [Fact classes](/reference/evidence-trail#fact-classes). |

### Who seals what

The control plane seals every kind.

| Kind | Artifact id | `parents` |
|---|---|---|
| `work_item` | `work-item` | None. It is the first record of the run. |
| `run_lock` | `run-lock` | None. The first pod start seals the lock. |
| `spec` | `spec-<n>` | The latest version of each kind its step consumes. Then the spec before it, if there is one. Then every input sealed since. For a spec a person hands in as a run input: the work item. |
| `plan` | `plan-<n>` | The same, with the plan before it. |
| `change` | `change-<n>` | The same. For a step that amends the change, the change before it is one of the versions it consumes. |
| A body of a [kind of your own](#kinds-of-your-own) | `<kind>-<n>`, such as `review-1` | The same, with the version before it of its own kind. |
| `measurement` | `<step>-head` for the canonical validator, `<step>-head-<name>` for any other validator, `base`, `<step>-red` | The version it measured. None for `base`. |
| `verdict` | `verdict-<n>` | The version it decides on, first. Then the measurements it decided from, and the version of each kind its validator also reads: the plan for `daggry/coverage` and `daggry/fails_on_baseline`. |
| `approval` | `approval-<n>` | The one version it approves. For a person's answer to a limit that did not hold: that version, then the limit's verdict. For a grant to a stuck step: the version the step last failed on. For an unfreeze grant: the latest change. For a yes to a workflow that a model wrote: the run lock. |
| `input` | `input-<n>` | The version it answers. For a reply from the group that is asked: the version it was asked about. For any other input: the latest sealed spec, plan or change when it arrived, or the work item before the first. |
| `observation` | `<step>-delivered-<n>` for a delivery, `<step>-restored-<n>` for a path put back, `observation-<n>` for any other. A tenant observation (`tenant-applied`, `key-rotated`, `start-skipped`, `start-refused`) is `observation-<n>`, counted in the tenant. | For a delivery: the versions its effect step consumes. For `usage`: the version the try produced, or the one it was asked about. For `asked`: the version it is asked about. For any other: what it concerns, such as the new version that made a step stale, or the latest change for a path put back. A tenant observation has none. |

Read the table with these rules.

- **What a step consumed is what its work builds on.** The latest version of each kind in the step's `consumes` is a parent of what the step produces. A first version whose step consumes nothing names the work item.
- **A new version names what caused it.** `spec-2` names `spec-1` and each input sealed between the two, so you can walk from a version back to the replies that led to it. Code fills `parents` from the trail. A specialist never writes it.
- **`<n>` counts from 1 in each run, for each kind.** `plan-2` is the second plan of the run, whichever step or attempt sealed it. In `<step>-delivered-<n>`, `<n>` is the version of the fact kind.
- **The id of a measurement repeats.** When a step tries again, its new measurements have the same ids as before. The parent says which version each one measured. The `base` measurement has the id `base`, and it carries no `daggry/step`. The `red` measurements of one change share the id `<step>-red`, and the field `criterion` tells them apart.
- **A step hands in only the kinds in its `produces`.** An agent never writes a seal field.

For the whole map, with a diagram and a run record by record, see [The evidence trail](/reference/evidence-trail). For the `meta` keys stamped on each kind, see [Stamped keys](/reference/envelope#stamped-keys).

## Naming a kind in a workflow

A workflow names kinds in `inputs`, `outputs`, `consumes` and `produces`. It writes a kind as a reference, such as `daggry/plan`, and the record in the trail carries the same kind. Use the table to see where a workflow can name each.

| In a workflow | A workflow can name it in |
|---|---|
| `daggry/work_item` | `inputs` and `consumes`. Every step can read the work item, so naming it is never required. |
| `daggry/spec` | `inputs`, `outputs`, `consumes`, `produces` |
| `daggry/plan` | `inputs`, `outputs`, `consumes`, `produces` |
| `daggry/change` | `inputs`, `outputs`, `consumes`, `produces` |
| A [kind of your own](#kinds-of-your-own), such as `project/review` | `inputs`, `outputs`, `consumes`, `produces` |
| A [fact kind](#fact-kinds), such as `daggry/pull_request` | `outputs`, `consumes`, and the `produces` of its effect step |
| `daggry/input` | Nowhere. Every step can read every input. |
| `daggry/measurement`, `daggry/verdict`, `daggry/approval` | Nowhere. They are the result of a step's `approvals`. |
| `daggry/observation`, `daggry/run_lock` | Nowhere. Daggry writes them itself. |

A kind that cannot be named is refused. A workflow that names `daggry/input`, a decision kind, `daggry/observation` or `daggry/run_lock` is refused (`always-readable-kind`). See [Consumes and produces](/reference/workflow-schema#consumes-and-produces).

A person can hand in a spec as a run input. Whether a plan or a change can be handed in is an [open point](/roadmap#open-points).

`daggry/change` is the one kind that is a version of the workspace. Anything that is a file in the repository is part of a change. Only a step that produces `daggry/change` can write the workspace.

## Kinds of your own {#kinds-of-your-own}

A step often hands on something that is not a spec, a plan or a change: a review, a list of sources, a formal model. A kind of your own gives such a work product a name, so that steps can consume it and code can decide on it. You define one as data, in `kinds` of the project config or of a catalog. A workflow names it `project/review` or `org/audit_report`.

Define kinds of your own like these two in the example project.

```yaml
# .daggry/project.yaml (excerpt)
kinds:
  review:   { media: text/markdown }
  tla_spec: { media: text/x-tla }
```

Set these keys in a definition. For the section itself, see [kinds](/reference/project-config#kinds).

| Key | Required | Meaning |
|---|---|---|
| `media` | One of `media` and `schema` | A media type, such as `text/markdown`. The body is text of that type, sealed as the step handed it in. |
| `schema` | One of `media` and `schema` | The path of a JSON Schema file. The body is JSON, and Daggry checks it against the schema before it seals it. |
| `extends` | no | The kind this one adds fields to: `daggry/spec`, `daggry/plan` or another kind of your own, as a reference. |

This workflow, `verified_feature`, uses the kind `tla_spec`. The first step writes a formal model of the behaviour, and the second step builds what the model describes.

```yaml
format: daggry/workflow@1
workflow:
  name: "verified feature"
  purpose: "Specify the behaviour formally, check it, then implement it."
  inputs:  [daggry/work_item]
  outputs: [daggry/change]
  steps:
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

Follow the kind through the run.

| Point | What happens |
|---|---|
| `model` hands in the body | The agent hands in the model with its hand-in tool. Daggry seals it as `tla_spec-1`. A command step hands in a body by writing the file `<kind>` in the directory `$DAGGRY_ARTIFACTS`. |
| `tlc` decides on it | The validator `tlc` has `subjects: [project/tla_spec]`, so it measures the model and not a change. It finds the version it decides on under `$DAGGRY_ARTIFACTS/tla_spec`. |
| `product_owner` approves it | The approval is bound to the digest of `tla_spec-1`. |
| `implement` consumes it | The developer gets the body from the trail. The change names `tla_spec-1` as a parent. |
| `trace_conforms` reads it | The validator decides on the change and has `reads: [project/tla_spec]`, so it finds the model under `$DAGGRY_ARTIFACTS/tla_spec` too. |

For `subjects` and `reads` on a validator, see [What a validator decides on](/reference/validators#what-a-validator-decides-on). Follow these rules for a kind of your own.

| Rule | Detail |
|---|---|
| A work product only | A kind of your own is something a step produces. It is never a decision, a fact kind or the work item. |
| A body, not a file | A body is sealed in the trail. It is not a file in the workspace, and it reaches the repository only when a step writes it there as part of a change. |
| Size | Daggry refuses a body larger than the tenant's `limits.body_bytes`. See [Limits](/reference/tenant-config#limits). |
| In the trail | A record of its own, with the id `<kind>-<n>`. Every field of the body is `claimed`: an agent reported it. |
| One lineage for each kind | Versions are counted for the exact reference. `consumes` and `produces` match a kind by its exact reference. A workflow that names two kinds with one name and two origins, such as `project/review` and `acme/review`, is refused (`ambiguous-read`), because ids and paths use the name alone. |
| `extends` | The fields of the base kind stay as they are, and stay required. The kind of your own only adds fields, described by its own `schema`. Every added field is `claimed`. |
| `extends`, and what decides on it | A validator whose `subjects` or `reads` names the base kind also matches the kind of your own. So `daggry/coverage` reads a `migration_plan` that extends `daggry/plan`, and a forced approval of the plan applies to it. |
| `extends`, refused | A kind that extends `daggry/change`, a decision, a fact kind or the work item is refused (`extends-not-allowed`). A step that holds both `daggry/plan` and a kind that extends it, with a validator that reads `daggry/plan`, is refused (`ambiguous-read`). |

## Fact kinds

An effect step delivers something outside the workspace, such as a pull request. What it delivered is a kind too, so that a later step can consume it and the workflow can name it as its result. Such a kind is a fact kind.

| Fact kind | Delivered by | What the record names |
|---|---|---|
| `daggry/pull_request` | `daggry/open_pull_request` | The pull request. |
| `daggry/merge_commit` | `daggry/merge_pull_request` | The commit of the merge (`revision`) and the digest of the approved change that it delivers (`approved_change`). |

Follow these rules for a fact kind.

| Rule | Detail |
|---|---|
| Defined by its effect | The definition of an effect names the one kind it delivers. The two effects that ship with Daggry bring `daggry/pull_request` and `daggry/merge_commit`. See [Effects](/reference/platform#effects). |
| Written only by Daggry | Daggry writes it from the result of the effect. No agent, no command and no person can produce a fact kind, and it cannot be a run input. |
| In a workflow | In `outputs`, in `consumes`, and in the `produces` of its effect step. |
| In the trail | An [`observation`](#daggry-observation) with the event `effect-delivered`. Its `kind` field holds the fact kind as a reference, and its `version` field counts from 1. |
| Versions | An effect that is applied again because its step is stale seals the next version. A retry after a crash seals none. See [Stale steps](/reference/workflow-rules#stale-steps). |
| Order | A step that consumes a fact kind runs after the effect step that delivers it. In `issue_to_pr`, `merge` consumes `daggry/pull_request`, so it runs after `open`. |
| Never decided on | No validator decides on a fact kind. The validators on an effect step decide on the kind the effect delivers from, which is the change for both shipped effects. A validator can list a fact kind in `reads`, and then gets the body of the observation. |

## `daggry/spec` {#daggry-spec}

What the work must achieve, before anyone decides how. A specialist writes it from the objective, and a person approves it where the step lists a person validator. A person can also hand one in as a run input. Each version is a new record with a new digest.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `summary` | string | yes | claimed | Non-empty. What is wanted and why, in a few sentences. |
| `criteria` | array of objects | yes | claimed | At least 1 item. The acceptance criteria. |
| `criteria[].id` | string | yes | - | Non-empty. Unique within the spec. |
| `criteria[].text` | string | yes | - | Non-empty. |

Example:

```json
{"summary": "Customers can export their orders as a CSV file.", "criteria": [{"id": "S-1", "text": "The export holds one row for each order"}, {"id": "S-2", "text": "An account with no orders gets a file with only the header"}]}
```

::: details Schema: daggry/spec@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/spec@1",
  "title": "daggry/spec@1: what the work must achieve, as acceptance criteria",
  "description": "The body of a spec. A step hands it in, or a person does as a run input.",
  "type": "object",
  "required": [
    "summary",
    "criteria"
  ],
  "additionalProperties": false,
  "properties": {
    "summary": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed",
      "description": "What is wanted and why, in a few sentences."
    },
    "criteria": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/criterion"
      },
      "minItems": 1,
      "x-fact-class": "claimed",
      "description": "The acceptance criteria. Each id is unique within the spec."
    }
  },
  "$defs": {
    "criterion": {
      "type": "object",
      "required": [
        "id",
        "text"
      ],
      "additionalProperties": false,
      "properties": {
        "id": {
          "type": "string",
          "minLength": 1,
          "description": "The criterion id, such as AC-1."
        },
        "text": {
          "type": "string",
          "minLength": 1,
          "description": "What must be true."
        }
      },
      "description": "One acceptance criterion."
    }
  }
}
```
:::

## `daggry/plan` {#daggry-plan}

How the work is built and proved: the criteria a specialist plans from the spec. Where the step lists a person validator, a yes seals an approval bound to the plan's digest.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `criteria` | array of objects | yes | claimed | At least 1 item. |
| `criteria[].id` | string | yes | - | Non-empty. |
| `criteria[].text` | string | yes | - | Non-empty. |

Constraint beyond the schema: criterion ids are unique within a plan and compared exactly (`c1` and `C1` differ). A duplicate is refused at `/criteria/<i>/id` with ``duplicate criterion id `<id>` ``.

`criteria` is `claimed`, so no pass rests on the text of a criterion. `daggry/coverage` and `daggry/fails_on_baseline` read the ids of the criteria as data, and decide from the findings of a command validator. See [Shipped validators](/reference/validators#shipped-validators).

Example:

```json
{"criteria": [{"id": "AC-1", "text": "An empty name is rejected"}, {"id": "AC-2", "text": "A name over 64 characters is rejected"}]}
```

::: details Schema: daggry/plan@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/plan@1",
  "title": "daggry/plan@1: the acceptance criteria an agent plans",
  "description": "The body of a plan. A step hands it in.",
  "type": "object",
  "required": [
    "criteria"
  ],
  "additionalProperties": false,
  "properties": {
    "criteria": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/criterion"
      },
      "minItems": 1,
      "x-fact-class": "claimed",
      "description": "The acceptance criteria the work is validated against."
    }
  },
  "$defs": {
    "criterion": {
      "type": "object",
      "required": [
        "id",
        "text"
      ],
      "additionalProperties": false,
      "properties": {
        "id": {
          "type": "string",
          "minLength": 1,
          "description": "The criterion id, such as AC-1."
        },
        "text": {
          "type": "string",
          "minLength": 1,
          "description": "What must be true."
        }
      },
      "description": "One acceptance criterion."
    }
  }
}
```
:::

## `daggry/measurement` {#daggry-measurement}

The result of one validator on one version. A measurement names the validator that ran and its report format, and holds the exit code, an outcome, the findings and the metrics.

Each command validator in a step's `approvals` seals one measurement of the version the step produced. A named list seals one for each command validator it holds. See [Validators](/reference/validators#how-daggry-reads-the-report).

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `validator` | string | no | derived | The validator that ran, as a reference such as `project/test` or `org/licence_terms`. Never a named list: a measurement names the validator that ran. |
| `label` | string | yes | derived | Non-empty. Policy: `base`, `head` or `red`. |
| `revision` | string | yes | claimed | Non-empty. The version of the workspace that was measured. In a git workspace it is a commit, as 40 lowercase hex digits. |
| `criterion` | string | no | derived | Non-empty when present. Policy: required for `red`, refused for `base` and `head`. |
| `report` | string | no | derived | Non-empty. The report format of the validator: `exit-code`, `document`, `junit`, `tap`, `sarif` or `cobertura`. |
| `exit_code` | integer | yes | derived | Any integer. |
| `outcome` | string | no | derived | `pass`, `fail` or `error`. See [Outcome](#outcome). |
| `findings` | array of objects | no | derived | Can be empty. |
| `findings[].id` | string | yes | - | Non-empty. |
| `findings[].outcome` | string | yes | - | `pass`, `fail`, `error` or `skip`. |
| `findings[].locator` | string | no | - | Non-empty when present. Where the finding is, as the result document gives it. |
| `findings[].path` | string | no | - | Non-empty when present. The path part of the locator, when the locator names a file of the workspace. |
| `findings[].message` | string | yes | - | Any string, can be empty. |
| `findings[].flaky` | boolean | no | derived | `true` when the finding failed in an earlier run of the command and passed on a rerun of a validator with `reruns`. Absent otherwise. Daggry sets it, never the validator. See [Reruns and flaky tests](/reference/validators#reruns-and-flaky-tests). |
| `metrics` | map | no | derived | From a name to a number. A name starts with a lowercase letter and holds lowercase letters, digits and `_`. |

The control plane fills `validator`, `report`, `outcome`, `findings` and `metrics` on every measurement it seals. The findings and the metrics come from the [result document](/reference/project-config#result-document) of the validator, unchanged.

Daggry applies these policy rules after the schema.

| Rule | Refusal |
|---|---|
| `label` is `base`, `head` or `red`. | `` `x` is not one of `base`, `head`, `red` `` at `/label`. |
| `revision` has the form of a version of the workspace. | A refusal at `/revision`. |
| `red` requires `criterion`. | ``a `red` measurement requires `criterion` `` at the root. |
| `base` and `head` refuse `criterion`. | `` `criterion` is refused of a `base` or `head` measurement `` at `/criterion`. |

A measurement has one of three labels.

| Label | What was measured |
|---|---|
| `base` | The baseline. `daggry/no_regression` makes Daggry take it, once in a run. |
| `head` | The version the step produced, by a command validator in its `approvals`. |
| `red` | The change of a step with `freeze`, by the canonical validator: the baseline plus everything the step wrote. It carries the criterion id it proves. Daggry takes it for a step with `freeze`. See [Baseline proof](/reference/validators#baseline-proof). |

`revision` is `claimed`, so no pass rests on it. The control plane separately checks that a `head` measurement's `revision` equals the last sealed version.

### Outcome

`outcome` says in one word what the validator reported.

| Outcome | When |
|---|---|
| `pass` | The exit code is 0, the result is readable in its report format and a result document, if there is one, says `pass`. |
| `fail` | The exit code is not 0, a result document says `fail`, or the validator's command ran past its `timeout`. |
| `error` | Daggry could not get a result: a required report is missing or invalid after exit 0, the command could not run, or the document says `error`. A command that ran and exited non-zero is `fail`. An `error` ends the pod and costs no attempt: see [Pod starts](/reference/workflow-rules#pod-starts). |

### Examples

The first measurement is of a canonical validator with `report: document`, in a project of documents. One finding failed:

```json
{
  "label": "head",
  "revision": "v-0042",
  "exit_code": 1,
  "validator": "project/page_rules",
  "report": "document",
  "outcome": "fail",
  "findings": [
    {"id": "ac_1_summary_present", "outcome": "pass", "locator": "handbook/leave.md", "path": "handbook/leave.md", "message": ""},
    {"id": "ac_2_sentence_length", "outcome": "fail", "locator": "handbook/pay.md:14", "path": "handbook/pay.md", "message": "The sentence has 41 words. The limit is 30."}
  ],
  "metrics": {"pages": 12, "reading_grade": 8}
}
```

The second is of a software project's tests, read through the `junit` format. One test is skipped. The command passes, and a limit on `findings.skip` can still refuse the skip:

```json
{
  "label": "head",
  "revision": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e",
  "exit_code": 0,
  "validator": "project/test",
  "report": "junit",
  "outcome": "pass",
  "findings": [
    {"id": "cart::tests::ac_1_rejects_empty", "outcome": "pass", "message": ""},
    {"id": "cart::tests::ac_2_rejects_long_name", "outcome": "skip", "message": ""}
  ]
}
```

The third is of a validator that a catalog holds:

```json
{
  "label": "head",
  "revision": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e",
  "exit_code": 0,
  "validator": "org/licence_terms",
  "report": "document",
  "outcome": "pass",
  "findings": []
}
```

`v-0042` stands for a version id. In a git workspace a version id is a commit, as in the second and the third example.

::: details Schema: daggry/measurement@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/measurement@1",
  "title": "daggry/measurement@1: what a validator reported on one version of the workspace",
  "description": "The body of a measurement. Daggry seals one for each run of a command validator.",
  "type": "object",
  "required": [
    "label",
    "revision",
    "exit_code"
  ],
  "additionalProperties": false,
  "properties": {
    "validator": {
      "$ref": "#/$defs/reference",
      "x-fact-class": "derived",
      "description": "The command validator that ran. Never a named list."
    },
    "label": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "Which version was measured: base, head or red."
    },
    "revision": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed",
      "description": "The version of the workspace that was measured. In a git workspace, a commit."
    },
    "criterion": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With the label red: the id of the criterion the measurement proves."
    },
    "report": {
      "$ref": "#/$defs/reportFormat",
      "x-fact-class": "derived",
      "description": "The report format the validator names."
    },
    "exit_code": {
      "type": "integer",
      "x-fact-class": "derived",
      "description": "The exit code of the command."
    },
    "outcome": {
      "$ref": "#/$defs/outcome",
      "x-fact-class": "derived",
      "description": "What the validator reported: pass, fail or error."
    },
    "findings": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/finding"
      },
      "x-fact-class": "derived",
      "description": "The findings. It can be empty."
    },
    "metrics": {
      "type": "object",
      "additionalProperties": {
        "type": "number"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "x-fact-class": "derived",
      "description": "Numbers the validator reported, keyed by metric name."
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
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the tenant config."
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
          "description": "Where the finding is, as the validator gave it."
        },
        "path": {
          "type": "string",
          "minLength": 1,
          "description": "The path part of the locator, when the locator names a file of the workspace."
        },
        "message": {
          "type": "string",
          "description": "What the validator said. It can be empty."
        },
        "flaky": {
          "type": "boolean",
          "description": "true when the finding failed in an earlier run of the command and passed on a rerun. Absent otherwise. Set only by Daggry, for a validator with reruns."
        }
      },
      "description": "One finding."
    }
  }
}
```
:::

## `daggry/verdict` {#daggry-verdict}

What a validator decided from the evidence trail: an outcome, findings and facts. Daggry seals one verdict for each limit, model validator and shipped validator in a step's `approvals`. A step passes on the outcomes of its measurements and verdicts and on its approvals. For who decides and how, see [Validators](/reference/validators).

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `validator` | string | yes | - | The validator that returned the verdict, as a reference: `daggry/coverage`, `daggry/no_regression`, `daggry/fails_on_baseline`, or a limit or model validator, such as `project/no_skips`. |
| `version` | string | yes | - | Non-empty. The version of the validator. |
| `outcome` | string | yes | derived | `pass`, `fail` or `error`. `error` when an input is missing or malformed. See [Verdict rules](/reference/validators#verdict-rules). |
| `findings` | array of objects | yes | - | The same fields as the findings of a measurement: `id`, `outcome`, `message`, and optionally `locator` and `path`. Can be empty. |
| `facts` | array of objects | yes | derived or assessed | Each fact has a `name`, a `class` and a `value`. |
| `facts[].name` | string | yes | - | Non-empty. A stricter grammar applies. See [Verdict rules](/reference/validators#verdict-rules). |
| `facts[].class` | string | yes | - | `derived`, or `assessed` for the facts of a [model validator](/reference/validators#a-model-validator). |
| `facts[].value` | boolean, integer or string | yes | - | A float is refused. |

A verdict is bound to one version: the first of its `parents` is the version it decides on. The measurements it decided from follow. A verdict counts only for the digest of that version, so a new version of the kind has no verdict until the validators have run on it. See [What passed means](/reference/evidence-trail#what-passed-means).

A model validator whose rubric is not approved never runs: at the first pod start the run ends `failed` with `run-refused` and the reason `rubric-not-approved`, and Daggry seals no verdict. See [A model validator](/reference/validators#a-model-validator).

The facts say why the verdict came out as it did, for a person who reads the trail. No key of a workflow and no limit reads a fact of a verdict. For every fact and the validator that emits it, see [Facts a validator emits](/reference/validators#facts-a-validator-emits).

A `fail` verdict of a limit with `else` is answered by an approval on the same digest whose `validator` is the limit's `else`. An `error` verdict is never answered: the work goes back.

Example: the verdict of `daggry/coverage` over a plan with `AC-1` and `AC-2`, and a head measurement where only a finding for `AC-1` passed.

```json
{
  "validator": "daggry/coverage",
  "version": "0.1.0",
  "outcome": "fail",
  "findings": [
    {"id": "AC-1", "outcome": "pass", "message": ""},
    {"id": "AC-2", "outcome": "fail", "message": "no passing finding carries this id"}
  ],
  "facts": [
    {"name": "criteria_covered", "class": "derived", "value": 1},
    {"name": "criteria_uncovered", "class": "derived", "value": 1},
    {"name": "all_covered", "class": "derived", "value": false}
  ]
}
```

Example: the verdict of the limit `small_change`, which allows 200 changed lines.

```json
{
  "validator": "project/small_change",
  "version": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e",
  "outcome": "pass",
  "findings": [
    {"id": "lines", "outcome": "pass", "message": "lines is 38, max is 200"}
  ],
  "facts": [
    {"name": "change_lines", "class": "derived", "value": 38}
  ]
}
```

::: details Schema: daggry/verdict@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/verdict@1",
  "title": "daggry/verdict@1: what a validator decided",
  "description": "The body of a verdict. Daggry seals one for each limit, model validator and shipped validator that decides.",
  "type": "object",
  "required": [
    "validator",
    "version",
    "outcome",
    "findings",
    "facts"
  ],
  "additionalProperties": false,
  "properties": {
    "validator": {
      "$ref": "#/$defs/reference",
      "description": "The validator that decided: a limit, a model validator or a shipped validator such as daggry/coverage."
    },
    "version": {
      "type": "string",
      "minLength": 1,
      "description": "The version of the validator."
    },
    "outcome": {
      "$ref": "#/$defs/outcome",
      "x-fact-class": "derived",
      "description": "What the validator decided: pass, fail or error."
    },
    "findings": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/finding"
      },
      "description": "The findings. It can be empty."
    },
    "facts": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "name",
          "class",
          "value"
        ],
        "additionalProperties": false,
        "properties": {
          "name": {
            "type": "string",
            "minLength": 1,
            "description": "The name of the fact, such as change_lines."
          },
          "class": {
            "enum": [
              "derived",
              "assessed"
            ],
            "description": "derived: computed by code. assessed: a model validator's answer under a rubric a person approved."
          },
          "value": {
            "type": [
              "boolean",
              "integer",
              "string"
            ],
            "description": "The value. Never a fraction."
          }
        }
      },
      "x-fact-class": "derived",
      "description": "The facts the verdict rests on."
    }
  },
  "$defs": {
    "reference": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*/[a-z][a-z0-9_]*$",
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the tenant config."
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
          "description": "Where the finding is, as the validator gave it."
        },
        "path": {
          "type": "string",
          "minLength": 1,
          "description": "The path part of the locator, when the locator names a file of the workspace."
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

## `daggry/approval` {#daggry-approval}

A person's yes, bound to the digest of one artifact. An approval stays in the trail and stays bound to that digest. When a later version of the kind is sealed, the approval is superseded: it still shows what was approved, and the new version is not approved until a member of the group says yes to it. See [Superseded approvals](/reference/evidence-trail#superseded-approvals).

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `run` | string | yes | derived | Non-empty. The run id. |
| `digest` | string | yes | derived | Non-empty. The digest the yes is bound to. |
| `validator` | string or null | yes | derived | The person validator that was asked, as a reference, such as `project/maintainer` or `daggry/human`. `null` for an unfreeze grant. |
| `group` | string or null | yes | derived | The group the validator names, as the run lock pinned it. `null` when `validator` is `null`. |
| `step` | string or null | yes | derived | The step that a grant to a stuck step gives one more allowance. `null` for any other approval. |
| `path` | string or null | yes | derived | The frozen path that an unfreeze grant opens. Explicit `null` for any other approval. |
| `author` | string | yes | derived | Non-empty. The person who said yes, as `github:<id>` on every channel, the command line included: `github:4411`. The run lock holds the same ids for each member of a group. |
| `login` | string | yes | derived | Non-empty. The GitHub login of the person when they said yes, such as `anna`, so that a reader sees a name. The id in `author` is the key. From the command line, the login that the caller named. |
| `channel` | string | yes | derived | Non-empty. The channel the yes came through, such as `github-issue` or `cli`. |
| `route` | string | yes | derived | `review`, `reply` or `command`: an approving review, a reply to Daggry's latest request, or `daggry approve`. See [What counts as a yes](/reference/conversation#what-counts-as-a-yes). |
| `request_ref` | string or null | yes | derived | Policy: `null`, or a non-empty string of ASCII decimal digits. The id of the request post that a reply answered. `null` for a review and for the command line, which name the version themselves. |
| `source_ref` | string or null | yes | derived | Policy: `null`, or a non-empty string of ASCII decimal digits. |
| `cited_phrase` | string or null | yes | derived | Explicit `null` when none. |
| `intent_read` | string or null | yes | derived | Explicit `null` when none. |
| `replied_at` | integer or null | yes | derived | The time GitHub gives the review or the reply, in Unix milliseconds. `null` on the command line. |
| `posted_at` | integer or null | yes | derived | The time GitHub gives the request post that a reply answered, in Unix milliseconds. `null` when `request_ref` is `null`. |

All sixteen fields are required. Write an absent value as `null`; do not omit the field. `channel` is never `null`. A `source_ref` that is neither `null` nor decimal digits is refused at `/source_ref` with `` `source_ref` is null or the decimal id of a comment ``.

An approval records one of five acts. Each act fills the body differently.

| The person | `digest` | `validator`, `group` | `step` | `path` | Parent |
|---|---|---|---|---|---|
| Says yes to a version | The digest of the version the person validator was asked about. | The person validator that was asked and its group. | `null` | `null` | That version. |
| Answers a limit that did not hold | The digest of the version the limit decided on. | The limit's `else` validator and its group. | `null` | `null` | That version, then the limit's verdict. |
| Grants a stuck step one more allowance | The digest of the version the step last failed on. | The first person validator the step lists, and its group. | The name of the step. | `null` | That version. |
| Opens a frozen path, with a reply that names the path or with `daggry approve <run-id> --unfreeze <path>` | The frozen file digest that the latest `change` records for the path. | `null`, `null` | `null` | The path. | That `change`. |
| Says yes to a workflow that a model wrote | The `workflow_digest` of the run lock. | `daggry/human` and the default group. | `null` | `null` | The run lock. |

For the limit's `else`, see [A limit](/reference/validators#a-limit). For the last act, see [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes).

An approval from the thread carries the id of the comment or the review in `source_ref`, and the id of the request post that a reply answered in `request_ref`. When the person wrote words, it also carries the phrase that was read as the yes and how it was read, and the record is stamped with the engine and the model that read it. On the command line, `source_ref`, `request_ref`, `cited_phrase` and `intent_read` are `null`, `channel` is `cli`, `route` is `command` and `author` is the account that the caller named. Daggry cannot check that the caller is that person: see [CLI](/reference/cli#environment-variables).

Daggry seals an approval only when its author is a member of the group the approval names, as the [run lock](#daggry-run-lock) pinned it. For an approval that names no group, such as an unfreeze grant, the author must be a member of a group the run pinned. `daggry verify` checks the same. Daggry refuses an `--unfreeze` of a path that the change does not freeze (`` `<path>` is not a frozen path ``), and a `daggry approve` when the run's `waiting_for` is not `approval`, `stuck` or `workflow`. See [daggry approve](/reference/cli#daggry-approve).

Examples: a yes to a plan in words on the issue, a grant to the stuck step `pm`, and an unfreeze grant from the command line.

```json
{
  "run": "run-0123456789abcdef",
  "path": null,
  "digest": "ab",
  "source_ref": "2291",
  "cited_phrase": "Looks good, go ahead.",
  "intent_read": "approval of the plan",
  "author": "github:4411",
  "login": "anna",
  "validator": "project/product_owner",
  "group": "product_owners",
  "channel": "github-issue",
  "route": "reply",
  "request_ref": "2290",
  "step": null,
  "replied_at": 1796115000000,
  "posted_at": 1796114400000
}
```

```json
{
  "run": "run-0123456789abcdef",
  "path": null,
  "digest": "cd",
  "source_ref": "2304",
  "cited_phrase": "Give it another go.",
  "intent_read": "grant of one more allowance",
  "author": "github:4411",
  "login": "anna",
  "validator": "project/product_owner",
  "group": "product_owners",
  "channel": "github-issue",
  "route": "reply",
  "request_ref": "2303",
  "step": "pm",
  "replied_at": 1796118600000,
  "posted_at": 1796118000000
}
```

```json
{
  "run": "run-0123456789abcdef",
  "path": "tests/orders/export.test.ts",
  "digest": "5ba93c9db0cff93f52b521d7420e43f6eda2784f",
  "source_ref": null,
  "cited_phrase": null,
  "intent_read": null,
  "author": "github:4411",
  "login": "anna",
  "validator": null,
  "group": null,
  "channel": "cli",
  "route": "command",
  "request_ref": null,
  "step": null,
  "replied_at": null,
  "posted_at": null
}
```

::: details Schema: daggry/approval@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/approval@1",
  "title": "daggry/approval@1: a human grant bound to one digest",
  "description": "The body of an approval. Daggry seals one for each yes of a person. Every field is present, and null where it does not apply.",
  "type": "object",
  "required": [
    "run",
    "digest",
    "validator",
    "group",
    "step",
    "path",
    "author",
    "login",
    "channel",
    "source_ref",
    "cited_phrase",
    "intent_read",
    "route",
    "request_ref",
    "replied_at",
    "posted_at"
  ],
  "additionalProperties": false,
  "properties": {
    "run": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The run id."
    },
    "digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The digest the yes is bound to."
    },
    "validator": {
      "anyOf": [
        {
          "$ref": "#/$defs/reference"
        },
        {
          "type": "null"
        }
      ],
      "x-fact-class": "derived",
      "description": "The person validator that was asked, as the workflow names it, such as project/maintainer or daggry/human. null for an unfreeze grant."
    },
    "group": {
      "anyOf": [
        {
          "$ref": "#/$defs/name"
        },
        {
          "type": "null"
        }
      ],
      "x-fact-class": "derived",
      "description": "The group that was asked, as the run lock pinned it. null when validator is null."
    },
    "step": {
      "anyOf": [
        {
          "$ref": "#/$defs/name"
        },
        {
          "type": "null"
        }
      ],
      "x-fact-class": "derived",
      "description": "The step that a grant to a stuck step gives one more allowance. null for any other approval."
    },
    "path": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "The frozen path that an unfreeze grant opens. null for any other approval."
    },
    "author": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The person who said yes, by their GitHub id, such as github:4411. From the command line, the account that the caller named: Daggry cannot check that the caller is that person."
    },
    "login": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The GitHub login of the person at the time of the yes, such as anna. The id in author is the key. From the command line, the login that the caller named."
    },
    "channel": {
      "$ref": "#/$defs/channel",
      "x-fact-class": "derived",
      "description": "The channel the yes came through."
    },
    "source_ref": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "The id of the comment or the review that holds the yes, as decimal digits. null from the command line."
    },
    "cited_phrase": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "The phrase that was read as the yes. null when the person wrote no words."
    },
    "intent_read": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "How the phrase was read. null when there is none."
    },
    "route": {
      "enum": [
        "review",
        "reply",
        "command"
      ],
      "x-fact-class": "derived",
      "description": "How the yes arrived: an approving review, a reply to Daggry's latest request, or daggry approve."
    },
    "request_ref": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "The id of Daggry's request post that a reply answered, as decimal digits. null for a review and for the command line, which name the version themselves."
    },
    "replied_at": {
      "anyOf": [
        {
          "type": "integer",
          "minimum": 0
        },
        {
          "type": "null"
        }
      ],
      "x-fact-class": "derived",
      "description": "The time GitHub gives the review or the reply, in Unix milliseconds. null on the command line."
    },
    "posted_at": {
      "anyOf": [
        {
          "type": "integer",
          "minimum": 0
        },
        {
          "type": "null"
        }
      ],
      "x-fact-class": "derived",
      "description": "The time GitHub gives the request post that a reply answered, in Unix milliseconds. null when request_ref is null."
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
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the tenant config."
    },
    "channel": {
      "enum": [
        "github-issue",
        "cli"
      ],
      "description": "A channel: github-issue or cli."
    }
  }
}
```
:::

## `daggry/input` {#daggry-input}

Something said in the thread of a run: a comment on the issue, a review comment on the pull request, a post by an agent, or the reason a merge failed. Daggry seals it when it arrives, at any time in the run, and the specialist that works next reads it. An input never approves anything. For who is heard, see [Who Daggry listens to](/reference/conversation#who-daggry-listens-to).

For what an agent's post seals, see [What counts as a yes](/reference/conversation#what-counts-as-a-yes). A review that later steps use is not an input: the reviewing step produces it as a [kind of your own](#kinds-of-your-own), such as `project/review`.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `run` | string | yes | derived | Non-empty. The run id. |
| `digest` | string | yes | derived | Non-empty. The digest of the version the input answers. For a reply from the group that is asked: the version it was asked about. For any other input: the latest sealed spec, plan or change when it arrived, or the work item before the first. |
| `author` | string | yes | derived | Non-empty. Who said it: `github:<id>` for a person, on every channel. |
| `tier` | string | yes | derived | Who said it: `member`, `writer`, `specialist` or `code`. See [Who can write an input](/reference/evidence-trail#who-can-write-an-input). |
| `source` | string | yes | derived | Where it came from: `comment`, `review`, `issue-edit` or `code`. For `issue-edit`, `text` holds the full new body of the issue. |
| `channel` | string | no | derived | Non-empty when present. The channel the reply came through, such as `github-issue` or `cli`. |
| `source_ref` | string or null | yes | derived | The id of the comment, as decimal digits. `null` for an input from code. |
| `locator` | string | no | derived | For a review comment: the file and line, as `<path>:<line>`. |
| `review_state` | string | no | derived | For a pull request review: `approve`, `request-changes` or `comment`. |
| `text` | string | yes | claimed | What was said, as written. No pass rests on it. |

Examples: a reply on the issue from a product owner, and a review comment from a person who is in no group of the run.

```json
{"run": "run-0123456789abcdef", "digest": "ab", "source_ref": "2284", "author": "github:4411", "tier": "member", "source": "comment", "channel": "github-issue", "text": "Add status filtering, leave out PII."}
```

```json
{"run": "run-0123456789abcdef", "digest": "cd", "source_ref": "881", "author": "github:7302", "tier": "writer", "source": "review", "locator": "src/orders/export.ts:42", "review_state": "comment", "channel": "github-issue", "text": "Dates should be ISO 8601."}
```

::: details Schema: daggry/input@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/input@1",
  "title": "daggry/input@1: something said in the thread of a run, bound to one digest",
  "description": "The body of an input. Daggry seals one for each thing said in the thread of a run that is not a yes.",
  "type": "object",
  "required": [
    "run",
    "digest",
    "author",
    "tier",
    "source_ref",
    "source",
    "text"
  ],
  "additionalProperties": false,
  "properties": {
    "run": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The run id."
    },
    "digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The digest of the version the input answers."
    },
    "author": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "Who said it. A person is github:<id> on every channel, the command line included."
    },
    "tier": {
      "enum": [
        "member",
        "writer",
        "specialist",
        "code"
      ],
      "x-fact-class": "derived",
      "description": "Who said it. member: a member of a group the run pinned. writer: any other person who can write. specialist: an agent. code: Daggry."
    },
    "channel": {
      "$ref": "#/$defs/channel",
      "x-fact-class": "derived",
      "description": "The channel it came through."
    },
    "source_ref": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "The id of the comment, as decimal digits. null for an input from code."
    },
    "source": {
      "enum": [
        "comment",
        "review",
        "issue-edit",
        "code"
      ],
      "x-fact-class": "derived",
      "description": "Where it came from: a comment, a pull request review, an edit of the issue (the full new body is in text), or Daggry itself (code)."
    },
    "locator": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "For a review comment: the file and line, as <path>:<line>."
    },
    "review_state": {
      "enum": [
        "approve",
        "request-changes",
        "comment"
      ],
      "x-fact-class": "derived",
      "description": "For a pull request review: its state."
    },
    "text": {
      "type": "string",
      "x-fact-class": "claimed",
      "description": "What was said, as written. No pass rests on it."
    }
  },
  "$defs": {
    "channel": {
      "enum": [
        "github-issue",
        "cli"
      ],
      "description": "A channel: github-issue or cli."
    }
  }
}
```
:::

## `daggry/change` {#daggry-change}

A change is a set of differences made to the workspace. The record holds the version of the workspace the change ends at, the paths it changed, the run's frozen set at that seal and the default-branch head it was last merged with.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `revision` | string | yes | claimed | Non-empty. The version of the workspace. In a git workspace it is a commit. |
| `paths` | array of strings | yes | claimed | Each non-empty. The paths the step changed against the last sealed version. |
| `frozen` | array of objects | yes | derived | Can be empty. |
| `frozen[].path` | string | yes | - | Non-empty. |
| `frozen[].digest` | string | yes | - | Non-empty. The digest of the file's content, as the workspace store names it. |
| `diff_digest` | string | yes | derived | Non-empty. The digest of the diff against `base`. The diff is stored as a blob with the change. A rubric without a `criterion` reads it, and code confirms each quote against it. |
| `base` | string | yes | derived | Non-empty. The commit id of the default-branch head that the change was last merged with: the baseline at first, and the new head after each update. |

The frozen set holds every file in the areas in its `freeze`, with its file digest, from the end of the step, and not only the files that the step wrote. A new or changed file in a frozen area is put back. The set carries forward: each new `change` holds the previous frozen set plus new frozen paths. An unfrozen path is re-entered at its new digest, or dropped if the file is gone. The set is frozen for every later step of the run. See [Frozen paths](/reference/protected-paths#frozen-paths).

The control plane seals a `change` after it accepts the work of an agent step or a command step that produces `daggry/change`. The merge step also seals one when it updates the branch with the default branch and the result differs. No other step can write the workspace, so no other step seals one.

**`base` and the run's own delta.** The boundary scan and the limits on `files` and `lines` measure what the run changed against `base`, not against the baseline. A path that came in from the default branch is never a violation, a frozen path included. The run lock keeps `baseline` for the baseline measurements. See [What the merge does](/reference/platform#effects).

Example: the change of a step with `freeze: [project/tests]` that wrote one test.

```json
{
  "revision": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e",
  "paths": ["tests/orders/export.test.ts"],
  "frozen": [{"path": "tests/orders/export.test.ts", "digest": "5ba93c9db0cff93f52b521d7420e43f6eda2784f"}],
  "diff_digest": "9a8f3c71e0d24b5a6c7d8e9f0a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3",
  "base": "7c1e5a90b3d24f68a0c9e1d3b5f7a2c4e6081b3d"
}
```

::: details Schema: daggry/change@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/change@1",
  "title": "daggry/change@1: a version of the workspace, the paths it changed and the frozen set",
  "description": "The body of a change. A step hands in the revision and the paths, and Daggry adds the frozen set, the digest of the diff and the base.",
  "type": "object",
  "required": [
    "revision",
    "paths",
    "frozen",
    "diff_digest",
    "base"
  ],
  "additionalProperties": false,
  "properties": {
    "revision": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed",
      "description": "The version of the workspace. In a git workspace, a commit."
    },
    "paths": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "x-fact-class": "claimed",
      "description": "The paths the step changed against the last sealed version."
    },
    "frozen": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "path",
          "digest"
        ],
        "additionalProperties": false,
        "properties": {
          "path": {
            "type": "string",
            "minLength": 1,
            "description": "The frozen file."
          },
          "digest": {
            "type": "string",
            "minLength": 1,
            "description": "The digest of the file's content, as the workspace store names it."
          }
        }
      },
      "x-fact-class": "derived",
      "description": "The frozen set: every frozen file and its digest. It can be empty."
    },
    "diff_digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The digest of the diff against base, stored as a blob with the change. A rubric validator without a criterion reads it, and code confirms each quote against it."
    },
    "base": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The commit id of the default-branch head that the change was last merged with: the baseline at first, and the new head after each update. The boundary scan and the limits on files and lines measure the run's own delta against it."
    }
  }
}
```
:::

## `daggry/observation` {#daggry-observation}

Something that happened in a run or in the tenant, kept in the trail for the record. No validator decides from it. One schema admits twenty-three records, selected by `event`.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `event` | string | yes | derived | One of the twenty-three events in the table below. |
| `reason` | string | by event | derived | Non-empty. Why it happened. The closed lists are in the table below. |
| `path` | string | by event | derived | Non-empty. The path that was put back. |
| `step` | string | by event | derived | Non-empty. The name of the step. Refused for `protected-restored`, `run-stopped`, `run-refused`, `run-parked`, `parking-expired`, `run-timeout`, `head-changed`, `base-conflict`, `reverted-by`, `tenant-applied`, `key-rotated`, `start-skipped` and `start-refused`. |
| `attempt` | integer | by event | derived | 1 or more. Which pod start of the run failed, counted from 1 for the first start. |
| `effect` | string | by event | derived | The effect, as a reference, such as `daggry/open_pull_request`. |
| `ref` | string | by event | derived | Non-empty. For `effect-delivered`: what names the delivered result, such as the URL of a pull request. For `head-changed`: the id of the commit that is not Daggry's. For `reverted-by`: the id of the run that reverts this one. |
| `kind` | string | by event | derived | The fact kind the effect delivered, as a reference, such as `daggry/pull_request`. |
| `version` | integer | by event | derived | 1 or more. The version of the fact kind. |
| `revision` | string | by kind | derived | Non-empty. For a delivery of `daggry/merge_commit`: the commit of the merge. |
| `approved_change` | string | by kind | derived | Non-empty. For a delivery of `daggry/merge_commit`: the digest of the change that the merge delivers, the version that the approval is bound to. |
| `engine` | string | no | derived | For `engine-unavailable`: the engine that did not answer, by its name in the tenant config. |
| `amount` | integer | by event | claimed | 0 or more. For `usage`: what the call or the try spent, as a whole number in the unit of the run lock. The engine module reports it. |
| `group` | string | by event | derived | For `asked`: the group that is asked. |
| `request` | string | by event | derived | Decimal digits. For `asked`: the id of the post that holds the question. |
| `posted_at` | integer | by event | derived | 0 or more. For `asked`: the time GitHub gives the post, in Unix milliseconds. |
| `limit` | integer | by event | derived | 1 or more. For `run-timeout`: the limit that the run passed, in seconds. |
| `config_digest` | string | by event | derived | Non-empty. For `tenant-applied`: the digest of the stored resolved view. |
| `changes` | array of strings | by event | derived | For `tenant-applied`: one string for each change, for every top-level key of the config. |
| `trigger` | string | by event | derived | For `start-skipped` and `start-refused`: the name of the trigger. |
| `workspace` | string | by event | derived | Non-empty. For `start-skipped` and `start-refused`: the repository, as `owner/name`. |
| `key_id` | string | by event | derived | Non-empty. For `key-rotated`: the `key_id` of the new signing key. |
| `public_key` | string | by event | derived | 64 lowercase hex digits. For `key-rotated`: the new Ed25519 public key. |
| `as` | string | by event | derived | Non-empty. The GitHub login of the caller, as the caller named it. For a `run-stopped` by a person. |
| `detail` | string | by event | derived | Non-empty. For `run-refused`: what failed, such as the name of the image, the variable or the model, never a value. For `merge-blocked`: what GitHub reported, when it says. For `head-changed`: the author of the commit. For `base-conflict`: the conflicting paths. |

Each record holds the fields in its row and no other.

| Record | Fields | Sealed when |
|---|---|---|
| `protected-restored` | `event`, `path`, `reason` | A path that a step cannot write was put back. The run reports every path with its reason. |
| `step-failed` | `event`, `step`, `attempt`, `reason` | A step fails. `reason` names the cause, such as `the command exited with 2`. `attempt` is the pod start in which it failed, counted from 1. It ends a run only in the cases of [How a run ends](#how-a-run-ends). |
| `effect-delivered` | `event`, `step`, `effect`, `ref`, `kind`, `version`, and for a merge `revision` and `approved_change` | An effect step delivers its result. The record is the version of the [fact kind](#fact-kinds). Its parents are the versions the step consumed, so the trail shows which sealed change went out. An effect that is applied again because its step is stale seals the next version. |
| `attempts-exhausted` | `event`, `step`, `reason` | A step has used its attempts. `reason` is `stuck` when the step's `approvals` name a person: the run waits for a grant. It is `failed` when they name none, and `code` when a code or limit entry did not pass and no step can take the work back. `failed` and `code` end the run at once. See [Bounds](/reference/workflow-rules#bounds). |
| `step-stale` | `event`, `step`, `reason` | A step will run again, because rework replaced a version it had used. Its parent is the version that caused it. See [Stale steps](/reference/workflow-rules#stale-steps). |
| `wait-expired` | `event`, optional `step`, `reason` | Nobody answered before the wait ran out. The run ends `stopped`. |
| `engine-unavailable` | `event`, optional `step`, `reason`, optional `engine` | The provider of an engine did not answer, or refused the credential, and the pod starts are used. A model validator or the reader that has no step seals it without one. See [Engine failure](/reference/workflow-rules#engine-failure). |
| `run-parked` | `event` | The run stops to wait for an engine that does not answer. The run is `parked`. |
| `parking-expired` | `event` | A run that was parked waited `jobs.parkingTimeoutSeconds` and ends `failed`. |
| `run-timeout` | `event`, `limit` | A run passes `limits.run_timeout` and ends `failed`. A call in flight completes first, and its `usage` is sealed. |
| `run-stopped` | `event`, `reason`, and `as` for the first and last reason | A run stops. `reason` is one of `stopped-by-person` (`daggry stop`), `label-removed`, `closed` (the issue or the pull request was closed) and `trigger-stopped` (`daggry stop --trigger`). `as` is the caller, for the two reasons that a person causes. See [`daggry stop`](/reference/cli#daggry-stop). |
| `run-refused` | `event`, `reason`, `detail` | A check at the start of the run's first pod fails, and the run ends `failed`. `reason` is a load error code or one of `rubric-not-approved`, `image-unresolved`, `secret-unavailable` and `missing-requirement`. No attempt is spent. See [Start checks](/reference/workflow-rules#start-checks). |
| `spend-exceeded` | `event`, optional `step`, `reason` | A call makes the run reach `run_max_spend`, and the run ends `failed`. The try that was working seals no half result. Its `usage` is sealed. See [Cost](/reference/workflow-rules#cost). |
| `usage` | `event`, optional `step`, `amount` | A try of a step, a call of a model validator or a call of the reader ends. The record is stamped with the engine and the model. The `usage` of the reader has no step. |
| `asked` | `event`, `step`, `group`, optional `request`, optional `posted_at` | Daggry asks a group in the thread, or an agent asks a question. `request` is the id of the post, so that an answer has something to refer to, and `posted_at` is the time GitHub gives it. A run whose channels are `cli` only has no post, so Daggry records that it asked and seals neither field. |
| `head-changed` | `event`, `ref`, `detail` | Anyone but Daggry pushed a commit to the run's branch. The run ends `failed`. `ref` is the commit and `detail` its author. See [A commit that Daggry did not make](/reference/conversation#a-commit-that-daggry-did-not-make). |
| `base-conflict` | `event`, optional `detail` | Daggry's update of the branch from the base does not merge cleanly. The run ends `failed`. `detail` names the conflicting paths. See [Effects](/reference/platform#effects). |
| `reverted-by` | `event`, `ref` | A revert run merged. The record is sealed in the trail of the run that was reverted, and `ref` is the id of the revert run. See [Undo a merged change](/guide/how-to/undo-a-merged-change). |
| `merge-blocked` | `event`, `step`, `reason`, optional `detail` | The merge cannot go on. `reason` is one of `checks` (a required status check failed), `protection` (a branch rule that Daggry cannot satisfy, or no merge method) and `scan` (the head touches a protected or frozen path). The run waits, with `waiting_for` `merge`. |
| `tenant-applied` | `event`, `config_digest`, `changes` | `daggry tenant apply` accepts a config. The tenant credential is the actor. It belongs to the tenant, not to a run. The resolved view is stored as a blob, and `config_digest` is its digest. See [Apply the config](/reference/tenant-config#apply-the-config). |
| `key-rotated` | `event`, `key_id`, `public_key` | `daggry key rotate` makes a new signing key. The old key signs this record. `key_id` and `public_key` name the new key, and every later record is signed with it. A later record that the old key signs fails `daggry verify`. The tenant credential is the actor. It belongs to the tenant. See [`daggry key rotate`](/reference/cli#daggry-key-rotate). |
| `start-skipped` | `event`, `trigger`, `workspace`, `reason` | A trigger did not start a run. `reason` is `previous-run-open` or `max-prs`. It belongs to the tenant. |
| `start-refused` | `event`, `trigger`, `workspace`, `reason` | A trigger could not start a run because of a load error: the workflow does not load, a catalog digest does not load, or the repository's config is refused. `reason` is the load error code. It belongs to the tenant. A check that fails at the first pod start of an accepted run is a `run-refused` instead. See [Start checks](/reference/workflow-rules#start-checks). |

Examples, one for each event:

```json
{"event": "protected-restored", "path": ".daggry/project.yaml", "reason": "protected"}
```

```json
{"event": "step-failed", "step": "run_export", "attempt": 1, "reason": "the command exited with 2"}
```

```json
{"event": "effect-delivered", "step": "open", "effect": "daggry/open_pull_request", "ref": "https://github.com/example/shop-web/pull/42", "kind": "daggry/pull_request", "version": 1}
```

```json
{"event": "effect-delivered", "step": "merge", "effect": "daggry/merge_pull_request", "ref": "https://github.com/example/shop-web/pull/42", "kind": "daggry/merge_commit", "version": 1, "revision": "7d3b0c91a4e2f68b05c1d93e47a8b2f60c15d9e3", "approved_change": "5ba93c9db0cff93f52b521d7420e43f6eda2784f"}
```

```json
{"event": "attempts-exhausted", "step": "pm", "reason": "stuck"}
```

```json
{"event": "attempts-exhausted", "step": "dev", "reason": "code"}
```

```json
{"event": "step-stale", "step": "code_review", "reason": "change-5 replaced change-4"}
```

```json
{"event": "wait-expired", "step": "merge", "reason": "no reply from maintainers within 1209600 seconds"}
```

```json
{"event": "engine-unavailable", "step": "dev", "reason": "rate limit", "engine": "coder"}
```

```json
{"event": "run-parked"}
```

```json
{"event": "parking-expired"}
```

```json
{"event": "run-timeout", "limit": 86400}
```

```json
{"event": "run-stopped", "reason": "stopped-by-person", "as": "anna"}
```

```json
{"event": "run-refused", "reason": "rubric-not-approved", "detail": "project/design_review"}
```

```json
{"event": "spend-exceeded", "step": "dev", "reason": "run_max_spend 150 reached"}
```

```json
{"event": "usage", "step": "dev", "amount": 3}
```

```json
{"event": "usage", "amount": 1}
```

```json
{"event": "asked", "step": "merge", "group": "maintainers", "request": "2291", "posted_at": 1796114400000}
```

```json
{"event": "head-changed", "ref": "9f2c0d1e7a3b4c5d6e7f8091a2b3c4d5e6f70812", "detail": "marcus"}
```

```json
{"event": "base-conflict", "detail": "src/export.rs"}
```

```json
{"event": "reverted-by", "ref": "run-4f2a9c0e7b1d3a58"}
```

```json
{"event": "merge-blocked", "step": "merge", "reason": "protection", "detail": "the branch rule requires a review from a code owner"}
```

```json
{"event": "tenant-applied", "config_digest": "3c1a9e0b5d7f4a62", "changes": ["groups.maintainers: added github:5207", "catalogs.org: pinned at 4e9d1c7a2b6f8035a1c9d7e2b4f60813a5c7e9d1"]}
```

```json
{"event": "key-rotated", "key_id": "ed25519-5b0e7c91d2a4f368", "public_key": "3b6a27bcceb6a42d62a3a8d02a6f0d73653215771de243a63ac048a18b59da29"}
```

```json
{"event": "start-skipped", "trigger": "nightly", "workspace": "example/shop-web", "reason": "previous-run-open"}
```

```json
{"event": "start-refused", "trigger": "nightly", "workspace": "example/shop-web", "reason": "unresolved-reference"}
```

### How a run ends

A run that ends seals exactly one run-ending observation, so one record answers how it ended.

| The run ends | The observation |
|---|---|
| `failed` | One of `attempts-exhausted` (`reason` `failed` or `code`), `spend-exceeded`, `parking-expired`, `run-timeout`, `run-refused`, `head-changed` or `base-conflict`. |
| `stopped` | `run-stopped`, or `wait-expired` when a wait ran out. |
| `succeeded` | None. The last step of the workflow seals its own records. |

`step-failed` is the failure of one step. Three more endings have no record of their own. They end the run `failed` with `attempts-exhausted` and the reason `failed`: a command step that exits non-zero, a run that uses up `jobs.maxAttempts` pod starts, and an `error` after the last start. A repository that is removed from the installation ends its open runs the same way.

::: details Schema: daggry/observation@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/observation@1",
  "title": "daggry/observation@1: something that happened in a run or in the tenant, selected by event",
  "description": "The body of an observation. Daggry seals one for each thing that happens in a run, and a few for the tenant: a config applied, a signing key rotated and a start that was skipped or refused. The event selects the other fields. A run ends with exactly one of attempts-exhausted, spend-exceeded, parking-expired, run-timeout, run-refused, head-changed and base-conflict for failed, and run-stopped and wait-expired for stopped.",
  "type": "object",
  "required": [
    "event"
  ],
  "additionalProperties": false,
  "properties": {
    "event": {
      "enum": [
        "protected-restored",
        "step-failed",
        "effect-delivered",
        "attempts-exhausted",
        "step-stale",
        "wait-expired",
        "engine-unavailable",
        "run-stopped",
        "run-refused",
        "run-parked",
        "parking-expired",
        "run-timeout",
        "spend-exceeded",
        "usage",
        "asked",
        "head-changed",
        "base-conflict",
        "reverted-by",
        "merge-blocked",
        "tenant-applied",
        "start-skipped",
        "start-refused",
        "key-rotated"
      ],
      "x-fact-class": "derived",
      "description": "What happened."
    },
    "step": {
      "$ref": "#/$defs/name",
      "x-fact-class": "derived",
      "description": "The step it happened in."
    },
    "attempt": {
      "type": "integer",
      "minimum": 1,
      "x-fact-class": "derived",
      "description": "With step-failed: which pod start of the run failed, counted from 1 for the first start."
    },
    "reason": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "Why it happened. With attempts-exhausted: stuck, failed or code. With engine-unavailable: the cause, such as a rate limit or a credential the provider refused. With run-stopped: stopped-by-person, label-removed, closed or trigger-stopped. With run-refused: a load error code or rubric-not-approved, image-unresolved, secret-unavailable or missing-requirement. With merge-blocked: checks, protection or scan. With start-skipped: previous-run-open or max-prs. With start-refused: the load error code, such as unresolved-reference."
    },
    "path": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With protected-restored: the path that was put back."
    },
    "effect": {
      "$ref": "#/$defs/reference",
      "x-fact-class": "derived",
      "description": "With effect-delivered: the effect, as the workflow names it, such as daggry/open_pull_request."
    },
    "kind": {
      "$ref": "#/$defs/reference",
      "x-fact-class": "derived",
      "description": "With effect-delivered: the fact kind the effect delivered, such as daggry/pull_request."
    },
    "version": {
      "type": "integer",
      "minimum": 1,
      "x-fact-class": "derived",
      "description": "With effect-delivered: the version of the fact kind. An effect applied again after rework seals the next one."
    },
    "ref": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With effect-delivered: what names the delivered result, such as the URL of a pull request. With head-changed: the id of the commit that is not Daggry's. With reverted-by: the id of the run that reverts this one."
    },
    "engine": {
      "$ref": "#/$defs/name_text",
      "x-fact-class": "derived",
      "description": "With engine-unavailable: the engine that did not answer, by its name in the tenant config."
    },
    "amount": {
      "type": "integer",
      "minimum": 0,
      "x-fact-class": "claimed",
      "description": "With usage: what one try of a step, one call of a model validator or one call of the reader spent, as a whole number in the unit of the run lock. The engine module reports the cost of each request in that unit, and code sums the requests of the try or call and rounds the sum up to one whole unit."
    },
    "config_digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With tenant-applied: the digest of the stored resolved view of the tenant config that was applied."
    },
    "changes": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "x-fact-class": "derived",
      "description": "With tenant-applied: what changed in the groups and in the catalog pins since the config before, one string for each change."
    },
    "trigger": {
      "$ref": "#/$defs/name",
      "x-fact-class": "derived",
      "description": "With start-skipped and start-refused: the name of the trigger that did not start a run."
    },
    "workspace": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With start-skipped and start-refused: the repository, as owner/name."
    },
    "group": {
      "$ref": "#/$defs/name",
      "x-fact-class": "derived",
      "description": "With asked: the group that is asked."
    },
    "request": {
      "type": "string",
      "pattern": "^[0-9]+$",
      "x-fact-class": "derived",
      "description": "With asked: the id of the post in the thread that holds the question, as decimal digits. An answer names this post. Absent when the run has no thread post, such as a run on the channel cli only."
    },
    "revision": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With effect-delivered of daggry/merge_commit: the commit of the merge."
    },
    "approved_change": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With effect-delivered of daggry/merge_commit: the digest of the change that the merge delivers, the version that the approval is bound to."
    },
    "limit": {
      "type": "integer",
      "minimum": 1,
      "x-fact-class": "derived",
      "description": "With run-timeout: the limit that the run passed, in seconds (limits.run_timeout)."
    },
    "key_id": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With key-rotated: the key_id of the new signing key. Records sealed after it name this key_id."
    },
    "as": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With a run-stopped by a person (stopped-by-person, trigger-stopped): the GitHub login of the caller, as the caller named it. Daggry cannot check that the caller is that person."
    },
    "public_key": {
      "type": "string",
      "pattern": "^[0-9a-f]{64}$",
      "x-fact-class": "derived",
      "description": "With key-rotated: the new Ed25519 public key, as 64 lowercase hex digits. The record is signed by the old key, so a verifier that trusts the old key trusts the new one."
    },
    "posted_at": {
      "type": "integer",
      "minimum": 0,
      "x-fact-class": "derived",
      "description": "With asked: the time GitHub gives the request post, in Unix milliseconds. Absent with request."
    },
    "detail": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "With run-refused: what failed, in words, such as the name of the image, the variable or the model, never a value. With merge-blocked: what GitHub reported, when it says. With head-changed: the author of the commit. With base-conflict: the conflicting paths."
    }
  },
  "allOf": [
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "protected-restored"
          }
        }
      },
      "then": {
        "required": [
          "path",
          "reason"
        ],
        "properties": {
          "step": false,
          "attempt": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "step-failed"
          }
        }
      },
      "then": {
        "required": [
          "step",
          "attempt",
          "reason"
        ],
        "properties": {
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "effect-delivered"
          }
        }
      },
      "then": {
        "required": [
          "step",
          "effect",
          "ref",
          "kind",
          "version"
        ],
        "properties": {
          "attempt": false,
          "reason": false,
          "path": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        },
        "if": {
          "required": [
            "kind"
          ],
          "properties": {
            "kind": {
              "const": "daggry/merge_commit"
            }
          }
        },
        "then": {
          "required": [
            "revision",
            "approved_change"
          ]
        },
        "else": {
          "properties": {
            "revision": false,
            "approved_change": false
          }
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "attempts-exhausted"
          }
        }
      },
      "then": {
        "required": [
          "step",
          "reason"
        ],
        "properties": {
          "reason": {
            "enum": [
              "stuck",
              "failed",
              "code"
            ]
          },
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "step-stale"
          }
        }
      },
      "then": {
        "required": [
          "step",
          "reason"
        ],
        "properties": {
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "wait-expired"
          }
        }
      },
      "then": {
        "required": [
          "reason"
        ],
        "properties": {
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "engine-unavailable"
          }
        }
      },
      "then": {
        "required": [
          "reason"
        ],
        "properties": {
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "run-stopped"
          }
        }
      },
      "then": {
        "required": [
          "reason"
        ],
        "properties": {
          "reason": {
            "enum": [
              "stopped-by-person",
              "label-removed",
              "closed",
              "trigger-stopped"
            ]
          },
          "step": false,
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        },
        "if": {
          "required": [
            "reason"
          ],
          "properties": {
            "reason": {
              "enum": [
                "stopped-by-person",
                "trigger-stopped"
              ]
            }
          }
        },
        "then": {
          "required": [
            "as"
          ]
        },
        "else": {
          "properties": {
            "as": false
          }
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "run-refused"
          }
        }
      },
      "then": {
        "required": [
          "reason",
          "detail"
        ],
        "properties": {
          "reason": {
            "enum": [
              "invalid-document",
              "unresolved-reference",
              "unknown-origin",
              "wrong-sort",
              "always-readable-kind",
              "never-produced",
              "two-creators",
              "parallel-amend",
              "cycle",
              "ambiguous-order",
              "rubric-alone",
              "amend-after-close",
              "step-name-is-kind",
              "module-requirement",
              "effect-produces-mismatch",
              "validator-matches-nothing",
              "no-single-subject",
              "validator-without-measurement",
              "proof-without-freeze",
              "reads-not-present",
              "ambiguous-read",
              "duplicate-validator",
              "freeze-without-change",
              "extends-not-allowed",
              "attempts-over-limit",
              "workflow-limit",
              "rubric-not-approved",
              "image-unresolved",
              "secret-unavailable",
              "missing-requirement"
            ]
          },
          "step": false,
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "run-parked"
          }
        }
      },
      "then": {
        "required": [],
        "properties": {
          "reason": false,
          "step": false,
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "parking-expired"
          }
        }
      },
      "then": {
        "properties": {
          "step": false,
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "run-timeout"
          }
        }
      },
      "then": {
        "required": [
          "limit"
        ],
        "properties": {
          "step": false,
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "spend-exceeded"
          }
        }
      },
      "then": {
        "required": [
          "reason"
        ],
        "properties": {
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "usage"
          }
        }
      },
      "then": {
        "required": [
          "amount"
        ],
        "properties": {
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "asked"
          }
        }
      },
      "then": {
        "required": [
          "step",
          "group"
        ],
        "properties": {
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "head-changed"
          }
        }
      },
      "then": {
        "required": [
          "ref",
          "detail"
        ],
        "properties": {
          "step": false,
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "base-conflict"
          }
        }
      },
      "then": {
        "properties": {
          "step": false,
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "reverted-by"
          }
        }
      },
      "then": {
        "required": [
          "ref"
        ],
        "properties": {
          "step": false,
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "merge-blocked"
          }
        }
      },
      "then": {
        "required": [
          "step",
          "reason"
        ],
        "properties": {
          "reason": {
            "enum": [
              "checks",
              "protection",
              "scan"
            ]
          },
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "tenant-applied"
          }
        }
      },
      "then": {
        "required": [
          "config_digest",
          "changes"
        ],
        "properties": {
          "step": false,
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "public_key": false,
          "posted_at": false,
          "detail": false,
          "as": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "start-skipped"
          }
        }
      },
      "then": {
        "required": [
          "trigger",
          "workspace",
          "reason"
        ],
        "properties": {
          "reason": {
            "enum": [
              "previous-run-open",
              "max-prs"
            ]
          },
          "step": false,
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "start-refused"
          }
        }
      },
      "then": {
        "required": [
          "trigger",
          "workspace",
          "reason"
        ],
        "properties": {
          "step": false,
          "attempt": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "key_id": false,
          "as": false,
          "public_key": false,
          "posted_at": false,
          "detail": false
        }
      }
    },
    {
      "if": {
        "required": [
          "event"
        ],
        "properties": {
          "event": {
            "const": "key-rotated"
          }
        }
      },
      "then": {
        "required": [
          "key_id",
          "public_key"
        ],
        "properties": {
          "step": false,
          "attempt": false,
          "reason": false,
          "path": false,
          "effect": false,
          "kind": false,
          "version": false,
          "ref": false,
          "engine": false,
          "amount": false,
          "config_digest": false,
          "changes": false,
          "trigger": false,
          "workspace": false,
          "group": false,
          "request": false,
          "revision": false,
          "approved_change": false,
          "limit": false,
          "posted_at": false,
          "detail": false,
          "as": false
        }
      }
    }
  ],
  "$defs": {
    "name": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A name: a lowercase letter, then lowercase letters, digits and _."
    },
    "reference": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*/[a-z][a-z0-9_]*$",
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the tenant config."
    },
    "name_text": {
      "type": "string",
      "minLength": 1,
      "description": "A name from the tenant config."
    }
  }
}
```
:::

## `daggry/run_lock` {#daggry-run-lock}

What a run pins when the run's pod first starts: the workflow and the order of its steps, every reference it resolved, the validators, the specialists, the named lists, the groups with their members, how the run was started, the baseline, the limits, the boundary rules and the images. It follows the work item and comes before any step's work, so the trail shows which rules and which instructions the run worked under, who could approve and who started it.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `validators` | array of objects | yes | derived | The validators the run uses, including the shipped validators. |
| `validators[].validator` | string | yes | - | Non-empty. The validator's reference. |
| `validators[].version` | string | yes | - | Non-empty. |
| `specialists` | array of objects | yes | derived | Each a `specialist` (its reference) and a `digest` (the digest of its whole folder). |
| `specialists[].specialist` | string | yes | - | Non-empty. The specialist's reference, such as `project/developer`. |
| `specialists[].digest` | string | yes | - | Non-empty. The digest of the specialist's whole folder, sha-256 written `sha256:<hex>`: `AGENT.md`, with its engine and its settings, and every skill. Every record an agent step seals carries the same value in `daggry/specialist_digest`. |
| `groups` | array of objects | yes | derived | The groups the run can ask, with their members when the run started. Only a member can say yes in this run, and a later change to a group applies to new runs only. |
| `groups[].group` | string | yes | - | Non-empty. The name of the group in the tenant config. |
| `groups[].members` | array of strings | yes | - | Each member as one identity, `github:<id>`, such as `github:4411`. The login is not sealed: it can change, and the id cannot. |
| `start` | object | yes | derived | How the run was started: `by`, `rule` and, with `group`, `groups`. See [How a run was started](#how-a-run-was-started). |
| `lists` | array of objects | yes | derived | Each named list a step names and each list inside it: a `list` (its reference) and `members` (at least one reference, in order). A member that a catalog writes as `catalog/x` is recorded with the alias, such as `org/x`. |
| `references` | array of objects | yes | derived | Every reference the workflow uses, resolved. |
| `references[].reference` | string | yes | - | Non-empty. The reference, as the workflow writes it. |
| `references[].digest` | string | yes | - | Non-empty. The digest of the definition: sha-256, written `sha256:<hex>`. |
| `order` | array of strings | yes | derived | At least one step name, none twice. The derived order of the steps. |
| `workflow_author` | object | no | derived | Present only when a model wrote the workflow: `model` and `engine`, both non-empty strings. |
| `boundary_rules` | array of strings | yes | derived | Each non-empty. The write limits of the run. |
| `baseline` | string | yes | derived | Non-empty. The commit id of the head of the default branch when the run's pod first started. Every trigger takes its baseline from there, and the run reads `.daggry/` from it. The baseline measurements and `daggry/fails_on_baseline` use it. See [Where a workflow comes from](/reference/workflow-rules#where-a-workflow-comes-from). |
| `limits` | object | yes | derived | The limits of the tenant config as they held when the run started, with Daggry's defaults filled in: `attempts`, `wait`, `timeout`, `body_bytes`, and `max_spend`, `run_max_spend`, `unit`, `run_timeout` where the tenant sets them. `max_jobs` is not pinned. A later change applies to new runs only. |
| `view_digest` | string | yes | derived | 64 lowercase hex digits. The digest of the resolved tenant view that the run started under, stored as a blob: engines, fallback, reader, `require_approval`, limits, channels, registries, rubrics, catalog pins, groups and `start`. Triggers and `exclude` are not in it. A `daggry tenant apply` during the run changes nothing for it. |
| `urgent` | boolean | no | derived | Present and `true` when the run was started urgent: it goes first among the runs that wait. |
| `image_digest` | string | yes | derived | Non-empty. The digest of the project's image. Daggry resolves the project's `image`, a tag or a digest, when the run starts, and pins the digest. |
| `services` | array of objects | no | derived | Present when the project declares a service. Each is a `service` (its name in the project config) and an `image_digest`, the digest of its image, resolved when the run started. |
| `workflow_digest` | string | yes | derived | Non-empty. SHA-256 hex of the exact bytes of the workflow file. |

`boundary_rules` holds one string for each rule, in two groups.

| String | One for each | Meaning |
|---|---|---|
| `always <glob>` | Protected glob | No step can write a path that matches. |
| `writes <step>: project/<area>` | Area that a step that produces `daggry/change` can write, in the derived order of the steps | The `writes` of the step's specialist or command. A step with no such string can write nothing. |

### How a run was started {#how-a-run-was-started}

`start` records who started the run and by which rule, so a verifier can check the start as it checks an approval.

| `rule` | `by` | `groups` | Meaning |
|---|---|---|---|
| `write-access` | `github:<id>` | Absent | The starter can write to the repository, and the `start` setting names no group. |
| `group` | `github:<id>` | The groups of the `start` setting | The starter is a member of one of these groups, as the lock pinned them in `groups`. |
| `schedule` | `null` | Absent | A schedule started the run. No person is involved. |

`daggry verify` checks a start by `group` against the pinned groups. A start by `write-access` is a fact that the control plane read from GitHub and sealed, and a verifier cannot check it offline.

The work item is the first record of a run, sealed when the run is accepted. The lock is sealed when the run leaves `queued` and its pod first starts. A run that is `queued`, or `parked` before its first pod start, pins nothing yet: only `run-parked`, `run-stopped` and `run-refused` can come before the lock. A run that is parked after its first pod start keeps its lock. The checks that apply at the start of the run's first pod apply when the lock is sealed, and the run ends `failed` with `run-refused`. See [Start checks](/reference/workflow-rules#start-checks).

The control plane reads the rules back when it rechecks a step. See [What a step can write](/reference/protected-paths#what-a-step-can-write).

The workflow text is also held as a blob under `workflow_digest`, so `daggry verify` covers it by re-hashing. `daggry inspect` prints the same order, lists and references before a run starts. See [The resolved view](/reference/workflow-rules#the-resolved-view).

Example: the run lock of a run of `issue_to_pr`, the workflow in [A worked example](/reference/workflow-schema#a-worked-example). Two lists are shortened here. A real lock lists every protected glob first in `boundary_rules`, and every reference the workflow uses in `references`.

```json
{
  "validators": [
    {"validator": "project/product_owner", "version": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e"},
    {"validator": "project/test", "version": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e"},
    {"validator": "project/no_skips", "version": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e"},
    {"validator": "org/licence_terms", "version": "c7"},
    {"validator": "project/maintainer", "version": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e"},
    {"validator": "daggry/fails_on_baseline", "version": "0.1.0"},
    {"validator": "daggry/no_regression", "version": "0.1.0"},
    {"validator": "daggry/coverage", "version": "0.1.0"}
  ],
  "specialists": [
    {"specialist": "project/product_manager", "digest": "a1"},
    {"specialist": "project/software_architect", "digest": "a2"},
    {"specialist": "project/test_engineer", "digest": "a3"},
    {"specialist": "project/developer", "digest": "a4"},
    {"specialist": "project/code_reviewer", "digest": "a5"}
  ],
  "groups": [
    {"group": "product_owners", "members": ["github:4411"]},
    {"group": "maintainers", "members": ["github:4411", "github:5207"]}
  ],
  "start": {"by": "github:4411", "rule": "group", "groups": ["maintainers", "product_owners"]},
  "lists": [
    {"list": "org/devgate", "members": ["project/core", "org/licence_terms", "daggry/no_regression"]},
    {"list": "project/core", "members": ["project/test", "project/no_skips"]}
  ],
  "references": [
    {"reference": "daggry/agent", "digest": "b1"},
    {"reference": "daggry/merge_pull_request", "digest": "b2"},
    {"reference": "org/devgate", "digest": "c7"},
    {"reference": "project/developer", "digest": "a4"},
    {"reference": "project/maintainer", "digest": "d1"},
    {"reference": "project/review", "digest": "d2"}
  ],
  "order": ["pm", "architect", "test_writer", "dev", "open", "code_review", "merge"],
  "boundary_rules": [
    "always .daggry/**", "always **/AGENTS.md", "always .agents/**", "always **/SKILL.md",
    "always **/.mcp.json",
    "writes test_writer: project/tests", "writes dev: project/app", "writes dev: project/tests"
  ],
  "baseline": "7c1e5a90b3d24f68a0c9e1d3b5f7a2c4e6081b3d",
  "view_digest": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "limits": {
    "attempts": 8, "wait": 1209600,
    "timeout": 3600, "body_bytes": 1048576, "run_max_spend": 150, "unit": "eur"
  },
  "image_digest": "sha256:0f3c9a1d5e7b2468ace02468ace13579bdf02468ace13579bdf0246813579bdf",
  "workflow_digest": "c8618c0481c6ebedaee10fc75c0cc758a62cab3ddc8d62971ae9680fa73b3b55"
}
```

In the example, `org` is the alias the tenant config gives the organisation's catalog, and `c7` stands for the digest that the tenant config pins for it.

::: details Schema: daggry/run_lock@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/run_lock@1",
  "title": "daggry/run_lock@1: what a run pins",
  "description": "The body of a run lock. Daggry seals it when the run's pod first starts, and it holds everything the run pins.",
  "type": "object",
  "required": [
    "workflow_digest",
    "image_digest",
    "order",
    "references",
    "validators",
    "lists",
    "specialists",
    "groups",
    "start",
    "boundary_rules",
    "baseline",
    "view_digest",
    "limits"
  ],
  "additionalProperties": false,
  "properties": {
    "workflow_digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The digest of the exact bytes of the workflow file."
    },
    "workflow_author": {
      "type": "object",
      "required": [
        "model",
        "engine"
      ],
      "additionalProperties": false,
      "properties": {
        "model": {
          "type": "string",
          "minLength": 1,
          "description": "The model."
        },
        "engine": {
          "type": "string",
          "minLength": 1,
          "description": "The engine the model ran on."
        }
      },
      "x-fact-class": "derived",
      "description": "Present only when a model wrote the workflow: the model and its engine."
    },
    "image_digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The digest of the project's image. Daggry resolves the project's image, a tag or a digest, when the run starts and pins the digest."
    },
    "services": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "service",
          "image_digest"
        ],
        "additionalProperties": false,
        "properties": {
          "service": {
            "type": "string",
            "minLength": 1,
            "description": "The name of the service in the project config."
          },
          "image_digest": {
            "type": "string",
            "minLength": 1,
            "description": "The digest of the service image, resolved when the run started."
          }
        }
      },
      "x-fact-class": "derived",
      "description": "The services the run can use, each with the digest of its image. Absent when the project declares no service."
    },
    "order": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/name"
      },
      "minItems": 1,
      "uniqueItems": true,
      "x-fact-class": "derived",
      "description": "The derived order of the steps, by step name."
    },
    "references": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "reference",
          "digest"
        ],
        "additionalProperties": false,
        "properties": {
          "reference": {
            "$ref": "#/$defs/reference",
            "description": "The reference, as the workflow writes it. An entry of a catalog is recorded with its alias."
          },
          "digest": {
            "type": "string",
            "minLength": 1,
            "description": "The digest of the definition: sha-256, written sha256:<hex>."
          }
        }
      },
      "x-fact-class": "derived",
      "description": "Every name the workflow uses, resolved."
    },
    "validators": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "validator",
          "version"
        ],
        "additionalProperties": false,
        "properties": {
          "validator": {
            "$ref": "#/$defs/reference",
            "description": "The validator, as the workflow or a named list names it."
          },
          "version": {
            "type": "string",
            "minLength": 1,
            "description": "The version of the validator."
          }
        }
      },
      "x-fact-class": "derived",
      "description": "The validators the run uses, including the shipped validators."
    },
    "lists": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "list",
          "members"
        ],
        "additionalProperties": false,
        "properties": {
          "list": {
            "$ref": "#/$defs/reference",
            "description": "The named list."
          },
          "members": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/reference"
            },
            "minItems": 1,
            "description": "The members, in order, as the list holds them."
          }
        }
      },
      "x-fact-class": "derived",
      "description": "Each named list a step names, and each list inside one."
    },
    "specialists": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "specialist",
          "digest"
        ],
        "additionalProperties": false,
        "properties": {
          "specialist": {
            "$ref": "#/$defs/reference",
            "description": "The specialist."
          },
          "digest": {
            "type": "string",
            "minLength": 1,
            "description": "The digest of the specialist's whole folder: sha-256, written sha256:<hex>."
          }
        }
      },
      "x-fact-class": "derived",
      "description": "The specialists the run uses."
    },
    "groups": {
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "group",
          "members"
        ],
        "additionalProperties": false,
        "properties": {
          "group": {
            "$ref": "#/$defs/name",
            "description": "The group, by its name in the tenant config."
          },
          "members": {
            "type": "array",
            "items": {
              "type": "string",
              "pattern": "^github:[1-9][0-9]*$",
              "description": "A member by GitHub id, github:<id>. The login is not sealed: it can change, and the id cannot."
            },
            "description": "The members when the run started, one identity string each.",
            "uniqueItems": true
          }
        }
      },
      "x-fact-class": "derived",
      "description": "The groups the run can ask, and the groups of the start list. Only a member can say yes in this run."
    },
    "start": {
      "type": "object",
      "required": [
        "by",
        "rule"
      ],
      "additionalProperties": false,
      "properties": {
        "by": {
          "oneOf": [
            {
              "type": "string",
              "pattern": "^github:[1-9][0-9]*$"
            },
            {
              "type": "null"
            }
          ],
          "description": "Who started the run, github:<id>. null for a schedule, which has no person."
        },
        "rule": {
          "enum": [
            "write-access",
            "group",
            "schedule"
          ],
          "description": "write-access: the starter can write to the repository. group: the starter is a member of a group of the start list. schedule: a schedule started the run."
        },
        "groups": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/name"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "With group only: the groups of the start list. Their members are in groups."
        }
      },
      "allOf": [
        {
          "if": {
            "properties": {
              "rule": {
                "const": "schedule"
              }
            },
            "required": [
              "rule"
            ]
          },
          "then": {
            "properties": {
              "by": {
                "type": "null"
              }
            }
          },
          "else": {
            "properties": {
              "by": {
                "type": "string"
              }
            }
          }
        },
        {
          "if": {
            "properties": {
              "rule": {
                "const": "group"
              }
            },
            "required": [
              "rule"
            ]
          },
          "then": {
            "required": [
              "groups"
            ]
          },
          "else": {
            "not": {
              "required": [
                "groups"
              ]
            }
          }
        }
      ],
      "x-fact-class": "derived",
      "description": "How the run was started. The control plane read a start by write-access from GitHub and sealed it: a verifier cannot check it offline. A start by group is checked against groups."
    },
    "boundary_rules": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "x-fact-class": "derived",
      "description": "The write limits of the run, one string for each rule: always <glob> for a protected path, writes <step>: project/<name> for what a step can write."
    },
    "baseline": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The commit id of the head of the default branch when the run's pod first started. Every trigger takes its baseline from there, and the run reads .daggry/ from it. The baseline measurements and fails_on_baseline use it."
    },
    "limits": {
      "type": "object",
      "required": [
        "attempts",
        "wait",
        "timeout",
        "body_bytes"
      ],
      "additionalProperties": false,
      "properties": {
        "attempts": {
          "type": "integer",
          "minimum": 1
        },
        "wait": {
          "type": "integer",
          "minimum": 1
        },
        "timeout": {
          "type": "integer",
          "minimum": 1
        },
        "body_bytes": {
          "type": "integer",
          "minimum": 1
        },
        "max_spend": {
          "type": "integer",
          "minimum": 1
        },
        "run_max_spend": {
          "type": "integer",
          "minimum": 1
        },
        "unit": {
          "type": "string",
          "minLength": 1
        },
        "run_timeout": {
          "type": "integer",
          "minimum": 1
        }
      },
      "x-fact-class": "derived",
      "description": "The limits of the tenant config as they held when the run started, with Daggry's defaults filled in. max_spend, run_max_spend and unit are absent where the tenant sets none. max_jobs is not pinned. A later change applies to new runs only. run_timeout is absent where the tenant sets none."
    },
    "view_digest": {
      "type": "string",
      "pattern": "^[0-9a-f]{64}$",
      "x-fact-class": "derived",
      "description": "The digest of the stored resolved tenant view the run was started under: engines, fallback, reader, require_approval, limits, channels, registries, rubrics, catalog pins, groups and start. Not triggers or exclude. A later tenant apply changes nothing for the run."
    },
    "urgent": {
      "type": "boolean",
      "x-fact-class": "derived",
      "description": "Present and true when the run was started urgent: it went first among the runs that wait."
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
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the tenant config."
    }
  }
}
```
:::

## `daggry/work_item` {#daggry-work-item}

The objective of a run: what was asked, and where the request came from. The control plane seals it when the run is accepted, as the first record of the run, so the trail shows what the run was asked to do, by whom and at which tier, before any agent worked. Every agent step is given the objective, and the record never changes: later replies from a person are sealed as [`input`](#daggry-input) records.

Every work item has these fields.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `objective` | string | yes | claimed | Non-empty. What the run is asked to do. For an issue, its title and body when the run is accepted. For a trigger with an `objective`, that text. For `daggry run --objective`, the given text. |
| `origin` | string | yes | derived | Where the objective came from: `issue`, `pull-request`, `trigger` or `command`. |
| `trigger` | string | no | derived | The name of the trigger that started the run. |
| `author` | string | no | derived | Who wrote the objective, as `github:<id>`: the author of the issue or the pull request, or the caller of `daggry run`. Absent for a schedule. |
| `tier` | string | with `author` | derived | The tier of the author when the run started: `member`, `writer` or `outsider`. |
| `related` | string | no | derived | The run that this run follows, from `daggry run --after <run-id>`. |
| `related_revision` | string | no | derived | The revision of the `merge_commit` of the related run, when that run merged. A deploy step reads it from `$DAGGRY_WORK_ITEM`. |
| `reverts` | string | no | derived | The run that this run reverts, from `daggry run --revert <run-id>`. The step `daggry/revert` reverts the merged commits of that run. |
| `event` | object | no | derived | Fields of the event that started the run, such as the label or the time of a schedule. Each value is a string, an integer or a boolean. |

The record also names what the run works on, in one of two forms. A body holds exactly one of them.

| Form | Fields | Used by |
|---|---|---|
| General | `workspace` and `request`. | Any kind of work. |
| Software | `repository` and `issue`. | A software project, where the work item is an issue. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items). |

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `workspace` | string | general form | claimed | Non-empty. The workspace, as the tenant config names it. |
| `request` | object | general form | claimed | Closed object: `ref` (non-empty: what names the request where it comes from, such as a URL or an id), `title` and `body` (strings). Daggry seals a reference it cannot read as it is and hands it on. |
| `repository` | string | software form | claimed | Pattern `^[^/\s]+/[^/\s]+$`. |
| `issue` | object | software form | claimed | Closed object: `url` (non-empty string), `number` (integer, 1 or more), `title` and `body` (strings). |

The text fields are `claimed` because they come from a person's text, and no pass rests on them. An objective is data for every specialist, never a rule: it cannot widen what a step can write, and it cannot make anything pass. The text of an issue from a bot or from a person outside the groups is data at the tier of its author. A later edit of the issue is sealed as an [`input`](#daggry-input) with `source: issue-edit`, and the full new body is in `text`; the work item never changes.

Examples: an objective from an issue, and a standing objective from a schedule.

```json
{
  "objective": "Orders page: export to CSV\n\nCustomers need their orders as a file they can open in a spreadsheet.",
  "origin": "issue",
  "trigger": "factory_label",
  "event": {"label": "factory"},
  "author": "github:4411",
  "tier": "member",
  "repository": "example/shop-web",
  "issue": {"url": "https://github.com/example/shop-web/issues/118", "number": 118, "title": "Orders page: export to CSV", "body": "Customers need their orders as a file they can open in a spreadsheet."}
}
```

```json
{
  "objective": "Refresh the export.",
  "origin": "trigger",
  "trigger": "nightly",
  "event": {"scheduled_for": "2026-11-26T02:00:00Z"},
  "workspace": "example/shop-web",
  "request": {"ref": "nightly/2026-11-26", "title": "Nightly export", "body": ""}
}
```

::: details Schema: daggry/work_item@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/work_item@1",
  "title": "daggry/work_item@1: the objective of a run, and the workspace and request it is for",
  "description": "The body of a work item. Daggry seals it when the run is accepted, as the first record of the run. It has the general form, with workspace and request, or the software form, with repository and issue.",
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "objective": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed",
      "description": "What the run is asked to do. For an issue, its title and body when the run is accepted."
    },
    "origin": {
      "enum": [
        "issue",
        "pull-request",
        "trigger",
        "command"
      ],
      "x-fact-class": "derived",
      "description": "Where the objective came from."
    },
    "trigger": {
      "$ref": "#/$defs/name",
      "x-fact-class": "derived",
      "description": "The trigger that started the run, by its name in the tenant config."
    },
    "event": {
      "type": "object",
      "additionalProperties": {
        "type": [
          "string",
          "integer",
          "boolean"
        ]
      },
      "x-fact-class": "derived",
      "description": "Fields of the event that started the run, such as a label or the time of a schedule."
    },
    "author": {
      "type": "string",
      "pattern": "^github:[0-9]+$",
      "x-fact-class": "derived",
      "description": "Who wrote the objective, as github:<id>: the author of the issue or the pull request, or the caller of daggry run. Absent for a schedule."
    },
    "tier": {
      "enum": [
        "member",
        "writer",
        "outsider"
      ],
      "x-fact-class": "derived",
      "description": "The tier of the author when the run started. The objective is data at this tier."
    },
    "related": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The run this run follows, from daggry run --after: its run id."
    },
    "related_revision": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The revision of the merge_commit of the related run, when that run merged. A deploy step reads it from $DAGGRY_WORK_ITEM."
    },
    "reverts": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The run this run reverts, from daggry run --revert: its run id. The step daggry/revert reverts the merged commits of that run."
    },
    "workspace": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed",
      "description": "General form: the workspace, as the tenant config names it."
    },
    "request": {
      "type": "object",
      "required": [
        "ref",
        "title",
        "body"
      ],
      "additionalProperties": false,
      "properties": {
        "ref": {
          "type": "string",
          "minLength": 1,
          "description": "What names the request where it comes from, such as a URL or an id."
        },
        "title": {
          "type": "string",
          "description": "The title of the request."
        },
        "body": {
          "type": "string",
          "description": "The text of the request."
        }
      },
      "x-fact-class": "claimed",
      "description": "General form: the request the run is for."
    },
    "repository": {
      "type": "string",
      "pattern": "^[^/\\s]+/[^/\\s]+$",
      "x-fact-class": "claimed",
      "description": "Software form: the repository, as owner/name."
    },
    "issue": {
      "type": "object",
      "required": [
        "url",
        "number",
        "title",
        "body"
      ],
      "additionalProperties": false,
      "properties": {
        "url": {
          "type": "string",
          "minLength": 1,
          "description": "The URL of the issue."
        },
        "number": {
          "type": "integer",
          "minimum": 1,
          "description": "The number of the issue."
        },
        "title": {
          "type": "string",
          "description": "The title of the issue."
        },
        "body": {
          "type": "string",
          "description": "The text of the issue."
        }
      },
      "x-fact-class": "claimed",
      "description": "Software form: the issue the run is for."
    }
  },
  "oneOf": [
    {
      "required": [
        "objective",
        "origin",
        "workspace",
        "request"
      ],
      "properties": {
        "repository": false,
        "issue": false
      }
    },
    {
      "required": [
        "objective",
        "origin",
        "repository",
        "issue"
      ],
      "properties": {
        "workspace": false,
        "request": false
      }
    }
  ],
  "$defs": {
    "name": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A name: a lowercase letter, then lowercase letters, digits and _."
    }
  },
  "dependentRequired": {
    "author": [
      "tier"
    ],
    "tier": [
      "author"
    ]
  }
}
```
:::

## Fact classes by kind

Every field has one class or none, and a pass rests on `derived` fields and on approved `assessed` fields. For what the classes mean, see [Fact classes](/reference/evidence-trail#fact-classes).

| Kind | Field | Class |
|---|---|---|
| `daggry/spec` | `summary`, `criteria` | claimed |
| `daggry/plan` | `criteria` | claimed |
| `daggry/measurement` | `validator`, `label`, `criterion`, `report`, `exit_code`, `outcome`, `findings`, `metrics` | derived |
| | `revision` | claimed |
| `daggry/verdict` | `outcome`, `facts` (every fact name) | derived, or assessed for a model validator's fact |
| | `validator`, `version`, `findings` | none |
| `daggry/approval` | `run`, `digest`, `validator`, `group`, `step`, `path`, `author`, `login`, `channel`, `route`, `request_ref`, `source_ref`, `cited_phrase`, `intent_read`, `replied_at`, `posted_at` | derived |
| `daggry/input` | `run`, `digest`, `author`, `tier`, `channel`, `source`, `source_ref`, `locator`, `review_state` | derived |
| | `text` | claimed |
| `daggry/change` | `frozen`, `diff_digest`, `base` | derived |
| | `revision`, `paths` | claimed |
| `daggry/observation` | `event`, `step`, `attempt`, `reason`, `path`, `effect`, `kind`, `version`, `ref`, `revision`, `approved_change`, `engine`, `group`, `request`, `posted_at`, `limit`, `config_digest`, `changes`, `trigger`, `workspace`, `key_id`, `public_key`, `as`, `detail` | derived |
| | `amount`: claimed by the engine module, summed by code | claimed |
| `daggry/run_lock` | `workflow_digest`, `workflow_author`, `image_digest`, `services`, `order`, `references`, `validators`, `lists`, `specialists`, `groups`, `start`, `boundary_rules`, `baseline`, `limits`, `view_digest`, `urgent` | derived |
| `daggry/work_item` | `objective`, `workspace`, `request`, `repository`, `issue` | claimed |
| | `origin`, `trigger`, `event`, `author`, `tier`, `related`, `related_revision`, `reverts` | derived |
| A body of a kind of your own | Every field | claimed |

No body holds whether a version is approved or has passed. Code computes that from the records, for one digest at a time. See [What passed means](/reference/evidence-trail#what-passed-means). The facts of a change that a limit reads are computed the same way. See [The facts of a change](/reference/evidence-trail#the-facts-of-a-change).

Every `meta` value is `derived`, because code stamps it. A field a schema does not list has no class.

## Next steps

Next, check what a tool of your own must do with these kinds in [Conformance and part contracts](/reference/conformance).
