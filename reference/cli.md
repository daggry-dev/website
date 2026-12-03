# CLI

*Reference*

This page lists every `daggry` command, flag, output format, exit code and environment variable. Read it when you need the exact form of a command. For a guided first use, follow [Run your first workflow](/guide/getting-started).

Three commands touch the evidence trail. `run` starts a run, and Daggry seals a run lock and the work item as its first two records. `approve` seals your yes, bound to the digest of the version the run asks about. `verify` recomputes the whole trail on your machine. `check`, `status` and `logs` only read. For what the trail holds, see [The evidence trail](/reference/evidence-trail).

<CliFlow />

The diagram lists the six commands and what each does to the evidence trail.

## Synopsis

```text
daggry check <file>
daggry run --workflow <name> --workspace <workspace> [--item <item>] [--objective <text>]
daggry status <run-id> --json
daggry logs <run-id>
daggry approve <run-id> [--unfreeze <path>]
daggry verify
daggry --help
```

## Environment variables

Every command except help reads these two variables. Neither has a flag, a config file or a login command.

| Variable | Meaning |
|---|---|
| `DAGGRY_URL` | Base URL of the control plane, for example `http://127.0.0.1:<port>`. A trailing `/` is trimmed. |
| `DAGGRY_TOKEN` | The tenant token. Sent as an `Authorization: Bearer` header. Never printed. |

If a variable is missing or empty, the command prints `daggry: <NAME> is not set` to stderr and exits with 2.

The command line is also a channel of a run, named `cli`. The tenant config holds a person's identity on it in `people.<name>.cli`. How the CLI identifies the caller is an [open point](/roadmap#open-points). See [People and groups](/reference/tenant-config#people-and-groups).

## Exit codes

The table lists the exit codes.

| Code | Meaning |
|---|---|
| 0 | Success, or `--help`. |
| 1 | A workflow that `check` refuses, a `verify` mismatch, an API refusal, a transport failure, a file the CLI cannot read, a workflow file that is not UTF-8, or a failed write to stdout. |
| 2 | A usage error (unknown command, missing or extra argument, `status` without `--json`), or a missing or empty environment variable. |

## Error output

An error goes to stderr as one line that starts with `daggry:`. The table lists the forms.

| Form | Meaning |
|---|---|
| `daggry: refused: <status>: <text>` | The control plane refused the request. The text is cut to 200 characters. |
| `daggry: transport failure: <reason>` | The CLI could not complete the call. |
| `daggry: <NAME> is not set` | A required environment variable is missing or empty. |

The HTTP client uses a 10-second connect timeout and a 60-second timeout for each call.

## daggry check

Prints what Daggry made of a workflow file, and starts nothing. Run it before you commit a workflow, and read its output when a step runs in an order you did not expect.

```text
daggry check <file>
```

The table lists the argument.

| Argument | Required | Meaning |
|---|---|---|
| `<file>` | yes | Path to a workflow file, such as `.daggry/workflows/issue_to_pr.yaml`. The CLI reads it as UTF-8. |

```sh
daggry check .daggry/workflows/feature_in_the_open.yaml
```

When the file loads, the command prints the resolved view and exits with 0. This is the part of the printout that gives the order. The layout is illustrative.

```text
order
  1  design        creates spec@1, plan@1
  2  build         creates change@1
  3  open          reads change@1 from build
  4  code_review   reads change@1 from build
  5  address       amends change@1
  6  merge         reads change@1 from address
closes
  merge            change@1
```

