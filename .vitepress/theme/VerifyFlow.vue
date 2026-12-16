<script setup lang="ts">
import DgSteps from './DgSteps.vue'
const steps = [
  {
    "who": "1",
    "t": "Fetch",
    "d": "It fetches every record of your team and the public half of each signing key.",
    "tone": "cool"
  },
  {
    "who": "2",
    "t": "Walk the chain",
    "d": "For each record, in order, it recomputes the link from prev, the digest from the content, and checks the signature. After a key rotation, an entry must be signed by the key the rotation names. It stops at the first mismatch.",
    "tone": "warm"
  },
  {
    "who": "3",
    "t": "Check the stored files",
    "d": "It hashes each stored file that a record points at, such as the workflow of a run, the stored resolved team view and the diff of a change.",
    "tone": "warm"
  },
  {
    "who": "4",
    "t": "Walk the lineage",
    "d": "It checks that every digest in parents names a record sealed earlier in the trail.",
    "tone": "rose"
  },
  {
    "who": "5",
    "t": "Check who approved",
    "d": "Each approval is by a member of the group it names, as the run lock pinned it.",
    "tone": "rose"
  },
  {
    "who": "result",
    "t": "Verified, or the first mismatch",
    "code": "verified 12 entries, 2 blobs",
    "tone": "ok"
  }
]
</script>

<template>
  <DgSteps :steps="steps">
    <code>daggry verify</code> runs on your machine in five steps. It fetches every record of your team and the public half of each signing key. For each record, in order, it recomputes the link from <code>prev</code>, the digest from the content, and checks the signature, and it stops at the first mismatch. It hashes each stored file that a record points at, such as the workflow, the stored resolved team view and the diff of a change. It checks that every digest in <code>parents</code> names a record sealed earlier in the trail. For each approval, it checks that the author is a member of the group the approval names, as the run lock pinned it, or of a group the run pinned when the approval names none. It prints either a count of verified entries and stored files with the head, the link of the newest entry, or the first mismatch.
  </DgSteps>
</template>
