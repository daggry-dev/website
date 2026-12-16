# Workflow examples

A blank workflow file is a slow way to start.
Copy the closest of nine complete workflows for common kinds of work, and change the steps.

The first two examples are for any kind of work. The other seven are software examples, where the workspace is a git repository and the result is a pull request. The files are illustrative. Each example is a project of its own.

Two more examples have a page of their own: [a labelled issue to a merged pull request](/guide/how-to/issue-to-pr) and [a documentation fix with no person](/guide/how-to/autonomy).

## How to read an example

You need five things to read any example on this page.

- **Objective** says where the run gets its task from: an issue, a trigger's standing text or text you give `daggry run`. A workflow holds no task of its own. See [Run work on a schedule or without a person](/guide/how-to/autonomy).
- `uses` says what does the work of a step. `daggry/agent` is an agent step, and `lead` names the specialist that leads it. `daggry/command` is a command step, and `runs` names the command. Any other module is an effect, which delivers a result, such as `daggry/open_pull_request`.
- `consumes` is what a step needs, and `produces` is what it makes. Both name kinds. A kind is what a step hands on: a `daggry/plan`, a `daggry/change`, or one your project defines. They also give the order: a step runs when what it consumes exists. Nobody writes the order, and `daggry inspect` prints it.
- `approvals` lists what must pass on what the step made, in order. When an entry does not pass, the work goes back to the step and it tries again. See [Approvals](/reference/approvals) and [When work does not pass](/guide/how-to/rework-and-attempts).
- **Needs in the project config** lists what the project must define for the file to load. A reference with the origin `project`, such as `project/editor`, is your project's. `project/core` is the list of validators your project runs wherever a step lists it. See [Set up a project](/guide/how-to/set-up-a-project).

For every key, see the [Workflow file reference](/reference/workflow-schema).

## Examples for any work

### Review a document

**Use when** a document must meet a list of review rules before a person approves it, such as a contract or a policy.

**Objective:** the issue. It names the document and the rules it must meet.

**Validators decide:** `project/core` validates structure, such as required sections and cross-references. `org/house_style` is a validator from your organisation's catalog. `daggry/coverage` passes when every criterion of the plan is covered.

```yaml
format: daggry/workflow@1
workflow:
  name: "review a document"
  purpose: "Revise a document until it meets the review rules, then get the owner's yes."
  inputs:  [daggry/work_item]
  outputs: [daggry/change]
  steps:
    outline:
      uses: daggry/agent
      lead: project/editor
      consumes: [daggry/work_item]
      produces: [daggry/plan]
      approvals: [project/document_owner]
    revise:
      uses: daggry/agent
      lead: project/technical_writer
      consumes: [daggry/plan]
      produces: [daggry/change]
      approvals: [project/core, org/house_style, daggry/coverage, project/document_owner]
      attempts: 5
```

**Needs in the project config:** the specialists `editor` and `technical_writer`, the person validator `document_owner`, the list `core` and the key `canonical`, and the catalog validator `org/house_style`.

The plan turns the rules into criteria, and the document owner approves it. `revise` then works until the validators pass and every criterion is covered. Only then is the document owner asked: a person, not code, decides whether the document says the right thing, and approves the exact change that the validators measured.

### Refresh and publish data

**Use when** a dataset is rebuilt from its sources again and again, and a person must say yes before each new version is published. No agent works in this example.

**Objective:** a schedule trigger's standing text, such as "Rebuild the sales dataset from its sources". No specialist reads it here. Daggry still seals it, so the trail shows what the run was for.

**Validators decide:** `data_ok`, for example row counts and required columns.

```yaml
format: daggry/workflow@1
workflow:
  name: "refresh and publish data"
  purpose: "Rebuild a dataset from its sources and publish it after a person says yes."
  inputs:  []
  outputs: [daggry/merge_commit]
  steps:
    refresh:
      uses: daggry/command
      runs: project/refresh_data
      produces: [daggry/change]
      approvals: [project/data_ok, project/data_owner]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
    publish:
      uses: daggry/merge_pull_request
      consumes: [daggry/change, daggry/pull_request]
      produces: [daggry/merge_commit]
```

