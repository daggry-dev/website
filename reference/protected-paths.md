# Protected paths

An agent never changes what instructs it, what constrains it or what validates it. Look up which paths are protected, what a step can write, what a frozen path is and how Daggry enforces all three. For the reasons, read [What an agent cannot change](/guide/concepts/protection).

Every refusal leaves a record. A change that Daggry puts back is sealed as an `observation`, and a person's grant is sealed as an `approval`, so the evidence trail shows each attempt to cross a boundary and each time a person opened one.

<PathMap />

## Protected paths

No workflow, no step and no `writes` widens the set, and no grant opens a protected path. Only a frozen path has a grant: see [Unfreeze grant](#unfreeze-grant).

| Protected | Why |
|---|---|
| `.daggry/**` | The project config, `.daggry/project.yaml`, the workflows under `.daggry/workflows/`, the specialists under `.daggry/specialists/`, and anything else under `.daggry/`. |
| `**/AGENTS.md`, `.agents/**`, `**/SKILL.md` | Instruction files and skills for agents. |
| Engine-specific instruction files and config directories | The same, for each supported engine. For `daggry/claude-code`: `**/CLAUDE.md`, `**/CLAUDE.local.md` and `.claude/**`. See [Modules](/reference/platform#modules). |
| `**/.mcp.json` | Tool-server configuration. |
| Rubric files | The area `rubrics`, when the project defines one. It is protected with no entry in `protect`. A rubric is read from the baseline. See [A model validator](/reference/validators#a-model-validator). |
| Frozen paths | Every path of the areas of a `freeze`, from the end of that step. See [Frozen paths](#frozen-paths). |
| The files of a command you define | The files that the `run` of a command in the baseline's [Project config](/reference/project-config) names. A validator runs a command, so its files are covered. See [What a project adds](#what-a-project-adds). |
| `**/.gitmodules`, `**/.gitattributes`, `**/.mailmap` | They change how git reads the repository. |

A change that adds a symbolic link or a git submodule, changes the type of a path or adds a case collision is a violation too. A case collision is detected on every directory component, so `Docs/x.md` is refused where `docs/` exists.

**A specialist cannot rewrite itself.** A specialist is read from the baseline, or from a catalog at its pinned digest. The folder is part of the workspace, and a change to it is a protected-path violation that Daggry puts back. The run lock pins the digest of each folder.

**A run cannot rewrite its workflow.** A run reads the workflow from the baseline, or from a catalog at its pinned digest, and the run lock pins the digest of the file. See [Where a workflow comes from](/reference/workflow-rules#where-a-workflow-comes-from).

A run's change to `.daggry/` is put back, like a change to any protected path. A change to `.daggry/` goes in through an ordinary pull request that a person writes and reviews, outside every run. The next run reads it from the default branch. To make that review binding, see [Before you rely on it](/guide/concepts/protection#before-you-rely-on-it).

A project config has wide permissions: it names its image, its services and its own catalogs, with no entry in the tenant config. No agent can widen them for itself, because `.daggry/**` is always protected. A person accepts a change to a file that does.

## What a project adds

A [Project config](/reference/project-config) adds to the protected set in two ways, and both start from a name in the project config. It never removes a path from it.

- **The files a command you define runs.** Every string in the `run` of a command in `commands`, setup commands included, that is the path of a file in the baseline is a protected path. You list nothing. With `run: [sh, scripts/test.sh]` the script `scripts/test.sh` is protected, and so is the file of any other string in the list that is a path in the baseline.
- **The areas the project lists.** `protect` lists areas, such as `protect: [project/style]`. An area holds the globs. See [protect](/reference/project-config#protect).

The default covers the files a command line names, not the files those programs read. A script that reads a rules file does not protect the rules file. Define an area for such a file and list it in `protect`.

## What a step can write

A workflow does not say what a step can write. These limits, set outside the workflow, apply, and a step can write a path only when every one of them allows it.

| Limit | Where it is set | Rule |
|---|---|---|
| The step produces a change | `produces` of the step | Only a step that produces `daggry/change` can write the workspace. The runner discards the writes of any other step when it ends. |
| The `writes` of its specialist or its command | `AGENT.md` of the specialist the step names in `lead`, or the command it names in `runs` | The step can write only paths inside these areas. |
| The protected set | [Protected paths](#protected-paths) | No step can write a protected path, whatever its specialist or command can write. |
| Frozen paths | `freeze` of an earlier step | No later step can change a frozen file. See [Frozen paths](#frozen-paths). |

A write outside these limits is put back and recorded as a `protected-restored` observation, and the step does not fail for it. See [Enforcement](#enforcement).

An area is a named group of paths that the project config defines. `writes`, `freeze` and `protect` take area references, such as `project/app`, and never a glob. See [areas](/reference/project-config#areas).

Know three rules about these limits.

- **A step answers for its own change.** Daggry measures what the step changed against the last sealed version of the workspace. A step does not fail on files that earlier steps sealed. Protected paths are compared with the baseline.
- **A workflow can only narrow.** Its one setting about paths is `freeze`. No key of a workflow gives a step a path that its specialist or command cannot write. See [What a workflow cannot say](/reference/workflow-schema#what-a-workflow-cannot-say).
- **An unknown area name refuses the run.** A `writes`, a `freeze` or a `protect` that names an area the project config lacks is refused when the run starts.

## Frozen paths

A frozen path keeps the proof of a criterion fixed while an agent does the work that satisfies it. A step that produces `daggry/change` can carry `freeze`, a list of area references. See [Freeze](/reference/workflow-schema#freeze).

| Rule | Detail |
|---|---|
| What is frozen | The whole area: every path that the areas of its `freeze` hold, from the end of the step. Each existing file is recorded with its file digest. This includes files the step did not write. |
| When | From the end of the step, when later steps can use its change. |
| For how long | For every later step of the run. Daggry compares each frozen path with the last sealed version by file digest at every later boundary. |
| A violation | A changed or missing frozen file, or a new file in a frozen area, whatever the specialist or the command of the later step can write. The path is put back or removed and recorded as a `protected-restored` observation, and the step does not fail for it. See [Enforcement](#enforcement). |
| A step whose areas hold no file | Has not passed. The try counts as an attempt. |

A step that writes the tests first pairs `freeze` with the validator `daggry/fails_on_baseline`. See [Baseline proof](/reference/validators#baseline-proof) and [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first).

## Unfreeze grant

Only a frozen path has a grant. A path under `.daggry/`, a path in `protect` and a file of a command have none: no person and no run can open them, and a change to them goes in through a pull request. A person can open a frozen path, one path at a time, while the run waits or is parked. A specialist that believes a frozen file is wrong asks in the thread and names the path. A yes from a member of the group that is asked, or of `default_group`, opens it. The grant can also name a new path inside a frozen area: it binds to an absent digest, so one new file can be added. From the command line, the same grant is:

```sh
daggry approve <run-id> --unfreeze <path>
```

`<run-id>` is the waiting run. `<path>` is the frozen path to open. These rules apply to the grant.

- It seals an `approval` that names the run, the path and the file's digest, or the absent digest for a new path.
- The path is unfrozen for the next attempt only. That attempt's sealed change sets the new frozen digest.
- Any other frozen path stays refused.
- The grant lifts the freeze and the `writes` limit for that one path, for the next attempt.

## Enforcement

You can rely on the limits because an agent cannot skip what enforces them. A write that a step is not allowed to make is put back and recorded, and the step goes on with the rest of its change.

A violation is a write to a protected path, to a frozen path, or to a path outside what the step can write: the `writes` of its specialist or command. These rules apply to every violation.

- **The path is put back.** It gets the content it had before the step wrote it. For a protected path that is the baseline.
- **Each put-back is recorded.** Daggry seals one `observation` with the event `protected-restored` for each path.
- **The step does not fail for it.** The rest of the step's change is sealed, and the step's `approvals` decide on it as usual.
- **The step fails only when the recheck still finds a violation.** The recheck is the control plane's own, after the put-back.
- **The scan measures the run's own delta.** The boundary scan compares against the `base` of the change, the default-branch head that the change was last merged with. A path that came in from the default branch is never a violation, frozen files included.
- **The agent is told.** Before its next try, the step's specialist gets the list of the paths that were put back, so it does not write them again.
- **The thread and the pull request say so.** Daggry names every restored path with its reason in the thread and in the pull request description when there is one, such as "The developer tried to change `.npmrc`, which no run can change. I put it back."
- **A limit can count put-backs.** A limit with `fact: restored` counts every put-back of the run, of a protected or a frozen path alike. See [A limit](/reference/validators#a-limit).

**A sensitive file that a feature may change.** A protected path is absolute, so a step that must change one, such as a migration, cannot. Do not protect such a file. Put its area under a limit with `else` instead, so a person is asked when a change touches it: `no_migrations: { uses: daggry/limit, fact: files, in: [project/migrations], max: 0, else: project/dba }`. See [A limit](/reference/validators#a-limit).

**A person's commit is checked the same way.** The boundary scan also runs on a run that starts from a pull request: before the first step, any difference from the baseline in a protected path is put back and sealed. A commit that a person pushes to the branch of a run ends the run: see [A commit that Daggry did not make](/reference/conversation#a-commit-that-daggry-did-not-make).

**No path is hidden from the model.** The protected set limits what a step can write. It does not limit what a model reads: every file of the workspace is readable by the agent of a step, and a rubric reads the trail. A secret in the repository is not safe from the model. Keep secrets out of the repository. A read area, a set of paths that no agent can read, is a plan on the [Roadmap](/roadmap#plans-for-later-waves).

The boundary scan runs twice for each step, in the pod and in the control plane, and the second run is the authority.

1. The agent's step ends.
2. The runner lists what changed, from the difference between the last sealed version and the step's result, so every difference the agent made counts.
3. A boundary scan names the violations.
4. The runner puts violating paths back and records each one as an observation.
5. The runner hands the sealed change to the control plane. The runner holds a read-only clone token, and the control plane pushes `daggry/<run-id>`.
6. The control plane rechecks from the store's own view of the change. A violation that is still there fails the step. Nothing is put back silently.

## Pod boundary

The steps of a run share one pod, and these rules hold for it, whatever the step.

- The folder of the step's specialist is read from the baseline. A change to it is put back like any change to a protected path.
- The project's own agent configuration (instruction files, agent folders, skills, commands, hooks and project settings) is read from the working copy. The boundary scan under [Enforcement](#enforcement) guards it: a changed path is put back and recorded, and the step fails only if the recheck in the control plane still finds a violation.
- The signing key and the workspace store's own key never enter the pod.
- Validators run on the tree of the latest sealed change, in the run's pod, after the agent step has ended, with command lines read from the baseline. See [The run pod](/reference/platform#the-run-pod), which states what the pod does not isolate.
- If the validators cannot run, Daggry measures nothing and the step ends with `error`: Daggry replaces the pod, which is not a `fail` of the step.
- A service runs as a sidecar container of the same pod, from an image that the project names, with its own entrypoint. It holds no key. The agent cannot change the `services` of the project config or the image, because `.daggry/**` is protected and a run reads it from the baseline.

## Next steps

- [Comments and approvals](/reference/conversation)
