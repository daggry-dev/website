# Reference

Look up the exact key, command or rule when you write a file or a script. To learn Daggry first, start with [What is Daggry?](/guide/).

<ModelOverview />

You write up to four kinds of file. Daggry runs a workflow, every step ends in sealed records, the records form the evidence trail, and `daggry verify` checks the trail on your machine.

<WhereThingsLive />

Put each definition in one of five places: the workflow file, the project config, a catalog, what Daggry ships or the tenant config.

## Start here

Read [The evidence trail](/reference/evidence-trail) first. Every other reference page builds on what a run leaves behind and how the records point at each other.

## What you write

| Page | Use it to |
|---|---|
| [Workflow file](/reference/workflow-schema) | Look up the keys of a workflow: the steps, what each consumes and produces, `approvals`, `freeze` and `attempts`, and the exact records each step seals. |
| [Workflow rules](/reference/workflow-rules) | Look up how Daggry orders the steps, where work goes when it does not pass, why a workflow was refused and what `daggry inspect` prints. |
| [References](/reference/names) | Look up where a name is defined: the origin rule, the slots and the five places. |
| [Project config](/reference/project-config) | Look up the keys of `.daggry/project.yaml`: areas, commands, validators, kinds and protected paths, and the specialist folders beside it. |
| [Catalog](/reference/catalog) | Look up the file that holds definitions for several projects, and how a tenant allows a catalog. |
| [Tenant config](/reference/tenant-config) | Look up the tenant's document: people and groups, forced approvals, catalogs, limits, projects and their triggers. |
| [What Daggry ships](/reference/platform) | Look up a name that Daggry defines: the agent step and the command step, the modules, the effects, the shipped validators and the defaults. |

## Rules

Use these pages to decide what must pass and what a step can change.

| Page | Use it to |
|---|---|
| [Approvals](/reference/approvals) | Look up what a step's `approvals` can list, the order the entries run in and how a tenant forces an approval. |
| [Validators](/reference/validators) | Look up the validators of a project: command, model and person validators, limits, named lists, the shipped validators, the facts each emits and when a result counts as evidence. |
| [Protected paths](/reference/protected-paths) | Look up which paths no step can change, what a step can write and how frozen paths work. |
| [Comments and approvals](/reference/conversation) | Look up who Daggry listens to in the thread of a run, how it reads a yes and what starts and stops a run. |

## Commands

| Page | Use it to |
|---|---|
| [CLI](/reference/cli) | Look up a `daggry` command, flag, exit code or environment variable. |
| [HTTP API](/reference/api) | Look up a route, a status code, a run state or a value of `waiting_for`. |
| [Helm chart values](/reference/helm-chart) | Look up a value of the Daggry chart. |

## Specification

Use these pages when you build a tool that reads the evidence trail, or a module of your own.

| Page | Use it to |
|---|---|
| [Formats and versioning](/reference/open-formats) | Look up the five published formats, how each is versioned and the rules for extension keys. |
| [Evidence envelope](/reference/envelope) | Look up the fields of a sealed record, the digest, the link and the signature. |
| [Artifact kinds](/reference/kinds) | Look up the body of each kind of record and the JSON Schemas. |
| [Conformance and module contracts](/reference/conformance) | Look up what a tool of your own must do to read or write the same files, and what can replace a module. |

## Terms

Look up a term in the [Glossary](/reference/glossary). For the order Daggry is built in, read the [Roadmap](/roadmap).
