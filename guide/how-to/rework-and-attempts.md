# When work does not pass

Work is rarely right the first time, and an agent that keeps trying with no limit can run all night.
This page explains what Daggry does when a step's work does not pass: where the work goes, how many tries a step gets and what happens when they run out.
Read it when you set `attempts` on a step, or when a run did something again and you want to know why. It builds on [Write a workflow](/guide/how-to/write-a-workflow).

Every try is sealed. The evidence trail holds each version a step made and each verdict on it, so you can see how the work got to its final form. The examples are from `issue_to_pr`, the workflow in [Ship a change from an issue](/guide/how-to/workflow-patterns#ship-a-change-from-an-issue). They are illustrative.

## What a non-pass does

When something in a step's `approvals` does not pass, the work goes back to the step that made it. You write nothing for this: there is no repeat instruction in a workflow. This is the step `dev`.

```yaml
dev:
  uses: "agent@1"
  lead: "developer"
  consumes: ["plan@1", "change@1"]
  produces: ["change@1"]
  approvals: ["devgate@3", "coverage@1"]
  attempts: 5
```

The developer seals a change. The validators then run on a clean copy, and the judges decide. If one does not pass, the developer gets the findings that still fail and seals a new change. That is the second of its 5 attempts.

<AttemptRounds />

The diagram shows three attempts of `dev`: the failing criteria shrink from two to one to none, and each time the first entry of `approvals` that does not pass decides.

### A person's reply that is not a yes

A person's reply works the same way. A yes seals an approval. Any other reply is sealed as input, and the agent tries again with your reply in front of it, or answers you in the thread.

<ReworkRound />

The diagram shows a draft, a reply that is not a yes, a new draft and an approval bound to the digest of that draft.

A new draft is a new version, so it needs its own yes. In the trail the new draft names the old one and your reply, so anyone can see what led to it. You are asked only after everything listed before you in `approvals` has passed, so you never read work that the validators reject.

### Steps that run again

A reply can arrive late. At `merge`, the last step, the maintainer reads the change and asks for a fix. The change was made by `dev`, so the work goes back to `dev`.

<WorkflowGraph />

The diagram shows the steps of `issue_to_pr` in the order Daggry derives, with what each consumes and produces. An arrow leads from `merge` back to `dev`, and `open` and `code_review` are marked as running again.

`dev` seals a new change, which is one of its 5 attempts. Two steps had already used the old change: `open` and `code_review`. They are stale, so they run again. The pull request is updated and the review is written again. `merge` then asks the maintainer about the new version.

A step that runs again because it is stale does not use one of its attempts. A step that ran before `dev`, such as `architect`, is not affected: a reply at `merge` never reopens the plan. To change the plan after it is approved, start a new run.

After the merge the change is closed: a reply is input, and a change of mind needs a new run.

## Set how many tries a step gets

`attempts` is the most tries an agent step gets, the first included. Set it on the step.

```yaml
attempts: 5
```

Leave it out to get your tenant's default. Where the tenant sets none, the default is 3. Your tenant also sets the highest value you can ask for, and a file that asks for more is refused.

Decide what happens at the limit before the run, because it is what stops an agent that is not getting there. What happens depends on one thing: whether a person is listed in the step's `approvals`.

| The step | When the tries run out | Use it for |
|---|---|---|
| Lists a person | The run waits and says in the thread what is unfinished. It asks one question: grant one more allowance, or stop. | Work a person can unstick. |
| Lists no person | The run fails at once. | Work nobody watches. An unattended run never waits. |

`daggry status` shows a run that waits this way as `waiting_for: stuck`. Your yes is sealed like any approval. Your tenant limits how often a step can be granted more.

Two more limits stop a try early: the time and the spend a specialist is allowed for one try. A try that reaches either one fails and counts as an attempt. For every limit, see [Bounds](/reference/workflow-rules#bounds).

## Prove the work first

A test that already passes says nothing about the work. So one step writes the tests and a later step does the work, and `freeze` keeps the tests fixed between the two. Software teams call this red, then green.

```yaml
test_writer:
  uses: "agent@1"
  lead: "test_engineer"
  consumes: ["plan@1"]
  produces: ["change@1"]
  approvals: ["fails_on_baseline@1"]
  freeze: ["tests"]
```

1. `test_writer` writes one test for each criterion of the plan.
2. `fails_on_baseline@1` decides on the proof. It passes when each of those tests fails on the baseline: the version of the repository the run started from. A test that passes there proves nothing, and the step tries again.
3. When the step passes, the files it wrote in the area `tests` are frozen. No later step can change them.
4. `dev` consumes the change with the frozen tests and amends it. Its work passes when the validators pass on a clean copy and `coverage@1` finds every criterion covered.

`freeze` takes the names of areas, and an area is a named group of paths in your project config. If the developer believes a frozen test is wrong, it asks in the thread and names the file. Your yes opens that one file for the next attempt. See [What an agent cannot change](/guide/concepts/protection).

::: details Can a step take one criterion at a time?
No. A step works on everything that is still open, and its `approvals` judge the whole result. There are two ways to work through a list, and both have a cost.

- **Let the tries do it.** Give one step a high `attempts`, with `coverage@1` in its `approvals`. Each try works on every criterion that is still uncovered. The cost: every try but the last is a non-pass in the trail, nothing is available to later steps until all criteria are covered, and nobody can approve one item on its own. See [Migrate files in batches](/guide/how-to/workflow-patterns#migrate-files-in-batches).
- **Start one run for each item.** Keep the list outside the run, as issues or as a file in the repository, and let a trigger start a run for each item. Each run has its own validators and its own pull request. The cost: the list is tracked outside the run. See [Process a list of items](/guide/how-to/workflow-patterns#process-a-list-of-items).
:::

Related:

- [Rework, stale steps and bounds](/reference/workflow-rules#rework)
- [Approvals](/reference/approvals)
- [Workflow examples](/guide/how-to/workflow-patterns)
