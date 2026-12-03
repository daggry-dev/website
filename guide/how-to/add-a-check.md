# Add a check

When several steps must pass the same validators and judges, you repeat the same list on each of them.
A check is a name for that list: you write the list once, and each step names the check.
Read this page if you write workflows or own a project.

A check adds nothing to the evidence trail. Daggry seals the same measurements and verdicts as if you had written the members out.

The examples on this page are illustrative.

## Add a check in three steps

A check is an entry of `checks` in `.daggry/project.yaml`. Its value is a list of validators and judges, in the order they run.

1. List the members in `checks` of the project config. This check, `docs_ok`, holds one validator, `links`.

   ```yaml
   # .daggry/project.yaml (excerpt)
   validators:
     links:          { run: [sh, scripts/links.sh], output: document }
   checks:
     docs_ok: [links]
   ```

2. Name the check in the `approvals` of a step. This is the first step of the workflow `fix_docs`.

   ```yaml
   write:
     uses: "agent@1"
     lead: "technical_writer"
     consumes: ["work_item@1"]
     produces: ["change@1"]
     approvals: ["docs_ok", "small_docs"]
     attempts: 3
   ```

3. Print what Daggry made of the file.

   ```sh
   daggry check .daggry/workflows/fix_docs.yaml
   ```

   The command prints each check with its members, and each entry of `approvals` with what it judges. The layout here is illustrative.

   ```text
   checks
     docs_ok      links
   approvals
     write        links        validator   judges change@1
                  small_docs   threshold   judges change@1
   ```

When the run reaches `write`, Daggry runs `links` on the change and seals its measurement and one verdict. A check with one validator means: this validator, then the default judge. Commit the project config and the workflow together, because a run reads both from the version of the repository it starts from.

## Use a published check

A catalog can publish a check for every project of your organisation, so that all of them hold a change to the same rules. A published check has a name with a version, such as `devgate@3`. This step of the workflow `issue_to_pr` names it.

```yaml
dev:
  uses: "agent@1"
  lead: "developer"
  consumes: ["plan@1", "change@1"]
  produces: ["change@1"]
  approvals: ["devgate@3", "coverage@1"]
  attempts: 5
```

The catalog defines the check, and the validator it holds.

```yaml
# the catalog (excerpt)
validators:
  licence_terms@1: { run: [sh, licence/check.sh], output: document }
checks:
  devgate@3: [project, licence_terms@1, no_regression@1]
```

`devgate@3` expands to `project`, `licence_terms@1`, `no_regression@1`. The table says what each member is.

| Member | What it is |
|---|---|
| `project` | Your project's own validators: those that `verification` of your project config names. |
| `licence_terms@1` | A validator the catalog publishes. |
| `no_regression@1` | A judge that Daggry ships. It passes when no finding of the baseline is lost. |

A published check requires two things of you.

- **Your tenant allows the catalog.** See [Set up a tenant](/guide/how-to/set-up-a-tenant).
- **Your project has what the check's bare names stand for.** A bare name inside a catalog entry is a requirement on the project that uses it. `devgate@3` holds `project`, so your project config needs `verification`. A project that lacks it is refused (`missing-requirement`), and `daggry check` prints the list of requirements.

## Put the entries in order

The entries of `approvals` run in the order listed, and the first one that does not pass decides. The members of a check take the place of its name, in their own order. So the order inside a check matters as much as the order of the list.

- **Put cheap entries first.** A fast validator that fails saves the cost of a slow judge.
- **Put the person last.** A person is asked only after everything listed before them has passed. An approver is never a member of a check, so list it after the check: `approvals: ["project", "house_style@1", "coverage@1", "document_owner"]`.
- **Put `project` before `coverage@1` and `no_regression@1`.** Both judges read the findings of your project's validators. A list that names one of them with no `project` before it is refused (`judge-without-measurement`). `project` can come from a check: in `["devgate@3", "coverage@1"]`, `devgate@3` supplies it.

Validators listed next to each other share one verdict of the default judge, and the members of a check count as if they were written out. See [Order](/reference/approvals#order).

## Know what a check cannot hold

A check is a name for a list and nothing more, so three limits apply. A file that breaks one is refused before anything runs.

| Limit | Detail |
|---|---|
| Validators and judges only | A check holds no other check, no threshold and no approver. List a threshold or an approver in `approvals`, beside the check. |
| No entry twice | An entry that appears twice in a step's list, once the checks are expanded, is refused (`duplicate-decider`). `["devgate@3", "project"]` is refused, because the check already holds `project`. |
| Its own name | A check cannot be named `project`, and it cannot share a name with a validator, a judge or anything else in your project config. |

For every rule, see [Checks](/reference/approvals#checks).

Related:

- [Add a validator](/guide/how-to/add-a-validator)
- [Write a workflow](/guide/how-to/write-a-workflow)
- [Approvals reference](/reference/approvals)
- [Judges reference](/reference/judges)
