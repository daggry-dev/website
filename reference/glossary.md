# Glossary

Look up a term here and follow the link to the page that defines it. The first table holds the terms the guide uses. The second holds terms that only a reference page uses.

## Words every page uses

| Term | Definition | Read more |
|---|---|---|
| Daggry | A factory kit: parts you set up as your own factory, where agents do the work and validators decide whether it passes. | [What is Daggry?](/guide/) |
| factory | What you run with Daggry: it takes in work, puts agents on it and hands back results that validators have decided on. | [What is Daggry?](/guide/) |
| well-lit factory | A factory with the light that it needs: you can see how each result was made, a validator decides it, Daggry seals it in a trail, and a person is asked only at the decisions you list. | [First principles](/principles) |
| loop | Work, validators that decide on it and another try, until the work passes or a bound stops it. A step is a loop. A trigger with its workflow is a loop that starts itself. | [First principles](/principles#how-work-ends) |
| module | What a `uses` key names: code that Daggry ships, such as `daggry/agent`. Daggry ships every module. The module sets the other keys of the entry. A part runs modules. | [Modules](/reference/platform#modules) |
| part | A process of the deployment: the conductor, the control plane, the runner or the store. No file names a part. | [The parts and where they run](/guide/concepts/parts) |
| control plane | The part that holds the keys, checks results and writes the evidence trail. | [The parts and where they run](/guide/concepts/parts) |
| runner | The part that runs the steps of one run in the run's pod. It never holds the signing key. | [The parts and where they run](/guide/concepts/parts) |
| engine | The coding-agent program a specialist runs on. The team config names it in `engines` and links it to an engine module. | [engines](/reference/team-config#engines) |
| team | The people who share one Daggry factory, with their own groups, settings and evidence trail. | [Team config](/reference/team-config) |
| project | A body of work with its own project config. | [Project config](/reference/project-config) |
| workspace | A project's versioned files, where a run works. For software, a git repository. | [Workspaces and work items](/reference/project-config#workspaces-and-work-items) |
| objective | What a run is asked to do: the text of an issue, a trigger's standing text or the text you give `daggry run`. Daggry seals it when the run is accepted, and every specialist reads it. | [daggry/work_item](/reference/kinds#daggry-work-item) |
| work item | The first record of a run, sealed when the run is accepted: its objective and where it came from. For software, usually an issue. | [daggry/work_item](/reference/kinds#daggry-work-item) |
| the five places | Where everything a run uses is defined: the workflow file, the project config, a catalog, what Daggry ships and the team config. A lower place can lower a limit and never raise it. | [The five places](/reference/names#the-five-places) |
| workflow | One YAML file that says how one piece of work is wired: the steps, what each step needs, what it makes and what must pass on the result. | [Workflow file](/reference/workflow-schema) |
| project config | The file `.daggry/project.yaml`. It says what is true of one repository and what `project/` means in it: its areas, commands, validators, kinds and protected paths. The crew folder and the workflow files are beside it. | [Project config](/reference/project-config) |
| catalog | A workspace, pinned at a commit id, that holds what several projects share, each entry under a name. | [Catalog](/reference/catalog) |
| team config | The document that holds what your team decides for its factory: who can approve, what starts a run, where a person must always approve, and every limit. | [Team config](/reference/team-config) |
| reference | How a file names a definition: `<origin>/<name>`, such as `daggry/plan` or `project/developer`. A `uses` key names a module and has no origin of its own: `daggry/command`. | [The origin rule](/reference/names#the-origin-rule) |
| origin | The first word of a reference. It says where the name is defined: `daggry`, `project`, or an alias of your team. | [The origin rule](/reference/names#the-origin-rule) |
| alias | A name your team config gives a catalog. It is the origin of the catalog's entries: `org/devgate`. | [The origin rule](/reference/names#the-origin-rule) |
| run | One execution of a workflow on one workspace for one objective. | [CLI](/reference/cli#daggry-run) |
| trigger | What starts a run without a command: a label or a type on an issue, a new pull request or a schedule. Written `uses: daggry/issue_labeled` and the like. | [triggers](/reference/team-config#triggers) |
| step | One entry of a workflow's `steps`. It is an agent step, a command step or an effect step. | [Steps](/reference/workflow-schema#steps) |
| agent step | A step where a specialist does the work. It has `uses: daggry/agent` and names the specialist in `lead`. | [An agent step](/reference/workflow-schema#an-agent-step) |
| command step | A step where a command you define runs, with no agent. It has `uses: daggry/command` and names the command in `runs`. | [A command step](/reference/workflow-schema#a-command-step) |
| effect step | A step that delivers a result outside the workspace, such as a pull request. Its `uses` names an effect. | [An effect step](/reference/workflow-schema#an-effect-step) |
| crew | What a project defines to do the work of its agent steps, one specialist for each role. A catalog can hold a crew, so projects can share it. | [Start with a crew](/guide/how-to/start-with-a-crew) |
| specialist | A member of your crew, defined once as a folder with an `AGENT.md` and optional skills: who it is, how it works, which engine it runs on and what it can write. An agent step names one as its lead. The objective says what to do. | [crew](/reference/project-config#crew) |
| kind | What a workflow names in `inputs`, `outputs`, `consumes` and `produces`, as a reference such as `daggry/plan` or `project/review`. In the trail, the `kind` of a record names the schema of its body. | [Artifact kinds](/reference/kinds) |
| spec | What the work must achieve, as acceptance criteria. A step produces it, or a person hands it in. | [daggry/spec](/reference/kinds#daggry-spec) |
| plan | How the work is built and proved: the criteria. | [daggry/plan](/reference/kinds#daggry-plan) |
| criterion | One entry of a plan, with an id. The shipped validator `daggry/coverage` passes when a passing finding covers every criterion. | [daggry/plan](/reference/kinds#daggry-plan) |
| change | A version of the workspace and the paths that changed, and the sealed record of it. | [daggry/change](/reference/kinds#daggry-change) |
| `approvals` | The list on a step of every validator that must pass on what the step produced: code first, people last. | [Approvals](/reference/approvals) |
| validator | An entry that decides whether the work passes. The only difference is who does it: code, a model under a rubric that a person approved, or a person. | [One concept](/reference/validators#one-concept) |
| command validator | A validator that runs a command you define. It measures the work, and Daggry seals what the command reports as a measurement. | [A command validator](/reference/validators#a-command-validator) |
| model validator | A validator where a model answers one criterion under a rubric that a person approved. Written `uses: daggry/rubric`. | [A model validator](/reference/validators#a-model-validator) |
| person validator | A validator where a group of people says yes. Written `uses: daggry/human`. Any one member of the group can say yes. | [A person validator](/reference/validators#a-person-validator) |
| limit | A validator that holds when a number is within `min` and `max`: the size of a change, where it is, or a number a command validator measured. Written `uses: daggry/limit`. Not the team's `limits`. | [A limit](/reference/validators#a-limit) |
| named list | A name for a list of validators, such as `org/devgate`. It seals nothing of its own. | [Named lists](/reference/validators#named-lists) |
| group | A list of GitHub logins with a name, in the team config, written `github:anna`. Any one member can say yes. | [groups](/reference/team-config#groups) |
| approval | The sealed record of a person's yes, bound to the digest of one version. A later version supersedes it. | [daggry/approval](/reference/kinds#daggry-approval) |
| thread | The one conversation of a run: on the issue and then the pull request, or on the command line. | [One thread for each run](/reference/conversation#one-thread-for-each-run) |
| input | Something said in the thread of a run, sealed when it arrives with the tier of who said it: a person's comment, an agent's post or a report from Daggry. | [Comments and approvals](/reference/conversation) |
| rework | What a non-pass causes: the work goes back to the step that produced the version, and its agent seals a new version. | [Rework](/reference/workflow-rules#rework) |
| attempt | One try of an agent step. `attempts` on the step sets how many it gets, including the first. | [Attempts](/reference/workflow-schema#attempts) |
| effect | What delivers a result outside the workspace, such as `daggry/open_pull_request`. It runs in the control plane, never in a runner. | [Effects](/reference/platform#effects) |
| measurement | What one validator reported on one version, sealed. | [daggry/measurement](/reference/kinds#daggry-measurement) |
| verdict | What a validator decided, sealed against the digest of the version it decides on. | [daggry/verdict](/reference/kinds#daggry-verdict) |
| proof | Tests that one step writes and freezes before another step does the work. They fail before the work and pass after it. | [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first) |
| protected path | A path no step can change, whatever its specialist or its command can write. | [Protected paths](/reference/protected-paths) |
| frozen path | A path in the areas of a step's `freeze`, such as a test. From the end of that step, no later step can change it, and a new file in the area is put back. | [Frozen paths](/reference/protected-paths#frozen-paths) |
| claim | What an agent says it did, before code has checked it. A claim is never evidence. | [Why you can trust a run](/guide/concepts/trust) |
| seal | To check a result with code, then sign it so that a later change shows. | [Why you can trust a run](/guide/concepts/trust) |
| record | One sealed result. | [Evidence envelope](/reference/envelope) |
| evidence | Sealed records, as opposed to claims. | [Why you can trust a run](/guide/concepts/trust) |
| evidence trail | Every record of a team, signed and linked in order. A run's part of it is what the run leaves behind. | [The evidence trail](/reference/evidence-trail) |
| digest | The SHA-256 hash that names a record by its content. | [Evidence envelope](/reference/envelope) |
| signing key | The key that signs records. It stays in the control plane. A rotation makes a new one: the old key signs the record that names it. | [`daggry key rotate`](/reference/cli#daggry-key-rotate) |

## Reference terms

Look up a term that only the reference pages use. The terms are in alphabetical order.

| Term | Definition | Read more |
|---|---|---|
| area | A named group of paths in a workspace. `writes`, `freeze` and a limit name areas, never paths. | [areas](/reference/project-config#areas) |
| artifact | A record: a sealed value with a kind. | [Evidence envelope](/reference/envelope) |
| `assessed` | The class of a fact that a model validator answered. A pass rests on it only when the rubric is one that a person reviewed. | [Fact classes](/reference/evidence-trail#fact-classes) |
| baseline | The head of the default branch when the run's pod first starts, for every trigger. The run lock seals its commit id, and the workflow and the project config are read from it. | [Where a workflow comes from](/reference/workflow-rules#where-a-workflow-comes-from) |
| baseline proof | The proof that the frozen tests of a change fail on the baseline, which shows they say something about the work. The shipped validator `daggry/fails_on_baseline` decides it. | [Baseline proof](/reference/validators#baseline-proof) |
| body | What a step hands in for a kind that is not a change. Daggry seals it in the trail. It is not a file in the workspace. | [Kinds of your own](/reference/kinds#kinds-of-your-own) |
| boundary scan | The comparison of a step's change against the protected paths, the frozen paths and what the step can write. | [Enforcement](/reference/protected-paths#enforcement) |
| canonical validator | The command validator a project names in `canonical`. The shipped validators `daggry/coverage`, `daggry/no_regression` and `daggry/fails_on_baseline` read its measurements. | [canonical](/reference/project-config#canonical) |
| channel | Where the thread of a run lives: `github-issue` or `cli`. A workflow never names one. | [One thread for each run](/reference/conversation#one-thread-for-each-run) |
| closed kind | A kind that an effect that cannot be repeated has delivered from, as the change is after a merge. Nothing can amend it in the run. | [Rework](/reference/workflow-rules#rework) |
| command | A named program and its arguments, with its limits, in the project config or a catalog. A command step names one in `runs`. | [commands](/reference/project-config#commands) |
| conductor | The part that decides which step runs next. The launcher creates the pod of the run. It holds no key and seals nothing. | [The parts and where they run](/guide/concepts/parts) |
| `consumes`, `produces` | The kinds that must exist before a step starts, and the kinds the step must seal. They set the order of the steps and the lineage of the records. | [Consumes and produces](/reference/workflow-schema#consumes-and-produces) |
| creator, amender, reader | Of one kind: the step that produces it without consuming it, a step that consumes and produces it, and a step that only consumes it. | [Order](/reference/workflow-rules#order) |
| `else` | The key of a limit that names a person validator. When the limit does not hold, that person is asked. | [A limit](/reference/validators#a-limit) |
| envelope | The one JSON shape every record has. | [Evidence envelope](/reference/envelope) |
| fact | A number or a value that code computed. A limit reads a fact of a change or a number of a measurement. A verdict also carries facts for a reader, such as `all_covered`, and nothing reads those. | [Facts a validator emits](/reference/validators#facts-a-validator-emits) |
| fact class | Whether a field is `claimed` (an agent, a person or an engine module reported it), `derived` (code computed it) or `assessed` (a model validator answered). A pass never rests on a claimed field. | [Fact classes](/reference/evidence-trail#fact-classes) |
| fact kind | A kind that an effect delivers, such as `daggry/pull_request`. Only Daggry writes it. | [Fact kinds](/reference/kinds#fact-kinds) |
| `fail_fast` | The key of a step that stops its `approvals` at the first entry that does not pass. | [Approvals](/reference/approvals) |
| `fallback` | The key of an engine that lists other engines to try, in order, when it does not answer. | [engines](/reference/team-config#engines) |
| finding | One thing a validator reports: an id, an outcome and a message. | [Result document](/reference/project-config#result-document) |
| forced approval | A point where the team always requires a person, whatever the workflow lists: every plan, every merge, every effect step, or more than one. | [Forced approvals](/reference/approvals#forced-approvals) |
| forge | Where work comes from and where results go. For software, a git host. The installation provides it. | [What the installation provides](/reference/platform#what-the-installation-provides) |
| `freeze` | The key of a step that lists areas. The whole of each area is frozen for every later step, from the end of the step. | [Freeze](/reference/workflow-schema#freeze) |
| image reference | The value of `image`, as `<origin>/<name>`: the origin is a registry host or the alias of a private registry. A tag or a digest can follow. Daggry pins the digest in the run lock. | [Image references](/reference/names#image-references) |
| job | The steps of one run, which one runner runs in one pod. A run has one job. | [States and reasons](/reference/api#states-and-reasons) |
| kind of your own | A kind that a project or a catalog defines as data, such as `project/review`. A step hands it in as a body. | [Kinds of your own](/reference/kinds#kinds-of-your-own) |
| launcher | The program that turns each run into a pod, watches it and deletes it when the run ends. By default it runs in the control-plane process. | [Run the launcher in its own pod](/reference/helm-chart#run-the-launcher-in-its-own-pod) |
| lineage | The records a record builds on, named in its `parents`. It lets you walk from a version back to what caused it. | [What points at what](/reference/evidence-trail#what-points-at-what) |
| link | The hash that ties a record to the one sealed before it, in `prev`. The signature covers it. | [Chain link](/reference/envelope#chain-link) |
| `max_failed` | The key of a trigger that caps the runs in one repository that can end `failed` one after the other. | [Triggers](/reference/team-config#triggers) |
| `max_prs` | The key of a trigger that caps the runs in one repository that are not final or whose pull request is still open. | [Triggers](/reference/team-config#triggers) |
| `member` | The tier of an input from a person who belongs to a group the run pinned. | [Who can write an input](/reference/evidence-trail#who-can-write-an-input) |
| meta | Values that code stamps on a record when it seals it, such as the run, the step and the specialist. | [Stamped keys](/reference/envelope#stamped-keys) |
| metric | A named number a validator measured. | [Result document](/reference/project-config#result-document) |
| observation | A sealed record of something that happened: an effect delivered, a path was put back, a step will run again, a step used its attempts or failed, a wait expired, an engine did not answer, a try spent something, a run was parked, stopped, timed out or refused, a merge was blocked, someone else pushed to the branch, an update from the base conflicted, a revert merged, a team config was applied, a signing key was rotated, a start was skipped or a start was refused. | [daggry/observation](/reference/kinds#daggry-observation) |
| outcome | `pass`, `fail` or `error`. A finding can also be `skip`. | [Result document](/reference/project-config#result-document) |
| parked | A run state: the work waits for an engine that does not answer. It is not waiting for a person. A parked run holds neither the repository nor a slot, and the `wait` timer pauses. | [Parked](/reference/api#parked) |
| place of record | The first channel in `channels`. The other channels mirror it. | [One thread for each run](/reference/conversation#one-thread-for-each-run) |
| pod start | The start of the pod of a run: the first start, or a new pod that replaces one that was lost or ended with an `error`. `jobs.maxAttempts` counts them for the run. It is never an attempt of a step. | [Pod starts](/reference/workflow-rules#pod-starts) |
| preview | A validator run on the agent's working copy for fast feedback. It is never evidence. | [Who runs a validator](/reference/project-config#who-runs-a-validator) |
| queued | A run state: no step is running, and the run waits for its repository, a trigger slot or a free place for its pod. | [States and reasons](/reference/api#states-and-reasons) |
| read token | A token that can only read runs, records and usage, for people who watch. | [HTTP API](/reference/api#conventions) |
| `reader` | The key of the team config that names the engine that reads what people write in the thread. | [`reader`](/reference/team-config#reader) |
| registry | A place that images are pulled from. A private one has an alias, a host and a credential in `registries` of the team config. | [`registries`](/reference/team-config#registries) |
| report format | How Daggry reads what a command validator reported: one of `exit-code`, `document`, `junit`, `tap`, `sarif` and `cobertura`. | [Report formats](/reference/project-config#report-formats) |
| repository setting | One of five keys that hold for every repository in `defaults` and for one repository in an entry of `projects`: `triggers`, `start`, `require_approval`, `channels` and `trust_project`. | [`defaults`](/reference/team-config#defaults) |
| `reruns` | The key of a command validator that runs the command again after a fail, up to that many times. A pass in any run counts. | [A command validator](/reference/validators#a-command-validator) |
| resolved view | What `daggry inspect` prints for a workflow file: the derived order, every named list with its members and every reference with its digest. | [The resolved view](/reference/workflow-rules#the-resolved-view) |
| result document | What a validator writes with `report: document`: an outcome, findings and metrics. | [Result document](/reference/project-config#result-document) |
| revert run | A run that undoes a merged change. Its step `daggry/revert` makes the revert with no agent, and the work item names the reverted run in `reverts`. | [Undo a merged change](/guide/how-to/undo-a-merged-change) |
| revision | The name of one version of a workspace. For software, a commit. | [Workspaces and work items](/reference/project-config#workspaces-and-work-items) |
| run input | A kind in a workflow's `inputs` other than `daggry/work_item`, such as a spec. A person hands it in through the thread, and the run waits for it. | [File shape](/reference/workflow-schema#file-shape) |
| run lock | The record that Daggry seals when the run's pod first starts, after the work item: what the run pinned, including the workflow, the order of its steps, every reference it resolved with its digest, the groups with their members, who started the run, and the digest of the resolved team view (`view_digest`). | [daggry/run_lock](/reference/kinds#daggry-run-lock) |
| `run-refused` | The observation that ends a run `failed` when a start check fails at its first pod start, such as an image that cannot be resolved. | [Start checks](/reference/workflow-rules#start-checks) |
| secret | An environment variable of the control plane, set when Daggry is installed. A config names it and never holds its value. A command gets the variables its `env` names. Name one on `setup` only. | [Secrets](/reference/project-config#secrets) |
| service | An external dependency of the commands, such as a database, declared in `services` of the project config. Daggry starts it as a sidecar of the run's pod when the first command runs, and keeps it for the run. | [`services`](/reference/project-config#services) |
| shipped validator | One of the validators that ship with Daggry and that a step lists by name: `daggry/coverage`, `daggry/no_regression` and `daggry/fails_on_baseline`. | [Shipped validators](/reference/validators#shipped-validators) |
| stale step | A step that already ran on a version that rework has replaced. It runs again, and that is not one of its attempts. | [Stale steps](/reference/workflow-rules#stale-steps) |
| store | The part that keeps the evidence trail. | [The parts and where they run](/guide/concepts/parts) |
| stuck | Said of a step that has used its attempts and whose `approvals` name a person. The run waits, with `waiting_for: stuck`, for a grant of one more allowance. | [Bounds](/reference/workflow-rules#bounds) |
| `subjects` | The key of a command, model or person validator that lists the kinds it decides on. | [What a validator decides on](/reference/validators#what-a-validator-decides-on) |
| superseded | Said of an approval or a verdict whose version is no longer the latest of its kind. The record stays, and it says nothing about the new version. | [Superseded approvals](/reference/evidence-trail#superseded-approvals) |
| tier | Who wrote an input: `member`, `writer`, `specialist` or `code`. | [Who can write an input](/reference/evidence-trail#who-can-write-an-input) |
| unfreeze grant | A person's grant that opens one frozen path for the next attempt. Daggry seals it as an approval. | [Unfreeze grant](/reference/protected-paths#unfreeze-grant) |
| `update` | The key of the merge step: `when-behind` (the default) updates the branch with the default branch before the merge, and `never` merges the approved head as it is. | [Effects](/reference/platform#effects) |
| usage | The sealed record of what one try of a step, or one call of a model validator, spent, in the unit `limits.unit` names. | [Cost](/reference/workflow-rules#cost) |
| `uses` | The key that names a module: of a step, a validator, a trigger or an engine, such as `daggry/agent` or `daggry/limit`. The module sets the other keys. | [Modules](/reference/platform#modules) |
| `validating` | The state of a step while its validators run. | [States](/reference/platform#states) |
| what Daggry ships | What ships with Daggry and changes only with a release. | [What Daggry ships](/reference/platform) |

## Next steps

Next, return to the [Reference](/reference/).
