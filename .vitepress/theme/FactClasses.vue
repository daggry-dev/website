<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "claimed",
    "t": "An agent or a person wrote it",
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
      "the lines a change touched",
      "the paths Daggry put back"
    ],
    "chip": "a pass rests on it"
  },
  {
    "who": "judged",
    "t": "A rubric judge answered",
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
    What a pass can rest on. A claimed fact is something an agent or a person wrote, such as an agent's statement that the tests pass, and a pass never rests on it. A derived fact is something code computed from sealed records, and a pass rests on it. A judged fact is a rubric judge's answer, and a pass rests on it only once a person approves the rubric.
  </DgGrid>
</template>
