# Conformance and module contracts

*Reference*

This page lists what a tool of your own must do to read Daggry's files and its evidence trail the way Daggry does, and what a replacement for a module must keep. Read it if you build a verifier, a signer, a factory or a module. If you only use Daggry, you can skip it.

An implementation conforms when it accepts, refuses and produces what this page says, and passes the test vectors on the [Evidence envelope](/reference/envelope) page. Every level keeps one rule: no agent grades its own work. Code measures, a judge decides from the evidence trail, and a step passes only on sealed records. For the formats, see [Formats and versioning](/reference/open-formats).

## Conformance levels

There are three levels, and each includes the one before it. The table lists them.

| Level | Name | What the implementation does |
|---|---|---|
| 1 | Verifier | Reads an evidence trail and says whether it holds. |
| 2 | Signer | Produces a trail that any verifier accepts. |
| 3 | Factory | Runs work from the same workflow, project config, catalog and tenant config, and produces such a trail. |

Every level rests on the five rules of the [Evidence envelope](/reference/envelope): the envelope fields, canonical JSON, the digest, the chain link and the signature. An implementation proves them against the test vectors on that page: the [canonical JSON vectors](/reference/envelope#canonical-json) and the [two-entry chain](/reference/envelope#worked-example-recompute-a-digest-and-a-link). The signing key in the chain vector is for tests only.

### Level 1: verifier

A verifier reads a trail and checks it. It needs the public key and no secret. The list is its checklist.

- Reads the envelope and refuses an unknown top-level field, a missing or malformed `format` and a version it does not know.
- Refuses hex that is uppercase or of the wrong length, and a number that is not an integer.
- Recomputes each digest from the covered fields, with `meta` included only when it is present.
- Recomputes each link from `prev` and the digest, starting from the genesis digest.
- Derives the key id from the public key, and checks each Ed25519 signature strictly over the 32 bytes of the link.
- Checks each entry in the order link, digest, signature, and stops at the first failure.
- Hashes every referenced blob again and compares it with its digest.
- Checks that every digest in `parents` names an earlier entry of the trail.
- For each approval, checks that the author is a member of the group the approval names, as the run lock of the same run pinned it. For an approval that names no group, such as an unfreeze grant, checks that the author is a member of a group the run pinned.

### Level 2: signer

A signer seals records and appends them to a trail. The list is its checklist.

- Meets every item of level 1.
- Accepts a draft that holds `kind`, `id` and `body` only, and adds every other field in code.
- Validates `body` against the kind's schema before it seals.
- Stamps `meta` by the [rules](/reference/envelope#meta).
- Keeps one chain for each tenant and only appends to it.
- Signs the link of each entry with an Ed25519 key, names the key by its key id and gives a verifier the public key.
- Keeps the signing key away from whatever produced the draft.
- Uses the `evidence` kinds unchanged, puts any kind of its own in its own namespace and publishes a JSON Schema for each. See [Artifact kinds](/reference/kinds).

### Level 3: factory

A factory runs work and seals what the work produced. The list is its checklist.

- Meets every item of level 2.
- Reads a workflow by the [Workflow file](/reference/workflow-schema) and the [Workflow rules](/reference/workflow-rules): the same keys, the same refusals, the same strict YAML subset.
- Derives the order of the steps by the rules in [Order](/reference/workflow-rules#order). Nobody writes the order.
- Applies [rework](/reference/workflow-rules#rework), [stale steps](/reference/workflow-rules#stale-steps) and the [bounds](/reference/workflow-rules#bounds) as that page says.
- Runs the entries of `approvals` in the order listed and lets the first one that does not pass decide. A pass rests on `derived` facts only, and on `judged` facts once a person has approved the rubric. See [Fact classes](/reference/evidence-trail#fact-classes).
- Reads the [Project config](/reference/project-config) from the baseline, a [Catalog](/reference/catalog) at its pinned digest and the [Tenant config](/reference/tenant-config), and refuses a missing `format` and an unknown version in each.
- Resolves every name by its shape when a run starts: a name with `@N` in what it ships or in a catalog the tenant allows, a bare name in the project. It searches nothing in an order, and refuses the run when a name matches nothing. See [References](/reference/names).
- Pins what a run uses in its [run lock](/reference/kinds#daggry-run-lock-1): the derived order, every resolved reference with its digest, the expanded checks, and the groups with their members. It stamps the specialist and the digest of its folder on every record an agent step seals.
- Fills `parents` by the map in [What points at what](/reference/evidence-trail#what-points-at-what), and seals the records of each step as [What each step seals](/reference/workflow-schema#what-each-step-seals) says.
- Seals an approval from the thread only for a member of the group that is asked, as the run lock pinned it, bound to the digest of one version. It counts a verdict and an approval only for the digest they were sealed against. See [What passed means](/reference/evidence-trail#what-passed-means).
- Runs each validator on a clean copy of the workspace, reads its output by its [`output`](/reference/project-config#output-formats) and seals each result as a measurement.
- Gives every judge the same input, the evidence trail of the run so far, and seals one verdict for each judge, and one verdict of the default judge for each group of validators that are listed next to each other.
- Counts a validator or a judge you define as evidence only when it is read from the pinned baseline or from a catalog at its pinned digest, and not from a project when the tenant sets `trust_project: false`.
- Lets a lower place only narrow, in the order platform, tenant config, catalog, project config, workflow file. Only a person widens a rule, by a sealed act.
- Follows the [extension-key rule](/reference/open-formats#extension-keys) in every file you write.
- Takes a credential by reference only, and seals a record only after code has checked it.

## Verification internals

These are the exact rules behind the verdicts of the judges that ship with Daggry. A factory applies them to conform. If you only write a workflow or a validator, you can skip them. For the judges themselves, see [Judges](/reference/judges).

### Facts and verdict rules

These rules apply to every verdict.

- A verdict carries `derived` facts, and `judged` facts from a rubric judge, never `claimed` ones.
- A fact value is a boolean, an integer or a string. A fact name starts with a letter or `_`, then holds letters, digits, `_` or `-`, and is unique within a verdict.
- The same trail gives an equal verdict from a judge that is a command. Such a judge reads nothing but the trail.
- When an input is missing or malformed, the verdict is `error` with no facts, and it is still sealed.
- One malformed measurement makes every verdict that reads it an `error`. A measurement is malformed when its `label` is not `base`, `head` or `red`, when `criterion` is missing on `red` or present on another label, or when a field is missing or mistyped.

### Coverage and the carry rule

A criterion is covered when a finding with the outcome `pass` in the canonical validator's `head` measurement carries its id. A finding with any other outcome covers nothing. One passing finding among several that carry the id is enough. A repeated criterion id counts once.

A finding carries an id when, after lowercasing both ids and replacing every non-alphanumeric character with `_`, the criterion id occurs in the finding id between characters that are not letters or digits, or at an end. An id with no alphanumeric character carries nothing.

For a software project, a finding is a test, and its id is the test's name. So `AC-1` is carried by the test `tests::ac_1_rejects_empty` and is not carried by a test for `AC-10`.

### Baseline proof

A baseline proof shows that the test for a criterion says something about the work: the test fails on the baseline and passes after the work. In a workflow it is a step of its own. A step with `freeze` writes the tests and lists the judge `fails_on_baseline@1` in its `approvals`, and a later step does the work. See [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first).

The table lists the rules.

| Rule | Detail |
|---|---|
| Where | `fails_on_baseline@1` is valid only on a step with `freeze`. Elsewhere the file is refused (`proof-without-freeze`). |
| What it judges and reads | It judges the change of that step and reads the plan. |
| The `red` measurement | The canonical validator's result on the baseline with the newly frozen paths of the change overlaid. Daggry takes one for each criterion of the plan when it seals the change. They share one id, and the field `criterion` tells them apart. |
| Red | The exit code is not 0, and a finding that carries the criterion id has the outcome `fail`. |
| The verdict | `pass` when the measurement of every criterion of the plan is red. The verdict holds the fact `red`. |

For a software project, the proof is a new test that fails on the base commit. A run with no test results, such as a compile failure, is not red.

The table lists the findings of a proof that is not red.

| Finding | Meaning |
|---|---|
| `no findings` | The measurement holds no finding. |
| `exit code is zero` | The validator passed on the baseline. |
| `no finding carries <id>` | No finding id carries the criterion id. |
| `no finding carrying <id> failed` | The findings that carry the id did not fail. |

### No-regression facts

The `no_regression@1` judge compares the `base` measurement with the `head` measurement and emits two facts. For a software project, they count tests.

| Fact | Counts |
|---|---|
| `findings_removed` | Finding ids in the base measurement that are absent from the head. A renamed id counts. |
| `findings_newly_skipped` | Finding ids that are `skip` in the head and not in the base. |

A finding id that appears twice in one measurement counts as its last record.

### Versioning

A run pins every validator, judge and specialist it uses in its [run lock](/reference/kinds#daggry-run-lock-1), and a verdict names its judge and that judge's version. The table lists what the version is.

| What is pinned | Version |
|---|---|
| The default judge and the shipped judges | The version Daggry ships. |
| A validator or a judge you define, in a project | The baseline it is read from. |
| A validator or a judge of a catalog | The digest of the catalog, as the tenant config pins it. |
| A specialist | The digest of its folder. |

A breaking change to what a judge reads or to the facts it emits is a new version.

## Module contracts

A contract is the published interface between two parts of Daggry, and a replacement for a part must keep it. This section says what you can replace and what a replacement must do. For what each module does and what it holds, read [The modules and where they run](/guide/concepts/modules).

### Replace a module

A replacement passes the tests of every contract it implements and changes no other contract. Nothing in a contract depends on a language, a database or a cluster. The table lists what you can replace.

| You bring | It replaces | Contract |
|---|---|---|
| An engine for another coding-agent program | The engine | [Engine interface](#engine-interface) |
| A forge for another source of work | The forge | [Forge and effect interface](#forge-and-effect-interface) |
| A store for another database | The store | [Store interfaces](#store-interfaces) |
| A runner for another execution environment | The runner | [Runner protocol](#runner-protocol) |
| A scheduler of your own | The conductor | [Conductor interface](#conductor-interface) |
| A validator or a judge of your own | No module: you add it | [Validators](/reference/validators#write-a-validator), [Judges](/reference/judges#custom-judge) |

The files are contracts too: the [Workflow file](/reference/workflow-schema), the [Project config](/reference/project-config), the [Catalog](/reference/catalog), the [Tenant config](/reference/tenant-config), the [result document](/reference/project-config#result-document) and the [Evidence envelope](/reference/envelope) with its [kinds](/reference/kinds). Each is tested by its published schema and its refusal cases.

### Conductor interface

The conductor reads the workflow, the tenant's orchestration limits and the sealed state of the run. It decides the next step and when a step tries again, and leases one job to one runner for a limited time. The lease is the one authority on liveness. A replacement gives the same sealed trail for the same workflow and the same step results.

### Runner protocol

A runner claims a job, runs its step and reports. The table lists the operations.

| Operation | Rule |
|---|---|
| Claim | A runner asks for a job and receives a lease, the step to run and the version of the workspace to start from. |
| Heartbeat | The runner renews the lease while it works. A lease that lapses ends that try of the job, and a new runner starts from the last sealed version. This is a retry of the job. It is not an attempt of the step. |
| Report | The runner hands in the step's records as drafts. The control plane checks and seals them. |
| Release | The runner gives the job back when its step ends or when the step waits for a person. |

The deterministic runner runs command steps, validators and output readers, and never holds a model credential. The agent runner runs agent steps through an engine adapter. An effect runs in the control plane, never in a runner.

### Engine interface

An engine does the work of an agent step. The agent runner drives every engine the same way, through an engine adapter, so a tenant can replace an engine. The table lists what the adapter gives the engine.

| The adapter gives the engine | Rule |
|---|---|
| Instructions | The folder of the step's specialist, with its `AGENT.md` and its skills. The engine cannot change it. |
| The trail | The objective and the evidence trail of the run so far, as data and not as instructions. Each input carries its tier. |
| Tools | `submit`, to hand in a record, and `validate`, to preview a validator. A preview answers with the findings and the tail of the command's output. |
| A working copy | The workspace. A step that does not produce `change@1` gets it read-only. For a step that does, the `writes` of its specialist, the tenant's areas for the workspace and the protected paths say what it can change. See [What a step can write](/reference/protected-paths#what-a-step-can-write). |
| A credential | By reference, from the tenant config. |

Whatever the engine hands in is a claim. An engine never seals a record and never reaches the signing key.

### Forge and effect interface

The forge reads work items and delivers a change. For a software project the forge is a git host. The table lists the operations.

| Operation | Rule |
|---|---|
| Read a work item | The control plane fetches the request a run is for and seals it as a `work-item`. |
| Store a version | A runner hands a change to the workspace store with a credential that reaches one workspace only. |
| Recheck | The control plane reads the change back from the store's own view before it accepts a step. |
| Effect | A delivery outside the workspace that an effect step names. The control plane applies it after the step's `approvals` have passed, and seals the delivery as an [observation](/reference/kinds#daggry-observation-1), which is the version of the fact kind the effect delivers. |
| Effect, the key | The run id plus the step name. A retry after a crash uses the same key, returns the same result and seals no second delivery. |
| Effect, repeatable | An effect is repeatable or it is not. When the step of a repeatable effect is stale, the effect is applied again with the same key, updates what it delivered and seals a new version of its fact kind. |
| Effect, not repeatable | Once it has delivered, the kind it delivered from is closed: nothing in the run can amend it. Such an effect is never applied twice. See [Rework](/reference/workflow-rules#rework). |

### Store interfaces

The control plane keeps two stores, and the table gives the rule for each.

| Store | Holds | Rule |
|---|---|---|
| Log | The evidence trail: one chain of sealed entries for each tenant. | Append only. An entry is never changed or removed. |
| Blobs | Bytes named by the SHA-256 of their content, such as a workflow file. | A blob read back hashes to its name. |

### Identity and credentials

Each request carries a tenant token, and a token reaches one tenant. The author of an approval is the identity of the person who said yes on the channel it came through: `github:<id>` from the thread, and the caller's identity from `daggry approve`, such as `cli:anna`. A factory checks that the identity belongs to a member of the group that is asked when it seals the yes (for a grant that names no group: of a group the run pinned), and a verifier checks it again. How the command line identifies its caller is an [open point](/roadmap#open-points). A file names a stored secret by reference and never holds its value. The signing key stays in the control plane, and a verifier needs the public key only.

## What is not standard

The formats say how to write things down. They do not say what a factory must decide. Each row of the table is one factory's policy, and a factory conforms whatever it chooses.

| Policy | Daggry's choice | Read more |
|---|---|---|
| The always-protected paths | `.daggry/**`, agent instruction files and the rest of the always-protected set. | [Protected paths](/reference/protected-paths) |
| The judges and tool formats a factory ships | The judges `coverage@1`, `no_regression@1` and `fails_on_baseline@1`, and the formats `junit`, `sarif`, `tap` and `libtest`. | [Judges](/reference/judges), [Output formats](/reference/project-config#output-formats) |
| The performers, effects and approver a factory ships | `agent@1` and `command@1`, `open_pull_request@1` and `merge_pull_request@1`, and `human@3`. | [What Daggry ships](/reference/platform) |
| A factory's own kinds | The four kinds in the `daggry` namespace. | [Artifact kinds](/reference/kinds) |
| The values in a tenant config | The people and groups, the limits, the engines and the forced approvals. | [Tenant config](/reference/tenant-config) |
| Where keys are kept | The control plane holds the signing key. It never enters a pod. | [The modules and where they run](/guide/concepts/modules) |
| How a verifier gets the public key | A route of the HTTP API. | [HTTP API](/reference/api) |
| Where it runs and where it stores | The installation's choice of runners, log store and blob store. | [Install Daggry](/guide/how-to/deploy) |
| The text of an error message | The cases that are refused are fixed. The wording is not. | [Verification errors](/reference/envelope#verification-errors) |

## Specification choices not confirmed

Where the design gives a direction and no detail, Daggry makes a choice. The table lists those choices. Each can change before it is built. For build status, see the [Roadmap](/roadmap).

| Choice | What the reference pages state | Where |
|---|---|---|
| The facts of every verdict | `findings_fail`, `findings_error`, `findings_skip` and `thresholds_missed`. | [Facts a judge emits](/reference/judges#facts-a-judge-emits) |
| The conductor as a part of its own, and the conductor, runner, forge and store contracts | The rules of each interface. | [Module contracts](#module-contracts) |
| The version of a validator you define | A project's validator is versioned by the baseline, and a catalog's by the pinned digest of the catalog. | [Versioning](#versioning) |
| The forms of a finding id | `threshold:<read>` for a validator threshold. In a verdict of `coverage@1`, the id of the criterion, such as `AC-1`. In a verdict of `no_regression@1`, the id of the finding that was removed or newly skipped. | [Threshold findings](/reference/kinds#threshold-findings) |
| The outcomes of the `sarif` format | A result at level `error` is a `fail`, and every other level is a `pass`. | [Output formats](/reference/project-config#output-formats) |
| How a record names its specialist | Two `meta` keys, `daggry/specialist` and `daggry/specialist_digest`, and the `specialists` of the run lock. | [Stamped keys](/reference/envelope#stamped-keys) |
| The attempt of a step in a record | No stamped key carries it. `daggry/attempt` counts the tries of a job. | [Stamped keys](/reference/envelope#stamped-keys) |
| The lineage of a record | A version names the versions its step consumed, the version before it and every input sealed since. A reply from the group that is asked names the version in question. | [What points at what](/reference/evidence-trail#what-points-at-what) |
| How a verdict is bound to a version | The judged version is the first of the verdict's `parents`. | [evidence/verdict@1](/reference/kinds#evidence-verdict-1) |
| The ids of records | `spec-<n>` and `plan-<n>`, counted for each kind in a run. `<kind>-<n>` for a body of an extension kind. `<step>-delivered-<n>` for a delivery. | [Who seals what](/reference/kinds#who-seals-what) |
| The record of an extension kind | A body is sealed as a record of its own. How the envelope names the kind of a body that a project defines under a bare name is not settled. | [Extension kinds](/reference/kinds#extension-kinds) |
| How a step hands in and reads a body | `$DAGGRY_HANDIN/<kind>` for a command, and `$DAGGRY_ARTIFACTS/<kind>` for a validator. | [Extension kinds](/reference/kinds#extension-kinds) |
| The fields of the observation events | `kind` and `version` on `effect-delivered`. `threshold` and `facts` on `threshold-held` and `threshold-missed`. `step` and `reason` on `attempts-exhausted`, `step-stale` and `wait-expired`. | [daggry/observation@1](/reference/kinds#daggry-observation-1) |
| The names of the facts a threshold reads | `change.files`, `change.lines`, `change.within.<area>`, `change.outside.<area>` and `change.restored`. The name of a fact over several areas is not settled. | [The facts of a change](/reference/evidence-trail#the-facts-of-a-change) |
| What the run lock pins, and how | `groups`, `checks`, `references`, `order`, `workflow_author` and the strings of `boundary_rules`. | [daggry/run-lock@1](/reference/kinds#daggry-run-lock-1) |
| Who approved, in an approval | `approver`, `group`, `channel` and `step`, and a verifier checks the author of every approval against the group the approval names. | [evidence/approval@1](/reference/kinds#evidence-approval-1) |
| The baseline-proof judge in a record | The verdict's `judge` is `fails_on_baseline@1`, and its fact is `red`. | [Baseline proof](#baseline-proof) |
| The tiers of an input, and how a yes is read | Four tiers. A thumbs-up, an approving review or a clear yes in words. | [Comments and approvals](/reference/conversation#who-daggry-listens-to) |
| How a run is started by name, and how a person hands in a run input | `daggry run --workflow <name>`. A run input is handed in through the thread, and no command for it is defined. | [CLI](/reference/cli), [Open points](/roadmap#open-points) |
| What the merge does beyond marking the pull request ready | It brings the branch up to date, runs the project's validators on the result, waits for the repository's own required status checks and squashes. | [Effects](/reference/platform#effects) |
| Defaults when a tenant config leaves a section out | The defaults Daggry ships for `limits`. No narrowing for `groups.allowed` and `areas`. | [Tenant config](/reference/tenant-config) |
| The unit of `max_spend` | The unit your installation bills in. | [Project config](/reference/project-config#specialists) |
| How a reader shows a superseded approval | `daggry logs` prints `superseded-by:<id>`. No field records it. | [Superseded approvals](/reference/evidence-trail#superseded-approvals) |
