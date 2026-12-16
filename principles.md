# First principles

Daggry is a kit for a well-lit factory, built on nine principles.

A [dark factory](https://en.wikipedia.org/wiki/Lights_out_(manufacturing)) has machines and no people, so it needs no light. In software, that means agents alone. Its process is hidden, so a result is hard to verify and you must review all of it. Reviewing, not writing, then [limits the factory](https://addyosmani.com/blog/software-factories/). A factory with every light on has people at work throughout. Its results are easier to review, but it costs nearly as much as a person and an agent doing all the work together.

A well-lit factory has the light that it needs. You can trust the process and see how each result was made, and every claim has evidence in a trail. So you do not review everything in detail.

Daggry builds on one idea: an agent's report is a claim, and only a result that a validator has decided and Daggry has sealed is evidence. The `approvals` of each step are where you choose how much light your factory has. Work that repeats on its own needs [rules that it cannot rewrite](https://jonathannen.com/principles-of-loop-engineering/). Each principle ends in what Daggry does.

## What counts as proof

### 1. Agents work, validators decide, a person approves

An agent can write "all tests pass" whether or not they do. An agent that grades an agent can be persuaded, and can answer differently on different days. Daggry keeps the three roles apart.

**In Daggry:** the agent's own report decides nothing. A validator decides: code, a model under a rubric that a person approved, or a person. A rubric never counts alone, and an agent step is never in `approvals`. See [Why you can trust a run](/guide/concepts/trust) and [one concept: code, a model or a person](/reference/validators#one-concept).

### 2. Make a pass hard to fake

A test that cannot fail proves nothing, and a validator that the agent can change decides nothing.

**In Daggry:** validators run on the sealed change, after the agent step has ended, and an agent cannot change them, because they are [protected paths](/guide/concepts/protection). The baseline proof, `daggry/fails_on_baseline`, shows that a test can fail: see [Baseline proof](/reference/validators#baseline-proof). `reruns` let a flaky test pass and mark it `flaky: true` in the trail: see [Reruns and flaky tests](/reference/validators#reruns-and-flaky-tests). A command validator runs in the pod where the agent worked, so a person still reviews the pull request, and a pass is only as strong as your validators: see [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove).

### 3. Seal every result, so that anyone can verify it

A result that you must take on trust is a claim again.

**In Daggry:** every result is a signed record that links to the one before. `daggry verify` checks the trail on your own machine and shows a record that someone changed, reordered or removed in the middle of it. Pin the public key and keep the head that it prints, to catch the rest. See [Verify a run](/guide/how-to/verify-a-run).

## Who decides

### 4. Keep the rules in reviewed files that the agent cannot change

An agent that can edit its tests, its instructions or its limits can make any result pass. A rule in a file can be read, reviewed and reverted, and a fix to it helps every later run.

**In Daggry:** the workflow, the project config and the instructions of a specialist are files under `.daggry/` in version control. A run reads them from the head of the default branch and pins their digests, so the trail shows which rules a result was made under. The limits live in the team config, outside every run. Daggry protects `.daggry/**`, the scripts that your commands name and the paths you list in `protect`, with `freeze` for the tests that prove the work. A person changes the rules through an ordinary pull request. See [What a run pins](/guide/configure#what-a-run-pins), [What an agent cannot change](/guide/concepts/protection) and [Protected paths](/reference/protected-paths).

### 5. Give a person the decisions where a wrong decision is expensive

Remove a person from a decision only when your validators have shown that they catch what the person caught. A green result does not show that a person understands the change.

**In Daggry:** each step lists its own `approvals`. Start with a person on the plan and on the merge, and remove a person when the other validators have earned it: see [Choose how much you decide](/guide/how-to/autonomy#choose-how-much-you-decide). A `daggry/limit` with `else` asks a person only when a change touches something sensitive: see [A limit](/reference/validators#a-limit). The team config can force a person at fixed points: see [Forced approvals](/reference/approvals#forced-approvals). [What a seal does not prove](/guide/concepts/trust#what-a-seal-does-not-prove) states the limit of a green result.

### 6. Say what done means, and agree on it before the build

Reading a short plan costs less than reading a large diff. A run with no stated goal gives a validator nothing to decide on.

**In Daggry:** an agent drafts the plan as a list of criteria, and you approve it before any code is written. Your yes is bound to the digest of that plan. The tests for the criteria are shown to fail first: see [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first). `daggry/coverage` passes only when every criterion has passing evidence: see [Shipped validators](/reference/validators#shipped-validators).

## How work ends

A loop does work, has validators decide on it and goes again until they pass or a bound stops it. In Daggry a step is a loop, and a trigger with its workflow is a loop that starts itself.

### 7. Fail early, and send the failure back

A failure that you find late means that more work built on it must be done again. A step that learns of a failure at once can correct it at once.

**In Daggry:** work that does not pass goes back to the step with every failing finding, and every try is sealed: see [When work does not pass](/guide/how-to/rework-and-attempts). List the cheap validators first, and `fail_fast` stops the costly ones after the first failure: see [Fail fast](/reference/workflow-schema#fail-fast). The agent can run a validator on its working copy before it hands in its work, with `preview`: see [Who runs a validator](/reference/project-config#who-runs-a-validator). You can run the same validators on your own machine with `daggry check`: see [`daggry check`](/reference/cli#daggry-check).

### 8. Bound every repeat, and let a person stop a run

Anything that repeats can run, and spend, without end. Reviewing is slower than writing, so open pull requests pile up unless something limits them.

**In Daggry:** every repeat has a number: `attempts`, the time and spend of a try, the spend and the time of a run, pod starts, waits for a person and concurrency. See the table of [Bounds](/reference/workflow-rules#bounds). At the limit, a step that lists a person waits and asks. An unattended step fails the run at once.

`max_prs` on a trigger caps the pull requests that can be open at once in one repository: see [Triggers](/reference/team-config#triggers). `max_failed` pauses a trigger after that many failed runs in a row. `concurrency` bounds the runs of a trigger, and runs on one repository queue: see [Queue](/reference/workflow-rules#queue). `daggry stop` ends any open run, and `enabled: false` pauses a trigger: see [Keep runs from piling up, and stop one](/guide/how-to/autonomy#keep-runs-from-piling-up-and-stop-one) and [`daggry stop`](/reference/cli#daggry-stop).

### 9. Give each run one objective and one writer

Two writers on one branch can undo each other's work without end.

**In Daggry:** a run has a trigger, an objective and one workflow. One run at a time works on a repository, and Daggry is the only writer of a run's branch: a commit from anyone else ends the run. A run that cannot merge cleanly with the default branch ends `failed` with the reason `base-conflict`. See [Queue](/reference/workflow-rules#queue) and [When work does not pass](/guide/how-to/rework-and-attempts#steps-that-run-again).

Next, see [one night with Daggry](/guide/).
