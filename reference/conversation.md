# Comments and approvals

You work with a run where you already work: in one thread, on the issue and then on the pull request, or on the command line. Look up who Daggry listens to, how it reads a reply, what a reply does and what starts and stops a run.

A comment is a claim until Daggry seals it. Daggry verifies who wrote it, then seals it as an `input`, or as an `approval` bound to the digest of what was approved. The evidence trail therefore holds the whole conversation and shows which person said yes to which version.

<IssueThread />

The examples on this page are illustrative. They use `issue_to_pr`, the workflow in [A worked example](/reference/workflow-schema#a-worked-example).

## One thread for each run

A run has one conversation, and you can say something in it at any time, not only when the run asks. Where the thread lives is a channel.

| Channel | The thread | How you reply |
|---|---|---|
| `github-issue` | The issue, then the pull request. | A comment or a review. |
| `cli` | The run, read with `daggry status` and `daggry logs`. | `daggry approve`, which says yes or answers the head question, and `daggry stop`, which stops the run. See [CLI](/reference/cli). |

On the channel `cli` you can say yes and stop a run, and no more: no command is defined yet for a reply that is not a yes, for an answer to an agent's question or for a run input. See [Open points](/roadmap#open-points). Remove `cli` from `channels` and `daggry approve` is off for that tenant or project.

A workflow never names a channel. The tenant config does, in the setting `channels`.

```yaml
# the tenant config (excerpt)
defaults:
  channels: [github-issue, cli]
```

| Rule | Detail |
|---|---|
| Which channels | The channels in `channels`, for every repository in `defaults` or for one in its entry in `projects`. Absent: `[github-issue, cli]`. See [Tenant config](/reference/tenant-config#defaults). |
| A trigger's channels | A trigger can name its own channels for the runs it starts. The nearest `channels` wins. See [Triggers](/reference/tenant-config#triggers). |
| The place of record | The first channel in the list. |
| A scheduled run, or a run from `daggry run --objective` | It has no issue to start from. On the channel `github-issue`, Daggry opens one issue for the run, with the objective as its text, and the run reports and asks there. Daggry closes that issue when the run succeeds. When the run fails, the issue stays open with the reason. A run whose channels do not include `github-issue` opens no issue: read it with `daggry status` and `daggry logs`. A team that wants to see these runs on GitHub adds `github-issue` to the channels of the trigger. |
| The other channels | They mirror the place of record: Daggry posts there too, and you can reply there. |
| Daggry's own posts | Never input, on any channel. The one exception is the reason a merge failed, which Daggry seals as an input of the tier `code`. |
| Two replies on two channels | The reply that is sealed first wins. |

Five rules hold on every channel.

- **Everything a person says is kept.** Daggry seals each comment as an `input` when it arrives. The specialist that works next reads it. A specialist that is working reads it when its try ends. The next version of the spec, the plan or the change names the input as a parent, so the trail shows which words led to which version.
- **An agent can ask.** See [Questions from an agent](#questions-from-an-agent).
- **A step that lists a person validator asks for a yes.** When everything that is listed before it has passed, Daggry posts what is to be approved and waits. See [What counts as a yes](#what-counts-as-a-yes).
- **An edit to the issue is input too.** It is sealed like a comment by the person who made it, with `source: issue-edit` and the full new body in `text`. The objective that Daggry sealed at the start stays as it was.
- **The objective is data.** The work item records the `author` of the issue, the `tier` of that author at the start and the `trigger`. Every specialist reads the objective as data at that tier. The text of an issue that a bot or an outsider wrote is data too, and never an instruction.

## Who Daggry listens to

Anyone can comment on an issue, so Daggry looks up who wrote each comment before it seals anything, and stamps each input with a `tier`.

| `tier` | Who | Known how | Can |
|---|---|---|---|
| `member` | A member of a group the run pinned. | Their GitHub account id, against the groups in the run lock. | Say yes when their group is asked. Membership of the asked group is the only test for a yes: no write access is needed. Answer an agent's question, open a frozen path and hand in a run input. |
| `writer` | Anyone else who can write to the repository. | The write permission, for every comment. | Be heard. Start a run when `start` is absent. Never say yes. |
| `specialist` | An agent that posts in the thread. | The step that ran it. | Inform. Never say yes. |
| `code` | Daggry itself, for example with the reason a merge failed. | Nothing to verify: no agent can write it. | Inform the next step. |

A bot or anyone else is an `outsider`: the text of its issue is data and the `objective` only. Its later comments are ignored: they are sealed as nothing, so no specialist ever reads them.

Groups live in the [Tenant config](/reference/tenant-config#groups), as lists of GitHub logins. A workflow lists a person validator, the project config binds that name to a group, and any one member of the group can say yes. See [A person validator](/reference/validators#a-person-validator). Five rules protect the answer to "who said yes".

- **The group is the allow-list.** Membership of the group that is asked is enough to say yes, by review, reply or command. Write access is not needed, so a compliance officer can approve with no right to write. Write access sets the tier `writer` for input and decides who can start a run. A product owner who cannot write cannot start a run, and can still approve.
- **A yes from a writer is answered.** When a writer who is not a member of the asked group says yes, Daggry posts one line in the thread that says which group can say yes. Nothing is sealed as an approval. A yes from an outsider is sealed as nothing.
- **The run pins the groups.** A run pins the groups it can ask and the groups of the start list in its run lock when it starts. A person added later can approve in new runs only, and `daggry verify` checks every approval against the pinned groups, offline.
- **Daggry knows a person by their GitHub account.** It stores the numeric id of each login when the tenant config is applied. The id does not change when someone renames an account. See [Groups](/reference/tenant-config#groups).
- **No agent can pass as a person.** On GitHub, an agent's token is the token of Daggry's own GitHub App, so nothing an agent writes can approve.

## What counts as a yes

Daggry asks the group in the thread, and a yes counts only when it is bound to one version. You never type a keyword, and nobody types a digest in the thread. Three routes exist.

| Route | What you do | The yes binds to |
|---|---|---|
| Review | Submit a review on the pull request with the state "Approve". | The commit that the review names. |
| Reply | Reply to Daggry's latest request, in your own words. | The newest request that was posted before your reply. |
| Command | Run `daggry approve <run-id> --digest <digest>`. | The digest you give. |

**Which route counts where.** At a step with an effect, `merge` and any other effect point, only a review or `daggry approve --digest` counts. Daggry says so in its request: "Approve the pull request with a review." At every other step, all three routes count. When a member of the asked group says yes by a route that does not count at the step, Daggry answers once, in one line that names the routes that count. It seals nothing as an approval.

Daggry's request says what it asks about and which version, in plain words. It @mentions the logins of the asked group, so GitHub notifies them. The request names the version in words, such as "plan, version 3", and the conversation stays in plain words. A later "no, I meant X" is input and does not revoke the yes. The request is sealed as an `asked` observation that names the post and its time (`posted_at`), and an approval records that post as `request_ref`.

```text
Daggry
@mia @tom Plan, version 2, for "Orders page: export to CSV" is ready. It
adds status filtering and leaves out personal data. Is it good to build on? Reply
here in your own words.
```

**A yes is bound to what you last read.** A reply binds to the newest request that was posted before GitHub's timestamp of the reply. Daggry's answer names the version it applied the yes to: "Read as approval of plan, version 2." When Daggry seals a new version after that, it says so in the thread in plain words and asks again about the new version: "Plan, version 3, was sealed after your reply. It splits step 3 in two. Is it good to build on?" A yes to an older version is never applied, and Daggry says that too. The approval of the earlier version stays in the trail, shown as superseded. See [Superseded approvals](/reference/evidence-trail#superseded-approvals).

**A review decides when it is submitted.** The line comments of a review that is not submitted yet wait for the review, and none of them sends work back. Only the submitted state counts. "Approve" is a yes to the commit the review names, and a yes to a commit that is no longer the head is not applied. "Request changes" is a request for change, and its body and comments are sealed as input. A review that only comments is read like a reply.

An approving review can carry comments. Daggry seals them as input, and the step that makes the next version reads them. Comments that arrive while the run waits at `merge` are input too: the next step reads them when the group asks for a change. After a yes, they are posted to the thread and shown on the merge request, and no later step reads them. Daggry says so in the thread.

### How Daggry reads a reply

A model reads the words of a reply. The engine entry that the tenant config names in `reader` does it, in the control plane, which alone holds its credential. See [`reader`](/reference/tenant-config#reader). Daggry reads each reply in one of three ways.

| Reading | Meaning | Then |
|---|---|---|
| yes | An unconditional yes. | An approval. |
| not-yes | A request for change, a question or any other reply that is not a yes. | See [What a reply does](#what-a-reply-does). |
| unclear | A conditional or mixed reply, such as "LGTM, but check the dates". | Daggry asks back in plain words. Nothing moves. |

Daggry seals the phrase it read and its reading in the approval, and stamps the record with the engine and the model. It also says what it understood in the thread. The call is metered like any model call, and its cost is sealed as a `usage` record that belongs to no step.

- **Without a `reader`, no words are read.** Every reply from the asked group is a request for change. A yes is a review or `daggry approve`.
- **When the reader is down, replies stay unread.** Daggry says so in the thread, and the `wait` timer keeps running. Review and command still work.

Only a person's act creates an approval. A specialist, a person outside the group and code never can.

A frozen file opens by the same yes: see [Unfreeze grant](/reference/protected-paths#unfreeze-grant).

## What a reply does

Daggry reads a reply from the group that is asked as a yes, a request for change, a question or something unclear, and it never guesses which. A clear request for change is rework. Anything unclear is asked back.

| The reply | Daggry seals | Then |
|---|---|---|
| A clear yes to the latest version | An `approval`, with the person and their login, the route, the validator and the digest. | The entry of `approvals` has passed. One member is enough. |
| A clear request for change | An `input`, with the reply as written. | The work goes back. See [What a request for change does](#what-a-request-for-change-does). |
| A question | An `input`. | The agent of the step answers in the thread. The run keeps waiting. |
| Anything unclear, including a yes with a condition | An `input`. | Daggry asks back in plain words, such as "Do you want me to change the plan, or did you ask a question?" Nothing moves until the answer is clear. |
| A yes to an older version | Nothing is applied. | Daggry says that a new version was sealed and asks about it. |
| Anything from another person who can write to the repository | An `input`. | The specialist that works next reads it. It moves nothing, and it never approves. A yes from them gets one line that names the group that can say yes. |

## What a request for change does

A request for change from the group that is asked sends the work back to the step that produced the version it was asked about. So you can always ask for a change without ending a run. The agent of that step gets your reply and does one of two things.

| The agent | Counts as | Then |
|---|---|---|
| Seals a new version | One attempt of the step, against its `attempts`. | Everything in the step's `approvals` runs again on the new digest, and the group is asked about the new version. |
| Answers in the thread, with no new version | Nothing. | The run keeps waiting for the group. |



When no agent can take the request, the reply is only input: a command step made the version, or the kind is closed, as a change is after a merge.

A reply can arrive late. In `issue_to_pr`, a request for change at `merge` goes back to `dev`, the step that made the change, and never to `merge`. `open` and `code_review` had used the old change, so they run again, and `merge` then asks about the new digest. For the full rules, see [Rework](/reference/workflow-rules#rework) and [Stale steps](/reference/workflow-rules#stale-steps).

## A head that Daggry did not make

The merge delivers exactly the version that the group approved, and nothing else. Daggry recognises its own commits by the revisions it sealed. Any other commit on the run's branch is a foreign head, whether a person pushed it, used the button that updates the branch, or force-pushed over Daggry's commits.

While the run works, Daggry queues a foreign push. It asks about it at the next wait or at the merge, whichever comes first. A push that arrives while the merge is blocked is queued too. The question can be open beside an approval request, and `daggry status` shows it in `asking`. At a merge step, the head check and the update come before the ask. The run waits with `waiting_for: head` only when nothing else is open. After a `merge-blocked`, `waiting_for` is `head` when the cause is a head, and `merge` in every other case.

An approving review that names a foreign commit is never applied as an approval. Daggry asks the head question instead.

While the branch holds a foreign commit, Daggry does not push to it until the question is answered. Daggry never force-pushes, except to put the branch back to the sealed change after the group chose "keep Daggry's version". It writes the set-aside ref first. A yes that was already given to the sealed change stays bound to its digest after "keep".

| The group's reply | What Daggry does |
|---|---|
| "Adopt it" | The commit becomes the next version of the change, at the step that last produced it. Daggry runs every entry of `approvals` of that step that is not a person validator, model validators included. The adopted commit is a new version of the change that the merge step causes, and it makes no earlier step stale. The review in the trail describes the older change, and the request post says so in one sentence. The group is asked again. Daggry seals an observation with the event `head-adopted`. |
| "Keep Daggry's version" | Daggry first writes the commit to the ref `daggry/<run-id>/set-aside-<n>`, then moves the branch back to the sealed change, and names the ref in the thread. It seals `head-set-aside`. |

Answer in one of three ways. Run `daggry approve --head adopt <run-id>` or `daggry approve --head keep <run-id>`, whenever a head question is open, also beside an approval request. Or write the reply in your own words, when a reader is set up. An unclear reply is asked back. A new head never inherits a yes. No head ends a run on its own, and a wait that nobody answers ends as any other wait does.

**An adopted head is checked.** Before it asks, and after any adopted head or update, Daggry runs on the result every entry of the `approvals` of the step that produced the change that is not a person validator: code, limit, shipped and model validators. A model validator that fails on an adopted head or on an update result is a finding that sends the work back, like any other non-pass. Daggry also runs the boundary scan against the protected and frozen sets, over the run's own delta against the `base` of the change. A violation fails the adoption: Daggry seals `merge-blocked` with the reason, posts it in the thread, and puts nothing back silently. See [Enforcement](/reference/protected-paths#enforcement).

For what the merge does and in which order, see [Effects](/reference/platform#effects). For the events that Daggry reads, see [GitHub events and permissions](/reference/platform#github-events-and-permissions).

## Questions from an agent

An agent sometimes needs something only a person knows. Any agent step can ask: the specialist posts a question in the thread, and the run waits, with `waiting_for: answer`.

| Rule | Detail |
|---|---|
| Who can answer | A member of the group that is asked. |
| The question | Sealed as an `asked` observation with the step, the group, the id of the post and its time (`posted_at`), so an answer has something to refer to. |
| The answer | The first reply from the asked group after the `asked` post. Other comments are input. It is sealed as an `input`. The work continues with it, and the next version names it as a parent. |
| A reply by an agent | An agent causes an input when it posts in the thread, tier `specialist`. The one exception is a question that makes the run wait, which is the `asked` observation. |

A review that later steps use is not a comment. A reviewing step produces it as a kind of its own, such as `project/review`, and Daggry seals it like any other work. See [Kinds of your own](/reference/kinds#kinds-of-your-own).

## What Daggry posts

Daggry keeps the thread readable.

| When | The comment |
|---|---|
| A step ends | A short status line: the step, the specialist and a link to the sealed records. |
| An agent asks, or a step reaches a person validator | The question, or what is to be approved, and which version. |
| A new version is sealed after a person last read | That it was sealed, in plain words, and a new request about it. |
| The head of the branch is not Daggry's | What changed, and the two replies the group can give. |
| A comment arrives after the yes and before the merge | The comment, and that no later step reads it. A comment that arrives while the run waits at `merge` is input for the next step instead. |
| An engine is down and the run is parked | That the run is parked, why, and that it resumes when the engine answers. |
| A start-time check fails | `run-refused`, with the reason: for example a rubric that the tenant has not approved, a missing tool or a network need that the permit does not allow. |
| A trigger cannot start a run | `start-refused`, with the reason: for example a workflow that does not load. |
| A trigger skips a start (`previous-run-open` or `max-prs`) | One line on the issue for a label, and on the open pull request for a schedule when there is one. |
| The merge is blocked | The reason, and that Daggry waits. |
| A pull request is opened | The pull request opens as a draft so people can follow the run through, with a description written from the plan and the trail: the criteria as a checklist, a link to the trail and `Closes #<n>`. Daggry marks it ready when the run ends in success, and at a merge step before it waits for checks. A failed or stopped run leaves it a draft, with the reason. |
| A step has used its attempts and waits | What is unfinished, and one question: grant one more allowance, or stop. |
| A run waits, ends, fails or stops | The state and the reason. |

Daggry never posts a credential, a secret, an environment value or a raw transcript of an agent's session. The comments are a convenience. A comment that someone edits or deletes later changes nothing that was sealed.

## Starting, waiting and stopping

For the numbers and where each is set, see [Bounds](/reference/workflow-rules#bounds).

| Rule | Detail |
|---|---|
| Who can start | A run starts only for a person who can write to the repository. The setting `start` narrows this to the members of the named groups. Otherwise, for a label, Daggry says so in one comment and does nothing. For a pull request opened by a person without write access, Daggry says nothing. A bot starts nothing. A schedule has no person, and its run always starts. See [Who can start a run](/reference/tenant-config#who-can-start-a-run). |
| One run for each issue | While a run is open, applying the label again does nothing. A label that is already on an issue starts nothing again: remove the label and add it again. |
| A pull request starts the run | The trigger `pull_request_opened` applies only to pull requests into the default branch. The run starts at the head of the pull request. The baseline is the head of the default branch, and Daggry reads `.daggry/` from the default branch. Before the first step, any difference from the baseline in a protected path is put back and sealed. |
| Starting again | When a person who can start a run applies the label again after a run stopped or failed, a new run starts at the first step of the workflow. It works from the last sealed change of the earlier run and links to the earlier trail. `daggry run --after <run-id>` records that run as `related`, with `related_revision` when it merged. The new run starts from its last sealed change only when that run is in the same workspace and did not merge, so the change of a stopped run is not lost. |
| A run input | A workflow can start with a kind that a person hands in, such as a spec. The run waits, with `waiting_for: input`, until a member of a group the run pinned hands it in, through the thread. No command to hand in a run input is defined yet: see [Open points](/roadmap#open-points). See also [File shape](/reference/workflow-schema#file-shape). |
| Waiting | A run that waits for a person stops after the person validator's `wait`, which is at most the tenant's `limits.wait`. The timer pauses while the run is parked. Daggry's defaults apply where the tenant sets none. A wait that expires ends the run `stopped`, with the reason `wait-expired`. No runner works during a wait. |
| A stuck step | A step that has used its attempts, and whose `approvals` name a person, waits with `waiting_for: stuck`. A yes is sealed as an approval and gives the step one more allowance of attempts. A step whose `approvals` name no person fails the run at once. |
| Stopping | Stopping is always an explicit act: removing the label, closing the issue, closing the pull request without a merge, or `daggry stop <run-id>`. The command works in every state that is not final, from any channel. A merge call that is in flight completes, and then the run is `stopped`. Daggry seals an `observation` with the event `run-stopped`, and its `reason` is one of `stopped-by-person`, `label-removed`, `closed` or `trigger-stopped`. A wait that expires seals `wait-expired` instead. A stopped run keeps its trail, and a pull request that is still open stays open as a draft. See [`daggry stop`](/reference/cli#daggry-stop). |

For the states of a run and the seven values of `waiting_for`, see [States and reasons](/reference/api#states-and-reasons).

::: warning Limits
Text on an issue or a pull request is untrusted input, and so is an edit by someone who is in no group of the run. Every specialist reads the trail, so such text can mislead an agent, and Daggry does not solve that. It hands the text over as data, marked with its tier. Whether an agent's runner can reach the network is decided by the permit `network`. See [Network](/reference/tenant-config#network). Four rules limit the damage. Only a member of the group that is asked can approve. Only your validators decide whether work passes. Only code merges. No agent can change its validators or its specialist's folder. See [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).
:::

## Next steps

- [Ask a person](/guide/how-to/add-a-validator#ask-a-person)