The list names what the resolved view holds. For each item in full, see [The resolved view](/reference/workflow-rules#the-resolved-view).

- The derived order of the steps, and for each step that reads a kind, whose version it reads.
- Each check, expanded to its members, and each entry of `approvals` with the kinds it judges.
- The `attempts` each step gets.
- Every name, with where it is defined and its digest.
- What the workflow requires of the project.
- Each `human@3` that Daggry added for a forced approval.
- The kinds that close, and at which step.
- The highest number of agent starts the run can take.

When the file does not load, the command names the load error and the step or key at fault, and exits with 1. See [Load errors](/reference/workflow-rules#load-errors). The command seals nothing.

## daggry run

Starts a run of a workflow. Every run has an objective: what it is asked to do. You give it as a work item, as text, or as both.

```text
daggry run --workflow <name> --workspace <workspace> [--item <item>] [--objective <text>]
```

The table lists the flags.

| Flag | Required | Meaning |
|---|---|---|
| `--workflow <name>` | yes | The name of the workflow, not a path. A bare name, such as `issue_to_pr`, is the file `.daggry/workflows/issue_to_pr.yaml` of the workspace. A name such as `issue_to_pr@2` is one a catalog publishes. See [Where a workflow comes from](/reference/workflow-rules#where-a-workflow-comes-from). |
| `--workspace <workspace>` | yes | The workspace the run works on, named as the tenant config names it. |
| `--item <item>` | one of the two | The work item: what names the request where it comes from. For a software project it is the URL of an issue, and the objective is the issue's title and body. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items). |
| `--objective <text>` | one of the two | The objective, as text. With `--item` too, this text comes before the issue's. |

On success the command prints the run ID and a newline, and nothing else. A run ID has the form `run-` followed by 16 hexadecimal digits.

```sh
daggry run --workflow issue_to_pr --workspace example/shop-web --item https://github.com/example/shop-web/issues/118
```

```text
run-0123456789abcdef
```

A run with no issue takes its objective from the command line.

```sh
daggry run --workflow fix_docs --workspace example/shop-web --objective "Correct the install steps in docs/setup.md."
```

Daggry seals the run lock, and then the objective as the work item, before any step starts. A run reads its workflow and its project config from the baseline: the version of the workspace it starts from. A file you have not committed and pushed is not part of the run.

The control plane refuses the run with a 400 and a reason when:

- the workspace is not one the tenant config lists;
- you are not a member of a group in the workspace's `start` list;
- the workflow is not in the workspace's `workflows.allowed`;
- the request has neither an item nor an objective;
- the item is not in the form of a work item, or is not a work item of that workspace;
- the workflow does not load, and the reason names the load error. See [Load errors](/reference/workflow-rules#load-errors). To check that a specialist folder is found, see [Add the team](/guide/how-to/set-up-a-project#add-the-team);
- a name that depends on the workspace fails: an area the project config lacks, a tool the image lacks, a group the workspace cannot use or a runner class a catalog cannot use;
- the workspace or the work item is not found where it is kept, such as the git host.

For `start` and `workflows.allowed`, see [projects](/reference/tenant-config#projects).

## daggry status

Prints the state of a run as one line of JSON.

```text
daggry status <run-id> --json
```

The table lists the argument and the flag.

| Argument or flag | Required | Meaning |
|---|---|---|
| `<run-id>` | yes | The run to read. |
| `--json` | yes | The only output form. Without it, the command is a usage error. |

```sh
daggry status run-0123456789abcdef --json
```

```json
{"state":"waiting","attempts":[{"job":"main","n":1,"state":"waiting"}],"waiting_for":"approval"}
```

The table lists the fields of the output.

| Field | Type | Meaning |
|---|---|---|
| `state` | string | The run state. See [States and reasons](/reference/api#states-and-reasons). |
| `attempts` | array | Every try of every job, oldest first, as `{job, n, state}`. A new entry is a retry of a job after a runner stopped. It is not an attempt of a step, which the `attempts` key of a workflow counts. |
| `waiting_for` | string or null | The reason a person is needed: `approval`, `answer`, `stuck`, `input` or `workflow`. Always present, and `null` unless `state` is `waiting`. See [States and reasons](/reference/api#states-and-reasons). |
| `trigger` | string | The name of the trigger that started the run. Absent for a run that `daggry run` started. |

A run that belongs to another tenant reads as `unknown run`.

## daggry logs

Lists the sealed records of a run, in the order of the evidence trail.

```text
daggry logs <run-id>
```

Each line has this form:

```text
<kind> <id> <producer> <digest-prefix> [<summary> [<summary>]]
```

The table explains each part of a line.

| Part | Meaning |
|---|---|
| `<kind>` | The artifact kind, such as `daggry/observation@1`. |
| `<id>` | The artifact ID. |
| `<producer>` | The identity that produced the artifact. |
| `<digest-prefix>` | The first 12 hexadecimal digits of the artifact's digest. |
| `<summary>` | Up to two words. For `daggry/observation@1`, the `event`, then the `path` or `step`. For `evidence/measurement@1`, the `label` and the `revision`. For `evidence/approval@1`, the ID of what was approved, then `superseded-by:<id>` when a later version of that kind is sealed. Other kinds print none. |

```sh
daggry logs run-89abcdef01234567
```

```text
daggry/run-lock@1 run-lock control 7d3b0c91a4e2
daggry/work-item@1 work-item control c94c24f1751a
evidence/spec@1 spec-1 control 2019b48c668e
evidence/plan@1 plan-1 control 5be08f3a17c4
evidence/verdict@1 verdict-1 control 0c4de19b72a5
evidence/approval@1 approval-1 control 77c0d41e9a02 spec-1 superseded-by:spec-2
evidence/input@1 input-1 control 3f6e1b7a90c2
evidence/spec@1 spec-2 control 8a31f0c5d7e4
evidence/plan@1 plan-2 control b17d4e02c9a6
evidence/verdict@1 verdict-2 control e2a90f6d318b
```

The values are illustrative. They are from a run of the workflow `feature_in_the_open`, whose first step produces a spec and a plan. Each verdict is the judge `plan_size` on a plan: code decides before a person is asked. The approval names `spec-1`, and a later try sealed `spec-2`, so the approval is shown as superseded: nobody has approved `spec-2`. See [Superseded approvals](/reference/evidence-trail#superseded-approvals). The summary is a hint and can gain words. Only the kind and the ID are stable. For the ID of each kind, see [Artifact kinds](/reference/kinds#who-seals-what).

## daggry approve

Says yes to what a run waits for.

```text
daggry approve <run-id>
daggry approve <run-id> --unfreeze <path>
```

The table lists the argument and the flag.

| Argument or flag | Required | Meaning |
|---|---|---|
| `<run-id>` | yes | The run that waits. |
| `--unfreeze <path>` | no | Opens one frozen path for the next attempt. Valid when the run waits for a person. |

Both forms print nothing and exit with 0 on success. Without `--unfreeze`, what your yes does depends on what the run waits for. The table lists the three cases.

| `waiting_for` | Your yes | What Daggry seals |
|---|---|---|
| `approval` | Approves the version that an approver in a step's `approvals` is asked about. | An [approval](/reference/kinds#evidence-approval-1), bound to the digest of that version. It holds for that version only. |
| `stuck` | Grants a step that has used its attempts one more allowance. | An approval, bound to the digest of the version the step last failed on. |
| `workflow` | Accepts a workflow file that a model wrote. | An approval, bound to the digest of the workflow file that the run lock holds. |

The approval records the caller's identity as its author, such as `cli:anna`, with the channel `cli`. A yes counts only from a member of the approver group that is asked. Daggry checks that when it seals the yes, against the group as the run pinned it, and `daggry verify` checks it again. One member is enough. How the CLI identifies the caller is an [open point](/roadmap#open-points). After a yes, the job continues in a new runner.

`daggry approve` covers these three cases only. A run that waits with `answer` or `input` needs a reply or a hand-in through the thread: no command for either is defined yet. See [Open points](/roadmap#open-points).

With `--unfreeze <path>`, the command opens one frozen path for the next attempt, and Daggry seals an approval that names the run, the path and the file's digest. See [Unfreeze grant](/reference/protected-paths#unfreeze-grant). You can also say yes, and open a path, in the thread of the run. See [Comments and approvals](/reference/conversation).

The control plane refuses the request, and seals nothing, in the cases the table lists.

| Refusal | Cause |
|---|---|
| `nothing waits for an approval` | The run does not wait for a yes: its `waiting_for` is not `approval`, `stuck` or `workflow`. |
| `not this run` | The run is not yours. |
| `` `<path>` is not a frozen path `` | The path is not in the latest sealed set of frozen paths. |
| `--unfreeze applies only while the run waits for a person` | `--unfreeze` when the run is not waiting. |

The request is also refused when the kind the approver is asked about has no sealed version yet.

## daggry verify

Verifies your tenant's whole evidence trail on your machine.

```text
daggry verify
```

The command takes no argument. The list gives its steps.

1. **Fetch.** It fetches every record of your tenant and the public half of each signing key.
2. **Walk the chain.** For each record, in order, it recomputes the link from `prev`, the digest from the content, and checks the signature. It stops at the first mismatch.
3. **Check the stored files.** It hashes each stored file that a record points at, such as the workflow of a run.
4. **Walk the lineage.** It checks that every digest in `parents` names a record sealed earlier in the trail.
5. **Check who approved.** For each approval, it checks that the author is a member of the group the approval names, as the run lock of the same run pinned it. For an approval that names no group, such as an unfreeze grant, it checks that the author is a member of a group the run pinned.

See [How daggry verify walks the trail](/reference/evidence-trail#how-daggry-verify-walks-the-trail). On success the command prints this line and exits with 0:

```text
verified <n> entries, <m> blobs
```

On a mismatch it prints a one-line reason to stderr and exits with 1. For the reasons and what each means, see [Verification errors](/reference/envelope#verification-errors). For the task, see [Verify a run](/guide/how-to/verify-a-run).

The command does not run a validator again and does not decide a verdict again. It is not `daggry check`, which reads one workflow file.

## daggry --help

`daggry --help` and `daggry <command> --help` print help to stdout and exit with 0. Help works with no environment variables set.

The CLI has no `--version` flag.
