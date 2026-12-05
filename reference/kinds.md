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
| `daggry/approval` | A person's yes, bound to one digest. | Control plane, when a member of the group that is asked says yes: a thumbs-up, an approving review, a clear yes in words or `daggry approve`. |
| `daggry/input` | Something said in the thread of a run. | Control plane, when a comment arrives, an agent posts in the thread or Daggry reports something, such as the reason a merge failed. |
| `daggry/change` | A version of the workspace, the paths it changed and the frozen set. | Control plane, after it accepts the work of a step that produces `daggry/change`. |
| `daggry/observation` | Something that happened in a run: an effect delivered its result, a protected path was restored, a step will run again, a step used its attempts or failed, or a wait expired. | Control plane, from the runner's report or from its own state. |
| `daggry/run_lock` | What a run pins. | Control plane, at run start. |
| `daggry/work_item` | The objective of a run, and the workspace and request it is for. | Control plane, at run start. |

Each kind is a JSON Schema (draft 2020-12) for the artifact's `body`. Every object in every schema refuses unknown fields. The `$id` of a schema is the kind and the format version: `daggry/plan@1`.

A `daggry/` kind that Daggry does not ship is refused as an unknown kind.

A body that does not fit its schema is refused with the JSON pointer of the offending value: ``body of `<kind>`: <message> (at `<location>`)``.

### Reading the field tables

Each field table has these two columns besides the name, the type and the constraints.

