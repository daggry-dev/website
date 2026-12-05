<script setup lang="ts">
import DgGrid from './DgGrid.vue'
const cols = [
  {
    "who": "at the start",
    "t": "run_lock",
    "d": "What the run pinned: the workflow, its order, every reference it resolved, and the groups with their members."
  },
  {
    "who": "at the start",
    "t": "work_item",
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
    "who": "a command validator in approvals",
    "t": "measurement",
    "tone": "rose",
    "d": "What a validator reported."
  },
  {
    "who": "a limit, a model validator or a shipped validator in approvals",
    "t": "verdict",
    "tone": "rose",
    "d": "What a validator decided."
  },
  {
    "who": "a person validator in approvals",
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
    "who": "an effect, or code steps in",
    "t": "observation",
    "tone": "ok",
    "d": "A delivery, a path put back, a stale step, a step out of attempts or failed, a wait that expired."
  }
]
</script>

<template>
  <DgGrid :cols="cols" :min="150">
    The start of a run seals a run lock and a work item. An agent step seals a spec, a plan and a change, a command step a change, and a person can hand in a spec as a run input. On the step that produced the work, each command validator in <code>approvals</code> seals a measurement, each limit, model validator and shipped validator a verdict, and a yes from the group a person validator names seals an approval. Anything said in the thread is sealed as an input. An effect that delivers, a path that was put back, a step that will run again, a step that used its attempts or failed, and a wait that expired each seal an observation. Two more things are records too: a body of a kind your project or a catalog defines, such as a review, and a fact kind, such as a pull request, whose version is the observation of the effect that delivered it.
  </DgGrid>
</template>
