<script setup lang="ts">
// One run of issue_to_pr, record by record, in the order of the trail. The lane says who
// caused the record. Code seals every one of them. The last column is its parents.
const lanes = ['A person', 'A specialist', 'Code']
type Row = { stage?: string; gap?: string; lane?: number; kind?: string; id?: string; d?: string; p?: string[] }
const rows: Row[] = [
  { stage: 'The run starts' },
  { lane: 2, kind: 'work_item', id: 'work-item', d: 'The objective: the issue Anna labelled, with her as author at the tier member. Sealed when the run is accepted.', p: [] },
  { lane: 2, kind: 'run_lock', id: 'run-lock', d: 'Sealed when the pod of the run first starts. Pins the workflow, the order of its steps, the five specialists, the validators, each named list a step names and each list inside it, the groups with their members, the baseline, the limits and the digest of the resolved team view.', p: [] },
  { lane: 2, kind: 'measurement', id: 'base', d: 'The tests on the baseline, for daggry/no_regression. The runner takes it once, after setup and before the first step.', p: [] },
  { stage: 'pm' },
  { lane: 1, kind: 'spec', id: 'spec-1', d: 'product_manager: four acceptance criteria.', p: ['work-item'] },
  { lane: 0, kind: 'input', id: 'input-1', d: 'Anna, product owner: "Add status filtering, leave out PII."', p: ['spec-1'] },
  { lane: 1, kind: 'spec', id: 'spec-2', d: 'product_manager: five criteria.', p: ['work-item', 'spec-1', 'input-1'] },
  { lane: 0, kind: 'approval', id: 'approval-1', d: 'Anna: a yes to the latest request.', p: ['spec-2'] },
  { stage: 'architect' },
  { lane: 0, kind: 'input', id: 'input-2', d: "Anna answers the software architect's question.", p: ['spec-2'] },
  { lane: 1, kind: 'plan', id: 'plan-1', d: 'software_architect: the first plan.', p: ['spec-2', 'input-2'] },
  { lane: 0, kind: 'input', id: 'input-3', d: 'Anna: "Split step 3 in two."', p: ['plan-1'] },
  { lane: 1, kind: 'plan', id: 'plan-2', d: 'software_architect: the second plan, with six criteria.', p: ['spec-2', 'plan-1', 'input-3'] },
  { lane: 0, kind: 'approval', id: 'approval-2', d: 'Anna: "Looks good, go ahead."', p: ['plan-2'] },
  { stage: 'test_writer' },
  { lane: 1, kind: 'change', id: 'change-1', d: 'test_engineer: one test for each criterion. The whole area tests is frozen from the end of the step.', p: ['plan-2'] },
  { lane: 2, kind: 'measurement', id: 'test_writer-red', d: 'One for each criterion: the frozen test fails on the baseline.', p: ['change-1'] },
  { lane: 2, kind: 'verdict', id: 'verdict-1', d: 'daggry/fails_on_baseline: pass.', p: ['change-1', 'test_writer-red', 'plan-2'] },
  { stage: 'dev, attempt 1' },
  { lane: 1, kind: 'change', id: 'change-2', d: 'developer: the first try at the work.', p: ['plan-2', 'change-1'] },
  { lane: 2, kind: 'measurement', id: 'dev-head, dev-head-licence_terms', d: 'On the sealed change: two tests fail. The licence terms hold.', p: ['change-2'] },
  { lane: 2, kind: 'verdict', id: 'verdict-2 to verdict-4', d: 'project/no_skips: pass. daggry/no_regression: pass. daggry/coverage: fail, two criteria are not covered. All three run although a test failed, so the developer gets every finding.', p: ['change-2', 'dev-head', 'dev-head-licence_terms', 'dev-base', 'plan-2'] },
  { gap: 'Attempt 2: change-3 names plan-2 and change-2, and gets its own measurements and verdict-5 to verdict-7. One test still fails.' },
  { stage: 'dev, attempt 3' },
  { lane: 1, kind: 'change', id: 'change-4', d: 'developer: the third try.', p: ['plan-2', 'change-3'] },
  { lane: 2, kind: 'measurement', id: 'dev-head, dev-head-licence_terms', d: 'On the sealed change: every test passes.', p: ['change-4'] },
  { lane: 2, kind: 'verdict', id: 'verdict-8 to verdict-10', d: 'project/no_skips: pass. daggry/no_regression: pass. daggry/coverage: pass, every criterion is covered.', p: ['change-4', 'dev-head', 'dev-head-licence_terms', 'dev-base', 'plan-2'] },
  { stage: 'open' },
  { lane: 2, kind: 'observation', id: 'open-delivered-1', d: 'effect-delivered: the draft pull request is open. Version 1 of daggry/pull_request.', p: ['change-4'] },
  { lane: 0, kind: 'input', id: 'input-4', d: 'Marcus, writer: a comment on one line.', p: ['change-4'] },
  { stage: 'code_review' },
  { lane: 1, kind: 'review', id: 'review-1', d: 'code_reviewer: the review.', p: ['spec-2', 'plan-2', 'change-4', 'input-4'] },
  { stage: 'merge asks, and the work goes back to dev' },
  { lane: 0, kind: 'input', id: 'input-5', d: 'Ben, maintainer: "Stream the export. A large order list times out." Not a yes.', p: ['change-4'] },
  { lane: 1, kind: 'change', id: 'change-5', d: 'developer: the fix, attempt 4.', p: ['plan-2', 'change-4', 'input-4', 'input-5'] },
  { lane: 2, kind: 'observation', id: 'observation-1, observation-2', d: 'step-stale: open and code_review used change-4, so they will run again.', p: ['change-5'] },
  { lane: 2, kind: 'measurement', id: 'dev-head, dev-head-licence_terms', d: 'On the sealed change: every test passes.', p: ['change-5'] },
  { lane: 2, kind: 'verdict', id: 'verdict-11 to verdict-13', d: 'project/no_skips, daggry/no_regression and daggry/coverage: pass.', p: ['change-5', 'dev-head', 'dev-head-licence_terms', 'dev-base', 'plan-2'] },
  { stage: 'open and code_review run again' },
  { lane: 2, kind: 'observation', id: 'open-delivered-2', d: 'effect-delivered: the pull request is updated. Version 2 of daggry/pull_request.', p: ['change-5'] },
  { lane: 1, kind: 'review', id: 'review-2', d: 'code_reviewer: the review of the new change.', p: ['spec-2', 'plan-2', 'change-5', 'review-1', 'input-5'] },
  { stage: 'merge' },
  { lane: 0, kind: 'approval', id: 'approval-3', d: 'Ben: an approving review.', p: ['change-5'] },
  { lane: 2, kind: 'observation', id: 'merge-delivered-1', d: 'effect-delivered: merged as one commit. Version 1 of daggry/merge_commit, with the commit and the digest of change-5 as the approved change.', p: ['change-5', 'open-delivered-2', 'review-2'] },
]
const tone = ['warm', 'cool', 'rose']
</script>

