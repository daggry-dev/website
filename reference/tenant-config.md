# Tenant config

The tenant config is one YAML document that holds what your organisation decides for its factory. It names the people, what starts a run, and which workflows, catalogs and areas each repository can use. It also says where a person must always approve, and holds every limit. To write one, follow [Set up a tenant](/guide/how-to/set-up-a-tenant).

The control plane holds the document outside every runner, so no agent can change it. A run pins what it uses from it in the run lock, the first record of the run: the groups it can ask, with their members, and the digest of every catalog entry it names. So the evidence trail shows which rules a run ran under. A later change applies to new runs only.

The documents on this page are illustrative. `<engine>` stands for the name of a coding-agent engine your installation provides, and `<digest>` for the digest a catalog is pinned at.

<TenantConfigMap />

## The document

The smallest tenant config for the example project names the people and their groups, the organisation's catalog, a credential for the engine, two runner classes for the catalog's entries (one for agent steps, one for commands and validators), and one project with one trigger.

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
  org: { source: example/factory-catalog, digest: "<digest>", runners: [offline, scripts] }
agents:
  engines:
    <engine>:
      credential:
        ref: model-credential
runners:
  classes:
    offline: { uses: daggry/agent_runner, network: none }
    scripts: { uses: daggry/deterministic_runner, network: none }
projects:
  example/shop-web:
    start: [maintainers, product_owners]
    workflows:
      allowed: [project/issue_to_pr]
    groups:
      allowed: [product_owners, maintainers]
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: project/issue_to_pr }
```

With this document, Anna or Ben labels an issue of `example/shop-web` with `factory`, and a run of the workflow `issue_to_pr` starts. The workflow file, the specialists and the project config are in the repository. See [Set up a project](/guide/how-to/set-up-a-project).

Only `format`, always `daggry/tenant@1`, is required.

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

Every object is closed: a key this page does not define is refused, unless it is an [extension key](/reference/open-formats#extension-keys). A map that is keyed by names you choose, such as `people` or `triggers`, holds those names only. The document uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

A name you choose in this document is snake_case: a lowercase letter, then lowercase letters, digits and `_`. This holds for a person, a group, an alias, a runner class, a trigger and the key of an identity, such as `github`. None of them can contain `-`, so a group named `release-managers` is refused. A channel is the exception: it is a fixed value in kebab-case, such as `github-issue`.

::: details The full document of the example tenant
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
  org:       { source: example/factory-catalog, digest: "<digest>", runners: [offline, networked] }
  acme:      { source: acme/factory-catalog, digest: "<digest>", runners: [offline] }
  acme_next: { source: acme/factory-catalog, digest: "<digest>" }
agents:
  engines:
    <engine>:
      credential:
        ref: model-credential
runners:
  classes:
    offline:   { uses: daggry/agent_runner, network: none }
    networked: { uses: daggry/deterministic_runner, network: open }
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
  output_readers:
    cobertura: { version: 1 }
  effects:
    ops:
      tag_release:
        module: release-tagger
        requires: [daggry/change, daggry/merge_commit]
        subject: daggry/change
        delivers: release_tag
        repeatable: false
projects:
  example/shop-web:
    start: [maintainers, product_owners]
    workflows:
      allowed: [project/issue_to_pr, project/fix_docs, project/nightly_export, org/issue_to_pr]
    areas: [project/app, project/tests, project/docs, project/exports, project/migrations]
    groups:
      allowed: [product_owners, maintainers, database_admins]
    trust_project: true
    workflow_limits:
      author_approval: required
      change_needs_one_of: [project/core, org/devgate]
      effect_needs_group_of: [maintainers]
      freeze_required: [project/tests]
      allowed:
        specialists: [project/developer, org/developer]
        commands: []
        effects: [daggry/open_pull_request, ops/tag_release]
      max_steps: 8
      max_total_attempts: 20
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: project/issue_to_pr }
      docs_label:    { on: issue-labeled, label: docs, workflow: project/fix_docs }
      nightly:
        on: schedule
        cron: "0 2 * * *"
        objective: Refresh the export.
        workflow: project/nightly_export
        conversation: { via: [cli] }
```
:::

## People and groups

`people` and `groups` say who Daggry listens to. A workflow never names a person: it lists a person validator, the project config binds that validator to a group, and the group is defined here.

```yaml
people:
  anna: { github: 4411, cli: anna }
  ben:  { github: 5207 }
groups:
  product_owners:  [anna]
  maintainers:     [anna, ben]
  database_admins: [ben]
```

| Key | Meaning |
|---|---|
| `people.<name>` | One person. The entry holds the person's identity on each channel, and at least one. |
| `people.<name>.github` | The person's numeric GitHub id. Daggry uses it on the channel `github-issue`. |
| `people.<name>.cli` | The person's identity on the channel `cli`. |
| `groups.<name>` | A list of people, by their names in `people`. |

Keep four rules in mind.