**Needs in the project config:** the command `refresh_data`, the validator `data_ok` and the person validator `data_owner`.

The data owner is asked only after `data_ok` has passed. No agent is in this workflow, so nothing can rework the data: a failing `data_ok` fails the run, and a question from the data owner is sealed as input while the run keeps waiting for a yes.

## Examples for software

### Write a sourced report

**Use when** the result is a document and every claim needs a source.

**Objective:** the issue. It asks the question the report must answer.

**Validators decide:** every cited source exists (`sources_resolve`), every claim carries a citation (`every_claim_cited`), and every criterion of the plan is covered (`daggry/coverage`).

```yaml
format: daggry/workflow@1
workflow:
  name: "sourced report"
  purpose: "Answer a question in a report where every claim has a source."
  inputs:  [daggry/work_item]
  outputs: [daggry/pull_request]
  steps:
    questions:
      uses: daggry/agent
      lead: project/researcher
      consumes: [daggry/work_item]
      produces: [daggry/plan]
      approvals: [project/report_editor]
    research:
      uses: daggry/agent
      lead: project/researcher
      consumes: [daggry/plan]
      produces: [project/sources]
      approvals: [project/sources_resolve]
    write:
      uses: daggry/agent
      lead: project/technical_writer
      consumes: [daggry/plan, project/sources]
      produces: [daggry/change]
      approvals: [project/core, project/every_claim_cited, daggry/coverage, project/report_editor]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

**Needs in the project config:** the specialists `researcher` and `technical_writer`, the kind `sources`, the validators `sources_resolve` (with `subjects: [project/sources]`) and `every_claim_cited` (with `reads: [project/sources]`), the person validator `report_editor`, and the list `core` and the key `canonical`.

`sources` is a kind this project defines. The researcher hands the list of sources in, and Daggry seals it in the trail. `subjects: [project/sources]` means that `sources_resolve` decides on the sources, not on a change. `reads: [project/sources]` gives `every_claim_cited` the sealed list while it measures the report.

### Process a list of items

**Use when** you want to work through a list, such as triaging a backlog, where each item is independent and you want it verified and sealed on its own.

**Objective:** one issue for each item. A trigger in the team config starts a run when an issue gets the label.

**Validators decide:** each note has a label, a priority and a reason (`note_complete`).

```yaml
format: daggry/workflow@1
workflow:
  name: "triage one item"
  purpose: "Write a triage note for one item of the inbox."
  inputs:  [daggry/work_item]
  outputs: [daggry/pull_request]
  steps:
    note:
      uses: daggry/agent
      lead: project/code_reviewer
      consumes: [daggry/work_item]
      produces: [daggry/change]
      approvals: [project/note_complete]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

**Needs in the project config:** the specialist `code_reviewer`, the validator `note_complete` and the area `triage` (where the specialist can write). In the team config: a trigger that starts a run for each item, such as an issue label.

A run cannot take the items of a list one by one. So the list lives outside the run, as one issue for each item or as a file in the repository, and each item gets a run of its own, with its own validators and its own pull request. The cost: the list is tracked outside the run, and there is one pull request for each item.

### Migrate files in batches

**Use when** you have a large mechanical change that you want planned in batches and decided by code.

**Objective:** text you give when you start the run, such as "Migrate every config file to the v2 format".

**Validators decide:** every migrated file parses in the new format (`parses_v2`), every criterion of the plan is covered (`daggry/coverage`), and nothing that passed before fails (`daggry/no_regression`).

