# When work does not pass

Work is rarely right the first time, and an agent that keeps trying with no limit can run all night.
When a step's work does not pass, the work goes back to the step, and the step has a set number of tries. Write a workflow first: see [Write a workflow](/guide/how-to/write-a-workflow). Then set `attempts` on a step, or find out why a run did something again.

Every try is sealed. The evidence trail holds each version a step made and each verdict on it, so you can see how the work got to its final form. The examples are from `issue_to_pr`, the workflow in [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr). They are illustrative.

## What a non-pass does

When something in a step's `approvals` does not pass, the work goes back to the step that made it. You write nothing for this: there is no repeat instruction in a workflow. This is the step `dev`.

```yaml
dev:
  uses: daggry/agent
  lead: project/developer
  consumes: [daggry/plan, daggry/change]
  produces: [daggry/change]
  approvals: [org/devgate, daggry/coverage]
  attempts: 5
```

The developer seals a change. The validators then run on the sealed change and decide. If one does not pass, the developer gets every finding that still fails and seals a new change. That is the second of its 5 attempts.

<AttemptRounds />

Across three attempts of `dev`, the failing criteria shrink from two to one to none. Each time, every entry of `approvals` that does not pass sends its findings back.

### A person's reply that is not a yes

A person's reply works the same way. A yes seals an approval. A clear request for change is sealed as input, and the agent tries again with your reply in front of it. A question is answered in the thread. When Daggry is not sure what you meant, it asks you in plain words and does not guess.

<ReworkRound />

A new draft is a new version, so it needs its own yes. In the trail the new draft names the old one and your reply, so anyone can see what led to it. You are asked only after everything that is listed before you in `approvals` has passed, so you never read work that the validators reject.

### Steps that run again

A reply can arrive late. At `merge`, the last step, the maintainer reads the change and asks for a fix. The change was made by `dev`, so the work goes back to `dev`.

<WorkflowGraph />

Daggry derives the order of the steps of `issue_to_pr` from what each consumes and produces. When `merge` sends the work back to `dev`, `open` and `code_review` run again.

`dev` gets the reply and seals a new change. Two steps had already used the old change: `open` and `code_review`. They are stale, so they run again. The pull request is updated and the review is written again. `merge` then asks the maintainer about the new version.

A step that runs again because it is stale does not use one of its attempts. A request for change goes to the step that produced the version, also at the same step: a product owner who replies at `pm` sends the work back to `pm`. A step that ran before `dev`, such as `architect`, is not affected: a reply at `merge` never reopens the plan. To change the plan after it is approved, start a new run.

After the merge the change is closed: a reply is input, and a change of mind needs a new run. To take a merged change out, see [Undo a merged change](/guide/how-to/undo-a-merged-change). A commit that someone else pushes to the branch of a run ends the run `failed` with the reason `head-changed`, and so does an update from the base that does not merge cleanly (`base-conflict`). Start a new run in both cases.

## Set how many tries a step gets

`attempts` is the most tries an agent step gets, including the first. Set it on the step.

```yaml
attempts: 5
```

Leave it out to get the tenant's `limits.attempts`. Where the tenant sets none, that is 10. It is also the highest value you can ask for: a file that asks for more is refused.

Decide what happens at the limit before the run, because it is what stops an agent that is not getting there. What happens depends on one thing: whether a person is listed in the step's `approvals`.

| The step | When the tries run out | Use it for |
|---|---|---|
| Lists a person | The run waits and says in the thread what is unfinished. It asks one question: grant one more allowance, or stop. | Work a person can unstick. |
| Lists no person | The run fails at once, with `attempts-exhausted`. | Work nobody watches. An unattended run never waits. |

`daggry status` shows a run that waits this way as `waiting_for: stuck`. Your yes is sealed like any approval.

A failure that is not the work's fault costs no attempt. When the setup fails or the machine runs out of memory, the outcome is `error`, and Daggry replaces the pod. A command that ran and exited non-zero is a `fail`, and the work goes back: see [Reruns and flaky tests](/reference/validators#reruns-and-flaky-tests).

Two more limits stop a try early: the time and the spend a specialist is allowed for one try. A try that reaches either one fails and counts as an attempt. An engine that does not answer is different: it costs no attempt, and after the pod starts are used the run is parked. See [Engine failure](/reference/workflow-rules#engine-failure). For every limit, see [Bounds](/reference/workflow-rules#bounds).

## Flaky checks

A test that fails now and then sends good work back. Add `reruns` to the command validator, such as `reruns: 2`. Daggry runs the command up to two more times after a fail. A pass in any run is a pass, every run is sealed, and a finding that passed on a rerun is marked `flaky: true`. See [Reruns and flaky tests](/reference/validators#reruns-and-flaky-tests).

Point `canonical` at a fast subset of your tests. Daggry runs it on every try, and once on the change of the test step for the red proof. To save cost, set `fail_fast: true` on the step, so the later validators do not run after the first one that fails. See [Fail fast](/reference/workflow-schema#fail-fast).

## Prove the work first

A test that already passes says nothing about the work. So one step writes the tests and a later step does the work, and `freeze` keeps the tests fixed between the two. Software teams call this red, then green.

```yaml
test_writer:
  uses: daggry/agent
  lead: project/test_engineer
  consumes: [daggry/plan]
  produces: [daggry/change]
  approvals: [daggry/fails_on_baseline]
  freeze: [project/tests]
```

1. `test_writer` writes one test for each criterion of the plan. Each criterion names behaviour that the baseline lacks, never behaviour that must not change: `daggry/no_regression` guards that.
2. `daggry/fails_on_baseline` decides on the proof. It passes when each of those tests fails on the change of the test step. A test that passes there proves nothing, and the step tries again. Each test imports the module under test inside the test, so a module that does not exist yet fails as a test case and not as a broken file. See [Baseline proof](/reference/validators#baseline-proof).
3. When the step passes, the whole area `tests` is frozen, including files the step did not write. No later step can change or add a file there.
4. `dev` consumes the change with the frozen tests and amends it. Its work passes when the validators pass on the sealed change and `daggry/coverage` finds every criterion covered.

`freeze` takes references to areas, such as `project/tests`, and an area is a named group of paths in your project config. If the developer believes a frozen test is wrong, it asks in the thread and names the file. Your yes opens that one file for the next attempt. The file can be a new one. See [What an agent cannot change](/guide/concepts/protection).

::: details Can a step take one criterion at a time?
No. A step works on everything that is still open, and its `approvals` decide on the whole result. There are two ways to work through a list, and both have a cost.

- **Let the tries do it.** Give one step a high `attempts`, with `daggry/coverage` in its `approvals`. Each try works on every criterion that is still uncovered. The cost: every try but the last is a non-pass in the trail, nothing is available to later steps until all criteria are covered, and nobody can approve one item on its own. See [Migrate files in batches](/guide/how-to/workflow-patterns#migrate-files-in-batches).
- **Start one run for each item.** Keep the list outside the run, as issues or as a file in the repository, and let a trigger start a run for each item. Each run has its own validators and its own pull request. The cost: the list is tracked outside the run. See [Process a list of items](/guide/how-to/workflow-patterns#process-a-list-of-items).
:::

Next, [share a team and its validators across projects](/guide/how-to/use-a-catalog) to reuse definitions.
