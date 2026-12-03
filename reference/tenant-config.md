# Tenant config

*Reference*

The tenant config is one YAML document that holds what your organisation decides for its factory: who the people are, what starts a run, which workflows, catalogs and areas each repository can use, where a person must always approve, and every limit. Read this page to look up a key. For the steps, follow [Set up a tenant](/guide/how-to/set-up-a-tenant).

The control plane holds the document outside every runner, so no agent can change it. A run pins what it uses from it in the run lock, the first record of the run: the groups it can ask, with their members, and the digest of every catalog entry it names. The evidence trail therefore shows which rules a run ran under, and a later change to the document applies to new runs only.

The documents on this page are illustrative. `<engine>` stands for the name of a coding-agent engine your installation provides, and `<digest>` for the digest a catalog is pinned at.

<TenantConfigMap />

The diagram pairs the main sections of the document with what each gives a run.

## The document

The smallest tenant config for the example project names the people and their groups, the organisation's catalog, a credential for the engine, and one project with one trigger.

```yaml
format: daggry/tenant@1
people:
  anna: { github: 4411, cli: anna }
  ben:  { github: 5207 }
groups:
  product_owners: [anna]
  maintainers:    [anna, ben]
approval:
  default_group: maintainers
catalogs:
  own: { source: example/factory-catalog, digest: "<digest>", runners: [offline] }
agents:
  engines:
    <engine>:
      credential:
        ref: model-credential
projects:
  example/shop-web:
    start: [maintainers, product_owners]
    workflows:
      allowed: [issue_to_pr]
    groups:
      allowed: [product_owners, maintainers]
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: issue_to_pr }
```

With this document, Anna or Ben labels an issue of `example/shop-web` with `factory`, and a run of the workflow `issue_to_pr` starts. The workflow file, the specialists and the project config are in the repository. See [Set up a project](/guide/how-to/set-up-a-project).

The table lists the sections. Only `format`, always `daggry/tenant@1`, is required.

