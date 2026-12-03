<script setup lang="ts">
import ScrollFrame from './ScrollFrame.vue'
// The derived order of the example workflow issue_to_pr. `d` is what the step consumes and produces.
const before = [
  { k: 'agent · product_manager', t: 'pm', d: 'work item → spec', c: 'cool' },
  { k: 'agent · software_architect', t: 'architect', d: 'spec → plan', c: 'cool' },
  { k: 'agent · test_engineer', t: 'test_writer', d: 'plan → change, tests frozen', c: 'cool' },
]
const rework = [
  { k: 'agent · developer', t: 'dev', d: 'plan, change → change', c: 'cool', g: 'seals a new change' },
  { k: 'effect', t: 'open', d: 'change → pull request', c: 'warm', g: 'stale: runs again' },
  { k: 'agent · code_reviewer', t: 'code_review', d: 'spec, plan, change → review', c: 'cool', g: 'stale: runs again' },
  { k: 'effect', t: 'merge', d: 'change, pull request, review → merge commit', c: 'rose', g: 'asks about the new version' },
]
</script>

<template>
  <figure class="dgm wf">
    <ScrollFrame label="Workflow diagram">
      <div class="row">
        <template v-for="s in before" :key="s.t"><div :class="['n', s.c]"><small>{{ s.k }}</small><b>{{ s.t }}</b><em>{{ s.d }}</em></div><span class="a" aria-hidden="true">→</span></template>
        <div class="rw">
          <small class="lt">after a reply at merge that is not a yes</small>
          <div class="lrow">
            <template v-for="(s, i) in rework" :key="s.t"><div :class="['n', s.c]"><small>{{ s.k }}</small><b>{{ s.t }}</b><em>{{ s.d }}</em><i>{{ s.g }}</i></div><span v-if="i < rework.length - 1" class="a" aria-hidden="true">→</span></template>
          </div>
          <small class="back">↺ merge → dev: the reply goes back to the step that made the change · one of the 5 attempts of dev</small>
        </div>
      </div>
    </ScrollFrame>
    <figcaption class="cap">The workflow issue_to_pr in the order Daggry derives from what each step consumes and produces: pm turns the work item into a spec, architect turns the spec into a plan, test_writer turns the plan into a change with frozen tests, dev amends the change, open delivers a pull request, code_review writes a review, and merge delivers the merge commit. When the maintainer's reply at merge is not a yes, the work goes back to dev, which seals a new change as one of its 5 attempts. The steps open and code_review used the old change, so they are stale and run again. The step merge then asks about the new version. The three steps before dev are not affected.</figcaption>
  </figure>
</template>

<style scoped>
/* Wide panels: the designed single row, scrolling sideways inside the frame. */
.row { display: flex; align-items: center; gap: 10px; min-width: 1280px; }
.n { display: flex; flex-direction: column; gap: 3px; padding: 14px 16px; border-radius: 14px; border: 1px solid var(--dg-surface-stroke); background: var(--dg-surface); min-width: 112px; }
.n.warm { background: var(--dg-warm-fill); border-color: var(--dg-warm-stroke); }
.n.cool { background: var(--dg-cool-fill); border-color: var(--dg-cool-stroke); }
.n.rose { background: var(--dg-rose-fill); border-color: var(--dg-rose-stroke); }
.n small { font: 500 10px var(--vp-font-family-mono); letter-spacing: .1em; text-transform: uppercase; color: var(--dg-muted); }
.n b { font-size: 14px; color: var(--dg-ink); }
.n em { font-style: normal; font-size: 11px; color: var(--dg-muted); }
.n i { font-style: normal; font: 500 10px var(--vp-font-family-mono); letter-spacing: .04em; color: var(--vp-c-brand-1); margin-top: 3px; }
.a { color: var(--dg-edge); font-size: 18px; line-height: 1; }
.rw { border: 1.4px dashed var(--dg-edge-hot); border-radius: 22px; padding: 12px 16px 10px; display: flex; flex-direction: column; gap: 10px; }
.lrow { display: flex; align-items: center; gap: 10px; }
.lt, .back { font: 500 10px var(--vp-font-family-mono); letter-spacing: .06em; color: var(--vp-c-brand-1); }
.back { color: var(--dg-muted); }

/* Narrow panels (phones): the same graph as a vertical column, no sideways scroll. */
@container dgm (max-width: 600px) {
  .row, .lrow { flex-direction: column; align-items: stretch; min-width: 0; gap: 6px; }
  .a { align-self: center; transform: rotate(90deg); }
  .n {
    min-width: 0; display: grid; grid-template-columns: 4.6rem minmax(0, 1fr);
    column-gap: 12px; row-gap: 2px; align-items: baseline; padding: 11px 14px;
  }
  .n small { grid-row: 1 / span 2; }
  .n b, .n em, .n i { grid-column: 2; overflow-wrap: anywhere; }
  .rw { padding: 12px 12px 10px; border-radius: 18px; }
  .lt, .back { line-height: 1.5; }
}
</style>
