# Workflow examples

A blank workflow file is a slow way to start.
This page has nine complete workflows for common kinds of work. Copy the one closest to yours and change the steps.
Read it when you know what you want done and need a file to start from.

The first two examples are for any kind of work. The other seven are software examples, where the workspace is a git repository and the result is a pull request. The files are illustrative. Each example is a project of its own.

## How to read an example

You need five things to read any example on this page.

- **Objective** says where the run gets its task from: an issue, a trigger's standing text or text you give `daggry run`. A workflow holds no task of its own. See [Send the team on a mission](/guide/how-to/autonomy).
- `uses` says what does a step. `"agent@1"` is an agent step, and `lead` names the specialist that leads it. `"command@1"` is a command step, and `runs` names the command. Any other name is an effect, which delivers a result, such as `"open_pull_request@1"`.
- `consumes` is what a step needs, and `produces` is what it makes. Both name kinds. A kind is what a step hands on: a `plan`, a `change`, or one your project defines. They also give the order: a step runs when what it consumes exists. Nobody writes the order, and `daggry check` prints it.
- `approvals` lists what must pass on what the step made, in order: code first, people last. Code seals a verdict; only a person seals an approval. When an entry does not pass, the work goes back to the step and it tries again. See [When work does not pass](/guide/how-to/rework-and-attempts).
- **Needs in the project config** lists what the project must define for the file to load. A name with `@1` or another version is published by Daggry or a catalog. A bare name, such as `"editor"`, is your project's. `project` stands for the validators the project names in `verification`. See [Set up a project](/guide/how-to/set-up-a-project).

For every key, see the [Workflow file reference](/reference/workflow-schema).

## Examples for any work

### Review a document

**Use when** a document must meet a list of review rules before a person approves it, such as a contract or a policy.

**Objective:** the issue. It names the document and the rules it must meet.

**Code decides:** `project` validates structure, such as required sections and cross-references. `house_style@1` is a validator from your organisation's catalog. `coverage@1` passes when every criterion of the plan is covered.

```yaml
format: "daggry/workflow@1"
workflow:
  name: "review a document"
  purpose: "Revise a document until it meets the review rules, then get the owner's yes."
  inputs:  ["work_item@1"]
  outputs: ["change@1"]
  steps:
    outline:
      uses: "agent@1"
      lead: "editor"
      consumes: ["work_item@1"]
      produces: ["plan@1"]
      approvals: ["document_owner"]
    revise:
      uses: "agent@1"
      lead: "technical_writer"
      consumes: ["plan@1"]
      produces: ["change@1"]
      approvals: ["project", "house_style@1", "coverage@1", "document_owner"]
      attempts: 5
```

**Needs in the project config:** the specialists `editor` and `technical_writer`, the approver `document_owner`, `verification.canonical`, and the catalog validator `house_style@1`.

The plan turns the rules into criteria, and the document owner approves it. `revise` then works until the validators pass and every criterion is covered. Only then is the document owner asked: a person, not a validator, decides whether the document says the right thing, and approves the exact change that the validators measured.

### Refresh and publish data

**Use when** a dataset is rebuilt from its sources again and again, and a person must say yes before each new version is published. No agent works in this example.

**Objective:** a schedule trigger's standing text, such as "Rebuild the sales dataset from its sources". No specialist reads it here. Daggry still seals it, so the trail shows what the run was for.

**Code decides:** `data_ok`, for example row counts and required columns.

```yaml
format: "daggry/workflow@1"
workflow:
  name: "refresh and publish data"
  purpose: "Rebuild a dataset from its sources and publish it after a person says yes."
  inputs:  []
  outputs: ["merge_commit@1"]
  steps:
    refresh:
      uses: "command@1"
      runs: "refresh_data"
      produces: ["change@1"]
      approvals: ["data_ok", "data_owner"]
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
    publish:
      uses: "merge_pull_request@1"
      consumes: ["change@1", "pull_request@1"]
      produces: ["merge_commit@1"]
```

**Needs in the project config:** the command `refresh_data`, the validator `data_ok` and the approver `data_owner`.

The data owner is asked only after `data_ok` has passed. No agent is in this workflow, so nothing can rework the data: a failing `data_ok` fails the run, and a question from the data owner is sealed as input while the run keeps waiting for a yes.

## Examples for software

### Ship a change from an issue

**Use when** you want to turn an issue into a merged pull request with tests written first.

**Objective:** the issue: its title and body when the run starts.

**Code decides:** each new test fails on the version the run started from (`fails_on_baseline@1`). After the work, the test suite passes, nothing that passed before fails, and every criterion is covered (`devgate@3`, `coverage@1`).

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

**Needs in the project config:** the specialists `product_manager`, `software_architect`, `test_engineer`, `developer` and `code_reviewer`, the area `tests`, the kind `review`, the approvers `product_owner` and `maintainer`, `verification.canonical`, and the catalog check `devgate@3`. For the whole file, see [Set up a project](/guide/how-to/set-up-a-project).

