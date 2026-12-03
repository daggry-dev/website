<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "who and how",
    "t": "The specialist's instructions",
    "tone": "cool",
    "d": "Standing. A folder, defined once in the project or in a catalog.",
    "chip": "the folder is pinned by digest"
  },
  {
    "who": "what and why, now",
    "t": "The objective",
    "tone": "warm",
    "d": "The issue, a trigger's text or the text given to daggry run.",
    "chip": "sealed at the start"
  },
  {
    "who": "what came before",
    "t": "The evidence trail so far",
    "tone": "rose",
    "d": "The versions the step consumes come first. Then the rest: what people said and who said it, the findings that still fail.",
    "chip": "records, not chat history"
  },
  {
    "who": "what it must produce",
    "t": "Produces",
    "d": "The kinds of the step, such as a plan or a change. All of them.",
    "chip": "from the workflow"
  },
  {
    "who": "what it can write",
    "t": "Writes",
    "d": "The areas the specialist can change, and only in a step that produces a change.",
    "chip": "from the specialist, never the workflow"
  }
]
</script>

<template>
  <DgGrid :cols="cols" :min="170">
    What an agent step receives. The specialist's instructions say who works and how, and its folder is pinned by digest. The objective says what is wanted now, and it is sealed when the run starts. The evidence trail so far carries what came before: the versions the step consumes first, then what people said, each reply marked with who said it, and the findings that still fail. The workflow adds the kinds the step must produce. What the step can write comes from the specialist's own areas, and only in a step that produces a change. The workflow holds no instructions of its own.
  </DgGrid>
</template>
