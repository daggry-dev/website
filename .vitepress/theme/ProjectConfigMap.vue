<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": "image: docker.io/library/node:22",
    "tone": "cool",
    "chips": [],
    "note": "The image every command runs in. It holds the tools. A private registry has an alias from the tenant config: acme/runner."
  },
  {
    "code": "catalogs:\n  team: { source: example/team-catalog, digest: \"<digest>\" }",
    "tone": "cool",
    "chips": [],
    "note": "A catalog that only this project uses. Its entries are written team/<name>."
  },
  {
    "code": "areas:\n  tests:\n    paths: [\"tests/**\"]",
    "tone": "cool",
    "chips": [],
    "note": "A name for a part of the project. A step can freeze it: freeze: [project/tests]."
  },
  {
    "code": "commands:\n  run_tests:\n    run: [sh, scripts/test.sh]\n    timeout: 600",
    "tone": "cool",
    "chips": [],
    "note": "A program, defined once. A command step and a command validator name it in runs."
  },
  {
    "code": "services:\n  db:\n    image: docker.io/library/postgres:16\n    ready: [pg_isready, -U, test]",
    "tone": "cool",
    "chips": [],
    "note": "A database or a cache the commands need. Daggry starts it beside the commands of a run."
  },
  {
    "code": "validators:\n  test:\n    uses: daggry/command\n    runs: project/run_tests\n  no_skips:\n    uses: daggry/limit\n    of: project/test\n    fact: findings.skip\n    max: 0\n  maintainer:\n    uses: daggry/human\n    group: maintainers\n  core: [project/test, project/no_skips]",
    "tone": "rose",
    "chips": [
      {
        "t": "measurement"
      },
      {
        "t": "verdict"
      },
      {
        "t": "approval"
      }
    ],
    "note": "Code, a model or a person decides, and Daggry seals the record. A list of validators has a name too. The tenant says who is in a group."
  },
  {
    "code": "canonical: project/test",
    "tone": "rose",
    "chips": [],
    "note": "The command validator that daggry/coverage and the other shipped validators read."
  },
  {
    "code": ".daggry/specialists/\n  developer/AGENT.md",
    "tone": "cool",
    "chips": [],
    "note": "Who does the work of an agent step: lead: project/developer."
  }
]
</script>

<template>
  <DgRows :rows="rows" left=".daggry/project.yaml" right="what it gives a run">
    The main sections of a project config and what each gives a run. Areas name parts of the project, and a step can freeze one. Commands define each program once, and a command step or a command validator runs one by its reference. Services are the databases or caches that a command needs, started beside it. A validator is code, a model or a person: Daggry seals a measurement, a verdict or an approval. A list of validators has a name too, and the list named <code>core</code> holds the validators your project runs wherever a step lists <code>project/core</code>. The canonical key names the command validator that the shipped validators read. A specialists folder holds who does the work of an agent step.
  </DgRows>
</template>
