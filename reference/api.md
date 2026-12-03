# HTTP API

*Reference*

The `daggry` CLI calls an HTTP API, and a tool of your own can call the same routes. This page lists the routes, their request and response fields, the status codes and the run states. Read it if you write a client or a script that starts or watches runs. If you use the CLI, the [CLI reference](/reference/cli) is enough.

Two routes add to the evidence trail: `/v1/run` seals a run lock and the work item, and `/v1/approve` seals a person's yes as an approval bound to a digest. Three routes serve the trail so that a client can verify it: `/v1/chain`, `/v1/blob` and `/v1/seal-key`.

## Conventions

Every call follows these conventions.

- Every call is `POST <base-url><path>` with the request as a JSON body and `content-type: application/json`.
- A 2xx answer carries the response as JSON.
- A request refuses unknown fields. A response can gain fields, so a client ignores the ones it does not know.
- Byte fields are lowercase hexadecimal strings.
- A digest is a 64-digit lowercase hexadecimal string. Run ids and artifact ids are strings.

Every call carries your tenant token in the `Authorization: Bearer <tenant-token>` header. The control plane stores only the SHA-256 hash of the token, and a token reaches one tenant only.

A raw call looks like this. The values are illustrative.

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

The table lists the status codes.

| Status | Meaning |
|---|---|
| 200 | The call succeeded. The body is the response. |
| 400 | A well-formed request that the control plane refuses. The body is the reason as text. |
| 401 | A missing or malformed credential, or a wrong token. The body is `unauthenticated`. |
| 500 | A server fault. The body is empty. |

A client treats any 4xx as a refusal. It treats a 5xx as a failure that it can retry. A run of another tenant reads as `unknown run`.

## Routes

The first table lists the routes, which all take the tenant token. The second table lists the fields of each body.

| Path | Request body | Response body | Used by |
|---|---|---|---|
| `/v1/run` | run request | run response | `daggry run` |
| `/v1/status` | status request | status report | `daggry status` |
| `/v1/approve` | approve request | accepted | `daggry approve` |
| `/v1/logs` | logs request | log entries | `daggry logs` |
| `/v1/chain` | none | log entries | `daggry verify` |
| `/v1/blob` | blob request | blob response | `daggry verify` |
| `/v1/seal-key` | seal-key request | seal-key response | `daggry verify` |

Each body has these fields.

| Body | Fields |
|---|---|
| run request | `workflow` (string, the name of the workflow: a bare name for a file of the workspace, such as `issue_to_pr`, or a published name, such as `issue_to_pr@2`), `workspace` (string), `item` (string, what names the work item), `objective` (string, the objective as text). At least one of `item` and `objective`. |
| run response | `run` (the run id) |
| status request | `run` |
| status report | `state` (a state), `attempts` (array of `{job, n, state}`, one for each try of each job, where `n` is a number), `waiting_for` (a reason or `null`), `trigger` (the name of the trigger that started the run, absent for a run a client started) |
| approve request | `run`, `unfreeze` (string path or `null`) |
| accepted | no fields |
| logs request | `run` |
| log entries | `entries` (array of [log entries](/reference/envelope#log-entry)). The `/v1/chain` call answers with your tenant's whole evidence trail. Each entry carries its `prev` and its `parents`, so a client can walk both orders. See [The evidence trail](/reference/evidence-trail). |
| blob request | `digest` |
| blob response | `bytes` (hex) |
| seal-key request | `key_id` |
| seal-key response | `key_id`, `public_key` (64 hexadecimal digits, an Ed25519 public key of 32 bytes) |

A client accepts a status report with `waiting_for` missing as `null`.

The run request names a workflow and never carries its text. The control plane reads the file from the baseline of the workspace, or from a catalog at its pinned digest, and the caller must be a member of a group in the workspace's `start` list. See [Where a workflow comes from](/reference/workflow-rules#where-a-workflow-comes-from). `daggry check` has no route in the table: it reads a file on your machine, and how it reaches the loader is an [open point](/roadmap#open-points).

## States and reasons

A run has one of seven states, written in lowercase. Each entry of `attempts` in a status report has one of the same seven.

<RunStates />

The diagram groups the seven states: two while the run works, two while it waits and three once it has ended.

| State | Meaning |
|---|---|
| `queued` | The run is accepted and no job has started. |
| `running` | A job is running. A run never reads `queued` again. |
| `waiting` | A person is needed. `waiting_for` names the reason. No runner works during a wait. |
| `parked` | A limit is reached, and the work waits for it to reset. |
| `succeeded` | Terminal. Every step has passed. |
| `failed` | Terminal. The run failed. |
| `stopped` | Terminal. A person stopped the run, for example by removing the label that started it or by closing the issue, or a wait for a person expired. |

The table lists the five values of `waiting_for`.

| `waiting_for` | The run waits because | What continues it |
|---|---|---|
| `approval` | A step has reached an approver in its `approvals`. | A yes from a member of the group that is asked. Any other reply from that group sends the work back. See [Approvers](/reference/approvals#approvers). |
| `answer` | An agent asked a question. | A reply from a member of a group the run pinned. See [Questions from an agent](/reference/conversation#questions-from-an-agent). |
| `stuck` | A step has used its attempts, or an agent its turns, and the step's `approvals` name a person. | A grant of one more allowance. See [Bounds](/reference/workflow-rules#bounds). |
| `input` | The workflow starts with a run input, such as a spec, that nobody has handed in yet. | A member of a group the run pinned hands it in, through the thread. No command for it is defined yet: see [Open points](/roadmap#open-points) and [File shape](/reference/workflow-schema#file-shape). |
| `workflow` | A model wrote the workflow file, and the tenant requires a person's yes to it. | A yes to the digest of the file. See [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes). |

A wait does not last for ever. The run reminds the people it asked, and when the wait expires, the run ends `stopped`. Where the tenant sets no limit, the reminder comes after 172800 seconds (2 days) and the stop after 1209600 seconds (14 days). See [limits](/reference/tenant-config#limits).

::: details Steps, jobs and the two meanings of "attempt"
A run state says nothing about a single step. Each step has a state of its own: `blocked`, `ready`, `running`, `judging`, `waiting`, `passed`, `stale` or `failed`. See [The resolved view](/reference/workflow-rules#the-resolved-view).

A job is a group of steps that share one runner, and a run is one job by default. `attempts` in a status report counts the tries of a job: a new entry is a retry of the job, when a new runner takes over after a crash. An attempt of a step is something else: one try of an agent step, counted against `attempts` in the workflow. A retry of a job is never an attempt of a step.
:::

## Next steps

The list names the pages to read next.

- For the commands built on these routes, see the [CLI reference](/reference/cli).
- For the workflow that a run names, see the [Workflow file](/reference/workflow-schema).
