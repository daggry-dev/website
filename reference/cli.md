# CLI

Look up the exact form of any `daggry` command, flag, output, exit code or environment variable. To learn the commands by using them, follow [Run your first workflow](/guide/getting-started).

Five commands add to the evidence trail. `run` starts a run: Daggry seals the work item as the first record when it accepts the run, and the run lock when the run's pod first starts. `approve` seals your yes, bound to the digest you give. `stop` seals that a run was stopped. `team apply` seals that a team config was applied. `key rotate` seals that the signing key changed. All other commands only read: `inspect`, `check`, `recheck`, `runs`, `status`, `logs`, `show`, `usage`, `export` and `verify`. `verify` recomputes the trail on your machine, and `export` writes it to a directory for `verify` to check offline. For what the trail holds, see [The evidence trail](/reference/evidence-trail).

<CliFlow />

## Synopsis

```text
daggry inspect <file>
daggry check <reference>... [--dir <path>]
daggry run --workflow <reference> --workspace <workspace> [--item <item>] [--objective <text>] [--after <run-id>] [--revert <run-id>]
daggry runs [--state <state>] [--workspace <workspace>] [--trigger <name>] [--since <date>] [--item <item>] [--json]
daggry status <run-id> --json
daggry logs <run-id>
daggry show <run-id> <record-id>
daggry usage [--workspace <workspace>] [--by trigger|workflow]
daggry approve <run-id> --digest <digest>
daggry approve <run-id> --unfreeze <path>
daggry stop <run-id>
daggry stop --trigger <name>
daggry team apply <file>
daggry key rotate
daggry export [--run <run-id>] <dir>
daggry verify [--run <run-id>]
daggry verify --dir <dir> --key <file>
daggry verify --head <digest>
daggry recheck <run-id> <reference>...
daggry --help
```

## Environment variables

Every command except help, `check` and an offline `verify` reads the first two variables, and so `recheck` reads them. `run`, `approve` and `stop` read the third too. None has a flag, a config file or a login command.

| Variable | Meaning |
|---|---|
| `DAGGRY_URL` | Base URL of the control plane, for example `http://127.0.0.1:<port>`. A trailing `/` is trimmed. |
| `DAGGRY_TOKEN` | The team token, or the read token for the commands that only read (`recheck`, `runs`, `status`, `logs`, `show`, `usage`, `export`, `verify`). Sent as an `Authorization: Bearer` header. Never printed. |
| `DAGGRY_USER` | The GitHub login that `run`, `approve` and `stop` record, such as `anna`. For `run` and `stop`, Daggry checks that the named account can write to the workspace. For `approve`, it checks that the account is a member of the group that is asked. |

If a variable that a command needs is missing or empty, the command prints `daggry: <NAME> is not set` to stderr and exits with 2.

