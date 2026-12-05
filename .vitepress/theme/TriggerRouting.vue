<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": "uses: daggry/issue_labeled\nlabel: factory",
    "tone": "warm",
    "chips": [
      {
        "t": "issue_to_pr"
      }
    ],
    "note": "The issue is the work item, and the conversation happens there."
  },
  {
    "code": "uses: daggry/issue_labeled\nlabel: docs",
    "tone": "warm",
    "chips": [
      {
        "t": "fix_docs"
      }
    ],
    "note": "Another label starts another workflow."
  },
  {
    "code": "uses: daggry/schedule\ncron: \"0 2 * * *\"",
    "tone": "cool",
    "chips": [
      {
        "t": "nightly_export"
      }
    ],
    "note": "No issue to start from. The trigger gives the objective and can set its own channels."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="on GitHub" right="starts the workflow">
    How triggers route work. The label factory on an issue starts the workflow issue_to_pr. The label docs starts fix_docs. A schedule starts nightly_export every night, with the objective the trigger gives. Triggers live in the tenant config, never in the repository. A repository that lacks the workflow ignores the trigger.
  </DgRows>
</template>
