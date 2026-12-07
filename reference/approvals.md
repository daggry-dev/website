# Approvals

A step's work counts only after everything in its `approvals` list has passed. Set what goes in the list and in what order. If a run asks a person you did not expect, see [Forced approvals](#forced-approvals).

The examples on this page are illustrative.

## The list

`approvals` lists validators: code first, people last. Code seals measurements and verdicts. A person validator seals an approval. An entry is the reference of a validator or of a named list. For the origins, see [Referring to a validator](/reference/validators#referring-to-a-validator).

```yaml
approvals: [org/devgate, daggry/coverage, project/maintainer]
```

| Entry | Example | Meaning |
|---|---|---|
| A validator of the project | `project/maintainer`, `project/test` | An entry of `validators` in the project config. |
| A named list | `project/docs_ok`, `project/core` | A list of validators. The loader replaces it with its members. |
| A catalog validator or list | `org/house_style`, `org/devgate` | An entry of a pinned catalog, under its alias. |
| A shipped validator | `daggry/coverage` | A module that Daggry ships, with no keys. |
| The person validator of the default group | `daggry/human` | A person of the tenant's default group. |

For what each sort of validator seals, see [Validators](/reference/validators#one-concept).

## Order

The entries run in the listed order, after named lists are expanded in place. An entry passes when the record it seals has the outcome `pass`, or is an approval. A step passes when every entry passes.

1. Every consecutive entry that is not a person validator runs, in order, even when an earlier one did not pass.
2. If any of them did not pass, other than a limit with `else` whose verdict is `fail`, the work goes back with every failing finding, and no person is asked. See [Rework](/reference/workflow-rules#rework).
3. Otherwise Daggry asks the next person validator, and the first person who does not say yes decides.

A limit with `else` that does not hold seals a `fail` verdict, and the person that `else` names answers it in place of the work going back. That person is asked only when every other entry of that pass has passed, and never when another entry failed. See [A limit](/reference/validators#a-limit).

- **The group is the allow-list.** A member of the asked group can say yes by review, reply or command, with no write access. See [Who Daggry listens to](/reference/conversation#who-daggry-listens-to).
- **Each listing asks.** A person validator that is listed on two steps is asked on both. An approval is never reused for another step.
- **A new version needs a new yes.** When a step seals a new version, every record on the older digest is superseded. See [Stale steps](/reference/workflow-rules#stale-steps).

`daggry/coverage` and `daggry/no_regression` read the measurement of the canonical validator, so list it before them, directly or inside a named list. See [Shipped validators](/reference/validators#shipped-validators).

## Forced approvals

A tenant can require a person at fixed points of every workflow, whatever the workflow lists. This is the tenant's last word: no workflow and no project config can remove it.

```yaml
# the tenant config (excerpt)
default_group: maintainers
defaults:
  require_approval: [plan]
```

| In `require_approval` | Applies to | The person decides on |
|---|---|---|
| `plan` | Every step that produces `daggry/plan`, or a kind that extends it. | The plan. |
| `effect` | Every effect step, the pull request and the merge. | The change the effect delivers from. |
| `merge` | The step that merges, and no other effect step. | The change the merge delivers from. |

A forced approval never refuses a workflow. Where a point applies, and the step lists no person validator that decides on the kind the point names, the loader adds `daggry/human` to the end of the step's `approvals`, with `subjects` set to that kind. `daggry inspect` prints it.

- **Named lists are expanded first.** A person validator inside a list counts as listed.
- **A person that is named only in an `else` does not count.** The limit asks that person only when it does not hold.
- **The kind must match.** With `require_approval: [plan]`, a person validator whose `subjects` name only `daggry/spec` does not meet the point. Where the step already lists one that decides on the kind, nothing is added.

With `require_approval: [merge]`, the loader adds `daggry/human` to the merge step only, so an unattended run can open its pull request and a person decides before it merges. See [Run work on a schedule or without a person](/guide/how-to/autonomy).

A `projects` entry can set `require_approval` for one repository, and replaces the list in `defaults`.

## Next steps

- [Validators](/reference/validators#a-person-validator)