| Section | What it holds |
|---|---|
| [`people`, `groups`](#people-and-groups) | The people, their identity on each channel, and the groups they are in. |
| [`approval`](#approval) | Where a person must always approve, and the default group. |
| [`catalogs`](#catalogs) | The catalogs the tenant allows, each pinned at a digest. |
| [`agents`](#agents) | The engines that specialists run on, and their credentials. |
| [`limits`](#limits) | The number for everything that repeats. |
| [`conversation`](#conversation) | The channels a run can use. |
| [`projects`](#projects) | The workspaces the factory serves, and what each one is allowed. It holds the [triggers](#triggers) and the [`workflow_limits`](#workflow_limits) of one workspace. |
| [`workflow_limits`](#workflow_limits) | At the top level: limits on a workflow that a model writes, for every workspace. |
| [`orchestration`](#orchestration), [`runners`](#runners) | How jobs are given to runners, the runner images and the runner classes. |
| [`extensions`](#extensions) | What the tenant registers beyond what Daggry ships. |

The document holds no path of a project, no validator and no specialist. Those belong to a project or a catalog. See [The five places](/reference/names#the-five-places).

Every object is closed: a key this page does not define is refused, unless it is an [extension key](/reference/open-formats#extension-keys). The document uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

A name you choose in this document is snake_case: a lowercase letter, then lowercase letters, digits and `_`. This holds for a person, a group, a catalog, a runner class, a trigger and the key of an identity, such as `github`. None of them can contain `-`, so a group named `release-managers` is refused. A channel is the exception: it is a fixed value in kebab-case, such as `github-issue`.

::: details The full document of the example tenant
The sections of this page show parts of this document.

```yaml
format: daggry/tenant@1
people:
  anna: { github: 4411, cli: anna }
  ben:  { github: 5207 }
groups:
  product_owners:  [anna]
  maintainers:     [anna, ben]
  database_admins: [ben]
approval:
  require: [plan]
  default_group: maintainers
catalogs:
  own:  { source: example/factory-catalog, digest: "<digest>", runners: [offline, networked] }
  acme: { source: acme/factory-catalog, digest: "<digest>", runners: [offline] }
agents:
  engines:
    <engine>:
      credential:
        ref: model-credential
runners:
  classes:
    offline:   { module: agent-runner, network: none }
    networked: { module: deterministic-runner, network: open }
orchestration:
  attempts: { max: 3 }
limits:
  attempts: { default: 3, max: 8 }
  stuck_grants: 3
  turns: 10
  remind: 172800
  wait: 1209600
  step: { timeout: 3600, max_spend: 20 }
  run:  { max_spend: 150 }
  body_bytes: 1048576
conversation:
  allowed: [github-issue, cli]
extensions:
  adapters:
    cobertura: { version: 1 }
  effects:
    tag_release@1:
      module: release-tagger
      requires: [change@1, merge_commit@1]
      subject: change@1
      delivers: release_tag@1
      repeatable: false
projects:
  example/shop-web:
    start: [maintainers, product_owners]
    workflows:
      allowed: [issue_to_pr, fix_docs, nightly_export]
    areas: [app, tests, docs, exports, migrations]
    groups:
      allowed: [product_owners, maintainers, database_admins]
    trust_project: true
    workflow_limits:
      author_approval: required
      change_needs_one_of: [project, devgate@3]
      effect_needs_group_of: [maintainers]
      freeze_required: [tests]
      allowed:
        specialists: [developer, technical_writer]
        commands: []
        effects: [open_pull_request@1]
      steps_max: 8
      attempts_total_max: 20
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: issue_to_pr }
      docs_label:    { on: issue-labeled, label: docs, workflow: fix_docs }
      nightly:
        on: schedule
        cron: "0 2 * * *"
        objective: Refresh the export.
        workflow: nightly_export
        conversation: { via: [cli] }
```
:::

## People and groups

`people` and `groups` say who Daggry listens to. A workflow never names a person: it lists an approver, the project config binds the approver to a group, and the group is defined here.

```yaml
people:
  anna: { github: 4411, cli: anna }
  ben:  { github: 5207 }
groups:
  product_owners:  [anna]
  maintainers:     [anna, ben]
  database_admins: [ben]
```

The table lists the keys.

| Key | Meaning |
|---|---|
| `people.<name>` | One person. The entry holds the person's identity on each channel, and at least one. |
| `people.<name>.github` | The person's numeric GitHub id. Daggry uses it on the channel `github-issue`. |
| `people.<name>.cli` | The person's identity on the channel `cli`. |
| `groups.<name>` | A list of people, by their names in `people`. |

These rules apply.

- **Any one member can say yes.** A yes from one member of the group that was asked seals the approval. Daggry cannot require a count of yeses from one group. See [Approvers](/reference/approvals#approvers).
- **A group is used by name.** An approver of a project binds one in `group`. A project entry lists the groups that can start a run in `start`. `approval.default_group` names the group of `human@3`.
- **The run lock pins the groups and their members.** Each run records the groups it can ask, with the members and their identities when the run started. A change here applies to new runs only, and a verifier can check who could approve.
- **A group names known people.** A group that names a person `people` lacks is refused.

Daggry knows a person on a channel by the identity under the first segment of the channel's name: `github` for the channel `github-issue`. For who can comment and how a yes is read, see [Comments and approvals](/reference/conversation).

## approval

The `approval` section holds the tenant's last word: the points where a run always asks a person, whatever the workflow lists. The table lists the keys.

| Key | Meaning |
|---|---|
| `approval.require` | The points where a person is always asked: `plan`, `effect` or both. Absent: no point is forced. |
| `approval.default_group` | The group of `human@3`, the approver that ships with Daggry, and so the group of every forced approval that Daggry adds. |

```yaml
approval:
  require: [plan]
  default_group: maintainers
```

With `plan`, a person approves every plan. With `effect`, a person approves before every effect step. A forced approval never refuses a workflow: where a step lists no approver for the point, the loader adds `human@3` to the end of the step's `approvals`, and `daggry check` prints it. No workflow, project or threshold can remove a forced approval. For the full rule, see [Forced approvals](/reference/approvals#forced-approvals).

A project entry can add points for one workspace, in `projects.<workspace>.approval.require`. It adds and never removes one.

Set `default_group` when you set `require`, or when a workflow lists `human@3`.

## catalogs

The `catalogs` section lists the catalogs this tenant allows. A catalog publishes what several projects share, under names such as `devgate@3`. A published name is defined by what Daggry ships, by a catalog listed here, or by an effect this document registers. See [Catalog](/reference/catalog).

```yaml
catalogs:
  own:  { source: example/factory-catalog, digest: "<digest>", runners: [offline, networked] }
  acme: { source: acme/factory-catalog, digest: "<digest>", runners: [offline] }
```

The table lists the keys of `catalogs.<name>`.

| Key | Required | Meaning |
|---|---|---|
| `source` | yes | The workspace that holds the catalog. |
| `digest` | yes | The digest the catalog is pinned at. Runs read the catalog at this digest and at no other. |
| `runners` | no | The runner classes the catalog's commands, validators and specialists can use, by name. See [runners](#runners). |

These rules apply.

- **A new digest needs a person's yes.** A publisher can change a catalog at any time. Your runs use the new content only after a person changes `digest` here.
- **The name is a prefix.** A workflow can write `"acme/links@1"` to pick the catalog `acme`. The prefix is needed only when two allowed catalogs publish the same name. No catalog can be named `evidence` or `daggry`.
- **A collision is reported early.** When a new catalog would publish a name that another allowed catalog or a registered effect already has, Daggry reports it when this document is edited, before any workflow breaks.
- **A runner class is checked when a run starts.** A catalog entry that needs a class its `runners` list lacks refuses the run.

## agents

The `agents` section names the engines that specialists and rubric judges run on. The table lists the key.

| Key | Meaning |
|---|---|
| `agents.engines.<name>.credential.ref` | The name of the stored secret the engine uses. The document never holds a secret value. |

A specialist names its engine in the `engine` setting of its `AGENT.md`, and the name resolves here and nowhere else. See [Specialists](/reference/project-config#specialists). To limit the engines of one workspace, see `agents.engines` in [projects](#projects).

## limits

Everything that repeats in a run has a number, and the `limits` section holds the tenant's. A lower place can lower a number and never raise it. The table lists every key.

| Key | Unit | Meaning | Default |
|---|---|---|---|
| `limits.attempts.default` | Tries | The tries an agent step gets when it sets no `attempts`. | 3 |
| `limits.attempts.max` | Tries | The most a step's `attempts` can be. A workflow that asks for more is refused (`attempts-over-limit`). | None |
| `limits.stuck_grants` | Grants | The most times a person can grant a stuck step one more allowance. | None |
| `limits.turns` | Replies | The most replies an agent can give in the thread with no new version. | None |
| `limits.remind` | Seconds | How long a run waits for a person before it reminds the people it asked. | 172800 (2 days) |
| `limits.wait` | Seconds | How long a run waits for a person before the wait expires and the run ends `stopped`. It must be above `remind`. | 1209600 (14 days) |
| `limits.step.timeout` | Seconds | The longest one try of a step can run. | None |
| `limits.step.max_spend` | The unit your installation bills in | The most one try of a step can spend. | None |
| `limits.run.max_spend` | The unit your installation bills in | The most one run can spend. | None |
| `limits.body_bytes` | Bytes | The largest body a step can hand in for a kind that is not a change. A larger one is refused. | None |

Daggry has a default for three keys. Set each of the others that you rely on.

The table lists who can lower a limit.

| Limit | Lowered by |
|---|---|
| `limits.attempts.max` | `attempts` on a step of a workflow. |
| `limits.wait`, `limits.turns` | `wait` and `turns` of an approver in the project config. A `wait` at or below `limits.remind` is refused. |
| `limits.step` | `timeout` and `max_spend` of a specialist, and `timeout` of a command. |

For what happens when a step reaches a limit, see [Bounds](/reference/workflow-rules#bounds).

## conversation

The `conversation` section lists the channels this tenant allows. A channel is where the thread of a run happens. The workflow never names one.

| Key | Meaning |
|---|---|
| `conversation.allowed` | The channels, such as `github-issue` and `cli`. At least one. The first is the default place of record. |

A project picks from this list in `conversation.via` of its [Project config](/reference/project-config#conversation), and a [trigger](#triggers) can set its own. A channel that this list lacks is refused. See [Comments and approvals](/reference/conversation).

## projects

The `projects` section lists the workspaces the factory serves and what the tenant allows each. A run starts only for a listed workspace. The key of an entry is the workspace id, such as `example/shop-web`.

```yaml
projects:
  example/shop-web:
    start: [maintainers, product_owners]
    workflows:
      allowed: [issue_to_pr, fix_docs, nightly_export]
    areas: [app, tests, docs, exports, migrations]
    groups:
      allowed: [product_owners, maintainers, database_admins]
    trust_project: true
```

The table lists the keys of `projects.<workspace>`.

| Key | Meaning |
|---|---|
| `start` | The groups whose members can start a run on this workspace. |
| `workflows.allowed` | The workflows that can run on this workspace. A bare name, such as `issue_to_pr`, is the file `.daggry/workflows/issue_to_pr.yaml` of the project. A name such as `issue_to_pr@2` is a catalog's. |
| `areas` | Area names from the workspace's [Project config](/reference/project-config#areas). A run on this workspace can write only paths inside these areas. At least one. Absent: the tenant does not narrow what a run can write. |
| `groups.allowed` | The groups that the project's approvers can bind. Absent: any group. |
| `trust_project` | Default `true`. With `false`, the project's own validators, judges, checks and thresholds do not count as evidence. |
| `approval.require` | Forced approvals for this workspace, added to the tenant's. See [approval](#approval). |
| `agents.engines` | The engines that can work on this workspace. Absent: all of them. |
| `image` | The runner image, by its name in `runners.images`. Absent: the default image. |
| [`triggers`](#triggers) | What starts a run on this workspace. |
| [`workflow_limits`](#workflow_limits) | Limits on a workflow that a model writes. |

**`trust_project: false`.** Use it for a workspace whose own validators you do not accept as proof. A workflow that names a validator, a judge, a check or a threshold of the project config is then refused when the run starts. Published ones still count: what Daggry ships and what an allowed catalog publishes. The project's areas, commands, kinds, approvers and specialists still apply. See [When a validator counts as evidence](/reference/validators#when-a-validator-counts-as-evidence).

**What Daggry checks, and when.** A name this document lacks is refused: a group in `start` that `groups` lacks, or a trigger whose workflow the workspace is not allowed. When the tenant allows a catalog workflow for a workspace, Daggry checks that the project has what the workflow requires (`missing-requirement`). Some names depend on the workspace, so Daggry checks them when a run starts and refuses the run if one fails: an area the project config lacks, a tool the image lacks, a group the workspace cannot use, a runner class a catalog cannot use.

### Triggers

A trigger starts a run when something happens on GitHub, so nobody has to run a command. Triggers live here and never in the repository: a workspace never assigns itself a workflow. The workflow file can be in the repository. Which workflow runs, and when, is the tenant's decision. `triggers` is a map from a trigger name to its entry.

<TriggerRouting />

The diagram shows the three triggers of the example project and the workflow each starts: two labels and a schedule.

```yaml
projects:
  example/shop-web:
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: issue_to_pr }
      docs_label:    { on: issue-labeled, label: docs, workflow: fix_docs }
      nightly:
        on: schedule
        cron: "0 2 * * *"
        objective: Refresh the export.
        workflow: nightly_export
        conversation: { via: [cli] }
```

The table lists the keys of a trigger.

| Key | Required | Meaning |
|---|---|---|
| `on` | yes | What starts the run: `issue-labeled`, `issue-typed`, `pull-request-opened` or `schedule`. |
| `label` | with `issue-labeled` | The label. |
| `issue_type` | with `issue-typed` | The issue type. |
| `cron` | with `schedule` | When to run, as a five-field cron expression in UTC. |
| `objective` | with `schedule` | The standing objective of every run the trigger starts. With an issue or a pull request it is optional, and it comes before their text. |
| `workflow` | yes | A workflow in the workspace's `workflows.allowed`. |
| `conversation.via` | no | The channels of the runs this trigger starts, in place of the project's. Each must be in the tenant's `conversation.allowed`. |

These rules apply to triggers.

- **Many triggers, one workflow.** Several triggers can start the same workflow, and a project can have any number of triggers.
- **Every run has an objective.** For `issue-labeled` and `issue-typed`, the objective is the title and the body of the issue, and the run talks to you there. For `pull-request-opened`, it is the title and the body of the pull request. For `schedule`, it is the trigger's `objective`. Daggry seals the objective as the work item when the run starts, with the trigger's name and the fields of the event beside it. The text takes no placeholders: a specialist reads the event fields from the same record.
- **A schedule has no issue to start from.** On the channel `github-issue`, Daggry opens an issue for each scheduled run, with the objective as its text, and the run reports and asks there. The trigger `nightly` sets its own channel, `cli`.
- **Only a member of a `start` group starts a run, and an issue has one run at a time.** See [Starting, waiting and stopping](/reference/conversation#starting-waiting-and-stopping).
- **The trail names the trigger.** The work item of the run holds the objective and the trigger that started it, and `daggry status` shows the trigger.

Daggry's GitHub App watches the repository for these events. See [Install Daggry](/guide/how-to/deploy).

### workflow_limits {#workflow_limits}

A model can write a workflow file for one request. Most teams never need this. `workflow_limits` says what such a file must hold before Daggry runs it. A file outside the limits is refused (`workflow-limit`).

```yaml
workflow_limits:
  author_approval: required
  change_needs_one_of: [project, devgate@3]
  effect_needs_group_of: [maintainers]
  freeze_required: [tests]
  allowed:
    specialists: [developer, technical_writer]
    commands: []
    effects: [open_pull_request@1]
  steps_max: 8
  attempts_total_max: 20
```

The table lists the keys of `projects.<workspace>.workflow_limits`.

| Key | Requires |
|---|---|
| `author_approval` | `required` or `waived`. Unless it is `waived`, the run waits, with `waiting_for: workflow`, until a person says yes to the digest of the file. |
| `change_needs_one_of` | Every step that produces `change@1` lists at least one of these in `approvals`. A bare name is the project's. |
| `effect_needs_group_of` | Every effect step lists an approver bound to one of these groups, or `human@3` when the default group is one of them. The rule names groups, so a project cannot meet it with a look-alike name. |
| `freeze_required` | A step whose change touches one of these areas lists the area in `freeze`. This is checked when the step seals. |
| `allowed.specialists`, `allowed.commands`, `allowed.effects` | The specialists, commands and effects the file can name. An empty list allows none. |
| `steps_max` | The most steps the file can hold. |
| `attempts_total_max` | The most attempts the steps of the file can have, added together. |

A `workflow_limits` section can also sit at the top level of the document, beside `projects`. It holds for every workspace. It takes published names and group names only, and it has no `freeze_required`, because a bare name and an area belong to one project.

For how Daggry loads and seals such a file, see [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes).

## Who can narrow what

Everything a run uses is defined in one of five places, and a lower place can only narrow what a higher place allows. The order is platform, tenant config, catalog, project config, workflow file.

<FivePlaces />

The diagram shows the five places from top to bottom, who owns each, and the one rule between them. For what each place holds, see [The five places](/reference/names#the-five-places).

The table lists what this document sets and how a lower place narrows it.

| The tenant sets | A lower place narrows it with |
|---|---|
| The areas of a workspace, `projects.<workspace>.areas` | `writes` of a specialist or a command, and `freeze` on a step. |
| The groups a workspace can use, `groups.allowed` | `group` of an approver in the project config. |
| The channels, `conversation.allowed` | `conversation.via` in the project config. |
| The runner classes of a catalog, `catalogs.<name>.runners` | `needs.runner` of a command, a validator or a specialist. |
| The numbers in `limits` | `attempts` on a step, `wait` and `turns` of an approver, `timeout` and `max_spend` of a specialist, `timeout` of a command. |
| Forced approvals, `approval.require` | Nothing. A project entry of this document can add a point. No place removes one. |

Only a person widens a rule, and the act is sealed: an approval, an [unfreeze grant](/reference/protected-paths#unfreeze-grant), or a grant to a step that is stuck. An agent can change none of the five places.

## Other sections

You rarely change these sections after the first setup.

### orchestration

The `orchestration` section holds the limits Daggry follows when it gives jobs to runners. The table lists the keys.

| Key | Meaning |
|---|---|
| `orchestration.concurrency_cap` | The most jobs that run at one time for this tenant. |
| `orchestration.lease_seconds` | The length of a job lease. |
| `orchestration.attempts.max` | The most times one job is started, the retries after a crash included. A job that needs one more fails the run. |
| `orchestration.retry.backoff_seconds` | The wait before a retry of a job starts after a lapsed lease. |
| `orchestration.parking.max_seconds` | The longest a run stays `parked` before it fails. See [States and reasons](/reference/api#states-and-reasons). |

A retry of a job is a new runner that takes over after a crash. It is never an attempt of a step: `limits.attempts` and the `attempts` of a workflow count tries of an agent step. See [Bounds](/reference/workflow-rules#bounds).

### runners

The `runners` section holds the images that run steps, and the isolation class of each sort of runner. The table lists the keys.

| Key | Meaning |
|---|---|
| `runners.images.<name>.image` | The image reference, by digest. |
| `runners.images.<name>.tools` | The tools the image holds, by the labels a project config uses in `needs.tools`. |
| `runners.images.<name>.default` | `true` on at most one image: the one a workspace gets when its project entry names none. |
| `runners.classes.<name>.module` | `deterministic-runner` or `agent-runner`. |
| `runners.classes.<name>.network` | `none` or `open`. With `none`, a runner of the class has no network. With `open`, it can reach the network. |
| `runners.classes.<name>.model_credential` | Optional. Whether a runner of the class holds an engine's credential. |

**When `model_credential` is absent.** A runner of the class uses the credential of its engine in `agents.engines`. A `deterministic-runner` class never holds an engine's credential: for it the value is always `false`, and `true` is refused.

**The runner class decides.** What a step can reach, and whether its runner holds an engine's credential, depends on the class of its runner and on nothing else. What an `agent-runner` class with `network: none` can still reach, such as its engine, is not defined yet. See [Open points](/roadmap#open-points).

A specialist, a command and a validator ask for a class by name in `needs.runner`. No class gives a runner the signing key.

### extensions

The `extensions` section registers what a tenant adds to what Daggry ships: readers of more output formats, and more effects. Most tenants leave it out. For what ships, see [What Daggry ships](/reference/platform).

```yaml
extensions:
  adapters:
    cobertura: { version: 1 }
  effects:
    tag_release@1:
      module: release-tagger
      requires: [change@1, merge_commit@1]
      subject: change@1
      delivers: release_tag@1
      repeatable: false
```

The table lists the keys.

| Key | Meaning |
|---|---|
| `extensions.adapters.<format>.version` | Registers a reader for one more output format of a tool. A validator's `output` names the format. The version is a whole number or a string. |
| `extensions.effects.<name@N>` | Registers one more effect that a step can name in `uses`. The key is a published name, such as `tag_release@1`. |
| `extensions.effects.<name@N>.module` | The module that delivers the effect. It runs in the control plane. |
| `extensions.effects.<name@N>.requires` | The kinds a step that uses the effect must consume. A step that lacks one is refused (`performer-requirement`). |
| `extensions.effects.<name@N>.subject` | The one consumed kind that the step's `approvals` decide on. |
| `extensions.effects.<name@N>.delivers` | The fact kind the effect delivers, such as `release_tag@1`. The step's `produces` must be exactly this kind (`effect-produces-mismatch`). It cannot be a kind Daggry ships. |
| `extensions.effects.<name@N>.repeatable` | `true` or `false`. With `false`, nothing can amend the subject in the run after the effect has delivered. See [Rework](/reference/workflow-rules#rework). |

All five keys of an effect are required. A registered effect resolves like a name Daggry ships, for this tenant only: a workflow writes `uses: "tag_release@1"`. A registered name cannot take a name Daggry ships, such as `open_pull_request@1`. A name that Daggry does not ship and this section does not register is refused.

## Where it lives

The control plane holds the document, outside every runner and every workspace. A person changes it. No run, no step and no agent writes it.

::: details Documents that Daggry refuses
The table is a short, representative set.

| Input | Refusal |
|---|---|
| No `format` key, or `format: daggry/tenant@2` | Missing `format`, or a version Daggry does not know. |
| A group that names a person `people` lacks | An unknown person. |
| A person with no identity: `carl: {}` | A person needs an identity on at least one channel. |
| `limits` with `remind: 172800` and `wait: 86400` | A `wait` at or below `remind`. The run would stop before anyone was reminded. |
| `extensions.effects` with the key `open_pull_request@1` | A name Daggry ships. |
| An effect with no `repeatable` | A registered effect declares all five keys. |
| A catalog named `evidence` | A reserved name. |
| An `agents.engines` entry with `credential: {value: ...}` | An unknown key. A credential is given by `ref` only. |
| A project entry with `areas: ["src/**"]` | Not an area name. The project config defines the paths. |
| A trigger with `on: schedule` and no `objective` | A scheduled run needs an objective. |
| A runner class with `module: deterministic-runner` and `model_credential: true` | A deterministic runner never holds an engine's credential. |
| `retries: 3` at the top level | An unknown key without a namespace. |
:::

## Schema

The tenant config has a published JSON Schema (draft 2020-12): [daggry-tenant-v1.json](/schemas/daggry-tenant-v1.json). A schema checks shape only. It does not check that a name exists, such as a person in a group, or that `wait` is above `remind`.

::: details Schema: tenant config
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/tenant@1",
  "title": "daggry/tenant@1: the tenant config",
  "type": "object",
  "required": [
    "format"
  ],
  "additionalProperties": false,
  "patternProperties": {
    "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
  },
  "properties": {
    "format": {
      "const": "daggry/tenant@1"
    },
    "people": {
      "type": "object",
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "additionalProperties": {
        "type": "object",
        "minProperties": 1,
        "additionalProperties": false,
        "patternProperties": {
          "^[a-z][a-z0-9_]*$": {
            "oneOf": [
              {
                "type": "string",
                "minLength": 1
              },
              {
                "type": "integer",
                "minimum": 1
              }
            ]
          },
          "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
        },
        "description": "One person: their identity on each channel, such as github and cli."
      },
      "description": "The people, keyed by name."
    },
    "groups": {
      "type": "object",
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "additionalProperties": {
        "type": "array",
        "items": {
          "$ref": "#/$defs/name"
        },
        "uniqueItems": true,
        "description": "Names of people. Any one member can say yes."
      },
      "description": "Named lists of people."
    },
    "approval": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "require": {
          "type": "array",
          "items": {
            "enum": [
              "plan",
              "effect"
            ]
          },
          "uniqueItems": true,
          "description": "The points where a person is always asked."
        },
        "default_group": {
          "$ref": "#/$defs/name",
          "description": "The group of human@3 and of a forced approval."
        }
      }
    },
    "catalogs": {
      "type": "object",
      "propertyNames": {
        "allOf": [
          {
            "$ref": "#/$defs/name"
          },
          {
            "not": {
              "enum": [
                "evidence",
                "daggry"
              ]
            }
          }
        ]
      },
      "additionalProperties": {
        "type": "object",
        "additionalProperties": false,
        "patternProperties": {
          "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
        },
        "properties": {
          "source": {
            "$ref": "#/$defs/text",
            "description": "The workspace that holds the catalog."
          },
          "digest": {
            "$ref": "#/$defs/text",
            "description": "The digest the catalog is pinned at."
          },
          "runners": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/name"
            },
            "uniqueItems": true,
            "description": "The runner classes the catalog's commands, validators and specialists can use."
          }
        },
        "required": [
          "source",
          "digest"
        ]
      },
      "description": "The catalogs this tenant allows, keyed by name. No catalog can be named evidence or daggry."
    },
    "agents": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "engines": {
          "type": "object",
          "propertyNames": {
            "$ref": "#/$defs/text"
          },
          "additionalProperties": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "credential": {
                "type": "object",
                "additionalProperties": false,
                "patternProperties": {
                  "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
                },
                "properties": {
                  "ref": {
                    "$ref": "#/$defs/text"
                  }
                },
                "required": [
                  "ref"
                ]
              }
            },
            "required": [
              "credential"
            ]
          }
        }
      }
    },
    "runners": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "images": {
          "type": "object",
          "propertyNames": {
            "$ref": "#/$defs/text"
          },
          "additionalProperties": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "image": {
                "$ref": "#/$defs/text"
              },
              "tools": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/label"
                }
              },
              "default": {
                "type": "boolean"
              }
            },
            "required": [
              "image"
            ]
          }
        },
        "classes": {
          "type": "object",
          "propertyNames": {
            "$ref": "#/$defs/name"
          },
          "additionalProperties": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "module": {
                "enum": [
                  "deterministic-runner",
                  "agent-runner"
                ]
              },
              "network": {
                "enum": [
                  "none",
                  "open"
                ]
              },
              "model_credential": {
                "type": "boolean",
                "description": "Whether a runner of the class holds an engine's credential. Absent: a runner of the class uses the credential of its engine in agents.engines. Always false for deterministic-runner."
              }
            },
            "required": [
              "module",
              "network"
            ],
            "if": {
              "properties": {
                "module": {
                  "const": "deterministic-runner"
                }
              },
              "required": [
                "module"
              ]
            },
            "then": {
              "properties": {
                "model_credential": {
                  "const": false
                }
              }
            }
          }
        }
      }
    },
    "orchestration": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "concurrency_cap": {
          "type": "integer",
          "minimum": 1
        },
        "lease_seconds": {
          "type": "integer",
          "minimum": 1
        },
        "attempts": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "max": {
              "type": "integer",
              "minimum": 1,
              "description": "The most times one job is started, the retries after a crash included."
            }
          }
        },
        "retry": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "backoff_seconds": {
              "type": "integer",
              "minimum": 0
            }
          }
        },
        "parking": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "max_seconds": {
              "type": "integer",
              "minimum": 1
            }
          }
        }
      }
    },
    "limits": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "attempts": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "default": {
              "type": "integer",
              "minimum": 1,
              "description": "The tries an agent step gets when it sets no attempts."
            },
            "max": {
              "type": "integer",
              "minimum": 1,
              "description": "The most a step's attempts can be."
            }
          }
        },
        "stuck_grants": {
          "type": "integer",
          "minimum": 0,
          "description": "The most times a person can grant a stuck step one more allowance."
        },
        "turns": {
          "type": "integer",
          "minimum": 1,
          "description": "The most replies by an agent in the thread with no new version."
        },
        "remind": {
          "type": "integer",
          "minimum": 1,
          "description": "Seconds before a waiting run reminds the people it asked."
        },
        "wait": {
          "type": "integer",
          "minimum": 1,
          "description": "Seconds before a wait expires and the run stops."
        },
        "step": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "timeout": {
              "type": "integer",
              "minimum": 1,
              "description": "Seconds."
            },
            "max_spend": {
              "type": "number",
              "exclusiveMinimum": 0
            }
          }
        },
        "run": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "max_spend": {
              "type": "number",
              "exclusiveMinimum": 0
            }
          }
        },
        "body_bytes": {
          "type": "integer",
          "minimum": 1,
          "description": "The largest body a step can hand in, in bytes."
        }
      },
      "description": "The number for everything that repeats."
    },
    "conversation": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "allowed": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/channel"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The channels this tenant allows, such as github-issue and cli."
        }
      }
    },
    "workflow_limits": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "author_approval": {
          "enum": [
            "required",
            "waived"
          ],
          "description": "required: a run waits until a person says yes to a workflow a model wrote."
        },
        "change_needs_one_of": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/publishedName"
          },
          "uniqueItems": true,
          "description": "Every step that produces change@1 lists at least one of these."
        },
        "effect_needs_group_of": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/name"
          },
          "uniqueItems": true,
          "description": "Every effect step lists an approver bound to one of these groups."
        },
        "allowed": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "specialists": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/publishedName"
              },
              "uniqueItems": true
            },
            "commands": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/publishedName"
              },
              "uniqueItems": true
            },
            "effects": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/publishedName"
              },
              "uniqueItems": true
            }
          }
        },
        "steps_max": {
          "type": "integer",
          "minimum": 1
        },
        "attempts_total_max": {
          "type": "integer",
          "minimum": 1
        }
      },
      "description": "Limits on a workflow a model writes, for every workspace. Published names and group names only."
    },
    "extensions": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "adapters": {
          "type": "object",
          "propertyNames": {
            "$ref": "#/$defs/formatName"
          },
          "additionalProperties": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "version": {
                "type": [
                  "string",
                  "integer"
                ],
                "minLength": 1,
                "minimum": 1
              }
            },
            "required": [
              "version"
            ]
          },
          "description": "Readers of more validator output formats, keyed by format name."
        },
        "effects": {
          "type": "object",
          "propertyNames": {
            "type": "string",
            "pattern": "^[a-z][a-z0-9_]*@[1-9][0-9]*$",
            "not": {
              "enum": [
                "agent@1",
                "command@1",
                "open_pull_request@1",
                "merge_pull_request@1",
                "coverage@1",
                "no_regression@1",
                "fails_on_baseline@1",
                "human@3",
                "spec@1",
                "plan@1",
                "change@1",
                "work_item@1",
                "pull_request@1",
                "merge_commit@1",
                "input@1",
                "measurement@1",
                "verdict@1",
                "approval@1",
                "observation@1",
                "run_lock@1"
              ]
            }
          },
          "additionalProperties": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "module": {
                "$ref": "#/$defs/text",
                "description": "The module that delivers the effect."
              },
              "requires": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/kindRef"
                },
                "minItems": 1,
                "uniqueItems": true,
                "description": "The kinds a step that uses the effect must consume."
              },
              "subject": {
                "$ref": "#/$defs/kindRef",
                "description": "The one consumed kind that the step's approvals decide on."
              },
              "delivers": {
                "allOf": [
                  {
                    "$ref": "#/$defs/publishedName"
                  },
                  {
                    "not": {
                      "pattern": "^([a-z][a-z0-9_]*/)?(spec@1|plan@1|change@1|work_item@1|pull_request@1|merge_commit@1|input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$"
                    }
                  }
                ],
                "description": "The fact kind the effect delivers. It cannot be a kind Daggry ships."
              },
              "repeatable": {
                "type": "boolean",
                "description": "False: after the effect has delivered, nothing can amend its subject in the run."
              }
            },
            "required": [
              "module",
              "requires",
              "subject",
              "delivers",
              "repeatable"
            ]
          },
          "description": "Effects this tenant registers, keyed by published name. A key cannot be a name Daggry ships."
        }
      }
    },
    "projects": {
      "type": "object",
      "propertyNames": {
        "$ref": "#/$defs/workspace"
      },
      "additionalProperties": {
        "type": "object",
        "additionalProperties": false,
        "patternProperties": {
          "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
        },
        "properties": {
          "start": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/name"
            },
            "uniqueItems": true,
            "description": "The groups whose members can start a run."
          },
          "workflows": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "allowed": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/ref"
                },
                "uniqueItems": true
              }
            }
          },
          "areas": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/name"
            },
            "minItems": 1,
            "uniqueItems": true,
            "description": "The areas every run on this workspace can write."
          },
          "groups": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "allowed": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/name"
                },
                "uniqueItems": true,
                "description": "The groups a project's approvers can bind."
              }
            }
          },
          "approval": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "require": {
                "type": "array",
                "items": {
                  "enum": [
                    "plan",
                    "effect"
                  ]
                },
                "uniqueItems": true,
                "description": "The points where a person is always asked."
              }
            },
            "description": "Forced approvals for this workspace. It only adds to the tenant's."
          },
          "agents": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "engines": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/text"
                }
              }
            }
          },
          "image": {
            "$ref": "#/$defs/text"
          },
          "trust_project": {
            "type": "boolean",
            "default": true,
            "description": "False: the project's own validators, judges, checks and thresholds do not count as evidence. Published ones do."
          },
          "workflow_limits": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "author_approval": {
                "enum": [
                  "required",
                  "waived"
                ],
                "description": "required: a run waits until a person says yes to a workflow a model wrote."
              },
              "change_needs_one_of": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/ref"
                },
                "uniqueItems": true,
                "description": "Every step that produces change@1 lists at least one of these."
              },
              "effect_needs_group_of": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/name"
                },
                "uniqueItems": true,
                "description": "Every effect step lists an approver bound to one of these groups."
              },
              "allowed": {
                "type": "object",
                "additionalProperties": false,
                "patternProperties": {
                  "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
                },
                "properties": {
                  "specialists": {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/ref"
                    },
                    "uniqueItems": true
                  },
                  "commands": {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/ref"
                    },
                    "uniqueItems": true
                  },
                  "effects": {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/publishedName"
                    },
                    "uniqueItems": true
                  }
                }
              },
              "steps_max": {
                "type": "integer",
                "minimum": 1
              },
              "attempts_total_max": {
                "type": "integer",
                "minimum": 1
              },
              "freeze_required": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/name"
                },
                "uniqueItems": true,
                "description": "A step whose change touches one of these areas must list it in freeze."
              }
            },
            "description": "Limits on a workflow a model writes for this workspace."
          },
          "triggers": {
            "type": "object",
            "additionalProperties": false,
            "patternProperties": {
              "^[a-z][a-z0-9_]*$": {
                "type": "object",
                "additionalProperties": false,
                "patternProperties": {
                  "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
                },
                "properties": {
                  "on": {
                    "enum": [
                      "issue-labeled",
                      "issue-typed",
                      "pull-request-opened",
                      "schedule"
                    ]
                  },
                  "label": {
                    "$ref": "#/$defs/text",
                    "description": "With issue-labeled: the label that starts a run."
                  },
                  "issue_type": {
                    "$ref": "#/$defs/text",
                    "description": "With issue-typed: the issue type that starts a run."
                  },
                  "cron": {
                    "$ref": "#/$defs/text",
                    "description": "With schedule: a five-field cron expression, in UTC."
                  },
                  "workflow": {
                    "$ref": "#/$defs/ref",
                    "description": "A workflow the workspace is allowed. A bare name is the project's. name@N is a catalog's."
                  },
                  "objective": {
                    "$ref": "#/$defs/text",
                    "description": "The standing objective of every run this trigger starts. Required with schedule. With an issue or a pull request, it comes before their text."
                  },
                  "conversation": {
                    "type": "object",
                    "additionalProperties": false,
                    "patternProperties": {
                      "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
                    },
                    "properties": {
                      "via": {
                        "type": "array",
                        "items": {
                          "$ref": "#/$defs/channel"
                        },
                        "minItems": 1,
                        "uniqueItems": true
                      }
                    },
                    "description": "The channels of the runs this trigger starts, in place of the project's."
                  }
                },
                "required": [
                  "on",
                  "workflow"
                ],
                "allOf": [
                  {
                    "if": {
                      "properties": {
                        "on": {
                          "const": "issue-labeled"
                        }
                      },
                      "required": [
                        "on"
                      ]
                    },
                    "then": {
                      "required": [
                        "label"
                      ]
                    }
                  },
                  {
                    "if": {
                      "properties": {
                        "on": {
                          "const": "issue-typed"
                        }
                      },
                      "required": [
                        "on"
                      ]
                    },
                    "then": {
                      "required": [
                        "issue_type"
                      ]
                    }
                  },
                  {
                    "if": {
                      "properties": {
                        "on": {
                          "const": "schedule"
                        }
                      },
                      "required": [
                        "on"
                      ]
                    },
                    "then": {
                      "required": [
                        "cron",
                        "objective"
                      ]
                    }
                  }
                ]
              }
            },
            "description": "What starts a run on this workspace, keyed by trigger name."
          }
        }
      },
      "description": "One entry for each workspace, keyed by workspace id."
    }
  },
  "$defs": {
    "name": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A name: a lowercase letter, then lowercase letters, digits and _."
    },
    "publishedName": {
      "type": "string",
      "pattern": "^(?!(evidence|daggry)/)([a-z][a-z0-9_]*/)?[a-z][a-z0-9_]*@[1-9][0-9]*$",
      "description": "A published name, name@N."
    },
    "ref": {
      "anyOf": [
        {
          "$ref": "#/$defs/name"
        },
        {
          "$ref": "#/$defs/publishedName"
        }
      ],
      "description": "A bare name or a published name."
    },
    "kindRef": {
      "allOf": [
        {
          "$ref": "#/$defs/publishedName"
        },
        {
          "not": {
            "pattern": "^([a-z][a-z0-9_]*/)?(input@1|measurement@1|verdict@1|approval@1|observation@1|run_lock@1)$"
          }
        }
      ],
      "description": "A published kind."
    },
    "text": {
      "type": "string",
      "minLength": 1
    },
    "label": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]*$"
    },
    "workspace": {
      "type": "string",
      "minLength": 1
    },
    "channel": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9-]*$"
    },
    "formatName": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_-]*$"
    }
  }
}
```
:::

## Next steps

The list names the pages to read next.

- For what a workspace says about itself, see [Project config](/reference/project-config).
- For what several projects share, see [Catalog](/reference/catalog).
- For what must pass on a step and how a person is asked, see [Approvals](/reference/approvals).
- For where each definition belongs, see [References](/reference/names).