<template>
  <figure class="dgm">
    <div class="dg-body">
      <div class="lanes head"><span v-for="l in lanes" :key="l" class="dg-who">{{ l }}</span><span class="dg-who">its parents</span></div>
      <template v-for="(r, i) in rows" :key="i">
        <p v-if="r.stage" class="stage">{{ r.stage }}</p>
        <p v-else-if="r.gap" class="skip">{{ r.gap }}</p>
        <div v-else class="lanes">
          <template v-for="(l, j) in lanes" :key="l">
            <div v-if="r.lane === j" class="dg-node" :class="tone[j]">
              <span class="top"><span class="dg-chip">{{ r.kind }}</span><b class="dg-mono">{{ r.id }}</b><span class="dg-who lane">{{ l }}</span></span>
              <span>{{ r.d }}</span>
            </div>
            <span v-else class="gap" />
          </template>
          <span class="par">
            <span v-if="!r.p?.length" class="none">none</span>
            <span v-for="p in r.p" :key="p" class="dg-chip">{{ p }}</span>
          </span>
        </div>
      </template>
    </div>
    <figcaption class="cap">
      Read the run of <code>issue_to_pr</code> from top to bottom, in the order of the trail. The column
      says who caused each record: a person, a specialist or code. Code seals all of them. Follow the last column to
      the record's parents. The work item and the run lock open the run. Spec 2 names the work item, spec 1 and Anna's
      reply, and her approval is bound to spec 2. The plan goes the same way. The test engineer's change 1 holds the
      frozen tests, and a verdict confirms that each test fails on the baseline. The developer's changes 2 to 4 each
      get measurements and verdicts, and each names the plan and the change before it. Change 4 passes. The draft pull
      request opens from change 4, and the review names the spec, the plan, change 4 and Marcus's comment. At the
      merge Ben replies with a request, which is sealed as an input. The developer seals change 5, which names change
      4 and both replies. Two observations record that two steps will run again: the pull request is updated and a
      second review is sealed. Ben's approval is bound to change 5, and the merge names change 5, the pull request and
      the second review. The merge record holds the commit of the merge and the digest of change 5, so the
      approved version and the merged version are the same.
    </figcaption>
  </figure>
</template>

<style scoped>
.lanes { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) minmax(0, .9fr); gap: 8px; align-items: center; }
.lanes + .lanes { margin-top: 6px; }
.head { margin-bottom: 4px; }
.stage { margin: 16px 0 8px; font: 500 11px var(--vp-font-family-mono); letter-spacing: .08em; text-transform: uppercase; color: var(--vp-c-brand-1); }
.head + .stage { margin-top: 8px; }
.skip { margin: 8px 0; padding: 6px 14px; border-radius: 12px; border: 1px dashed var(--dg-surface-stroke); font-size: 12.5px; line-height: 1.5; color: var(--dg-muted); overflow-wrap: anywhere; }
.dg-node { padding: 9px 12px; gap: 3px; }
.top { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.top b { font-size: 12.5px; color: var(--dg-ink); }
.gap { border-top: 1px dashed var(--dg-surface-stroke); height: 0; align-self: center; }
.lane { display: none; }
.par { display: flex; flex-wrap: wrap; gap: 4px; min-width: 0; }
.none { font-size: 12px; color: var(--dg-muted); }
@container dgm (max-width: 620px) {
  .head, .gap { display: none; }
  .lanes { grid-template-columns: minmax(0, 1fr); gap: 4px; }
  .lane { display: inline; margin-left: auto; }
  .par::before { content: 'parents:'; font-size: 12px; color: var(--dg-muted); }
}
</style>
