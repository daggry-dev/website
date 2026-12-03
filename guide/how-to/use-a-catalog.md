# Share a team and its checks across projects

Ten repositories that each copy the same developer and the same licence validator drift apart.
A catalog is a repository that publishes them once, each with a version: one `developer@1` and one `devgate@3` for every project you serve.
Read this page if you own definitions that several projects use, or if your project wants to use a published one.

A project gets a catalog's content at a pinned digest, and each run pins the digest of every entry it used. So the evidence trail shows which exact version of a shared validator judged the work.

The files on this page are illustrative. `<digest>` stands for the digest of a catalog.

## Publish a catalog

A catalog is one file, `catalog.yaml`, at the root of a repository, with the folders and scripts it names beside it.

1. Create a repository for the catalog. The example is `example/factory-catalog`.

   ```text
   factory-catalog/
     catalog.yaml
     specialists/
       developer/
         AGENT.md
     licence/
       check.sh
     style/
       check.sh
   ```

2. Write `catalog.yaml`. Every key is a name with a version, `name@N`.

   ```yaml
   format: daggry/catalog@1
   specialists:
     developer@1:     { path: specialists/developer }
   validators:
     licence_terms@1: { run: [sh, licence/check.sh], output: document }
     house_style@1:   { run: [sh, style/check.sh], output: document }
   checks:
     devgate@3: [project, licence_terms@1, no_regression@1]
   ```

   This catalog publishes a specialist, two validators and a check. `devgate@3` is a name for a list: the project's own validators, then the licence validator, then the judge `no_regression@1`, which ships with Daggry. Every `path` and `run` is relative to the catalog's repository.

3. Commit the files.

A catalog can also publish workflows, commands, judges, kinds and thresholds. It never holds people, groups, triggers, credentials or the paths of a project. For every section, see [Catalog](/reference/catalog).

## Allow it in the tenant config

No project can use a catalog until the tenant allows it. The tenant admin adds one entry to `catalogs` of the tenant config.

```yaml
# the tenant config (excerpt)
catalogs:
  own: { source: example/factory-catalog, digest: "<digest>", runners: [offline] }
```

The table explains the keys.

| Key | Meaning |
|---|---|
| `own` | The name you give the catalog. |
| `source` | The repository that holds it. |
| `digest` | The one version of the catalog that your runs use. |
| `runners` | The runner classes that the catalog's code can use. A class is defined in `runners` of the tenant config. |

See [catalogs](/reference/tenant-config#catalogs).

## Use a published name

A workflow uses a published entry by writing its name with the version. Nothing else changes. This step of the example workflow `issue_to_pr` lists the catalog's check first in its `approvals`.

```yaml
dev:
  uses: "agent@1"
  lead: "developer"
  consumes: ["plan@1", "change@1"]
  produces: ["change@1"]
  approvals: ["devgate@3", "coverage@1"]
  attempts: 5
```

The shape of a name says where it is defined. `"developer"` is the project's own specialist, the folder `.daggry/specialists/developer/`. To use the catalog's specialist instead, write `lead: "developer@1"`. The two never collide, so a project cannot replace a published definition by reusing its name.

A catalog cannot know your project, so a bare name inside a catalog entry is something your project must have. The table lists what the two entries need.

| Entry | Your project needs |
|---|---|
| `devgate@3` | `verification` in the project config. That is what `project` stands for. |
| `developer@1` | The areas that the specialist's `writes` names, in `areas` of the project config. |

Run `daggry check` on the workflow to see the list of what it needs from your project. Daggry refuses a project that lacks one (`missing-requirement`). See [Requirements of a catalog entry](/reference/names#requirements-of-a-catalog-entry).

::: details What if two catalogs publish the same name?
Daggry refuses the name (`ambiguous-reference`). Add the catalog's name as a prefix to pick one: `"own/licence_terms@1"`. Daggry reports such a collision when the tenant config is edited, before any workflow breaks.
:::

## Take a new version

A change to a catalog reaches your runs only when a person accepts it. `@N` selects a version of an entry, and the digest in the tenant config fixes its exact content.

1. The publisher commits a change to the catalog, such as a stricter `licence/check.sh`. The catalog has a new digest.
2. Review the change.
3. Replace the `digest` of the catalog's entry in the tenant config with the new one.

Runs that start after the edit use the new content. A run in progress keeps what its run lock pinned. See [Pinning](/reference/names#pinning).

Related:

- [Add a check](/guide/how-to/add-a-check)
- [Set up a tenant](/guide/how-to/set-up-a-tenant)
- [Catalog reference](/reference/catalog)
- [References](/reference/names)
