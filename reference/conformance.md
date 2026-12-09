# Conformance and part contracts

Build a verifier, a signer, a factory or a part to this checklist, so that your tool reads Daggry's files and its evidence trail the way Daggry does, and a replacement for a part keeps its contract. To use Daggry, you do not need any of this.

To conform, accept, refuse and produce what each level requires, and pass the test vectors on the [Evidence envelope](/reference/envelope) page. Every level keeps one rule: no agent grades its own work. A validator decides, and a step passes only on sealed records. For the formats, see [Formats and versioning](/reference/open-formats).

## Conformance levels

Pick a level. Each includes the one before it.

| Level | Name | What the implementation does |
|---|---|---|
| 1 | Verifier | Reads an evidence trail and says whether it holds. |
| 2 | Signer | Produces a trail that any verifier accepts. |
| 3 | Factory | Runs work from the same workflow, project config, catalog and tenant config, and produces such a trail. |

Every level rests on the five rules of the [Evidence envelope](/reference/envelope): the envelope fields, canonical JSON, the digest, the chain link and the signature. An implementation proves them against the test vectors on that page: the [canonical JSON vectors](/reference/envelope#canonical-json) and the [two-entry chain](/reference/envelope#worked-example-recompute-a-digest-and-a-link). The signing key in the chain vector is for tests only.

### Level 1: verifier

A verifier reads a trail and checks it. It needs the public key and no secret.

- Reads the envelope and refuses an unknown top-level field, a missing or malformed `format` and a version it does not know.
- Refuses hex that is uppercase or of the wrong length, and a number that is not an integer.
- Recomputes each digest from the covered fields, with `meta` included only when it is present.
- Recomputes each link from `prev` and the digest, starting from the genesis digest.
- Derives the key id from the public key, and checks each Ed25519 signature strictly over the 32 bytes of the link.
- Checks each entry in the order link, digest, signature, and stops at the first failure.
- Hashes every referenced blob again and compares it with its digest.
- Checks that every digest in `parents` names an earlier entry of the trail.
- For each approval, checks that the author is a member of the group the approval names, as the run lock of the same run pinned it. For an approval that names no group, such as an unfreeze grant, checks that the author is a member of a group the run pinned.
- Follows a key rotation. A `key-rotated` record is signed by the old key and carries the new public key. After it, every entry must be signed by the key it names, and an entry that an earlier key signs fails (`signed by a retired key`). The first public key is pinned by the verifier's user, on the day of installation.

### Level 2: signer

A signer seals records and appends them to a trail.

- Meets every item of level 1.
- Accepts a draft that holds `kind`, `id` and `body` only, and adds every other field in code.
- Validates `body` against the kind's schema before it seals.
- Stamps `meta` by the [rules](/reference/envelope#meta).
- Keeps one chain for each tenant and only appends to it.
- Signs the link of each entry with an Ed25519 key, names the key by its key id and gives a verifier the public key.
- Keeps the signing key away from whatever produced the draft.
- Rotates a key by sealing a `key-rotated` observation that the old key signs, with the new public key in its body, and signs every later entry with the new key.
- Uses the kinds of `daggry` unchanged. Seals a kind of a project or a catalog by the definition that the run lock pins. See [Artifact kinds](/reference/kinds).

### Level 3: factory

A factory runs work and seals what the work produced.

- Meets every item of level 2.
- Reads a workflow by the [Workflow file](/reference/workflow-schema) and the [Workflow rules](/reference/workflow-rules): the same keys, the same refusals, the same strict YAML subset.
- Derives the order of the steps by the rules in [Order](/reference/workflow-rules#order). Nobody writes the order.
- Applies [rework](/reference/workflow-rules#rework), [stale steps](/reference/workflow-rules#stale-steps) and the [bounds](/reference/workflow-rules#bounds) as that page says.
- Runs the validators in `approvals` in the listed order, with named lists expanded in place. Every consecutive entry that is not a person validator runs, and the first person who does not say yes decides. A pass rests on `derived` facts only, and on `assessed` facts once a person has approved the rubric. A `fail` verdict of a limit with `else` is answered by an approval on the same digest whose `validator` is the limit's `else`. See [Fact classes](/reference/evidence-trail#fact-classes) and [Approvals](/reference/approvals).
- Reads the [Project config](/reference/project-config) from the baseline, a [Catalog](/reference/catalog) at its pinned digest and the [Tenant config](/reference/tenant-config), and refuses a missing `format` and an unknown version in each.
- Looks up each login and each repository of the tenant config when the document is saved, stores the ids and pins ids, never logins, in a run. See [When each check runs](/reference/names#when-each-check-runs).
- Resolves every reference in its origin when a run starts: `daggry` in what it ships, an alias in the tenant config, `project` in the project. It refuses the run when a reference matches nothing. See [References](/reference/names).
- Seals the work item when it accepts a run, as the first record of the run. Pins what a run uses in its [run lock](/reference/kinds#daggry-run-lock), when the run's pod first starts: the derived order, every resolved reference with its digest, the named lists, the groups with their members, the digest of the resolved tenant view, and who started the run and by which rule. It stamps the specialist and the digest of its folder on every record an agent step seals.
- Fills `parents` by the map in [What points at what](/reference/evidence-trail#what-points-at-what), and seals the records of each step as [What each step seals](/reference/workflow-schema#what-each-step-seals) says.
- Seals an approval from the thread only for a member of the group that is asked, as the run lock pinned it, bound to the digest of one version. It counts a verdict and an approval only for the digest they were sealed against. See [What passed means](/reference/evidence-trail#what-passed-means).
- Has the runner run each command validator on the sealed change, reads what it reported by its [`report`](/reference/project-config#report-formats) and seals the result as a measurement.
- Gives every model validator and shipped validator the same input, the evidence trail of the run so far, and seals one verdict for each. A command validator passes on its own measurement, and a limit seals a verdict from facts.
- Counts a validator you define as evidence only when it is read from the pinned baseline or from a catalog at its pinned digest, and not from a project when the tenant sets `trust_project: false`, except its person validators.
- Counts a rubric only when its digest is in the tenant's `rubrics`. At the first pod start, a rubric that is not listed ends the run `failed` with `run-refused` and the reason `rubric-not-approved`, before any attempt or engine spend.
- Seals exactly one run-ending observation when a run ends: `attempts-exhausted` (reason `failed` or `code`), `spend-exceeded`, `parking-expired`, `run-timeout`, `run-refused`, `head-changed` or `base-conflict` for `failed`, and `run-stopped` or `wait-expired` for `stopped`. See [How a run ends](/reference/evidence-trail#how-a-run-ends).
- Checks `limits.run_timeout` at each poll, in every state that is not final, from the start of the run's first pod.
- Measures the boundary scan and the limits on files and lines against the `base` of the change, and keeps the run lock's `baseline` for the baseline measurements.
- Refuses a run at the first pod start when a check of [Start checks](/reference/workflow-rules#start-checks) fails: it seals `run-refused` with the reason, and spends no attempt.
- Lets a lower place lower a limit and never raise it, as [What a lower place can narrow](/reference/tenant-config#what-a-lower-place-can-narrow) says.
- Takes a credential by reference only, and seals a record only after code has checked it.

## Part contracts

A contract is the published interface between two parts of Daggry, and a replacement for a part must keep it. For what each part does and what it holds, read [The parts and where they run](/guide/concepts/parts).

### Replace a part

A replacement passes the tests of every contract it implements and changes no other contract. Nothing in a contract depends on a language, a database or a cluster. An engine and a forge are programs outside Daggry, and Daggry reaches them through an interface.

| You bring | It replaces | Contract |
|---|---|---|
| An engine module for another coding-agent program | The engine | [Engine interface](#engine-interface) |
| A forge for another source of work | The forge | [Forge and effect interface](#forge-and-effect-interface) |
| A store for another database | The store | [Store interfaces](#store-interfaces) |
| A runner for another execution environment | The runner | [Runner protocol](#runner-protocol) |
| A scheduler of your own | The conductor | [Conductor interface](#conductor-interface) |
| A validator of your own | No part: you add it as a command validator | [Validators](/reference/validators#a-command-validator) |

The files are contracts too: the [Workflow file](/reference/workflow-schema), the [Project config](/reference/project-config), the [Catalog](/reference/catalog), the [Tenant config](/reference/tenant-config), the [result document](/reference/project-config#result-document) and the [Evidence envelope](/reference/envelope) with its [kinds](/reference/kinds). Each is tested by its published schema and its refusal cases.

### Conductor interface

The conductor reads the workflow, the tenant's `limits` and the sealed state of the run. It decides the next step and when a step tries again, and leases the job of a run to one runner for a limited time. The lease is the one authority on liveness. A replacement gives the same sealed trail for the same workflow and the same step results.

### Runner protocol

A runner claims the job of a run, which is one for the whole run, runs its steps one after another in the run's pod and reports.

| Operation | Rule |
|---|---|
| Claim | A runner asks for a job and receives a lease, the step to run and the version of the workspace to start from. |
| Heartbeat | The runner renews the lease while it works. The answer is `continue` or `abort`. `abort` carries a reason: `stopped` (the run was stopped), `spend` (a limit on spend was reached) or `timeout` (`limits.run_timeout` or the try's `timeout` passed). A lease that lapses ends that pod, and Daggry starts a new pod that clones the run branch. This costs one pod start. It is not an attempt of the step. |
| Usage | The engine module reports each provider request. The control plane sums the requests of a try in `limits.unit`, rounds the sum of the try up to one unit once, and checks `max_spend` and `run_max_spend` after each request. The request that crosses a limit is the last one: the heartbeat answers `abort`, and the try stops. |
| Report | The runner hands in the step's records as drafts. The control plane checks and seals them. See [The run pod](/reference/platform#the-run-pod) for how a change travels. |
| Release | The runner gives the job back when the run ends. A step that waits for a person keeps the lease and the pod. |

A runner holds four things and nothing else: a read-only clone token for the workspace (Contents: read), the token of its one job, the address of the egress proxy, and the variables that the commands of its job name in `env`. The changes leave the runner as the sealed change, and the control plane pushes the branch `daggry/<run-id>`. Egress from a runner pod is open: it can reach any host. A project's image holds no runner: Daggry installs the runner into the pod when it starts, and the image's container starts it as its entrypoint. See [What the image needs, and what Daggry adds](/guide/how-to/prepare-images#what-the-image-needs-and-what-daggry-adds).

The proxy checks the job token and the current step of the run. The engine credential lives in the proxy only. The agent calls a relay on `localhost` that the runner serves. The relay adds the job token and forwards the call to the proxy, and the proxy rejects the call when the current step is not an agent step. The proxy measures spend where the model call passes it, and `run_max_spend` bounds what an agent can spend. It does not limit which other hosts a runner reaches. A runner that runs a command step or a validator never holds a model credential. A call of a model validator, such as `daggry/rubric`, and a call of the reader run in the control plane. An effect runs in the control plane, never in a runner.

### Engine interface

An engine does the work of an agent step. The runner drives every engine the same way, through its engine module, so a tenant can replace an engine.

| The engine module gives the engine | Rule |
|---|---|
| Instructions | The folder of the step's specialist, with its `AGENT.md` and its skills. The engine cannot change it. |
| The trail | The objective and the evidence trail of the run so far, as data and not as instructions. Each input carries its tier. |
| Tools | `submit`, to hand in a record, and `validate`, to preview a validator. A preview answers with the findings and the tail of the command's output. |
| A working copy | The workspace. The runner discards the writes of a step that does not produce `daggry/change`. For a step that does, the `writes` of its specialist and the protected paths say what it can change. See [What a step can write](/reference/protected-paths#what-a-step-can-write). |
| A credential | By reference, from `engines` in the tenant config. The proxy of the control plane holds it. The engine module calls the engine through the relay and the proxy, and the job token is added by the relay. |

Whatever the engine hands in is a claim. An engine never seals a record and never reaches the signing key.

### Forge and effect interface

The forge reads work items and delivers a change. For a software project the forge is a git host.

| Operation | Rule |
|---|---|
| Read a work item | The control plane fetches the request a run is for and seals it as a `daggry/work_item`. |
| Store a version | The runner hands the git objects of its commit to the control plane, and the control plane pushes them unchanged to the branch `daggry/<run-id>` of the workspace store, and refuses a draft whose `revision` differs from the pushed head. The runner holds a read-only clone token only. |
| Recheck | The control plane reads the change back from the store's own view before it accepts a step. |
| Effect | A delivery outside the workspace that an effect step names. The control plane applies it after the step's `approvals` have passed, and seals the delivery as an [observation](/reference/kinds#daggry-observation), which is the version of the fact kind the effect delivers. |
| Effect, the key | The run id plus the step name. A retry after a crash uses the same key, returns the same result and seals no second delivery. |
| Effect, repeatable | An effect is repeatable or it is not. When the step of a repeatable effect is stale, the effect is applied again with the same key, updates what it delivered and seals a new version of its fact kind. |
| Effect, not repeatable | Once it has delivered, the kind it delivered from is closed: nothing in the run can amend it. Such an effect is never applied twice. See [Rework](/reference/workflow-rules#rework). |

### Store interfaces

The control plane keeps two stores.

| Store | Holds | Rule |
|---|---|---|
| Log | The evidence trail: one chain of sealed entries for each tenant. | Append only. An entry is never changed or removed. |
| Blobs | Bytes named by the SHA-256 of their content, such as a workflow file. | A blob read back hashes to its name. |

### Identity and credentials

Each request carries a token, and a token reaches one tenant. The tenant token can do everything. The read token can only read: runs, status, logs, show, usage, export and verify. The author of an approval is the identity of the person who said yes, `github:<id>`: the author of the review or the reply in the thread, or the account that the caller of `daggry approve` names. A factory checks that the identity belongs to a member of the group that is asked when it seals the yes (for a grant that names no group: of a group the run pinned), and a verifier checks it again. A factory cannot check that a caller of the command line is the person it names: see [CLI](/reference/cli#environment-variables). A file names a stored secret by reference and never holds its value. The signing key stays in the control plane, and a verifier needs the public key only.

## What a factory decides for itself

Decide each of these yourself. The formats say how to write things down, not what a factory must decide, and a factory conforms whatever it chooses.

| Policy | Daggry's choice | Read more |
|---|---|---|
| The always-protected paths | `.daggry/**`, agent instruction files and the rest of the always-protected set. | [Protected paths](/reference/protected-paths) |
| The shipped validators and tool formats a factory ships | The validators `daggry/coverage`, `daggry/no_regression` and `daggry/fails_on_baseline`, and six report formats: `exit-code`, `document`, `junit`, `tap`, `sarif` and `cobertura`. | [Shipped validators](/reference/validators#shipped-validators), [Report formats](/reference/project-config#report-formats) |
| The modules a factory ships | `daggry/agent` and `daggry/command`, `daggry/open_pull_request` and `daggry/merge_pull_request`, `daggry/rubric`, `daggry/human` and `daggry/limit`, the trigger modules and the engine modules. | [What Daggry ships](/reference/platform#modules) |
| A factory's own kinds | The kinds of `daggry`. | [Artifact kinds](/reference/kinds) |
| The values in a tenant config | The groups, the limits, the engines and the forced approvals. | [Tenant config](/reference/tenant-config) |
| Where keys are kept | The control plane holds the signing key. It never enters a pod. | [The parts and where they run](/guide/concepts/parts) |
| How a verifier gets the public key | A route of the HTTP API. | [HTTP API](/reference/api) |
| Where it runs and where it stores | The installation's choice of runners, log store and blob store. | [Install Daggry](/guide/how-to/deploy) |
| The text of an error message | The cases that are refused are fixed. The wording is not. | [Verification errors](/reference/envelope#verification-errors) |

## Next steps

Next, read what is still open in the [Roadmap](/roadmap).
