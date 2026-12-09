<script setup lang="ts">
// A swimlane: who acts at each step of the workflow issue_to_pr, and what is sealed.
const lanes = ['You', 'A specialist', 'Code']
const stages = [
  { lane: 0, t: 'Label the issue', d: 'The issue is the objective.', rec: 'run_lock, work_item' },
  { lane: 1, t: 'pm: the product manager writes the spec', d: 'Writes it again when you reply.', rec: 'spec' },
  { lane: 0, t: 'Approve the spec', d: 'product_owner: a yes, or a reply.', rec: 'input, approval' },
  { lane: 1, t: 'architect: the software architect writes the plan', d: 'Asks when something is unclear.', rec: 'plan' },
  { lane: 0, t: 'Approve the plan', d: 'product_owner: a yes, or a reply.', rec: 'input, approval' },
  { lane: 1, t: 'test_writer: the test engineer writes a test for each criterion', d: 'The whole area of tests is frozen when the step passes.', rec: 'change' },
  { lane: 2, t: 'daggry/fails_on_baseline decides', d: 'Each new test fails on the baseline.', rec: 'measurement, verdict' },
  { lane: 1, t: 'dev: the developer does the work', d: 'Tries again on what still fails.', rec: 'change' },
  { lane: 2, t: 'org/devgate and daggry/coverage decide', d: 'On the sealed change, after every try.', rec: 'measurement, verdict' },
  { lane: 2, t: 'open: a draft pull request', d: 'daggry/open_pull_request', rec: 'observation' },
  { lane: 1, t: 'code_review: the code reviewer writes a review', d: 'Reads the spec, the plan and the change.', rec: 'review' },
  { lane: 0, t: 'Approve the change', d: 'maintainer: an approving review or daggry approve. A reply goes back to dev.', rec: 'input, approval' },
  { lane: 2, t: 'merge: the pull request is merged', d: 'daggry/merge_pull_request, for the approved head.', rec: 'observation' },
]
</script>

<template>
  <figure class="dgm">
    <div class="dg-body">
      <div class="lanes head"><span v-for="l in lanes" :key="l" class="dg-who">{{ l }}</span><span class="dg-who">sealed</span></div>
      <div v-for="(s, i) in stages" :key="i" class="lanes">
        <template v-for="(l, j) in lanes" :key="l">
          <div v-if="s.lane === j" class="dg-node" :class="['warm', 'cool', 'rose'][j]">
            <span class="dg-who lane">{{ l }}</span>
            <b>{{ s.t }}</b>
            <span>{{ s.d }}</span>
          </div>
          <span v-else class="gap" />
        </template>
        <span class="rec"><span v-for="r in s.rec.split(', ')" :key="r" class="dg-chip">{{ r }}</span></span>
      </div>
    </div>
    <figcaption class="cap">
      The whole flow of the workflow issue_to_pr, from a labelled issue to a merged pull request, in three lanes. You
      label the issue, approve the spec and the plan as a product owner, and approve the change as a maintainer. Five
      specialists work in turn: the product manager writes the spec, the software architect the plan, the test engineer
      a test for each criterion, the developer the work and the code reviewer a review. Validators decide on the tests and
      on the work: daggry/fails_on_baseline on the tests, then org/devgate and daggry/coverage on the sealed change after every try of
      the developer. Two effects deliver: one opens a draft pull request, and one merges the approved head after your approving review. Every stage
      seals records, named in the last column.
    </figcaption>
  </figure>
</template>

<style scoped>
.lanes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(0, .8fr); gap: 8px; align-items: center; }
.lanes + .lanes { margin-top: 6px; }
.head { margin-bottom: 8px; }
.gap { border-top: 1px dashed var(--dg-surface-stroke); height: 0; align-self: center; }
.lane { display: none; }
.rec { display: flex; flex-wrap: wrap; gap: 4px; min-width: 0; }
@container dgm (max-width: 620px) {
  .head, .gap { display: none; }
  .lanes { grid-template-columns: minmax(0, 1fr); gap: 4px; }
  .lane { display: inline; }
}
</style>
