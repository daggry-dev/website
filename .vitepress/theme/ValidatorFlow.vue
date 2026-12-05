<script setup lang="ts">
import DgArrow from './DgArrow.vue'
import DgIcon from './DgIcon.vue'
</script>

<template>
  <figure class="dgm vflow">
    <div class="dg-body">
      <ol class="dg-flow">
        <li>
          <div class="dg-node warm">
            <span class="dg-who">goes in</span>
            <b>A clean copy of the workspace</b>
            <span class="dg-mono sample">run: [sh, scripts/links.sh]</span>
            <span>One sealed version. No agent process is running.</span>
          </div>
          <DgArrow />
        </li>
        <li>
          <div class="dg-node cool">
            <span class="dg-who">a command validator runs</span>
            <b>Your command</b>
            <span class="dg-mono sample">exit 1</span>
            <span>The exit code always counts. Findings and metrics come with <code>output: document</code> or a tool format.</span>
          </div>
          <DgArrow hot />
        </li>
        <li>
          <div class="dg-node rose">
            <span class="dg-who">Daggry seals a measurement</span>
            <b>What the validator reported</b>
            <span class="dg-mono sample">outcome: fail<br>exit_code: 1<br>findings: 2 fail</span>
            <span>Signed and added to the trail. Daggry seals no verdict over it.</span>
          </div>
          <DgArrow hot />
        </li>
        <li>
          <div class="last">
            <div class="dg-node ok">
              <span class="dg-who">the step</span>
              <b>Passes on a pass, or the work goes back</b>
              <span class="dg-mono sample">approvals: [project/docs_ok, project/maintainer]</span>
              <span>The entry passes when the outcome of its measurement is <code>pass</code>. The other entries that are not a person still run, and the work goes back with every failing finding.</span>
              <span class="dg-chip ok"><DgIcon name="tick" />passes only on <code>pass</code></span>
            </div>
          </div>
        </li>
      </ol>

      <div class="trail-row">
        <span class="dg-who">recorded, in this order</span>
        <ol class="chain">
          <li class="dg-chip">the change</li>
          <li class="arr" aria-hidden="true">←</li>
          <li class="dg-chip">measurement of <code>links</code></li>
        </ol>
        <p>Each record names the one it builds on as its <code>parents</code>, so you can walk from a measurement back to the change.</p>
      </div>

      <div class="notes">
        <div class="note">
          <DgIcon name="stack" class="ni" />
          <span><b>One concept, three ways.</b> A command validator is the way shown here. A limit, a shipped validator and a model validator seal a verdict. A person validator seals an approval. All of them pass on the same rule: the outcome is <code>pass</code>, or a person said yes.</span>
        </div>
        <div class="note">
          <DgIcon name="doc" class="ni" />
          <span><b>A fail goes back with context.</b> The agent gets the failing findings and the tail of the command's output. That output is a run log, not sealed and not evidence.</span>
        </div>
        <div class="note">
          <DgIcon name="back" class="ni" />
          <span><b>A preview seals nothing.</b> The agent can run the same command on its working copy. That result is never evidence, and no step passes on it.</span>
        </div>
      </div>
    </div>
    <figcaption class="cap">
      A command validator takes a clean copy of the workspace and reports an exit code and, optionally, findings and metrics.
      Daggry seals the report as a measurement. When its outcome is pass, the entry passes. The other entries that are not a person still run, and the work goes back with every failing finding.
    </figcaption>
  </figure>
</template>

<style scoped>
.sample { display: block; margin: 4px 0; padding: 5px 8px; border-radius: 8px; background: var(--dg-surface); border: 1px solid var(--dg-surface-stroke); color: var(--dg-ink); }
.last { flex: 1 1 auto; min-width: 0; display: flex; }
.last .dg-node { flex: 1 1 auto; }
.dg-node :deep(code), .trail-row code, .note code { font-family: var(--vp-font-family-mono); font-size: 11.5px; }
.dg-chip { align-self: flex-start; }

.trail-row { margin-top: 18px; padding-top: 18px; border-top: 1px dashed var(--dg-surface-stroke); display: flex; flex-direction: column; gap: 8px; }
.trail-row p { margin: 0; font-size: 12.5px; line-height: 1.5; color: var(--dg-muted); }
.chain { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; list-style: none; margin: 0; padding: 0; }
.chain li { margin: 0; }
.chain .arr { color: var(--dg-edge-hot); font-size: 14px; }

.notes { margin-top: 18px; padding-top: 18px; border-top: 1px dashed var(--dg-surface-stroke); display: flex; flex-wrap: wrap; gap: 12px 24px; }
.note { flex: 1 1 260px; min-width: 0; display: flex; align-items: flex-start; gap: 8px; font-size: 13px; line-height: 1.55; color: var(--dg-muted); }
.note b { color: var(--dg-ink); font-weight: 600; }
.ni { flex: none; width: 18px; height: 18px; margin-top: 1px; color: var(--dg-edge-hot); }
</style>
