<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "level 1",
    "t": "A person on the plan and the merge",
    "tone": "warm",
    "items": [
      "architect: approvals: [\"product_owner\"]",
      "merge: approvals: [\"maintainer\"]",
      "the merge waits for a yes"
    ],
    "chip": "issue_to_pr"
  },
  {
    "who": "level 2",
    "t": "A person only when a threshold is missed",
    "tone": "cool",
    "items": [
      "no_migrations: { outside: [migrations], else: dba }",
      "it holds: nobody is asked",
      "it is missed: dba is asked"
    ],
    "chip": "a threshold with else"
  },
  {
    "who": "level 3",
    "t": "No person",
    "tone": "rose",
    "items": [
      "write: approvals: [\"docs_ok\", \"small_docs\"]",
      "open and publish list no approvals",
      "a change that is not small does not pass"
    ],
    "chip": "fix_docs"
  }
]
</script>

<template>
  <DgGrid :cols="cols">
    Three levels of autonomy, each as the approvals a workflow lists. At level 1, in issue_to_pr, the step that makes the plan lists the approver product_owner and the merge lists the approver maintainer, so a person says yes to both. At level 2, a step lists the threshold no_migrations, which names the approver dba in else: nobody is asked while the change stays outside the area migrations, and the database administrators are asked when it does not. At level 3, in fix_docs, the step that writes lists a check and a threshold and no approver, and the two effect steps list nothing: no person is asked, and a change that is not small does not pass. At every level the tenant can still require a person, and every threshold seals an observation with the facts it read.
  </DgGrid>
</template>
