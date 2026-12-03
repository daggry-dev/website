# Comments and approvals

*Reference*

You work with a run where you already work: in one thread, on the issue and then on the pull request, or on the command line. This page lists who Daggry listens to, how it reads a reply, what a reply does, what Daggry posts and what starts and stops a run. Read it when you set up a project, or when you need to know exactly when a comment counts.

A comment is a claim until Daggry seals it. Daggry checks who wrote it, then seals it as an `input`, or as an `approval` bound to the digest of what was approved. The evidence trail therefore holds the whole conversation and shows which person said yes to which version.

<IssueThread />

The diagram shows the thread of one run: a spec from a specialist, a reply that is not a yes, a new spec, an approval and a question on the issue, then a comment on the pull request from a person who can write but cannot approve, and a comment that is ignored. Beside each comment it names the record Daggry seals.

The examples on this page are illustrative. They use `issue_to_pr`, the workflow in [A worked example](/reference/workflow-schema#a-worked-example).

## One thread for each run

A run has one conversation, and you can say something in it at any time, not only when the run asks. Where the thread lives is a channel. The table lists the two channels.

| Channel | The thread | How you reply |
|---|---|---|
| `github-issue` | The issue, then the pull request. | A comment, a review or a thumbs-up. |
| `cli` | The run, read with `daggry status` and `daggry logs`. | `daggry approve`, which says yes. See [CLI](/reference/cli). |

On the channel `cli` you can say yes, and no more: no command is defined yet for a reply that is not a yes, for an answer to an agent's question or for a run input. See [Open points](/roadmap#open-points).

A workflow never names a channel. The project config does, in `conversation`.

```yaml
# .daggry/project.yaml (excerpt)
conversation:
  via: [github-issue, cli]
```

The table lists the rules for channels.

| Rule | Detail |
|---|---|
| Which channels | The channels in `via`. Each must be one the tenant allows in `conversation.allowed`. See [Tenant config](/reference/tenant-config#conversation). |
| A trigger's channels | A trigger can name its own channels for the runs it starts, in place of the project's. See [Triggers](/reference/tenant-config#triggers). |
| The place of record | The first channel in `via`. |
| A scheduled run | It has no issue to start from. On the channel `github-issue`, Daggry opens an issue for each scheduled run, with the objective as its text, and the run reports and asks there. |
| The other channels | They mirror the place of record: Daggry posts there too, and you can reply there. |
| Daggry's own posts | Never input, on any channel. |
| Two replies on two channels | The first one sealed wins. |

Four rules hold on every channel.

- **Everything a person says is kept.** Daggry seals each comment as an `input` when it arrives. The specialist that works next reads it. A specialist that is working reads it when its try ends. The next version of the spec, the plan or the change names the input as a parent, so the trail shows which words led to which version.
- **An agent can ask.** See [Questions from an agent](#questions-from-an-agent).
- **A step that lists an approver asks for a yes.** When everything listed before the approver has passed, Daggry posts what is to be approved and waits. See [A reply is a yes or it is input](#a-reply-is-a-yes-or-it-is-input).
- **An edit to the issue is input too.** It is sealed like a comment by the person who made it. The objective that Daggry sealed at the start stays as it was.

## Who Daggry listens to

Anyone can comment on an issue, so Daggry checks who wrote each comment before it seals anything, and stamps each input with a `tier`. The table lists the four tiers.

| `tier` | Who | Checked how | Can |
|---|---|---|---|
| `approver` | A member of a group the run pinned, who can write to the repository. | Their identity on the channel, against the people and groups in the run lock. The write permission, for every comment. | Approve when their group is asked. Answer an agent's question, open a frozen path and hand in a run input. Start a run when their group is in the workspace's `start` list. |
| `writer` | Anyone else who can write to the repository. | The write permission, for every comment. | Be heard. Never approve. |
| `specialist` | An agent that posts in the thread. | The step that ran it. | Inform. Never approve. |
| `code` | Daggry itself, for example with the reason a merge failed. | Nothing to check: no agent can write it. | Inform the next step. |

A comment from anyone else, or from a bot, is ignored. It is sealed as nothing, so no specialist ever reads it.

People and groups live in the [Tenant config](/reference/tenant-config#people-and-groups). A workflow lists an approver, the project config binds that name to a group, and any one member of the group can say yes. See [Approvers](/reference/approvals#approvers). Three rules protect the answer to "who said yes".

- **The run pins the groups.** A run pins the groups and their members in its run lock when it starts. A person added later can approve in new runs only, and `daggry verify` checks every approval against the pinned groups.
- **Daggry knows a person by their identity on the channel.** It uses the identity the tenant config holds for them under the first segment of the channel's name: `github` for the channel `github-issue`. A GitHub identity is a numeric id, which does not change when someone renames an account.
- **No agent can pass as a person.** On GitHub, an agent's token is the token of Daggry's own GitHub App, so nothing an agent writes can approve.

## A reply is a yes or it is input

When a step reaches an approver, Daggry asks the group in the thread and waits. You never need a keyword: a reply is a yes, or it is input. The table lists what each reply does.

| The reply | Daggry seals | Then |
|---|---|---|
| A yes from a member of the group that is asked | An `approval`, with the person, the channel, the approver and the digest of the version. | The entry of `approvals` has passed. One member is enough. |
| Anything else from a member of that group | An `input`, with the reply as written. | The reply is a request for rework. See [What a reply that is not a yes does](#what-a-reply-that-is-not-a-yes-does). |
| A yes to an older version | Nothing is applied. | Daggry replies with the current version. |
| Anything from another person who can write to the repository | An `input`. | The specialist that works next reads it. It moves nothing, and it never approves. |

Every approval is bound to a digest, so it holds for one version only. A new version starts as not approved, and the approval of the earlier version stays in the trail, shown as superseded. See [Superseded approvals](/reference/evidence-trail#superseded-approvals). An approver that is listed on two steps is asked on both. Only a person's act creates an approval. A specialist, a person outside the group and code never can.

### How Daggry reads a yes

An approval is unambiguous where it can be. The table lists the ways a member of the group says yes.

| The person | Daggry |
|---|---|
| Adds a thumbs-up to the request | Seals an `approval`. |
| Submits an approving review on the pull request | Seals an `approval`. |
| Writes a clear yes, such as "Looks good, go ahead" | Reads the words, seals an `approval` with the phrase it read, and replies with what it understood: "Read as approval of the plan." |
| Runs `daggry approve <run-id>` | Seals an `approval`. |

Reading words is the one place where a model decides what a person meant. It can only fail safe: when Daggry is not sure, it seals an `input` and asks again, and the run never continues on a guess.

A frozen file opens the same way. An agent that believes one is wrong asks and names the path, and a yes in the thread from a member of a group the run pinned opens that one path for the next attempt. From the command line, the run must be waiting for a person; whether the two differ on purpose is an [open point](/roadmap#open-points). See [Unfreeze grant](/reference/protected-paths#unfreeze-grant).

## What a reply that is not a yes does

A reply from the group that is asked, other than a yes, sends the work back to the step that produced the version in question. So you can always ask a question or ask for a change without ending a run. The agent of that step gets your reply and does one of two things.

| The agent | Counts as | Then |
|---|---|---|
| Seals a new version | One attempt of the step, against its `attempts`. | Everything in the step's `approvals` runs again on the new digest, and the group is asked about the new version. |
| Answers in the thread, with no new version | One turn, against the approver's `turns`. | The run keeps waiting for the group. |

A turn costs no attempt. `turns` is set on the approver's entry and is at most the tenant's `limits.turns`. An agent that has used its turns is stuck: the run waits, with `waiting_for: stuck`, and asks one question: grant one more allowance, or stop.

Two cases have no agent that can take the reply. The reply is then only input.

| The case | What happens |
|---|---|
| A command step made the version, and no agent step comes before it | The reply is sealed as input, and the wait continues until a yes, a stop or the wait limit. |
| The kind is closed, as the change is after a merge | The reply is sealed as input. After a merge, a change of mind needs a new run. |

A reply can arrive late. In `issue_to_pr`, a reply at `merge` that is not a yes goes back to `dev`, the step that made the change. `open` and `code_review` had used the old change, so they run again, and `merge` then asks about the new digest. For the full rules, see [Rework](/reference/workflow-rules#rework) and [Stale steps](/reference/workflow-rules#stale-steps).

## Questions from an agent

An agent sometimes needs something only a person knows. Any agent step can ask: the specialist posts a question in the thread, and the run waits, with `waiting_for: answer`. The table lists the rules.

| Rule | Detail |
|---|---|
| Who can answer | Any member of a group the run pinned. |
| The question | Seals nothing. |
| The answer | Sealed as an `input`. The work continues with it, and the next version names it as a parent. |
| A reply by an agent | An agent causes an input when it posts in the thread, tier `specialist`. The one exception is a question that makes the run wait, which seals nothing. |

A review that later steps use is not a comment. A reviewing step produces it as a kind of its own, such as `review`, and Daggry seals it like any other work. See [Extension kinds](/reference/kinds#extension-kinds).

## What Daggry posts

Daggry keeps the thread readable. The table lists what it posts.

| When | The comment |
|---|---|
| A step ends | A short status line: the step, the specialist and a link to the sealed records. |
| An agent asks, or a step reaches an approver | The question, or what is to be approved. |
| A pull request is opened | The pull request opens as a draft, with a description written from the plan and the trail: the criteria as a checklist, a link to the trail and `Closes #<n>`. It stays a draft until the approvals before the merge pass. |
| A step runs again because an earlier step was reworked | That the step is stale, and the version that caused it. |
| A step has used its attempts and waits | What is unfinished, and one question: grant one more allowance, or stop. |
| A wait reaches the reminder | A reminder to the group that is asked. |
| A run waits, ends, fails or stops | The state and the reason. |

Daggry never posts a credential, a secret, an environment value or a raw transcript of an agent's session. The comments are a convenience. A comment that someone edits or deletes later changes nothing that was sealed.

## Starting, waiting and stopping

The table lists the rules that keep runs from piling up or hanging. For the numbers and where each is set, see [Bounds](/reference/workflow-rules#bounds).

| Rule | Detail |
|---|---|
| Who can start | A label starts a run only when a member of a group in the workspace's `start` list applied it. Otherwise Daggry says so in one comment and does nothing. The same holds for `daggry run`. See [projects](/reference/tenant-config#projects). |
| One run for each issue | While a run is active, applying the label again does nothing. |
| Starting again | When a member of a `start` group applies the label again after a run stopped or failed, a new run starts at the first step of the workflow. It works from the last sealed change of the earlier run and links to the earlier trail. |
| Redoing the spec or the plan | A reply returns to the step that made the version in question, and never further back. If the pull request shows that the spec or the plan was wrong, remove the label to stop the run, and apply it again. |
| A run input | A workflow can start with a kind that a person hands in, such as a spec. The run waits, with `waiting_for: input`, until a member of a group the run pinned hands it in, through the thread. No command to hand in a run input is defined yet: see [Open points](/roadmap#open-points). See also [File shape](/reference/workflow-schema#file-shape). |
| Waiting | A run that waits for a person reminds the thread after the tenant's `limits.remind`. It stops after the approver's `wait`, which is at most the tenant's `limits.wait`. Where the tenant sets none: a reminder after 172800 seconds (2 days) and a stop after 1209600 seconds (14 days). A wait that expires ends the run `stopped`, with an `observation` with the event `wait-expired`. No runner works during a wait. |
| A stuck step | A step that has used its attempts, and whose `approvals` name a person, waits with `waiting_for: stuck`. A yes is sealed as an approval and gives the step one more allowance of attempts, up to the tenant's `limits.stuck_grants` times. A step whose `approvals` name no person fails the run at once. |
| Stopping | Stopping is always an explicit act: removing the label, closing the issue or closing the pull request without a merge. No command to stop a run is defined yet, so a run with no issue ends only when it succeeds, fails or its wait expires: see [Open points](/roadmap#open-points). A stopped run keeps its trail, and a pull request that is still open stays open as a draft. |

For the states of a run and the five values of `waiting_for`, see [States and reasons](/reference/api#states-and-reasons).

::: warning Limits
Text on an issue or a pull request is untrusted input, and so is an edit by someone who is in no group of the run. Every specialist reads the trail, so such text can mislead an agent, and Daggry does not solve that. It hands the text over as data, marked with its tier. Whether an agent's runner can reach the network is decided by its runner class. See [runners](/reference/tenant-config#runners). Three things limit the damage: only a member of a pinned group can approve or start, only code decides whether work passes or merges, and no agent can change its validators or its specialist's folder. See [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).
:::

## Next steps

The list names the pages to read next.

- For what a workflow can list in `approvals`, see [Approvals](/reference/approvals).
- For people, groups and limits, see [Tenant config](/reference/tenant-config).
- To ask a person in your own workflow, see [Ask a person to approve](/guide/how-to/add-an-approver).
- For a full example, see [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr).
