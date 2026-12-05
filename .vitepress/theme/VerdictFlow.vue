<script setup lang="ts">
import DgArrow from './DgArrow.vue'
import DgIcon from './DgIcon.vue'
</script>

<template>
  <figure class="dgm chk">
    <div class="dg-body">
      <ol class="dg-flow">
        <li>
          <div class="dg-node warm">
            <span class="dg-who">reads</span>
            <b>Sealed records</b>
            <span>Results that code checked and signed.</span>
          </div>
          <DgArrow hot />
        </li>
        <li>
          <div class="dg-node cool decides">
            <span class="dg-who">a validator decides</span>
            <b>A validator</b>
            <span>For example: a passing test covers every criterion of the plan.</span>
          </div>
          <DgArrow hot />
        </li>
        <li>
          <div class="dg-node">
            <span class="dg-who">Daggry seals</span>
            <b>A record: pass, fail or error</b>
            <span>Same trail, same result, for a limit or a shipped validator.</span>
            <span class="dg-chip ok v"><DgIcon name="tick" />pass</span>
          </div>
          <DgArrow hot />
        </li>
        <li>
          <div class="ends">
            <div class="dg-node ok">
              <b>On a pass</b>
              <span>Later steps can use the work.</span>
            </div>
            <div class="dg-node rose">
              <b>On a non-pass</b>
              <span>The work goes back to the step that made it.</span>
            </div>
          </div>
        </li>
      </ol>

      <div class="claim">
        <div class="bubble">
          <span class="dg-who">the agent says</span>
          <q>Done, all tests pass.</q>
        </div>
        <div class="bounce">
          <DgIcon name="back" class="bi" />
          <span><b>Bounced.</b> No sealed record backs it, so no validator sees it. A claim on its own passes nothing.</span>
        </div>
      </div>
    </div>
    <figcaption class="cap">
      A validator decides on the sealed work and answers pass, fail or error, and Daggry seals the answer as a record. Agents work, validators decide: code, a model under an approved rubric, or a person. On a pass, later steps can use the work. On a non-pass the work goes back to the step that made it.
      What the agent says about its own work is not a record, so no validator reads it and it cannot make a step pass.
    </figcaption>
  </figure>
</template>

<style scoped>
.v { align-self: flex-start; margin-top: 6px; }
.ends { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.ends .dg-node { flex: 1 1 auto; }
.decides { box-shadow: 0 0 0 3px var(--dg-cool-fill); }

.claim { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 16px; margin-top: 18px; padding-top: 18px; border-top: 1px dashed var(--dg-surface-stroke); }
.bubble { min-width: 0; padding: 10px 16px; border-radius: 16px 16px 16px 4px; background: var(--dg-bubble); display: flex; flex-direction: column; gap: 2px; }
.bubble q { font-size: 14px; color: var(--dg-ink); text-decoration: line-through; text-decoration-color: var(--dg-no); text-decoration-thickness: 1.5px; }
.bounce { flex: 1 1 260px; min-width: 0; display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 1.55; color: var(--dg-muted); }
.bounce b { color: var(--dg-no); font-weight: 600; }
.bi { flex: none; width: 18px; height: 18px; margin-top: 1px; color: var(--dg-no); }
</style>
