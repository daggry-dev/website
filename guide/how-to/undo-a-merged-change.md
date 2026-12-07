# Undo a merged change

A merge cannot be taken back inside a run. To undo a merged change, start a new run that reverts it.
Daggry makes the revert itself, with no agent, and your validators decide on it like on any change.
Follow this page when a merged pull request must come out.

The files are illustrative.

## Revert with a run

Start the run with `--revert` and the run that merged. Daggry reverts the merged commits, opens a pull request, and merges it after the validators pass and a person approves where your tenant asks for one.

```sh
daggry run --workflow project/revert --workspace example/shop-web \
  --objective "Revert pull request 42: the export breaks for orders without a date" \
  --revert <run-id>
```

`<run-id>` is the run that merged. Name the pull request and the reason in the objective. The run records `reverts: <run-id>`. When the revert merges, Daggry seals the record `reverted-by` in the trail of the run that was reverted. To put the revert ahead of other runs, add `--urgent`.

## Write the revert workflow

The step `revert` uses `daggry/revert`. It takes no agent, no specialist and no key. Its validators are the ones of your project.

```yaml
format: daggry/workflow@1
workflow:
  name: "revert"
  purpose: "Revert a merged change, then merge the revert after approval."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
  steps:
    revert:
      uses: daggry/revert
      consumes: [daggry/work_item]
      produces: [daggry/change]
      approvals: [project/core]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
    merge:
      uses: daggry/merge_pull_request
      consumes: [daggry/change, daggry/pull_request]
      produces: [daggry/merge_commit]
      approvals: [project/maintainer]
```

`daggry/no_regression` does not apply to a revert: it passes with no comparison for a change that `daggry/revert` made, because a revert removes tests on purpose. A tenant with `require_approval: [merge]` asks a person before the merge. See [Approvals](/reference/approvals).

## What this does not undo

The revert undoes the code in the repository, not a deploy. To roll back production first, start a deploy run of the previous tag: see [Roll back fast](/guide/how-to/deliver-to-production#roll-back-fast). A migration that already ran in production is not undone by Daggry.
