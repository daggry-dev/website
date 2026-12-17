# Share a crew and its validators across projects

Ten repositories that each copy the same developer and the same licence validator drift apart.
A catalog is a repository that holds them once: one `developer` and one `devgate` for every project you serve.
Publish definitions once for several projects, or point your project at a catalog.

A project gets a catalog's content at a pinned digest, and each run pins the digest of every entry it used. So the evidence trail shows which exact content of a shared validator decided on the work.

The files on this page are illustrative. To start from a complete crew and a workflow, copy [Start with a crew](/guide/how-to/start-with-a-crew) first, and come back here to pin and change it.

## Publish a catalog

A catalog is one file, `.daggry/catalog.yaml`, in a repository, with the crew, workflows and scripts it names beside it in `.daggry/`.

1. Create a repository for the catalog. The example is `example/factory-catalog`.

   ```text
   factory-catalog/
     .daggry/
       catalog.yaml
       crew/
         developer/
           AGENT.md
       scripts/
         licence-scan.sh
         style-scan.sh
   ```

2. Write `.daggry/catalog.yaml`. Every key is a plain name. A reference to another entry of the same catalog starts with `catalog/`.

   ```yaml
   format: daggry/catalog@1
   crew:
     developer:     { path: .daggry/crew/developer }
   commands:
     licence_scan:  { run: [sh, .daggry/scripts/licence-scan.sh] }
     style_scan:    { run: [sh, .daggry/scripts/style-scan.sh] }
   validators:
     licence_terms: { uses: daggry/command, runs: catalog/licence_scan, report: document }
     house_style:   { uses: daggry/command, runs: catalog/style_scan, report: document }
     devgate:       [project/core, catalog/licence_terms, daggry/no_regression]
   ```

   `devgate` is a list: the project's own list `project/core`, then the licence validator, then `daggry/no_regression`, which ships with Daggry. Every `run`, `path`, `rubric` and `schema` is relative to the root of the catalog's repository.

3. Commit the files.

A catalog can also hold workflows and kinds. It never holds groups, triggers, credentials or the paths of a project, so it holds no person validator. For every section, see [Catalog](/reference/catalog).

## Pin it

No project can use a catalog until it is pinned at a digest. To offer it to every project, the team admin adds it to `catalogs` of the team config. To use it in one project, add it to `catalogs` of the project config.

```yaml
# the team config (excerpt)
catalogs:
  org: { source: example/factory-catalog, digest: "9f2c0d1e7a3b4c5d6e7f8091a2b3c4d5e6f70812" }
```

| Key | Meaning |
|---|---|
| `org` | The alias you give the catalog. It is the origin of every entry: `org/devgate`. |
| `source` | The repository that holds it. |
| `digest` | The one version of the catalog that your runs use. |

The project config takes the same two keys under `catalogs`. An alias of the team config cannot be used again there. See [catalogs](/reference/team-config#catalogs) and [catalogs](/reference/project-config#catalogs).

Daggry checks each catalog digest of the team config when you run `daggry team apply`: the commit must exist in `source` and its `.daggry/catalog.yaml` must load. A digest that fails either check refuses the whole apply, and nothing changes.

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

`project/developer` is the project's own specialist, the folder `.daggry/crew/developer/`. To use the catalog's specialist, write `lead: org/developer`. See [References](/reference/names).

A catalog cannot know your project, so a `project/` reference inside a catalog entry is something your project must have. For example, `org/devgate` needs the list `core` in `validators` and the key `canonical`.

Run `daggry inspect` on the workflow to see the list of what it needs from your project. A trigger skips a repository that lacks one and says nothing, and `daggry run` refuses with `missing-requirement`. See [Requirements of a catalog entry](/reference/names#requirements-of-a-catalog-entry).

## Take a new version

A change to a catalog reaches your runs only when a person accepts it. The digest in the team config fixes the content of the catalog.

1. The publisher commits a change to the catalog, such as a stricter `.daggry/scripts/licence-scan.sh`. The catalog has a new digest.
2. Review the change.
3. Replace the `digest` of the catalog in the team config with the new one. To try the new version beside the old one, add it under a second alias, such as `org_next`.

Runs that start after the edit use the new content. A run in progress keeps what its run lock pinned. See [Pinning](/reference/names#pinning).

Next, [follow a labelled issue to a merged pull request](/guide/how-to/issue-to-pr) to see a catalog list in a full flow.
