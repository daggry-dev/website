<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "follows validators listed side by side in approvals",
    "t": "Default judge",
    "tone": "cool",
    "d": "Every measurement passes and the validator thresholds hold.",
    "chip": "vouched for by Daggry"
  },
  {
    "who": "you list it by name",
    "t": "Shipped judge",
    "tone": "cool",
    "d": "One fixed condition: coverage@1, no_regression@1 or fails_on_baseline@1.",
    "chip": "vouched for by Daggry"
  },
  {
    "who": "you write it",
    "t": "Custom judge",
    "tone": "warm",
    "d": "Your command decides, from the same trail.",
    "chip": "read from the baseline or a pinned catalog"
  },
  {
    "who": "a person approves it",
    "t": "Rubric judge",
    "tone": "rose",
    "d": "A bounded model judges one criterion under a rubric.",
    "chip": "counts once the rubric is approved"
  }
]
</script>

<template>
  <DgGrid :cols="cols">
    The four sorts of judge. The default judge seals one verdict for validators listed next to each other in a step's approvals, and decides that every measurement passes. A shipped judge adds one fixed condition: coverage@1, no_regression@1 or fails_on_baseline@1. A custom judge is your command. A rubric judge is a bounded model that judges one criterion under a rubric a person approved. All four are given the same evidence trail, and Daggry seals a verdict for each.
  </DgGrid>
</template>
