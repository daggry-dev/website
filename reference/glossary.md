# Glossary

*Reference*

This page gives each term one definition and a link to the page that defines it. Read the first table if you are new: its terms cover the whole guide. Use the second table when a reference page uses a term you do not know.

## Words every page uses

The table lists the terms in the order you meet them: Daggry and its parts, the files, a workflow and its steps, what must pass, and the evidence trail.

| Term | Definition | Read more |
|---|---|---|
| Daggry | A factory kit: modules you set up as your own factory, where agents do the work and code decides whether it passes. | [What is Daggry?](/guide/) |
| factory | What you run with Daggry: it takes in work, puts agents on it and hands back results that code has decided on. | [What is Daggry?](/guide/) |
| module | One of Daggry's seven building blocks, each with one job: conductor, control plane, runner, engine, forge, store and validators. | [The modules and where they run](/guide/concepts/modules) |
| control plane | The module that holds the keys, checks results and writes the evidence trail. | [The modules and where they run](/guide/concepts/modules) |
| runner | The throwaway environment that runs the steps of one job. It never holds the signing key. | [The modules and where they run](/guide/concepts/modules) |
| engine | The coding-agent program a specialist runs on. | [agents](/reference/tenant-config#agents) |
| tenant | An organisation with its own factory: its own people, settings and evidence trail. | [Tenant config](/reference/tenant-config) |
| project | A body of work with its own project config. | [Project config](/reference/project-config) |
| workspace | A project's versioned files, where a run works. For software, a git repository. | [Workspaces and work items](/reference/project-config#workspaces-and-work-items) |
| objective | What a run is asked to do: the text of an issue, a trigger's standing text or the text you give `daggry run`. Daggry seals it when the run starts, and every specialist reads it. | [daggry/work-item@1](/reference/kinds#daggry-work-item-1) |
| work item | The sealed record of a run's objective and where it came from. For software, usually an issue. | [daggry/work-item@1](/reference/kinds#daggry-work-item-1) |
| the five places | Where everything a run uses is defined: the workflow file, the project config, a catalog, what Daggry ships and the tenant config. A lower place can only narrow. | [The five places](/reference/names#the-five-places) |
| workflow | One YAML file that says how one piece of work is wired: the steps, what each step needs, what it makes and what must pass on the result. | [Workflow file](/reference/workflow-schema) |
| project config | The file `.daggry/project.yaml`. It says what is true of one repository and what its bare names mean: its areas, commands, validators, judges, checks, kinds, thresholds, approvers and protected paths. The specialist folders and the workflow files are beside it. | [Project config](/reference/project-config) |
| catalog | A workspace, pinned at a digest, that publishes what several projects share, each entry under a name with a version. | [Catalog](/reference/catalog) |
| tenant config | The document that holds what your organisation decides for its factory: who the people are, what starts a run, what each repository can use, where a person must always approve, and every limit. | [Tenant config](/reference/tenant-config) |
| published name | A name with a version, `name@N`, such as `devgate@3`. Daggry ships it, a catalog your tenant allows publishes it, or it is an effect your tenant registered. | [The shape rule](/reference/names#the-shape-rule) |
| bare name | A name with no `@`, such as `developer`. It is defined in this project. | [The shape rule](/reference/names#the-shape-rule) |
| run | One execution of a workflow on one workspace for one objective. | [CLI](/reference/cli#daggry-run) |
| trigger | What starts a run without a command: a label or a type on an issue, a new pull request or a schedule. | [Triggers](/reference/tenant-config#triggers) |
| step | One entry of a workflow's `steps`. It is an agent step, a command step or an effect step. | [Steps](/reference/workflow-schema#steps) |
| agent step | A step where a specialist does the work. It has `uses: "agent@1"` and names the specialist in `lead`. | [An agent step](/reference/workflow-schema#an-agent-step) |
| command step | A step where a command you define runs, with no agent. It has `uses: "command@1"` and names the command in `runs`. | [A command step](/reference/workflow-schema#a-command-step) |
| effect step | A step that delivers a result outside the workspace, such as a pull request. Its `uses` names an effect. | [An effect step](/reference/workflow-schema#an-effect-step) |
| specialist | A member of your team, defined once as a folder with an `AGENT.md` and optional skills: who it is, how it works, which engine it runs on and what it can write. An agent step names one as its lead. The objective says what to do. | [specialists](/reference/project-config#specialists) |
| kind | What a workflow names in `inputs`, `outputs`, `consumes` and `produces`, such as `plan@1`. In the trail, the name and version of a record's schema, such as `evidence/plan@1`. | [Artifact kinds](/reference/kinds) |
| spec | What the work must achieve, as acceptance criteria. A step produces it, or a person hands it in. | [evidence/spec@1](/reference/kinds#evidence-spec-1) |
| plan | How the work is built and proved: the criteria. | [evidence/plan@1](/reference/kinds#evidence-plan-1) |
| criterion | One entry of a plan, with an id. The judge `coverage@1` passes when a passing finding covers every criterion. | [evidence/plan@1](/reference/kinds#evidence-plan-1) |
| change | A version of the workspace and the paths that changed, and the sealed record of it. | [daggry/change@1](/reference/kinds#daggry-change-1) |
| `approvals` | The list on a step of everything that must pass on what the step produced: code first, people last. Code seals a verdict, and only a person seals an approval. | [Approvals](/reference/approvals) |
| validator | A command you define. It measures the work, and Daggry seals what it reports. | [Validators](/reference/validators) |
| main validator | The guide's name for the canonical validator of a project. | [verification](/reference/project-config#verification) |
| judge | Code that decides from the evidence trail: `pass`, `fail` or `error`. Daggry seals its verdict. | [Judges](/reference/judges) |
| check | A name for a list of validators and judges, such as `devgate@3`. It seals nothing of its own. | [Checks](/reference/approvals#checks) |
| threshold | A named limit on the facts of a change, such as its size or where it is. Code decides it, with no expression to write. | [Thresholds](/reference/approvals#thresholds) |
| approver | A name a workflow can list in `approvals`, bound to a group of people. It is not a person. | [Approvers](/reference/approvals#approvers) |
| person | An entry of the tenant's `people`, with an identity on each channel. | [People and groups](/reference/tenant-config#people-and-groups) |
| group | A named list of people in the tenant config. Any one member can say yes. | [People and groups](/reference/tenant-config#people-and-groups) |
| approval | The sealed record of a person's yes, bound to the digest of one version. A later version supersedes it. | [evidence/approval@1](/reference/kinds#evidence-approval-1) |
| thread | The one conversation of a run: on the issue and then the pull request, or on the command line. | [One thread for each run](/reference/conversation#one-thread-for-each-run) |
| input | Something said in the thread of a run, sealed when it arrives with the tier of who said it: a person's comment, an agent's post or a report from Daggry. | [Comments and approvals](/reference/conversation) |
| rework | What a non-pass causes: the work goes back to the step that produced the judged version, and its agent seals a new version. | [Rework](/reference/workflow-rules#rework) |
| attempt | One try of an agent step. `attempts` on the step sets how many it gets, the first included. | [Attempts](/reference/workflow-schema#attempts) |
| effect | What delivers a result outside the workspace, such as `open_pull_request@1`. It runs in the control plane, never in a runner. | [Effects](/reference/platform#effects) |
| measurement | What one validator reported on one version, sealed. | [evidence/measurement@1](/reference/kinds#evidence-measurement-1) |
| verdict | What a judge decided, sealed against the digest of the version it judges. | [evidence/verdict@1](/reference/kinds#evidence-verdict-1) |
| proof | Tests that one step writes and freezes before another step does the work. They fail before the work and pass after it. | [Prove the work first](/guide/how-to/rework-and-attempts#prove-the-work-first) |
| protected path | A path no step can change, whatever its specialist or its command can write. | [Protected paths](/reference/protected-paths) |
| frozen path | A file a step wrote inside the areas of its `freeze`, such as a test. No later step can change it once the step has passed. | [Frozen paths](/reference/protected-paths#frozen-paths) |
| claim | What an agent says it did, before code has checked it. A claim is never evidence. | [Why you can trust a run](/guide/concepts/trust) |
| seal | To check a result with code, then sign it so that a later change shows. | [Why you can trust a run](/guide/concepts/trust) |
| record | One sealed result. | [Evidence envelope](/reference/envelope) |
| evidence | Sealed records, as opposed to claims. | [Why you can trust a run](/guide/concepts/trust) |
| evidence trail | Every record of a tenant, signed and linked in order. A run's part of it is what the run leaves behind. | [The evidence trail](/reference/evidence-trail) |
| digest | The SHA-256 hash that names a record by its content. | [Evidence envelope](/reference/envelope) |
| signing key | The key that signs records. It stays in the control plane. | [The modules and where they run](/guide/concepts/modules) |

## Reference terms

The table lists, in alphabetical order, the terms that only the reference pages use.

| Term | Definition | Read more |
|---|---|---|
| area | A named group of paths in a workspace. `writes`, `freeze` and a threshold name areas, never paths. | [areas](/reference/project-config#areas) |
| artifact | The reference pages' word for a record: a sealed value with a kind. | [Evidence envelope](/reference/envelope) |
| attempt (of a step) | One try of an agent step, counted against the step's `attempts`. | [Bounds](/reference/workflow-rules#bounds) |
| baseline | The version of the workspace a run starts from. The workflow and the project config are read from it. | [Where it lives](/reference/project-config#where-it-lives) |
| baseline proof | The proof that the frozen tests of a change fail on the baseline, which shows they say something about the work. The judge `fails_on_baseline@1` decides it. | [Baseline proof](/reference/conformance#baseline-proof) |
| body | What a step hands in for a kind that is not a change. Daggry seals it in the trail. It is not a file in the workspace. | [Extension kinds](/reference/kinds#extension-kinds) |
| boundary check | The check of a step's change against the protected paths, the frozen paths and what the step can write. | [Enforcement](/reference/protected-paths#enforcement) |
| canonical validator | The validator a project names in `verification.canonical`. | [verification](/reference/project-config#verification) |
| change threshold | An entry of `thresholds`: a limit on the facts of a change. The full name of a threshold, used where it could be taken for a validator threshold. | [Thresholds](/reference/approvals#thresholds) |
| channel | Where the thread of a run lives: `github-issue` or `cli`. A workflow never names one. | [One thread for each run](/reference/conversation#one-thread-for-each-run) |
| clean copy | A fresh copy of the workspace at one sealed version, where no agent can write. Validators run on one. | [A validator is a command](/reference/validators#a-validator-is-a-command) |
| closed kind | A kind that an effect that cannot be repeated has delivered from, as the change is after a merge. Nothing can amend it in the run. | [Rework](/reference/workflow-rules#rework) |
| command | A named program and its arguments, with its limits, in the project config or a catalog. A command step names one in `runs`. | [commands](/reference/project-config#commands) |
| conductor | The module that decides which step runs next and starts runners. It holds no key and seals nothing. | [The modules and where they run](/guide/concepts/modules) |
| `consumes`, `produces` | The kinds that must exist before a step starts, and the kinds the step must seal. They set the order of the steps and the lineage of the records. | [Consumes and produces](/reference/workflow-schema#consumes-and-produces) |
| creator, amender, reader | Of one kind: the step that produces it without consuming it, a step that consumes and produces it, and a step that only consumes it. | [Order](/reference/workflow-rules#order) |
| custom judge | A judge you define as a command. It gets the evidence trail on standard input and writes an outcome, findings and facts. | [Custom judge](/reference/judges#custom-judge) |
| decider | One entry of `approvals` once each check is replaced by its members: a validator, a judge, a threshold or an approver. | [The five sorts](/reference/approvals#the-five-sorts) |
| default approver | `human@3`, the approver that ships with Daggry. It asks the tenant's default group. | [The default approver](/reference/platform#the-default-approver) |
| default judge | The judge that seals one verdict over the validators listed next to each other in `approvals`. It is not listed. | [Default judge](/reference/judges#default-judge) |
| envelope | The one JSON shape every record has. | [Evidence envelope](/reference/envelope) |
| extension key | A key of your own, written `<namespace>/<key>`. Daggry ignores it and keeps it. | [Extension keys](/reference/open-formats#extension-keys) |
| extension kind | A kind that a project or a catalog defines as data, such as `review`. A step hands it in as a body. | [Extension kinds](/reference/kinds#extension-kinds) |
| fact | A named value in a verdict, such as `all_covered`. A step passes on the outcome alone, and no key of a workflow reads a fact. | [Facts a judge emits](/reference/judges#facts-a-judge-emits) |
| fact class | Whether a field is `claimed` (an agent or a person wrote it), `derived` (code computed it) or `judged` (a rubric judge answered). A pass never rests on a claimed field. | [Fact classes](/reference/evidence-trail#fact-classes) |
| fact kind | A kind that an effect delivers, such as `pull_request@1`. Only Daggry writes it. | [Fact kinds](/reference/kinds#fact-kinds) |
| finding | One thing a validator or a judge reports: an id, an outcome and a message. | [Result document](/reference/project-config#result-document) |
| forced approval | A point where the tenant always requires a person, whatever the workflow lists: every plan, every effect step or both. | [Forced approvals](/reference/approvals#forced-approvals) |
| forge | Where work comes from and where results go. For software, a git host. | [The modules and where they run](/guide/concepts/modules) |
| `freeze` | The key of a step that lists areas. The files the step wrote inside them are frozen for every later step. | [Freeze](/reference/workflow-schema#freeze) |
| job | A group of steps that share one runner. A run is one job by default. | [States and reasons](/reference/api#states-and-reasons) |
| `judges` | Two things. The section `judges` of the project config holds the judges you define. The key `judges` of a validator, a judge or an approver says which kinds it decides on. | [What a decider judges](/reference/approvals#what-a-decider-judges) |
| launcher | The program that turns each try of a job into a pod, watches it and deletes it when it ends. By default it runs in the control-plane process. | [Run the launcher in its own pod](/reference/helm-chart#run-the-launcher-in-its-own-pod) |
| lineage | The records a record builds on, named in its `parents`. It lets you walk from a version back to what caused it. | [What points at what](/reference/evidence-trail#what-points-at-what) |
| link | The hash that ties a record to the one sealed before it, in `prev`. The signature covers it. | [Chain link](/reference/envelope#chain-link) |
| meta | Values that code stamps on a record when it seals it, such as the run, the step and the specialist. | [Stamped keys](/reference/envelope#stamped-keys) |
| metric | A named number a validator measured. | [Result document](/reference/project-config#result-document) |
| observation | A sealed record of something that happened: an effect delivered, a threshold decided, a path was put back, a step will run again, a step used its attempts or failed, or a wait expired. | [daggry/observation@1](/reference/kinds#daggry-observation-1) |
| outcome | `pass`, `fail` or `error`. A finding can also be `skip`. | [Result document](/reference/project-config#result-document) |
| output format | How Daggry reads a validator's output: `exit-code`, `document` or a tool format such as `junit`. | [Output formats](/reference/project-config#output-formats) |
| performer | What does the work of a step: `agent@1` or `command@1`. | [Performers](/reference/platform#performers) |
| place of record | The first channel in a project's `conversation.via`. The other channels mirror it. | [One thread for each run](/reference/conversation#one-thread-for-each-run) |
| platform | What ships with Daggry and changes only with a release. The guide says "what Daggry ships". | [What Daggry ships](/reference/platform) |
| preview | A validator run on the agent's working copy for fast feedback. It is never evidence. | [Who runs a validator](/reference/project-config#who-runs-a-validator) |
| resolved view | What `daggry check` prints for a workflow file: the derived order, every check with its members and every name with its digest. | [The resolved view](/reference/workflow-rules#the-resolved-view) |
| result document | What a validator writes with `output: document`: an outcome, findings and metrics. | [Result document](/reference/project-config#result-document) |
| retry (of a job) | A new runner taking over a job after a crash. It is never an attempt of a step. | [States and reasons](/reference/api#states-and-reasons) |
| revision | The name of one version of a workspace. For software, a commit. | [Workspaces and work items](/reference/project-config#workspaces-and-work-items) |
| rubric judge | A judge where a model answers one criterion under a rubric that a person approves. Its answer is a `judged` fact. | [Rubric judge](/reference/judges#rubric-judge) |
| run input | A kind in a workflow's `inputs` other than `work_item@1`, such as a spec. A person hands it in through the thread, and the run waits for it. | [File shape](/reference/workflow-schema#file-shape) |
| run lock | The first record of a run: what the run pinned, including the workflow, the order of its steps, every name it resolved with its digest, and the groups with their members. | [daggry/run-lock@1](/reference/kinds#daggry-run-lock-1) |
| shipped judge | One of the judges that ship with Daggry and that a step lists by name: `coverage@1`, `no_regression@1` and `fails_on_baseline@1`. | [Shipped judges](/reference/judges#shipped-judges) |
| stale step | A step that already ran on a version that rework has replaced. It runs again, and that is not one of its attempts. | [Stale steps](/reference/workflow-rules#stale-steps) |
| store | The module that keeps the evidence trail. | [The modules and where they run](/guide/concepts/modules) |
| stuck | Said of a step that has used its attempts and whose `approvals` name a person. The run waits, with `waiting_for: stuck`, for a grant of one more allowance. | [Bounds](/reference/workflow-rules#bounds) |
| superseded | Said of an approval or a verdict whose version is no longer the latest of its kind. The record stays, and it says nothing about the new version. | [Superseded approvals](/reference/evidence-trail#superseded-approvals) |
| tier | Who wrote an input: `approver`, `writer`, `specialist` or `code`. | [Who can write an input](/reference/evidence-trail#who-can-write-an-input) |
| turn | A reply by an agent in the thread with no new version. It costs no attempt, and `turns` on the approver bounds it. | [What a reply that is not a yes does](/reference/conversation#what-a-reply-that-is-not-a-yes-does) |
| unfreeze grant | A person's grant that opens one frozen path for the next attempt. Daggry seals it as an approval. | [Unfreeze grant](/reference/protected-paths#unfreeze-grant) |
| validator threshold | An entry of `verification.thresholds`: a limit on a number a validator reports. A missed one is a failing finding, so the default judge's verdict is `fail`. | [verification](/reference/project-config#verification) |