The steps run in this order: `pm`, `architect`, `test_writer`, `dev`, `open`, `code_review`, `merge`. `devgate@3` is a catalog check. It expands to `project`, `licence_terms@1`, `no_regression@1`. `test_writer` writes one test for each criterion, and `freeze` keeps those tests fixed once the step has passed. See [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first). For this workflow told as one evening, see [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr).

### Write a sourced report

**Use when** the result is a document and every claim needs a source.

**Objective:** the issue. It asks the question the report must answer.

**Code decides:** every cited source exists (`sources_resolve`), every claim carries a citation (`every_claim_cited`), and every criterion of the plan is covered (`coverage@1`).

```yaml
format: "daggry/workflow@1"
workflow:
  name: "sourced report"
  purpose: "Answer a question in a report where every claim has a source."
  inputs:  ["work_item@1"]
  outputs: ["pull_request@1"]
  steps:
    questions:
      uses: "agent@1"
      lead: "researcher"
      consumes: ["work_item@1"]
      produces: ["plan@1"]
      approvals: ["report_editor"]
    research:
      uses: "agent@1"
      lead: "researcher"
      consumes: ["plan@1"]
      produces: ["sources"]
      approvals: ["sources_resolve"]
    write:
      uses: "agent@1"
      lead: "technical_writer"
      consumes: ["plan@1", "sources"]
      produces: ["change@1"]
      approvals: ["project", "every_claim_cited", "coverage@1", "report_editor"]
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
```

**Needs in the project config:** the specialists `researcher` and `technical_writer`, the kind `sources`, the validators `sources_resolve` (with `judges: [sources]`) and `every_claim_cited` (with `reads: [sources]`), the approver `report_editor`, and `verification.canonical`.

`sources` is a kind this project defines. The researcher hands the list of sources in, and Daggry seals it in the trail. `judges: [sources]` means that `sources_resolve` decides on the sources, not on a change. `reads: [sources]` gives `every_claim_cited` the sealed list while it measures the report.

### Process a list of items

**Use when** you want to work through a list, such as triaging a backlog, where each item is independent and you want it verified and sealed on its own.

**Objective:** one issue for each item. A trigger in the tenant config starts a run when an issue gets the label.

**Code decides:** each note has a label, a priority and a reason (`note_complete`).

```yaml
format: "daggry/workflow@1"
workflow:
  name: "triage one item"
  purpose: "Write a triage note for one item of the inbox."
  inputs:  ["work_item@1"]
  outputs: ["pull_request@1"]
  steps:
    note:
      uses: "agent@1"
      lead: "code_reviewer"
      consumes: ["work_item@1"]
      produces: ["change@1"]
      approvals: ["note_complete"]
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
```

**Needs in the project config:** the specialist `code_reviewer`, the validator `note_complete` and the area `triage` (where the specialist can write). In the tenant config: a trigger that starts a run for each item, such as an issue label.

A run cannot take the items of a list one by one. So the list lives outside the run, as one issue for each item or as a file in the repository, and each item gets a run of its own, with its own validators and its own pull request. The cost: the list is tracked outside the run, and there is one pull request for each item.

### Migrate files in batches

**Use when** you have a large mechanical change that you want planned in batches and decided by code.

**Objective:** text you give when you start the run, such as "Migrate every config file to the v2 format".

**Code decides:** every migrated file parses in the new format (`parses_v2`), every criterion of the plan is covered (`coverage@1`), and nothing that passed before fails (`no_regression@1`).

```yaml
format: "daggry/workflow@1"
workflow:
  name: "migrate config files"
  purpose: "Move every config file to the v2 format, in batches that code checks."
  inputs:  ["work_item@1"]
  outputs: ["pull_request@1"]
  steps:
    inventory:
      uses: "command@1"
      runs: "list_config_files"
      produces: ["file_list"]
    batches:
      uses: "agent@1"
      lead: "software_architect"
      consumes: ["file_list"]
      produces: ["migration_plan"]
      approvals: ["maintainer"]
    migrate:
      uses: "agent@1"
      lead: "developer"
      consumes: ["migration_plan"]
      produces: ["change@1"]
      approvals: ["project", "parses_v2", "coverage@1", "no_regression@1"]
      attempts: 8
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
```

**Needs in the project config:** the command `list_config_files`, the kinds `file_list` and `migration_plan` (with `extends: plan@1`), the specialists `software_architect` and `developer`, the validator `parses_v2`, the approver `maintainer`, and `verification.canonical`.

The plan groups the files into batches, one criterion for each, and the maintainer approves it. `migrate` is one step: each try works on every batch that is still uncovered, up to 8 tries. This has a cost, and you should know it. Every try but the last is a non-pass in the trail, and nobody can approve one batch on its own. If you need a yes for each batch, start one run for each batch from a trigger instead.

