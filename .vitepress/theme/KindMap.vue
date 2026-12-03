<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "at the start",
    "t": "run-lock",
    "d": "What the run pinned: the workflow, its order, every name it resolved, and the groups with their members."
  },
  {
    "who": "at the start",
    "t": "work-item",
    "d": "The objective: what was asked, and who asked."
  },
  {
    "who": "an agent step, or a person as a run input",
    "t": "spec",
    "tone": "cool",
    "d": "What the work must achieve."
  },
  {
    "who": "an agent step",
    "t": "plan",
    "tone": "cool",
    "d": "The criteria an agent proposes."
  },
  {
    "who": "an agent or command step",
    "t": "change",
    "tone": "cool",
    "d": "A version of the workspace and the paths it changed."
  },
  {
    "who": "a validator in approvals",
    "t": "measurement",
    "tone": "rose",
    "d": "What a validator reported."
  },
  {
    "who": "a judge in approvals",
    "t": "verdict",
    "tone": "rose",
    "d": "What a judge decided."
  },
  {
    "who": "an approver in approvals",
    "t": "approval",
    "tone": "warm",
    "d": "A person's yes, bound to one digest."
  },
  {
    "who": "the thread",
    "t": "input",
    "tone": "warm",
    "d": "Something said in the thread: by a person, by an agent that posts there, or by Daggry."
  },
  {
    "who": "an effect, a threshold, or code steps in",
    "t": "observation",
    "tone": "ok",
    "d": "A delivery, a threshold's decision, a path put back, a stale step, a step out of attempts or failed, a wait that expired."
  }
]
</script>

<template>
  <DgGrid :cols="cols" :min="150">
    The ten kinds of record and what seals each. The start of a run seals a run lock and a work item. An agent step seals a spec, a plan and a change, a command step a change, and a person can hand in a spec as a run input. On the step that produced the work, each validator in <code>approvals</code> seals a measurement, each judge a verdict, and a yes from the group an approver names seals an approval. Anything said in the thread is sealed as an input. An effect that delivers, a threshold that decides, a path that was put back, a step that will run again, a step that used its attempts or failed, and a wait that expired each seal an observation. Two more things are records too: a body of a kind your project or a catalog defines, such as a review, and a fact kind, such as a pull request, whose version is the observation of the effect that delivered it.
  </DgGrid>
</template>
