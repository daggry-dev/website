<script setup lang="ts">
import DgSteps from './DgSteps.vue'
const steps = [
  {
    "who": "a specialist drafts",
    "t": "plan-1",
    "code": "digest 4b7a…",
    "d": "Not approved yet.",
    "tone": "cool"
  },
  {
    "who": "a product owner replies",
    "t": "\"Split step 3 in two.\"",
    "d": "Not a yes. Sealed as input. The step tries again: attempt 2.",
    "tone": "warm"
  },
  {
    "who": "the specialist drafts again",
    "t": "plan-2",
    "code": "digest c58e…",
    "d": "A new digest. It names plan-1 and the reply as its parents. Still not approved.",
    "tone": "cool"
  },
  {
    "who": "the product owner says yes",
    "t": "Approval",
    "code": "bound to c58e…",
    "d": "Bound to that digest. The step passes.",
    "tone": "ok"
  }
]
</script>

<template>
  <DgSteps :steps="steps">
    Draft, reply, new draft, approval. A specialist seals plan-1 with its own digest, and it is not approved yet. A product owner replies with a correction, which is sealed as input, and the step tries again: attempt 2. The specialist seals plan-2 with a new digest, still not approved. plan-2 names plan-1 and the reply as its parents. The product owner says yes, the approval is bound to the digest of plan-2 and the step passes. Where validators or judges are listed before the person, the person is asked only once they pass.
  </DgSteps>
</template>
