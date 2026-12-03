<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "t": "Attempt 1",
    "d": "The developer works on the whole plan.",
    "tone": "cool",
    "chips": [
      {
        "t": "AC-1 pass",
        "tone": "ok"
      },
      {
        "t": "AC-2 pass",
        "tone": "ok"
      },
      {
        "t": "AC-3 fail",
        "tone": "no"
      },
      {
        "t": "AC-4 fail",
        "tone": "no"
      },
      {
        "t": "AC-5 pass",
        "tone": "ok"
      },
      {
        "t": "AC-6 pass",
        "tone": "ok"
      }
    ],
    "note": "Not a pass: two findings go back to the developer."
  },
  {
    "t": "Attempt 2",
    "d": "The developer works on the two that fail.",
    "tone": "cool",
    "chips": [
      {
        "t": "AC-1 pass",
        "tone": "ok"
      },
      {
        "t": "AC-2 pass",
        "tone": "ok"
      },
      {
        "t": "AC-3 pass",
        "tone": "ok"
      },
      {
        "t": "AC-4 fail",
        "tone": "no"
      },
      {
        "t": "AC-5 pass",
        "tone": "ok"
      },
      {
        "t": "AC-6 pass",
        "tone": "ok"
      }
    ],
    "note": "Not a pass: one finding goes back."
  },
  {
    "t": "Attempt 3",
    "d": "The developer works on the last one.",
    "tone": "cool",
    "chips": [
      {
        "t": "AC-1 pass",
        "tone": "ok"
      },
      {
        "t": "AC-2 pass",
        "tone": "ok"
      },
      {
        "t": "AC-3 pass",
        "tone": "ok"
      },
      {
        "t": "AC-4 pass",
        "tone": "ok"
      },
      {
        "t": "AC-5 pass",
        "tone": "ok"
      },
      {
        "t": "AC-6 pass",
        "tone": "ok"
      }
    ],
    "note": "Every entry passes, coverage@1 last. The step passes, inside its 5 attempts."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="dev works" right="the sealed measurement, then the first entry that does not pass decides">
    Three attempts of the step dev. In the first, the developer works on the whole plan, and the sealed measurement shows four criteria passing and two failing. The first entry of approvals that does not pass decides, so the two findings go back and the developer tries again. After the second attempt one criterion still fails. After the third all six pass, every entry passes, coverage@1 last, and the step passes. Had the step used its 5 attempts first, the run would fail at once, because dev lists no person.
  </DgRows>
</template>