- **Any one member can say yes.** See [A person validator](/reference/validators#a-person-validator).
- **A group is used by name.** A person validator of a project binds one in `group`. A project entry lists the groups that can start a run in `start`. `approval.default_group` names the group of `daggry/human` when it is listed directly.
- **The run lock pins the groups and their members.** Each run records the groups it can ask, with the members and their identities when the run started. A change here applies to new runs only, and a verifier can check who could approve.
- **A group names known people.** A group that names a person `people` lacks is refused.

Daggry knows a person on a channel by the identity under the first segment of the channel's name: `github` for the channel `github-issue`. For who can comment and how a yes is read, see [Comments and approvals](/reference/conversation).

## `approval`

The `approval` section holds the tenant's last word: the points where a run always asks a person, whatever the workflow lists.

| Key | Meaning |
|---|---|
| `approval.require` | The points where a person is always asked: `plan`, `effect` or both. Absent: no point is forced. |
| `approval.default_group` | The group of `daggry/human`, the person validator that ships with Daggry, and so the group of every forced approval that Daggry adds. |

```yaml
approval:
  require: [plan]
  default_group: maintainers
```

With `plan`, a person approves every plan. With `effect`, a person approves before every effect step. No workflow, project or validator entry can remove a forced approval. For what the loader adds to a step, see [Forced approvals](/reference/approvals#forced-approvals).

A project entry can add points for one workspace, in `projects.<workspace>.approval.require`. It adds and never removes one.

Set `default_group` when you set `require`, or when a workflow lists `daggry/human`.

## `catalogs`

The `catalogs` section lists the catalogs this tenant allows, each under an alias. A catalog holds what several projects share, under names such as `devgate`. The alias is the origin of its entries: `org/devgate`. See [Catalog](/reference/catalog).

```yaml
catalogs:
  org:       { source: example/factory-catalog, digest: "<digest>", runners: [offline, networked] }
  acme:      { source: acme/factory-catalog, digest: "<digest>", runners: [offline] }
  acme_next: { source: acme/factory-catalog, digest: "<digest>" }
```

| Key | Required | Meaning |
|---|---|---|
| `source` | yes | The workspace that holds the catalog. |
| `digest` | yes | The digest the catalog is pinned at. Runs read the catalog at this digest and at no other. |
| `runners` | no | The runner classes the catalog's commands and specialists can use, by name. See [runners](#runners). |

Keep four rules in mind.

- **A new digest needs a person's yes.** A publisher can change a catalog at any time. Your runs use the new content only after a person changes `digest` here.
- **The alias is the origin.** A workflow writes `org/devgate` for the entry `devgate` of the catalog `org`. No alias can be `daggry`, `project` or `catalog`, and an alias is declared once: a key of `catalogs` cannot also be a key of `extensions.effects`. The document is refused when it is saved otherwise.
- **Two versions are two aliases.** To try a new version of a catalog beside the old one, pin both: `acme` and `acme_next`.
- **A runner class is checked when a run starts.** A catalog entry that needs a class its `runners` list lacks refuses the run.

## `agents`

The `agents` section names the engines that specialists and model validators run on.

| Key | Meaning |
|---|---|
| `agents.engines.<name>.credential.ref` | The name of the stored secret the engine uses. The document never holds a secret value. |

A specialist names its engine in the `engine` setting of its `AGENT.md`, and the name resolves here and nowhere else. See [Specialists](/reference/project-config#specialists). To limit the engines of one workspace, see `agents.engines` in [projects](#projects).

## `limits`

Everything that repeats in a run has a number, and the `limits` section holds the tenant's. A duration is a whole number of seconds, here and in every other section. A lower place can lower a number and never raise it.

| Key | Unit | Meaning | Default |
|---|---|---|---|
| `limits.attempts.default` | Tries | The tries an agent step gets when it sets no `attempts`. | Daggry's default |
| `limits.attempts.max` | Tries | The most a step's `attempts` can be. A workflow that asks for more is refused (`attempts-over-limit`). | None |
| `limits.stuck_grants` | Grants | The most times a person can grant a stuck step one more allowance. | None |
| `limits.turns` | Replies | The most replies an agent can give in the thread with no new version. | None |
| `limits.remind` | Seconds | How long a run waits for a person before it reminds the people it asked. | Daggry's default: see [What Daggry ships](/reference/platform#defaults) |
| `limits.wait` | Seconds | How long a run waits for a person before the wait expires and the run ends `stopped`. It must be above `remind`. | Daggry's default |
| `limits.step.timeout` | Seconds | The longest one try of a step can run. | None |
| `limits.step.max_spend` | The unit your installation bills in | The most one try of a step can spend. | None |
| `limits.run.max_spend` | The unit your installation bills in | The most one run can spend. | None |
| `limits.body_bytes` | Bytes | The largest body a step can hand in for a kind that is not a change. A larger one is refused. | None |

Daggry has a default for three keys, listed under [Defaults](/reference/platform#defaults). Set each of the others that you rely on.

| Limit | Lowered by |
|---|---|
| `limits.attempts.max` | `attempts` on a step of a workflow. |
| `limits.wait`, `limits.turns` | `wait` and `turns` of a person validator in the project config. A `wait` at or below `limits.remind` is refused. |
| `limits.step` | `timeout` and `max_spend` of a specialist, and `timeout` of a command. |

For what happens when a step reaches a limit, see [Bounds](/reference/workflow-rules#bounds).

## `conversation`

The `conversation` section lists the channels this tenant allows. A channel is where the thread of a run happens. The workflow never names one.

| Key | Meaning |
|---|---|
| `conversation.allowed` | The channels, such as `github-issue` and `cli`. At least one. The first is the default place of record. |

A project picks from this list in `conversation.via` of its [Project config](/reference/project-config#conversation), and a [trigger](#triggers) can set its own. A channel that this list lacks is refused. See [Comments and approvals](/reference/conversation).

## `projects`

The `projects` section lists the workspaces the factory serves and what the tenant allows each. A run starts only for a listed workspace. The key of an entry is the workspace id, such as `example/shop-web`.

```yaml
projects:
  example/shop-web:
    start: [maintainers, product_owners]
    workflows:
      allowed: [project/issue_to_pr, project/fix_docs, project/nightly_export, org/issue_to_pr]
    areas: [project/app, project/tests, project/docs, project/exports, project/migrations]
    groups:
      allowed: [product_owners, maintainers, database_admins]
    trust_project: true
```

| Key | Meaning |
|---|---|
| `start` | The groups whose members can start a run on this workspace. |
| `workflows.allowed` | The workflows that can run on this workspace. References: `project/issue_to_pr` is the file `.daggry/workflows/issue_to_pr.yaml` of the project, and `org/issue_to_pr` is an entry of the catalog `org`. |
| `areas` | Area references, `project/<name>`, from the workspace's [Project config](/reference/project-config#areas). A run on this workspace can write only paths inside these areas. At least one. Absent: the tenant does not narrow what a run can write. |
| `groups.allowed` | The groups that the project's person validators can bind. Absent: any group. |
| `trust_project` | Default `true`. With `false`, the project's own validators do not count as evidence, except its person validators. |
| `approval.require` | Forced approvals for this workspace, added to the tenant's. See [approval](#approval). |
| `agents.engines` | The engines that can work on this workspace. Absent: all of them. |
| `image` | The runner image, by its name in `runners.images`. Absent: the default image. |
| [`triggers`](#triggers) | What starts a run on this workspace. |
| [`workflow_limits`](#workflow_limits) | Limits on a workflow that a model writes. |

**`trust_project: false`.** Use it for a workspace whose own validators you do not accept as proof. A workflow that names one of them is then refused when the run starts. A catalog entry counts. A catalog list counts only when its `project/` members do. The project's person validators, areas, commands, kinds and specialists still apply. See [When a validator counts as evidence](/reference/validators#when-a-validator-counts-as-evidence).

**What Daggry checks, and when.** A reference this document lacks is refused: a group in `start` that `groups` lacks, or a trigger whose workflow the workspace is not allowed. When the tenant allows a catalog workflow for a workspace, Daggry checks that the project has what the workflow requires (`missing-requirement`). Some names depend on the workspace, so Daggry checks them when a run starts and refuses the run if one fails: an area the project config lacks, a tool the image lacks, a group the workspace cannot use (among the validators the workflow lists), a runner class a catalog cannot use.

### Triggers

A trigger starts a run when something happens on GitHub, so nobody has to run a command. Triggers live here and never in the repository: a workspace never assigns itself a workflow. The workflow file can be in the repository. Which workflow runs, and when, is the tenant's decision. `triggers` is a map from a trigger name to its entry.

<TriggerRouting />

Each of the three triggers, two labels and a schedule, starts one workflow.

```yaml
projects:
  example/shop-web:
    triggers:
      factory_label: { on: issue-labeled, label: factory, workflow: project/issue_to_pr }
      docs_label:    { on: issue-labeled, label: docs, workflow: project/fix_docs }
      nightly:
        on: schedule
        cron: "0 2 * * *"
        objective: Refresh the export.
        workflow: project/nightly_export
        conversation: { via: [cli] }
```

| Key | Required | Meaning |
|---|---|---|
| `on` | yes | What starts the run: `issue-labeled`, `issue-typed`, `pull-request-opened` or `schedule`. |
| `label` | with `issue-labeled` | The label. |
| `issue_type` | with `issue-typed` | The issue type. |
| `cron` | with `schedule` | When to run, as a five-field cron expression in UTC. |
| `objective` | with `schedule` | The standing objective of every run the trigger starts. With an issue or a pull request it is optional, and it comes before their text. |
| `workflow` | yes | A workflow in the workspace's `workflows.allowed`. |
| `conversation.via` | no | The channels of the runs this trigger starts, in place of the project's. Each must be in the tenant's `conversation.allowed`. |

Keep five rules in mind about triggers.

- **Many triggers, one workflow.** Several triggers can start the same workflow, and a project can have any number of triggers.
- **Every run has an objective.** For `issue-labeled` and `issue-typed`, the objective is the title and the body of the issue, and the run talks to you there. For `pull-request-opened`, it is the title and the body of the pull request. For `schedule`, it is the trigger's `objective`. Daggry seals the objective as the work item when the run starts, with the trigger's name and the fields of the event beside it. The text takes no placeholders: a specialist reads the event fields from the same record.
- **A schedule has no issue to start from.** On the channel `github-issue`, Daggry opens an issue for each scheduled run, with the objective as its text, and the run reports and asks there. The trigger `nightly` sets its own channel, `cli`.
- **Only a member of a `start` group starts a run, and an issue has one run at a time.** See [Starting, waiting and stopping](/reference/conversation#starting-waiting-and-stopping).
- **The trail names the trigger.** The work item of the run holds the objective and the trigger that started it, and `daggry status` shows the trigger.

Daggry's GitHub App watches the repository for these events. See [Install Daggry](/guide/how-to/deploy).

### `workflow_limits` {#workflow_limits}

A model can write a workflow file for one request. Most teams never need this. `workflow_limits` says what such a file must hold before Daggry runs it. A file outside the limits is refused (`workflow-limit`).

```yaml
# in projects.example/shop-web (excerpt)
workflow_limits:
  author_approval: required
  change_needs_one_of: [project/core, org/devgate]
  effect_needs_group_of: [maintainers]
  freeze_required: [project/tests]
  allowed:
    specialists: [project/developer, org/developer]
    commands: []
    effects: [daggry/open_pull_request, ops/tag_release]
  max_steps: 8
  max_total_attempts: 20
```

| Key | Requires |
|---|---|
| `author_approval` | `required` or `waived`. Unless it is `waived`, the run waits, with `waiting_for: workflow`, until a person says yes to the digest of the file. |
| `change_needs_one_of` | Every step that produces `daggry/change` lists at least one of these validators in `approvals`. A `project/` reference is the project's. A named list stands for all its members. |
| `effect_needs_group_of` | Every effect step lists a person validator bound to one of these groups, or `daggry/human` when the default group is one of them. The rule names groups, so a project cannot meet it with a look-alike name. |
| `freeze_required` | A step whose change touches one of these areas lists the area in `freeze`. This is checked when the step seals. |
| `allowed.specialists`, `allowed.commands`, `allowed.effects` | The specialists, commands and effects the file can name. An empty list allows none. |
| `max_steps` | The most steps the file can hold. |
| `max_total_attempts` | The most attempts the steps of the file can have, added together. |

A `workflow_limits` section can also sit at the top level of the document, beside `projects`. It holds for every workspace. It never names `project/`, and it has no `freeze_required`, because a `project/` reference and an area belong to one project.

For how Daggry loads and seals such a file, see [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes).

## Who can narrow what

Everything a run uses is defined in one of five places, and a lower place can only narrow what a higher place allows. The order is platform, tenant config, catalog, project config, workflow file.

<FivePlaces />

For what each place holds, see [The five places](/reference/names#the-five-places).

| The tenant sets | A lower place narrows it with |
|---|---|
| The areas of a workspace, `projects.<workspace>.areas` | `writes` of a specialist or a command, and `freeze` on a step. |
| The groups a workspace can use, `groups.allowed` | `group` of a person validator in the project config. |
| The channels, `conversation.allowed` | `conversation.via` in the project config. |
| The runner classes of a catalog, `catalogs.<alias>.runners` | `needs.runner` of a command or a specialist. |
| The numbers in `limits` | `attempts` on a step, `wait` and `turns` of a person validator, `timeout` and `max_spend` of a specialist, `timeout` of a command. |
| Forced approvals, `approval.require` | Nothing. A project entry of this document can add a point. No place removes one. |

Only a person widens a rule, and the act is sealed: an approval, an [unfreeze grant](/reference/protected-paths#unfreeze-grant), or a grant to a step that is stuck. An agent can change none of the five places.

## Other sections

You rarely change these sections after the first setup.

### `orchestration`

The `orchestration` section holds the limits Daggry follows when it gives jobs to runners.

| Key | Meaning |
|---|---|
| `orchestration.max_jobs` | The most jobs that run at one time for this tenant. |
| `orchestration.lease` | The length of a job lease, in seconds. |
| `orchestration.attempts.max` | The most times one job is started, including the retries after a crash. A job that needs one more fails the run. |
| `orchestration.retry.backoff` | The wait before a retry of a job starts after a lapsed lease, in seconds. |
| `orchestration.parking.timeout` | The longest a run stays `parked` before it fails, in seconds. See [States and reasons](/reference/api#states-and-reasons). |

A retry of a job is a new runner that takes over after a crash. It is never an attempt of a step: `limits.attempts` and the `attempts` of a workflow count tries of an agent step. See [Bounds](/reference/workflow-rules#bounds).

### `runners`

The `runners` section holds the images that run steps, and the isolation class of each sort of runner.

| Key | Meaning |
|---|---|
| `runners.images.<name>.image` | The image reference, by digest. |
| `runners.images.<name>.tools` | The tools the image holds, by the labels a project config uses in `needs.tools`. |
| `runners.images.<name>.default` | `true` on at most one image: the one a workspace gets when its project entry names none. |
| `runners.classes.<name>.uses` | The runner module: `daggry/agent_runner` for agent steps, or `daggry/deterministic_runner` for commands and validators. The other keys are the module's. See [The module rule](/reference/names#the-module-rule). |
| `runners.classes.<name>.network` | `none` or `open`. With `none`, a runner of the class has no network. With `open`, it can reach the network. |
| `runners.classes.<name>.model_credential` | Optional, and a key of `daggry/agent_runner` only. Whether a runner of the class holds an engine's credential. |

**When `model_credential` is absent.** A runner of the class uses the credential of its engine in `agents.engines`. A `daggry/deterministic_runner` class never holds an engine's credential: the module has no such key, so the schema refuses it.

**The runner class decides.** What a step can reach, and whether its runner holds an engine's credential, depends on the class of its runner and on nothing else. What a `daggry/agent_runner` class with `network: none` can still reach, such as its engine, is not defined yet. See [Open points](/roadmap#open-points).

A specialist and a command ask for a class by name in `needs.runner`. No class gives a runner the signing key.

### `extensions`

The `extensions` section registers what a tenant adds to what Daggry ships: readers of more output formats, and more effects. Most tenants leave it out. For what ships, see [What Daggry ships](/reference/platform).

```yaml
extensions:
  output_readers:
    cobertura: { version: 1 }
  effects:
    ops:
      tag_release:
        module: release-tagger
        requires: [daggry/change, daggry/merge_commit]
        subject: daggry/change
        delivers: release_tag
        repeatable: false
```

| Key | Meaning |
|---|---|
| `extensions.output_readers.<format>.version` | Registers a reader for one more output format of a tool. A validator's `output` names the format. The version is a whole number or a string. |
| `extensions.effects.<alias>` | An alias of your own, such as `ops`. It is the origin of the effects under it and of their fact kinds. |
| `extensions.effects.<alias>.<name>` | Registers one more effect that a step can name in `uses`, such as `ops/tag_release`. |
| `extensions.effects.<alias>.<name>.module` | The module that delivers the effect. It runs in the control plane. |
| `extensions.effects.<alias>.<name>.requires` | The kinds, as references, that a step that uses the effect must consume. A step that lacks one is refused (`module-requirement`). |
| `extensions.effects.<alias>.<name>.subject` | The one consumed kind, as a reference, that the step's validators decide on. Never `project/`. |
| `extensions.effects.<alias>.<name>.delivers` | The fact kind the effect delivers, a plain name under the same alias: `release_tag`. A step writes it as `ops/release_tag`, and its `produces` must be exactly this kind (`effect-produces-mismatch`). |
| `extensions.effects.<alias>.<name>.repeatable` | `true` or `false`. With `false`, nothing can amend the subject in the run after the effect has delivered. See [Rework](/reference/workflow-rules#rework). |

All five keys of an effect are required. A registered effect resolves for this tenant only: a workflow writes `uses: ops/tag_release` and `produces: [ops/release_tag]`. An alias is declared once, and it is never `daggry`, `project` or `catalog`. A reference to an effect that this section does not register is refused (`unresolved-reference`).

## Where it lives

The control plane holds the document, outside every runner and every workspace. A person changes it. No run, no step and no agent writes it.

::: details Documents that Daggry refuses
| Input | Refusal | Refused by |
|---|---|---|
| No `format` key, or `format: daggry/tenant@2` | Missing `format`, or a version Daggry does not know. | Schema |
| A group that names a person `people` lacks | An unknown person. | Loader |
| A person with no identity: `carl: {}` | A person needs an identity on at least one channel. | Schema |
| `limits` with `remind: 172800` and `wait: 86400` | A `wait` at or below `remind`. The run would stop before anyone was reminded. | Loader |
| `extensions.effects` or `catalogs` with the key `daggry`, `project` or `catalog` | A reserved origin. | Schema |
| An alias in both `catalogs` and `extensions.effects` | An alias is declared once. The document is refused when it is saved. | Loader |
| An effect with no `repeatable` | A registered effect declares all five keys. | Schema |
| Top-level `workflow_limits` with `change_needs_one_of: [project/core]` | The top level serves every workspace, so it never names `project/`. | Schema |
| `runners.classes.offline.uses: agent_runner@1` | A reference has an origin and no version. Write `daggry/agent_runner`. | Schema |
| An `agents.engines` entry with `credential: {value: ...}` | An unknown key. A credential is given by `ref` only. | Schema |
| A project entry with `areas: ["src/**"]` | Not an area reference. The project config defines the paths. | Schema |
| A trigger with `on: schedule` and no `objective` | A scheduled run needs an objective. | Schema |
| A runner class with `uses: daggry/deterministic_runner` and `model_credential: true` | A key the module does not have. A deterministic runner never holds an engine's credential. | Schema |
| A runner class with `module: agent-runner` | An unknown key, and no `uses`. | Schema |
| `retries: 3` at the top level | An unknown key without a namespace. | Schema |
:::

## Schema

The tenant config has a published JSON Schema (draft 2020-12): [daggry-tenant-v1.json](/schemas/daggry-tenant-v1.json). A schema checks shape only. It does not check that a name exists, such as a person in a group, or that `wait` is above `remind`.

::: details Schema: tenant config
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/tenant@1",
  "title": "daggry/tenant@1: the tenant config",
  "description": "What an organisation decides for its factory: the people, what starts a run, what each workspace is allowed, where a person must always approve, and every limit.",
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
      "const": "daggry/tenant@1",
      "description": "Always daggry/tenant@1."
    },
    "people": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/person"
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "The people, keyed by name."
    },
    "groups": {
      "type": "object",
      "additionalProperties": {
        "type": "array",
        "items": {
          "$ref": "#/$defs/name"
        },
        "uniqueItems": true,
        "description": "The members, by their names in people. Any one member can say yes."
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Groups of people, keyed by group name."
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
          "description": "The points where a person is always asked: plan, effect or both. Absent: none."
        },
        "default_group": {
          "$ref": "#/$defs/name",
          "description": "The group of daggry/human, and so of every forced approval."
        }
      },
      "description": "Where a person must always approve."
    },
    "catalogs": {
      "type": "object",
      "additionalProperties": {
        "type": "object",
        "required": [
          "source",
          "digest"
        ],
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
            "description": "The runner classes the catalog's commands and specialists can use."
          }
        },
        "description": "One catalog."
      },
      "propertyNames": {
        "$ref": "#/$defs/alias"
      },
      "description": "The catalogs the tenant allows, keyed by alias. The alias is the origin of every entry of the catalog."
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
          "additionalProperties": {
            "type": "object",
            "required": [
              "credential"
            ],
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "credential": {
                "type": "object",
                "required": [
                  "ref"
                ],
                "additionalProperties": false,
                "patternProperties": {
                  "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
                },
                "properties": {
                  "ref": {
                    "$ref": "#/$defs/text",
                    "description": "The name of the stored secret. The document never holds its value."
                  }
                },
                "description": "The credential the engine uses."
              }
            },
            "description": "One engine."
          },
          "propertyNames": {
            "$ref": "#/$defs/text"
          },
          "description": "The engines, keyed by engine name. A specialist and a model validator name one in engine."
        }
      },
      "description": "The engines that specialists and model validators run on."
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
          "additionalProperties": {
            "type": "object",
            "required": [
              "image"
            ],
            "additionalProperties": false,
            "patternProperties": {
              "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
            },
            "properties": {
              "image": {
                "$ref": "#/$defs/text",
                "description": "The image reference, by digest."
              },
              "tools": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/label"
                },
                "uniqueItems": true,
                "description": "The tools the image holds, by the labels a project config uses."
              },
              "default": {
                "type": "boolean",
                "description": "True on at most one image: the one a workspace gets when its entry names none. Absent: false."
              }
            },
            "description": "One runner image."
          },
          "propertyNames": {
            "$ref": "#/$defs/text"
          },
          "description": "The runner images, keyed by image name."
        },
        "classes": {
          "type": "object",
          "additionalProperties": {
            "$ref": "#/$defs/runnerClass"
          },
          "propertyNames": {
            "$ref": "#/$defs/name"
          },
          "description": "The runner classes, keyed by class name. A command and a specialist name one in needs.runner."
        }
      },
      "description": "The images that run steps, and the isolation class of each sort of runner."
    },
    "orchestration": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "max_jobs": {
          "type": "integer",
          "minimum": 1,
          "description": "The most jobs that run at one time."
        },
        "lease": {
          "type": "integer",
          "minimum": 1,
          "description": "The length of a job lease, in seconds."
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
              "description": "The most times one job is started, counting the retries after a crash."
            }
          },
          "description": "How often a job is started."
        },
        "retry": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "backoff": {
              "type": "integer",
              "minimum": 0,
              "description": "The wait before a retry of a job starts, in seconds."
            }
          },
          "description": "How a job is retried after a crash."
        },
        "parking": {
          "type": "object",
          "additionalProperties": false,
          "patternProperties": {
            "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
          },
          "properties": {
            "timeout": {
              "type": "integer",
              "minimum": 1,
              "description": "The longest a run stays parked before it fails, in seconds."
            }
          },
          "description": "How long a run can be parked."
        }
      },
      "description": "How jobs are given to runners."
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
              "description": "The tries an agent step gets when it sets no attempts. Absent: 3."
            },
            "max": {
              "type": "integer",
              "minimum": 1,
              "description": "The most a step's attempts can be."
            }
          },
          "description": "The tries of an agent step."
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
          "description": "How long a run waits for a person before it reminds the people it asked, in seconds. Absent: 172800."
        },
        "wait": {
          "type": "integer",
          "minimum": 1,
          "description": "How long a run waits for a person before the run stops, in seconds. Absent: 1209600."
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
              "description": "The longest one try of a step can run, in seconds."
            },
            "max_spend": {
              "type": "number",
              "exclusiveMinimum": 0,
              "description": "The most one try of a step can spend."
            }
          },
          "description": "The limits of one try of a step."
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
              "exclusiveMinimum": 0,
              "description": "The most one run can spend."
            }
          },
          "description": "The limits of one run."
        },
        "body_bytes": {
          "type": "integer",
          "minimum": 1,
          "description": "The largest body a step can hand in, in bytes."
        }
      },
      "description": "The number for everything that repeats. A lower place can lower a number and never raise it."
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
          "description": "The channels the tenant allows. The first is the default place of record."
        }
      },
      "description": "Where the thread of a run can happen."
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
          "description": "required: a run waits until a person says yes to the workflow. waived: it does not wait. Absent: required."
        },
        "change_needs_one_of": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/sharedReference"
          },
          "uniqueItems": true,
          "description": "Validators. Every step that produces daggry/change lists at least one of them in approvals."
        },
        "effect_needs_group_of": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/name"
          },
          "uniqueItems": true,
          "description": "Groups. Every effect step lists a person validator of one of them, or daggry/human when the default group is one of them."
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
                "$ref": "#/$defs/sharedReference"
              },
              "uniqueItems": true,
              "description": "The specialists the workflow can name. An empty list allows none."
            },
            "commands": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/sharedReference"
              },
              "uniqueItems": true,
              "description": "The commands the workflow can name. An empty list allows none."
            },
            "effects": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/sharedReference"
              },
              "uniqueItems": true,
              "description": "The effects the workflow can name. An empty list allows none."
            }
          },
          "description": "What the workflow can name."
        },
        "max_steps": {
          "type": "integer",
          "minimum": 1,
          "description": "The most steps the workflow can hold."
        },
        "max_total_attempts": {
          "type": "integer",
          "minimum": 1,
          "description": "The most attempts the steps of the workflow can have, added together."
        }
      },
      "description": "Limits on a workflow that a model writes, for every workspace. It takes group names and references that are not the project's."
    },
    "extensions": {
      "type": "object",
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "output_readers": {
          "type": "object",
          "additionalProperties": {
            "type": "object",
            "required": [
              "version"
            ],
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
                "minimum": 1,
                "description": "The version of the reader: a whole number or a string."
              }
            },
            "description": "One output reader."
          },
          "propertyNames": {
            "$ref": "#/$defs/outputFormat"
          },
          "description": "Readers of more output formats, keyed by format name. A command validator names one in output."
        },
        "effects": {
          "type": "object",
          "additionalProperties": {
            "type": "object",
            "minProperties": 1,
            "additionalProperties": {
              "$ref": "#/$defs/effect"
            },
            "propertyNames": {
              "$ref": "#/$defs/name"
            },
            "description": "The effects of one alias, keyed by name."
          },
          "propertyNames": {
            "$ref": "#/$defs/alias"
          },
          "description": "Effects the tenant registers, keyed by alias and then by name. A step names one in uses as alias/name."
        }
      },
      "description": "What the tenant adds to what Daggry ships."
    },
    "projects": {
      "type": "object",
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
                  "$ref": "#/$defs/reference"
                },
                "uniqueItems": true,
                "description": "The workflows, as references: project/name for a file of the workspace, an alias for an entry of a catalog."
              }
            },
            "description": "The workflows that can run on the workspace."
          },
          "areas": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/areaReference"
            },
            "minItems": 1,
            "uniqueItems": true,
            "description": "Areas of the project config, as project/name. A run can write only paths inside them. Absent: the tenant does not narrow what a run can write."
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
                "description": "The groups. Absent: any group."
              }
            },
            "description": "The groups the project's person validators can name."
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
                "description": "The points where a person is always asked: plan, effect or both. Absent: none."
              }
            },
            "description": "Forced approvals for the workspace. It adds to the tenant's and never removes one."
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
                },
                "uniqueItems": true,
                "description": "The engines, by their names in agents.engines. Absent: all of them."
              }
            },
            "description": "The engines that can work on the workspace."
          },
          "image": {
            "$ref": "#/$defs/text",
            "description": "The runner image, by its name in runners.images. Absent: the default image."
          },
          "trust_project": {
            "type": "boolean",
            "default": true,
            "description": "False: the project's own validators do not count as evidence, except its person validators. A named list counts when all its members do. Absent: true."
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
                "description": "required: a run waits until a person says yes to the workflow. waived: it does not wait. Absent: required."
              },
              "change_needs_one_of": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/reference"
                },
                "uniqueItems": true,
                "description": "Validators. Every step that produces daggry/change lists at least one of them in approvals."
              },
              "effect_needs_group_of": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/name"
                },
                "uniqueItems": true,
                "description": "Groups. Every effect step lists a person validator of one of them, or daggry/human when the default group is one of them."
              },
              "freeze_required": {
                "type": "array",
                "items": {
                  "$ref": "#/$defs/areaReference"
                },
                "uniqueItems": true,
                "description": "Areas, as project/name. A step whose change touches one of them lists it in freeze."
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
                      "$ref": "#/$defs/reference"
                    },
                    "uniqueItems": true,
                    "description": "The specialists the workflow can name. An empty list allows none."
                  },
                  "commands": {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/reference"
                    },
                    "uniqueItems": true,
                    "description": "The commands the workflow can name. An empty list allows none."
                  },
                  "effects": {
                    "type": "array",
                    "items": {
                      "$ref": "#/$defs/sharedReference"
                    },
                    "uniqueItems": true,
                    "description": "The effects the workflow can name. An empty list allows none."
                  }
                },
                "description": "What the workflow can name."
              },
              "max_steps": {
                "type": "integer",
                "minimum": 1,
                "description": "The most steps the workflow can hold."
              },
              "max_total_attempts": {
                "type": "integer",
                "minimum": 1,
                "description": "The most attempts the steps of the workflow can have, added together."
              }
            },
            "description": "Limits on a workflow that a model writes for this workspace."
          },
          "triggers": {
            "type": "object",
            "additionalProperties": {
              "$ref": "#/$defs/trigger"
            },
            "propertyNames": {
              "$ref": "#/$defs/name"
            },
            "description": "What starts a run on the workspace, keyed by trigger name."
          }
        },
        "description": "One workspace."
      },
      "propertyNames": {
        "$ref": "#/$defs/text"
      },
      "description": "The workspaces the factory serves, keyed by workspace id."
    }
  },
  "$defs": {
    "name": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*$",
      "description": "A name: a lowercase letter, then lowercase letters, digits and _."
    },
    "reference": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_]*/[a-z][a-z0-9_]*$",
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the tenant config."
    },
    "sharedReference": {
      "type": "string",
      "pattern": "^(?!(project|catalog)/)[a-z][a-z0-9_]*/[a-z][a-z0-9_]*$",
      "description": "A reference that is not the project's: daggry or an alias."
    },
    "areaReference": {
      "type": "string",
      "pattern": "^project/[a-z][a-z0-9_]*$",
      "description": "An area of the project: project/name."
    },
    "alias": {
      "allOf": [
        {
          "$ref": "#/$defs/name"
        },
        {
          "not": {
            "enum": [
              "daggry",
              "project",
              "catalog"
            ]
          }
        }
      ],
      "description": "An alias: a name that is not daggry, project or catalog. It is the origin of the entries of a catalog, or of the effects the tenant registers."
    },
    "text": {
      "type": "string",
      "minLength": 1,
      "description": "Text of at least one character."
    },
    "label": {
      "type": "string",
      "pattern": "^[A-Za-z0-9][A-Za-z0-9._-]*$",
      "description": "A label: letters, digits, ., _ and -, such as node-22."
    },
    "channel": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9-]*$",
      "description": "A channel, such as github-issue or cli."
    },
    "outputFormat": {
      "type": "string",
      "pattern": "^[a-z][a-z0-9_-]*$",
      "description": "The name of an output format: exit-code, document, or a tool format such as junit."
    },
    "sharedKind": {
      "allOf": [
        {
          "$ref": "#/$defs/sharedReference"
        },
        {
          "not": {
            "pattern": "^daggry/(input|measurement|verdict|approval|observation|run_lock)$"
          }
        }
      ],
      "description": "A kind that a step can consume or produce, and that is not the project's."
    },
    "person": {
      "type": "object",
      "additionalProperties": {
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
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "minProperties": 1,
      "description": "One person: their identity on each channel, keyed by the first segment of the channel's name, such as github or cli. At least one."
    },
    "runnerClass": {
      "oneOf": [
        {
          "$ref": "#/$defs/agentRunner"
        },
        {
          "$ref": "#/$defs/deterministicRunner"
        }
      ],
      "description": "One runner class: uses names its module, and the other keys are that module's."
    },
    "agentRunner": {
      "type": "object",
      "required": [
        "uses",
        "network"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "uses": {
          "const": "daggry/agent_runner"
        },
        "network": {
          "enum": [
            "none",
            "open"
          ],
          "description": "none: a runner of the class has no network. open: it can reach the network."
        },
        "model_credential": {
          "type": "boolean",
          "description": "Whether a runner of the class holds an engine's credential. Absent: it uses the credential of its engine in agents.engines."
        }
      },
      "description": "A class of runners for agent steps."
    },
    "deterministicRunner": {
      "type": "object",
      "required": [
        "uses",
        "network"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "uses": {
          "const": "daggry/deterministic_runner"
        },
        "network": {
          "enum": [
            "none",
            "open"
          ],
          "description": "none: a runner of the class has no network. open: it can reach the network."
        }
      },
      "description": "A class of runners for commands and validators. It never holds an engine's credential."
    },
    "effect": {
      "type": "object",
      "required": [
        "module",
        "requires",
        "subject",
        "delivers",
        "repeatable"
      ],
      "additionalProperties": false,
      "patternProperties": {
        "^[A-Za-z0-9_-]+/[A-Za-z0-9_-]+$": true
      },
      "properties": {
        "module": {
          "$ref": "#/$defs/text",
          "description": "The code that delivers the effect. It runs in the control plane."
        },
        "requires": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/sharedKind"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The kinds a step that uses the effect must consume."
        },
        "subject": {
          "$ref": "#/$defs/sharedKind",
          "description": "The one consumed kind that the step's validators decide on."
        },
        "delivers": {
          "$ref": "#/$defs/name",
          "description": "The fact kind the effect delivers, as a name under the same alias. The step's produces is exactly this kind, written ops/name."
        },
        "repeatable": {
          "type": "boolean",
          "description": "False: after the effect has delivered, nothing can amend its subject in the run."
        }
      },
      "description": "One registered effect: what a step that uses it must hold."
    },
    "trigger": {
      "type": "object",
      "required": [
        "on",
        "workflow"
      ],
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
          ],
          "description": "What starts the run."
        },
        "label": {
          "$ref": "#/$defs/text",
          "description": "With issue-labeled: the label."
        },
        "issue_type": {
          "$ref": "#/$defs/text",
          "description": "With issue-typed: the issue type."
        },
        "cron": {
          "$ref": "#/$defs/text",
          "description": "With schedule: when to run, as a five-field cron expression in UTC."
        },
        "objective": {
          "$ref": "#/$defs/text",
          "description": "The standing objective of every run the trigger starts. Required with schedule. With an issue or a pull request, it comes before their text."
        },
        "workflow": {
          "$ref": "#/$defs/reference",
          "description": "The workflow that runs, as a reference: one of the workspace's workflows.allowed."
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
              "uniqueItems": true,
              "description": "The channels, from the tenant's conversation.allowed."
            }
          },
          "description": "The channels of the runs the trigger starts, in place of the project's."
        }
      },
      "allOf": [
        {
          "if": {
            "required": [
              "on"
            ],
            "properties": {
              "on": {
                "const": "issue-labeled"
              }
            }
          },
          "then": {
            "required": [
              "label"
            ]
          }
        },
        {
          "if": {
            "required": [
              "on"
            ],
            "properties": {
              "on": {
                "const": "issue-typed"
              }
            }
          },
          "then": {
            "required": [
              "issue_type"
            ]
          }
        },
        {
          "if": {
            "required": [
              "on"
            ],
            "properties": {
              "on": {
                "const": "schedule"
              }
            }
          },
          "then": {
            "required": [
              "cron",
              "objective"
            ]
          }
        }
      ],
      "description": "One trigger."
    }
  }
}
```
:::

## Next steps

Next, look up the modules, effects and defaults that Daggry ships in [What Daggry ships](/reference/platform).
