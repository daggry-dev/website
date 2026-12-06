<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "t": "Build what an issue asks",
    "d": "Started by the label factory. The objective is the issue.",
    "tone": "warm",
    "chips": [
      { "t": "issue_to_pr" },
      { "t": "product_manager" },
      { "t": "software_architect" },
      { "t": "test_engineer" },
      { "t": "developer" },
      { "t": "code_reviewer" }
    ],
    "note": "A product owner approves the spec and the plan. A maintainer approves the change before the merge."
  },
  {
    "t": "Fix a documentation issue",
    "d": "Started by the label docs. The objective is the issue.",
    "tone": "cool",
    "chips": [
      { "t": "fix_docs" },
      { "t": "technical_writer" }
    ],
    "note": "No person, while the change is small and inside docs."
  },
  {
    "t": "Refresh the export every night",
    "d": "Started by a schedule, with a standing objective.",
    "tone": "cool",
    "chips": [
      { "t": "nightly_export" },
      { "t": "the command export_data" }
    ],
    "note": "No agent and no person. A validator decides."
  },
  {
    "t": "Fix one page on request",
    "d": "Started by daggry run, with the objective as text.",
    "chips": [
      { "t": "fix_docs" },
      { "t": "technical_writer" }
    ],
    "note": "The same workflow as for the label docs, with another objective."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="the kind of work" right="the workflow and who works">
    Four kinds of work on one project. The label factory on an issue starts the workflow issue_to_pr with five specialists: a product owner approves the spec and the plan, and a maintainer approves the change before the merge. The label docs starts fix_docs with the technical writer, and a small change inside docs merges with no person. A schedule starts nightly_export every night with a standing objective: a command produces the export and a validator decides. The command daggry run starts fix_docs with the objective as text. Each run seals its objective, its work and what decided on it in the same kind of evidence trail.
  </DgRows>
</template>
