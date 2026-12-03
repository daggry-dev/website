# From a labelled issue to a merged pull request

You should not need a terminal to put a team of agents on a piece of work, or to tell them they got it wrong.
With Daggry you label an issue, talk to the team on the issue and the pull request, and merge a change that code has decided on.
Read this page to see the whole flow once, before you set it up for your own repository.

The short version: you label an issue. A product manager and a software architect shape a spec and a plan with you. A test engineer writes the tests first, and a developer does the work until code says it passes. You read the pull request and a review of it, and Daggry merges what you approved.

The example is software on GitHub, and it is illustrative. It follows `issue_to_pr`, the workflow of the example project `example/shop-web`. Daggry ships no team and no workflow, so the flow needs four things in place first:

- the workflow file and the project config in the repository: see [Ship a change from an issue](/guide/how-to/workflow-patterns#ship-a-change-from-an-issue) and [Set up a project](/guide/how-to/set-up-a-project);
- five specialist folders in the repository: `product_manager`, `software_architect`, `test_engineer`, `developer` and `code_reviewer`;
- a catalog that publishes the check `devgate@3`: see [Share a team and its checks across projects](/guide/how-to/use-a-catalog);
- a tenant config with the people, their groups and the label that starts a run: see [Set up a tenant](/guide/how-to/set-up-a-tenant).

<TeamFlow />

The diagram shows the flow in three lanes: what you do, what the five specialists do, and what code does. The last column names the records each stage seals in the evidence trail.

## One evening, one issue

Follow one issue from the label to the merge. Anna is a product owner and a maintainer. Ben is a maintainer. Marcus can write to the repository but is in no group. Each stage is one step of the workflow, named in code.

**22:00. The label.** Anna writes the issue "Orders page: export to CSV" and adds the label `factory`. A label starts a run only when a member of a group that can start runs applies it. The text of the issue is the objective of the run.
*In the trail: the run lock, which pins the workflow, the five specialists by digest and the groups with their members, and the work item with the objective.*

**The spec: `pm`.** The product manager writes a spec with acceptance criteria. The step lists the approver `product_owner`, so Daggry asks the product owners on the issue. Anna replies: "Add status filtering, leave out PII." That is not a yes, so it is sealed as input and the step tries again. The second spec is a new record with a new digest, and it is not approved yet. Anna adds a thumbs-up.
*In the trail: spec v1, her input, spec v2, which names v1 and her input among what it builds on, and an approval bound to the digest of v2.*

**The plan: `architect`.** The software architect reads the approved spec. It asks one question, "Should the export run in the background?", and waits for the answer. Then it writes a plan. Anna pushes back once, the architect writes the plan again, and she approves.
*In the trail: her answer as input, plan v1, her input, plan v2, an approval bound to v2.*

**The tests: `test_writer`.** The test engineer writes one test for each criterion of the plan. Code decides on them: `fails_on_baseline@1` passes when each test fails on the version the run started from. A test that already passes proves nothing. When the step passes, the files it wrote in `tests` are frozen, and no later step can change them.
*In the trail: a change with the frozen tests, a measurement for each criterion and a verdict.*

**The work: `dev`.** The developer writes the code that makes the frozen tests pass. After each try the validators run on a clean copy, and the judges decide. While something does not pass, the developer gets what still fails and tries again. Everything passes on the third of the 5 tries the workflow allows.
*In the trail: for each try, a change, a measurement for each validator and a verdict for each judge.*

**The pull request: `open`.** Daggry opens a draft pull request, with the criteria as a checklist and a link to the trail. Marcus comments on a line. He is heard: his comment is sealed as input, and the next specialist reads it. He cannot approve.
*In the trail: the delivery, and his input.*

**The review: `code_review`.** The code reviewer reads the spec, the plan and the change and writes a review. A review is advice: it decides nothing. The `merge` step consumes it, so nobody is asked about the merge before the review exists.
*In the trail: the review.*

**The merge: `merge`.** The step lists the approver `maintainer`, so Daggry asks the maintainers about the change. Ben reads the pull request, and the review in the trail, and requests a change: "Stream the export. A large order list times out." That is not a yes, so the work goes back to `dev`, the step that made the change. The developer seals a new change, which is the fourth of its 5 tries, and the validators and judges decide on it again. Two steps had used the old change, so they run again: the pull request is updated and the review is written again. Then Daggry asks about the new change. Ben's earlier words do not carry over, because an approval is bound to one digest. He submits an approving review, and Daggry marks the pull request ready and merges it.
*In the trail: his input, the new change with its measurements and verdicts, the updated delivery, the new review, his approval bound to the final change, and the merge.*

<IssueThread />

The diagram shows the thread, on the issue and then the pull request, and what each comment becomes in the trail.

## Four rules behind the story

You can predict what a run does from four rules.

<ReworkRound />

The diagram shows a draft, a reply that is not a yes, a new draft and an approval. Each draft has its own digest, and the approval is bound to one of them.

- **A yes is bound to one version.** An approval names the digest of what was approved. A new spec, a new plan or a new change needs a new yes. A thumbs-up, an approving review and a clear yes in words all count, from a member of the group that is asked and from nobody else.
- **Anything else is input, and the work goes back.** You never need a keyword. What you say is sealed, and the step that made the work tries again with it. Steps that already used the old version run again. Every agent step has a limit on its tries.
- **You are asked only after the code listed before you has passed.** What must pass on a step is a list, and it runs in order. A change that the validators reject goes back to the developer, not to you.
- **Code decides what passes.** A specialist never marks its own work. Tests are written first and frozen, validators run on a clean copy, and judges decide from what the validators measured.

You can speak at any time, and a specialist can ask when it needs to. For every rule of the thread, see [Comments and approvals](/reference/conversation). For where work goes when it does not pass, see [When work does not pass](/guide/how-to/rework-and-attempts).

## When it does not go to plan

A run can end early or wait in four ways, and each says so on the issue or the pull request.

| What happens | What the run does | What you do |
|---|---|---|
| `pm` or `architect` uses its tries: 4 for the spec, 3 for the plan | It waits, says what is unfinished and asks one question: grant one more allowance, or stop. | Say yes to grant more tries, or stop the run. |
| `test_writer` or `dev` uses its tries: 3 for the tests, 5 for the work | It fails at once. These steps list no person, so there is nobody to ask. | Apply the label again to start a new run. |
| Nobody answers | It reminds the thread after 2 days. It stops after 7 days of waiting for a product owner, and after 14 days of waiting for a maintainer. | Apply the label again to start a new run. |
| The pull request shows that the plan was wrong | A reply at `merge` goes back to `dev`, never to the plan. | Remove the label to stop the run, and apply it again. |

The numbers come from the example: `attempts` in the workflow, the approver's `wait` in the project config, and the tenant's limits. See [Starting, waiting and stopping](/reference/conversation#starting-waiting-and-stopping).

After the merge the change is closed. A reply is still sealed as input, and a change of mind needs a new run.

::: details The workflow behind this page
This is `issue_to_pr`, the file `.daggry/workflows/issue_to_pr.yaml` of the example project. For each key, see the [Workflow file reference](/reference/workflow-schema#a-worked-example).

```yaml
format: "daggry/workflow@1"
workflow:
  name: "issue to PR"
  purpose: "Fix a reported defect and merge the fix."
  inputs:  ["work_item@1"]
  outputs: ["merge_commit@1"]
  steps:
    pm:
      uses: "agent@1"
      lead: "product_manager"
      consumes: ["work_item@1"]
      produces: ["spec@1"]
      approvals: ["product_owner"]
      attempts: 4
    architect:
      uses: "agent@1"
      lead: "software_architect"
      consumes: ["spec@1"]
      produces: ["plan@1"]
      approvals: ["product_owner"]
    test_writer:
      uses: "agent@1"
      lead: "test_engineer"
      consumes: ["plan@1"]
      produces: ["change@1"]
      approvals: ["fails_on_baseline@1"]
      freeze: ["tests"]
    dev:
      uses: "agent@1"
      lead: "developer"
      consumes: ["plan@1", "change@1"]
      produces: ["change@1"]
      approvals: ["devgate@3", "coverage@1"]
      attempts: 5
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
    code_review:
      uses: "agent@1"
      lead: "code_reviewer"
      consumes: ["spec@1", "plan@1", "change@1"]
      produces: ["review"]
    merge:
      uses: "merge_pull_request@1"
      consumes: ["change@1", "pull_request@1", "review"]
      produces: ["merge_commit@1"]
      approvals: ["maintainer"]
```

The steps run in this order: `pm`, `architect`, `test_writer`, `dev`, `open`, `code_review`, `merge`. Nobody writes the order: a step runs when what it consumes exists. `approvals` lists everything that must pass: code first, people last. Code seals a verdict; only a person seals an approval. `devgate@3` is a catalog check. It expands to `project`, `licence_terms@1`, `no_regression@1`.
:::

::: warning Limits
The text of an issue, a review comment or an edit is untrusted input. Every specialist reads it as part of the trail, and it can mislead an agent. Whether an agent's runner can reach the network is decided by its runner class. See [runners](/reference/tenant-config#runners). What protects you is that only a member of the group that is asked can approve, only code decides what passes, and no agent can change its validators. See [Why you can trust a run](/guide/concepts/trust).
:::

To start other work with other triggers, or to let small changes merge without you, see [Send the team on a mission](/guide/how-to/autonomy).

Related:

- [Comments and approvals](/reference/conversation)
- [When work does not pass](/guide/how-to/rework-and-attempts)
- [The evidence trail](/reference/evidence-trail#one-run-record-by-record)
- [Workflow file reference](/reference/workflow-schema)
- [Set up a tenant](/guide/how-to/set-up-a-tenant)
