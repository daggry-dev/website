# Team config

The team config is one YAML document that holds what your team decides for its factory: who can say yes, what starts a run, which variables hold your credentials, and how much a run can spend. Write it once, as the team admin. To write one, follow [Set up a team](/guide/how-to/set-up-a-team).

The control plane holds the document outside every runner, so no agent can change it. A run pins what it uses from it in the run lock, so the evidence trail shows which rules the run ran under. A later change applies to new runs only. See [What a run pins](#what-a-run-pins).

The documents on this page are illustrative.

<TeamConfigMap />

## The document

The smallest team config that runs the example workflow `issue_to_pr` names two groups, the catalog that holds `org/devgate`, an engine with its credential, the engine that reads replies, and one trigger. It names no repository.

```yaml
format: daggry/team@1
groups:
  product_owners: [github:anna]
  maintainers:    [github:anna]
catalogs:
  org: { source: example/factory-catalog, digest: "9f2c0d1e7a3b4c5d6e7f8091a2b3c4d5e6f70812" }
engines:
  coder: { uses: daggry/claude-code, credential: MODEL_CREDENTIAL }
reader: coder
defaults:
  triggers:
    factory_label: { uses: daggry/issue_labeled, label: factory, workflow: project/issue_to_pr }
```

Install Daggry's GitHub App on `example/shop-web`. Anyone who can write to that repository labels an issue `factory`, and a run of the repository's workflow `issue_to_pr` starts. Anna says yes where the workflow asks `product_owners` and `maintainers`. The same file serves the next repository that gets the App and has a project config and a workflow with that name. A workflow that asks no person needs no `groups`. See [Set up a project](/guide/how-to/set-up-a-project) for the files in the repository.

Only `format`, always `daggry/team@1`, is required. An absent `defaults` means that nothing starts a run, and an absent `groups` means that nobody can say yes.

| Key | What it holds |
|---|---|
| [`groups`](#groups) | The groups of people who can say yes, as GitHub logins. |
| [`default_group`](#approval) | The group of `daggry/human`, and of every forced approval. |
| [`catalogs`](#catalogs) | The catalogs that every project can use, each pinned at a digest. |
| [`engines`](#engines) | The engines that specialists run on, their credentials and their fallbacks. |
| [`registries`](#registries) | The private registries that images are pulled from, with their credentials. |
| [`reader`](#reader) | The engine that reads what people write. |
| [`limits`](#limits) | The number for everything that repeats. |
| [`exclude`](#exclude) | The repositories of the installation that are not projects. |
| [`defaults`](#defaults) | The five repository settings, for every repository. |
| [`projects`](#projects) | An entry for each repository that needs another value of a setting. |

The document holds no path of a project, no validator and no specialist. Those belong to a project or a catalog. See [The five places](/reference/names#the-five-places).

Every object is closed: a key this page does not define is refused. A map that is keyed by names you choose, such as `groups` or `triggers`, holds those names only. The document uses the strict [YAML subset](/reference/workflow-rules#yaml-subset).

A name you choose in this document is snake_case: a lowercase letter, then lowercase letters, digits and `_`. This holds for a group, an alias and a trigger. None of them can contain `-`, so a group named `release-managers` is refused. A channel is the exception: it is a fixed value in kebab-case, such as `github-issue`.

::: details The full document of the example team
```yaml
format: daggry/team@1
groups:
  product_owners:  [github:anna]
  maintainers:     [github:anna, github:ben]
  database_admins: [github:ben]
default_group: maintainers
catalogs:
  org:       { source: example/factory-catalog, digest: "9f2c0d1e7a3b4c5d6e7f8091a2b3c4d5e6f70812" }
  acme:      { source: acme/factory-catalog, digest: "4be1a07c93d25f68e0b17c4a9d3e6f2051a8c7b3" }
  acme_next: { source: acme/factory-catalog, digest: "c07d5e12a98b3f46d1e0a7b5c2938f64e1d0a9b7" }
engines:
  coder: { uses: daggry/claude-code, credential: MODEL_CREDENTIAL }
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
    require_approval: [plan, merge]
```

The entry holds only what differs for `shop-web`. The trigger `nightly` runs in every project that has a workflow `nightly_export`, and in no other.
:::

An entry replaces a value of `defaults`, whole, and a repository can be left out. In `example/handbook` below, only Ben starts a run, and only the label `docs` does: `factory_label` does not apply there. `example/sandbox` is no project, whatever files it holds.

```yaml
format: daggry/team@1
groups:
  maintainers: [github:anna, github:ben]
  docs_team:   [github:ben]
engines:
  coder: { uses: daggry/claude-code, credential: MODEL_CREDENTIAL }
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

The team config has the last word on where a run asks a person. `default_group` names the group, and `require_approval` in [`defaults`](#defaults) names the points that always ask.

`default_group` is the group of `daggry/human`, the person validator that ships with Daggry, and so the group of every forced approval that Daggry adds. It is required when `require_approval` is a list with an item. `require_approval` is a repository setting. It holds the points where a person is always asked: `plan`, `effect`, `merge`, or more than one. Absent or `[]`: no point is forced.

```yaml
default_group: maintainers
defaults:
  require_approval: [plan]
```

No workflow, project or validator entry can remove a forced approval. For what each point forces and what the loader adds to a step, see [Forced approvals](/reference/approvals#forced-approvals).

An entry of `projects` that sets `require_approval` replaces the list of `defaults`. An entry with `require_approval: [effect]` drops a `plan` from `defaults` for that repository, and `require_approval: []` drops every forced approval there.

A run whose workflow lists `daggry/human` is refused when it starts if the document has no `default_group`.

## `catalogs`

A catalog holds what several projects share, under names such as `devgate`. Pin each one under an alias, which is the origin of its entries: `org/devgate`. A catalog here applies to every project. A project can also add a catalog of its own in its [project config](/reference/project-config#catalogs). See [Catalog](/reference/catalog).

```yaml
catalogs:
  org:       { source: example/factory-catalog, digest: "9f2c0d1e7a3b4c5d6e7f8091a2b3c4d5e6f70812" }
  acme:      { source: acme/factory-catalog, digest: "4be1a07c93d25f68e0b17c4a9d3e6f2051a8c7b3" }
  acme_next: { source: acme/factory-catalog, digest: "c07d5e12a98b3f46d1e0a7b5c2938f64e1d0a9b7" }
```

| Key | Required | Meaning |
|---|---|---|
| `source` | yes | The workspace that holds the catalog. |
| `digest` | yes | The commit id of the catalog's workspace that the catalog is pinned at, as 40 or 64 lowercase hexadecimal digits. Runs read the catalog at this commit and at no other. Copy the id from the repository of the catalog. |

Keep four rules in mind.

- **A new digest needs a person's yes.** A publisher can change a catalog at any time. Your runs use the new content only after a person changes `digest` here.
- **The alias is the origin.** A workflow writes `org/devgate` for the entry `devgate` of the catalog `org`. No alias can be `daggry`, `project` or `catalog`.
- **Two versions are two aliases.** To try a new version of a catalog beside the old one, pin both: `acme` and `acme_next`.
- **The team's alias wins.** A project cannot reuse an alias of this list: the run is refused (`alias-taken`).

## `engines`

An engine is the coding-agent program that specialists and model validators run on. Each entry names the engine module and the credential it uses. A credential is the name of an environment variable of the control plane, never a value. See [Secrets](/reference/helm-chart#secrets). `daggry/claude-code` is the engine module that Daggry ships. Other engine modules can follow.

```yaml
engines:
  coder: { uses: daggry/claude-code, credential: MODEL_CREDENTIAL }
```

| Key | Meaning |
|---|---|
| `engines.<name>` | Your name for the engine. A specialist names it in the `engine` setting of its `AGENT.md`, and the name resolves here and nowhere else. |
| `engines.<name>.uses` | The engine module, as `daggry/claude-code`. Two entries can use one module with two credentials. See [The module rule](/reference/names#the-module-rule). |
| `engines.<name>.credential` | The name of the environment variable of the control plane that holds the engine's credential. The document never holds a value. |
| `engines.<name>.fallback` | Other engines, as names from `engines`, in the order to try when this one does not answer. Each pod goes through the engine list in order, and the pod starts are counted for the whole list. A name that is not an entry, or the entry itself, refuses the document. |

```yaml
engines:
  coder:  { uses: daggry/claude-code, credential: MODEL_CREDENTIAL, fallback: [backup] }
  backup: { uses: daggry/claude-code, credential: BACKUP_CREDENTIAL }
```

The records of a try name the engine and the model that did the work. See [Engine failure](/reference/workflow-rules#engine-failure) and [Specialists](/reference/project-config#specialists).

## `reader`

A model reads what people write in the thread: a yes, a request for change, a question. `reader` names the engine entry that does it.

```yaml
reader: coder
```

| Key | Meaning |
|---|---|
| `reader` | A name from `engines`. Daggry seals the phrase it read and what it understood in the approval, and stamps the record with the engine and the model. Absent: Daggry reads no words, a plain reply moves nothing, and only a review or `daggry approve` acts. See [Without a `reader`](/reference/conversation#how-daggry-reads-a-reply). |

See [What counts as a yes](/reference/conversation#what-counts-as-a-yes).

## `registries`

A private registry needs a credential. `registries` gives each one an alias and the name of the environment variable that holds the credential Daggry pulls with. A project writes the alias as the origin of an image: `acme/db`. A public registry needs no entry: a project writes its host, as in `ghcr.io/acme/db`.

```yaml
registries:
  acme: { host: registry.acme.example, credential: REGISTRY_CREDENTIAL }
```

| Key | Meaning |
|---|---|
| `registries.<alias>` | The alias that an image reference uses as its origin. It follows the rules of a catalog alias: it is not `daggry`, `project` or `catalog`. |
| `registries.<alias>.host` | The registry host. |
| `registries.<alias>.credential` | The name of the environment variable of the control plane that holds the credential Daggry pulls with. The document never holds a value. |

With the entry above, `image: acme/db:2` in a project config means `registry.acme.example/db:2`. Daggry resolves the tag to a digest when the run starts, and pins the digest in the run lock. See [Image references](/reference/names#image-references) and [Build an image for your stack](/guide/how-to/prepare-images).

## `limits`

Everything that repeats in a run has a number, and `limits` holds the team's. Each key has the name of what it bounds. A duration is a whole number of seconds, here and everywhere else. A lower place can lower a number and never raise it.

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
| `run_timeout` | Seconds | The longest one run can last, counted from the start of the run's first pod. Waits and parking count, so set it above `limits.wait`. The control plane checks it at each poll, and a run that passes it ends `failed` with `run-timeout`. | None |
| `unit` | A label | The short label of the number that spend is counted in, such as `eur` or `cent`. It is a label only: Daggry converts no currency. | No label |
| `max_spend` | `unit` | The most one try of a step can spend, as a whole number. | No limit |
| `run_max_spend` | `unit` | The most one run can spend. A run that reaches it fails. | No limit |
| `body_bytes` | Bytes | The largest body a step can hand in for a kind that is not a change. A larger one is refused. | 1048576 |
| `max_jobs` | Pods | The most run pods that exist at one time for this team. A run that waits for a person keeps its pod and counts. | No limit of its own |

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

`defaults` holds the five repository settings that apply to every repository of the installation. An entry in [`projects`](#projects) has the same five keys and replaces a value of `defaults` for one repository, whole. Nothing merges, and an entry cannot revert a default: to give a setting to some repositories only, write it in those entries and not in `defaults`.

| Setting | Meaning |
|---|---|
| [`triggers`](#triggers) | What starts a run. |
| `start` | The groups whose members can start a run, at least one. Absent: everyone who can write to the repository. See [Who can start a run](#who-can-start-a-run). |
| `require_approval` | The forced approvals. See [Approval](#approval). |
| `channels` | The channels of a run's thread, from `github-issue` and `cli`. The first is the place of record. Absent: `[github-issue, cli]`. A trigger can set its own `channels`, and the nearest one wins. See [Comments and approvals](/reference/conversation#one-thread-for-each-run). |
| `trust_project` | Absent: `true`. With `false`, the project's own validators do not count as evidence, except its person validators. |

**`trust_project: false`.** Use it for a repository whose own validators you do not accept as proof. A workflow that names one of them is then refused when the run starts. A catalog entry counts when the team config pins its catalog. A catalog list counts only when its `project/` members do. The project's person validators, areas, commands, kinds and specialists still apply. See [When a validator counts as evidence](/reference/validators#when-a-validator-counts-as-evidence).

### Who can start a run

A run starts only for a person who can write to the repository: the GitHub role Write, Maintain or Admin. `start` narrows this to the members of the named groups, who must still be able to write. A product owner who cannot write can say yes in a group but cannot start a run: give them the role, or ask someone with write access to start it.

- **A schedule has no person.** Its trigger is your standing order, so `start` does not apply and the run always starts.
- **A bot starts nothing.** This covers a repository's own automation that applies a label.
- **A person without write access starts nothing.** For a label, Daggry says so in one comment. For a pull request that such a person opens, Daggry says nothing.

The run lock records how a run started: the person, and the rule (`write-access`, `group` or `schedule`). See [Starting, waiting and stopping](/reference/conversation#starting-waiting-and-stopping).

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
| `workflow` | yes | The workflow to run, as a reference: `project/issue_to_pr` is the file `.daggry/workflows/issue_to_pr.yaml` of the project, and `org/issue_to_pr` is an entry of the catalog `org`. |
| `channels` | no | The channels of the runs this trigger starts, in place of the `channels` setting. |
| `concurrency` | no | The most runs of this trigger that are `running` at one time, across the repositories where it applies. More wait as `queued`. The counter is keyed by the trigger's name. Absent: 1. |
| `max_prs` | no | The most runs of this trigger in one repository that are not final or whose pull request is still open. The run id is in the branch name `daggry/<run-id>`, and Daggry reads the pull request state on GitHub at acceptance and at each tick. A draft of a failed run counts until a person closes it. It is a cap, not a rate: for a weekly cap, use a weekly cron. At the cap, the trigger starts no run and seals `start-skipped` with the reason `max-prs`. It posts one line on the issue for a label, and on the open pull request for a schedule when there is one. Absent: no limit of its own. |
| `max_failed` | no | The most runs of this trigger in one repository that can end `failed` one after the other. After that many, the trigger starts no run, seals `start-skipped` with the reason `failed-streak` and posts one line where a thread exists. Only runs that started after the last `daggry team apply` count. A run of the same workflow in the repository that ends `succeeded` ends the streak. A run that ends `stopped` counts neither way. Daggry counts at acceptance and at each tick, as it does for `max_prs`. Absent: no limit of its own. |
| `enabled` | no | `false` pauses the trigger: it starts nothing. To stop what it started, run `daggry stop --trigger <name>`: that stops every open run of the trigger, queued ones included, and closes no pull request. Absent: `true`. |

Runs on one repository queue behind each other, and a schedule never overlaps itself. A missed tick is not made up. See [Queue](/reference/workflow-rules#queue). A trigger that cannot start seals `start-refused` and posts one line where a thread exists. See [Start checks](/reference/workflow-rules#start-checks).

A label that is already on an issue starts nothing again. To start another run, remove the label and add it again.

Several triggers can start the same workflow. Keep four rules in mind about triggers.

- **A repository that lacks the workflow ignores the trigger.** It does nothing there and says nothing. The resolved team view lists the trigger as "no workflow" for that repository. A catalog workflow with a requirement that the repository lacks (`missing-requirement`) is treated the same way: the trigger starts no run there, nothing refuses the save, and the resolved team view shows the trigger as "missing requirement". `daggry run` and the first pod start refuse it with `run-refused`.
- **Every run has an objective.** For `daggry/issue_labeled` and `daggry/issue_typed`, the objective is the title and the body of the issue, and the run talks to you there. For `daggry/pull_request_opened`, it is the title and the body of the pull request. For `daggry/schedule`, it is the trigger's `objective`. Daggry seals the objective as the work item when the run starts, with the trigger's name and the fields of the event beside it. The text takes no placeholders: a specialist reads the event fields from the same record.
- **A schedule has no issue to start from.** On the channel `github-issue`, Daggry opens one issue for each scheduled run, with the objective as its text, and the run reports and asks there. Daggry closes the issue when the run succeeds. When the run fails, it leaves the issue open with the reason. The trigger `nightly` sets its own channel, `cli`, so it opens no issue: read its runs with `daggry status` and `daggry logs`. A team that wants to see them on GitHub adds `github-issue` to the channels.
- **The trail names the trigger.** The work item of the run holds the objective, the author and their tier, and the trigger that started it. `daggry status` shows the trigger. The objective is data for every specialist. The text of a bot or of someone without write access is data at the tier of its author.

Daggry's GitHub App watches the repository for these events. See [Install Daggry](/guide/how-to/deploy).

## `projects`

A repository is a project of the team when the GitHub App is installed on it and it holds `.daggry/project.yaml` on its default branch. The first is the grant of the GitHub organisation that installs the App, and the second is the project's own. A repository with no entry in `projects` uses `defaults`. Write an entry only to change a setting for one repository. An entry for a repository that has no `.daggry/project.yaml` does nothing.

```yaml
projects:
  example/shop-web:
    start: [maintainers]
```

The key of an entry is the repository, as `owner/name`. An entry has the five keys of [`defaults`](#defaults) and no other. Each value replaces the value in `defaults`, whole:

- An entry with `triggers` uses its own triggers and none of the `defaults` ones.
- `triggers: {}` gives the repository no trigger.
- A repository that wants the common triggers and one more repeats the common ones.

A repository that is not in the installation refuses the document (`unknown-repository`). When you save the document, Daggry stores the repository's id, so a rename or a transfer keeps the entry. A new repository that takes the name of a renamed one gets `defaults`, not the entry.

**Choose the repositories of the installation.** With "all repositories", every repository of the organisation that holds `.daggry/project.yaml` becomes a project, without a change here. Install the App on selected repositories unless you mean the whole organisation, and use [`exclude`](#exclude) for the exceptions.

### Names that resolve in the team config, and when

Some names depend on the repository, so Daggry checks them when a run starts and refuses the run if one fails. The others it checks when you save the document. The checks of a run are in [Start checks](/reference/workflow-rules#start-checks).

- **When you save:** a group in `start`; `default_group`; a repository that the installation holds; the `uses` of an engine, which must be an engine module of Daggry.
- **When the run's pod first starts:** the `engine` of a specialist, which must name an entry of `engines` (specialists live in the repository); the `group` of a person validator, which must name a group; an area the project config lacks; an image that cannot be resolved to a digest (`image-unresolved`), or that names a registry alias the document lacks (`unknown-origin`).

A catalog workflow with a requirement that the repository lacks is not checked at all: see [Triggers](#triggers).

## What a lower place can narrow

A lower place can lower a limit and never raise it. The team sets who can start a run, who can say yes and every limit, and a lower place can narrow those. A project does not need the team's leave to name its image, its services or its catalogs.

<FivePlaces />

For what each place holds, see [The five places](/reference/names#the-five-places).

| Who sets it | What | Who narrows it, and with what |
|---|---|---|
| GitHub: the installation | Which repositories can be projects | The project: no `.daggry/project.yaml`, no project. The team: `exclude`. |
| GitHub: write access | Who can start a run | The team: `start`. |
| The team: `groups` | Who can say yes | The project: `group` of a person validator. |
| The team: `limits` | Every number | The key of the same name on a step, a person validator, a specialist or a command. |
| The team: `require_approval` | Forced approvals | Nothing below the team config. |

Only a person widens a rule, and the act is sealed: an approval, an [unfreeze grant](/reference/protected-paths#unfreeze-grant), or a grant to a step that is stuck. An agent can change none of the five places.

## What Daggry stores when it saves the document

Daggry saves the document when you [apply it](#apply-the-config). It asks GitHub then, because a schema cannot know who has an account or which repositories the installation holds. It stores the document as written, and beside it one id for each login and each repository. A run pins ids, never logins.

- A login that Daggry has not stored is looked up. A stored login is not looked up again, and removing it from the document forgets it.
- Saved again after a member renamed their account, `github:anna` is still the same person.
- Saved fresh on another installation, a login binds whoever holds it then. Check the resolved team view after such a save.

Saving answers with the resolved team view, and the same view is available on request:

- each login, with its id and its name at GitHub;
- each repository of the installation as a project, as excluded, or without a project config;
- for each project, who can start a run, and each trigger as live or as "no workflow";
- for each `uses`, what fixes the module, and each engine with its module.

A mistyped login that exists binds a stranger, and the view shows who was bound. Membership of a group is what lets a person say yes when that group is asked. Write access to the repository is a separate check: it decides who can start or stop a run.

You load the document with `daggry team apply`: see [Apply the config](#apply-the-config).

## Apply the config

Load the document with `daggry team apply <file>`. The team admin runs it after each change. A change takes effect for new runs only, and a run that has started keeps what it pinned.

```sh
daggry team apply team.yaml
```

Daggry does these things, and refuses the whole file on any error.

1. It validates the file against the schema and the rules in [Refused documents](#refused-documents).
2. It asks GitHub for each login and each repository.
3. It checks each catalog digest: the commit must exist and load. A failure refuses the apply.
4. It stores the resolved team view as a blob.
5. It seals an `observation` with the event `team-applied`. The record holds the digest of the stored resolved team view as `config_digest`, and what changed since the config before. The team token is the actor. The `changes` list covers every top-level key.
6. It answers with the digest and the resolved team view.

A catalog pin is the git commit id of the catalog's workspace, so no command is needed to find it: copy the id from the repository. Read the sealed `changes` to see who joined a group and which catalog moved, and keep the digest with your records.

See [`daggry team apply`](/reference/cli#daggry-team-apply).

### What a run pins

A run pins `view_digest`, the digest of the stored resolved team view: engines and fallbacks, `reader`, `require_approval`, `limits` but not `max_jobs`, `channels`, `registries`, catalog pins, `groups` and `start`. It does not pin `triggers` or `exclude`.

- **An apply during a run changes nothing for it.** The run keeps working from its pin.
- **Removing an engine mid-run does not stop the run.** The run works from its pin.
- **A repository that is removed from the installation ends its open runs.** They end `failed` with `attempts-exhausted` and the reason `failed`.
- **A person who holds the team token is trusted with the team config.** That person can run `team apply`, which changes the groups for new runs, and can say yes as a named member with `DAGGRY_USER`. The trail shows both: the `team-applied` record, which names no person because the team token is the actor, and the route `command`.

## Refused documents

The control plane holds the document outside every runner and every repository. A person changes it. No run, no step and no agent writes it.

::: details Documents that Daggry refuses
| Input | Refusal | Refused by |
|---|---|---|
| No `format` key, or `format: daggry/team@2` | Missing `format`, or a version Daggry does not know. | Schema |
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
| `registries` with the key `daggry`, `project` or `catalog` | A reserved origin. | Schema |
| A `registries` entry with `credential: {value: ...}`, or with no `host` | A registry names a host and the name of a variable. | Schema |
| A specialist with `engine: fast` and no `engines.fast` | An unknown engine. | Loader, when the run's pod first starts |
| A person validator with `group: owners` and no group `owners` | An unknown group. | Loader, when the run's pod first starts |
| `require_approval: [plan]` and no `default_group` | A forced approval needs a group to ask. | Schema |
| A workflow that lists `daggry/human`, and no `default_group` | The run is refused when it starts. | Loader |
| `catalogs` with the key `daggry`, `project` or `catalog` | A reserved origin. | Schema |
| `triggers:` or `start:` at the top level | A repository setting belongs in `defaults`. | Schema |
| An entry in `projects` with `groups`, `engines`, `limits` or `areas` | An entry has the five settings and no other key. | Schema |
| A trigger with `uses: daggry/schedule` and no `objective` | A scheduled run needs an objective. | Schema |
| `channels: [slack]` | A channel is `github-issue` or `cli`. | Schema |
| An `engines` entry with no `uses`, or with `credential: {value: ...}` | An engine names a module and the name of a variable. | Schema |
| An `engines` entry with `uses: daggry/command` | A module that is not an engine (`wrong-sort`). | Loader, when saved |
| `retries: 3` at the top level | An unknown key. | Schema |
| A `catalogs` digest that is not a commit id | A digest is 40 or 64 lowercase hexadecimal digits. | Schema |
| A `catalogs` digest that is not a commit of the source | The catalog does not load. | Loader, when saved |
| A trigger with `max_failed: 0` or `enabled: 0` | `max_failed` is a whole number from 1, and `enabled` is a boolean. | Schema |
:::

## Schema

The team config has a published JSON Schema (draft 2020-12): [daggry-team-v1.json](/schemas/daggry-team-v1.json). A schema checks shape only. It does not check that a login or a repository exists or that a name resolves.

::: details Schema: team config
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "daggry/team@1",
  "title": "daggry/team@1: the team config",
  "description": "What a team decides for its factory: who can say yes, what starts a run, where a person must always approve, and every limit.",
  "type": "object",
  "required": [
    "format"
  ],
  "additionalProperties": false,
  "properties": {
    "format": {
      "const": "daggry/team@1",
      "description": "Always daggry/team@1."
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
      "description": "The group of daggry/human, and so of every forced approval. Required when any require_approval is not empty."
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
            "type": "string",
            "pattern": "^([0-9a-f]{40}|[0-9a-f]{64})$",
            "description": "The commit id of the catalog's workspace that the catalog is pinned at. Runs read the catalog at this commit and at no other."
          }
        },
        "description": "One catalog."
      },
      "propertyNames": {
        "$ref": "#/$defs/alias"
      },
      "description": "The catalogs that every project can use, keyed by alias, each pinned at a digest. The alias is the origin of every entry of the catalog. A project can add its own in its project config."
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
            "type": "string",
            "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
            "description": "The name of the environment variable of the control plane that holds the credential. The document never holds its value."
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
        "description": "One engine: the module that runs it and the credential it uses."
      },
      "propertyNames": {
        "$ref": "#/$defs/text"
      },
      "description": "The engines, keyed by the team's name for each. A specialist and a model validator name one in engine."
    },
    "registries": {
      "type": "object",
      "additionalProperties": {
        "type": "object",
        "required": [
          "host",
          "credential"
        ],
        "additionalProperties": false,
        "properties": {
          "host": {
            "$ref": "#/$defs/text",
            "description": "The registry host, such as registry.acme.example."
          },
          "credential": {
            "type": "string",
            "pattern": "^[A-Za-z_][A-Za-z0-9_]*$",
            "description": "The name of the environment variable of the control plane that holds the credential Daggry pulls with. The document never holds its value."
          }
        },
        "description": "One private registry."
      },
      "propertyNames": {
        "$ref": "#/$defs/alias"
      },
      "description": "The private registries, keyed by alias. An image reference writes the alias as its origin, as acme/db. A public registry needs no entry: write its host."
    },
    "reader": {
      "$ref": "#/$defs/text",
      "description": "The engine that reads what people write in the thread, as a name from engines. Daggry seals what it read and what it understood. Absent: Daggry reads no words, a plain reply moves nothing, and only a review or daggry approve acts."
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
          "description": "The most run pods that exist at one time. A run that waits for a person keeps its pod and counts. Absent: no limit of its own."
        },
        "unit": {
          "$ref": "#/$defs/text",
          "description": "A short label for what spend is counted in, such as eur or cent. Spend is a whole number: use a smaller unit, such as cent, when you need finer steps. Daggry converts no currency. Absent: spend is a plain number."
        },
        "run_timeout": {
          "type": "integer",
          "minimum": 1,
          "description": "The longest one run can last, in seconds, counted from the start of the run's first pod. Waits and parking count. The control plane checks it at each poll, and a run that passes it ends failed. Absent: none."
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
      "description": "A reference, origin/name. The origin is daggry, project or an alias of the team config."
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
        "trust_project": {
          "type": "boolean",
          "description": "false: the project's own validators do not count as evidence, except its person validators. A named list counts when all its members do. Absent: true."
        }
      },
      "description": "The five repository settings. In defaults they hold for every repository; in a projects entry they hold for one and replace the value of defaults, whole."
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
              "description": "The workflow that runs, as a reference. A repository that lacks it ignores the trigger."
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
            "max_failed": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger in one repository that can end failed one after the other. After that many, the trigger starts no run, until a run of the same workflow in the repository succeeds or a daggry team apply. Absent: no limit of its own."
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
              "description": "The workflow that runs, as a reference. A repository that lacks it ignores the trigger."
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
            "max_failed": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger in one repository that can end failed one after the other. After that many, the trigger starts no run, until a run of the same workflow in the repository succeeds or a daggry team apply. Absent: no limit of its own."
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
              "description": "The workflow that runs, as a reference. A repository that lacks it ignores the trigger."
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
            "max_failed": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger in one repository that can end failed one after the other. After that many, the trigger starts no run, until a run of the same workflow in the repository succeeds or a daggry team apply. Absent: no limit of its own."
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
              "description": "The workflow that runs, as a reference. A repository that lacks it ignores the trigger."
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
            "max_failed": {
              "type": "integer",
              "minimum": 1,
              "description": "The most runs of this trigger in one repository that can end failed one after the other. After that many, the trigger starts no run, until a run of the same workflow in the repository succeeds or a daggry team apply. Absent: no limit of its own."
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
                "required": [
                  "require_approval"
                ],
                "properties": {
                  "require_approval": {
                    "minItems": 1
                  }
                }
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
                      "required": [
                        "require_approval"
                      ],
                      "properties": {
                        "require_approval": {
                          "minItems": 1
                        }
                      }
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
