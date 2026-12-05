<script setup lang="ts">
// The figure of the three ways to validate.
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "code decides",
    "t": "Command, limit or shipped validator",
    "tone": "cool",
    "items": [
      "uses: daggry/command",
      "uses: daggry/limit",
      "daggry/coverage",
      "daggry/no_regression",
      "daggry/fails_on_baseline"
    ],
    "d": "A program, a number against a bound, or one fixed condition.",
    "chip": "seals a measurement or a verdict"
  },
  {
    "who": "a model decides",
    "t": "Model validator",
    "tone": "rose",
    "items": [
      "uses: daggry/rubric"
    ],
    "d": "A different model decides one criterion, under a rubric a person approved.",
    "chip": "counts once the rubric is approved"
  },
  {
    "who": "a person decides",
    "t": "Person validator",
    "tone": "warm",
    "items": [
      "uses: daggry/human"
    ],
    "d": "A member of a group says yes in the thread.",
    "chip": "seals an approval"
  }
]
</script>

<template>
  <DgGrid :cols="cols">
    The three ways to validate. Code decides with a command validator, a limit or a shipped validator, and Daggry seals a measurement or a verdict. A model decides one criterion under a rubric that a person approved, and Daggry seals a verdict. A person decides when a member of the asked group says yes, and Daggry seals an approval. The entry passes when the outcome is pass or a person said yes.
  </DgGrid>
</template>
