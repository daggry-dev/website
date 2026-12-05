<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "level 1",
    "t": "A person on the plan and the merge",
    "tone": "warm",
    "items": [
      "architect: approvals: [project/product_owner]",
      "merge: approvals: [project/maintainer]",
      "the merge waits for a yes"
    ],
    "chip": "issue_to_pr"
  },
  {
    "who": "level 2",
    "t": "A person only when a limit does not hold",
    "tone": "cool",
    "items": [
      "no_migrations: { uses: daggry/limit, fact: files, in: [project/migrations], max: 0, else: project/dba }",
      "it holds: nobody is asked",
      "it does not hold: dba is asked"
    ],
    "chip": "a limit with else"
  },
  {
    "who": "level 3",
    "t": "No person",
    "tone": "rose",
    "items": [
      "write: approvals: [project/docs_ok]",
      "open and publish list no approvals",
      "a change that is not small does not pass"
    ],
    "chip": "fix_docs"
  }
]
</script>

<template>
  <DgGrid :cols="cols">
    Three levels of autonomy, each as the approvals a workflow lists. At level 1, in issue_to_pr, the step that makes the plan lists the person validator product_owner and the merge lists the person validator maintainer, so a person says yes to both. At level 2, a step lists the limit no_migrations, which names the person validator dba in else: nobody is asked while the change stays outside the area migrations, and the database administrators are asked when it does not. At level 3, in fix_docs, the step that writes lists the named list docs_ok and no person validator, and the two effect steps list nothing: no person is asked, and a change that is not small does not pass. At every level the tenant can still require a person, and every limit seals a verdict with the number it read.
  </DgGrid>
</template>