The team token is how the command line authenticates. Daggry cannot check that the caller is the person in `DAGGRY_USER`, so a run, a yes or a stop from the command line is as strong as the credential that carries it. To rotate the team token, run `helm upgrade` with a new `tokens.teamToken` (see [Helm chart](/reference/helm-chart#tokens)) and hand the new value out of band. The old token stops working. The credential is an administrator's, and whoever holds it can write any member's name, and can run `team apply`. The read token can do nothing but read. Use the thread when you need a yes that GitHub vouches for. A login for each person is a [plan for a later wave](/roadmap#plans-for-later-waves). See [groups](/reference/team-config#groups).

## Exit codes

| Code | Meaning |
|---|---|
| 0 | Success, or `--help`. |
| 1 | A workflow that `inspect` refuses, a `verify` mismatch, a validator of `check` or `recheck` that does not pass, an API refusal, a transport failure, a file the CLI cannot read, a workflow file that is not UTF-8, or a failed write to stdout. |
| 2 | A usage error (unknown command, missing or extra argument, a reference that `check` refuses, `status` without `--json`), or a missing or empty environment variable. |

## Error output

An error goes to stderr as one line that starts with `daggry:`.

| Form | Meaning |
|---|---|
| `daggry: refused: <status>: <text>` | The control plane refused the request. The text is cut to 200 characters. |
| `daggry: transport failure: <reason>` | The CLI could not complete the call. |
| `daggry: <NAME> is not set` | A required environment variable is missing or empty. |

The HTTP client uses a 10-second connect timeout and a 60-second timeout for each call.

## `daggry inspect`

Prints what Daggry made of a workflow file, and starts nothing. Run it before you commit a workflow, and read its output when a step runs in an order you did not expect. It reads the workflow, the project config, the specialist folders and the rubric files beside it on your machine, and asks the control plane for what only the team config holds (the forced approvals, each login with its id, who can start a run in each project, and each trigger as live or "no workflow"), through [`/v1/inspect`](/reference/api#routes). Set `DAGGRY_URL` and the team token in `DAGGRY_TOKEN`: the read token cannot call it.

```text
daggry inspect <file>
```

| Argument | Required | Meaning |
|---|---|---|
| `<file>` | yes | Path to a workflow file, such as `.daggry/workflows/issue_to_pr.yaml`. The CLI reads it as UTF-8. |

```sh
daggry inspect .daggry/workflows/feature_in_the_open.yaml
```

When the file loads, the command prints the resolved view, with the module that each `uses` names and the release of Daggry that ships it, and exits with 0. For what it prints, with a sample, see [The resolved view](/reference/workflow-rules#the-resolved-view).

When the workflow, the project config, a specialist or a rubric file does not load, the command prints each load error with the file and the step or key at fault, and exits with 1. See [Load errors](/reference/workflow-rules#load-errors). The command seals nothing.

## `daggry check` {#daggry-check}

Runs validators on a working tree on your own machine, so you see what a run would decide before you push. It starts no run and writes no record, and its result is never evidence. It needs no `DAGGRY_URL` and no token, so it works offline.

```text
daggry check <reference>... [--dir <path>]
```

| Argument or flag | Required | Meaning |
|---|---|---|
| `<reference>...` | yes | One or more validators, in the order to run them. Each is `project/<name>`: a command validator, a limit that has `of`, or a named list of those. |
| `--dir <path>` | no | The working tree. The command reads `<path>/.daggry/project.yaml`. Default: the current directory. |

For each validator, the command prints its name and its outcome, and then each finding that fails, with its message. It exits with 0 when every validator passes and with 1 when one does not.

```sh
daggry check project/tests project/lint --dir .
```

```text
tests: pass
lint: fail
  src/main.rs:12: unused variable `retries`
```

The command refuses a reference to a person validator, a model validator, `daggry/coverage`, `daggry/no_regression` or `daggry/fails_on_baseline`, because those decide on a trail. It also refuses a limit on `files`, `lines` or `restored`, because those measure the change of a run, and a named list that holds any refused entry. It exits with 2. It runs the commands in your local environment: `setup` does not run and services do not start. For who runs a validator in a real run, see [Who runs a validator](/reference/project-config#who-runs-a-validator).

## `daggry run`

Starts a run of a workflow. Every run has an objective: what it is asked to do. You give it as a work item, as text, or as both.

```text
daggry run --workflow <reference> --workspace <workspace> [--item <item>] [--objective <text>] [--after <run-id>] [--revert <run-id>]
```

| Flag | Required | Meaning |
|---|---|---|
| `--workflow <reference>` | yes | The workflow, as a reference, not a path. `project/issue_to_pr` is the file `.daggry/workflows/issue_to_pr.yaml` of the workspace. `org/issue_to_pr` is an entry of the catalog `org`. See [Where a workflow comes from](/reference/workflow-rules#where-a-workflow-comes-from). |
| `--workspace <workspace>` | yes | The workspace the run works on, written `owner/name`: a repository of the installation that holds `.daggry/project.yaml`. |
| `--item <item>` | one of the two | The work item: what names the request where it comes from. For a software project it is the URL of an issue, and the objective is the issue's title and body. See [Workspaces and work items](/reference/project-config#workspaces-and-work-items). |
| `--objective <text>` | one of the two | The objective, as text. With `--item` too, this text comes before the issue's. |
| `--after <run-id>` | no | Records the earlier run as `related`, with `related_revision` when it merged. The new run starts from its last sealed change only when that run is in the same workspace and did not merge. |
| `--revert <run-id>` | no | Records the run that this run reverts as `reverts` in the work item. That run must have merged in the same workspace. The workflow needs a `daggry/revert` step. See [Undo a merged change](/guide/how-to/undo-a-merged-change). |

On success the command prints the run ID and a newline, and nothing else. A run ID has the form `run-` followed by 16 hexadecimal digits.

```sh
daggry run --workflow project/issue_to_pr --workspace example/shop-web --item https://github.com/example/shop-web/issues/118
```

```text
run-0123456789abcdef
```

A run with no issue takes its objective from the command line.

```sh
daggry run --workflow project/fix_docs --workspace example/shop-web --objective "Correct the install steps in docs/setup.md."
```

A run reads its workflow and its project config from the baseline: the head of the default branch when the run's pod first starts. A file you have not committed and pushed is not part of the run.

The control plane refuses the run with a 400 and a reason when:

- the workspace is not a project: it is not a repository of the installation, it holds no `.daggry/project.yaml`, or the team config lists it in `exclude`;
- you cannot write to the workspace, or its `start` names groups and you are in none of them;
- `--revert` names a run that did not merge in this workspace;
- the request has neither an item nor an objective;
- the item is not in the form of a work item, or is not a work item of that workspace;
- the workflow does not load, and the reason names the load error. A check that only the first pod start can make, such as an image that cannot be resolved, ends an accepted run with `run-refused` instead: see [Start checks](/reference/workflow-rules#start-checks). To check that a specialist folder is found, see [Add the crew](/guide/how-to/set-up-a-project#add-the-crew);
- the workspace or the work item is not found where it is kept, such as the git host.

For `start`, see [defaults](/reference/team-config#defaults).

## `daggry status`

Prints the state of a run as one line of JSON.

```text
daggry status <run-id> --json
```

| Argument or flag | Required | Meaning |
|---|---|---|
| `<run-id>` | yes | The run to read. |
| `--json` | yes | The only output form. Without it, the command is a usage error. |

```sh
daggry status run-0123456789abcdef --json
```

```json
{"state":"waiting","attempts":[{"job":"main","n":1,"state":"waiting"}],"steps":[{"step":"architect","state":"waiting"},{"step":"test_writer","state":"blocked"},{"step":"dev","state":"blocked"},{"step":"open","state":"blocked"}],"waiting_for":"approval","asking":{"id":"plan-2","digest":"3f6e1b7a90c2d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d"},"spend":340,"unit":"cent"}
```

| Field | Type | Meaning |
|---|---|---|
| `state` | string | The run state. See [States and reasons](/reference/api#states-and-reasons). |
| `attempts` | array | Every pod start of the run, oldest first, as `{job, n, state}`. A new entry is a new pod after the earlier one was lost or ended with an `error`. It is not an attempt of a step, which the `attempts` key of a workflow counts. |
| `steps` | array | One `{step, state}` for each step of the workflow, in the derived order. The state is one of `blocked`, `ready`, `running`, `validating`, `waiting`, `passed`, `stale` and `failed`. See [The resolved view](/reference/workflow-rules#the-resolved-view). |
| `waiting_for` | string or null | The reason a person is needed: `approval`, `answer`, `stuck`, `input` or `merge`. Always present, and `null` unless `state` is `waiting`. See [States and reasons](/reference/api#states-and-reasons). |
| `asking` | object or null | `{id, digest}` of the version that a person is asked about: the digest to give to `daggry approve --digest`. `null` unless a person is asked: `waiting_for` is `approval` or `stuck`. |
| `spend` | integer | What the run has spent so far, in `unit`. Daggry seals a [`usage`](/reference/kinds#daggry-observation) observation for each try, and this is their sum. |
| `unit` | string | The label of `limits.unit`. Absent where the team sets none. |
| `trigger` | string | The name of the trigger that started the run. Absent for a run that `daggry run` started. |
| `workspace` | string | The repository the run works on, `owner/name`. |
| `workflow` | string | The reference of the workflow the run follows. |
| `reason` | string | Why a run is `failed` or `stopped`: the event that ended it, such as `attempts-exhausted`, `spend-exceeded`, `parking-expired`, `run-timeout` or `run-refused`, with its reason where it has one (`attempts-exhausted:code`, `run-refused:image-unresolved`). Absent otherwise. |

A run that belongs to another team reads as `unknown run`.

## `daggry runs`

Lists the runs of your team, newest first. Use it to find a run id.

```text
daggry runs [--state <state>] [--workspace <workspace>] [--trigger <name>] [--since <date>] [--item <item>] [--json]
```

| Flag | Meaning |
|---|---|
| `--state <state>` | Only runs in this state. |
| `--workspace <workspace>` | Only runs on this repository, `owner/name`. |
| `--trigger <name>` | Only runs that this trigger started. |
| `--since <date>` | Only runs accepted on or after this ISO date. |
| `--item <item>` | Only runs for this work item, such as an issue URL. |
| `--json` | One JSON object for each run, with `run`, `state`, `reason`, `workspace`, `workflow`, `trigger`, `spend`, `pull_request` and `started`. |

Without `--json`, each line holds these columns: the run id, the workspace, the trigger, the state, the reason, the spend and the pull request.

## `daggry logs`

Lists the sealed records of a run, in the order of the evidence trail.

```text
daggry logs <run-id>
```

Each line has this form:

```text
<time> <kind> <id> <producer> <digest-prefix> [<summary> [<summary>]]
```

| Part | Meaning |
|---|---|
| `<time>` | The time the record was sealed, in UTC. |
| `<kind>` | The artifact kind, such as `daggry/observation`. |
| `<id>` | The artifact ID. |
| `<producer>` | The identity that produced the artifact. |
| `<digest-prefix>` | The first 12 hexadecimal digits of the artifact's digest. |
| `<summary>` | A few words. For `daggry/observation`, the `event`, then the `path` or `step`, and for a failure the `reason` as a third word. For `daggry/measurement`, the `label`, the `revision` and the `outcome`. For `daggry/verdict`, the `validator` and the `outcome`. For `daggry/approval`, the ID of what was approved, then `superseded-by:<id>` when a later version of that kind is sealed. Other kinds print none. |

```sh
daggry logs run-89abcdef01234567
```

```text
2026-12-01T09:00:02Z daggry/work_item work-item control c94c24f1751a
2026-12-01T09:00:03Z daggry/run_lock run-lock control 7d3b0c91a4e2
2026-12-01T09:04:40Z daggry/spec spec-1 control 2019b48c668e
2026-12-01T09:04:40Z daggry/plan plan-1 control 5be08f3a17c4
2026-12-01T09:20:11Z daggry/approval approval-1 control 77c0d41e9a02 spec-1 superseded-by:spec-2
2026-12-01T09:20:15Z daggry/input input-1 control 3f6e1b7a90c2
2026-12-01T09:31:07Z daggry/spec spec-2 control 8a31f0c5d7e4
2026-12-01T09:31:07Z daggry/plan plan-2 control b17d4e02c9a6
```

The values are illustrative. They are from a run of the workflow `feature_in_the_open`, whose first step produces a spec and a plan. The approval names `spec-1`, and a later try sealed `spec-2`, so the approval is shown as superseded: nobody has approved `spec-2`. See [Superseded approvals](/reference/evidence-trail#superseded-approvals). The run's logs also hold the tail of each command's output. `daggry logs` prints it under the measurement of that command, indented by two spaces: read a failing test there. The summary is a hint and can gain words. Only the kind and the ID are stable. For the ID of each kind, see [Artifact kinds](/reference/kinds#who-seals-what).

## `daggry show`

Prints one record of a run in full. Use it to read what a person said and which phrase Daggry read as a yes.

```text
daggry show <run-id> <record-id>
```

The command prints the record's kind and id, then one `name: value` line for each field the record has, and then the full body of the record, whatever its kind. For an approval it prints the author's login, the route, the validator, the group, the digest, `replied_at`, `posted_at`, the phrase that was cited and what was understood. A field the record lacks is not printed.

```sh
daggry show run-89abcdef01234567 approval-3
```

```text
approval-3 (daggry/approval)
author:      github:4411 (anna)
route:       reply
validator:   project/maintainer
group:       maintainers
digest:      9c1e5a07d3b84f26a0e7c5d19b3f8a64e2d07c91b5a3f6e8d4c20a7b19e5f3d8
posted_at:   2026-12-01T09:19:02.411Z
replied_at:  2026-12-01T09:20:11.087Z
phrase:      "Looks good, go ahead."
understood:  approval of the plan
body:        { ... the full body of the record ... }
```

The values are illustrative. For an `input`, the `text` is printed in full in place of `phrase`.

## `daggry usage`

Prints what the team spent, for each project.

```text
daggry usage [--workspace <workspace>] [--by trigger|workflow]
```

| Flag | Meaning |
|---|---|
| `--workspace <workspace>` | Only this repository, `owner/name`. |
| `--by trigger` or `--by workflow` | Splits each amount by the trigger or by the workflow of the runs. |

Daggry sums the sealed `usage` records. The amounts are whole numbers in `limits.unit`.

## `daggry approve`

Says yes to a version that a run asks about. Give the digest of that version, so a yes binds to what you read.

```text
daggry approve <run-id> --digest <digest>
daggry approve <run-id> --unfreeze <path>
```

| Argument or flag | Required | Meaning |
|---|---|---|
| `<run-id>` | yes | The run that waits. |
| `--digest <digest>` | with a yes | The full digest of the version. Read it from the field `asking` of `daggry status`. |
| `--unfreeze <path>` | no | Opens one frozen path for the next attempt. The path can be one that is frozen, or a new path inside a frozen area. Valid while the run waits for a person or is parked. It takes no `--digest`. |

Each form prints nothing and exits with 0 on success. Without `--unfreeze`, what your yes does depends on what the run waits for.

| `waiting_for` | Your yes | What Daggry seals |
|---|---|---|
| `approval` | Approves the version that a person validator in a step's `approvals` is asked about. | An [approval](/reference/kinds#daggry-approval), bound to the digest you gave. It holds for that version only. |
| `stuck` | Grants a step that has used its attempts one more allowance. | An approval, bound to the digest of the version the step last failed on. |

The approval records the account in `DAGGRY_USER` as its author, `github:<id>`, with the channel `cli` and the route `command`. A yes counts only from a member of the group that is asked. Daggry checks that when it seals the yes, against the group as the run pinned it, and `daggry verify` checks it again. One member is enough. After a yes, the run continues in its pod.

`daggry approve` covers these cases. A run that waits with `answer`, `input` or `merge` needs a reply, a hand-in or a review through the thread: no command for these is defined yet. See [Open points](/roadmap#open-points).

With `--unfreeze <path>`, the command opens one frozen path for the next attempt, and Daggry seals an approval that names the run, the path and the file's digest, or an absent digest for a new path. The grant is open to a member of the group that is asked, or of `default_group`. See [Unfreeze grant](/reference/protected-paths#unfreeze-grant). You can also say yes, and open a path, in the thread of the run. See [Comments and approvals](/reference/conversation).

The control plane refuses the request, and seals nothing, in these cases.

| Refusal | Cause |
|---|---|
| `nothing waits for an approval` | The run does not wait for a yes: its `waiting_for` is not `approval` or `stuck`. |
| `not this run` | The run is not yours. |
| `the digest is not the version the run asks about` | `--digest` names an older or another version. Daggry never applies a yes to an older version. |
| `` `<path>` is not a frozen path `` | The path is not in the latest sealed set of frozen paths. |
| `--unfreeze applies only while the run waits or is parked` | `--unfreeze` when the run is neither waiting nor parked. |

The request is also refused when the kind the person validator is asked about has no sealed version yet.

## `daggry stop`

Stops a run, whatever channel it uses. Use it for a run that has no issue or pull request to close, and for any run you no longer want.

```text
daggry stop <run-id>
daggry stop --trigger <name>
```

The command prints nothing and exits with 0. The run ends `stopped`, and Daggry seals an `observation` with the event `run-stopped`, a `reason` and the caller as `as`. The trail stays, and a pull request that is open stays open as a draft. Stop works in every state that is not final, `queued` and `parked` included. A merge call that is in flight completes first, and then the run is `stopped`. You must be able to write to the workspace and, where its `start` names groups, be a member of one of them. A run that has ended is refused (`the run has ended`).

With `--trigger <name>`, the command stops every open run of that trigger at the moment of the call, queued ones included, with the reason `trigger-stopped`. It needs the team token, and it closes no pull request: a person closes the drafts. To also pause the trigger, set `enabled: false` in the team config. See [Triggers](/reference/team-config#triggers).

The `reason` is one of `stopped-by-person`, `label-removed`, `closed` and `trigger-stopped`. A wait that expires is a different record: the event `wait-expired`.

## `daggry team apply`

Loads a team config into the control plane. Run it each time the config changes.

```text
daggry team apply <file>
```

| Argument or flag | Required | Meaning |
|---|---|---|
| `<file>` | yes | Path to the team config, as YAML. The CLI reads it as UTF-8. |

Daggry validates the file, asks GitHub for each login and each repository, and checks each catalog digest: the commit must exist and load. It refuses on any error with a reason that names the key. On success it stores the resolved view, seals an `observation` with the event `team-applied` and prints the digest of the stored resolved team view. It applies to new runs only. See [Apply the config](/reference/team-config#apply-the-config).

## `daggry key rotate` {#daggry-key-rotate}

Makes a new signing key. Run it after a suspected leak of the key, or on a schedule you set.

```text
daggry key rotate
```

The command needs the team token. It prints the `key_id` of the new key and exits with 0. Daggry seals an `observation` with the event `key-rotated`, signed by the old key. It holds the new `key_id` and the new public key. The team token is the actor. Every later record is signed by the new key, and an earlier key that signs again fails `daggry verify`. Daggry keeps every public key, so `daggry verify` checks the whole trail. A verifier that trusts the old key follows the rotation, because the old key signed the record that names the new one. Run `daggry export` to get a key file with every public key. See [The signing key](/guide/how-to/deploy#the-signing-key).

## `daggry export`

Writes the evidence trail to a directory, so that `daggry verify` can check it without the control plane.

```text
daggry export [--run <run-id>] <dir>
```

With `--run <run-id>`, the command writes the entries that carry that run's id (`daggry/run`), in chain order, and the chain links between them. It leaves out the entries of other runs. It includes the `key-rotated` records up to the last entry of the run, so `daggry verify` can follow a rotation. The directory is created if it is missing, and must be empty. The command writes `chain.json`, the JSON object `{"entries": [<log entry>, ...]}` with a [log entry](/reference/envelope#log-entry) for every record of your team, or of the run, in chain order, the stored files in `blobs/` (each named by its digest) and `seal-key.pub` (the public key file: one line `<key_id> <public key>` for each key that signed an entry). On success it prints the number of entries and blobs.

## `daggry verify`

Verifies the evidence trail on your machine, and prints the digest of its newest entry.

```text
daggry verify
daggry verify --run <run-id>
daggry verify --dir <dir> --key <file>
daggry verify --head <digest>
```

| Flag | Meaning |
|---|---|
| `--run <run-id>` | Walks the entries that carry that run's id, in chain order. It checks the signature and the link of each entry against its own `prev`, which names the entry before it in the team's chain. Entries of other runs between two of them are not in the walk, and it cannot show that such an entry was dropped. |
| `--head <digest>` | The chain head that you kept from an earlier `verify`. The command fails when no entry of the trail has this link, which shows that the newest entries were cut off. It combines with `--dir`. |
| `--dir <dir>` | Reads a directory that `daggry export` wrote, and needs no variable and no network. |
| `--key <file>` | With `--dir`: the public key file to check the signatures against, in the form of `seal-key.pub`. Use a file that your team pinned earlier, not the one in the directory. Each entry is checked against the key with its `key_id`, taken from the file or from a `key-rotated` record that a trusted key signed. An entry whose `key_id` neither names comes up as `no public key for key id`. An entry that a retired key signs fails with `signed by a retired key`. Take the first pin on the day you install Daggry, because that first pin rests on trust alone. A key that you take from the control plane you are checking proves less. |

With no flag, the command checks the whole trail of your team. It checks the chain, the stored files, the lineage and who approved. For each step, see [How daggry verify walks the trail](/reference/evidence-trail#how-daggry-verify-walks-the-trail). On success the command prints these two lines and exits with 0:

```text
verified <n> entries, <m> blobs
head <digest>
```

`<digest>` is the head: the link of the newest entry that was checked. Keep it somewhere you trust, away from the cluster. Pass a kept head with `--head <digest>`: a trail that lacks that link was cut back or rewritten, so records that are dropped after the last head you kept are detectable. On a mismatch it prints a one-line reason to stderr and exits with 1. For the reasons and what each means, see [Verification errors](/reference/envelope#verification-errors). For the task, see [Verify a run](/guide/how-to/verify-a-run).

The command does not run a validator again and does not decide a verdict again. It is not `daggry inspect`, which reads one workflow file.

## `daggry recheck` {#daggry-recheck}

Runs validators on the last sealed change of a run that has ended, so you see what a new or a changed validator would have decided on old work. The validators are the ones of the current head of the default branch. The command starts no run and seals nothing, and its result is never evidence.

```text
daggry recheck <run-id> <reference>...
```

| Argument | Required | Meaning |
|---|---|---|
| `<run-id>` | yes | A run that has ended. |
| `<reference>...` | yes | One or more validators, as for [`daggry check`](#daggry-check). |

The command runs on your machine, like `daggry check`. It reads the change from the trail with the read token, takes the commit that the change names from the repository and runs the validators on that commit. It needs `DAGGRY_URL`, a token (the read token is enough) and read access to the repository. A limit on `files` or `lines` measures against the `base` of that change. It refuses the references that `daggry check` refuses, except such a limit. It prints the same lines as `daggry check`, and exits with 0 when every validator passes and with 1 when one does not.

```sh
daggry recheck run-0123456789abcdef project/tests project/lint
```

```text
tests: pass
lint: fail
  src/main.rs:12: unused variable `retries`
```

## `daggry --help`

`daggry --help` and `daggry <command> --help` print help to stdout and exit with 0. Help works with no environment variables set.

The CLI has no `--version` flag.

## Next steps

Next, read the API behind these commands in [HTTP API](/reference/api).
