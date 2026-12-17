# Set up a team

No run starts until Daggry knows who can say yes and what starts a run.
The team config is one file that says so. To put a crew on your issues you do five things: install the App, name the groups, pin the catalog, give the engine a credential and add one trigger.
A team is the people who share one Daggry factory, with their own groups, settings and evidence trail. The team admin, the person who runs Daggry for the team, writes this file. Project developers do not need to.

The control plane holds the file outside every runner, so no agent can change it. Each run pins what it used from the file in its run lock, so the evidence trail shows who started the run and who could approve.

The files on this page are illustrative. Wave 1 uses no catalog, no `reader` and no registry: for a first run, copy the team config of [A first set for a Rust crate](/guide/how-to/write-a-workflow#a-first-set-for-a-rust-crate). See the [Roadmap](/roadmap#what-wave-1-builds).

## Start with five things

This is a complete team config for the example workflow [`issue_to_pr`](/guide/how-to/issue-to-pr). Anyone who can write to a repository of the installation and labels an issue `factory` starts a run of that repository's workflow `issue_to_pr`.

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

1. **Install the App on the repository.** The cluster admin does that once: see [Connect GitHub](/guide/how-to/deploy#install-daggry). A repository with the App and a `.daggry/project.yaml` is a project of the team, and you do not list it.
2. **Name who can say yes.** `groups` lists people as GitHub logins, `github:<login>`. Daggry looks up each login when you apply the file and stores the account id. A workflow asks a group, never a person, and any one member can say yes. `issue_to_pr` asks `product_owners` about the spec and the plan, and `maintainers` about the merge.
3. **Pin the catalog.** `catalogs` pins the catalog `org` at a commit id. The workflow takes the validator list `org/devgate` from it. See [Share a crew and its validators across projects](/guide/how-to/use-a-catalog).
4. **Give the engine a credential.** `engines` names your engine, the module that runs it (`uses`) and the name of a variable of the control plane that holds the credential (`credential`). The file never holds the value. `reader` names the engine that reads a reply in words as a yes. Leave `reader` out, and a plain reply moves nothing: people approve with a review or `daggry approve`.
5. **Add one trigger.** `triggers` connects a label to a workflow. It sits in `defaults`, so it holds for every repository of the installation.

Apply the file with `daggry team apply team.yaml`. Daggry validates it, asks GitHub, checks each catalog digest, stores the resolved view, seals its digest and what changed, and answers with the resolved view. Read it to find a mistyped login. For what the view holds, see [What Daggry stores when it saves the document](/reference/team-config#what-daggry-stores-when-it-saves-the-document).

A workflow that asks no person needs no `groups`. Add `default_group: maintainers` when a workflow asks for a person without a name of its own.

<FileTree kind="team" />

The team config does not hold the workflow or the crew. The workflow `issue_to_pr`, its crew and its validators live in the `.daggry/` folder of the repository. See [Set up a project](/guide/how-to/set-up-a-project). To see what the trigger starts, read [From a labelled issue to a merged pull request](/guide/how-to/issue-to-pr).

## Require a person and set limits

Add these when you want the same rule on every workflow, whatever its author wrote.

```yaml
# the team config (excerpt)
default_group: maintainers
defaults:
  require_approval: [plan]
limits:
  attempts: 8
  run_max_spend: 150
```

- **Require a person.** `require_approval: [plan]` puts a person on every plan. To require a person before every merge, add `merge`. To require one before every effect, the pull request included, add `effect`. `default_group` is the group that is asked. See [Forced approvals](/reference/approvals#forced-approvals).
- **Set limits.** Everything that repeats has a number. `attempts` sets the most tries a step can have. `run_max_spend` bounds what one run can spend. `unit` is the label of the number, such as `eur`. Set the spend limits before you install the App on a whole organisation. See [limits](/reference/team-config#limits).

Leave `limits` out, and Daggry uses its defaults, listed under [limits](/reference/team-config#limits).

## Change one repository

Every repository uses `defaults`. Add an entry in `projects` only when one repository needs another value. The entry replaces the value in `defaults`, whole.

```yaml
# the team config (excerpt)
groups:
  maintainers: [github:anna, github:ben]
  docs_team:   [github:ben]
exclude: [example/sandbox]
projects:
  example/handbook:
    start: [docs_team]
    triggers:
      docs_label: { uses: daggry/issue_labeled, label: docs, workflow: project/fix_docs }
```

In `example/handbook`, only Ben starts a run, and only the label `docs` does: `factory_label` of `defaults` does not apply there. `exclude` is a top-level key, and `example/sandbox` is never a project.

| Key | Meaning |
|---|---|
| `start` | The groups whose members can start a run, who must still be able to write to the repository. Absent: everyone who can write to it. A product owner who cannot write cannot start a run, and can still approve. |
| `triggers` | What starts a run, in place of the triggers of `defaults`. `triggers: {}` gives the repository none. |

For every key, see [projects](/reference/team-config#projects).

## Add rules when you need them

Every other key is optional. Add one when you need it.

| You want to | Add | See |
|---|---|---|
| Start work from another label or from a schedule | More `triggers` | [Triggers](/reference/team-config#triggers) |
| Share a crew and its validators across projects | `catalogs` | [Share a crew and its validators across projects](/guide/how-to/use-a-catalog) |
| Stop counting a project's own validators as evidence | `trust_project: false` | [defaults](/reference/team-config#defaults) |
| Choose where the conversation of a run can happen | `channels` | [defaults](/reference/team-config#defaults) |
| Let Daggry read a reply in words as a yes | `reader` | [`reader`](/reference/team-config#reader) |
| Keep work going when an engine is down | `fallback` on an engine | [`engines`](/reference/team-config#engines) |
| Pull an image from a private registry | `registries` | [`registries`](/reference/team-config#registries) |
| Bound the time of a run | `limits.run_timeout` | [limits](/reference/team-config#limits) |
| Pause a trigger | `enabled: false` on it | [Triggers](/reference/team-config#triggers) |
| Let people watch runs without changing anything | The read token, `tokens.readToken` in the chart values | [HTTP API](/reference/api#conventions) |

A project, a step and a command can lower a limit of the team config and never raise it. See [What a lower place can narrow](/reference/team-config#what-a-lower-place-can-narrow).

A run keeps the team config it started under. When you apply a change while a run works, the run does not see it.

Next, [set up a project](/guide/how-to/set-up-a-project) to write the files that live in the repository.
