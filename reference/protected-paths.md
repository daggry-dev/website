# Protected paths

*Reference*

An agent never changes what instructs it, constrains it or judges it. This page lists the rules behind that: which paths are protected, what a step can write, what a frozen path is and how Daggry enforces all three. Read it if you write workflows or own a project and need the exact list. For the reasons, read [What an agent cannot change](/guide/concepts/protection).

Every refusal leaves a record. A change that Daggry puts back is sealed as an `observation`, and a person's grant is sealed as an `approval`, so the evidence trail shows each attempt to cross a boundary and each time a person opened one.

<PathMap />

The diagram takes six paths of one workspace and shows whether a step can write each, and why.

## Protected paths

The table lists the paths that are protected in every run. No workflow, no step and no `writes` widens the set.

| Protected | Why |
|---|---|
| `.daggry/**` | The project config, `.daggry/project.yaml`, the workflows under `.daggry/workflows/`, the specialists under `.daggry/specialists/`, and anything else under `.daggry/`. |
| `**/AGENTS.md`, `.agents/**`, `**/SKILL.md` | Instruction files and skills for agents. |
| Engine-specific instruction files and config directories | The same, for each supported engine. |
| `**/.mcp.json` | Tool-server configuration. |
| Frozen paths | What a step with `freeze` wrote earlier in the run. See [Frozen paths](#frozen-paths). |
| The files of a validator, a judge or a command you define | The files that the `run` of a validator, a custom judge or a command in the baseline's [Project config](/reference/project-config) names. See [What a project adds](#what-a-project-adds). |
| `**/.gitmodules`, `**/.gitattributes`, `**/.mailmap` | They change how git reads the repository. |

A change that adds a symbolic link or a git submodule, changes the type of a path or adds a case collision is a violation too. A case collision is judged on every directory component, so `Docs/x.md` is refused where `docs/` exists.

**A specialist cannot rewrite itself.** A project's specialist folders are read from the baseline, the version of the repository the run started from. A specialist that a catalog publishes is read from the catalog at the digest the tenant pinned. The folder reaches a pod as a read-only volume. The run lock pins the digest of each folder, and every record an agent step seals carries it, so the instructions a run worked under cannot change during the run.

**A run cannot rewrite its workflow.** A run reads the workflow from the baseline, or from a catalog at its pinned digest, and the run lock pins the digest of the file. See [Where a workflow comes from](/reference/workflow-rules#where-a-workflow-comes-from).

Everything under `.daggry/` changes only when a person accepts a change into the workspace, outside every run. A run's own change to `.daggry/` takes effect in the next run whose baseline holds it.

## What a project adds

A [Project config](/reference/project-config) adds to the protected set in two ways, and both start from a name in the project config. It never removes a path from it.

- **The files a validator, a judge or a command you define runs.** Every string in a command line of `validators`, `judges`, `commands` or `project.setup` that is the path of a file in the baseline is a protected path. You list nothing. With `run: [sh, scripts/test.sh]` the script `scripts/test.sh` is protected, and so is the file of any other string in the list that is a path in the baseline.
- **The paths the project lists.** Each entry of `protect.paths` is a glob or an area, written `area:<name>`. See [protect](/reference/project-config#protect).

The default covers the files a command line names, not the files those programs read. A script that reads a rules file does not protect the rules file. List such a file in `protect.paths`.

## What a step can write

A workflow does not say what a step can write. The limits are standing limits, set outside the workflow, and a step can write a path only when every one of them allows it. The table lists them.

| Limit | Where it is set | Rule |
|---|---|---|
| The step produces a change | `produces` of the step | Only a step that produces `change@1` can write the workspace. Any other step gets the workspace read-only. |
| The `writes` of its specialist or its command | `AGENT.md` of the specialist the step names in `lead`, or the command it names in `runs` | The step can write only paths inside these areas. |
| The tenant's areas for the workspace | `projects.<workspace>.areas` of the [Tenant config](/reference/tenant-config#projects) | A run on this workspace can write only paths inside these areas. Absent: the tenant does not narrow what a run can write. |
| The protected set | [Protected paths](#protected-paths) | No step can write a protected path, whatever its specialist or command can write. |
| Frozen paths | `freeze` of an earlier step | No later step can change a frozen file. See [Frozen paths](#frozen-paths). |

A write outside these limits is put back and recorded as a `protected-restored` observation, and the step does not fail for it. See [Enforcement](#enforcement).

An area is a named group of paths that the project config defines. `writes`, `freeze` and the tenant's `areas` take area names and never a glob. See [areas](/reference/project-config#areas).

The excerpts show the two places where `writes` is set in the example project, and the tenant's list for the workspace.

```markdown
---
# .daggry/specialists/developer/AGENT.md (excerpt)
writes: [app, tests]
---
```

```yaml
# .daggry/project.yaml (excerpt)
areas:
  app:        { paths: ["src/**"], role: source }
  tests:      { paths: ["tests/**"], role: tests }
  exports:    { paths: ["exports/**"], role: generated }
commands:
  export_data: { run: [sh, scripts/export.sh], writes: [exports], timeout: 600 }
```

```yaml
# the tenant config (excerpt)
projects:
  example/shop-web:
    areas: [app, tests, docs, exports, migrations]
```

The table applies the limits to three steps of the example workflows.

| Step | Produces | Can write |
|---|---|---|
| `dev` of `issue_to_pr`, led by `developer` | `change@1` | Paths under `src/` and `tests/`, except the test files that `test_writer` froze. |
| `code_review` of `issue_to_pr` | `review` | Nothing. The workspace is read-only. |
| `run_export` of `nightly_export`, which runs `export_data` | `change@1` | Paths under `exports/`. |

These rules apply to the limits.

- **A step is judged on its own change.** Daggry measures what the step changed against the last sealed version of the workspace. A step does not fail on files that earlier steps sealed. Protected paths are judged against the baseline.
- **A workflow can only narrow.** Its one setting about paths is `freeze`. No key of a workflow gives a step a path that its specialist or command cannot write. See [What a workflow cannot say](/reference/workflow-schema#what-a-workflow-cannot-say).
- **An unknown area name refuses the run.** A `writes`, a `freeze` or a tenant list that names an area the project config lacks is refused when the run starts.

## Frozen paths

A frozen path keeps the proof of a criterion fixed while an agent does the work that satisfies it. A step that produces `change@1` can carry `freeze`, a list of area names. See [Freeze](/reference/workflow-schema#freeze).

The table lists the rules.

| Rule | Detail |
|---|---|
| What is frozen | Each file the step wrote inside the areas of its `freeze`, with its file digest. A file the step did not write is not frozen. |
| When | When the step has passed and later steps can use its change. |
| For how long | For every later step of the run. Daggry compares each frozen path with the last sealed version by file digest at every later boundary. |
| A violation | A changed or missing frozen file, whatever the specialist or the command of the later step can write. The file is put back and recorded as a `protected-restored` observation, and the step does not fail for it. See [Enforcement](#enforcement). |
| A step that froze nothing | Has not passed. The try counts as an attempt. |

A step that writes the tests first pairs `freeze` with the judge `fails_on_baseline@1`. See [Baseline proof](/reference/conformance#baseline-proof) and [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first).

## Unfreeze grant

Only a person can open a frozen path, and only one path at a time. A specialist that believes a frozen file is wrong asks in the thread and names the path. A yes from a member of a group the run pinned opens it. From the command line, the same grant is:

```sh
daggry approve <run-id> --unfreeze <path>
```

`<run-id>` is the waiting run. `<path>` is the frozen path to open. These rules apply to the grant.

- It seals an `approval` that names the run, the path and the file's digest.
- The path is unfrozen for the next attempt only. That attempt's sealed change sets the new frozen digest.
- Any other frozen path stays refused.

## Enforcement

You can rely on the limits because an agent cannot skip what enforces them. A write that a step is not allowed to make is put back and recorded, and the step goes on with the rest of its change.

A violation is a write to a protected path, to a frozen path, or to a path outside what the step can write: the `writes` of its specialist or command and the tenant's areas for the workspace. These rules apply to every violation.

- **The path is put back.** It gets the content it had before the step wrote it. For a protected path that is the baseline.
- **Each put-back is recorded.** Daggry seals one `observation` with the event `protected-restored` for each path.
- **The step does not fail for it.** The rest of the step's change is sealed, and the step's `approvals` decide on it as usual.
- **The step fails only when the recheck still finds a violation.** The recheck is the control plane's own, after the put-back.
- **A put-back adds no try.** The try it happened in counts once against `attempts`, like any other.
- **A threshold can count put-backs.** `restored_max` counts every put-back of the run, of a protected or a frozen path alike. See [Thresholds](/reference/approvals#thresholds).

The boundary check runs twice for each step, in the pod and in the control plane, and the second run is the authority. The list gives the order.

1. The agent's step ends.
2. The runner lists what changed, from the difference between the last sealed version and the step's result, so every difference the agent made counts.
3. A boundary check names the violations.
4. The runner puts violating paths back and records each one as an observation.
5. The runner hands the change to the workspace store with a credential that works for one workspace only.
6. The control plane rechecks from the store's own view of the change. A violation that is still there fails the step. Nothing is put back silently.

An engine hook can give early feedback. It never replaces the boundary check.

## Pod boundary

A step runs in a pod, and these rules hold for every pod, whatever the step.

- The folder of the step's specialist sits in a volume that is read-only for the agent.
- The project's own agent configuration (instruction files, agent folders, skills, commands, hooks and project settings) is read from the working copy. The boundary check under [Enforcement](#enforcement) guards it: a changed path is put back and recorded, and the step fails only if the recheck in the control plane still finds a violation.
- The signing key and the workspace store's own key never enter the pod.
- Validators run on a clean copy of the latest sealed version of the workspace, as a different unprivileged user, after the agent has ended, with command lines read from the baseline.
- If Daggry cannot switch to that user, it measures nothing and the step fails.

## Next steps

The list names the pages to read next.

- For the `approval` fields of a grant, see [Artifact kinds](/reference/kinds#evidence-approval-1).
- For the `observation` that records a path put back, see [Artifact kinds](/reference/kinds#daggry-observation-1).
- For `freeze` on a step, see [Freeze](/reference/workflow-schema#freeze).
- For `writes` on a specialist and on a command, see [specialists](/reference/project-config#specialists) and [commands](/reference/project-config#commands).
