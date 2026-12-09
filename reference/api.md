# HTTP API

The `daggry` CLI calls an HTTP API, and a tool of your own can call the same routes. Use the routes, fields, status codes and run states here to write a client or a script that starts or watches runs. If you only use the CLI, the [CLI reference](/reference/cli) is enough.

Five routes add to the evidence trail: `/v1/run` accepts a run and seals its work item (Daggry seals the run lock later, when the run's pod first starts), `/v1/approve` seals a person's yes as an approval bound to a digest, `/v1/stop` seals that a run was stopped, `/v1/tenant` seals that a tenant config was applied and `/v1/key-rotate` seals that the signing key changed. The other routes only read. Three of them serve the trail so that a client can verify it: `/v1/chain`, `/v1/blob` and `/v1/seal-key`.

## Conventions

Follow these conventions in every call.

- Every call is `POST <base-url><path>` with the request as a JSON body and `content-type: application/json`.
- A 2xx answer carries the response as JSON.
- A request refuses unknown fields. A response can gain fields, so a client ignores the ones it does not know.
- Byte fields are lowercase hexadecimal strings.
- A digest is a 64-digit lowercase hexadecimal string. Run ids and artifact ids are strings.

Every call carries a token in the `Authorization: Bearer <token>` header. The control plane stores only the SHA-256 hash of a token, and a token reaches one tenant only. Two tokens exist. The tenant token can call every route. The read token (`tokens.readToken` in the chart values) can call the routes that only read: `/v1/runs`, `/v1/status`, `/v1/show`, `/v1/logs`, `/v1/usage`, `/v1/chain`, `/v1/blob` and `/v1/seal-key`. Give the read token to people who watch runs. A call that the read token cannot make answers 401.

Send a raw call like this. The values are illustrative.

```text
POST <DAGGRY_URL>/v1/status
authorization: Bearer <tenant-token>
content-type: application/json

{"run":"<run-id>"}
```

```json
{"state":"running","attempts":[],"waiting_for":null}
```

## Status codes

| Status | Meaning |
|---|---|
| 200 | The call succeeded. The body is the response. |
| 400 | A well-formed request that the control plane refuses. The body is the reason as text. |
| 401 | A missing or malformed credential, or a wrong token. The body is `unauthenticated`. |
| 500 | A server fault. The body is empty. |

A client treats any 4xx as a refusal. It treats a 5xx as a failure that it can retry. A run of another tenant reads as `unknown run`.

## Routes

Send a token with every route. The tenant token calls them all. The read token calls only the routes that [Conventions](#conventions) lists.

| Path | Request body | Response body | Used by |
|---|---|---|---|
| `/v1/run` | run request | run response | `daggry run` |
| `/v1/runs` | runs request | runs response | `daggry runs` |
| `/v1/status` | status request | status report | `daggry status` |
| `/v1/show` | show request | show response | `daggry show` |
| `/v1/inspect` | inspect request | inspect response | `daggry inspect` |
| `/v1/approve` | approve request | accepted | `daggry approve` |
| `/v1/stop` | stop request | accepted | `daggry stop` |
| `/v1/logs` | logs request | log entries | `daggry logs` |
| `/v1/usage` | usage request | usage report | `daggry usage` |
| `/v1/tenant` | tenant request | tenant response | `daggry tenant apply` |
| `/v1/chain` | chain request | log entries | `daggry verify`, `daggry export` |
| `/v1/blob` | blob request | blob response | `daggry verify`, `daggry export` |
| `/v1/key-rotate` | none | key-rotate response | `daggry key rotate` |
| `/v1/seal-key` | seal-key request | seal-key response | `daggry verify`, `daggry export` |

Each body has these fields.

| Body | Fields |
|---|---|
| run request | `workflow` (string, a reference, such as `project/issue_to_pr` or `org/issue_to_pr`), `workspace` (string), `item` (string, what names the work item), `objective` (string, the objective as text), `as` (string, the GitHub login that starts the run), `urgent` (boolean, optional), `after` (string, optional, the id of an earlier run that this one follows), `revert` (string, optional, the id of a merged run that this one reverts). At least one of `item` and `objective`. |
| run response | `run` (the run id) |
| status request | `run` |
| runs request | `state` (optional, a state), `workspace` (optional, `owner/name`), `trigger` (optional, a trigger name), `since` (optional, an ISO date), `item` (optional, a work item URL) |
| runs response | `runs` (array of `{run, state, reason, workspace, workflow, trigger, spend, pull_request, started}`, newest first, where `started` is the ISO time the run was accepted, `trigger` is absent for a run a client started, `reason` is absent unless the run is `failed` or `stopped`, `spend` is a whole number in `unit` and `pull_request` is the URL, absent until one is opened) |
| show request | `run`, `record` (the id of a record of the run) |
| show response | `kind`, `body` (the full body of the record, for every kind) and, for an approval, `author` (the login at the time), `route`, `validator`, `group`, `digest`, `replied_at`, `posted_at`, `cited` (the phrase that was read as a yes, if any) and `intent_read` (what was understood). For an input, `author` and `text` |
| status report | `state` (a state), `workspace`, `workflow`, `reason` (the reason a run failed or stopped, absent otherwise), `attempts` (array of `{job, n, state}`, one for each pod start of the run, where `n` is a number), `steps` (array of `{step, state}`, one for each step, in the derived order), `waiting_for` (a reason or `null`), `asking` (`{id, digest}` of what the run asks a person about, or `null`), `spend` (a whole number in `unit`, what the run has spent so far), `unit` (the label of `limits.unit`, absent where the tenant sets none), `trigger` (the name of the trigger that started the run, absent for a run a client started) |
| approve request | `run`, `digest` (string, the digest of the version, or `null` with `unfreeze`), `unfreeze` (string path or `null`), `as` (string, the GitHub login that the yes is recorded for) |
| stop request | `run` or `trigger` (one of the two: a run id, or a trigger name to stop every open run of that trigger at the moment of the call, queued ones included; a pull request stays open), `as` (string, the GitHub login that stopped the run) |
| accepted | no fields |
| inspect request | `workflow` (string, the text of the workflow file) |
| inspect response | `view` (string, the part of the resolved view that depends on the tenant config, as the CLI prints it) |
| logs request | `run` |
| usage request | `workspace` (string, `owner/name`, or absent for every project), `by` (`trigger` or `workflow`, optional: split each amount) |
| usage report | `unit` (string, absent where the tenant sets none), `usage` (array of `{workspace, amount}`, one for each project, where `amount` is a whole number; with `by`, each entry also has `trigger` or `workflow`) |
| tenant request | `config` (string, the tenant config as YAML) |
| tenant response | `digest` (string, the digest of the config), `view_digest` (string, the digest of the stored resolved view), `changes` (array of strings, as sealed, one set for every top-level key), `view` (the resolved view, with the missing requirement of each repository). |
| chain request | `run` (string, optional). Absent: the whole trail. `daggry export --run <run-id>` sends it. |
| log entries | `entries` (array of [log entries](/reference/envelope#log-entry)). The `/v1/chain` call answers with your tenant's whole evidence trail, or with the entries of one run, in chain order. Each entry carries its `prev` and its `parents`, so a client can walk both orders. The `/v1/logs` call also answers with `tails`, a map from the id of a measurement to the tail of the output of its command. See [The evidence trail](/reference/evidence-trail). |
| blob request | `digest` (a blob, such as the resolved view that `view_digest` names) |
| blob response | `bytes` (hex) |
| key-rotate response | `key_id` (the id of the new signing key). The tenant token is required: the read token cannot call the route. |
| seal-key request | `key_id` (any key that signed an entry, current or earlier) |
| seal-key response | `key_id`, `public_key` (64 hexadecimal digits, an Ed25519 public key of 32 bytes) |

A client accepts a status report with `waiting_for` missing as `null`.

The run request names a workflow and never carries its text. The control plane reads the file from the baseline of the workspace, or from a catalog at its pinned digest, and the caller must be able to write to the workspace and, where the workspace's `start` names groups, be a member of one. An `urgent` run goes first among the runs that wait. An `after` run records the earlier run as `related`, with `related_revision` when it merged, and starts from its last sealed change only when that run is in the same workspace and did not merge. A workspace that is not a project is refused: the reason is `unknown-repository` when the installation lacks the repository, and the other causes are listed under [`daggry run`](/reference/cli#daggry-run). See [Where a workflow comes from](/reference/workflow-rules#where-a-workflow-comes-from).

## States and reasons

A run has one of seven states, written in lowercase. Each entry of `attempts` in a status report has one of the same seven.

<RunStates />

A run is open until it reaches `succeeded`, `failed` or `stopped`. The repository lock and the `concurrency` slot of a trigger are held only while a run is `running`. A run exists from the moment it is accepted, and its first record is the work item. This table lists every state, how a run enters it and why.

| State | Meaning |
|---|---|
| `queued` | No step is running. The run waits for the repository lock, for a `concurrency` slot or for a free place under `limits.max_jobs`. Urgent runs start first, then runs that resumed, in the order they resumed, then runs in the order they were accepted. The lower repository id goes first at one tick. A `queued` run pins nothing. |
| `running` | A step is running, or an effect is being applied. Daggry sealed the run lock when the run's pod first started, and the run holds the repository. A merge that waits for required status checks is `waiting`, not `running`. |
| `waiting` | A person is needed, or required status checks are running. `waiting_for` names the reason. No runner works during a wait, and the run holds neither the repository nor a slot. |
| `parked` | The work waits for something that is not a person: an engine that does not answer. The run holds nothing and keeps its place. See [Parked](#parked). |
| `succeeded` | Final. Every step has passed. |
| `failed` | Final. The run ended with `attempts-exhausted`, `spend-exceeded`, `parking-expired`, `run-timeout`, `run-refused`, `head-changed` or `base-conflict`. A repository that is removed from the installation ends its open runs with `attempts-exhausted` and the reason `failed`. |
| `stopped` | Final. A person stopped the run, a removed label, a closed issue or a stopped trigger stopped it, or a wait for a person expired. |

| From | To | Cause |
|---|---|---|
| (accepted) | `queued` | A trigger or `daggry run` started the run. An urgent run goes first among the runs that wait. |
| `queued` | `running` | The repository lock, a slot and a free place for its pod are available. Daggry seals the run lock and starts the pod. |
| `queued` | `failed` | A check at the first pod start refuses the run, and Daggry seals `run-refused` with the reason. See [Start checks](/reference/workflow-rules#start-checks). |
| `running` | `waiting` | A step needs a person, or the merge step waits for required status checks. The run releases the repository lock and its slot, and keeps its pod. |
| `running` | `parked` | No engine answers after `jobs.maxAttempts` pod starts. Daggry seals `run-parked`. |
| `running` | `succeeded` | Every step has passed. |
| `running` | `failed` | `attempts-exhausted` (with the reason `failed` or `code`), `spend-exceeded`, `head-changed`, `base-conflict` or a pass of `limits.run_timeout`. The reason `failed` also covers a command step that exits non-zero, a run that uses up `jobs.maxAttempts` pod starts, and an `error` after the last start. |
| `waiting` | `queued` | A yes, a reply, a grant or the end of a check wait arrives. The run resumes in the order of resumption and keeps its run lock. |
| `parked` | `queued` | The engine answers again. The run resumes in the order of resumption and keeps its place. See [Queue](/reference/workflow-rules#queue). |
| `parked` | `failed` | `jobs.parkingTimeoutSeconds` passes, and Daggry seals `parking-expired`. |
| `waiting` | `failed` | The run passes `limits.run_timeout`, and Daggry seals `run-timeout`. The control plane checks the limit at each poll, so no runner is needed. |
| `waiting` | `stopped` | The wait expires. Daggry seals `wait-expired`. |
| `queued`, `running`, `waiting`, `parked` | `stopped` | A stop. See the rules below. |

Four rules complete the table.

- **Stop works in every state that is not final.** `daggry stop` ends a `queued`, `running`, `waiting` or `parked` run. A merge call that is in flight completes first, then the run is `stopped`. Daggry seals `run-stopped` with a `reason` from a closed list: `stopped-by-person`, `label-removed`, `closed` or `trigger-stopped`. A wait that expires seals `wait-expired` instead. A stopped run leaves its draft pull request open.
- **The `wait` timer pauses while a run is parked.** It runs again when the run is `waiting`.
- **`--unfreeze` is valid while a run waits or is parked.** See [`daggry approve`](/reference/cli#daggry-approve).
- **An apply of the tenant config during a run changes nothing for it.** The run keeps its pinned view.

A waiting run reports one of six values in `waiting_for`.

| `waiting_for` | The run waits because | What continues it |
|---|---|---|
| `approval` | A step has reached a person validator in its `approvals`. | A yes from a member of the group that is asked: the validator's `group`, or the `default_group` for a forced approval. Any other reply from that group sends the work back. See [A person validator](/reference/validators#a-person-validator). |
| `answer` | An agent asked a question. | A reply from a member of the group that is asked. See [Questions from an agent](/reference/conversation#questions-from-an-agent). |
| `stuck` | A step has used its attempts, and the step's `approvals` name a person. | A grant of one more allowance. See [Bounds](/reference/workflow-rules#bounds). |
| `input` | The workflow starts with a run input, such as a spec, that nobody has handed in yet. | A member of a group the run pinned hands it in, through the thread. No command for it is defined yet: see [Open points](/roadmap#open-points) and [File shape](/reference/workflow-schema#file-shape). |
| `workflow` | A model wrote the workflow file, and the tenant requires a person's yes to it. | A yes to the digest of the file. See [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes). |
| `merge` | Required status checks are running, or the repository's own rules stop the merge and Daggry cannot remove the cause. | The checks end, the cause is removed, or the group replies. See [Effects](/reference/platform#effects). |

A wait does not last for ever. When the wait expires, the run ends `stopped`. For the defaults, see [Defaults](/reference/platform#defaults). `wait-expired` is an `observation` event of the step, and the step is optional in it.

### Parked

A parked run waits for something that no person can answer: the provider of an engine, and every engine in its `fallback`, does not answer. Causes are a network failure, a 5xx answer, a rate limit, or a credential that is expired or refused. Daggry seals an `observation` with the event `engine-unavailable`.

The run continues when an engine answers. A credential that expired needs a person to replace the secret first. After `jobs.parkingTimeoutSeconds` the run ends `failed` with `parking-expired`. `daggry stop` ends it `stopped`.

::: details Steps, pods and the two meanings of "attempt"
A run state says nothing about a single step. Each step has a state of its own: `blocked`, `ready`, `running`, `validating`, `waiting`, `passed`, `stale` or `failed`. See [The resolved view](/reference/workflow-rules#the-resolved-view).

A run has one job and one pod. `attempts` in a status report lists the pod starts of the run: a new entry is a new pod, after the earlier one was lost or ended with an `error`. See [Pod starts](/reference/workflow-rules#pod-starts). An attempt of a step is something else: one try of an agent step, counted against `attempts` in the workflow. A pod start is never an attempt of a step.
:::

## Next steps

Next, install Daggry with the [Helm chart values](/reference/helm-chart).
