# Share a team and its validators across projects

Ten repositories that each copy the same developer and the same licence validator drift apart.
A catalog is a repository that holds them once: one `developer` and one `devgate` for every project you serve.
Publish definitions once for several projects, or point your project at a catalog.

A project gets a catalog's content at a pinned digest, and each run pins the digest of every entry it used. So the evidence trail shows which exact content of a shared validator decided on the work.

The files on this page are illustrative. `<digest>` stands for the digest of a catalog. To start from a complete team and a workflow, copy [Start with a team](/guide/how-to/start-with-a-team) first, and come back here to pin and change it.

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
       scan.sh
     style/
       scan.sh
   ```

2. Write `catalog.yaml`. Every key is a plain name. A reference to another entry of the same catalog starts with `catalog/`.

   ```yaml
   format: daggry/catalog@1
   specialists:
     developer:     { path: specialists/developer }
   commands:
     licence_scan:  { run: [sh, licence/scan.sh] }
     style_scan:    { run: [sh, style/scan.sh] }
   validators:
     licence_terms: { uses: daggry/command, runs: catalog/licence_scan, report: document }
     house_style:   { uses: daggry/command, runs: catalog/style_scan, report: document }
     devgate:       [project/core, catalog/licence_terms, daggry/no_regression]
   ```

   `devgate` is a list: the project's own list `project/core`, then the licence validator, then `daggry/no_regression`, which ships with Daggry. Every `path` and `run` is relative to the catalog's repository.

3. Commit the files.

A catalog can also hold workflows and kinds. It never holds groups, triggers, credentials or the paths of a project, so it holds no person validator. For every section, see [Catalog](/reference/catalog).

## Allow it in the tenant config

No project can use a catalog until the tenant allows it. The tenant admin adds the catalog to `catalogs` of the tenant config.

```yaml
# the tenant config (excerpt)
catalogs:
  org: { source: example/factory-catalog, digest: "<digest>" }
```

| Key | Meaning |
|---|---|
| `org` | The alias you give the catalog. It is the origin of every entry: `org/devgate`. |
| `source` | The repository that holds it. |
| `digest` | The one version of the catalog that your runs use. |
| `network` | Optional. The permit for the catalog's entries: `none` (the default), `engine`, a list of hosts or `open`, from least to most. An entry runs only when its need is within this permit and within the repository permit. See [Network](/reference/tenant-config#network). |

See [catalogs](/reference/tenant-config#catalogs).

Daggry checks the digest when you run `daggry tenant apply`: the commit must exist in `source` and its `catalog.yaml` must load. A digest that fails either check refuses the whole apply, and nothing changes.

## Use a catalog entry

A workflow uses an entry by writing the alias of the catalog and the name of the entry. This step of the example workflow `issue_to_pr` lists the catalog's named list first in its `approvals`.

```yaml
dev:
  uses: daggry/agent
  lead: project/developer
  consumes: [daggry/plan, daggry/change]
  produces: [daggry/change]
  approvals: [org/devgate, daggry/coverage]
  attempts: 5
```

`project/developer` is the project's own specialist, the folder `.daggry/specialists/developer/`. To use the catalog's specialist, write `lead: org/developer`. See [References](/reference/names).

A catalog cannot know your project, so a `project/` reference inside a catalog entry is something your project must have. For example, `org/devgate` needs the list `core` in `validators` and the key `canonical`.

Run `daggry inspect` on the workflow to see the list of what it needs from your project. A trigger skips a repository that lacks one and says nothing, and `daggry run` refuses with `missing-requirement`. See [Requirements of a catalog entry](/reference/names#requirements-of-a-catalog-entry).

## Take a new version

A change to a catalog reaches your runs only when a person accepts it. The digest in the tenant config fixes the content of the catalog.

1. The publisher commits a change to the catalog, such as a stricter `licence/scan.sh`. The catalog has a new digest.
2. Review the change.
3. Replace the `digest` of the catalog in the tenant config with the new one. To try the new version beside the old one, add it under a second alias, such as `org_next`.

Runs that start after the edit use the new content. A run in progress keeps what its run lock pinned. See [Pinning](/reference/names#pinning).

Next, [follow a labelled issue to a merged pull request](/guide/how-to/issue-to-pr) to see a catalog list in a full flow.