```yaml
format: daggry/workflow@1
workflow:
  name: "migrate config files"
  purpose: "Move every config file to the v2 format, in batches that code checks."
  inputs:  [daggry/work_item]
  outputs: [daggry/pull_request]
  steps:
    inventory:
      uses: daggry/command
      runs: project/list_config_files
      produces: [project/file_list]
    batches:
      uses: daggry/agent
      lead: project/software_architect
      consumes: [project/file_list]
      produces: [project/migration_plan]
      approvals: [project/maintainer]
    migrate:
      uses: daggry/agent
      lead: project/developer
      consumes: [project/migration_plan]
      produces: [daggry/change]
      approvals: [project/core, project/parses_v2, daggry/coverage, daggry/no_regression]
      attempts: 8
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

**Needs in the project config:** the command `list_config_files`, the kinds `file_list` and `migration_plan` (with `extends: daggry/plan`), the specialists `software_architect` and `developer`, the validator `parses_v2`, the person validator `maintainer`, and the list `core` and the key `canonical`.

The plan groups the files into batches, one criterion for each, and the maintainer approves it. `migrate` is one step: each try works on every batch that is still uncovered, up to 8 tries. This has a cost. Every try but the last is a non-pass in the trail, and nobody can approve one batch on its own. If you need a yes for each batch, start one run for each batch from a trigger instead.

### Hotfix

**Use when** a defect needs the smallest fix and one person must say yes before the merge.

**Objective:** the issue that reports the defect, or the text you give.

**Validators decide:** the repro test fails on the baseline (`daggry/fails_on_baseline`), the project's tests pass (`project/core`), and every criterion of the plan is covered (`daggry/coverage`). With `fail_fast: true`, the step stops at the first entry that does not pass, so the agent gets one finding at a time and no time goes on later entries.

```yaml
format: daggry/workflow@1
workflow:
  name: "hotfix"
  purpose: "Fix a defect with the smallest plan, then merge it after one person says yes."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
  steps:
    scope:
      uses: daggry/agent
      lead: project/software_architect
      consumes: [daggry/work_item]
      produces: [daggry/plan]
      attempts: 2
    repro:
      uses: daggry/agent
      lead: project/test_engineer
      consumes: [daggry/plan]
      produces: [daggry/change]
      approvals: [daggry/fails_on_baseline]
      freeze: [project/tests]
      attempts: 2
    fix:
      uses: daggry/agent
      lead: project/developer
      consumes: [daggry/plan, daggry/change]
      produces: [daggry/change]
      approvals: [project/core, daggry/coverage]
      fail_fast: true
      attempts: 3
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
    merge:
      uses: daggry/merge_pull_request
      consumes: [daggry/change, daggry/pull_request]
      produces: [daggry/merge_commit]
      approvals: [project/maintainer]
      update: never
```

**Needs in the project config:** the specialists `software_architect`, `test_engineer` and `developer`, the area `tests`, the person validator `maintainer`, and the list `core` and the key `canonical`. The repro test must run inside `canonical`, because `daggry/fails_on_baseline` and `daggry/coverage` read its findings.

A plan with one criterion is the smallest plan: the architect writes the one behaviour that must hold after the fix. `repro` writes the test that reproduces the defect and freezes it, and `daggry/fails_on_baseline` passes only when that test fails before the fix, so the fix has something to prove. `daggry/coverage` asks for one test. `update: never` is the hotfix choice on `merge`: Daggry merges the approved head as it is, without updating the branch and without a re-run, when GitHub reports it mergeable. A repository that requires an up-to-date branch blocks that merge (`protection`). The plan still gets its approval when the team config lists `plan` in `require_approval`. Leave `plan` out of the team's `require_approval` if no person should hold up a hotfix. See [Run work on a schedule or without a person](/guide/how-to/autonomy#choose-how-much-you-decide).

### Verify a release

**Use when** you prepare a release. Code builds and validates, a specialist writes the notes, and the release manager says yes to the notes and again before the merge.

**Objective:** the trigger's text or the text you give, such as "Prepare release 2.4: build, validate and write the release notes". The specialist reads the release from the objective.

**Validators decide:** the build output (`build_ok`) and the format of the changelog (`changelog_format`).

```yaml
format: daggry/workflow@1
workflow:
  name: "verify a release"
  purpose: "Build and validate a release, write its notes and merge it after the release manager says yes."
  inputs:  [daggry/work_item]
  outputs: [daggry/merge_commit]
  steps:
    build:
      uses: daggry/command
      runs: project/build_release
      produces: [daggry/change]
      approvals: [project/build_ok]
    notes:
      uses: daggry/agent
      lead: project/technical_writer
      consumes: [daggry/change]
      produces: [daggry/change]
      approvals: [project/changelog_format, project/release_manager]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
    merge:
      uses: daggry/merge_pull_request
      consumes: [daggry/change, daggry/pull_request]
      produces: [daggry/merge_commit]
      approvals: [project/release_manager]
