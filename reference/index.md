# Reference

*Reference*

The reference pages list every key, command and rule of Daggry. Use them when you write a file or a script and need the exact form. To learn Daggry first, start with [What is Daggry?](/guide/).

<ModelOverview />

The diagram shows the whole model: you write up to four kinds of file, Daggry runs a workflow, every step ends in sealed records, the records form the evidence trail, and `daggry verify` checks the trail on your machine.

<WhereThingsLive />

The diagram shows the five places side by side, with what each holds: the workflow file, the project config, a catalog, what Daggry ships and the tenant config.

## Start here

Read [The evidence trail](/reference/evidence-trail) first. It says what a run leaves behind, how the records point at each other, and how a judge, a threshold and `daggry verify` read them. Every other reference page builds on it.

## What you write

The table lists the pages for the files you write and for what Daggry ships.

| Page | Use it to |
|---|---|
| [Workflow file](/reference/workflow-schema) | Look up the keys of a workflow: the steps, what each consumes and produces, `approvals`, `freeze` and `attempts`, and the exact records each step seals. |
| [References](/reference/names) | Look up where a name is defined: a published name, a bare name and the five places. |
| [Workflow rules](/reference/workflow-rules) | Look up how Daggry orders the steps, where work goes when it does not pass, why a workflow was refused and what `daggry check` prints. |
| [Project config](/reference/project-config) | Look up the keys of `.daggry/project.yaml`: areas, commands, validators, judges, checks, kinds, thresholds, approvers and protected paths, and the specialist folders beside it. |
| [Catalog](/reference/catalog) | Look up the file that publishes definitions for several projects, and how a tenant allows a catalog. |
| [Tenant config](/reference/tenant-config) | Look up the tenant's document: people and groups, forced approvals, catalogs, limits, projects and their triggers. |
| [What Daggry ships](/reference/platform) | Look up a name that Daggry defines: the agent step and the command step, the effects, the judges, the default approver and the defaults. |

## Rules

The table lists the pages that say how work is decided on and limited.

| Page | Use it to |
|---|---|
| [Approvals](/reference/approvals) | Look up what a step's `approvals` can list, what each entry judges, the order the entries run in and how a tenant forces an approval. |
| [Validators](/reference/validators) | Look up how a validator measures the work and when its result counts as evidence. |
| [Judges](/reference/judges) | Look up the four sorts of judge and the facts each emits. |
| [Protected paths](/reference/protected-paths) | Look up which paths no step can change, what a step can write and how frozen paths work. |
| [Comments and approvals](/reference/conversation) | Look up who Daggry listens to in the thread of a run, how it reads a yes and what starts and stops a run. |

## Commands

The table lists the pages for the command line, the API and the installation.

| Page | Use it to |
|---|---|
| [CLI](/reference/cli) | Look up a `daggry` command, flag, exit code or environment variable. |
| [HTTP API](/reference/api) | Look up a route, a status code, a run state or a value of `waiting_for`. |
| [Helm chart values](/reference/helm-chart) | Look up a value of the Daggry chart. |

## Specification

Read these pages if you build a tool that reads the evidence trail, or a module of your own. If you only use Daggry, you can skip them.

| Page | Use it to |
|---|---|
| [Formats and versioning](/reference/open-formats) | Look up the five published formats, how each is versioned and the rules for extension keys. |
| [Evidence envelope](/reference/envelope) | Look up the fields of a sealed record, the digest, the link and the signature. |
| [Artifact kinds](/reference/kinds) | Look up the body of each kind of record and the JSON Schemas. |
| [Conformance and module contracts](/reference/conformance) | Look up what a tool of your own must do to read or write the same files, and what can replace a module. |

## Terms

Look up a term in the [Glossary](/reference/glossary). For build status, read the [Roadmap](/roadmap).
