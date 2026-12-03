# Artifact kinds

*Reference*

Everything a run does lands in the evidence trail as a sealed record, and every record has a kind. This page says how a workflow names a kind, lists the ten kinds Daggry defines with their body fields, constraints, valid examples and who seals each, and describes the kinds that your project and an effect add. Read it if you write a workflow, a validator, a judge or a tool that reads the trail. The envelope around every body is in [Evidence envelope](/reference/envelope).

A kind's namespace says who defines it: `evidence` holds six general kinds, and `daggry` holds Daggry's own four. For the naming and versioning rules, see [Versioning](/reference/open-formats#versioning).

The example bodies on this page are illustrative. Each is valid under the schema and the policy rules that follow it. Digests shown as short strings such as `ab` pass the schemas, which require only a non-empty string. Real digests are 64 lowercase hex digits.

<KindMap />

The diagram shows the ten kinds and what seals each. For how the records of one run point at each other, see [The evidence trail](/reference/evidence-trail). For the records each step seals, see [What each step seals](/reference/workflow-schema#what-each-step-seals).

## Download

Every kind has a published JSON Schema (draft 2020-12) for its `body`, and so does the envelope. The table links each file.

| Schema | File |
|---|---|
| `evidence/envelope@1` | [evidence-envelope-v1.json](/schemas/evidence-envelope-v1.json) |
| `evidence/spec@1` | [evidence-spec-v1.json](/schemas/evidence-spec-v1.json) |
| `evidence/plan@1` | [evidence-plan-v1.json](/schemas/evidence-plan-v1.json) |
| `evidence/measurement@1` | [evidence-measurement-v1.json](/schemas/evidence-measurement-v1.json) |
| `evidence/verdict@1` | [evidence-verdict-v1.json](/schemas/evidence-verdict-v1.json) |
| `evidence/approval@1` | [evidence-approval-v1.json](/schemas/evidence-approval-v1.json) |
| `evidence/input@1` | [evidence-input-v1.json](/schemas/evidence-input-v1.json) |
| `daggry/change@1` | [daggry-change-v1.json](/schemas/daggry-change-v1.json) |
| `daggry/observation@1` | [daggry-observation-v1.json](/schemas/daggry-observation-v1.json) |
| `daggry/run-lock@1` | [daggry-run-lock-v1.json](/schemas/daggry-run-lock-v1.json) |
| `daggry/work-item@1` | [daggry-work-item-v1.json](/schemas/daggry-work-item-v1.json) |

The result document a validator you define writes is not a sealed kind. Its schema, `daggry/result@1`, is in [Project config](/reference/project-config#result-document).

## The ten kinds

The table lists each kind, what it holds and who seals it.

| Kind | Holds | Sealed by |
|---|---|---|
| `evidence/spec@1` | What the work must achieve: a summary and acceptance criteria. | Control plane, from the body an agent step hands in, or from a spec a person hands in as a run input. |
| `evidence/plan@1` | How the work is built and proved: the criteria a specialist plans. | Control plane, from the body an agent step hands in. |
| `evidence/measurement@1` | What a validator reported on one version. | Control plane, from the runner's record of a validator's run. |
| `evidence/verdict@1` | What a judge decided from the evidence trail. | Control plane, from the judge's verdict body. |
| `evidence/approval@1` | A person's yes, bound to one digest. | Control plane, when a member of the group that is asked says yes: a thumbs-up, an approving review, a clear yes in words or `daggry approve`. |
| `evidence/input@1` | Something said in the thread of a run. | Control plane, when a comment arrives, an agent posts in the thread or Daggry reports something, such as the reason a merge failed. |
| `daggry/change@1` | A version of the workspace, the paths it changed and the frozen set. | Control plane, after it accepts the work of a step that produces `change@1`. |
| `daggry/observation@1` | Something that happened in a run: an effect delivered its result, a threshold held or was missed, a protected path was restored, a step will run again, a step used its attempts or failed, or a wait expired. | Control plane, from the runner's report or from its own state. |
| `daggry/run-lock@1` | What a run pins. | Control plane, at run start. |
| `daggry/work-item@1` | The objective of a run, and the workspace and request it is for. | Control plane, at run start. |

Each kind is a JSON Schema (draft 2020-12) for the artifact's `body`. Every object in every schema refuses unknown fields. The schema's `$id` is the kind. Every kind is at version `1`.

A name that the `evidence` or the `daggry` namespace lacks (`evidence/change@1`, `daggry/plan@1`) is refused as an unknown kind. A known name at another version (`evidence/plan@2`) is refused as an unknown version.

A body that does not fit its schema is refused with the JSON pointer of the offending value: ``body of `<kind>`: <message> (at `<location>`)``.

### Reading the field tables

Each field table has these two columns besides the name, the type and the constraints.

| Column | Meaning |
|---|---|
| Req | Whether the schema requires the field. |
| Class | The field's fact class: `claimed` (an agent or a person wrote it), `derived` (code computed it from sealed records), `judged` (a rubric judge's answer) or `-` (no class). A pass rests on `derived` fields, and on `judged` fields once a person has approved the rubric. See [Fact classes](/reference/evidence-trail#fact-classes). |

### Who seals what

The control plane seals every kind. The table lists the artifact id and the `parents` of each.

| Kind | Artifact id | `parents` |
|---|---|---|
| `run-lock` | `run-lock` | None. It starts the run. |
| `work-item` | `work-item` | None. It starts the run. |
| `spec` | `spec-<n>` | The latest version of each kind its step consumes. Then the spec before it, if there is one. Then every input sealed since. For a spec a person hands in as a run input: the work item. |
| `plan` | `plan-<n>` | The same, with the plan before it. |
| `change` | `change-<n>` | The same. For a step that amends the change, the change before it is one of the versions it consumes. |
| A body of an [extension kind](#extension-kinds) | `<kind>-<n>`, such as `review-1` | The same, with the version before it of its own kind. |
| `measurement` | `<step>-head` for the canonical validator, `<step>-head-<name>` for any other validator, `<step>-base`, `<step>-red` | The version it measured. None for `base`. |
| `verdict` | `verdict-<n>` | The version it judges, first. Then the measurements it decided from, and the version of each kind its judge also reads: the plan for `coverage@1` and `fails_on_baseline@1`. |
| `approval` | `approval-<n>` | The one version it approves. For a grant to a stuck step: the version the step last failed on. For an unfreeze grant: the latest change. For a yes to a workflow that a model wrote: the run lock. |
| `input` | `input-<n>` | The version it answers. For a reply from the group that is asked: the version in question. For any other input: the latest sealed spec, plan or change when it arrived, or the work item before the first. |
| `observation` | `<step>-delivered-<n>` for a delivery, `<step>-restored-<n>` for a path put back, `observation-<n>` for any other | For a delivery: the versions its effect step consumes. For any other: what it concerns, such as the change a threshold read, the new version that made a step stale, or the latest change for a path put back. |

These rules apply to the table.

- **What a step consumed is what its work builds on.** The latest version of each kind in the step's `consumes` is a parent of what the step produces. A first version whose step consumes nothing names the work item.
- **A new version names what caused it.** `spec-2` names `spec-1` and each input sealed between the two, so you can walk from a version back to the replies that led to it. Code fills `parents` from the trail. A specialist never writes it.
- **`<n>` counts from 1 in each run, for each kind.** `plan-2` is the second plan of the run, whichever step or attempt sealed it. In `<step>-delivered-<n>`, `<n>` is the version of the fact kind.
- **The id of a measurement repeats.** When a step tries again, its new measurements have the same ids as before. The parent says which version each one measured. The `red` measurements of one change share the id `<step>-red`, and the field `criterion` tells them apart.
- **A step hands in only the kinds in its `produces`.** An agent never writes a seal field.

For the whole map, with a diagram and a run record by record, see [The evidence trail](/reference/evidence-trail). For the `meta` keys stamped on each kind, see [Stamped keys](/reference/envelope#stamped-keys).

## Naming a kind in a workflow

A workflow names kinds in `inputs`, `outputs`, `consumes` and `produces`. It writes a kind as a reference: `plan@1`, with no namespace and with `_` between words. The record in the trail carries the full kind: `evidence/plan@1`. The table maps one to the other and says where a workflow can name each.

| In a workflow | Kind of the record | A workflow can name it in |
|---|---|---|
| `work_item@1` | `daggry/work-item@1` | `inputs` and `consumes`. Every step can read the work item, so naming it is never required. |
| `spec@1` | `evidence/spec@1` | `inputs`, `outputs`, `consumes`, `produces` |
| `plan@1` | `evidence/plan@1` | `inputs`, `outputs`, `consumes`, `produces` |
| `change@1` | `daggry/change@1` | `inputs`, `outputs`, `consumes`, `produces` |
| An [extension kind](#extension-kinds), such as `review` | A record of that kind | `inputs`, `outputs`, `consumes`, `produces` |
| A [fact kind](#fact-kinds), such as `pull_request@1` | `daggry/observation@1`, with the event `effect-delivered` | `outputs`, `consumes`, and the `produces` of its effect step |
| `input@1` | `evidence/input@1` | Nowhere. Every step can read every input. |
| `measurement@1`, `verdict@1`, `approval@1` | `evidence/measurement@1`, `evidence/verdict@1`, `evidence/approval@1` | Nowhere. They are the result of a step's `approvals`. |
| `observation@1`, `run_lock@1` | `daggry/observation@1`, `daggry/run-lock@1` | Nowhere. Daggry writes them itself. |

Three rules apply.

- **A reference never writes the namespace.** In a reference, a prefix names a catalog, as in `acme/links@1`. No catalog can be named `evidence` or `daggry`, so a reference never looks like the kind of a record. See [References](/reference/names#pinning).
- **`@1` is the version.** It is written the same way in a reference and in the kind of a record.
- **A kind that cannot be named is refused.** A workflow that names `input@1`, a decision kind, `observation@1` or `run_lock@1` is refused (`always-readable-kind`). See [Consumes and produces](/reference/workflow-schema#consumes-and-produces).

A person can hand in a spec as a run input. Whether a plan or a change can be handed in is an [open point](/roadmap#open-points).

`change@1` is the one kind that is a version of the workspace. Anything that is a file in the repository is part of a change. Only a step that produces `change@1` can write the workspace.

## Extension kinds

A step often hands on something that is not a spec, a plan or a change: a review, a list of sources, a formal model. An extension kind gives such a work product a name, so that steps can consume it and code can decide on it. You define one as data, in `kinds` of the project config under a bare name, or in a catalog under a name with `@N`.

These are the two extension kinds of the example project.

```yaml
# .daggry/project.yaml (excerpt)
kinds:
  review:   { media: text/markdown }
  tla_spec: { media: text/x-tla }
```

The table lists the keys of a definition. For the section itself, see [kinds](/reference/project-config#kinds).

| Key | Required | Meaning |
|---|---|---|
| `media` | One of `media` and `schema` | A media type, such as `text/markdown`. The body is text of that type, sealed as the step handed it in. |
| `schema` | One of `media` and `schema` | The path of a JSON Schema file. The body is JSON, and Daggry checks it against the schema before it seals it. |
| `extends` | no | The kind this one adds fields to: `spec@1`, `plan@1` or another extension kind. |

This workflow, `verified_feature`, uses the kind `tla_spec`. The first step writes a formal model of the behaviour, and the second step builds what the model describes.

```yaml
format: "daggry/workflow@1"
workflow:
  name: "verified feature"
  purpose: "Specify the behaviour formally, check it, then implement it."
  inputs:  ["work_item@1"]
  outputs: ["change@1"]
  steps:
    model:
      uses: "agent@1"
      lead: "formal_methods_engineer"
      consumes: ["work_item@1"]
      produces: ["tla_spec"]
      approvals: ["tlc", "product_owner"]
    implement:
      uses: "agent@1"
      lead: "developer"
      consumes: ["tla_spec"]
      produces: ["change@1"]
      approvals: ["project", "trace_conforms"]
```

The table follows the kind through the run.

| Point | What happens |
|---|---|
| `model` hands in the body | The agent hands in the model with its hand-in tool. Daggry seals it as `tla_spec-1`. A command step hands in a body by writing the file `$DAGGRY_HANDIN/<kind>`. |
| `tlc` decides on it | The validator `tlc` has `judges: [tla_spec]`, so it measures the model and not a change. It finds the version it judges under `$DAGGRY_ARTIFACTS/tla_spec`. |
| `product_owner` approves it | The approval is bound to the digest of `tla_spec-1`. |
| `implement` consumes it | The developer gets the body from the trail. The change names `tla_spec-1` as a parent. |
| `trace_conforms` reads it | The validator judges the change and has `reads: [tla_spec]`, so it finds the model under `$DAGGRY_ARTIFACTS/tla_spec` too. |

For `judges` and `reads` on a validator, see [What a validator judges and reads](/reference/validators#what-a-validator-judges-and-reads). The table lists the rules of an extension kind.

| Rule | Detail |
|---|---|
| A work product only | An extension kind is something a step produces. It is never a decision, a fact kind or the work item. |
| A body, not a file | A body is sealed in the trail. It is not a file in the workspace, and it reaches the repository only when a step writes it there as part of a change. |
| Size | Daggry refuses a body larger than the tenant's `limits.body_bytes`. See [Limits](/reference/tenant-config#limits). |
| In the trail | A record of its own, with the id `<kind>-<n>`. Every field of the body is `claimed`: an agent wrote it. |
| One lineage for each kind | Versions are counted for the exact name. `consumes` and `produces` match a kind by its exact name. |
| `extends` | The fields of the base kind stay as they are, and stay required. The extension only adds fields, described by its own `schema`. Every added field is `claimed`. |
| `extends`, and what decides on it | A validator, a judge or an approver whose `judges` or `reads` names the base kind also matches the extension. So `coverage@1` reads a `migration_plan` that extends `plan@1`, and a forced approval of the plan applies to it. |
| `extends`, refused | A kind that extends `change@1`, a decision, a fact kind or the work item is refused (`extends-not-allowed`). A step that holds both `plan@1` and a kind that extends it, with a validator that reads `plan@1`, is refused (`ambiguous-read`). |

## Fact kinds

An effect step delivers something outside the workspace, such as a pull request. What it delivered is a kind too, so that a later step can consume it and the workflow can name it as its result. Such a kind is a fact kind. The table lists the fact kinds on this site.

| Fact kind | Delivered by | What the record names |
|---|---|---|
| `pull_request@1` | `open_pull_request@1` | The pull request. |
| `merge_commit@1` | `merge_pull_request@1` | The commit of the merge. |
| `release_tag@1` | `tag_release@1`, an effect that the example tenant registers | The tag. |

The table lists the rules of a fact kind.

| Rule | Detail |
|---|---|
| Defined by its effect | The definition of an effect names the one kind it delivers. The two effects that ship with Daggry bring `pull_request@1` and `merge_commit@1`. An effect your tenant registers brings its own. See [Effects](/reference/platform#effects). |
| Written only by Daggry | Daggry writes it from the result of the effect. No agent, no command and no person can produce a fact kind, and it cannot be a run input. |
| In a workflow | In `outputs`, in `consumes`, and in the `produces` of its effect step. |
| In the trail | An [`observation`](#daggry-observation-1) with the event `effect-delivered`. Its `kind` field holds the name of the fact kind, and its `version` field counts from 1. |
| Versions | An effect that is applied again because its step is stale seals the next version. A retry after a crash seals none. See [Stale steps](/reference/workflow-rules#stale-steps). |
| Order | A step that consumes a fact kind runs after the effect step that delivers it. In `issue_to_pr`, `merge` consumes `pull_request@1`, so it runs after `open`. |
| Never judged | No entry of `approvals` judges a fact kind. The entries on an effect step judge the kind the effect delivers from, which is the change for the effects on this site. A validator can list a fact kind in `reads`, and then gets the body of the observation. |

## evidence/spec@1

What the work must achieve, before anyone decides how. A specialist writes it from the objective, and a person approves it where the step lists an approver. A person can also hand one in as a run input. Each version is a new record with a new digest.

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

::: details Schema: evidence/spec@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "evidence/spec@1",
  "title": "evidence/spec@1: what the work must achieve, as acceptance criteria",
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
      "x-fact-class": "claimed"
    },
    "criteria": {
      "x-fact-class": "claimed",
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": [
          "id",
          "text"
        ],
        "additionalProperties": false,
        "properties": {
          "id": {
            "type": "string",
            "minLength": 1
          },
          "text": {
            "type": "string",
            "minLength": 1
          }
        }
      }
    }
  }
}
```
:::

## evidence/plan@1

How the work is built and proved: the criteria a specialist plans from the spec. Where the step lists an approver, a yes seals an approval bound to the plan's digest.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `criteria` | array of objects | yes | claimed | At least 1 item. |
| `criteria[].id` | string | yes | - | Non-empty. |
| `criteria[].text` | string | yes | - | Non-empty. |

Constraint beyond the schema: criterion ids are unique within a plan and compared exactly (`c1` and `C1` differ). A duplicate is refused at `/criteria/<i>/id` with ``duplicate criterion id `<id>` ``.

`criteria` is `claimed`, so no pass rests on the text of a criterion. `coverage@1` and `fails_on_baseline@1` read the ids of the criteria as data, and decide from the findings of a validator. See [Shipped judges](/reference/judges#shipped-judges).

Example:

```json
{"criteria": [{"id": "AC-1", "text": "An empty name is rejected"}, {"id": "AC-2", "text": "A name over 64 characters is rejected"}]}
```

::: details Schema: evidence/plan@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "evidence/plan@1",
  "title": "evidence/plan@1: the acceptance criteria an agent plans",
  "type": "object",
  "required": [
    "criteria"
  ],
  "additionalProperties": false,
  "properties": {
    "criteria": {
      "x-fact-class": "claimed",
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": [
          "id",
          "text"
        ],
        "additionalProperties": false,
        "properties": {
          "id": {
            "type": "string",
            "minLength": 1
          },
          "text": {
            "type": "string",
            "minLength": 1
          }
        }
      }
    }
  }
}
```
:::

## evidence/measurement@1

The result of one validator on one version. A measurement names the validator that ran and its output format, and holds the exit code, an outcome, the findings and the metrics.

Each validator in a step's `approvals` seals one measurement of the version the step produced. The name `project` counts as each validator that `verification` of the project config names. See [Validators](/reference/validators#how-daggry-reads-the-output).

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `label` | string | yes | derived | Non-empty. Policy: `base`, `head` or `red`. |
| `revision` | string | yes | claimed | Non-empty. The version of the workspace that was measured. In a git workspace it is a commit, as 40 lowercase hex digits. |
| `criterion` | string | no | derived | Non-empty when present. Policy: required for `red`, refused for `base` and `head`. |
| `exit_code` | integer | yes | derived | Any integer. |
| `validator` | string | no | derived | The validator that ran: a bare name (a lowercase letter, then lowercase letters, digits and `_`), or a published name such as `licence_terms@1`. Never `project`: a measurement names the validator that ran. |
| `output` | string | no | derived | Non-empty. The output format of the validator: `exit-code`, `document` or the plain name of a tool format, such as `junit`. |
| `outcome` | string | no | derived | `pass`, `fail` or `error`. See [Outcome](#outcome). |
| `findings` | array of objects | no | derived | Can be empty. |
| `findings[].id` | string | yes | - | Non-empty. |
| `findings[].outcome` | string | yes | - | `pass`, `fail`, `error` or `skip`. |
| `findings[].locator` | string | no | - | Non-empty when present. Where the finding is, as the result document gives it. |
| `findings[].path` | string | no | - | Non-empty when present. The path part of the locator, when the locator names a file of the workspace. |
| `findings[].message` | string | yes | - | Any string, can be empty. |
| `metrics` | map | no | derived | From a name to a number. A name starts with a lowercase letter and holds lowercase letters, digits and `_`. |

The control plane fills `validator`, `output`, `outcome`, `findings` and `metrics` on every measurement it seals. The findings and the metrics come from the [result document](/reference/project-config#result-document) of the validator, unchanged.

The table lists the policy rules that Daggry applies after the schema.

| Rule | Refusal |
|---|---|
| `label` is `base`, `head` or `red`. | `` `x` is not one of `base`, `head`, `red` `` at `/label`. |
| `revision` has the form of a version of the workspace. | A refusal at `/revision`. |
| `red` requires `criterion`. | ``a `red` measurement requires `criterion` `` at the root. |
| `base` and `head` refuse `criterion`. | `` `criterion` is refused of a `base` or `head` measurement `` at `/criterion`. |

The table lists the labels.

| Label | What was measured |
|---|---|
| `base` | The baseline: the version of the workspace the run starts from. `no_regression@1` makes Daggry take it, once in a run. |
| `head` | The version the step produced, by a validator in its `approvals`. |
| `red` | The baseline with the newly frozen paths of a change overlaid, by the canonical validator. It carries the criterion id it proves. Daggry takes it for a step with `freeze`. See [Baseline proof](/reference/conformance#baseline-proof). |

`revision` is `claimed`, so no pass rests on it. The control plane separately checks that a `head` measurement's `revision` equals the last sealed version.

### Outcome

`outcome` says in one word what the validator reported.

| Outcome | When |
|---|---|
| `pass` | The exit code is 0, the result is readable in its output format, a result document says `pass` and every validator threshold on the validator holds. |
| `fail` | The exit code is not 0, a result document says `fail`, or a validator threshold on the validator is missed. |
| `error` | Daggry can read no result: the validator ran past its `timeout`, its result document is missing or invalid, or the document says `error`. An `error` counts as a failed validator. |

### Threshold findings

Each validator threshold in `verification.thresholds` adds one finding to the measurement of the validator it reads, whatever the output format. A change threshold, an entry of `thresholds`, adds none: it seals an [observation](#daggry-observation-1).

| Field | Value |
|---|---|
| `id` | `threshold:<read>`, with the threshold's `read` value. |
| `outcome` | `pass` when the limit holds, `fail` when it is missed, `error` when the number cannot be read. |
| `message` | The value read and the limit. |

A threshold finding with the outcome `fail` or `error` makes the measurement's `outcome` `fail`.

### Examples

The first measurement is of a canonical validator with `output: document`, in a project of documents. One finding failed, and a validator threshold on a metric holds:

```json
{
  "label": "head",
  "revision": "v-0042",
  "exit_code": 1,
  "validator": "page_rules",
  "output": "document",
  "outcome": "fail",
  "findings": [
    {"id": "ac_1_summary_present", "outcome": "pass", "locator": "handbook/leave.md", "path": "handbook/leave.md", "message": ""},
    {"id": "ac_2_sentence_length", "outcome": "fail", "locator": "handbook/pay.md:14", "path": "handbook/pay.md", "message": "The sentence has 41 words. The limit is 30."},
    {"id": "threshold:metrics.reading_grade", "outcome": "pass", "message": "metrics.reading_grade is 8, max is 9"}
  ],
  "metrics": {"pages": 12, "reading_grade": 8}
}
```

The second is of a software project's tests, read through the `libtest` format. One test is skipped, so a validator threshold on the count of skipped findings is missed:

```json
{
  "label": "head",
  "revision": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e",
  "exit_code": 0,
  "validator": "test",
  "output": "libtest",
  "outcome": "fail",
  "findings": [
    {"id": "cart::tests::ac_1_rejects_empty", "outcome": "pass", "message": ""},
    {"id": "cart::tests::ac_2_rejects_long_name", "outcome": "skip", "message": ""},
    {"id": "threshold:findings.skip", "outcome": "fail", "message": "findings.skip is 1, max is 0"}
  ]
}
```

The third is of a validator that a catalog publishes:

```json
{
  "label": "head",
  "revision": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e",
  "exit_code": 0,
  "validator": "licence_terms@1",
  "output": "document",
  "outcome": "pass",
  "findings": []
}
```

`v-0042` stands for a version id. In a git workspace a version id is a commit, as in the second and the third example.

::: details Schema: evidence/measurement@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "evidence/measurement@1",
  "title": "evidence/measurement@1: what a validator reported on one version of the workspace",
  "type": "object",
  "required": [
    "label",
    "revision",
    "exit_code"
  ],
  "additionalProperties": false,
  "properties": {
    "label": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "revision": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed"
    },
    "criterion": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "exit_code": {
      "type": "integer",
      "x-fact-class": "derived"
    },
    "validator": {
      "type": "string",
      "pattern": "^(?!project$)(?!(evidence|daggry)/)(([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*|[a-z][a-z0-9_]*)$",
      "x-fact-class": "derived",
      "description": "The validator that measured: a bare name (a lowercase letter, then lowercase letters, digits and _) or a published name such as licence_terms@1. A catalog prefix goes with a published name only. Never project: a measurement names the validator that ran."
    },
    "output": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "outcome": {
      "enum": [
        "pass",
        "fail",
        "error"
      ],
      "x-fact-class": "derived"
    },
    "findings": {
      "x-fact-class": "derived",
      "type": "array",
      "items": {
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
            "minLength": 1
          },
          "outcome": {
            "enum": [
              "pass",
              "fail",
              "error",
              "skip"
            ]
          },
          "locator": {
            "type": "string",
            "minLength": 1
          },
          "path": {
            "type": "string",
            "minLength": 1
          },
          "message": {
            "type": "string"
          }
        }
      }
    },
    "metrics": {
      "type": "object",
      "propertyNames": {
        "pattern": "^[a-z][a-z0-9_]*$"
      },
      "additionalProperties": {
        "type": "number"
      },
      "x-fact-class": "derived"
    }
  }
}
```
:::

## evidence/verdict@1

What a judge decided from the evidence trail: an outcome, findings and facts. Daggry seals one verdict for each judge in a step's `approvals`, and one verdict of the default judge for each group of validators that are listed next to each other. A step passes on the outcomes of its verdicts. For who judges and how, see [Judges](/reference/judges).

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `judge` | string | yes | - | The judge that returned the verdict: `default`, `coverage@1`, `no_regression@1`, `fails_on_baseline@1` or a judge you declare, by its bare name or its published name. |
| `version` | string | yes | - | Non-empty. The version of the judge. See [Versioning](/reference/conformance#versioning). |
| `outcome` | string | yes | derived | `pass`, `fail` or `error`. `error` when an input is missing or malformed. See [Verdict rules](/reference/conformance#facts-and-verdict-rules). |
| `findings` | array of objects | yes | - | The same fields as the findings of a measurement: `id`, `outcome`, `message`, and optionally `locator` and `path`. Can be empty. |
| `facts` | array of objects | yes | derived or judged | Each fact has a `name`, a `class` and a `value`. |
| `facts[].name` | string | yes | - | Non-empty. A stricter grammar applies. See [Verdict rules](/reference/conformance#facts-and-verdict-rules). |
| `facts[].class` | string | yes | - | `derived`, or `judged` for the facts of a [rubric judge](/reference/judges#rubric-judge). |
| `facts[].value` | boolean, integer or string | yes | - | A float is refused. |

A verdict is bound to one version: the first of its `parents` is the version it judges. The measurements it decided from follow. A verdict counts only for the digest of that version, so a new version of the kind has no verdict until the judges have run on it. See [What passed means](/reference/evidence-trail#what-passed-means).

The facts say why the verdict came out as it did, for a person who reads the trail and for a later judge. No key of a workflow reads a fact. For every fact and the judge that emits it, see [Facts a judge emits](/reference/judges#facts-a-judge-emits).

Example: the verdict of `coverage@1` over a plan with `AC-1` and `AC-2`, and a head measurement where only a finding for `AC-1` passed.

```json
{
  "judge": "coverage@1",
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

::: details Schema: evidence/verdict@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "evidence/verdict@1",
  "title": "evidence/verdict@1: what a judge decided from the evidence trail",
  "type": "object",
  "required": [
    "judge",
    "version",
    "outcome",
    "findings",
    "facts"
  ],
  "additionalProperties": false,
  "properties": {
    "judge": {
      "type": "string",
      "pattern": "^(?!(evidence|daggry)/)(([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*|[a-z][a-z0-9_]*)$",
      "description": "The judge that returned this verdict: default, coverage@1, no_regression@1, fails_on_baseline@1 or a judge you declare, by its bare name or its published name."
    },
    "version": {
      "type": "string",
      "minLength": 1,
      "description": "The version of the judge."
    },
    "outcome": {
      "enum": [
        "pass",
        "fail",
        "error"
      ],
      "x-fact-class": "derived"
    },
    "findings": {
      "type": "array",
      "items": {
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
            "minLength": 1
          },
          "outcome": {
            "enum": [
              "pass",
              "fail",
              "error",
              "skip"
            ]
          },
          "locator": {
            "type": "string",
            "minLength": 1
          },
          "path": {
            "type": "string",
            "minLength": 1
          },
          "message": {
            "type": "string"
          }
        }
      }
    },
    "facts": {
      "x-fact-class": "derived",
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
            "minLength": 1
          },
          "class": {
            "enum": [
              "derived",
              "judged"
            ],
            "description": "derived: computed by code. judged: a rubric judge's answer under a rubric a person approved."
          },
          "value": {
            "type": [
              "boolean",
              "integer",
              "string"
            ]
          }
        }
      }
    }
  }
}
```
:::

## evidence/approval@1

A person's yes, bound to the digest of one artifact. An approval stays in the trail and stays bound to that digest. When a later version of the kind is sealed, the approval is superseded: it still shows what was approved, and the new version is not approved until a member of the group says yes to it. See [Superseded approvals](/reference/evidence-trail#superseded-approvals).

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `subject` | string | yes | derived | Non-empty. The run id. |
| `path` | string or null | yes | derived | The frozen path that an unfreeze grant opens. Explicit `null` for any other approval. |
| `digest` | string | yes | derived | Non-empty. The digest the yes is bound to. |
| `source_ref` | string or null | yes | derived | Policy: `null`, or a non-empty string of ASCII decimal digits. |
| `cited_phrase` | string or null | yes | derived | Explicit `null` when none. |
| `intent_read` | string or null | yes | derived | Explicit `null` when none. |
| `author` | string | yes | derived | Non-empty. The person who said yes, by their identity on the channel the yes came through: `github:4411` from the thread, `cli:anna` from the command line. The run lock maps the identity to the person. |
| `approver` | string or null | yes | derived | The approver that was asked, as the workflow names it, such as `maintainer` or `human@3`. `null` for an unfreeze grant. |
| `group` | string or null | yes | derived | The group the approver names, as the run lock pinned it. `null` when `approver` is `null`. |
| `channel` | string | yes | derived | Non-empty. The channel the yes came through, such as `github-issue` or `cli`. |
| `step` | string or null | yes | derived | The step that a grant to a stuck step gives one more allowance. `null` for any other approval. |

All eleven fields are required. Write an absent value as `null`; do not omit the field. `channel` is never `null`. A `source_ref` that is neither `null` nor decimal digits is refused at `/source_ref` with `` `source_ref` is null or the decimal id of a comment ``.

An approval records one of four acts. The table lists how each fills the body.

| The person | `digest` | `approver`, `group` | `step` | `path` | Parent |
|---|---|---|---|---|---|
| Says yes to a version | The digest of the version the approver was asked about. | The approver that was asked and its group. | `null` | `null` | That version. |
| Grants a stuck step one more allowance | The digest of the version the step last failed on. | The approver that was asked and its group. | The name of the step. | `null` | That version. |
| Opens a frozen path, with a reply that names the path or with `daggry approve <run-id> --unfreeze <path>` | The frozen file digest that the latest `change` records for the path. | `null`, `null` | `null` | The path. | That `change`. |
| Says yes to a workflow that a model wrote | The `workflow_digest` of the run lock. | The approver that was asked and its group. | `null` | `null` | The run lock. |

For the last act, see [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes).

An approval from the thread carries the id of the comment, the reaction or the review in `source_ref`. When the person wrote words, it also carries the phrase that was read as the yes and how it was read. On the command line, `source_ref`, `cited_phrase` and `intent_read` are `null`, `channel` is `cli` and `author` is the identity of the caller. How the command line identifies its caller is an [open point](/roadmap#open-points).

Daggry seals an approval only when its author is a member of the group the approval names, as the [run lock](#daggry-run-lock-1) pinned it. For an approval that names no group, such as an unfreeze grant, the author must be a member of a group the run pinned. `daggry verify` checks the same. Daggry refuses an `--unfreeze` of a path that the change does not freeze (`` `<path>` is not a frozen path ``), and a `daggry approve` when the run's `waiting_for` is not `approval`, `stuck` or `workflow`. See [daggry approve](/reference/cli#daggry-approve).

Examples: a yes to a plan in words on the issue, a grant to the stuck step `pm`, and an unfreeze grant from the command line.

```json
{
  "subject": "run-0123456789abcdef",
  "path": null,
  "digest": "ab",
  "source_ref": "2291",
  "cited_phrase": "Looks good, go ahead.",
  "intent_read": "approval of the plan",
  "author": "github:4411",
  "approver": "product_owner",
  "group": "product_owners",
  "channel": "github-issue",
  "step": null
}
```

```json
{
  "subject": "run-0123456789abcdef",
  "path": null,
  "digest": "cd",
  "source_ref": "2304",
  "cited_phrase": "Give it another go.",
  "intent_read": "grant of one more allowance",
  "author": "github:4411",
  "approver": "product_owner",
  "group": "product_owners",
  "channel": "github-issue",
  "step": "pm"
}
```

```json
{
  "subject": "run-0123456789abcdef",
  "path": "tests/orders/export.test.ts",
  "digest": "5ba93c9db0cff93f52b521d7420e43f6eda2784f",
  "source_ref": null,
  "cited_phrase": null,
  "intent_read": null,
  "author": "cli:anna",
  "approver": null,
  "group": null,
  "channel": "cli",
  "step": null
}
```

::: details Schema: evidence/approval@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "evidence/approval@1",
  "title": "evidence/approval@1: a human grant bound to one digest",
  "type": "object",
  "required": [
    "subject",
    "path",
    "digest",
    "source_ref",
    "cited_phrase",
    "intent_read",
    "author",
    "approver",
    "group",
    "channel",
    "step"
  ],
  "additionalProperties": false,
  "properties": {
    "subject": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "path": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived"
    },
    "digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "source_ref": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived"
    },
    "cited_phrase": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived"
    },
    "intent_read": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived"
    },
    "author": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The identity of the person who said yes, on the channel the yes came through, such as github:4411."
    },
    "approver": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "The approver that was asked, as the workflow names it, such as maintainer or human@3. null for an unfreeze grant."
    },
    "group": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "The group the approver names, as the run lock pinned it. null when approver is null."
    },
    "channel": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The channel the yes came through, such as github-issue or cli."
    },
    "step": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived",
      "description": "The step a stuck grant gives one more allowance. null for any other approval."
    }
  }
}
```
:::

## evidence/input@1

Something said in the thread of a run: a comment on the issue, a review comment on the pull request, a post by an agent, or the reason a merge failed. Daggry seals it when it arrives, at any time in the run, and the specialist that works next reads it. An input never approves anything. For who is heard, see [Who Daggry listens to](/reference/conversation#who-daggry-listens-to).

An agent causes an input when it posts in the thread, tier `specialist`. The one exception is a question that makes the run wait, which seals nothing. A review that later steps use is not an input: the reviewing step produces it as an [extension kind](#extension-kinds), such as `review`.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `subject` | string | yes | derived | Non-empty. The id of the version the input answers. For a reply from the group that is asked: the version in question. For any other input: the latest sealed spec, plan or change when it arrived, or `work-item` before the first. |
| `digest` | string | yes | derived | Non-empty. The digest of that artifact. |
| `source_ref` | string or null | yes | derived | The id of the comment, as decimal digits. `null` for an input from code. |
| `author` | string | yes | derived | Non-empty. Who said it. |
| `tier` | string | yes | derived | Who said it: `approver`, `writer`, `specialist` or `code`. See [Who can write an input](/reference/evidence-trail#who-can-write-an-input). |
| `locator` | string | no | derived | For a review comment: the file and line, as `<path>:<line>`. |
| `review_state` | string | no | derived | For a pull request review: `approve`, `request-changes` or `comment`. |
| `channel` | string | no | derived | Non-empty when present. The channel the reply came through, such as `github-issue` or `cli`. |
| `text` | string | yes | claimed | What was said, as written. No pass rests on it. |

Examples: a reply on the issue from a product owner, and a review comment from a person who is in no group of the run.

```json
{"subject": "spec-1", "digest": "ab", "source_ref": "2284", "author": "github:4411", "tier": "approver", "channel": "github-issue", "text": "Add status filtering, leave out PII."}
```

```json
{"subject": "change-4", "digest": "cd", "source_ref": "881", "author": "github:7302", "tier": "writer", "locator": "src/orders/export.ts:42", "review_state": "comment", "channel": "github-issue", "text": "Dates should be ISO 8601."}
```

::: details Schema: evidence/input@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "evidence/input@1",
  "title": "evidence/input@1: something said in the thread of a run, bound to one digest",
  "type": "object",
  "required": [
    "subject",
    "digest",
    "source_ref",
    "author",
    "tier",
    "text"
  ],
  "additionalProperties": false,
  "properties": {
    "subject": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "source_ref": {
      "type": [
        "string",
        "null"
      ],
      "x-fact-class": "derived"
    },
    "author": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "text": {
      "type": "string",
      "x-fact-class": "claimed"
    },
    "tier": {
      "enum": [
        "approver",
        "writer",
        "specialist",
        "code"
      ],
      "x-fact-class": "derived"
    },
    "locator": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "review_state": {
      "enum": [
        "approve",
        "request-changes",
        "comment"
      ],
      "x-fact-class": "derived"
    },
    "channel": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The channel the reply came through, such as github-issue or cli."
    }
  }
}
```
:::

## daggry/change@1

A change is a set of differences made to the workspace. The record holds the version of the workspace the change ends at, the paths it changed and the run's frozen set at that seal.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `revision` | string | yes | claimed | Non-empty. The version of the workspace. In a git workspace it is a commit. |
| `paths` | array of strings | yes | claimed | Each non-empty. The paths the step changed against the last sealed version. |
| `frozen` | array of objects | yes | derived | Can be empty. |
| `frozen[].path` | string | yes | - | Non-empty. |
| `frozen[].digest` | string | yes | - | Non-empty. The digest of the file's content, as the workspace store names it. |

The frozen set holds each file that the step wrote inside the areas in its `freeze`, with its file digest. The set carries forward: each new `change` holds the previous frozen set plus new frozen paths. An unfrozen path is re-entered at its new digest, or dropped if the file is gone. The set is frozen for every later step of the run. See [Frozen paths](/reference/protected-paths#frozen-paths).

The control plane seals a `change` after it accepts the work of an agent step or a command step that produces `change@1`. No other step can write the workspace, so no other step seals one.

Example: the change of a step with `freeze: ["tests"]` that wrote one test.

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
      "x-fact-class": "claimed"
    },
    "paths": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "x-fact-class": "claimed"
    },
    "frozen": {
      "x-fact-class": "derived",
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
            "minLength": 1
          },
          "digest": {
            "type": "string",
            "minLength": 1
          }
        }
      }
    }
  }
}
```
:::

## daggry/observation@1

Something that happened in a run, kept in the trail for the record. No judge of Daggry's own decides from it. One schema admits eight records, selected by `event`.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `event` | string | yes | derived | `protected-restored`, `step-failed`, `effect-delivered`, `threshold-held`, `threshold-missed`, `attempts-exhausted`, `step-stale` or `wait-expired`. |
| `reason` | string | by event | derived | Non-empty. Required for `protected-restored`, `step-failed`, `attempts-exhausted`, `step-stale` and `wait-expired`. Refused for the others. For `attempts-exhausted`: `stuck` or `failed`. |
| `path` | string | by event | derived | Non-empty. Required for `protected-restored`. Refused for the others. |
| `step` | string | by event | derived | Non-empty. The name of the step. Required for every event except `protected-restored`, which refuses it. |
| `attempt` | integer | by event | derived | 1 or more. Which try of the job failed. Required for `step-failed`. Refused for the others. |
| `effect` | string | by event | derived | The effect, as the workflow names it, such as `open_pull_request@1`. Required for `effect-delivered`. Refused for the others. |
| `ref` | string | by event | derived | Non-empty. What names the delivered result, such as the URL of a pull request. Required for `effect-delivered`. Refused for the others. |
| `kind` | string | by event | derived | The fact kind the effect delivered, such as `pull_request@1`. Required for `effect-delivered`. Refused for the others. |
| `version` | integer | by event | derived | 1 or more. The version of the fact kind. Required for `effect-delivered`. Refused for the others. |
| `threshold` | string | by event | derived | The name of the threshold: a bare name or a published name. Required for `threshold-held` and `threshold-missed`. Refused for the others. |
| `facts` | array of objects | by event | derived | Each a `name` and a `value`: the facts the threshold read, with the values it read. Required for `threshold-held` and `threshold-missed`. Refused for the others. |

The table lists the eight records.

| Record | Fields | Sealed when |
|---|---|---|
| `protected-restored` | `event`, `path`, `reason` | A step wrote a path it cannot write, and the runner put the path back and reported it. |
| `step-failed` | `event`, `step`, `attempt`, `reason` | A step fails the run. `reason` names the cause, such as `the command exited with 2` or `the lease lapsed on the last allowed retry`. A try of an agent step that runs out of time is an attempt, and it fails the run only when the step has used its attempts. `attempt` counts the tries of the job by a runner, not the attempts of the step. |
| `effect-delivered` | `event`, `step`, `effect`, `ref`, `kind`, `version` | An effect step delivers its result. The record is the version of the [fact kind](#fact-kinds). Its parents are the versions the step consumed, so the trail shows which sealed change went out. An effect that is applied again because its step is stale seals the next version. |
| `threshold-held` | `event`, `step`, `threshold`, `facts` | A threshold in the step's `approvals` held. The trail shows why the change passed with no person. See [Thresholds](/reference/approvals#thresholds). |
| `threshold-missed` | `event`, `step`, `threshold`, `facts` | A threshold did not hold. Where it has an `else`, that approver is asked next. Where it has none, the work goes back. |
| `attempts-exhausted` | `event`, `step`, `reason` | A step has used its attempts. `reason` is `stuck` when the step's `approvals` name a person and the run waits for a grant, and `failed` when they name none and the run ends. See [Bounds](/reference/workflow-rules#bounds). |
| `step-stale` | `event`, `step`, `reason` | A step will run again, because rework replaced a version it had used. Its parent is the version that caused it. See [Stale steps](/reference/workflow-rules#stale-steps). |
| `wait-expired` | `event`, `step`, `reason` | Nobody answered before the wait ran out, and the run ends `stopped`. |

For the facts a threshold reads, see [The facts of a change](/reference/evidence-trail#the-facts-of-a-change).

Examples, one for each event:

```json
{"event": "protected-restored", "path": ".daggry/project.yaml", "reason": "protected"}
```

```json
{"event": "step-failed", "step": "run_export", "attempt": 1, "reason": "the command exited with 2"}
```

```json
{"event": "effect-delivered", "step": "open", "effect": "open_pull_request@1", "ref": "https://github.com/example/shop-web/pull/42", "kind": "pull_request@1", "version": 1}
```

```json
{"event": "threshold-held", "step": "write", "threshold": "small_docs", "facts": [{"name": "change.within.docs", "value": true}, {"name": "change.lines", "value": 38}, {"name": "change.restored", "value": 0}]}
```

```json
{"event": "threshold-missed", "step": "merge", "threshold": "no_migrations", "facts": [{"name": "change.outside.migrations", "value": false}]}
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
        "threshold-held",
        "threshold-missed",
        "attempts-exhausted",
        "step-stale",
        "wait-expired"
      ],
      "x-fact-class": "derived"
    },
    "path": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "reason": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "step": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "attempt": {
      "type": "integer",
      "minimum": 1,
      "x-fact-class": "derived"
    },
    "effect": {
      "type": "string",
      "pattern": "^(?!(evidence|daggry)/)([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*$",
      "description": "The effect, as the workflow names it, such as open_pull_request@1.",
      "x-fact-class": "derived"
    },
    "ref": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "kind": {
      "type": "string",
      "pattern": "^(?!(evidence|daggry)/)([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*$",
      "description": "The fact kind the effect delivered, such as pull_request@1.",
      "x-fact-class": "derived"
    },
    "version": {
      "type": "integer",
      "minimum": 1,
      "description": "The version of the fact kind. An effect applied again after rework seals the next one.",
      "x-fact-class": "derived"
    },
    "threshold": {
      "type": "string",
      "pattern": "^(?!(evidence|daggry)/)(([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*|[a-z][a-z0-9_]*)$",
      "description": "The name of the threshold: a bare name or a published name.",
      "x-fact-class": "derived"
    },
    "facts": {
      "x-fact-class": "derived",
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "name",
          "value"
        ],
        "additionalProperties": false,
        "properties": {
          "name": {
            "type": "string",
            "minLength": 1
          },
          "value": {
            "type": [
              "boolean",
              "integer",
              "string"
            ]
          }
        }
      }
    }
  },
  "allOf": [
    {
      "if": {
        "properties": {
          "event": {
            "const": "protected-restored"
          }
        },
        "required": [
          "event"
        ]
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
          "version": false,
          "threshold": false,
          "facts": false
        }
      }
    },
    {
      "if": {
        "properties": {
          "event": {
            "const": "step-failed"
          }
        },
        "required": [
          "event"
        ]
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
          "version": false,
          "threshold": false,
          "facts": false
        }
      }
    },
    {
      "if": {
        "properties": {
          "event": {
            "const": "effect-delivered"
          }
        },
        "required": [
          "event"
        ]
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
          "attempt": false,
          "threshold": false,
          "facts": false
        }
      }
    },
    {
      "if": {
        "properties": {
          "event": {
            "const": "threshold-held"
          }
        },
        "required": [
          "event"
        ]
      },
      "then": {
        "required": [
          "step",
          "threshold",
          "facts"
        ],
        "properties": {
          "path": false,
          "reason": false,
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
        "properties": {
          "event": {
            "const": "threshold-missed"
          }
        },
        "required": [
          "event"
        ]
      },
      "then": {
        "required": [
          "step",
          "threshold",
          "facts"
        ],
        "properties": {
          "path": false,
          "reason": false,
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
        "properties": {
          "event": {
            "const": "attempts-exhausted"
          }
        },
        "required": [
          "event"
        ]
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
          "version": false,
          "threshold": false,
          "facts": false
        }
      }
    },
    {
      "if": {
        "properties": {
          "event": {
            "const": "step-stale"
          }
        },
        "required": [
          "event"
        ]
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
          "version": false,
          "threshold": false,
          "facts": false
        }
      }
    },
    {
      "if": {
        "properties": {
          "event": {
            "const": "wait-expired"
          }
        },
        "required": [
          "event"
        ]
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
          "version": false,
          "threshold": false,
          "facts": false
        }
      }
    }
  ]
}
```
:::

## daggry/run-lock@1

What a run pins at start: the workflow and the order of its steps, every name it resolved, the validators, the judges and the specialists, the expanded checks, the groups with their members, the boundary rules and the image. It is the first record of a run, so the trail shows which rules and which instructions the run worked under, and who could approve.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `validators` | array of objects | yes | derived | The validators the run uses. |
| `validators[].validator` | string | yes | - | Non-empty. The validator's reference. See [Versioning](/reference/conformance#versioning). |
| `validators[].version` | string | yes | - | Non-empty. |
| `judges` | array of objects | yes | derived | The judges the run uses, the default judge included. |
| `judges[].judge` | string | yes | - | Non-empty. The judge, as a workflow names it: `default`, `coverage@1`, or a judge you declare, such as `plan_size`. |
| `judges[].version` | string | yes | - | Non-empty. |
| `specialists` | array of objects | yes | derived | Each a `specialist` (its name) and a `digest` (the digest of its whole folder). |
| `specialists[].specialist` | string | yes | - | Non-empty. The specialist's name. |
| `specialists[].digest` | string | yes | - | Non-empty. The digest of the specialist's whole folder: `AGENT.md`, with its engine and its settings, and every skill. Every record an agent step seals carries the same value in `daggry/specialist_digest`. |
| `groups` | array of objects | yes | derived | The groups the run can ask, with their members when the run started. Only a member can say yes in this run, and a later change to a group applies to new runs only. |
| `groups[].group` | string | yes | - | Non-empty. The name of the group in the tenant config. |
| `groups[].members` | array of objects | yes | - | Each a `person` (the person's name in the tenant config) and `identities` (a map from the first segment of a channel's name, such as `github`, to the person's identity there, a string or an integer). |
| `checks` | array of objects | yes | derived | Each check a step names, expanded: a `check` (its name) and `members` (at least one name, in order). |
| `references` | array of objects | yes | derived | Every name the workflow uses, resolved. |
| `references[].reference` | string | yes | - | Non-empty. The name, as the workflow writes it. |
| `references[].source` | string | yes | - | Non-empty. Where the name is defined: `platform`, `project` or the name of a catalog. |
| `references[].digest` | string | yes | - | Non-empty. The digest of the definition. |
| `order` | array of strings | yes | derived | At least one step name, none twice. The derived order of the steps. |
| `workflow_author` | object | no | derived | Present only when a model wrote the workflow: `model` and `engine`, both non-empty strings. |
| `boundary_rules` | array of strings | yes | derived | Each non-empty. The write limits of the run. |
| `image_digest` | string | yes | derived | Non-empty. The digest of the job image. |
| `workflow_digest` | string | yes | derived | Non-empty. SHA-256 hex of the exact bytes of the workflow file. |

`boundary_rules` holds one string for each rule, in three groups. The table lists them.

| String | One for each | Meaning |
|---|---|---|
| `always <glob>` | Protected glob | No step can write a path that matches. |
| `writes <step>: <area>` | Area that a step that produces `change@1` can write, in the derived order of the steps | The `writes` of the step's specialist or command. A step with no such string can write nothing. |
| `areas: <area>` | Area the tenant allows for the workspace | The tenant's areas for the workspace. |

The control plane reads the rules back when it rechecks a step. See [What a step can write](/reference/protected-paths#what-a-step-can-write).

The workflow text is also held as a blob under `workflow_digest`, so `daggry verify` covers it by re-hashing. `daggry check` prints the same order, checks and references before a run starts. See [The resolved view](/reference/workflow-rules#the-resolved-view).

Example: the run lock of a run of `issue_to_pr`, the workflow in [A worked example](/reference/workflow-schema#a-worked-example). Two lists are shortened here. A real lock lists every protected glob first in `boundary_rules`, and every name the workflow uses in `references`.

```json
{
  "validators": [
    {"validator": "test", "version": "2f6c1e0b9a7d4c3e8f5a1b2c3d4e5f6a7b8c9d0e"},
    {"validator": "licence_terms@1", "version": "c7"}
  ],
  "judges": [
    {"judge": "default", "version": "0.1.0"},
    {"judge": "fails_on_baseline@1", "version": "0.1.0"},
    {"judge": "no_regression@1", "version": "0.1.0"},
    {"judge": "coverage@1", "version": "0.1.0"}
  ],
  "specialists": [
    {"specialist": "product_manager", "digest": "a1"},
    {"specialist": "software_architect", "digest": "a2"},
    {"specialist": "test_engineer", "digest": "a3"},
    {"specialist": "developer", "digest": "a4"},
    {"specialist": "code_reviewer", "digest": "a5"}
  ],
  "groups": [
    {"group": "product_owners", "members": [{"person": "anna", "identities": {"github": 4411, "cli": "anna"}}]},
    {"group": "maintainers", "members": [{"person": "anna", "identities": {"github": 4411, "cli": "anna"}}, {"person": "ben", "identities": {"github": 5207}}]}
  ],
  "checks": [
    {"check": "devgate@3", "members": ["project", "licence_terms@1", "no_regression@1"]}
  ],
  "references": [
    {"reference": "agent@1", "source": "platform", "digest": "b1"},
    {"reference": "merge_pull_request@1", "source": "platform", "digest": "b2"},
    {"reference": "devgate@3", "source": "own", "digest": "c7"},
    {"reference": "developer", "source": "project", "digest": "a4"},
    {"reference": "maintainer", "source": "project", "digest": "d1"},
    {"reference": "review", "source": "project", "digest": "d2"}
  ],
  "order": ["pm", "architect", "test_writer", "dev", "open", "code_review", "merge"],
  "boundary_rules": [
    "always .daggry/**", "always **/AGENTS.md", "always .agents/**", "always **/SKILL.md",
    "always **/.mcp.json",
    "writes test_writer: tests", "writes dev: app", "writes dev: tests",
    "areas: app", "areas: tests", "areas: docs", "areas: exports", "areas: migrations"
  ],
  "image_digest": "sha256:0f3c9a1d5e7b2468ace02468ace13579bdf02468ace13579bdf0246813579bdf",
  "workflow_digest": "c8618c0481c6ebedaee10fc75c0cc758a62cab3ddc8d62971ae9680fa73b3b55"
}
```

In the example, `own` is the name the tenant config gives the organisation's catalog, and `c7` stands for the digest that the tenant config pins for it.

::: details Schema: daggry/run-lock@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/run-lock@1",
  "title": "daggry/run-lock@1: what a run pins",
  "type": "object",
  "required": [
    "validators",
    "judges",
    "specialists",
    "groups",
    "checks",
    "references",
    "order",
    "boundary_rules",
    "image_digest",
    "workflow_digest"
  ],
  "additionalProperties": false,
  "properties": {
    "validators": {
      "x-fact-class": "derived",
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
            "type": "string",
            "minLength": 1
          },
          "version": {
            "type": "string",
            "minLength": 1
          }
        }
      }
    },
    "judges": {
      "x-fact-class": "derived",
      "type": "array",
      "items": {
        "type": "object",
        "required": [
          "judge",
          "version"
        ],
        "additionalProperties": false,
        "properties": {
          "judge": {
            "type": "string",
            "minLength": 1,
            "description": "The judge, as a workflow names it: default, coverage@1, or a judge you declare such as plan_size."
          },
          "version": {
            "type": "string",
            "minLength": 1
          }
        }
      }
    },
    "specialists": {
      "x-fact-class": "derived",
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
            "type": "string",
            "minLength": 1
          },
          "digest": {
            "type": "string",
            "minLength": 1,
            "description": "The digest of the specialist's whole folder."
          }
        }
      }
    },
    "groups": {
      "x-fact-class": "derived",
      "type": "array",
      "description": "The groups the run can ask, with their members when the run started. Only a member can say yes in this run.",
      "items": {
        "type": "object",
        "required": [
          "group",
          "members"
        ],
        "additionalProperties": false,
        "properties": {
          "group": {
            "type": "string",
            "minLength": 1
          },
          "members": {
            "type": "array",
            "items": {
              "type": "object",
              "required": [
                "person",
                "identities"
              ],
              "additionalProperties": false,
              "properties": {
                "person": {
                  "type": "string",
                  "minLength": 1,
                  "description": "The person's name in the tenant config."
                },
                "identities": {
                  "type": "object",
                  "propertyNames": {
                    "pattern": "^[a-z][a-z0-9_]*$"
                  },
                  "additionalProperties": {
                    "type": [
                      "string",
                      "integer"
                    ]
                  },
                  "description": "The person's identity on each channel, as the tenant config holds it."
                }
              }
            }
          }
        }
      }
    },
    "checks": {
      "x-fact-class": "derived",
      "type": "array",
      "description": "Each check a step names, expanded to its members in order.",
      "items": {
        "type": "object",
        "required": [
          "check",
          "members"
        ],
        "additionalProperties": false,
        "properties": {
          "check": {
            "type": "string",
            "minLength": 1
          },
          "members": {
            "type": "array",
            "minItems": 1,
            "items": {
              "type": "string",
              "minLength": 1
            }
          }
        }
      }
    },
    "references": {
      "x-fact-class": "derived",
      "type": "array",
      "description": "Every name the workflow uses, resolved.",
      "items": {
        "type": "object",
        "required": [
          "reference",
          "source",
          "digest"
        ],
        "additionalProperties": false,
        "properties": {
          "reference": {
            "type": "string",
            "minLength": 1,
            "description": "The name, as the workflow writes it."
          },
          "source": {
            "type": "string",
            "minLength": 1,
            "description": "Where the name is defined: platform, project, or the name of a catalog."
          },
          "digest": {
            "type": "string",
            "minLength": 1
          }
        }
      }
    },
    "order": {
      "x-fact-class": "derived",
      "type": "array",
      "minItems": 1,
      "uniqueItems": true,
      "items": {
        "type": "string",
        "pattern": "^[a-z][a-z0-9_]*$"
      },
      "description": "The derived order of the steps, by step name."
    },
    "workflow_author": {
      "x-fact-class": "derived",
      "type": "object",
      "required": [
        "model",
        "engine"
      ],
      "additionalProperties": false,
      "description": "Present only when a model wrote the workflow: the model and its engine.",
      "properties": {
        "model": {
          "type": "string",
          "minLength": 1
        },
        "engine": {
          "type": "string",
          "minLength": 1
        }
      }
    },
    "boundary_rules": {
      "type": "array",
      "items": {
        "type": "string",
        "minLength": 1
      },
      "x-fact-class": "derived",
      "description": "The write limits of the run, one string for each rule: always <glob> for a protected path, writes <step>: <area> for what a step can write, areas: <area> for the tenant's areas for the workspace."
    },
    "image_digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    },
    "workflow_digest": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived"
    }
  }
}
```
:::

## daggry/work-item@1

The objective of a run: what was asked, and where the request came from. The control plane seals it when the run starts, so the trail shows what the run was asked to do before any agent worked. Every agent step is given the objective, and the record never changes: later replies from a person are sealed as [`input`](#evidence-input-1) records.

The table lists the fields that every work item has.

| Field | Type | Req | Class | Constraints |
|---|---|---|---|---|
| `objective` | string | yes | claimed | Non-empty. What the run is asked to do. For an issue, its title and body when the run starts. For a trigger with an `objective`, that text. For `daggry run --objective`, the text given. |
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

::: details Schema: daggry/work-item@1
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/work-item@1",
  "title": "daggry/work-item@1: the objective of a run, and the workspace and request it is for",
  "type": "object",
  "additionalProperties": false,
  "properties": {
    "objective": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed",
      "description": "What the run is asked to do, as text. For an issue, its title and body when the run starts."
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
      "type": "string",
      "minLength": 1,
      "x-fact-class": "derived",
      "description": "The name of the trigger that started the run."
    },
    "event": {
      "x-fact-class": "derived",
      "type": "object",
      "additionalProperties": {
        "type": [
          "string",
          "integer",
          "boolean"
        ]
      },
      "description": "Fields of the event that started the run, such as a label or a schedule time."
    },
    "workspace": {
      "type": "string",
      "minLength": 1,
      "x-fact-class": "claimed"
    },
    "request": {
      "x-fact-class": "claimed",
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
          "minLength": 1
        },
        "title": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
    },
    "repository": {
      "type": "string",
      "pattern": "^[^/\\s]+/[^/\\s]+$",
      "x-fact-class": "claimed"
    },
    "issue": {
      "x-fact-class": "claimed",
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
          "minLength": 1
        },
        "number": {
          "type": "integer",
          "minimum": 1
        },
        "title": {
          "type": "string"
        },
        "body": {
          "type": "string"
        }
      }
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
  ]
}
```
:::

## Fact classes by kind

Every field has one class or none, and a pass rests on `derived` fields and on approved `judged` fields. For what the classes mean, see [Fact classes](/reference/evidence-trail#fact-classes). The table gives the class of every top-level body field of every kind.

| Kind | Field | Class |
|---|---|---|
| `evidence/spec@1` | `summary`, `criteria` | claimed |
| `evidence/plan@1` | `criteria` | claimed |
| `evidence/measurement@1` | `label`, `criterion`, `exit_code`, `validator`, `output`, `outcome`, `findings`, `metrics` | derived |
| | `revision` | claimed |
| `evidence/verdict@1` | `outcome`, and every fact name | derived, or judged for a rubric judge's fact |
| | `judge`, `version`, `findings` | none |
| `evidence/approval@1` | `subject`, `path`, `digest`, `source_ref`, `cited_phrase`, `intent_read`, `author`, `approver`, `group`, `channel`, `step` | derived |
| `evidence/input@1` | `subject`, `digest`, `source_ref`, `author`, `tier`, `locator`, `review_state`, `channel` | derived |
| | `text` | claimed |
| `daggry/change@1` | `frozen` | derived |
| | `revision`, `paths` | claimed |
| `daggry/observation@1` | `event`, `path`, `reason`, `step`, `attempt`, `effect`, `ref`, `kind`, `version`, `threshold`, `facts` | derived |
| `daggry/run-lock@1` | `validators`, `judges`, `specialists`, `groups`, `checks`, `references`, `order`, `workflow_author`, `boundary_rules`, `image_digest`, `workflow_digest` | derived |
| `daggry/work-item@1` | `objective`, `workspace`, `request`, `repository`, `issue` | claimed |
| | `origin`, `trigger`, `event` | derived |
| A body of an extension kind | Every field | claimed |

No body holds whether a version is approved or has passed. Code computes that from the records, for one digest at a time. See [What passed means](/reference/evidence-trail#what-passed-means). The facts of a change that a threshold reads are computed the same way. See [The facts of a change](/reference/evidence-trail#the-facts-of-a-change).

The table gives the class of the top-level properties of a body. Every `meta` value is `derived`, because code stamps it. A field a schema does not list has no class.