```

**Needs in the project config:** the command `build_release`, the specialist `technical_writer`, the validators `build_ok` and `changelog_format`, and the person validator `release_manager`.

`notes` consumes and produces the change, so it amends what `build` made. The release manager is asked twice, because each listing of a person validator asks. A merge cannot be taken back. At `merge`, a request for change goes back to `notes`, the step that produced the change, and the release manager is asked again about the new change. A change of mind after the merge needs a new run.

### Audit and report

**Use when** you run a read-mostly audit, such as a dependency or configuration scan. There is no person in the workflow, because the review happens on the pull request.

**Objective:** a schedule trigger's standing text, such as "Scan the dependencies and report what is out of date or has a known vulnerability".

**Validators decide:** the summary names every finding of the scan (`names_every_finding`).

```yaml
format: daggry/workflow@1
workflow:
  name: "dependency audit"
  purpose: "Scan the dependencies and report what is out of date or has a known vulnerability."
  inputs:  []
  outputs: [daggry/pull_request]
  steps:
    scan:
      uses: daggry/command
      runs: project/scan_dependencies
      produces: [project/scan_report]
    summarise:
      uses: daggry/agent
      lead: project/code_reviewer
      consumes: [project/scan_report]
      produces: [daggry/change]
      approvals: [project/names_every_finding]
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

**Needs in the project config:** the command `scan_dependencies`, the kind `scan_report`, the validator `names_every_finding` (with `reads: [project/scan_report]`) and the specialist `code_reviewer`.

The scan hands in its report as `scan_report`, a kind this project defines, and Daggry seals it in the trail. The validator reads the sealed report, so the summary is measured against what the scan found, not against what the agent says it found. The pull request opens as a draft, and Daggry marks it ready when the run succeeds.

### Propose changes to the rules

**Use when** you want a loop that suggests better rules and leaves the decision to a person. The agent cannot change the rules that constrain it, so it writes its suggestions as files in a path that is not protected.

**Objective:** a schedule trigger's standing text, such as "Review the workflows, specialists and validators in `.daggry/` and propose edits as files in `proposals/`, one file for each change, with the reason for it".

**Validators decide:** the change holds only paths of the area `proposals` (`only_proposals`), and it holds at least one (`has_a_proposal`).

```yaml
format: daggry/workflow@1
workflow:
  name: "propose rule changes"
  purpose: "Write proposed edits to the project's rules as files in proposals/, for a person to review."
  inputs:  []
  outputs: [daggry/pull_request]
  steps:
    propose:
      uses: daggry/agent
      lead: project/process_reviewer
      produces: [daggry/change]
      approvals: [project/only_proposals, project/has_a_proposal]
      attempts: 2
    open:
      uses: daggry/open_pull_request
      consumes: [daggry/change]
      produces: [daggry/pull_request]
```

**Needs in the project config:** the area `proposals` (`paths: ["proposals/**"]`), the limits `only_proposals` (`fact: files`, `not_in: [project/proposals]`, `max: 0`) and `has_a_proposal` (`fact: files`, `in: [project/proposals]`, `min: 1`), and the specialist `process_reviewer`, with `writes: [project/proposals]`.

A change to `.daggry/` is never part of this run: Daggry puts it back. The agent writes what it wants to change as a file in `proposals/`, and a person reviews the pull request. If the person agrees, they move the edit into `.daggry/` with an ordinary pull request, outside every run. The loop improves the rules, and only a person changes them. See [Protected paths](/reference/protected-paths).

Next, learn [why you can trust a run](/guide/concepts/trust).
