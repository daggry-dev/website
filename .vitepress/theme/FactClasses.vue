<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "claimed",
    "t": "An agent, a person or an engine module reported it",
    "tone": "rose",
    "items": [
      "an agent's statement that the tests pass",
      "a reply that says the work is fine"
    ],
    "chip": "a pass never rests on it"
  },
  {
    "who": "derived",
    "t": "Code computed it from sealed records",
    "tone": "ok",
    "items": [
      "the findings of a validator",
      "the lines the run has added and removed against the baseline",
      "the paths Daggry put back"
    ],
    "chip": "a pass rests on it"
  },
  {
    "who": "assessed",
    "t": "A model validator answered",
    "tone": "warm",
    "items": [
      "the answer to a rubric"
    ],
    "chip": "only once a person approves the rubric"
  }
]
</script>

<template>
  <DgGrid :cols="cols">
    A claimed fact is something an agent or a person wrote, such as an agent's statement that the tests pass, and a pass never rests on it. A derived fact is something code computed from sealed records, and a pass rests on it. An assessed fact is a model validator's answer, and a pass rests on it only once a person approves the rubric.
  </DgGrid>
</template>