| Column | Meaning |
|---|---|
| Req | Whether the schema requires the field. |
| Class | The field's fact class: `claimed` (an agent or a person wrote it), `derived` (code computed it from sealed records), `assessed` (a model validator's answer) or `-` (no class). A pass rests on `derived` fields, and on `assessed` fields once a person has approved the rubric. See [Fact classes](/reference/evidence-trail#fact-classes). |

### Who seals what

The control plane seals every kind.

| Kind | Artifact id | `parents` |
|---|---|---|
| `run_lock` | `run-lock` | None. It starts the run. |
| `work_item` | `work-item` | None. It starts the run. |
| `spec` | `spec-<n>` | The latest version of each kind its step consumes. Then the spec before it, if there is one. Then every input sealed since. For a spec a person hands in as a run input: the work item. |
| `plan` | `plan-<n>` | The same, with the plan before it. |
| `change` | `change-<n>` | The same. For a step that amends the change, the change before it is one of the versions it consumes. |
| A body of a [kind of your own](#kinds-of-your-own) | `<kind>-<n>`, such as `review-1` | The same, with the version before it of its own kind. |
| `measurement` | `<step>-head` for the canonical validator, `<step>-head-<name>` for any other validator, `<step>-base`, `<step>-red` | The version it measured. None for `base`. |
| `verdict` | `verdict-<n>` | The version it decides on, first. Then the measurements it decided from, and the version of each kind its validator also reads: the plan for `daggry/coverage` and `daggry/fails_on_baseline`. |
| `approval` | `approval-<n>` | The one version it approves. For a person's answer to a limit that did not hold: that version, then the limit's verdict. For a grant to a stuck step: the version the step last failed on. For an unfreeze grant: the latest change. For a yes to a workflow that a model wrote: the run lock. |
| `input` | `input-<n>` | The version it answers. For a reply from the group that is asked: the version it was asked about. For any other input: the latest sealed spec, plan or change when it arrived, or the work item before the first. |
| `observation` | `<step>-delivered-<n>` for a delivery, `<step>-restored-<n>` for a path put back, `observation-<n>` for any other | For a delivery: the versions its effect step consumes. For any other: what it concerns, such as the new version that made a step stale, or the latest change for a path put back. |

Read the table with these rules.

- **What a step consumed is what its work builds on.** The latest version of each kind in the step's `consumes` is a parent of what the step produces. A first version whose step consumes nothing names the work item.
- **A new version names what caused it.** `spec-2` names `spec-1` and each input sealed between the two, so you can walk from a version back to the replies that led to it. Code fills `parents` from the trail. A specialist never writes it.
- **`<n>` counts from 1 in each run, for each kind.** `plan-2` is the second plan of the run, whichever step or attempt sealed it. In `<step>-delivered-<n>`, `<n>` is the version of the fact kind.
- **The id of a measurement repeats.** When a step tries again, its new measurements have the same ids as before. The parent says which version each one measured. The `red` measurements of one change share the id `<step>-red`, and the field `criterion` tells them apart.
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
| `model` hands in the body | The agent hands in the model with its hand-in tool. Daggry seals it as `tla_spec-1`. A command step hands in a body by writing the file `$DAGGRY_HANDIN/<kind>`. |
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
| In the trail | A record of its own, with the id `<kind>-<n>`. Every field of the body is `claimed`: an agent wrote it. |
| One lineage for each kind | Versions are counted for the exact reference. `consumes` and `produces` match a kind by its exact reference. A workflow that names two kinds with one name and two origins, such as `project/review` and `acme/review`, is refused (`ambiguous-read`), because ids and paths use the name alone. |
| `extends` | The fields of the base kind stay as they are, and stay required. The kind of your own only adds fields, described by its own `schema`. Every added field is `claimed`. |
| `extends`, and what decides on it | A validator whose `subjects` or `reads` names the base kind also matches the kind of your own. So `daggry/coverage` reads a `migration_plan` that extends `daggry/plan`, and a forced approval of the plan applies to it. |
| `extends`, refused | A kind that extends `daggry/change`, a decision, a fact kind or the work item is refused (`extends-not-allowed`). A step that holds both `daggry/plan` and a kind that extends it, with a validator that reads `daggry/plan`, is refused (`ambiguous-read`). |

## Fact kinds

An effect step delivers something outside the workspace, such as a pull request. What it delivered is a kind too, so that a later step can consume it and the workflow can name it as its result. Such a kind is a fact kind.

| Fact kind | Delivered by | What the record names |
|---|---|---|
| `daggry/pull_request` | `daggry/open_pull_request` | The pull request. |
| `daggry/merge_commit` | `daggry/merge_pull_request` | The commit of the merge. |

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
| `base` | The baseline: the version of the workspace the run starts from. `daggry/no_regression` makes Daggry take it, once in a run. |
| `head` | The version the step produced, by a command validator in its `approvals`. |
| `red` | The baseline with the newly frozen paths of a change overlaid, by the canonical validator. It carries the criterion id it proves. Daggry takes it for a step with `freeze`. See [Baseline proof](/reference/validators#baseline-proof). |

`revision` is `claimed`, so no pass rests on it. The control plane separately checks that a `head` measurement's `revision` equals the last sealed version.

### Outcome

`outcome` says in one word what the validator reported.

| Outcome | When |
|---|---|
| `pass` | The exit code is 0, the result is readable in its report format and a result document, if there is one, says `pass`. |
| `fail` | The exit code is not 0, a result document says `fail`, or the validator's command ran past its `timeout`. |
| `error` | Daggry can read no result: its result document is missing or invalid, or the document says `error`. An `error` counts as a failed validator. |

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
| `version` | string | yes | - | Non-empty. The version of the validator. See [Versioning](/reference/validators#versioning). |
| `outcome` | string | yes | derived | `pass`, `fail` or `error`. `error` when an input is missing or malformed. See [Verdict rules](/reference/validators#verdict-rules). |
| `findings` | array of objects | yes | - | The same fields as the findings of a measurement: `id`, `outcome`, `message`, and optionally `locator` and `path`. Can be empty. |
| `facts` | array of objects | yes | derived or assessed | Each fact has a `name`, a `class` and a `value`. |
| `facts[].name` | string | yes | - | Non-empty. A stricter grammar applies. See [Verdict rules](/reference/validators#verdict-rules). |
| `facts[].class` | string | yes | - | `derived`, or `assessed` for the facts of a [model validator](/reference/validators#a-model-validator). |
| `facts[].value` | boolean, integer or string | yes | - | A float is refused. |

A verdict is bound to one version: the first of its `parents` is the version it decides on. The measurements it decided from follow. A verdict counts only for the digest of that version, so a new version of the kind has no verdict until the validators have run on it. See [What passed means](/reference/evidence-trail#what-passed-means).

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
| `channel` | string | yes | derived | Non-empty. The channel the yes came through, such as `github-issue` or `cli`. |
| `source_ref` | string or null | yes | derived | Policy: `null`, or a non-empty string of ASCII decimal digits. |
| `cited_phrase` | string or null | yes | derived | Explicit `null` when none. |
| `intent_read` | string or null | yes | derived | Explicit `null` when none. |

All eleven fields are required. Write an absent value as `null`; do not omit the field. `channel` is never `null`. A `source_ref` that is neither `null` nor decimal digits is refused at `/source_ref` with `` `source_ref` is null or the decimal id of a comment ``.

An approval records one of five acts. Each act fills the body differently.

| The person | `digest` | `validator`, `group` | `step` | `path` | Parent |
|---|---|---|---|---|---|
| Says yes to a version | The digest of the version the person validator was asked about. | The person validator that was asked and its group. | `null` | `null` | That version. |
| Answers a limit that did not hold | The digest of the version the limit decided on. | The limit's `else` validator and its group. | `null` | `null` | That version, then the limit's verdict. |
| Grants a stuck step one more allowance | The digest of the version the step last failed on. | The first person validator the step lists, and its group. | The name of the step. | `null` | That version. |
| Opens a frozen path, with a reply that names the path or with `daggry approve <run-id> --unfreeze <path>` | The frozen file digest that the latest `change` records for the path. | `null`, `null` | `null` | The path. | That `change`. |
| Says yes to a workflow that a model wrote | The `workflow_digest` of the run lock. | `daggry/human` and the default group. | `null` | `null` | The run lock. |

For the limit's `else`, see [A limit](/reference/validators#a-limit). For the last act, see [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes).

An approval from the thread carries the id of the comment, the reaction or the review in `source_ref`. When the person wrote words, it also carries the phrase that was read as the yes and how it was read. On the command line, `source_ref`, `cited_phrase` and `intent_read` are `null`, `channel` is `cli` and `author` is the identity of the caller. How the command line identifies its caller is an [open point](/roadmap#open-points).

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
  "validator": "project/product_owner",
  "group": "product_owners",
  "channel": "github-issue",
  "step": null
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
  "validator": "project/product_owner",
  "group": "product_owners",
  "channel": "github-issue",
  "step": "pm"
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
  "validator": null,
  "group": null,
  "channel": "cli",
  "step": null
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
    "channel",
    "source_ref",
    "cited_phrase",
    "intent_read"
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
      "description": "The person who said yes, by their GitHub id, such as github:4411. The same on every channel, the command line included."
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
      "description": "The id of the comment, the reaction or the review that holds the yes, as decimal digits. null from the command line."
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

For what an agent's post seals, see [A reply is a yes or it is input](/reference/conversation#a-reply-is-a-yes-or-it-is-input). A review that later steps use is not an input: the reviewing step produces it as a [kind of your own](#kinds-of-your-own), such as `project/review`.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `run` | string | yes | derived | Non-empty. The run id. |
| `digest` | string | yes | derived | Non-empty. The digest of the version the input answers. For a reply from the group that is asked: the version it was asked about. For any other input: the latest sealed spec, plan or change when it arrived, or the work item before the first. |
| `author` | string | yes | derived | Non-empty. Who said it. |
| `tier` | string | yes | derived | Who said it: `member`, `writer`, `specialist` or `code`. See [Who can write an input](/reference/evidence-trail#who-can-write-an-input). |
| `channel` | string | no | derived | Non-empty when present. The channel the reply came through, such as `github-issue` or `cli`. |
| `source_ref` | string or null | yes | derived | The id of the comment, as decimal digits. `null` for an input from code. |
| `locator` | string | no | derived | For a review comment: the file and line, as `<path>:<line>`. |
| `review_state` | string | no | derived | For a pull request review: `approve`, `request-changes` or `comment`. |
| `text` | string | yes | claimed | What was said, as written. No pass rests on it. |

Examples: a reply on the issue from a product owner, and a review comment from a person who is in no group of the run.

```json
{"run": "run-0123456789abcdef", "digest": "ab", "source_ref": "2284", "author": "github:4411", "tier": "member", "channel": "github-issue", "text": "Add status filtering, leave out PII."}
```

```json
{"run": "run-0123456789abcdef", "digest": "cd", "source_ref": "881", "author": "github:7302", "tier": "writer", "locator": "src/orders/export.ts:42", "review_state": "comment", "channel": "github-issue", "text": "Dates should be ISO 8601."}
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

A change is a set of differences made to the workspace. The record holds the version of the workspace the change ends at, the paths it changed and the run's frozen set at that seal.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `revision` | string | yes | claimed | Non-empty. The version of the workspace. In a git workspace it is a commit. |
| `paths` | array of strings | yes | claimed | Each non-empty. The paths the step changed against the last sealed version. |
| `frozen` | array of objects | yes | derived | Can be empty. |
| `frozen[].path` | string | yes | - | Non-empty. |
| `frozen[].digest` | string | yes | - | Non-empty. The digest of the file's content, as the workspace store names it. |

The frozen set holds each file that the step wrote inside the areas in its `freeze`, with its file digest. The set carries forward: each new `change` holds the previous frozen set plus new frozen paths. An unfrozen path is re-entered at its new digest, or dropped if the file is gone. The set is frozen for every later step of the run. See [Frozen paths](/reference/protected-paths#frozen-paths).

The control plane seals a `change` after it accepts the work of an agent step or a command step that produces `daggry/change`. No other step can write the workspace, so no other step seals one.

Example: the change of a step with `freeze: [project/tests]` that wrote one test.

```json
{
  "revision": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e",
  "paths": ["tests/orders/export.test.ts"],
  "frozen": [{"path": "tests/orders/export.test.ts", "digest": "5ba93c9db0cff93f52b521d7420e43f6eda2784f"}]
}
```

::: details Schema: daggry/change@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/change@1",
  "title": "daggry/change@1: a version of the workspace, the paths it changed and the frozen set",
  "description": "The body of a change. A step hands in the revision and the paths, and Daggry adds the frozen set.",
  "type": "object",
  "required": [
    "revision",
    "paths",
    "frozen"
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
    }
  }
}
```
:::

## `daggry/observation` {#daggry-observation}

Something that happened in a run, kept in the trail for the record. No validator decides from it. One schema admits six records, selected by `event`.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `event` | string | yes | derived | `protected-restored`, `step-failed`, `effect-delivered`, `attempts-exhausted`, `step-stale` or `wait-expired`. |
| `reason` | string | by event | derived | Non-empty. Required for `protected-restored`, `step-failed`, `attempts-exhausted`, `step-stale` and `wait-expired`. Refused for the others. For `attempts-exhausted`: `stuck` or `failed`. |
| `path` | string | by event | derived | Non-empty. Required for `protected-restored`. Refused for the others. |
| `step` | string | by event | derived | Non-empty. The name of the step. Required for every event except `protected-restored`, which refuses it. |
| `attempt` | integer | by event | derived | 1 or more. Which try of the job failed. Required for `step-failed`. Refused for the others. |
| `effect` | string | by event | derived | The effect, as a reference, such as `daggry/open_pull_request`. Required for `effect-delivered`. Refused for the others. |
| `ref` | string | by event | derived | Non-empty. What names the delivered result, such as the URL of a pull request. Required for `effect-delivered`. Refused for the others. |
| `kind` | string | by event | derived | The fact kind the effect delivered, as a reference, such as `daggry/pull_request`. Required for `effect-delivered`. Refused for the others. |
| `version` | integer | by event | derived | 1 or more. The version of the fact kind. Required for `effect-delivered`. Refused for the others. |

| Record | Fields | Sealed when |
|---|---|---|
| `protected-restored` | `event`, `path`, `reason` | A step wrote a path it cannot write, and the runner put the path back and reported it. |
| `step-failed` | `event`, `step`, `attempt`, `reason` | A step fails the run. `reason` names the cause, such as `the command exited with 2` or `the lease lapsed on the last allowed retry`. A try of an agent step that runs out of time is an attempt, and it fails the run only when the step has used its attempts. `attempt` counts the tries of the job by a runner, not the attempts of the step. |
| `effect-delivered` | `event`, `step`, `effect`, `ref`, `kind`, `version` | An effect step delivers its result. The record is the version of the [fact kind](#fact-kinds). Its parents are the versions the step consumed, so the trail shows which sealed change went out. An effect that is applied again because its step is stale seals the next version. |
| `attempts-exhausted` | `event`, `step`, `reason` | A step has used its attempts. `reason` is `stuck` when the step's `approvals` name a person and the run waits for a grant, and `failed` when they name none and the run ends. See [Bounds](/reference/workflow-rules#bounds). |
| `step-stale` | `event`, `step`, `reason` | A step will run again, because rework replaced a version it had used. Its parent is the version that caused it. See [Stale steps](/reference/workflow-rules#stale-steps). |
| `wait-expired` | `event`, `step`, `reason` | Nobody answered before the wait ran out, and the run ends `stopped`. |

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
{"event": "attempts-exhausted", "step": "pm", "reason": "stuck"}
```

```json
{"event": "step-stale", "step": "code_review", "reason": "change-5 replaced change-4"}
```

```json
{"event": "wait-expired", "step": "merge", "reason": "no reply from maintainers within 1209600 seconds"}
```

::: details Schema: daggry/observation@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/observation@1",
  "title": "daggry/observation@1: something that happened in a run, selected by event",
  "description": "The body of an observation. Daggry seals one for each thing that happens in a run. The event selects the other fields.",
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
        "wait-expired"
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
      "description": "With step-failed: which try of the job failed."
    },
    "reason": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "Why it happened. With attempts-exhausted: stuck or failed."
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
      "description": "With effect-delivered: what names the delivered result, such as the URL of a pull request."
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
          "ref": false,
          "kind": false,
          "version": false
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
          "ref": false,
          "kind": false,
          "version": false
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
          "path": false,
          "reason": false,
          "attempt": false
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
              "failed"
            ]
          },
          "path": false,
          "attempt": false,
          "effect": false,
          "ref": false,
          "kind": false,
          "version": false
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
          "path": false,
          "attempt": false,
          "effect": false,
          "ref": false,
          "kind": false,
          "version": false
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
          "step",
          "reason"
        ],
        "properties": {
          "path": false,
          "attempt": false,
          "effect": false,
          "ref": false,
          "kind": false,
          "version": false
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
    }
  }
}
```
:::

## `daggry/run_lock` {#daggry-run-lock}

What a run pins at start: the workflow and the order of its steps, every reference it resolved, the validators, the specialists, the named lists, the groups with their members, how the run was started, the boundary rules and the image. It is the first record of a run, so the trail shows which rules and which instructions the run worked under, who could approve and who started it.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `validators` | array of objects | yes | derived | The validators the run uses, including the shipped validators. |
| `validators[].validator` | string | yes | - | Non-empty. The validator's reference. See [Versioning](/reference/validators#versioning). |
| `validators[].version` | string | yes | - | Non-empty. |
| `specialists` | array of objects | yes | derived | Each a `specialist` (its reference) and a `digest` (the digest of its whole folder). |
| `specialists[].specialist` | string | yes | - | Non-empty. The specialist's reference, such as `project/developer`. |
| `specialists[].digest` | string | yes | - | Non-empty. The digest of the specialist's whole folder: `AGENT.md`, with its engine and its settings, and every skill. Every record an agent step seals carries the same value in `daggry/specialist_digest`. |
| `groups` | array of objects | yes | derived | The groups the run can ask, with their members when the run started. Only a member can say yes in this run, and a later change to a group applies to new runs only. |
| `groups[].group` | string | yes | - | Non-empty. The name of the group in the tenant config. |
| `groups[].members` | array of strings | yes | - | Each member as one identity, `github:<id>`, such as `github:4411`. The login is not sealed: it can change, and the id cannot. |
| `start` | object | yes | derived | How the run was started: `by`, `rule` and, with `group`, `groups`. See [How a run was started](#how-a-run-was-started). |
| `lists` | array of objects | yes | derived | Each named list a step names and each list inside it: a `list` (its reference) and `members` (at least one reference, in order). A member that a catalog writes as `catalog/x` is recorded with the alias, such as `org/x`. |
| `references` | array of objects | yes | derived | Every reference the workflow uses, resolved. |
| `references[].reference` | string | yes | - | Non-empty. The reference, as the workflow writes it. |
| `references[].digest` | string | yes | - | Non-empty. The digest of the definition. |
| `order` | array of strings | yes | derived | At least one step name, none twice. The derived order of the steps. |
| `workflow_author` | object | no | derived | Present only when a model wrote the workflow: `model` and `engine`, both non-empty strings. |
| `boundary_rules` | array of strings | yes | derived | Each non-empty. The write limits of the run. |
| `image_digest` | string | yes | derived | Non-empty. The digest of the job image. |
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
  "description": "The body of a run lock, the first record of a run. Daggry seals in it everything the run pins.",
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
    "boundary_rules"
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
      "description": "The digest of the job image."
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
            "description": "The digest of the definition."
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
            "description": "The digest of the specialist's whole folder."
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

The objective of a run: what was asked, and where the request came from. The control plane seals it when the run starts, so the trail shows what the run was asked to do before any agent worked. Every agent step is given the objective, and the record never changes: later replies from a person are sealed as [`input`](#daggry-input) records.

Every work item has these fields.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `objective` | string | yes | claimed | Non-empty. What the run is asked to do. For an issue, its title and body when the run starts. For a trigger with an `objective`, that text. For `daggry run --objective`, the given text. |
| `origin` | string | yes | derived | Where the objective came from: `issue`, `pull-request`, `trigger` or `command`. |
| `trigger` | string | no | derived | The name of the trigger that started the run. |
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

The text fields are `claimed` because they come from a person's text, and no pass rests on them. An objective is data for a specialist, never a rule: it cannot widen what a step can write, and it cannot make anything pass.

Examples: an objective from an issue, and a standing objective from a schedule.

```json
{
  "objective": "Orders page: export to CSV\n\nCustomers need their orders as a file they can open in a spreadsheet.",
  "origin": "issue",
  "trigger": "factory_label",
  "event": {"label": "factory"},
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
  "description": "The body of a work item. Daggry seals it when a run starts. It has the general form, with workspace and request, or the software form, with repository and issue.",
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "objective": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed",
      "description": "What the run is asked to do. For an issue, its title and body when the run starts."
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
| `daggry/verdict` | `outcome`, and every fact name | derived, or assessed for a model validator's fact |
| | `validator`, `version`, `findings` | none |
| `daggry/approval` | `run`, `digest`, `validator`, `group`, `step`, `path`, `author`, `channel`, `source_ref`, `cited_phrase`, `intent_read` | derived |
| `daggry/input` | `run`, `digest`, `author`, `tier`, `channel`, `source_ref`, `locator`, `review_state` | derived |
| | `text` | claimed |
| `daggry/change` | `frozen` | derived |
| | `revision`, `paths` | claimed |
| `daggry/observation` | `event`, `path`, `reason`, `step`, `attempt`, `effect`, `ref`, `kind`, `version` | derived |
| `daggry/run_lock` | `validators`, `specialists`, `groups`, `start`, `lists`, `references`, `order`, `workflow_author`, `boundary_rules`, `image_digest`, `workflow_digest` | derived |
| `daggry/work_item` | `objective`, `workspace`, `request`, `repository`, `issue` | claimed |
| | `origin`, `trigger`, `event` | derived |
| A body of a kind of your own | Every field | claimed |

No body holds whether a version is approved or has passed. Code computes that from the records, for one digest at a time. See [What passed means](/reference/evidence-trail#what-passed-means). The facts of a change that a limit reads are computed the same way. See [The facts of a change](/reference/evidence-trail#the-facts-of-a-change).

Every `meta` value is `derived`, because code stamps it. A field a schema does not list has no class.

## Next steps

Next, check what a tool of your own must do with these kinds in [Conformance and part contracts](/reference/conformance).
