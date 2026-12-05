# Workflow examples

A blank workflow file is a slow way to start.
Copy the closest of seven complete workflows for common kinds of work, and change the steps.

The first two examples are for any kind of work. The other five are software examples, where the workspace is a git repository and the result is a pull request. The files are illustrative. Each example is a project of its own.

Two more examples have a page of their own: [a labelled issue to a merged pull request](/guide/how-to/issue-to-pr) and [a documentation fix with no person](/guide/how-to/autonomy).

## How to read an example

You need five things to read any example on this page.

- **Objective** says where the run gets its task from: an issue, a trigger's standing text or text you give `daggry run`. A workflow holds no task of its own. See [Send the team on a mission](/guide/how-to/autonomy).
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

**Needs in the project config:** the specialists `editor` and `technical_writer`, the person validator `document_owner`, the list `core` with `verification.canonical`, and the catalog validator `org/house_style`.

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

**Needs in the project config:** the specialists `researcher` and `technical_writer`, the kind `sources`, the validators `sources_resolve` (with `subjects: [project/sources]`) and `every_claim_cited` (with `reads: [project/sources]`), the person validator `report_editor`, and the list `core` with `verification.canonical`.

`sources` is a kind this project defines. The researcher hands the list of sources in, and Daggry seals it in the trail. `subjects: [project/sources]` means that `sources_resolve` decides on the sources, not on a change. `reads: [project/sources]` gives `every_claim_cited` the sealed list while it measures the report.

### Process a list of items

**Use when** you want to work through a list, such as triaging a backlog, where each item is independent and you want it verified and sealed on its own.

**Objective:** one issue for each item. A trigger in the tenant config starts a run when an issue gets the label.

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

**Needs in the project config:** the specialist `code_reviewer`, the validator `note_complete` and the area `triage` (where the specialist can write). In the tenant config: a trigger that starts a run for each item, such as an issue label.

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

**Needs in the project config:** the command `list_config_files`, the kinds `file_list` and `migration_plan` (with `extends: daggry/plan`), the specialists `software_architect` and `developer`, the validator `parses_v2`, the person validator `maintainer`, and the list `core` with `verification.canonical`.

The plan groups the files into batches, one criterion for each, and the maintainer approves it. `migrate` is one step: each try works on every batch that is still uncovered, up to 8 tries. This has a cost. Every try but the last is a non-pass in the trail, and nobody can approve one batch on its own. If you need a yes for each batch, start one run for each batch from a trigger instead.

### Verify a release

**Use when** you prepare a release. Code builds and validates, a specialist writes the notes, and the release manager says yes to the notes and again before the tag.

**Objective:** the trigger's text or the text you give, such as "Prepare release 2.4: build, validate and write the release notes". The specialist reads the release from the objective.

**Validators decide:** the build output (`build_ok`) and the format of the changelog (`changelog_format`).

```yaml
format: daggry/workflow@1
workflow:
  name: "verify a release"
  purpose: "Build and validate a release, write its notes and tag it after the release manager says yes."
  inputs:  [daggry/work_item]
  outputs: [ops/release_tag]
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
    release:
      uses: ops/tag_release
      consumes: [daggry/change, daggry/merge_commit]
      produces: [ops/release_tag]
      approvals: [project/release_manager]
```

**Needs in the project config:** the command `build_release`, the specialist `technical_writer`, the validators `build_ok` and `changelog_format`, and the person validator `release_manager`. In the tenant config: the effect `ops/tag_release`, which your tenant registers.

`notes` consumes and produces the change, so it amends what `build` made. The release manager is asked twice, because each listing of a person validator asks. A merge cannot be taken back: at `release`, a reply that is not a yes is sealed as input, and the run keeps waiting for a yes. A change of mind after the merge needs a new run.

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

The scan hands in its report as `scan_report`, a kind this project defines, and Daggry seals it in the trail. The validator reads the sealed report, so the summary is measured against what the scan found, not against what the agent says it found. The run ends with a draft pull request for you to read.

Next, learn [why you can trust a run](/guide/concepts/trust).
