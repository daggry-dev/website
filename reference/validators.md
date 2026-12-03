# Validators

*Reference*

A validator is a command you define. It measures the work, and Daggry seals the result. This page covers how a step names a validator, how Daggry reads its output, what the agent sees on a fail, what a validator judges and reads, when it counts as evidence and how to write one. It is for anyone who writes or reviews validators. For the steps, follow [Add a validator](/guide/how-to/add-a-validator). For who decides from a measurement, see [Judges](/reference/judges).

Validators measure, judges judge, and only an approver approves.

The examples on this page are illustrative.

## A validator is a command

A validator is a command you define in `.daggry/project.yaml`. To run it, name it in the `approvals` of the step that produces the work it measures.

```yaml
# .daggry/project.yaml (excerpt)
validators:
  export_matches: { run: [sh, scripts/compare-export.sh], output: document }
```

```yaml
run_export:
  uses: "command@1"
  runs: "export_data"
  produces: ["change@1"]
  approvals: ["export_matches"]
```

The table lists what defines a validator.

| Question | Answer |
|---|---|
| What is it? | A command, always an argv array. Daggry seals its report as a measurement. |
| Where is it defined? | In `validators` of the [Project config](/reference/project-config#validators), or in a [Catalog](/reference/catalog) for one that several projects share. |
| Where is it named? | In `approvals` of a step, directly or as a member of a [check](/reference/approvals#checks). |
| Where does it run? | On a clean copy of the workspace at the latest sealed version, after the agent process has ended, as an unprivileged user. |

A validator is one of the five sorts of entry that `approvals` takes. For the others and the order they run in, see [Approvals](/reference/approvals).

## From command to verdict

<ValidatorFlow />

The diagram shows the chain from left to right, for the validator `links` of the example project. A validator takes a clean copy of the workspace and reports. Daggry seals the report as a measurement. The default judge is given the evidence trail and decides, and Daggry seals the verdict. On a pass the next entry of `approvals` runs. On anything else the work goes back to the step that produced it.

A validator measures and has no pass of its own. Validators listed next to each other share one verdict of the default judge. See [Default judge](/reference/judges#default-judge). For what a non-pass does, see [Rework](/reference/workflow-rules#rework).

## How Daggry reads the output

Daggry seals what a validator reported as a [measurement](/reference/kinds#evidence-measurement-1). The `output` key of a validator picks how Daggry reads the output. The table lists the values.

| `output` | Daggry reads | Default |
|---|---|---|
| `exit-code` | The exit code: 0 is `pass`, non-zero is `fail`, and a command that could not run is `error`. | Yes |
| `document` | A [result document](/reference/project-config#result-document) the command writes, with findings and metrics. | No |
| A tool format: `junit`, `tap`, `libtest` or `sarif` | The output of a tool that writes that format. | No |

Daggry ships four tool formats: `junit`, `tap`, `libtest` and `sarif`. The file the command writes is `output_file`. Absent, Daggry reads standard output. For the values in full, see [Output formats](/reference/project-config#output-formats).

## What the agent sees on a fail

When a validator fails, the agent gets two things: the failing findings and the tail of the command's output. A validator with `output: exit-code` has no findings, so the output tail is all the agent gets, and it is usually what the test runner printed.

- **The output is a run log, not evidence.** Daggry keeps the tail of the command's standard output and standard error, up to a fixed size, with the other logs of the run. It is not sealed and it has no digest, so nothing in `approvals` can pass on it. Only the measurement and the verdict count.
- **The agent treats the log as data.** The output can echo workspace content, so nothing in it is an instruction.
- **A preview gives the same two things.** The `validate` tool returns the findings and the output tail, so the agent sees the same feedback before and after Daggry seals the result.

To give the agent more than the tail, report findings with a message and a locator. See [Result document](/reference/project-config#result-document).

## Referring to a validator

A step names its validators in `approvals`. The shape of the name says where the validator is defined, and nothing is searched in an order. The table lists the three forms.

| Reference | Resolves to |
|---|---|
| A bare name, such as `"summaries"` | The validator of that name in `validators` of this project's config. |
| A published name, such as `"house_style@1"` | The validator a catalog publishes under that name. Your tenant must allow the catalog. |
| `"project"` | The project's default set of validators: the canonical validator and each validator in `verification.also`. See [verification](/reference/project-config#verification). |

This list names three validators: the project's default set, one of the project's own and one from a catalog.

```yaml
approvals: ["project", "summaries", "house_style@1"]
```

Three rules apply.

- **`project` is reserved.** No validator, judge, check, threshold or approver you define can take the name.
- **Your name never hides a published one.** `"summaries"` is yours and `"summaries@1"` would be a catalog's. The two never collide.
- **Every name is resolved when the run starts.** The run lock pins each validator by digest. A name that matches nothing refuses the run (`unresolved-reference`).

For the rule in full, see [References](/reference/names#the-shape-rule).

## What a validator judges and reads

A measurement is about one version of one kind. Two optional keys of a validator say which kind it measures and what else the command needs. The table lists them.

| Key | Value | Meaning |
|---|---|---|
| `judges` | A list of kinds | The kinds this validator decides on. Absent: `[change@1]`. |
| `reads` | A list of kinds | More kinds the command needs. The step must consume or produce each of them. |

Most validators measure the change and need neither key. These two validators of the example project use them.

```yaml
# a validator that judges a kind other than the change, and one that reads a second kind
validators:
  tlc:            { run: [sh, scripts/tlc.sh], judges: [tla_spec] }
  trace_conforms: { run: [sh, scripts/trace.sh], output: document, reads: [tla_spec] }
```

The workflow `verified_feature` names both. Its first step produces a formal model, the kind `tla_spec`, and its second step writes the code.

```yaml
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

- **`tlc` decides on the model.** `judges: [tla_spec]` says that this validator decides on the `tla_spec`, not on a change. Its measurement is bound to the digest of the model. The product owner is asked only after `tlc` passed.
- **`trace_conforms` decides on the change and reads the model.** It has no `judges`, so it measures the change. `reads: [tla_spec]` gives the command the model too. The step `implement` consumes `tla_spec`, so the file loads.

A kind that is not a change is not a file in the workspace. The command finds the version it judges, and each kind in `reads`, under `$DAGGRY_ARTIFACTS/<kind>`: here, `$DAGGRY_ARTIFACTS/tla_spec`. For the whole workflow, see [Extension kinds](/reference/kinds#extension-kinds).

The table lists what the loader refuses.

| Refused | Error |
|---|---|
| A validator whose `judges` matches none of the kinds the step produces | `decider-matches-nothing` |
| A validator that reads a kind the step neither consumes nor produces | `reads-not-present` |
| A step that holds two kinds that both match one `reads`, such as `plan@1` and a kind that extends it | `ambiguous-read` |

A validator that names a base kind in `judges` or `reads` also matches a kind that extends it. A validator cannot judge a fact kind, such as `pull_request@1`, and it can list one in `reads`. See [What a decider judges](/reference/approvals#what-a-decider-judges).

## When a validator counts as evidence

A validator you define counts as evidence by default, because an agent cannot change it. Daggry reads a project's validators from the baseline, the version of the repository the run started from. The files a project validator's `run` names are protected paths. See [What a project adds](/reference/protected-paths#what-a-project-adds). A catalog's validator is read from the catalog at the digest your tenant pinned.

A tenant can decide not to count what a project defines for itself. With `projects.<workspace>.trust_project: false`, the project's own validators, judges, checks and thresholds do not count as evidence, and a workflow that names one is refused when the run starts. The name `project` stands for the project's own validators, so it is refused too. Published validators and the judges Daggry ships still count. See [projects](/reference/tenant-config#projects).

An agent can run any validator on its working copy for fast feedback, through the `validate` tool or a validator with `expose: agent`. A preview seals nothing and is never evidence. See [Who runs a validator](/reference/project-config#who-runs-a-validator).

## Write a validator

A validator inspects the clean copy it starts in. It passes with exit code 0 and fails with any other code. To report findings, it writes a result document and you set `output: document`.

1. Write the script anywhere in the workspace, such as `scripts/summaries.sh`.

   ```sh
   #!/bin/sh
   # scripts/summaries.sh: every page has a summary line.
   for page in handbook/*.md; do
     grep -q '^Summary: ' "$page" || { echo "no summary: $page"; exit 1; }
   done
   ```

2. Define it in `validators` in `.daggry/project.yaml`. `run` is the only key you need. `output` defaults to `exit-code` and `role` to `custom`.

   ```yaml
   validators:
     summaries:
       run: [sh, scripts/summaries.sh]
   ```

3. Name it in the `approvals` of the step that produces the change, as `"summaries"`.

4. To report findings, set `output: document` in the definition. The script then writes a [result document](/reference/project-config#result-document) and exits with 0 when the work passes.

   ```yaml
   validators:
     summaries:
       run: [sh, scripts/summaries.sh]
       output: document
   ```

   ```sh
   #!/bin/sh
   # scripts/summaries.sh: every page has a summary line.
   fail=0; findings=""
   for page in handbook/*.md; do
     if grep -q '^Summary: ' "$page"; then outcome=pass; else outcome=fail; fail=1; fi
     findings="$findings{\"id\":\"summary\",\"outcome\":\"$outcome\",\"locator\":\"$page\",\"message\":\"\"},"
   done
   [ $fail -eq 0 ] && outcome=pass || outcome=fail
   printf '{"format":"daggry/result@1","outcome":"%s","findings":[%s]}\n' "$outcome" "${findings%,}"
   exit $fail
   ```

Daggry runs only what a definition names. A tool that has an output format of its own needs no wrapper script: set `output` to the format name, such as `junit`. See [Output formats](/reference/project-config#output-formats).

To share a validator across projects, publish it in a catalog. The organisation's catalog of the example publishes two.

```yaml
# the catalog (excerpt)
validators:
  licence_terms@1: { run: [sh, licence/check.sh], output: document }
  house_style@1:   { run: [sh, style/check.sh], output: document }
```

A workflow of any project the tenant allows the catalog for can then list `"house_style@1"`. See [Catalog](/reference/catalog).

## Next steps

The list names the pages to read next.

- For who decides from a measurement, and the facts a judge emits, see [Judges](/reference/judges).
- For the other entries of `approvals` and their order, see [Approvals](/reference/approvals).
- For every key of a validator, see [Project config](/reference/project-config#validators).
- For a name for a list of validators, see [Add a check](/guide/how-to/add-a-check).
