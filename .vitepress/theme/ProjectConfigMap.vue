<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": "areas:\n  tests:\n    paths: [\"tests/**\"]",
    "tone": "cool",
    "chips": [],
    "note": "A name for a part of the project. A step can freeze it: freeze: [\"tests\"]."
  },
  {
    "code": "commands:\n  export_data:\n    run: [sh, scripts/export.sh]\n    writes: [exports]",
    "tone": "cool",
    "chips": [],
    "note": "What a command step runs, and what it can write."
  },
  {
    "code": "validators:\n  test:\n    run: [sh, scripts/test.sh]\nverification:\n  canonical: test",
    "tone": "rose",
    "chips": [
      {
        "t": "measurement"
      }
    ],
    "note": "Runs on a clean copy. Daggry seals what it reports. The name project stands for the validators of verification."
  },
  {
    "code": "checks:\n  docs_ok: [links]\nthresholds:\n  small_docs: { within: [docs], ... }",
    "tone": "rose",
    "chips": [
      {
        "t": "observation"
      }
    ],
    "note": "A name for a list of validators, and a limit on the size and place of a change."
  },
  {
    "code": "approvers:\n  maintainer:\n    group: maintainers",
    "tone": "warm",
    "chips": [
      {
        "t": "approval"
      }
    ],
    "note": "A name a workflow can list. The tenant says who is in the group."
  },
  {
    "code": ".daggry/specialists/\n  developer/AGENT.md",
    "tone": "cool",
    "chips": [],
    "note": "Who does the work of an agent step: lead: \"developer\"."
  }
]
</script>

<template>
  <DgRows :rows="rows" left=".daggry/project.yaml" right="what it gives a run">
    The main sections of a project config and what each gives a run. Areas name parts of the project, and a step can freeze one. Commands say what a command step runs and what it can write. Validators run on a clean copy, Daggry seals what they report as measurements, and verification says what the name <code>project</code> stands for. A check is a name for a list of validators, and a threshold is a limit on the size and place of a change. An approver is a name a workflow can list, bound to a group of the tenant. A specialists folder holds who does the work of an agent step.
  </DgRows>
</template>
