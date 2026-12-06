# Tenant config

The tenant config is one YAML document that holds what your organisation decides for its factory: who can say yes, what starts a run, and what every repository can use. It also holds every limit. Write it once, as the tenant admin. To write one, follow [Set up a tenant](/guide/how-to/set-up-a-tenant).

The control plane holds the document outside every runner, so no agent can change it. A run pins what it uses from it in the run lock, which Daggry seals when the first job starts: who started the run, the groups it can ask with their members, the digest of every catalog entry it names, and the digest of the whole resolved view (`view_digest`). So the evidence trail shows which rules a run ran under. A later change applies to new runs only. See [What a run pins](#what-a-run-pins).

The documents on this page are illustrative. `<digest>` stands for the commit id a catalog is pinned at.

<TenantConfigMap />

## The document

The smallest useful tenant config names one group, an engine with its credential, and one trigger. It names no repository.

```yaml
format: daggry/tenant@1
groups:
  maintainers: [github:anna]
engines:
  coder: { uses: daggry/claude-code, credential: model-credential }
defaults:
  triggers:
    factory_label: { uses: daggry/issue_labeled, label: factory, workflow: project/issue_to_pr }
```

Install Daggry's GitHub App on `example/shop-web`. Anyone who can write to that repository labels an issue `factory`, and a run of the repository's workflow `issue_to_pr` starts. Anna says yes where the workflow asks the group `maintainers`. The same file serves the next repository that gets the App and has a project config and a workflow with that name. A workflow that asks no person needs no `groups`. See [Set up a project](/guide/how-to/set-up-a-project) for the files in the repository.

Only `format`, always `daggry/tenant@1`, is required. An absent `defaults` means that nothing starts a run, and an absent `groups` means that nobody can say yes.

| Key | What it holds |
|---|---|
| [`groups`](#groups) | The groups of people who can say yes, as GitHub logins. |
| [`default_group`](#approval) | The group of `daggry/human`, and of every forced approval. |
| [`catalogs`](#catalogs) | The catalogs the tenant allows, each pinned at a digest. |
| [`engines`](#engines) | The engines that specialists run on, their credentials and their fallbacks. |
| [`reader`](#reader) | The engine that reads what people write. |
| [`rubrics`](#rubrics) | The rubrics that a tenant admin approved, as digests. |
| [`images`](#images) | The runner images, by name. |
| [`limits`](#limits) | The number for everything that repeats. |
| [`exclude`](#exclude) | The repositories of the installation that are not projects. |
| [`defaults`](#defaults) | The nine repository settings, for every repository. |
| [`projects`](#projects) | An entry for each repository that needs another value of a setting. |

The document holds no path of a project, no validator and no specialist. Those belong to a project or a catalog. See [The five places](/reference/names#the-five-places).

Every object is closed: a key this page does not define is refused. A map that is keyed by names you choose, such as `groups` or `triggers`, holds those names only. The document uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

A name you choose in this document is snake_case: a lowercase letter, then lowercase letters, digits and `_`. This holds for a group, an alias and a trigger. None of them can contain `-`, so a group named `release-managers` is refused. A channel is the exception: it is a fixed value in kebab-case, such as `github-issue`.

::: details The full document of the example tenant
```yaml
format: daggry/tenant@1
groups:
  product_owners:  [github:anna]
  maintainers:     [github:anna, github:ben]
  database_admins: [github:ben]
default_group: maintainers
catalogs:
  org:       { source: example/factory-catalog, digest: "<digest>", network: open }
  acme:      { source: acme/factory-catalog, digest: "<digest>" }
  acme_next: { source: acme/factory-catalog, digest: "<digest>" }
engines:
  coder: { uses: daggry/claude-code, credential: model-credential }
limits:
  attempts: 8
  max_spend: 20
  run_max_spend: 150
defaults:
  require_approval: [plan]
  start: [maintainers, product_owners]
  triggers:
    factory_label: { uses: daggry/issue_labeled, label: factory, workflow: project/issue_to_pr }
    docs_label:    { uses: daggry/issue_labeled, label: docs, workflow: project/fix_docs }
    nightly:
      uses: daggry/schedule
      cron: "0 2 * * *"
      objective: Refresh the export.
      workflow: project/nightly_export
      channels: [cli]
projects:
  example/shop-web:
    workflows: [org/issue_to_pr]
    network: open
    model_workflows:
      change_needs_one_of: [project/core, org/devgate]
      effect_needs_group_of: [maintainers]
      freeze_required: [project/tests]
      specialists: [project/developer, org/developer]
      commands: []
      effects: [daggry/open_pull_request]
      max_steps: 8
      max_total_attempts: 20
```

The entry holds only what differs for `shop-web`. The trigger `nightly` runs in every project that has a workflow `nightly_export`, and in no other.
:::

An entry replaces a value of `defaults`, whole, and a repository can be left out. In `example/handbook` below, only Ben starts a run, and only the label `docs` does: `factory_label` does not apply there. `example/sandbox` is no project, whatever files it holds.

```yaml
format: daggry/tenant@1
groups:
  maintainers: [github:anna, github:ben]
  docs_team:   [github:ben]
engines:
  coder: { uses: daggry/claude-code, credential: model-credential }
defaults:
  triggers:
    factory_label: { uses: daggry/issue_labeled, label: factory, workflow: project/issue_to_pr }
exclude: [example/sandbox]
projects:
  example/handbook:
    start: [docs_team]
    triggers:
      docs_label: { uses: daggry/issue_labeled, label: docs, workflow: project/fix_docs }
```

## Groups

A group is the only way to give the right to say yes, and it lists people as GitHub logins, `github:<login>`. A workflow never names a person: it lists a person validator, the project config binds that validator to a group, and the group is defined here.

```yaml
groups:
  product_owners:  [github:anna]
  maintainers:     [github:anna, github:ben]
  database_admins: [github:ben]
```

| Key | Meaning |
|---|---|
| `groups.<name>` | A list of identities. Each is `github:<login>`. |

Nothing in the format ties the document to one forge: an identity is written `<forge>:<name>`, and the trigger modules, such as `daggry/issue_labeled`, carry no forge name. Daggry works with GitHub, so `github:<login>` is the only form. A login of digits only, such as `github:4411`, is still a login.

Keep four rules in mind.

- **Any one member can say yes.** See [A person validator](/reference/validators#a-person-validator).
- **A group is used by name.** A person validator of a project binds one in `group`. `start` lists the groups that can start a run. `default_group` names the group that a `daggry/human` asks, where a step lists it directly.
- **Daggry resolves a login when the document is applied.** It looks up each login that it has not stored yet and stores the numeric account id. From then on the id is the member, and the login is a label, so a renamed account stays a member. A login that GitHub does not know refuses the document (`unknown-login`). See [What Daggry stores when it saves the document](#what-daggry-stores-when-it-saves-the-document).
- **The run lock pins the groups and their members.** Each run records the groups it can ask, with the members as `github:<id>`, when the run started. A removal from a group applies to new runs only: a run that is open keeps its members, so stop it with `daggry stop` when someone leaves.

A person is a GitHub account on every channel. On the command line the account is the one the caller names, which Daggry cannot check: see [CLI](/reference/cli#environment-variables). For who can comment and how a yes is read, see [Comments and approvals](/reference/conversation).

## Approval

The tenant has the last word on where a run asks a person. `default_group` names the group, and `require_approval` in [`defaults`](#defaults) names the points that always ask.

`default_group` is the group of `daggry/human`, the person validator that ships with Daggry, and so the group of every forced approval that Daggry adds. It is required when `require_approval` is a list with an item, and when any `model_workflows` appears, because its `author_approval` asks this group unless it is `waived`. `require_approval` is a repository setting. It holds the points where a person is always asked: `plan`, `effect`, `merge`, or more than one. Absent or `[]`: no point is forced.

```yaml
default_group: maintainers
defaults:
  require_approval: [plan]
```

With `plan`, a person approves every plan. With `effect`, a person approves before every effect step, the pull request and the merge. With `merge`, a person approves before the merge only, so "never merge without a person" does not stop a run from opening its pull request. No workflow, project or validator entry can remove a forced approval. For what the loader adds to a step, see [Forced approvals](/reference/approvals#forced-approvals).

An entry of `projects` that sets `require_approval` replaces the list of `defaults`. An entry with `require_approval: [effect]` drops a `plan` from `defaults` for that repository, and `require_approval: []` drops every forced approval there.

A run whose workflow lists `daggry/human` is refused when it starts if the document has no `default_group`.

## `catalogs`

A catalog holds what several projects share, under names such as `devgate`. Allow each one under an alias, which is the origin of its entries: `org/devgate`. See [Catalog](/reference/catalog).

```yaml
catalogs:
  org:       { source: example/factory-catalog, digest: "<digest>", network: open }
  acme:      { source: acme/factory-catalog, digest: "<digest>" }
  acme_next: { source: acme/factory-catalog, digest: "<digest>" }
```

| Key | Required | Meaning |
|---|---|---|
| `source` | yes | The workspace that holds the catalog. |
| `digest` | yes | The commit id of the catalog's workspace that the catalog is pinned at. Runs read the catalog at this commit and at no other. Copy the id from the repository of the catalog. |
| `network` | no | The permit for the network that the catalog's entries can ask for with `needs.network`. The values are those of [Network](#network). Absent: `none`. |

Keep three rules in mind.

- **A new digest needs a person's yes.** A publisher can change a catalog at any time. Your runs use the new content only after a person changes `digest` here.
- **The alias is the origin.** A workflow writes `org/devgate` for the entry `devgate` of the catalog `org`. No alias can be `daggry`, `project` or `catalog`.
- **Two versions are two aliases.** To try a new version of a catalog beside the old one, pin both: `acme` and `acme_next`.

## `engines`

An engine is the coding-agent program that specialists and model validators run on. Each entry names the engine module and the stored secret it uses. `daggry/claude-code` is the engine module that Daggry ships. Other engine modules can follow.

```yaml
engines:
  coder: { uses: daggry/claude-code, credential: model-credential }
```

| Key | Meaning |
|---|---|
| `engines.<name>` | Your name for the engine. A specialist names it in the `engine` setting of its `AGENT.md`, and the name resolves here and nowhere else. |
| `engines.<name>.uses` | The engine module, as `daggry/claude-code`. Two entries can use one module with two credentials. See [The module rule](/reference/names#the-module-rule). |
| `engines.<name>.credential` | The name of the stored secret the engine uses. The document never holds a secret value. |
| `engines.<name>.fallback` | Other engines, as names from `engines`, in the order to try when this one does not answer. Each try of a job goes through the engine list in order, and the retries are counted for the whole list. A name that is not an entry, or the entry itself, refuses the document. |

```yaml
engines:
  coder:  { uses: daggry/claude-code, credential: model-credential, fallback: [backup] }
  backup: { uses: daggry/claude-code, credential: backup-credential }
```

The records of a try name the engine and the model that did the work. See [Engine failure](/reference/workflow-rules#engine-failure) and [Specialists](/reference/project-config#specialists).

## `reader`

A model reads what people write in the thread: a yes, a request for change, a question. `reader` names the engine entry that does it.

```yaml
reader: coder
```

| Key | Meaning |
|---|---|
| `reader` | A name from `engines`. Daggry seals the phrase it read and what it understood in the approval, and stamps the record with the engine and the model. Absent: Daggry reads no words, and asks people to use a review or `daggry approve`. |

See [What counts as a yes](/reference/conversation#what-counts-as-a-yes).

## `rubrics`

A rubric is advice that a person chose to count, and it never counts alone. `rubrics` lists the digests of the rubrics that a tenant admin approved.

```yaml
rubrics:
  - "<digest>"
```

| Key | Meaning |
|---|---|
| `rubrics` | A list of rubric digests. A `daggry/rubric` validator counts only when the digest of its rubric file is in the list. Absent: no rubric counts. |

Daggry checks the list when the first job of a run starts. A run whose rubric digest is not listed ends `failed` with `run-refused` and the reason `rubric-not-approved`, before any attempt or engine spend. The digest is the sha256 of the rubric file at the baseline, in the area `rubrics`, which is protected by default. `daggry inspect` prints it. See [A model validator](/reference/validators).

## `images`

An image is the environment a runner starts for a step. Register each one by name and digest, then choose one with the setting [`image`](#defaults).

```yaml
images:
  node: { image: "registry.example/runner-node@sha256:<digest>", tools: [node-22] }
```

| Key | Meaning |
|---|---|
| `images.<name>.image` | The image reference, by digest. |
| `images.<name>.tools` | The tools the image holds, by the labels a project config uses in `tools`. |

Absent `image`: the installation's runner image.

## `limits`

Everything that repeats in a run has a number, and `limits` holds the tenant's. Each key has the name of what it bounds. A duration is a whole number of seconds, here and everywhere else. A lower place can lower a number and never raise it.

```yaml
limits:
  attempts: 8
  run_max_spend: 150
```

| Key | Unit | Meaning | Default |
|---|---|---|---|
| `attempts` | Tries | The most tries a step can have. A step can lower it with its own `attempts`. | 10 |
| `wait` | Seconds | How long a run waits for a person before the run ends `stopped`. | 1209600 |
| `timeout` | Seconds | The longest one try of a step can run. | 3600 |
| `run_timeout` | Seconds | The longest one run can last, counted from the start of its first job. Waits and parking count, so set it above `limits.wait`. The control plane checks it at each poll, and a run that passes it ends `failed` with `run-timeout`. | None |
| `unit` | A label | The short label of the number that spend is counted in, such as `eur` or `cent`. It is a label only: Daggry converts no currency. | No label |
| `max_spend` | `unit` | The most one try of a step can spend, as a whole number. | No limit |
| `run_max_spend` | `unit` | The most one run can spend. A run that reaches it fails. | No limit |
| `body_bytes` | Bytes | The largest body a step can hand in for a kind that is not a change. A larger one is refused. | 1048576 |
| `max_jobs` | Jobs | The most jobs that run at one time for this tenant. | No limit of its own |

Set `run_max_spend` before you install the App on a whole organisation. With no spend limit, a repository that becomes a project spends without a bound. The engine module reports the cost of each provider request in `unit`. Daggry sums the requests of each try, rounds the sum up once per try and seals it. Choose a fine `unit`, such as `cent`: Daggry cannot match an invoice below one unit. The run lock pins these limits. See [Cost](/reference/workflow-rules#cost).

| Limit | Lowered by |
|---|---|
| `attempts` | `attempts` on a step of a workflow. |
| `wait` | `wait` of a person validator in the project config. |
| `timeout` | `timeout` of a specialist and of a command. |
| `max_spend` | `max_spend` of a specialist. |

For what happens when a step reaches a limit, see [Bounds](/reference/workflow-rules#bounds). For Daggry's defaults, see [What Daggry ships](/reference/platform#defaults).

## `exclude`

Daggry's GitHub App decides which repositories can be projects, and GitHub offers "all repositories" or "selected repositories", never "all but these". `exclude` is your last word: a list of repositories of the installation, as `owner/name`, that are never projects, whatever files they hold.

```yaml
exclude: [example/sandbox]
```

A repository that is not in the installation refuses the document (`unknown-repository`). So does a repository that is both in `exclude` and in `projects`.

## `defaults`

`defaults` holds the nine repository settings that apply to every repository of the installation. An entry in [`projects`](#projects) has the same nine keys and replaces a value of `defaults` for one repository, whole. Nothing merges, and an entry cannot revert a default: to give a setting to some repositories only, write it in those entries and not in `defaults`.

| Setting | Meaning |
|---|---|
| [`triggers`](#triggers) | What starts a run. |
| `start` | The groups whose members can start a run, at least one. Absent: everyone who can write to the repository. See [Who can start a run](#who-can-start-a-run). |
| `workflows` | More workflows that can run, as references: `project/issue_to_pr` is the file `.daggry/workflows/issue_to_pr.yaml` of the project, and `org/issue_to_pr` is an entry of the catalog `org`. The workflows of the triggers are allowed already, so list only the others, such as one that a person starts with `daggry run`. |
| `require_approval` | The forced approvals. See [Approval](#approval). |
| `channels` | The channels of a run's thread, from `github-issue` and `cli`. The first is the place of record. Absent: `[github-issue, cli]`. A trigger can set its own `channels`, and the nearest one wins. See [Comments and approvals](/reference/conversation#one-thread-for-each-run). |
| [`network`](#network) | The permit for the network that commands and specialists can ask for with `needs.network`: `none`, `engine`, `open` or a list of hosts. Absent: `none`. |
| `image` | The runner image, by its name in [`images`](#images). Absent: the installation's runner image. |
| `trust_project` | Absent: `true`. With `false`, the project's own validators do not count as evidence, except its person validators. |
| [`model_workflows`](#model_workflows) | Limits on a workflow that a model writes. Absent: such a workflow is refused. |

**`trust_project: false`.** Use it for a repository whose own validators you do not accept as proof. A workflow that names one of them is then refused when the run starts. A catalog entry counts. A catalog list counts only when its `project/` members do. The project's person validators, areas, commands, kinds and specialists still apply. See [When a validator counts as evidence](/reference/validators#when-a-validator-counts-as-evidence).

### Who can start a run

A run starts only for a person who can write to the repository: the GitHub role Write, Maintain or Admin. `start` narrows this to the members of the named groups, who must still be able to write. A product owner who cannot write can say yes in a group but cannot start a run: give them the role, or ask someone with write access to start it.

- **A schedule has no person.** Its trigger is your standing order, so `start` does not apply and the run always starts.
- **A bot starts nothing.** This covers a repository's own automation that applies a label.
- **A person without write access starts nothing.** For a label, Daggry says so in one comment. For a pull request that such a person opens, Daggry says nothing.

The run lock records how a run started: the person, and the rule (`write-access`, `group` or `schedule`). See [Starting, waiting and stopping](/reference/conversation#starting-waiting-and-stopping).

### Network

`network` is the permit for `needs.network`: a command or a specialist can ask for the network only up to it. A permit takes the same values as `needs.network`.

| Value | Meaning |
|---|---|
| `none` | No network. The default for commands and validators. |
| `engine` | Only the hosts of the engine, through the proxy of the control plane. The default for agent steps. |
| A list of hosts | Only those hosts. |
| `open` | Any host. |

The values rise in this order: `none`, `engine`, a list of hosts, `open`. A permit allows a need that is not above it, and a list of hosts allows a list that is a subset. An agent step always has `engine`, whatever the permit is: it is Daggry's own channel. A specialist that names hosts reaches the engine and those hosts. A specialist and a command take all four values. Absent: `engine` for an agent step and `none` for a command.

The runner pod can reach only the control plane. The control plane's egress proxy checks the job token and the current step, allows the hosts that the step's `needs.network` and the permit allow, and adds the engine hosts for an agent step. The engine credential stays in the proxy. See [What each part holds](/guide/concepts/parts#what-each-part-holds).

The lower permit wins. A project command is bounded by the repository permit only (`network` of the entry, else of `defaults`). A catalog entry, whether its command, validator or workflow, is bounded by the permit of its catalog (`catalogs.<alias>.network`) and by the repository permit. A need above the permit refuses the run when its first job starts (`network-not-permitted`).

### Triggers

A trigger starts a run when something happens on GitHub or on a schedule, so nobody has to run a command. Triggers live here and never in the repository: a repository never assigns itself a workflow. The workflow file can be in the repository. Which workflow runs, and when, is your decision. `triggers` is a map from a trigger name to its entry.

<TriggerRouting />

```yaml
defaults:
  triggers:
    factory_label: { uses: daggry/issue_labeled, label: factory, workflow: project/issue_to_pr }
    docs_label:    { uses: daggry/issue_labeled, label: docs, workflow: project/fix_docs }
    nightly:
      uses: daggry/schedule
      cron: "0 2 * * *"
      objective: Refresh the export.
      workflow: project/nightly_export
      channels: [cli]
```

A trigger is `uses`, the module that names the event, and the keys of that module.

| Key | Required | Meaning |
|---|---|---|
| `uses` | yes | The event module: `daggry/issue_labeled`, `daggry/issue_typed`, `daggry/pull_request_opened` (see [A pull request starts the run](/reference/conversation#starting-waiting-and-stopping)) or `daggry/schedule`. |
| `label` | with `daggry/issue_labeled` | The label. |
| `issue_type` | with `daggry/issue_typed` | The issue type. |
| `cron` | with `daggry/schedule` | When to run, as a five-field cron expression in UTC. |
| `objective` | with `daggry/schedule` | The standing objective of every run the trigger starts. With an issue or a pull request it is optional, and it comes before their text. |
| `workflow` | yes | The workflow to run, as a reference. It is allowed without a listing in `workflows`. |
| `channels` | no | The channels of the runs this trigger starts, in place of the `channels` setting. |
| `concurrency` | no | The most runs of this trigger that are `running` at one time, across the repositories where it applies. More wait as `queued`. The counter is keyed by the trigger's name. Absent: 1. |
| `max_prs` | no | The most runs of this trigger in one repository that are not final or whose pull request is still open. The run id is in the branch name `daggry/<run-id>`, and Daggry reads the pull request state on GitHub at acceptance and at each tick. A draft of a failed run counts until a person closes it. It is a cap, not a rate: for a weekly cap, use a weekly cron. At the cap, the trigger starts no run and seals `start-skipped` with the reason `max-prs`. It posts one line on the issue for a label, and on the open pull request for a schedule when there is one. Absent: no limit of its own. |
| `urgent` | no | `true`: a run of this trigger goes first among the runs that wait. Setting it is the admin's act. The run lock records it. Absent: `false`. |
| `enabled` | no | `false` pauses the trigger: it starts nothing. To stop what it started, run `daggry stop --trigger <name>`: that stops every open run of the trigger, queued ones included, and closes no pull request. Absent: `true`. |

Runs on one repository queue behind each other, and a schedule never overlaps itself. A missed tick is not made up. See [Queue](/reference/workflow-rules#queue). A trigger that cannot start seals `start-refused` and posts one line where a thread exists. See [Start checks](/reference/workflow-rules#start-checks).

A label that is already on an issue starts nothing again. To start another run, remove the label and add it again.

Several triggers can start the same workflow. Keep four rules in mind about triggers.

- **A repository that lacks the workflow ignores the trigger.** It does nothing there and says nothing. The resolved view lists the trigger as "no workflow" for that repository. A catalog workflow with a requirement that the repository lacks (`missing-requirement`) is treated the same way: the trigger starts no run there, nothing refuses the save, and the resolved view shows the trigger as "missing requirement". `daggry run` and the first job refuse it with `run-refused`.
- **Every run has an objective.** For `daggry/issue_labeled` and `daggry/issue_typed`, the objective is the title and the body of the issue, and the run talks to you there. For `daggry/pull_request_opened`, it is the title and the body of the pull request. For `daggry/schedule`, it is the trigger's `objective`. Daggry seals the objective as the work item when the run starts, with the trigger's name and the fields of the event beside it. The text takes no placeholders: a specialist reads the event fields from the same record.
- **A schedule has no issue to start from.** On the channel `github-issue`, Daggry opens one issue for each scheduled run, with the objective as its text, and the run reports and asks there. Daggry closes the issue when the run succeeds. When the run fails, it leaves the issue open with the reason. The trigger `nightly` sets its own channel, `cli`, so it opens no issue: read its runs with `daggry status` and `daggry logs`. A team that wants to see them on GitHub adds `github-issue` to the channels.
- **The trail names the trigger.** The work item of the run holds the objective, the author and their tier, and the trigger that started it. `daggry status` shows the trigger. The objective is data for every specialist. The text of a bot or of someone without write access is data at the tier of its author.

Daggry's GitHub App watches the repository for these events. See [Install Daggry](/guide/how-to/deploy).

### `model_workflows` {#model_workflows}

A model can write a workflow file for one request. Most teams never need this. `model_workflows` says what such a file must hold before Daggry runs it. A file outside the limits is refused (`workflow-limit`). Absent: Daggry refuses a workflow that a model writes. Any `model_workflows` needs a [`default_group`](#approval).

```yaml
default_group: maintainers
defaults:
  model_workflows:
    change_needs_one_of: [project/core, org/devgate]
    effect_needs_group_of: [maintainers]
    freeze_required: [project/tests]
    specialists: [project/developer, org/developer]
    commands: []
    effects: [daggry/open_pull_request]
    max_steps: 8
    max_total_attempts: 20
```

| Key | Requires |
|---|---|
| `author_approval` | `required` or `waived`. Unless it is `waived`, the run waits, with `waiting_for: workflow`, until a person says yes to the digest of the file. |
| `change_needs_one_of` | Every step that produces `daggry/change` lists at least one of these validators in `approvals`. A `project/` reference is the project's. A named list stands for all its members. |
| `effect_needs_group_of` | Every effect step lists a person validator bound to one of these groups, or `daggry/human` when the default group is one of them. The rule names groups, so a project cannot meet it with a look-alike name. |
| `freeze_required` | A step whose change touches one of these areas lists the area in `freeze`. This is checked when the step seals. |
| `specialists`, `commands`, `effects` | The specialists, commands and effects the file can name. An empty or an absent list allows none. Effects are `daggry/open_pull_request` and `daggry/merge_pull_request`. |
| `max_steps` | The most steps the file can hold. Absent: no limit of its own. |
| `max_total_attempts` | The most attempts the steps of the file can have, added together. Absent: no limit of its own. |

`model_workflows: {}` is valid. It lets a model write a workflow that names no specialist, command or effect, and that waits for a person's yes.

A `project/` reference in `defaults` names the entry of each repository's own project. A repository that lacks it cannot meet the rule, so the file is refused there.

For how Daggry loads and seals such a file, see [Workflows a model writes](/reference/workflow-rules#workflows-a-model-writes).

## `projects`

A repository is a project of the tenant when the GitHub App is installed on it and it holds `.daggry/project.yaml` on its default branch. The first is the organisation's grant, and the second is the project's own. A repository with no entry in `projects` uses `defaults`. Write an entry only to change a setting for one repository. An entry for a repository that has no `.daggry/project.yaml` does nothing.

```yaml
projects:
  example/shop-web:
    workflows: [org/issue_to_pr]
    network: open
```

The key of an entry is the repository, as `owner/name`. An entry has the nine keys of [`defaults`](#defaults) and no other. Each value replaces the value in `defaults`, whole:

- An entry with `triggers` uses its own triggers and none of the `defaults` ones.
- `triggers: {}` gives the repository no trigger.
- A repository that wants the common triggers and one more repeats the common ones.

A repository that is not in the installation refuses the document (`unknown-repository`). When you save the document, Daggry stores the repository's id, so a rename or a transfer keeps the entry. A new repository that takes the name of a renamed one gets `defaults`, not the entry.

**Choose the repositories of the installation.** With "all repositories", every repository of the organisation that holds `.daggry/project.yaml` becomes a project, without a change here. Install the App on selected repositories unless you mean the whole organisation, and use [`exclude`](#exclude) for the exceptions.

### Names that resolve in the tenant config, and when

Some names depend on the repository, so Daggry checks them when a run starts and refuses the run if one fails. The others it checks when you save the document. The checks of a run are in [Start checks](/reference/workflow-rules#start-checks).

- **When you save:** a group in `start`; `default_group`; a group in `effect_needs_group_of`; an `image` setting that names an entry of `images`; a repository that the installation holds; the `uses` of an engine, which must be an engine module of Daggry.
- **When the first job of a run starts:** the `engine` of a specialist, which must name an entry of `engines` (specialists live in the repository); the `group` of a person validator, which must name a group; an area the project config lacks; a tool that no image holds; a `needs.network` above the [permit](#network).

A catalog workflow with a requirement that the repository lacks is not checked at all: see [Triggers](#triggers).

## Who can narrow what

A lower place can only narrow what a higher place allows.

<FivePlaces />

For what each place holds, see [The five places](/reference/names#the-five-places).

| Who grants | What | Who narrows it, and with what |
|---|---|---|
| GitHub: the installation | Which repositories can be projects | The project: no `.daggry/project.yaml`, no project. The tenant: `exclude`. |
| GitHub: write access | Who can start a run | The tenant: `start`. |
| The tenant: `groups` | Who can say yes | The project: `group` of a person validator. |
| The tenant: `network`, and `catalogs.<alias>.network` | The network permit | `needs.network` of a command or a specialist. |
| The tenant: `limits` | Every number | The key of the same name on a step, a person validator, a specialist or a command. |
| The tenant: `require_approval` | Forced approvals | Nothing below the tenant config. |

Only a person widens a rule, and the act is sealed: an approval, an [unfreeze grant](/reference/protected-paths#unfreeze-grant), or a grant to a step that is stuck. An agent can change none of the five places.

## What Daggry stores when it saves the document

Daggry saves the document when you [apply it](#apply-the-config). It asks GitHub then, because a schema cannot know who has an account or which repositories the installation holds. It stores the document as written, and beside it one id for each login and each repository. A run pins ids, never logins.

- A login that Daggry has not stored is looked up. A stored login is not looked up again, and removing it from the document forgets it.
- Saved again after a member renamed their account, `github:anna` is still the same person.
- Saved fresh on another installation, a login binds whoever holds it then. Check the resolved view after such a save.

Saving answers with the resolved view of the tenant, and the same view is available on request:

- each login, with its id and its name at GitHub;
- each repository of the installation as a project, as excluded, or without a project config;
- for each project, who can start a run, and each trigger as live or as "no workflow";
- for each `uses`, what fixes the module, and each engine with its module.

A mistyped login that exists binds a stranger, and the view shows who was bound. Membership of a group is what lets a person say yes when that group is asked. Write access to the repository is a separate check: it decides who can start or stop a run.

You load the document with `daggry tenant apply`: see [Apply the config](#apply-the-config).

## Apply the config

Load the document with `daggry tenant apply <file>`. The tenant admin runs it after each change. A change takes effect for new runs only, and a run that has started keeps what it pinned.

```sh
daggry tenant apply tenant.yaml
```

Daggry does these things, and refuses the whole file on any error.

1. It validates the file against the schema and the rules in [Refused documents](#refused-documents).
2. It asks GitHub for each login and each repository.
3. It checks each catalog digest: the commit must exist and load. A failure refuses the apply.
4. It stores the resolved view as a blob.
5. It seals an `observation` with the event `tenant-applied`. The record holds the digest of the config, the digest of the resolved view, and what changed since the config before. The tenant credential is the actor. The `changes` list covers every top-level key.
6. It answers with the digest and the resolved view.

A catalog pin is the git commit id of the catalog's workspace, so no command is needed to find it: copy the id from the repository. Read the sealed `changes` to see who joined a group and which catalog moved, and keep the digest with your records.

See [`daggry tenant apply`](/reference/cli#daggry-tenant-apply).

### What a run pins

A run pins `view_digest`, the digest of the stored resolved view: engines and fallbacks, `reader`, network permits, `require_approval`, `limits` but not `max_jobs`, `channels`, `images`, `rubrics`, catalog pins, `groups` and `start`. It does not pin `triggers` or `exclude`.

- **An apply during a run changes nothing for it.** The run keeps working from its pin.
- **Removing an engine mid-run does not stop the run.** The run works from its pin.
- **A repository that is removed from the installation ends its open runs.** They end `failed` with `attempts-exhausted` and the reason `failed`.
- **A person who holds the tenant credential is trusted with the tenant.** That person can run `tenant apply`, which changes the groups for new runs, and can say yes as a named member with `DAGGRY_USER`. The trail shows both: the `tenant-applied` record, which names no person because the tenant credential is the actor, and the route `command`.

## Refused documents

The control plane holds the document outside every runner and every repository. A person changes it. No run, no step and no agent writes it.

::: details Documents that Daggry refuses
| Input | Refusal | Refused by |
|---|---|---|
| No `format` key, or `format: daggry/tenant@2` | Missing `format`, or a version Daggry does not know. | Schema |
| A group member written as `anna` | A member is `github:<login>`. | Schema |
| `reader: scribe` with no engine `scribe` | An unknown engine. | Loader, when saved |
| An engine whose `fallback` names itself or an engine that is not an entry | An unknown engine, or an engine that falls back to itself. | Loader, when saved |
| A trigger with `concurrency: 0` | A trigger runs at least one run at a time. | Schema |
| A group with `github:carl`, an account GitHub does not have | `unknown-login`. | Loader, when the document is saved |
| `exclude: [example/sandbx]`, not a repository of the installation | `unknown-repository`. | Loader, when saved |
| An entry in `projects` for a repository that the installation lacks | `unknown-repository`. | Loader, when saved |
| A repository in both `exclude` and `projects` | A repository is excluded or has an entry. | Loader, when saved |
| `start: [owners]` with no group `owners` | An unknown group. | Loader, when saved |
| `start: []` | `start` lists at least one group. Leave it out for everyone who can write. | Schema |
| `default_group: owners` with no group `owners` | An unknown group. | Loader, when saved |
| `effect_needs_group_of: [owners]` with no group `owners` | An unknown group. | Loader, when saved |
| `image: gpu` with no `images.gpu` | An unknown image. | Loader, when saved |
| A specialist with `engine: fast` and no `engines.fast` | An unknown engine. | Loader, at the first job of a run |
| A person validator with `group: owners` and no group `owners` | An unknown group. | Loader, at the first job of a run |
| `require_approval: [plan]` or `model_workflows: {}`, and no `default_group` | A forced approval and a model's workflow need a group to ask. | Schema |
| A workflow that lists `daggry/human`, and no `default_group` | The run is refused when it starts. | Loader |
| `catalogs` with the key `daggry`, `project` or `catalog` | A reserved origin. | Schema |
| `triggers:` or `start:` at the top level | A repository setting belongs in `defaults`. | Schema |
| An entry in `projects` with `groups`, `engines`, `limits` or `areas` | An entry has the nine settings and no other key. | Schema |
| A trigger with `uses: daggry/schedule` and no `objective` | A scheduled run needs an objective. | Schema |
| `channels: [slack]` | A channel is `github-issue` or `cli`. | Schema |
| An `engines` entry with no `uses`, or with `credential: {value: ...}` | An engine names a module and the name of a secret. | Schema |
| An `engines` entry with `uses: daggry/command` | A module that is not an engine (`wrong-sort`). | Loader, when saved |
| A project command with `needs.network: open` where the repository permit is `none` | `network-not-permitted`. | Loader, at the first job of a run |
| A catalog entry with `needs.network: open` where its catalog permit is `none`, whatever the repository permit | `network-not-permitted`. | Loader, at the first job of a run |
| `retries: 3` at the top level | An unknown key. | Schema |
| A `catalogs` digest that is not a commit of the source | The catalog does not load. | Loader, when saved |
| `rubrics: [abc]` | A rubric digest is 64 lowercase hexadecimal digits. | Schema |
| A trigger with `urgent: yes` or `enabled: 0` | Both are booleans. | Schema |
:::

## Schema

The tenant config has a published JSON Schema (draft 2020-12): [daggry-tenant-v1.json](/schemas/daggry-tenant-v1.json). A schema checks shape only. It does not check that a login or a repository exists, that a name resolves.

::: details Schema: tenant config
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/tenant@1",
  "title": "daggry/tenant@1: the tenant config",
  "description": "What an organisation decides for its factory: who can say yes, what starts a run, what each repository can use, where a person must always approve, and every limit.",
  "type": "object",
  "required": [
    "format"
  ],
  "additionalProperties": false,
  "properties": {
    "format": {
      "const": "daggry/tenant@1",
      "description": "Always daggry/tenant@1."
    },
    "groups": {
      "type": "object",
      "additionalProperties": {
        "type": "array",
        "items": {
          "$ref": "#/$defs/identity"
        },
        "uniqueItems": true,
        "description": "The members, as github:<login>. Daggry stores the numeric id when the document is saved. Any one member can say yes."
      },
      "propertyNames": {
        "$ref": "#/$defs/name"
      },
      "description": "Groups of people, keyed by group name. A group is the only way to give the right to say yes."
    },
    "default_group": {
      "$ref": "#/$defs/name",
      "description": "The group of daggry/human, and so of every forced approval. Required when any require_approval is not empty or any model_workflows appears."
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
        "properties": {
          "source": {
            "$ref": "#/$defs/text",
            "description": "The workspace that holds the catalog."
          },
          "digest": {
            "$ref": "#/$defs/text",
            "description": "The commit id of the catalog's workspace that the catalog is pinned at. Runs read the catalog at this commit and at no other."
          },
          "network": {
            "$ref": "#/$defs/network",
            "description": "The network permit for the catalog's entries. Absent: none."
          }
        },
        "description": "One catalog."
      },
      "propertyNames": {
        "$ref": "#/$defs/alias"
      },
      "description": "The catalogs the tenant allows, keyed by alias. The alias is the origin of every entry of the catalog."
    },
    "engines": {
      "type": "object",
      "additionalProperties": {
        "type": "object",
        "required": [
          "uses",
          "credential"
        ],
        "additionalProperties": false,
        "properties": {
          "uses": {
            "type": "string",
            "pattern": "^daggry/[a-z][a-z0-9_-]*$",
            "description": "The engine module, daggry/name. It runs the engine."
          },
          "credential": {
            "$ref": "#/$defs/text",
            "description": "The name of the stored secret. The document never holds its value."
          },
          "fallback": {
            "type": "array",
            "items": {
              "$ref": "#/$defs/text"
            },
            "minItems": 1,
            "uniqueItems": true,
            "description": "Other engines, as names from engines, in the order to try when this engine does not answer. A specialist uses the first that answers."
          }
        },
        "description": "One engine: the module that runs it and the stored secret it uses."
      },
      "propertyNames": {
        "$ref": "#/$defs/text"
      },
      "description": "The engines, keyed by the tenant's name for each. A specialist and a model validator name one in engine."
    },
    "reader": {
      "$ref": "#/$defs/text",
      "description": "The engine that reads what people write in the thread, as a name from engines. Daggry seals what it read and what it understood. Absent: Daggry reads no words as a yes or as a request for change, and asks the person to use a review or daggry approve."
    },
    "rubrics": {
      "type": "array",
      "items": {
        "type": "string",
        "pattern": "^[0-9a-f]{64}$"
      },
      "uniqueItems": true,
      "description": "The digests of the rubrics that a tenant admin approved. A model validator counts only when the digest of its rubric is listed."
    },
    "images": {
      "type": "object",
      "additionalProperties": {
        "type": "object",
        "required": [
          "image"
        ],
        "additionalProperties": false,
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
            "description": "The tools the image holds, by the labels a project config uses in tools."
          }
        },
        "description": "One runner image."
      },
      "propertyNames": {
        "$ref": "#/$defs/text"
      },
      "description": "The runner images, keyed by image name. The setting image names one."
    },
    "limits": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "attempts": {
          "type": "integer",
          "minimum": 1,
          "description": "The most tries a step can have. A step can lower it with its own attempts. Absent: 10."
        },
        "wait": {
          "type": "integer",
          "minimum": 1,
          "description": "How long a run waits for a person before the run stops, in seconds. A person validator can lower it. Absent: 1209600."
        },
        "timeout": {
          "type": "integer",
          "minimum": 1,
          "description": "The longest one try of a step can run, in seconds. A command or a specialist can lower it. Absent: 3600."
        },
        "max_spend": {
          "type": "integer",
          "description": "The most one try of a step can spend. A specialist can lower it. Absent: no limit.",
          "minimum": 1
        },
        "run_max_spend": {
          "type": "integer",
          "description": "The most one run can spend. Absent: no limit.",
          "minimum": 1
        },
        "body_bytes": {
          "type": "integer",
          "minimum": 1,
          "description": "The largest body a step can hand in, in bytes. Absent: 1048576."
        },
        "max_jobs": {
          "type": "integer",
          "minimum": 1,
          "description": "The most jobs that run at one time. Absent: no limit of its own."
        },
        "unit": {
          "$ref": "#/$defs/text",
          "description": "A short label for what spend is counted in, such as eur or cent. Spend is a whole number: use a smaller unit, such as cent, when you need finer steps. Daggry converts no currency. Absent: spend is a plain number."
        },
        "run_timeout": {
          "type": "integer",
          "minimum": 1,
          "description": "The longest one run can last, in seconds, counted from the start of its first job. Waits and parking count. The control plane checks it at each poll, and a run that passes it ends failed. Absent: none."
        }
      },
      "description": "The number for everything that repeats. A lower place can lower a number and never raise it."
    },
    "exclude": {
      "type": "array",
      "items": {
        "$ref": "#/$defs/repository"
      },
      "minItems": 1,
      "uniqueItems": true,
      "description": "Repositories of the installation that are not projects, as owner/name, whatever files they hold. A repository that is also in projects refuses the document."
    },
    "defaults": {
      "$ref": "#/$defs/repositorySettings",
      "description": "The repository settings that hold for every repository. An entry in projects has the same keys and replaces a value of defaults, whole. Nothing merges."
    },
    "projects": {
      "type": "object",
      "additionalProperties": {
        "$ref": "#/$defs/repositorySettings"
      },
      "propertyNames": {
        "$ref": "#/$defs/repository"
      },
      "description": "Entries that change settings for one repository, keyed by owner/name. A repository with no entry uses defaults. An entry has the same keys as defaults."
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
      "description": "An alias: a name that is not daggry, project or catalog. It is the origin of the entries of a catalog."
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
      "enum": [
        "github-issue",
        "cli"
      ],
      "description": "A channel: github-issue or cli."
    },
    "identity": {
      "type": "string",
      "pattern": "^github:[A-Za-z0-9][A-Za-z0-9-]{0,38}$",
      "description": "A person: github:<login>. A forge is named before the colon."
    },
    "repository": {
      "type": "string",
      "pattern": "^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$",
      "description": "A repository, owner/name."
    },
    "modelWorkflows": {
      "type": "object",
      "additionalProperties": false,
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
            "enum": [
              "daggry/open_pull_request",
              "daggry/merge_pull_request"
            ]
          },
          "uniqueItems": true,
          "description": "The effects the workflow can name. An empty list allows none."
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
      "description": "Limits on a workflow that a model writes. Absent: such a workflow is refused. It takes group names and references, project/ included."
    },
    "repositorySettings": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "triggers": {
          "type": "object",
          "additionalProperties": {
            "$ref": "#/$defs/trigger"
          },
          "propertyNames": {
            "$ref": "#/$defs/name"
          },
          "description": "What starts a run, keyed by trigger name. An empty map: nothing starts a run."
        },
        "start": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/name"
          },
          "uniqueItems": true,
          "description": "The groups whose members can start a run, and who must still be able to write to the repository. At least one group. Absent: everyone who can write to it.",
          "minItems": 1
        },
        "workflows": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/reference"
          },
          "uniqueItems": true,
          "description": "More workflows that can run, as references: project/name for a file of the repository, an alias/name for an entry of a catalog. The workflows of the triggers are allowed already."
        },
        "require_approval": {
          "type": "array",
          "items": {
            "enum": [
              "plan",
              "effect",
              "merge"
            ]
          },
          "uniqueItems": true,
          "description": "The points where a person is always asked: plan, effect (before every effect step), merge (before the merge only) or any of them. An empty list: none. A value replaces the one in defaults."
        },
        "channels": {
          "type": "array",
          "items": {
            "$ref": "#/$defs/channel"
          },
          "minItems": 1,
          "uniqueItems": true,
          "description": "The channels of a run's thread. The first is the place of record. Absent: github-issue, cli."
        },
        "network": {
          "$ref": "#/$defs/network",
          "description": "The permit for the network that commands and specialists can ask for with needs.network. A request above it refuses the run when it starts. Absent: none."
        },
        "image": {
          "$ref": "#/$defs/text",
          "description": "The runner image, by its name in images. Absent: the installation's runner image."
        },
        "trust_project": {
          "type": "boolean",
          "description": "false: the project's own validators do not count as evidence, except its person validators. A named list counts when all its members do. Absent: true."
        },
        "model_workflows": {
          "$ref": "#/$defs/modelWorkflows"
        }
      },
      "description": "The nine repository settings. In defaults they hold for every repository; in a projects entry they hold for one and replace the value of defaults, whole."
    },
    "trigger": {
      "oneOf": [
        {
          "type": "object",
          "required": [
            "uses",
            "label",
            "workflow"
          ],
          "additionalProperties": false,
          "properties": {
            "uses": {
              "const": "daggry/issue_labeled"
            },
            "label": {
              "$ref": "#/$defs/text",
              "description": "The label."
            },
            "objective": {
              "$ref": "#/$defs/text",
              "description": "The standing objective of every run the trigger starts. With an issue or a pull request, it comes before their text."
            },
            "workflow": {
              "$ref": "#/$defs/reference",
              "description": "The workflow that runs, as a reference. It is allowed on the repository without a listing in workflows. A repository that lacks it ignores the trigger."
            },
            "channels": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/channel"
              },
              "minItems": 1,
              "uniqueItems": true,
              "description": "The channels of the runs the trigger starts, in place of the channels setting."
            },
            "concurrency": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger that run at one time. Absent: 1."
            },
            "max_prs": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger in one repository that are not final or whose pull request is still open. Daggry counts at acceptance and at each tick. Absent: no limit of its own."
            },
            "urgent": {
              "type": "boolean",
              "description": "A run of this trigger goes first among the runs that wait. Setting it is the admin's act. Absent: false."
            },
            "enabled": {
              "type": "boolean",
              "description": "false pauses the trigger: it starts nothing. daggry stop --trigger stops the runs it started. Absent: true."
            }
          },
          "description": "A trigger: an issue gets a label."
        },
        {
          "type": "object",
          "required": [
            "uses",
            "issue_type",
            "workflow"
          ],
          "additionalProperties": false,
          "properties": {
            "uses": {
              "const": "daggry/issue_typed"
            },
            "issue_type": {
              "$ref": "#/$defs/text",
              "description": "The issue type."
            },
            "objective": {
              "$ref": "#/$defs/text",
              "description": "The standing objective of every run the trigger starts. With an issue or a pull request, it comes before their text."
            },
            "workflow": {
              "$ref": "#/$defs/reference",
              "description": "The workflow that runs, as a reference. It is allowed on the repository without a listing in workflows. A repository that lacks it ignores the trigger."
            },
            "channels": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/channel"
              },
              "minItems": 1,
              "uniqueItems": true,
              "description": "The channels of the runs the trigger starts, in place of the channels setting."
            },
            "concurrency": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger that run at one time. Absent: 1."
            },
            "max_prs": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger in one repository that are not final or whose pull request is still open. Daggry counts at acceptance and at each tick. Absent: no limit of its own."
            },
            "urgent": {
              "type": "boolean",
              "description": "A run of this trigger goes first among the runs that wait. Setting it is the admin's act. Absent: false."
            },
            "enabled": {
              "type": "boolean",
              "description": "false pauses the trigger: it starts nothing. daggry stop --trigger stops the runs it started. Absent: true."
            }
          },
          "description": "A trigger: an issue gets a type."
        },
        {
          "type": "object",
          "required": [
            "uses",
            "workflow"
          ],
          "additionalProperties": false,
          "properties": {
            "uses": {
              "const": "daggry/pull_request_opened"
            },
            "objective": {
              "$ref": "#/$defs/text",
              "description": "The standing objective of every run the trigger starts. With an issue or a pull request, it comes before their text."
            },
            "workflow": {
              "$ref": "#/$defs/reference",
              "description": "The workflow that runs, as a reference. It is allowed on the repository without a listing in workflows. A repository that lacks it ignores the trigger."
            },
            "channels": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/channel"
              },
              "minItems": 1,
              "uniqueItems": true,
              "description": "The channels of the runs the trigger starts, in place of the channels setting."
            },
            "concurrency": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger that run at one time. Absent: 1."
            },
            "max_prs": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger in one repository that are not final or whose pull request is still open. Daggry counts at acceptance and at each tick. Absent: no limit of its own."
            },
            "urgent": {
              "type": "boolean",
              "description": "A run of this trigger goes first among the runs that wait. Setting it is the admin's act. Absent: false."
            },
            "enabled": {
              "type": "boolean",
              "description": "false pauses the trigger: it starts nothing. daggry stop --trigger stops the runs it started. Absent: true."
            }
          },
          "description": "A trigger: a pull request is opened."
        },
        {
          "type": "object",
          "required": [
            "uses",
            "cron",
            "objective",
            "workflow"
          ],
          "additionalProperties": false,
          "properties": {
            "uses": {
              "const": "daggry/schedule"
            },
            "cron": {
              "$ref": "#/$defs/text",
              "description": "When to run, as a five-field cron expression in UTC."
            },
            "objective": {
              "$ref": "#/$defs/text",
              "description": "The standing objective of every run the trigger starts."
            },
            "workflow": {
              "$ref": "#/$defs/reference",
              "description": "The workflow that runs, as a reference. It is allowed on the repository without a listing in workflows. A repository that lacks it ignores the trigger."
            },
            "channels": {
              "type": "array",
              "items": {
                "$ref": "#/$defs/channel"
              },
              "minItems": 1,
              "uniqueItems": true,
              "description": "The channels of the runs the trigger starts, in place of the channels setting."
            },
            "concurrency": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger that run at one time. Absent: 1."
            },
            "max_prs": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger in one repository that are not final or whose pull request is still open. Daggry counts at acceptance and at each tick. Absent: no limit of its own."
            },
            "urgent": {
              "type": "boolean",
              "description": "A run of this trigger goes first among the runs that wait. Setting it is the admin's act. Absent: false."
            },
            "enabled": {
              "type": "boolean",
              "description": "false pauses the trigger: it starts nothing. daggry stop --trigger stops the runs it started. Absent: true."
            }
          },
          "description": "A trigger: a schedule. It has no person, so start does not apply."
        }
      ],
      "description": "One trigger: uses names its module, and the other keys are that module's."
    },
    "network": {
      "anyOf": [
        {
          "enum": [
            "none",
            "engine",
            "open"
          ]
        },
        {
          "type": "array",
          "items": {
            "$ref": "#/$defs/text"
          },
          "minItems": 1,
          "uniqueItems": true
        }
      ],
      "description": "The network that commands and specialists can ask for with needs.network, in this order: none, then engine, then a list of hosts, then open. A permit allows a need that is not above it. A list of hosts allows a list that is a subset. engine means only the hosts of the engine, through the proxy of the control plane; an agent step always has it."
    }
  },
  "allOf": [
    {
      "if": {
        "anyOf": [
          {
            "required": [
              "defaults"
            ],
            "properties": {
              "defaults": {
                "anyOf": [
                  {
                    "required": [
                      "require_approval"
                    ],
                    "properties": {
                      "require_approval": {
                        "minItems": 1
                      }
                    }
                  },
                  {
                    "required": [
                      "model_workflows"
                    ]
                  }
                ]
              }
            }
          },
          {
            "required": [
              "projects"
            ],
            "properties": {
              "projects": {
                "type": "object",
                "not": {
                  "additionalProperties": {
                    "not": {
                      "anyOf": [
                        {
                          "required": [
                            "require_approval"
                          ],
                          "properties": {
                            "require_approval": {
                              "minItems": 1
                            }
                          }
                        },
                        {
                          "required": [
                            "model_workflows"
                          ]
                        }
                      ]
                    }
                  }
                }
              }
            }
          }
        ]
      },
      "then": {
        "required": [
          "default_group"
        ]
      }
    }
  ]
}
```
:::

## Next steps

Next, look up the modules, effects and defaults that Daggry ships in [What Daggry ships](/reference/platform).
