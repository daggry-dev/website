# From a labelled issue to a merged pull request

You should not need a terminal to put a team of agents on a piece of work, or to tell them they got it wrong.
With Daggry you label an issue, talk to the team on the issue and the pull request, and merge a change that validators have decided on.
Follow the whole flow once before you set it up for your own repository.

The short version: you label an issue. A product manager and a software architect shape a spec and a plan with you. A test engineer writes the tests first, and a developer does the work until the validators pass. You read the pull request and a review of it, and Daggry merges what you approved.

The example is software on GitHub, and it is illustrative. It follows `issue_to_pr`, the workflow of the example project `example/shop-web`. Daggry ships no team and no workflow, so the flow needs four things in place first:

- the workflow file, at the end of this page, and the project config in the repository: see [Set up a project](/guide/how-to/set-up-a-project);
- five specialist folders in the repository: `product_manager`, `software_architect`, `test_engineer`, `developer` and `code_reviewer`. [Start with a team](/guide/how-to/start-with-a-team) has all five, complete;
- a catalog that holds the named list of validators `devgate`, which the workflow writes as `org/devgate`: see [Share a team and its validators across projects](/guide/how-to/use-a-catalog);
- a tenant config with the groups that can approve and the label that starts a run: see [Set up a tenant](/guide/how-to/set-up-a-tenant).

<TeamFlow />

The flow has three lanes: what you do, what the five specialists do, and what code does. Each stage seals records in the evidence trail, and the last column names them.

## One evening, one issue

Follow one issue from the label to the merge. Anna is a product owner and a maintainer. Ben is a maintainer. Marcus can write to the repository but is in no group. Each stage is one step of the workflow, named in code.

**22:00. The label.** Anna writes the issue "Orders page: export to CSV" and adds the label `factory`. In this tenant, a label starts a run only when a member of `maintainers` or `product_owners` applies it, and only when that member can write to the repository. The text of the issue is the objective of the run.
*In the trail: the run lock, which pins the workflow, the five specialists by digest and the groups with their members, and the work item with the objective.*

**The spec: `pm`.** The product manager writes a spec with acceptance criteria. The step lists the person validator `product_owner`, so Daggry asks the product owners on the issue. Anna replies: "Add status filtering, leave out PII." That is not a yes, so it is sealed as input and the step tries again. The second spec is a new record with a new digest, and it is not approved yet. Anna replies: "Yes, good to build on."
*In the trail: spec v1, her input, spec v2, which names v1 and her input among what it builds on, and an approval bound to the digest of v2.*

**The plan: `architect`.** The software architect reads the approved spec. It asks one question, "Should the export run in the background?", and waits for the answer. Then it writes a plan. Anna disagrees once, the architect writes the plan again, and she approves.
*In the trail: her answer as input, plan v1, her input, plan v2, an approval bound to v2.*

**The tests: `test_writer`.** The test engineer writes one test for each criterion of the plan. A validator decides on them: `daggry/fails_on_baseline` passes when each test fails on the baseline. A test that already passes proves nothing. When the step passes, the whole area `tests` is frozen, and no later step can change a file there or add one.
*In the trail: a change with the frozen tests, a measurement for each criterion and a verdict.*

**The work: `dev`.** The developer writes the code that makes the frozen tests pass. After each try the validators run on a clean copy and decide. While something does not pass, the developer gets what still fails and tries again. Everything passes on the third of the 5 tries the workflow allows. Once, the developer edits `.npmrc`, which no run can change. Daggry puts it back and names the path on its request post and in the pull request description.
*In the trail: for each try, a change, a measurement for each command validator and a verdict for each limit or shipped validator, and an observation for the put-back.*

**The pull request: `open`.** Daggry opens a draft pull request, with the criteria as a checklist and a link to the trail. Marcus comments on a line. He is heard: his comment is sealed as input, and the next specialist reads it. He cannot approve.
*In the trail: the delivery, and his input.*

**The review: `code_review`.** The code reviewer reads the spec, the plan and the change and writes a review. A review is advice: it decides nothing. The `merge` step consumes it, so nobody is asked about the merge before the review exists.
*In the trail: the review.*

