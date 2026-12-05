<script setup lang="ts">
import DgSteps from './DgSteps.vue'
const steps = [
  {
    "who": "you write",
    "t": "The files you write",
    "d": "The steps of the work, what its names mean and who the people are, each defined once.",
    "tone": "cool",
    "chips": [
      "workflow",
      "project config",
      "catalog",
      "tenant config"
    ]
  },
  {
    "who": "Daggry runs",
    "t": "A run",
    "d": "One workflow on one workspace, for one objective, such as an issue. Agents work in throwaway runners.",
    "tone": "warm"
  },
  {
    "who": "after every step",
    "t": "Sealed records",
    "d": "Code checks the result and signs it. What the agent says is only a claim.",
    "tone": "rose"
  },
  {
    "who": "linked, in order",
    "t": "The evidence trail",
    "d": "Who did what, what validators decided and what you approved.",
    "tone": "rose"
  },
  {
    "who": "you check",
    "t": "daggry verify",
    "d": "Recomputes every digest and signature on your own machine.",
    "tone": "ok"
  }
]
</script>

<template>
  <DgSteps :steps="steps">
    The whole model, in order. You write up to four kinds of file: the workflow, the project config, a catalog and the tenant config. With what Daggry ships, they are the five places that hold everything a run uses. Daggry runs one workflow on one workspace for one objective, such as an issue. After every step, code checks the result and seals it as a record. The records, linked in order, are the evidence trail, and <code>daggry verify</code> checks the trail on your own machine.
  </DgSteps>
</template>
