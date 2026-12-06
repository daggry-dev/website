# Undo a merged change

A merge cannot be taken back inside a run. To undo a merged change, start a new run that reverts it.
The revert is a change like any other: validators decide on it, and a person approves it where your tenant asks for one.

The files are illustrative.

## Revert with a run

The new run follows the run that merged the change. Start it with `--after`, so the trail links the two.

```sh
daggry run --workflow project/revert --workspace example/shop-web \
  --objective "Revert pull request 42: the export breaks for orders without a date" \
  --after <run-id>
```

`<run-id>` is the run that merged. Name the pull request and the reason in the objective.

## Write the revert workflow

```yaml
format: daggry/workflow@1
workflow:
  name: "revert"
  purpose: "Revert a merged change, then merge the revert after approval."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
  steps:
    revert:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/work_item]
      produces: [daggry/change]
      approvals: [org/devgate]
      attempts: 4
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

The approvals are the ones of any change: a tenant with `require_approval: [merge]` asks a person before the merge. See [Approvals](/reference/approvals).

## What this does not undo

The revert undoes the code in the repository, not a deploy. To roll back production first, start a deploy run of the previous tag: see [Roll back fast](/guide/how-to/deliver-to-production#roll-back-fast). To put the revert ahead of other runs, add `--urgent`.