**The merge: `merge`.** The step lists the person validator `maintainer`, so Daggry asks the maintainers about the change. Ben reads the pull request, and the review in the trail, and requests a change: "Stream the export. A large order list times out." That is not a yes, so the work goes back to `dev`, the step that made the change. The developer seals a new change, and the validators decide on it again. Two steps had used the old change, so they run again: the pull request is updated and the review is written again. Meanwhile Marcus pushes a one-line fix to the branch. Daggry does not know that commit, so it asks the maintainers before the merge: use it, or keep Daggry's version. Ben answers "Adopt it". The commit becomes the next version of the change, so the validators of `dev` and the boundary scan run on it. Daggry then brings the branch up to date with `main`. When the update changes the tree, Daggry seals it as a new change and runs the validators of `dev` on it, so the maintainers are asked about exactly what will be merged. The scan and the limits measure only the run's own delta against the new `base`. The adopted head and the update make no earlier step stale: the review in the trail describes the older change, and the request says so in one sentence. Ben's earlier words do not carry over, because an approval is bound to one digest. At `merge`, a yes counts only as a review or `daggry approve --digest`, and Daggry says so in its request. Ben submits an approving review. Daggry marks the pull request ready, waits for the required checks, and merges with a method the repository allows. The merge names the approved head, so GitHub refuses it if the branch moved. See [A head that Daggry did not make](/reference/conversation#a-head-that-daggry-did-not-make).
*In the trail: his input, the new change with its measurements and verdicts, the adopted head, the updated delivery, the new review, his approval bound to the final change, and the merge.*

<IssueThread />

Each comment in the thread, on the issue and then on the pull request, becomes a record in the trail.

## Four rules behind the story

You can predict what a run does from four rules.

<ReworkRound />

Each draft has its own digest, and the approval is bound to one of them. A reply that is not a yes does not approve.

- **A yes is bound to one version.** An approval names the digest of what was approved. A new spec, a new plan or a new change needs a new yes. An approving review, a reply to Daggry's latest request and `daggry approve` with the digest count, from a member of the group that is asked and from nobody else. At a step with an effect, such as `merge`, only a review or `daggry approve --digest` counts. If Daggry seals a new version after you last read, it says so in the thread and asks again, and a yes to the older version is never applied.
- **A request for change is input, and the work goes back.** You never need a keyword. What you say is sealed, and the step that made the work tries again with it. Steps that already used the old version run again. When Daggry is not sure what you meant, it asks you in plain words and does not guess.
- **You are asked only after the code before you has passed.** A change that the validators reject goes back to the developer, not to you. See [Order](/reference/approvals#order).
- **Validators decide what passes.** A specialist never marks its own work. Tests are written first and frozen, validators run on a clean copy and decide.

You can speak at any time, and a specialist can ask when it needs to. For every rule of the thread, see [Comments and approvals](/reference/conversation). For where work goes when it does not pass, see [When work does not pass](/guide/how-to/rework-and-attempts).

## When it does not go to plan

A step that uses all its tries waits for you or fails, and a run that nobody answers stops. For each case and what to do, see [When work does not pass](/guide/how-to/rework-and-attempts) and [Starting, waiting and stopping](/reference/conversation#starting-waiting-and-stopping).

::: details The workflow behind this page
This is `issue_to_pr`, the file `.daggry/workflows/issue_to_pr.yaml` of the example project. For each key, see the [Workflow file reference](/reference/workflow-schema#a-worked-example).

```yaml
format: daggry/workflow@1
workflow:
  name: "issue to PR"
  purpose: "Turn a labelled issue into a merged pull request, with the tests written first."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
  steps:
    pm:
      uses: daggry/agent
      lead: project/product_manager
      consumes: [daggry/work_item]
      produces: [daggry/spec]
      approvals: [project/product_owner]
      attempts: 4
    architect:
      uses: daggry/agent
      lead: project/software_architect
      consumes: [daggry/spec]
      produces: [daggry/plan]
      approvals: [project/product_owner]
    test_writer:
      uses: daggry/agent
      lead: project/test_engineer
      consumes: [daggry/plan]
      produces: [daggry/change]
      approvals: [daggry/fails_on_baseline]
      freeze: [project/tests]
    dev:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/plan, daggry/change]
      produces: [daggry/change]
      approvals: [org/devgate, daggry/coverage]
      attempts: 5
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
    code_review:
      uses: daggry/agent
      lead: project/code_reviewer
      consumes: [daggry/spec, daggry/plan, daggry/change]
      produces: [project/review]
    merge:
      uses: daggry/merge_pull_request
      consumes: [daggry/change, daggry/pull_request, project/review]
      produces: [daggry/merge_commit]
      approvals: [project/maintainer]
```

The steps run in this order: `pm`, `architect`, `test_writer`, `dev`, `open`, `code_review`, `merge`. Nobody writes the order: a step runs when what it consumes exists. `org/devgate` is a named list of validators from a catalog: see [Share a team and its validators across projects](/guide/how-to/use-a-catalog).
:::

::: warning Limits
The text of an issue, a review comment or an edit is untrusted input. Every specialist reads it as part of the trail, and it can mislead an agent. Whether a step can reach the network is decided by its `needs.network` and by the [permit](/reference/tenant-config#network) of the tenant. What protects you is that only a member of the group that is asked can approve, only your validators decide what passes, and no agent can change them. Daggry seals what people write and cannot erase it later, so keep personal data out of issues, pull requests and comments. See [Why you can trust a run](/guide/concepts/trust).
:::

Next, [run work on a schedule or without a person](/guide/how-to/autonomy) to start other work with other triggers, or to let small changes merge without you.
