# Deliver to production

Daggry delivers a pull request and a merge in the repository of the workspace, and never talks to a deploy tool. To reach production, run a second workflow in the deploy repository, and let your deploy tool sync from there.
Follow this page when a team merges with Daggry and deploys from a git repository, such as a GitOps repository.

The files are illustrative.

## The deploy is a second run

A deploy is a second run, in the deploy repository. It changes the file that says what to run, such as an image tag, and it ends at `open_pull_request`.

1. The first run merges the change in the code repository.
2. The second run changes the tag in the deploy repository and opens a draft pull request. Daggry marks it ready when the run succeeds. A failed or stopped run leaves it a draft, with the reason.
3. GitHub rules approve and merge that pull request, outside the trail.
4. The deploy tool syncs production, outside the trail.

## Write the deploy workflow

A command step edits the file, and `open` opens the pull request. The command reads the work item from the file that `$DAGGRY_WORK_ITEM` names, so the objective can carry the version to deploy.

Define the command in the project config of the deploy repository.

```yaml
format: daggry/project@1

areas:
  manifests: { paths: ["apps/**"] }

commands:
  bump_tag: { run: [sh, .daggry/scripts/bump-tag.sh], writes: [project/manifests] }
  check_tag: { run: [sh, .daggry/scripts/check-tag.sh] }

validators:
  tag_is_valid: { uses: daggry/command, runs: project/check_tag, report: exit-code }
  core: [project/tag_is_valid]
```

`.daggry/scripts/bump-tag.sh` reads `$DAGGRY_WORK_ITEM`, takes the version from the objective and writes it into the manifest. The work item also carries `related`, the run id of the run that this one follows, and `related_revision`, the revision of its `merge_commit`. The command can write only the area `manifests`.

Write `.daggry/workflows/deploy.yaml`.

```yaml
format: daggry/workflow@1
workflow:
  name: "deploy"
  purpose: "Raise the image tag in the deploy repository and open a pull request for a person to merge."
  inputs:  [daggry/work_item]
  outputs: [daggry/pull_request]
  steps:
    bump:
      uses: daggry/command
      runs: project/bump_tag
      consumes: [daggry/work_item]
      produces: [daggry/change]
      approvals: [project/core]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

## Start it after the merge

Start the deploy run with `--after`, so the trail links the two runs.

```sh
daggry run --workflow project/deploy --workspace example/shop-deploy \
  --objective "Deploy shop-web 2026.12.1" --after <run-id>
```

`<run-id>` is the run that merged the change. To start the deploy automatically, run this command from the pipeline that publishes the image. No trigger starts a run for another repository's merge.

## Roll back fast

To roll back, start a deploy run of the previous tag, with `--after` set to the run that merged the code change or without `--after`, then a revert run for the change. See [Undo a merged change](/guide/how-to/undo-a-merged-change).

## Next steps

- [Undo a merged change](/guide/how-to/undo-a-merged-change)