### Update documentation

**Use when** a reported documentation issue should be fixed and merged with no person, as long as the fix is small.

**Objective:** the issue. It names the pages and what must change.

**Code decides:** links resolve (`docs_ok`), and the change stays inside the documentation and within 200 lines (`small_docs`).

```yaml
format: "daggry/workflow@1"
workflow:
  name: "fix documentation"
  purpose: "Correct a reported documentation issue."
  inputs:  ["work_item@1"]
  outputs: ["merge_commit@1"]
  steps:
    write:
      uses: "agent@1"
      lead: "technical_writer"
      consumes: ["work_item@1"]
      produces: ["change@1"]
      approvals: ["docs_ok", "small_docs"]
      attempts: 3
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
    publish:
      uses: "merge_pull_request@1"
      consumes: ["change@1", "pull_request@1"]
      produces: ["merge_commit@1"]
```

**Needs in the project config:** the specialist `technical_writer`, the area `docs`, the validator `links`, the check `docs_ok` and the threshold `small_docs`. For the whole file, see [Set up a project](/guide/how-to/set-up-a-project).

No person is asked. A change outside `docs` or over 200 lines does not pass, and the technical writer gets the facts and makes the change smaller. One thing cannot be made good: `small_docs` also needs that no protected or frozen path was put back in the run, and that count never goes down. After 3 tries that do not pass, the run fails: an unattended run never waits. Your tenant can still require a person before every merge. See [Send the team on a mission](/guide/how-to/autonomy).

### Verify a release

**Use when** you prepare a release. Code builds and validates, a specialist writes the notes, and the release manager says yes to the notes and again before the tag.

**Objective:** the trigger's text or the text you give, such as "Prepare release 2.4: build, validate and write the release notes". The specialist reads the release from the objective.

**Code decides:** the build output (`build_ok`) and the format of the changelog (`changelog_format`).

```yaml
format: "daggry/workflow@1"
workflow:
  name: "verify a release"
  purpose: "Build and validate a release, write its notes and tag it after the release manager says yes."
  inputs:  ["work_item@1"]
  outputs: ["release_tag@1"]
  steps:
    build:
      uses: "command@1"
      runs: "build_release"
      produces: ["change@1"]
      approvals: ["build_ok"]
    notes:
      uses: "agent@1"
      lead: "technical_writer"
      consumes: ["change@1"]
      produces: ["change@1"]
      approvals: ["changelog_format", "release_manager"]
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
    merge:
      uses: "merge_pull_request@1"
      consumes: ["change@1", "pull_request@1"]
      produces: ["merge_commit@1"]
    release:
      uses: "tag_release@1"
      consumes: ["change@1", "merge_commit@1"]
      produces: ["release_tag@1"]
      approvals: ["release_manager"]
```

**Needs in the project config:** the command `build_release`, the specialist `technical_writer`, the validators `build_ok` and `changelog_format`, and the approver `release_manager`. In the tenant config: the effect `tag_release@1`, which your tenant registers.

`notes` consumes and produces the change, so it amends what `build` made. The release manager is asked twice, because each listing of an approver asks. A merge cannot be taken back: at `release`, a reply that is not a yes is sealed as input, and the run keeps waiting for a yes. A change of mind after the merge needs a new run.

### Audit and report

**Use when** you run a read-mostly audit, such as a dependency or configuration scan. There is no person in the workflow, because the review happens on the pull request.

**Objective:** a schedule trigger's standing text, such as "Scan the dependencies and report what is out of date or has a known vulnerability".

**Code decides:** the summary names every finding of the scan (`names_every_finding`).

```yaml
format: "daggry/workflow@1"
workflow:
  name: "dependency audit"
  purpose: "Scan the dependencies and report what is out of date or has a known vulnerability."
  inputs:  []
  outputs: ["pull_request@1"]
  steps:
    scan:
      uses: "command@1"
      runs: "scan_dependencies"
      produces: ["scan_report"]
    summarize:
      uses: "agent@1"
      lead: "code_reviewer"
      consumes: ["scan_report"]
      produces: ["change@1"]
      approvals: ["names_every_finding"]
    open:
      uses: "open_pull_request@1"
      consumes: ["change@1"]
      produces: ["pull_request@1"]
```

**Needs in the project config:** the command `scan_dependencies`, the kind `scan_report`, the validator `names_every_finding` (with `reads: [scan_report]`) and the specialist `code_reviewer`.

The scan hands in its report as `scan_report`, a kind this project defines, and Daggry seals it in the trail. The validator reads the sealed report, so the summary is measured against what the scan found, not against what the agent says it found. The run ends with a draft pull request for you to read.

Related:

- [Write a workflow](/guide/how-to/write-a-workflow)
- [When work does not pass](/guide/how-to/rework-and-attempts)
- [Workflow file reference](/reference/workflow-schema)
