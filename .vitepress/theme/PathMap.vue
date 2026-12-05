<script setup lang="ts">
import DgRows from './DgRows.vue'
const rows = [
  {
    "code": ".daggry/project.yaml",
    "chips": [
      {
        "t": "never",
        "tone": "no"
      }
    ],
    "note": "Always protected."
  },
  {
    "code": "scripts/review-handbook.sh",
    "chips": [
      {
        "t": "never",
        "tone": "no"
      }
    ],
    "note": "A command's run names it."
  },
  {
    "code": "style/guide.md",
    "chips": [
      {
        "t": "never",
        "tone": "no"
      }
    ],
    "note": "The project lists it in protect.paths or protect.areas."
  },
  {
    "code": "tests/leave-policy.sh",
    "chips": [
      {
        "t": "frozen",
        "tone": "no"
      }
    ],
    "note": "An earlier step with freeze: [project/tests] wrote it. Only a person's unfreeze grant opens it, for the next attempt."
  },
  {
    "code": "README.md",
    "chips": [
      {
        "t": "put back",
        "tone": "no"
      }
    ],
    "note": "In no area the specialist can write. The change is put back and recorded."
  },
  {
    "code": "handbook/leave.md",
    "tone": "ok",
    "chips": [
      {
        "t": "yes",
        "tone": "ok"
      }
    ],
    "note": "In the area handbook, which the specialist can write and the tenant allows for the workspace."
  }
]
</script>

<template>
  <DgRows :rows="rows" left="a path in the workspace" right="can the step write it?">
    Take six paths in a workspace. The step produces a change, and its specialist has <code>writes: [project/handbook, project/tests]</code>. The project config, the script of a command and a path in <code>protect.paths</code> or in a <code>protect.areas</code> area are protected and never writable. A file that an earlier step froze in the area <code>tests</code> is writable only after a person's unfreeze grant, although the specialist can write that area. A path in no area the specialist can write is put back and recorded. A path in the area <code>handbook</code> is writable, because the specialist can write the area and the tenant allows it for the workspace.
  </DgRows>
</template>
