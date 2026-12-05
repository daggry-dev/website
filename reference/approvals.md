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
| A catalog validator or list | `org/house_style`, `org/devgate` | An entry of an allowed catalog, under its alias. |
| A shipped validator | `daggry/coverage` | A module that Daggry ships, with no keys. |
| The person validator of the default group | `daggry/human` | A person of the tenant's default group. |

In the example, the step is approved by the list `org/devgate`, by `daggry/coverage` and by the maintainers.

For what each sort of validator seals, see [Validators](/reference/validators#one-concept). For the kinds an entry decides on, see [What a validator decides on](/reference/validators#what-a-validator-decides-on).

No entry rests on a claimed field. See [Fact classes](/reference/evidence-trail#fact-classes).

## Order

The entries run in the listed order, after named lists are expanded in place. An entry passes when the record it seals has the outcome `pass`, or is an approval. A step passes when every entry passes.

1. Every consecutive entry that is not a person validator runs, in order, even when an earlier one did not pass.
2. If any of them did not pass, other than a limit with `else` whose verdict is `fail`, the work goes back with every failing finding, and no person is asked. See [Rework](/reference/workflow-rules#rework).
3. Otherwise Daggry asks the next person validator, and the first person who does not say yes decides.

So the writer sees every failing limit and measurement of a try at once, and a person is asked only after all the code before them passed.

A limit with `else` that does not hold seals a `fail` verdict, and the person that `else` names answers it in place of the work going back. That person is asked after every other entry of that pass has run and passed. Whether the person is also asked when another entry failed is open. See [A limit](/reference/validators#a-limit) and the [open points](/roadmap#open-points).

- **Put people last.** Nobody is asked to read work that the code rejects.
- **Every entry runs.** A model validator runs even after a failing command validator, and costs the same.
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
| `effect` | Every effect step. | The change the effect delivers from. |

A forced approval never refuses a workflow. Where a point applies, and the step lists no person validator that decides on the kind the point names, the loader adds `daggry/human` to the end of the step's `approvals`, with `subjects` set to that kind. `daggry inspect` prints it.

- **Named lists are expanded first.** A person validator inside a list counts as listed.
- **A person that is named only in an `else` does not count.** The limit asks that person only when it does not hold.
- **The kind must match.** With `require_approval: [plan]`, a person validator whose `subjects` name only `daggry/spec` does not meet the point. Where the step already lists one that decides on the kind, nothing is added.

In the example, `require_approval: [plan]` leaves `fix_docs` with no person, because that workflow makes no plan. With `require_approval: [plan, effect]`, the loader adds `daggry/human` to `open` and to `publish`. For the whole workflow, see [Send the team on a mission](/guide/how-to/autonomy).

A project entry of the tenant config can set `require_approval` for one repository. The entry's list replaces the one in `defaults`. See [defaults](/reference/tenant-config#defaults).

## Next steps

Next, look up how a person validator asks in [Validators](/reference/validators#a-person-validator).
